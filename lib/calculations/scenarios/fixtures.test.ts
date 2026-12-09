import { describe, expect, it } from "vitest";
import { getRates } from "../../constants";
import type { BreakdownLine, CalculatorResult } from "./types";
import { calculateLimitedCompany, type LimitedCompanyInput } from "./limitedCompany";
import { calculatePaye, type PayeInput } from "./paye";
import { calculateUmbrella, type UmbrellaInput } from "./umbrella";

/**
 * Hand-worked fixtures: one set per calculator per supported tax year (#37).
 *
 * Every expected figure below was worked out independently of this engine, in
 * exact arithmetic, from the published rates, and the working is kept beside
 * the figures so a reviewer can check each one by hand. Figures are rounded to
 * the penny; none sits on a half-penny boundary.
 *
 * Sources (all checked on 9 December 2026):
 * - GOV.UK, "Rates and thresholds for employers 2024 to 2025",
 *   "... 2025 to 2026" and "... 2026 to 2027": personal allowance, income tax
 *   bands (England, Wales and Northern Ireland, and Scotland), NI thresholds and
 *   rates (category A), student loan thresholds, Apprenticeship Levy.
 * - GOV.UK, "Income Tax rates and Personal Allowances" and "Income Tax rates and
 *   allowances: current and past": the £100,000 allowance taper.
 * - GOV.UK, "Corporation Tax rates and allowances"; HMRC Company Taxation Manual
 *   CTM03925 and CTM03930: the 19% and 25% rates, £50,000 and £250,000 limits,
 *   and the 3/200 marginal relief fraction.
 * - GOV.UK, "Tax on dividends": the £500 allowance and the dividend rates
 *   (8.75%, 33.75%, 39.35% to 2025/26; 10.75%, 35.75%, 39.35% from 2026/27).
 *   Dividends are taxed with UK bands, also for Scottish taxpayers.
 *
 * Fixtures that use features with an open question are avoided on purpose:
 * umbrella employer pension and relief-at-source pensions with dividends (#54).
 */

type Expected = Partial<Record<
  | "takeHome"
  | "totalCapital"
  | "incomeTax"
  | "nationalInsurance"
  | "studentLoan"
  | "dividendTax"
  | "grossPay"
  | "employerNI"
  | "apprenticeshipLevy"
  | "corporationTax"
  | "dividends",
  number
>>;

type Fixture =
  | { calculator: "paye"; input: PayeInput }
  | { calculator: "umbrella"; input: UmbrellaInput }
  | { calculator: "limitedCompany"; input: LimitedCompanyInput };

type Case = Fixture & {
  name: string;
  taxYear: "2024/25" | "2025/26" | "2026/27";
  expected: Expected;
  working: string[];
};

function run(c: Case): CalculatorResult {
  const rates = getRates(c.taxYear);
  switch (c.calculator) {
    case "paye":
      return calculatePaye(c.input, rates);
    case "umbrella":
      return calculateUmbrella(c.input, rates);
    case "limitedCompany":
      return calculateLimitedCompany(c.input, rates);
  }
}

function findLine(lines: BreakdownLine[], label: string): BreakdownLine | undefined {
  for (const line of lines) {
    if (line.label === label) return line;
    const child = line.children && findLine(line.children, label);
    if (child) return child;
  }
  return undefined;
}

function lineAmount(result: CalculatorResult, label: string): number {
  const line = findLine(result.lines, label);
  if (!line) throw new Error(`No "${label}" line in the breakdown`);
  return line.amount;
}

/** What the engine produced for each expected key. */
function actual(result: CalculatorResult, key: keyof Expected): number {
  const p = result.personal;
  switch (key) {
    case "takeHome":
      return result.takeHome;
    case "totalCapital":
      return result.totalCapital;
    case "incomeTax":
      return p.incomeTax.total;
    case "nationalInsurance":
      return p.nationalInsurance;
    case "studentLoan":
      return p.studentLoan.total;
    case "dividendTax":
      return p.dividendTax.total;
    case "grossPay":
      return lineAmount(result, "Gross taxable pay");
    case "employerNI":
      return lineAmount(result, "Employer's National Insurance");
    case "apprenticeshipLevy":
      return lineAmount(result, "Apprenticeship Levy");
    case "corporationTax":
      return lineAmount(result, "Corporation tax");
    case "dividends":
      return lineAmount(result, "Dividends");
  }
}

const toPence = (value: number) => Math.round(value * 100);

const CASES: Case[] = [
  {
    name: "PAYE 2024/25: £52,000 salary + £3,000 bonus, Plan 2, 5% net-pay pension, 3% employer",
    calculator: "paye",
    taxYear: "2024/25",
    input: { salary: 52000, bonus: 3000, studentLoanPlan: "plan2", pensionMethod: "net-pay", employeePensionPercent: 5, employerPensionPercent: 3 },
    expected: {
      takeHome: 38313.95,
      totalCapital: 42713.95,
      incomeTax: 8332.00,
      nationalInsurance: 3110.60,
      studentLoan: 2493.45,
    },
    working: [
      "Gross pay 55,000.00",
      "Net-pay pension 5% x 55,000.00 = 2,750.00, deducted before income tax only",
      "Employer pension 3% x 55,000.00 = 1,650.00",
      "Taxable income 52,250.00 - allowance 12,570.00 = 39,680.00",
      "Income tax on taxable 39,680.00: 37,700.00 x 20% = 7,540.00; 1,980.00 x 40% = 792.00. Total 8,332.00",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (55,000.00 - 50,270) x 2% = 94.60. Total 3,110.60",
      "Plan 2 student loan: (55,000.00 - 27,295) x 9% = 2,493.45",
      "Take-home 55,000.00 - 8,332.00 - 3,110.60 - 2,493.45 - 2,750.00 = 38,313.95",
      "Total capital 38,313.95 + 4,400.00 pension = 42,713.95",
    ],
  },
  {
    name: "PAYE 2024/25: Scottish taxpayer on £45,000",
    calculator: "paye",
    taxYear: "2024/25",
    input: { salary: 45000, region: "scotland", employerPensionPercent: 0 },
    expected: {
      takeHome: 35477.29,
      totalCapital: 35477.29,
      incomeTax: 6928.31,
      nationalInsurance: 2594.40,
      studentLoan: 0.00,
    },
    working: [
      "Gross pay 45,000.00",
      "Taxable income 45,000.00 - allowance 12,570.00 = 32,430.00",
      "Scottish income tax on taxable 32,430.00: 2,306.00 x 19% = 438.14; 11,685.00 x 20% = 2,337.00; 17,101.00 x 21% = 3,591.21; 1,338.00 x 42% = 561.96. Total 6,928.31",
      "Employee NI: (45,000.00 - 12,570) x 8% = 2,594.40. Total 2,594.40",
      "Take-home 45,000.00 - 6,928.31 - 2,594.40 = 35,477.29",
    ],
  },
  {
    name: "Umbrella 2024/25: £100,000 assignment, £1,040 margin, Apprenticeship Levy",
    calculator: "umbrella",
    taxYear: "2024/25",
    input: { assignmentIncome: 100000, umbrellaMargin: 1040, applyApprenticeshipLevy: true, holidayPayMethod: "advanced" },
    expected: {
      takeHome: 61410.56,
      totalCapital: 61410.56,
      grossPay: 87677.87,
      employerNI: 10843.75,
      apprenticeshipLevy: 438.39,
      incomeTax: 22503.15,
      nationalInsurance: 3764.16,
    },
    working: [
      "Available for employment 100,000 - margin 1,040 = 98,960.00",
      "Gross pay G solves P = G + (G - 9,100) x 13.8% + G x 0.5%: G = (98,960.00 + 9,100 x 13.8%) / (1 + 13.8% + 0.5%) = 87,677.87",
      "Employer NI (87,677.87 - 9,100) x 13.8% = 10,843.75; levy 87,677.87 x 0.5% = 438.39",
      "Taxable income 87,677.87 - allowance 12,570.00 = 75,107.87",
      "Income tax on taxable 75,107.87: 37,700.00 x 20% = 7,540.00; 37,407.87 x 40% = 14,963.15. Total 22,503.15",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (87,677.87 - 50,270) x 2% = 748.16. Total 3,764.16",
      "Take-home 87,677.87 - 22,503.15 - 3,764.16 = 61,410.56 (holiday pay rolled up)",
    ],
  },
  {
    name: "Limited company 2024/25: £100,000 revenue, £4,000 expenses, personal-allowance salary",
    calculator: "limitedCompany",
    taxYear: "2024/25",
    input: { revenue: 100000, recurringExpenses: 4000, salaryStrategy: "personal-allowance" },
    expected: {
      takeHome: 64915.15,
      totalCapital: 64915.15,
      corporationTax: 18232.05,
      employerNI: 478.86,
      dividends: 64719.09,
      incomeTax: 0.00,
      dividendTax: 12373.94,
      nationalInsurance: 0.00,
    },
    working: [
      "Director's salary (personal-allowance) 12,570.00",
      "Employer NI (12,570.00 - 9,100) x 13.8% = 478.86; no Employment Allowance (sole director)",
      "Profit 100,000 - expenses 4,000 - salary 12,570.00 - employer NI 478.86 = 82,951.14",
      "Corporation tax 82,951.14 x 25% = 20,737.78 less marginal relief 3/200 x (250,000 - 82,951.14) = 2,505.73; 18,232.05",
      "Dividends (all post-tax profit) 82,951.14 - 18,232.05 = 64,719.09",
      "Salary 12,570.00 is within the allowance 12,570.00: no income tax; 0.00 of allowance left for dividends",
      "Dividend tax: 500.00 at 0% (dividend allowance); 37,200.00 x 8.75% = 3,255.00; 27,019.09 x 33.75% = 9,118.94. Total 12,373.94",
      "Employee NI: salary 12,570.00 is not above the primary threshold 12,570: 0",
      "Take-home 12,570.00 + 64,719.09 - 12,373.94 = 64,915.15",
    ],
  },
  {
    name: "PAYE 2025/26: £52,000 salary + £3,000 bonus, Plan 2, 5% net-pay pension, 3% employer",
    calculator: "paye",
    taxYear: "2025/26",
    input: { salary: 52000, bonus: 3000, studentLoanPlan: "plan2", pensionMethod: "net-pay", employeePensionPercent: 5, employerPensionPercent: 3 },
    expected: {
      takeHome: 38419.70,
      totalCapital: 42819.70,
      incomeTax: 8332.00,
      nationalInsurance: 3110.60,
      studentLoan: 2387.70,
    },
    working: [
      "Gross pay 55,000.00",
      "Net-pay pension 5% x 55,000.00 = 2,750.00, deducted before income tax only",
      "Employer pension 3% x 55,000.00 = 1,650.00",
      "Taxable income 52,250.00 - allowance 12,570.00 = 39,680.00",
      "Income tax on taxable 39,680.00: 37,700.00 x 20% = 7,540.00; 1,980.00 x 40% = 792.00. Total 8,332.00",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (55,000.00 - 50,270) x 2% = 94.60. Total 3,110.60",
      "Plan 2 student loan: (55,000.00 - 28,470) x 9% = 2,387.70",
      "Take-home 55,000.00 - 8,332.00 - 3,110.60 - 2,387.70 - 2,750.00 = 38,419.70",
      "Total capital 38,419.70 + 4,400.00 pension = 42,819.70",
    ],
  },
  {
    name: "PAYE 2025/26: Scottish taxpayer on £45,000",
    calculator: "paye",
    taxYear: "2025/26",
    input: { salary: 45000, region: "scotland", employerPensionPercent: 0 },
    expected: {
      takeHome: 35491.80,
      totalCapital: 35491.80,
      incomeTax: 6913.80,
      nationalInsurance: 2594.40,
      studentLoan: 0.00,
    },
    working: [
      "Gross pay 45,000.00",
      "Taxable income 45,000.00 - allowance 12,570.00 = 32,430.00",
      "Scottish income tax on taxable 32,430.00: 2,827.00 x 19% = 537.13; 12,094.00 x 20% = 2,418.80; 16,171.00 x 21% = 3,395.91; 1,338.00 x 42% = 561.96. Total 6,913.80",
      "Employee NI: (45,000.00 - 12,570) x 8% = 2,594.40. Total 2,594.40",
      "Take-home 45,000.00 - 6,913.80 - 2,594.40 = 35,491.80",
    ],
  },
  {
    name: "Umbrella 2025/26: £130,000 assignment, £1,040 margin, Apprenticeship Levy",
    calculator: "umbrella",
    taxYear: "2025/26",
    input: { assignmentIncome: 130000, umbrellaMargin: 1040, applyApprenticeshipLevy: true, holidayPayMethod: "advanced" },
    expected: {
      takeHome: 73232.55,
      totalCapital: 73232.55,
      grossPay: 112303.03,
      employerNI: 16095.45,
      apprenticeshipLevy: 561.52,
      incomeTax: 34813.82,
      nationalInsurance: 4256.66,
    },
    working: [
      "Available for employment 130,000 - margin 1,040 = 128,960.00",
      "Gross pay G solves P = G + (G - 5,000) x 15% + G x 0.5%: G = (128,960.00 + 5,000 x 15%) / (1 + 15% + 0.5%) = 112,303.03",
      "Employer NI (112,303.03 - 5,000) x 15% = 16,095.45; levy 112,303.03 x 0.5% = 561.52",
      "Adjusted net income 112,303.03 is over 100,000: allowance 12,570 - (112,303.03 - 100,000) / 2 = 6,418.48",
      "Taxable income 112,303.03 - allowance 6,418.48 = 105,884.55",
      "Income tax on taxable 105,884.55: 37,700.00 x 20% = 7,540.00; 68,184.55 x 40% = 27,273.82. Total 34,813.82",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (112,303.03 - 50,270) x 2% = 1,240.66. Total 4,256.66",
      "Take-home 112,303.03 - 34,813.82 - 4,256.66 = 73,232.55 (holiday pay rolled up)",
    ],
  },
  {
    name: "Limited company 2025/26: £100,000 revenue, £4,000 expenses, personal-allowance salary",
    calculator: "limitedCompany",
    taxYear: "2025/26",
    input: { revenue: 100000, recurringExpenses: 4000, salaryStrategy: "personal-allowance" },
    expected: {
      takeHome: 64595.40,
      totalCapital: 64595.40,
      corporationTax: 18058.04,
      employerNI: 1135.50,
      dividends: 64236.46,
      incomeTax: 0.00,
      dividendTax: 12211.05,
      nationalInsurance: 0.00,
    },
    working: [
      "Director's salary (personal-allowance) 12,570.00",
      "Employer NI (12,570.00 - 5,000) x 15% = 1,135.50; no Employment Allowance (sole director)",
      "Profit 100,000 - expenses 4,000 - salary 12,570.00 - employer NI 1,135.50 = 82,294.50",
      "Corporation tax 82,294.50 x 25% = 20,573.62 less marginal relief 3/200 x (250,000 - 82,294.50) = 2,515.58; 18,058.04",
      "Dividends (all post-tax profit) 82,294.50 - 18,058.04 = 64,236.46",
      "Salary 12,570.00 is within the allowance 12,570.00: no income tax; 0.00 of allowance left for dividends",
      "Dividend tax: 500.00 at 0% (dividend allowance); 37,200.00 x 8.75% = 3,255.00; 26,536.46 x 33.75% = 8,956.05. Total 12,211.05",
      "Employee NI: salary 12,570.00 is not above the primary threshold 12,570: 0",
      "Take-home 12,570.00 + 64,236.46 - 12,211.05 = 64,595.40",
    ],
  },
  {
    name: "PAYE 2026/27: £52,000 salary + £3,000 bonus, Plan 2, 5% net-pay pension, 3% employer",
    calculator: "paye",
    taxYear: "2026/27",
    input: { salary: 52000, bonus: 3000, studentLoanPlan: "plan2", pensionMethod: "net-pay", employeePensionPercent: 5, employerPensionPercent: 3 },
    expected: {
      takeHome: 38502.05,
      totalCapital: 42902.05,
      incomeTax: 8332.00,
      nationalInsurance: 3110.60,
      studentLoan: 2305.35,
    },
    working: [
      "Gross pay 55,000.00",
      "Net-pay pension 5% x 55,000.00 = 2,750.00, deducted before income tax only",
      "Employer pension 3% x 55,000.00 = 1,650.00",
      "Taxable income 52,250.00 - allowance 12,570.00 = 39,680.00",
      "Income tax on taxable 39,680.00: 37,700.00 x 20% = 7,540.00; 1,980.00 x 40% = 792.00. Total 8,332.00",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (55,000.00 - 50,270) x 2% = 94.60. Total 3,110.60",
      "Plan 2 student loan: (55,000.00 - 29,385) x 9% = 2,305.35",
      "Take-home 55,000.00 - 8,332.00 - 3,110.60 - 2,305.35 - 2,750.00 = 38,502.05",
      "Total capital 38,502.05 + 4,400.00 pension = 42,902.05",
    ],
  },
  {
    name: "PAYE 2026/27: Scottish taxpayer on £45,000",
    calculator: "paye",
    taxYear: "2026/27",
    input: { salary: 45000, region: "scotland", employerPensionPercent: 0 },
    expected: {
      takeHome: 35523.55,
      totalCapital: 35523.55,
      incomeTax: 6882.05,
      nationalInsurance: 2594.40,
      studentLoan: 0.00,
    },
    working: [
      "Gross pay 45,000.00",
      "Taxable income 45,000.00 - allowance 12,570.00 = 32,430.00",
      "Scottish income tax on taxable 32,430.00: 3,967.00 x 19% = 753.73; 12,989.00 x 20% = 2,597.80; 14,136.00 x 21% = 2,968.56; 1,338.00 x 42% = 561.96. Total 6,882.05",
      "Employee NI: (45,000.00 - 12,570) x 8% = 2,594.40. Total 2,594.40",
      "Take-home 45,000.00 - 6,882.05 - 2,594.40 = 35,523.55",
    ],
  },
  {
    name: "Umbrella 2026/27: £100,000 assignment, £1,040 margin, Apprenticeship Levy",
    calculator: "umbrella",
    taxYear: "2026/27",
    input: { assignmentIncome: 100000, umbrellaMargin: 1040, applyApprenticeshipLevy: true, holidayPayMethod: "advanced" },
    expected: {
      takeHome: 60628.22,
      totalCapital: 60628.22,
      grossPay: 86329.00,
      employerNI: 12199.35,
      apprenticeshipLevy: 431.65,
      incomeTax: 21963.60,
      nationalInsurance: 3737.18,
    },
    working: [
      "Available for employment 100,000 - margin 1,040 = 98,960.00",
      "Gross pay G solves P = G + (G - 5,000) x 15% + G x 0.5%: G = (98,960.00 + 5,000 x 15%) / (1 + 15% + 0.5%) = 86,329.00",
      "Employer NI (86,329.00 - 5,000) x 15% = 12,199.35; levy 86,329.00 x 0.5% = 431.65",
      "Taxable income 86,329.00 - allowance 12,570.00 = 73,759.00",
      "Income tax on taxable 73,759.00: 37,700.00 x 20% = 7,540.00; 36,059.00 x 40% = 14,423.60. Total 21,963.60",
      "Employee NI: (50,270.00 - 12,570) x 8% = 3,016.00; (86,329.00 - 50,270) x 2% = 721.18. Total 3,737.18",
      "Take-home 86,329.00 - 21,963.60 - 3,737.18 = 60,628.22 (holiday pay rolled up)",
    ],
  },
  {
    name: "Limited company 2026/27: £100,000 revenue, £4,000 expenses, personal-allowance salary",
    calculator: "limitedCompany",
    taxYear: "2026/27",
    input: { revenue: 100000, recurringExpenses: 4000, salaryStrategy: "personal-allowance" },
    expected: {
      takeHome: 63320.67,
      totalCapital: 63320.67,
      corporationTax: 18058.04,
      employerNI: 1135.50,
      dividends: 64236.46,
      incomeTax: 0.00,
      dividendTax: 13485.78,
      nationalInsurance: 0.00,
    },
    working: [
      "Director's salary (personal-allowance) 12,570.00",
      "Employer NI (12,570.00 - 5,000) x 15% = 1,135.50; no Employment Allowance (sole director)",
      "Profit 100,000 - expenses 4,000 - salary 12,570.00 - employer NI 1,135.50 = 82,294.50",
      "Corporation tax 82,294.50 x 25% = 20,573.62 less marginal relief 3/200 x (250,000 - 82,294.50) = 2,515.58; 18,058.04",
      "Dividends (all post-tax profit) 82,294.50 - 18,058.04 = 64,236.46",
      "Salary 12,570.00 is within the allowance 12,570.00: no income tax; 0.00 of allowance left for dividends",
      "Dividend tax: 500.00 at 0% (dividend allowance); 37,200.00 x 10.75% = 3,999.00; 26,536.46 x 35.75% = 9,486.78. Total 13,485.78",
      "Employee NI: salary 12,570.00 is not above the primary threshold 12,570: 0",
      "Take-home 12,570.00 + 64,236.46 - 13,485.78 = 63,320.67",
    ],
  },
  {
    name: "Limited company 2026/27: Scottish director, £80,000 revenue, secondary-threshold salary",
    calculator: "limitedCompany",
    taxYear: "2026/27",
    input: { revenue: 80000, salaryStrategy: "secondary-threshold", region: "scotland" },
    expected: {
      takeHome: 55012.21,
      totalCapital: 55012.21,
      corporationTax: 16125.00,
      employerNI: 0.00,
      dividends: 58875.00,
      incomeTax: 0.00,
      dividendTax: 8862.79,
      nationalInsurance: 0.00,
    },
    working: [
      "Director's salary (secondary-threshold) 5,000.00",
      "Employer NI (5,000.00 - 5,000) x 15% = 0.00; no Employment Allowance (sole director)",
      "Profit 80,000 - expenses 0 - salary 5,000.00 - employer NI 0.00 = 75,000.00",
      "Corporation tax 75,000.00 x 25% = 18,750.00 less marginal relief 3/200 x (250,000 - 75,000.00) = 2,625.00; 16,125.00",
      "Dividends (all post-tax profit) 75,000.00 - 16,125.00 = 58,875.00",
      "Salary 5,000.00 is within the allowance 12,570.00: no income tax; 7,570.00 of allowance left for dividends",
      "Dividends use UK bands and rates, also for a Scottish taxpayer",
      "Dividend tax: 500.00 at 0% (dividend allowance); 37,200.00 x 10.75% = 3,999.00; 13,605.00 x 35.75% = 4,863.79. Total 8,862.79",
      "Employee NI: salary 5,000.00 is not above the primary threshold 12,570: 0",
      "Take-home 5,000.00 + 58,875.00 - 8,862.79 = 55,012.21",
    ],
  },
];

describe("hand-worked fixtures (#37)", () => {
  it("covers every calculator in every supported year, with a Scottish case each year", () => {
    for (const year of ["2024/25", "2025/26", "2026/27"] as const) {
      const inYear = CASES.filter((c) => c.taxYear === year);
      for (const calculator of ["paye", "umbrella", "limitedCompany"] as const) {
        expect(inYear.some((c) => c.calculator === calculator)).toBe(true);
      }
      expect(inYear.some((c) => c.input.region === "scotland")).toBe(true);
    }
  });

  describe.each(CASES)("$name", (c) => {
    const result = run(c);

    it.each(Object.entries(c.expected) as [keyof Expected, number][])(
      "%s is correct to the penny",
      (key, expected) => {
        expect(toPence(actual(result, key))).toBe(toPence(expected));
      },
    );

    it("is worked for the right tax year", () => {
      expect(result.taxYear).toBe(c.taxYear);
      expect(c.working.length).toBeGreaterThan(0);
    });
  });
});

