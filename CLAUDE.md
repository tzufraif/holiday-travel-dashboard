# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

Interactive dashboard for analyzing holiday travel survey results from 695 respondents in Northern Israel. Built for an airline CEO and academic fellow — business-oriented, not academic. Built with React 19 + Vite + TypeScript, using Recharts for visualization, Zustand for state, and i18next for EN/HE bilingual support.

**For full architecture, file tree, data schema, and implementation history see [`PROJECT_STATUS.md`](./PROJECT_STATUS.md).**

## Commands

- `npm run dev` — start dev server (http://localhost:5173)
- `npm run build` — type-check + production build
- `npm run data:convert` — regenerate `src/data/survey.json` from the Excel file (run after Excel updates)

## Architecture

**Data flow:** Excel (`starting_data/merged_survey_data.xlsx`) → `scripts/convert-excel.mjs` → `src/data/survey.json` → `useSurveyData()` hook → `useFilteredData()` (Zustand filters) → section components → Recharts charts

**3 Tabs:**
1. **Main Dashboard** — 7 sections: Demographics, Travel Habits, Booking Behavior, Cross-Analysis, Advanced Analysis, Key Findings, Target Personas (5 traveler personas)
2. **Deep Dive** — 7 targeted research charts (regional cross-tabs, peak months, destination deep dive, agent gap, hotel dilemma, companions with solo, destinations by all income levels)
3. **Non-Traveler Profile** — Demographics + preferences of 177 non-travelers, 4 data-driven personas, comparison vs travelers

**Key files:**
- `src/data/types.ts` — `SurveyRow` interface (canonical type for all survey data)
- `src/data/survey.json` — 695 rows of parsed survey data (generated, not hand-edited)
- `src/store/filterStore.ts` — Zustand store with 17 filter dimensions, applied globally across all tabs
- `src/utils/dataTransform.ts` — aggregation functions: `countByField`, `countByFieldOrdered`, `percentByGroup`, `avgByGroup`, `topN`, `avgRating`
- `src/utils/chartHelpers.ts` — shared color palette (`COLORS`, `PALETTE`) and constants (`AGE_GROUPS`, `INCOME_LEVELS`)
- `src/utils/i18nHelpers.ts` — `td()` for translating data values, `translateChartData()` for chart data arrays
- `src/i18n/locales/en.json` + `he.json` — ~520 lines each, all strings translated
- `src/components/charts/` — 11 reusable chart wrappers (SimpleBarChart, GroupedBarChart, DonutChart, SimpleLineChart, HorizontalBars, RatingBars, Heatmap, FunnelChart, RadarChart, BubbleChart, FlowDiagram)
- `src/components/layout/TabNav.tsx` — 3-tab pill navigation
- `src/components/cards/Card.tsx` — universal card wrapper with click-to-filter integration

**Data notes:**
- 695 rows: 518 travelers + 177 non-travelers. Non-travelers have real answers for preference fields (not hypothetical)
- The Excel merges two survey sources (508 + 238 rows, linked by `userID`). Only the 695 with demographics are used
- Hebrew original values preserved in `*He` fields (e.g., `cityHe`, `incomeHe`)
- `destination` field is free-text Hebrew — use regex patterns for matching (see `PROJECT_STATUS.md` for patterns)
- Rating columns (Q12, Q16, Q18) have values like `"5\n(במידה רבה מאוד)"` — the script extracts the numeric prefix

## Next Phase

**Text-to-Visualize Chat** — An in-dashboard chat interface using a local Ollama model. Users ask questions in natural language, the system understands the data schema, runs the query, and renders a chart using the existing chart components. See `PROJECT_STATUS.md` for details.

## Important Rules

- Never modify or remove files in the `starting_data/` subfolder
- The design system CSS in `src/assets/styles/global.css` mirrors the original HTML dashboard — preserve the visual aesthetic
- When the Excel file is updated, run `npm run data:convert` to regenerate the JSON
- All user-facing strings must go through i18n (both `en.json` and `he.json`)
- Data values in charts must use `td()` helper for translation
- City matching uses Hebrew (`cityHe` field); destination matching uses Hebrew regex patterns
