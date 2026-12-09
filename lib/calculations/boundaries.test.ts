import { describe, expect, it } from "vitest";
import { getRates, type TaxYear } from "../constants";
import { incomeTax, personalAllowance } from "./incomeTax";
import { class1EmployeeNI, class4NI, employerNI } from "./nationalInsurance";
import { studentLoanRepayment } from "./studentLoan";

/**
 * Boundary tests for every supported tax year (#39).
 *
 * Each threshold is tested £1 below, at, and £1 above its value. The thresholds
 * and expected figures are written out by hand from the primary sources below,
 * not read from the rate files, so a mistyped or edited historical rate fails
 * here.
 *
 * Sources:
 *  - PAYE bands, Scottish bands, Class 1 thresholds and rates, upper secondary
 *    thresholds and student loan thresholds:
 *      https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2024-to-2025
 *      https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2025-to-2026
 *      https://www.gov.uk/guidance/rates-and-thresholds-for-employers-2026-to-2027
 *  - Earlier student loan thresholds:
 *      https://www.gov.uk/guidance/previous-annual-repayment-thresholds
 *  - Personal allowance taper (reduced by half the excess over £100,000):
 *      https://www.legislation.gov.uk/ukpga/2007/3/section/35
 *  - Class 4: https://www.gov.uk/self-employed-national-insurance-rates
 *
 * Scottish band edges are given as gross income: the PAYE table's taxable
 * figure plus the £12,570 personal allowance (e.g. 2024/25 starter rate up to
 * £2,306 taxable = £14,876 gross).
 */

const pounds = (actual: number, expected: number) =>
  expect(actual).toBeCloseTo(expected, 6);

const YEARS: TaxYear[] = ["2024/25", "2025/26", "2026/27"];

describe.each(YEARS)("%s: personal allowance taper", (year) => {
  const rates = getRates(year);

  it("starts tapering above £100,000", () => {
    pounds(personalAllowance(99_999, rates), 12_570);
    pounds(personalAllowance(100_000, rates), 12_570);
    // 12,570 - (1 / 2) = 12,569.50
    pounds(personalAllowance(100_001, rates), 12_569.5);
  });

  it("reaches £0 at £125,140", () => {
    // 12,570 - (25,139 / 2) = 0.50
    pounds(personalAllowance(125_139, rates), 0.5);
    pounds(personalAllowance(125_140, rates), 0);
    pounds(personalAllowance(125_141, rates), 0);
  });
});

describe.each(YEARS)("%s: UK income tax band edges", (year) => {
  const rates = getRates(year);
  const tax = (income: number) => incomeTax(income, rates).total;

  it("personal allowance (£12,570)", () => {
    pounds(tax(12_569), 0);
    pounds(tax(12_570), 0);
    pounds(tax(12_571), 0.2);
  });

  it("basic rate limit (£50,270 gross, £37,700 taxable)", () => {
    // 37,699 x 20% = 7,539.80
    pounds(tax(50_269), 7_539.8);
    // 37,700 x 20% = 7,540
    pounds(tax(50_270), 7_540);
    // 7,540 + 1 x 40% = 7,540.40
    pounds(tax(50_271), 7_540.4);
  });

  it("taper threshold (£100,000): £1 more costs 60p", () => {
    // Taxable 87,429: 7,540 + 49,729 x 40% = 27,431.60
    pounds(tax(99_999), 27_431.6);
    // Taxable 87,430: 7,540 + 49,730 x 40% = 27,432
    pounds(tax(100_000), 27_432);
    // Allowance 12,569.50, taxable 87,431.50: 7,540 + 49,731.50 x 40% = 27,432.60
    pounds(tax(100_001), 27_432.6);
  });

  it("additional rate threshold (£125,140)", () => {
    // Allowance 0.50, taxable 125,138.50: 7,540 + 87,438.50 x 40% = 42,515.40
    pounds(tax(125_139), 42_515.4);
    // Taxable 125,140: 7,540 + 87,440 x 40% = 42,516
    pounds(tax(125_140), 42_516);
    // 42,516 + 1 x 45% = 42,516.45
    pounds(tax(125_141), 42_516.45);
  });
});

/**
 * Scottish edges per year. Cumulative tax at each band's top, worked by hand:
 *
 * 2024/25 (starter 2,306; basic 13,991; intermediate 31,092; higher 62,430)
 *   starter       2,306 x 19% =   438.14             ->    438.14
 *   basic        11,685 x 20% = 2,337.00             ->  2,775.14
 *   intermediate 17,101 x 21% = 3,591.21             ->  6,366.35
 *   higher       31,338 x 42% = 13,161.96            -> 19,528.31
 *   advanced     62,710 x 45% = 28,219.50            -> 47,747.81
 *
 * 2025/26 (starter 2,827; basic 14,921; intermediate 31,092; higher 62,430)
 *   starter       2,827 x 19% =   537.13             ->    537.13
 *   basic        12,094 x 20% = 2,418.80             ->  2,955.93
 *   intermediate 16,171 x 21% = 3,395.91             ->  6,351.84
 *   higher       31,338 x 42% = 13,161.96            -> 19,513.80
 *   advanced     62,710 x 45% = 28,219.50            -> 47,733.30
 *
 * 2026/27 (starter 3,967; basic 16,956; intermediate 31,092; higher 62,430)
 *   starter       3,967 x 19% =   753.73             ->    753.73
 *   basic        12,989 x 20% = 2,597.80             ->  3,351.53
 *   intermediate 14,136 x 21% = 2,968.56             ->  6,320.09
 *   higher       31,338 x 42% = 13,161.96            -> 19,482.05
 *   advanced     62,710 x 45% = 28,219.50            -> 47,701.55
 *
 * £1 below an edge removes £1 at that band's rate. £1 above adds £1 at the
 * next band's rate. Below the top edge the allowance is £0.50, so taxable
 * income is 125,138.50 and the advanced slice is 62,708.50 x 45% = 28,218.825.
 */
interface ScottishEdge {
  band: string;
  gross: number;
  below: number;
  at: number;
  above: number;
}

const SCOTTISH_EDGES: Record<TaxYear, ScottishEdge[]> = {
  "2024/25": [
    { band: "starter", gross: 14_876, below: 437.95, at: 438.14, above: 438.34 },
    { band: "basic", gross: 26_561, below: 2_774.94, at: 2_775.14, above: 2_775.35 },
    { band: "intermediate", gross: 43_662, below: 6_366.14, at: 6_366.35, above: 6_366.77 },
    { band: "higher", gross: 75_000, below: 19_527.89, at: 19_528.31, above: 19_528.76 },
    { band: "advanced", gross: 125_140, below: 47_747.135, at: 47_747.81, above: 47_748.29 },
  ],
  "2025/26": [
    { band: "starter", gross: 15_397, below: 536.94, at: 537.13, above: 537.33 },
    { band: "basic", gross: 27_491, below: 2_955.73, at: 2_955.93, above: 2_956.14 },
    { band: "intermediate", gross: 43_662, below: 6_351.63, at: 6_351.84, above: 6_352.26 },
    { band: "higher", gross: 75_000, below: 19_513.38, at: 19_513.8, above: 19_514.25 },
    { band: "advanced", gross: 125_140, below: 47_732.625, at: 47_733.3, above: 47_733.78 },
  ],
  "2026/27": [
    { band: "starter", gross: 16_537, below: 753.54, at: 753.73, above: 753.93 },
    { band: "basic", gross: 29_526, below: 3_351.33, at: 3_351.53, above: 3_351.74 },
    { band: "intermediate", gross: 43_662, below: 6_319.88, at: 6_320.09, above: 6_320.51 },
    { band: "higher", gross: 75_000, below: 19_481.63, at: 19_482.05, above: 19_482.5 },
    { band: "advanced", gross: 125_140, below: 47_700.875, at: 47_701.55, above: 47_702.03 },
  ],
};

describe.each(YEARS)("%s: Scottish income tax band edges", (year) => {
  const rates = getRates(year);
  const tax = (income: number) =>
    incomeTax(income, rates, { region: "scotland" }).total;

  it.each(SCOTTISH_EDGES[year])(
    "top of the $band band (£$gross)",
    ({ gross, below, at, above }) => {
      pounds(tax(gross - 1), below);
      pounds(tax(gross), at);
      pounds(tax(gross + 1), above);
    },
  );
});

describe.each(YEARS)("%s: Class 1 employee NI (category A)", (year) => {
  const rates = getRates(year);
  const ni = (earnings: number) => class1EmployeeNI(earnings, rates, "A");

  it("primary threshold (£12,570)", () => {
    pounds(ni(12_569), 0);
    pounds(ni(12_570), 0);
    pounds(ni(12_571), 0.08);
  });

  it("upper earnings limit (£50,270)", () => {
    // 37,699 x 8% = 3,015.92
    pounds(ni(50_269), 3_015.92);
    // 37,700 x 8% = 3,016
    pounds(ni(50_270), 3_016);
    // 3,016 + 1 x 2% = 3,016.02
    pounds(ni(50_271), 3_016.02);
  });
});

/** Employer rate and secondary threshold differ by year; the UST does not. */
const EMPLOYER: Record<TaxYear, { secondaryThreshold: number; rate: number }> = {
  "2024/25": { secondaryThreshold: 9_100, rate: 0.138 },
  "2025/26": { secondaryThreshold: 5_000, rate: 0.15 },
  "2026/27": { secondaryThreshold: 5_000, rate: 0.15 },
};

describe.each(YEARS)("%s: employer NI", (year) => {
  const rates = getRates(year);
  const { secondaryThreshold: st, rate } = EMPLOYER[year];

  it(`secondary threshold (£${st.toLocaleString("en-GB")})`, () => {
    pounds(employerNI(st - 1, rates, "A"), 0);
    pounds(employerNI(st, rates, "A"), 0);
    pounds(employerNI(st + 1, rates, "A"), rate);
  });

  it.each(["M", "H", "V", "Z"] as const)(
    "upper secondary threshold (£50,270) for category %s",
    (category) => {
      pounds(employerNI(50_269, rates, category), 0);
      pounds(employerNI(50_270, rates, category), 0);
      pounds(employerNI(50_271, rates, category), rate);
    },
  );
});

describe.each(YEARS)("%s: Class 4 NI", (year) => {
  const rates = getRates(year);

  it("lower profits limit (£12,570)", () => {
    pounds(class4NI(12_569, rates), 0);
    pounds(class4NI(12_570, rates), 0);
    pounds(class4NI(12_571, rates), 0.06);
  });

  it("upper profits limit (£50,270)", () => {
    // 37,699 x 6% = 2,261.94
    pounds(class4NI(50_269, rates), 2_261.94);
    // 37,700 x 6% = 2,262
    pounds(class4NI(50_270, rates), 2_262);
    // 2,262 + 1 x 2% = 2,262.02
    pounds(class4NI(50_271, rates), 2_262.02);
  });
});

type RepayablePlan = "plan1" | "plan2" | "plan4" | "plan5" | "postgraduate";

/** Annual repayment thresholds. Plan 5 was first repayable in 2026/27. */
const STUDENT_LOANS: Record<TaxYear, Partial<Record<RepayablePlan, number>>> = {
  "2024/25": { plan1: 24_990, plan2: 27_295, plan4: 31_395, postgraduate: 21_000 },
  "2025/26": { plan1: 26_065, plan2: 28_470, plan4: 32_745, postgraduate: 21_000 },
  "2026/27": {
    plan1: 26_900,
    plan2: 29_385,
    plan4: 33_795,
    plan5: 25_000,
    postgraduate: 21_000,
  },
};

describe.each(YEARS)("%s: student loan thresholds", (year) => {
  const rates = getRates(year);
  const cases = Object.entries(STUDENT_LOANS[year]) as [RepayablePlan, number][];

  it.each(cases)("%s (£%i)", (plan, threshold) => {
    // 9% on £1 above the threshold; 6% for postgraduate loans.
    const marginal = plan === "postgraduate" ? 0.06 : 0.09;
    const repay = (income: number) =>
      studentLoanRepayment(income, rates, { plan }).total;
    pounds(repay(threshold - 1), 0);
    pounds(repay(threshold), 0);
    pounds(repay(threshold + 1), marginal);
  });

  if (year !== "2026/27") {
    it("Plan 5 is not repayable", () => {
      const result = studentLoanRepayment(30_000, rates, { plan: "plan5" });
      expect(result.planUnavailable).toBe(true);
      pounds(result.total, 0);
    });
  }
});
