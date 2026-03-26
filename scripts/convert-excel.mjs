import { readFileSync, writeFileSync } from 'fs';
import { read, utils } from 'xlsx';

const EXCEL_PATH = './starting_data/merged_survey_data.xlsx';
const OUTPUT_PATH = './src/data/survey.json';

function parseRating(val) {
  if (val === undefined || val === null || val === '') return null;
  const s = String(val).trim();
  const m = s.match(/^(\d)/);
  return m ? parseInt(m[1]) : null;
}

function parseMultiSelect(val) {
  if (!val || typeof val !== 'string') return [];
  return val.split(',').map(s => s.trim()).filter(Boolean);
}

function parseAge(val) {
  const n = Number(val);
  if (isNaN(n) || n < 10 || n > 120) return null;
  return n;
}

function ageGroup(age) {
  if (age === null) return null;
  if (age < 25) return '18-24';
  if (age < 35) return '25-34';
  if (age < 45) return '35-44';
  if (age < 55) return '45-54';
  if (age < 65) return '55-64';
  return '65+';
}

function mapIncome(val) {
  if (!val) return null;
  const map = {
    'הרבה מתחת לממוצע': 'Well Below Average',
    'מעט מתחת לממוצע': 'Slightly Below Average',
    'כמו הממוצע': 'Average',
    'מעט מעל הממוצע': 'Slightly Above Average',
    'הרבה מעל הממוצע': 'Well Above Average',
    'איני מעוניין להשיב': null,
  };
  return map[val] ?? null;
}

function mapEducation(val) {
  if (!val) return null;
  const map = {
    'אקדמאית - תואר ראשון': 'BA/BSc',
    'על תיכונית': 'Post-HS',
    'תיכונית מלאה': 'Full HS',
    'אקדמאית - תואר שני ומעלה': 'MA+',
    'תיכונית חלקית': 'Other',
    'יסודית': 'Other',
    'מכינה': 'Other',
  };
  return map[val] ?? 'Other';
}

function mapOccupation(val) {
  if (!val) return null;
  const map = {
    'שכיר': 'Employee',
    'שכיר מנהל': 'Manager',
    'פנסיונר/ית': 'Retired',
    'סטודנט': 'Student',
    'עצמאי לא מעסיק עובדים': 'Self-Employed',
    'עצמאי מעסיק עובדים': 'Self-Employed',
    'לא עובד ולא מחפש עיסוק': 'Other',
    'עקרת בית': 'Other',
    'חייל': 'Other',
    'לא עובד': 'Other',
  };
  return map[val] ?? 'Other';
}

function mapMarital(val) {
  if (!val) return null;
  const map = {
    'נשוי': 'Married',
    'רווק': 'Single',
    'גרוש': 'Divorced',
    'אלמן': 'Other',
    'פרוד': 'Other',
  };
  return map[val] ?? 'Other';
}

function mapReligion(val) {
  if (!val) return null;
  const map = {
    'יהודים': 'Jewish',
    'ערבים': 'Arab',
  };
  return map[val] ?? null;
}

function mapGender(val) {
  if (!val) return null;
  return val === 'זכר' ? 'Male' : val === 'נקבה' ? 'Female' : null;
}

function mapFrequency(val) {
  if (!val) return null;
  const map = {
    'פחות מפעם בשנה': '< Once/yr',
    'פעם בשנה': 'Once/yr',
    'פעמיים בשנה': 'Twice/yr',
    'שלוש פעמים בשנה': '3 times/yr',
    'ארבע ומעלה': '4+ times/yr',
  };
  return map[val] ?? val;
}

function mapMonths(val) {
  if (!val) return null;
  const map = {
    'ינואר-פברואר': 'Jan-Feb',
    'מרץ-אפריל': 'Mar-Apr',
    'מאי-יוני': 'May-Jun',
    'יולי-אוגוסט': 'Jul-Aug',
    'ספטמבר-אוקטובר': 'Sep-Oct',
    'נובמבר-דצמבר': 'Nov-Dec',
  };
  return map[val] ?? val;
}

function mapDuration(val) {
  if (!val) return null;
  const map = {
    '2-3 לילות': '2-3 nights',
    '4-5 לילות': '4-5 nights',
    '6-7 לילות': '6-7 nights',
    '8 לילות ומעלה': '8+ nights',
  };
  return map[val] ?? val;
}

function mapCompanion(val) {
  if (!val) return null;
  const map = {
    'זוג': 'Couple',
    'משפחה עם ילדים': 'Family w/ kids',
    'חברים': 'Friends',
    'לבד': 'Solo',
    'אחר': 'Other',
  };
  return map[val] ?? 'Other';
}

function mapAirport(val) {
  if (!val) return null;
  const map = {
    'נתב״ג': 'Ben Gurion (TLV)',
    'חיפה': 'Haifa',
    'רמון': 'Ramon',
    'לא משנה לי': "Don't mind",
  };
  return map[val] ?? val;
}

function mapFlightBooking(val) {
  if (!val) return null;
  if (val.includes('חברת התעופה')) return 'Airline Website';
  if (val.includes('השוואה')) return 'Comparison Sites';
  if (val.includes('סוכנות')) return 'Travel Agency';
  return 'Other';
}

function mapHotelBooking(val) {
  if (!val) return null;
  if (val.includes('השוואה') || val.includes('Booking') || val.includes('HolidayFinder')) return 'Comparison Sites';
  if (val.includes('אתר המלון')) return 'Hotel Website';
  if (val.includes('חבילה')) return 'Package Deal';
  if (val.includes('סוכנות')) return 'Travel Agency';
  if (val.includes('Airbnb')) return 'Airbnb';
  return 'Other';
}

function mapDecision(val) {
  if (!val) return null;
  const map = {
    'ביחד': 'Together',
    'אני': 'Myself',
    'בן/בת הזוג': 'Spouse',
    'חברים': 'Friends',
    'אחר': 'Other',
  };
  return map[val] ?? 'Other';
}

function mapDilemma(val) {
  if (!val) return null;
  const map = {
    'בחירת המלון': 'Choosing Hotel',
    'בחירת הטיסה': 'Choosing Flight',
    'השוואה בין האפשרויות': 'Comparing Options',
    'אין לי דילמה מיוחדת': 'No Major Dilemma',
    'בחירת היעד': 'Choosing Dest.',
    'התשלום': 'Payment',
    'תנאי ביטול ושינויים': 'Cancellation Terms',
  };
  return map[val] ?? val;
}

function convert() {
  const buf = readFileSync(EXCEL_PATH);
  const wb = read(buf);
  const sheet = wb.Sheets[wb.SheetNames[0]];
  const raw = utils.sheet_to_json(sheet);

  // Filter to rows with demographics (traveled_abroad column exists = 695 rows)
  const withDemographics = raw.filter(r => r['traveled_abroad'] !== undefined);
  console.log(`Total rows: ${raw.length}, with demographics: ${withDemographics.length}`);

  const result = withDemographics.map(r => {
    const age = parseAge(r['גיל']);
    const traveledAbroad = r['traveled_abroad'] === 'כן';

    // Parse airport preferences (multi-select)
    const airportPrefRaw = r['Q8'] ? String(r['Q8']).split(',').map(s => s.trim()) : [];
    const airportPrefs = airportPrefRaw.map(mapAirport).filter(Boolean);

    return {
      // Demographics
      gender: mapGender(r['מין']),
      age,
      ageGroup: ageGroup(age),
      city: r['עיר מגורים'] || null,
      cityHe: r['עיר מגורים'] || null,
      income: mapIncome(r['הכנסה ממוצעת למשפחה']),
      incomeHe: r['הכנסה ממוצעת למשפחה'] || null,
      education: mapEducation(r['השכלה']),
      educationHe: r['השכלה'] || null,
      occupation: mapOccupation(r['עיסוק עיקרי']),
      occupationHe: r['עיסוק עיקרי'] || null,
      maritalStatus: mapMarital(r['מצב משפחתי']),
      maritalStatusHe: r['מצב משפחתי'] || null,
      religion: mapReligion(r['דת']),
      religionHe: r['דת'] || null,
      numChildren: r['מספר ילדים'] || null,
      traveledAbroad,

      // Travel habits (only for travelers)
      frequency: mapFrequency(r['Q1']),
      travelTypes: parseMultiSelect(r['Q2']),
      destination: r['Q3'] ? String(r['Q3']).trim() : null,
      travelMonth: mapMonths(r['Q4']),
      duration: mapDuration(r['Q5']),
      companion: mapCompanion(r['Q6']),

      // Booking behavior
      airportDeparted: mapAirport(r['Q7']),
      airportPreferred: airportPrefs,
      airportReason: r['Q10'] || null,
      flightBooking: mapFlightBooking(r['Q11'] || ''),

      // Flight choice ratings (Q12_1-Q12_5: Price, Flight Times, Airline, Duration, Airport)
      ratingFlightPrice: parseRating(r['Q12_1']),
      ratingFlightTimes: parseRating(r['Q12_2']),
      ratingAirline: parseRating(r['Q12_3']),
      ratingFlightDuration: parseRating(r['Q12_4']),
      ratingAirport: parseRating(r['Q12_5']),

      hotelBooking: mapHotelBooking(r['Q13'] || ''),
      hotelFactors: parseMultiSelect(r['Q14']),
      attractionBooking: r['Q15'] || null,

      // Satisfaction ratings (Q16_1-Q16_5: Destination, Weather, Hotel, Attractions, Transport)
      satDestination: parseRating(r['Q16_1']),
      satWeather: parseRating(r['Q16_2']),
      satHotel: parseRating(r['Q16_3']),
      satAttractions: parseRating(r['Q16_4']),
      satTransport: parseRating(r['Q16_5']),

      decisionMaker: mapDecision(r['Q17']),

      // Booking factor ratings (Q18_1-Q18_7: Flight Price, Timing, Hotel Price, Flexibility, Simplicity, Baggage, Seating)
      bookingFlightPrice: parseRating(r['Q18_1']),
      bookingTiming: parseRating(r['Q18_2']),
      bookingHotelPrice: parseRating(r['Q18_3']),
      bookingFlexibility: parseRating(r['Q18_4']),
      bookingSimplicity: parseRating(r['Q18_5']),
      bookingBaggage: parseRating(r['Q18_6']),
      bookingSeating: parseRating(r['Q18_7']),

      // Booking platform preferences
      bookingPlatforms: parseMultiSelect(r['Q19']),
      bundleFactors: parseMultiSelect(r['Q20']),
      oneStopInterest: parseRating(r['Q21']),
      dilemma: mapDilemma(r['Q22']),
      freeText: r['Q23'] || null,
    };
  });

  // Validation stats
  const travelers = result.filter(r => r.traveledAbroad);
  console.log(`Travelers: ${travelers.length}, Non-travelers: ${result.length - travelers.length}`);
  console.log(`Sample row:`, JSON.stringify(result[0], null, 2).substring(0, 500));

  writeFileSync(OUTPUT_PATH, JSON.stringify(result, null, 2));
  console.log(`\nWrote ${result.length} rows to ${OUTPUT_PATH}`);
}

convert();
