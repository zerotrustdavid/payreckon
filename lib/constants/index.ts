import { RATES_2024_25 } from "./tax-rates-2024-25";
import { RATES_2025_26 } from "./tax-rates-2025-26";
import { RATES_2026_27 } from "./tax-rates-2026-27";
import type { TaxYear, TaxYearRates } from "./types";

export * from "./types";

/** Every supported tax year, oldest first. */
export const TAX_YEARS: TaxYear[] = ["2024/25", "2025/26", "2026/27"];

/** The newest supported tax year. It may not have started yet. */
export const LATEST_TAX_YEAR: TaxYear = TAX_YEARS[TAX_YEARS.length - 1];

const LONDON_DATE = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Europe/London",
  year: "numeric",
  month: "numeric",
  day: "numeric",
});

/**
 * The UK tax year containing a date, such as "2026/27". A tax year runs from
 * 6 April to 5 April, judged by the calendar date in London.
 */
export function taxYearContaining(date: Date): string {
  const parts = Object.fromEntries(
    LONDON_DATE.formatToParts(date).map((part) => [part.type, part.value]),
  );
  const year = Number(parts.year);
  const month = Number(parts.month);
  const day = Number(parts.day);
  const startYear = month > 4 || (month === 4 && day >= 6) ? year : year - 1;
  return `${startYear}/${String((startYear + 1) % 100).padStart(2, "0")}`;
}

/**
 * The year a calculator opens on: the tax year in progress on `date` (#34).
 * A newer year can ship before it starts without becoming the default; users
 * can still pick it. Outside the supported range it falls back to the nearest
 * supported year.
 */
export function defaultTaxYear(date: Date = new Date()): TaxYear {
  const year = taxYearContaining(date);
  if ((TAX_YEARS as string[]).includes(year)) return year as TaxYear;
  const startYear = Number(year.slice(0, 4));
  return startYear < Number(TAX_YEARS[0].slice(0, 4)) ? TAX_YEARS[0] : LATEST_TAX_YEAR;
}

const REGISTRY: Record<TaxYear, TaxYearRates> = {
  "2024/25": RATES_2024_25,
  "2025/26": RATES_2025_26,
  "2026/27": RATES_2026_27,
};

/**
 * Rates and thresholds for a tax year.
 *
 * Every calculation takes its rates through this function rather than importing a
 * year directly, so switching year re-runs the identical maths against a different
 * rate set — and adding next year's rates needs no change to any calculation.
 */
export function getRates(taxYear: TaxYear = defaultTaxYear()): TaxYearRates {
  const rates = REGISTRY[taxYear];
  if (!rates) {
    throw new Error(`No tax rates available for ${taxYear}`);
  }
  return rates;
}

export { RATES_2024_25, RATES_2025_26, RATES_2026_27 };
