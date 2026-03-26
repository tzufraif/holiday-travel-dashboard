export interface SurveyRow {
  gender: string | null;
  age: number | null;
  ageGroup: string | null;
  city: string | null;
  cityHe: string | null;
  income: string | null;
  incomeHe: string | null;
  education: string | null;
  educationHe: string | null;
  occupation: string | null;
  occupationHe: string | null;
  maritalStatus: string | null;
  maritalStatusHe: string | null;
  religion: string | null;
  religionHe: string | null;
  numChildren: string | number | null;
  traveledAbroad: boolean;

  frequency: string | null;
  travelTypes: string[];
  destination: string | null;
  travelMonth: string | null;
  duration: string | null;
  companion: string | null;

  airportDeparted: string | null;
  airportPreferred: string[];
  airportReason: string | null;
  flightBooking: string | null;

  ratingFlightPrice: number | null;
  ratingFlightTimes: number | null;
  ratingAirline: number | null;
  ratingFlightDuration: number | null;
  ratingAirport: number | null;

  hotelBooking: string | null;
  hotelFactors: string[];
  attractionBooking: string | null;

  satDestination: number | null;
  satWeather: number | null;
  satHotel: number | null;
  satAttractions: number | null;
  satTransport: number | null;

  decisionMaker: string | null;

  bookingFlightPrice: number | null;
  bookingTiming: number | null;
  bookingHotelPrice: number | null;
  bookingFlexibility: number | null;
  bookingSimplicity: number | null;
  bookingBaggage: number | null;
  bookingSeating: number | null;

  bookingPlatforms: string[];
  bundleFactors: string[];
  oneStopInterest: number | null;
  dilemma: string | null;
  freeText: string | null;
}
