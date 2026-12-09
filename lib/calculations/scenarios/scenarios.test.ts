import { describe, expect, it } from "vitest";
import { getRates } from "../../constants";
import { employerNI } from "../nationalInsurance";
import { calculateLimitedCompany } from "./limitedCompany";
import { calculatePaye } from "./paye";
import { calculateUmbrella, solveGrossPay } from "./umbrella";

const rates = getRates("2026/27");
const ASSIGNMENT = 115_000; // £500/day x 5 x 46

describe("solveGrossPay — the umbrella circular solve", () => {
  it("recomposes exactly to the money available (round trip)", () => {
    const available = 110_000;
    const gross = solveGrossPay(available, rates, { levyRate: 0.005 });

    const recomposed =
      gross + employerNI(gross, rates) + gross * 0.005;

    // Exact to the penny — this is the "no estimates" guarantee.
    expect(recomposed).toBeCloseTo(available, 6);
  });

  it("round trips with employer pension in the mix", () => {
    const available = 90_000;
    const gross = solveGrossPay(available, rates, {
      levyRate: 0.005,
      employerPensionRate: 0.03,
    });
    const recomposed =
      gross + employerNI(gross, rates) + gross * 0.005 + gross * 0.03;
    expect(recomposed).toBeCloseTo(available, 6);
  });

  it("round trips below the employer NI threshold", () => {
    // £4,000 is under the £5,000 secondary threshold, so no employer NI arises.
    const gross = solveGrossPay(4_000, rates, { levyRate: 0.005 });
    expect(gross + employerNI(gross, rates) + gross * 0.005).toBeCloseTo(4_000, 6);
    expect(employerNI(gross, rates)).toBe(0);
  });

  it("picks the correct branch either side of the threshold", () => {
    const below = solveGrossPay(4_000, rates);
    expect(below).toBeCloseTo(4_000, 6);
    const above = solveGrossPay(50_000, rates);
    expect(above).toBeLessThan(50_000);
  });

  it("round trips for a zero-rate employer category (under 21)", () => {
    const gross = solveGrossPay(60_000, rates, { niCategory: "M" });
    expect(gross + employerNI(gross, rates, "M")).toBeCloseTo(60_000, 6);
  });

  it("returns 0 for no available income", () => {
    expect(solveGrossPay(0, rates)).toBe(0);
    expect(solveGrossPay(-100, rates)).toBe(0);
  });
});

describe("calculateUmbrella", () => {
  const base = { assignmentIncome: ASSIGNMENT, umbrellaMargin: 25 * 46 };

  it("leaves no money unaccounted for", () => {
    const r = calculateUmbrella(base, rates);
    // Assignment = margin + employment taxes + personal taxes + take-home.
    expect(r.takeHome + r.totalTax + (base.umbrellaMargin ?? 0)).toBeCloseTo(
      ASSIGNMENT,
      4,
    );
  });

  it("charges more tax once the apprenticeship levy applies", () => {
    const without = calculateUmbrella(base, rates);
    const withLevy = calculateUmbrella(
      { ...base, applyApprenticeshipLevy: true },
      rates,
    );
    expect(withLevy.takeHome).toBeLessThan(without.takeHome);
  });

  it("moves accrued holiday pay out of take-home but keeps it in total capital", () => {
    const rolled = calculateUmbrella(
      { ...base, holidayPayMethod: "advanced" },
      rates,
    );
    const accrued = calculateUmbrella(
      { ...base, holidayPayMethod: "accrued" },
      rates,
    );
    expect(accrued.takeHome).toBeLessThan(rolled.takeHome);
    expect(accrued.totalCapital).toBeCloseTo(rolled.totalCapital, 4);
  });

  it("reduces take-home but preserves capital when pensions are paid", () => {
    const none = calculateUmbrella(base, rates);
    const withPension = calculateUmbrella(
      { ...base, pensionMethod: "salary-sacrifice", employeePensionPercent: 5 },
      rates,
    );
    expect(withPension.takeHome).toBeLessThan(none.takeHome);
    expect(withPension.totalCapital).toBeGreaterThan(none.takeHome);
  });

  it("a bigger margin leaves less take-home", () => {
    const small = calculateUmbrella({ ...base, umbrellaMargin: 500 }, rates);
    const large = calculateUmbrella({ ...base, umbrellaMargin: 5_000 }, rates);
    expect(large.takeHome).toBeLessThan(small.takeHome);
  });

  it("warns when a student loan plan is not repayable in the year", () => {
    const r = calculateUmbrella(
      { ...base, studentLoanPlan: "plan5" },
      getRates("2024/25"),
    );
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});

describe("umbrella employer pension (#57)", () => {
  // Worked by hand (2026/27): £100,000 assignment, £1,040 margin, levy on,
  // 3% employer pension, holiday pay rolled up.
  //   G solves 98,960 = G + 15% x (G - 5,000) + 0.5% x G + 3% x G
  //   G = 99,710 / 1.185 = 84,143.46
  //   Employer NI (84,143.46 - 5,000) x 15% = 11,871.52; levy 420.72
  //   Employer pension 3% x 84,143.46 = 2,524.30
  //   Income tax 7,540 + (84,143.46 - 50,270) x 40% = 21,089.38
  //   Employee NI 3,016 + (84,143.46 - 50,270) x 2% = 3,693.47
  //   Take-home 84,143.46 - 21,089.38 - 3,693.47 = 59,360.61
  //   Total capital 59,360.61 + 2,524.30 = 61,884.91
  //   Tax 11,871.52 + 420.72 + 21,089.38 + 3,693.47 = 37,075.09
  const input = {
    assignmentIncome: 100_000,
    umbrellaMargin: 1_040,
    applyApprenticeshipLevy: true,
    employerPensionPercent: 3,
  };
  const r = calculateUmbrella(input, rates);
  const pence = (value: number) => Math.round(value * 100);

  it("counts employer pension in total capital, not in tax", () => {
    expect(pence(r.takeHome)).toBe(5_936_061);
    expect(pence(r.totalCapital)).toBe(6_188_491);
    expect(pence(r.totalTax)).toBe(3_707_509);
  });

  const employerPensionLine = () =>
    r.lines
      .find((line) => line.label === "Employment costs")
      ?.children?.find((line) => line.label === "Employer's pension");

  it("still accounts for every pound of the assignment", () => {
    const employerPension = employerPensionLine()?.amount ?? 0;
    expect(r.takeHome + r.totalTax + employerPension + input.umbrellaMargin).toBeCloseTo(
      input.assignmentIncome,
      6,
    );
    const charted = r.chartSegments.reduce((sum, segment) => sum + segment.value, 0);
    expect(charted).toBeCloseTo(input.assignmentIncome, 6);
  });

  it("keeps employer pension visible under employment costs", () => {
    expect(pence(employerPensionLine()?.amount ?? 0)).toBe(252_430);
  });
});

describe("calculateLimitedCompany", () => {
  const base = { revenue: ASSIGNMENT };

  it("leaves no money unaccounted for", () => {
    const r = calculateLimitedCompany(base, rates);
    expect(r.takeHome + r.totalTax).toBeCloseTo(ASSIGNMENT, 4);
  });

  it("reduces corporation tax when expenses are claimed", () => {
    const withExpenses = calculateLimitedCompany(
      { ...base, recurringExpenses: 10_000 },
      rates,
    );
    const without = calculateLimitedCompany(base, rates);
    expect(withExpenses.totalTax).toBeLessThan(without.totalTax);
  });

  it("shows the personal allowance salary beating a high salary", () => {
    const efficient = calculateLimitedCompany(
      { ...base, salaryStrategy: "personal-allowance" },
      rates,
    );
    const high = calculateLimitedCompany(
      { ...base, salaryStrategy: "custom", customSalary: 50_000 },
      rates,
    );
    expect(efficient.takeHome).toBeGreaterThan(high.takeHome);
  });

  it("ignores Employment Allowance without a second employee, and warns", () => {
    const claimed = calculateLimitedCompany(
      { ...base, claimEmploymentAllowance: true },
      rates,
    );
    const notClaimed = calculateLimitedCompany(base, rates);
    expect(claimed.totalTax).toBeCloseTo(notClaimed.totalTax, 6);
    expect(claimed.warnings.length).toBeGreaterThan(0);
  });

  it("applies Employment Allowance when there is a second employee", () => {
    const eligible = calculateLimitedCompany(
      {
        ...base,
        salaryStrategy: "custom",
        customSalary: 30_000,
        claimEmploymentAllowance: true,
        hasSecondEmployee: true,
      },
      rates,
    );
    const ineligible = calculateLimitedCompany(
      { ...base, salaryStrategy: "custom", customSalary: 30_000 },
      rates,
    );
    expect(eligible.takeHome).toBeGreaterThan(ineligible.takeHome);
  });

  it("halves dividends for a 50% owned business", () => {
    const full = calculateLimitedCompany(base, rates);
    const half = calculateLimitedCompany(
      { ...base, ownershipSharePercent: 50 },
      rates,
    );
    expect(half.takeHome).toBeLessThan(full.takeHome);
  });

  it("adds a BADR gain net of tax to total capital", () => {
    const withGain = calculateLimitedCompany({ ...base, badrGain: 100_000 }, rates);
    const without = calculateLimitedCompany(base, rates);
    // 18% BADR in 2026/27 leaves £82,000 of a £100,000 gain.
    expect(withGain.totalCapital - without.totalCapital).toBeCloseTo(82_000, 2);
  });
});

describe("calculatePaye", () => {
  it("matches a plain salary calculation", () => {
    const r = calculatePaye({ salary: 60_000 }, rates);
    expect(r.personal.incomeTax.total).toBeCloseTo(11_432, 2);
    expect(r.personal.nationalInsurance).toBeCloseTo(3_210.6, 2);
    expect(r.takeHome).toBeCloseTo(60_000 - 14_642.6, 2);
  });

  it("leaves no money unaccounted for", () => {
    const r = calculatePaye({ salary: 60_000, bonus: 5_000 }, rates);
    expect(r.takeHome + r.totalTax).toBeCloseTo(65_000, 4);
  });

  it("taxes benefits in kind without adding them to take-home", () => {
    const plain = calculatePaye({ salary: 60_000 }, rates);
    const withBenefits = calculatePaye(
      { salary: 60_000, taxableBenefits: 5_000 },
      rates,
    );
    // More income tax, no extra employee NI, and lower take-home.
    expect(withBenefits.personal.incomeTax.total).toBeGreaterThan(
      plain.personal.incomeTax.total,
    );
    expect(withBenefits.personal.nationalInsurance).toBeCloseTo(
      plain.personal.nationalInsurance,
      6,
    );
    expect(withBenefits.takeHome).toBeLessThan(plain.takeHome);
  });

  it("counts bonus and overtime in gross pay", () => {
    const r = calculatePaye(
      { salary: 40_000, bonus: 5_000, overtime: 3_000, cashAllowances: 2_000 },
      rates,
    );
    expect(r.grossInput).toBe(50_000);
  });
});

describe("cross-scenario consistency", () => {
  it("taxes the same salary identically through PAYE and a limited company", () => {
    const paye = calculatePaye({ salary: 12_570 }, rates);
    const ltd = calculateLimitedCompany(
      { revenue: 12_570, salaryStrategy: "personal-allowance" },
      rates,
    );
    expect(paye.personal.incomeTax.total).toBeCloseTo(
      ltd.personal.incomeTax.total,
      6,
    );
    expect(paye.personal.nationalInsurance).toBeCloseTo(
      ltd.personal.nationalInsurance,
      6,
    );
  });

  it("produces a result for every calculator in every supported year", () => {
    for (const year of ["2024/25", "2025/26", "2026/27"] as const) {
      const y = getRates(year);
      expect(calculateUmbrella({ assignmentIncome: ASSIGNMENT }, y).takeHome).toBeGreaterThan(0);
      expect(calculateLimitedCompany({ revenue: ASSIGNMENT }, y).takeHome).toBeGreaterThan(0);
      expect(calculatePaye({ salary: 60_000 }, y).takeHome).toBeGreaterThan(0);
    }
  });

  it("shows the 2026/27 dividend rise costing a limited company more", () => {
    const before = calculateLimitedCompany({ revenue: ASSIGNMENT }, getRates("2025/26"));
    const after = calculateLimitedCompany({ revenue: ASSIGNMENT }, getRates("2026/27"));
    expect(after.takeHome).toBeLessThan(before.takeHome);
  });

  it("chart segments account for every pound of the headline figure", () => {
    // The composition chart is only honest if its slices sum to the total.
    const cases = [
      calculateUmbrella(
        {
          assignmentIncome: ASSIGNMENT,
          umbrellaMargin: 1_150,
          applyApprenticeshipLevy: true,
          holidayPayMethod: "accrued",
          pensionMethod: "net-pay",
          employeePensionPercent: 5,
          studentLoanPlan: "plan2",
        },
        rates,
      ),
      calculateLimitedCompany(
        {
          revenue: ASSIGNMENT,
          recurringExpenses: 8_000,
          ownershipSharePercent: 50,
          distributeAllProfit: false,
          retainedProfit: 5_000,
          studentLoanPlan: "plan2",
        },
        rates,
      ),
      calculatePaye(
        { salary: 60_000, bonus: 5_000, pensionMethod: "net-pay", employeePensionPercent: 5 },
        rates,
      ),
    ];

    for (const result of cases) {
      const summed = result.chartSegments.reduce((s, seg) => s + seg.value, 0);
      expect(summed).toBeCloseTo(result.grossInput, 4);
    }
  });

  it("returns zeros rather than NaN for empty input", () => {
    for (const r of [
      calculateUmbrella({ assignmentIncome: 0 }, rates),
      calculateLimitedCompany({ revenue: 0 }, rates),
      calculatePaye({ salary: 0 }, rates),
    ]) {
      expect(r.takeHome).toBe(0);
      expect(r.totalTax).toBe(0);
      expect(r.effectiveRate).toBe(0);
    }
  });
});

describe("relief at source", () => {
  // Hand-worked 2026/27 figures. The contribution percentage is the gross amount
  // reaching the pension; the member pays 80% of it and the provider claims 20%
  // from HMRC. With higher-rate relief given through the wider basic-rate band,
  // a member ends up exactly where a net-pay member does.
  const paye = (salary: number, method: "net-pay" | "relief-at-source", percent: number) =>
    calculatePaye(
      { salary, pensionMethod: method, employeePensionPercent: percent, employerPensionPercent: 0 },
      rates,
    );

  it("deducts only the member's net payment from take-home", () => {
    // Gross 1,500, member pays 1,200. Tax (30,000 - 12,570) x 20% = 3,486;
    // NI (30,000 - 12,570) x 8% = 1,394.40.
    // Take-home 30,000 - 3,486 - 1,394.40 - 1,200 = 23,919.60.
    const r = paye(30_000, "relief-at-source", 5);
    expect(r.takeHome).toBeCloseTo(23_919.6, 6);
    // Total capital includes the 300 the provider claims: 23,919.60 + 1,500.
    expect(r.totalCapital).toBeCloseTo(25_419.6, 6);
    expect(r.notes.some((note) => note.startsWith("Relief at source"))).toBe(true);
    const summed = r.chartSegments.reduce((s, seg) => s + seg.value, 0);
    expect(summed).toBeCloseTo(30_000, 6);
  });

  it("matches net pay for a basic-rate taxpayer", () => {
    expect(paye(30_000, "relief-at-source", 5).takeHome).toBeCloseTo(
      paye(30_000, "net-pay", 5).takeHome,
      6,
    );
  });

  it("matches net pay for a higher-rate taxpayer", () => {
    // Gross 6,000, member pays 4,800. Basic band 37,700 + 6,000 = 43,700.
    // Tax 43,700 x 20% + (47,430 - 43,700) x 40% = 8,740 + 1,492 = 10,232.
    // NI 3,016 + 194.60 = 3,210.60. Take-home 60,000 - 10,232 - 3,210.60 - 4,800.
    const r = paye(60_000, "relief-at-source", 10);
    expect(r.takeHome).toBeCloseTo(41_757.4, 6);
    expect(paye(60_000, "net-pay", 10).takeHome).toBeCloseTo(41_757.4, 6);
  });

  it("keeps the full personal allowance when the gross contribution brings income to £100,000 or less", () => {
    // Gross 11,000 takes adjusted net income to 99,000, so no taper.
    // Tax 48,700 x 20% + (97,430 - 48,700) x 40% = 9,740 + 19,492 = 29,232.
    // NI 3,016 + (110,000 - 50,270) x 2% = 4,210.60.
    // Take-home 110,000 - 29,232 - 4,210.60 - 8,800 = 67,757.40.
    const r = paye(110_000, "relief-at-source", 10);
    expect(r.personal.adjustedNetIncome).toBeCloseTo(99_000, 6);
    expect(r.personal.incomeTax.allowance).toBe(12_570);
    expect(r.personal.incomeTax.total).toBeCloseTo(29_232, 6);
    expect(r.takeHome).toBeCloseTo(67_757.4, 6);
    expect(paye(110_000, "net-pay", 10).takeHome).toBeCloseTo(67_757.4, 6);
  });

  it("applies to umbrella workers the same way", () => {
    const umbrella = (pensionMethod: "net-pay" | "relief-at-source") =>
      calculateUmbrella(
        {
          assignmentIncome: ASSIGNMENT,
          umbrellaMargin: 1_150,
          pensionMethod,
          employeePensionPercent: 5,
        },
        rates,
      );
    const ras = umbrella("relief-at-source");
    expect(ras.takeHome).toBeCloseTo(umbrella("net-pay").takeHome, 6);
    expect(ras.notes.some((note) => note.startsWith("Relief at source"))).toBe(true);
    const summed = ras.chartSegments.reduce((s, seg) => s + seg.value, 0);
    expect(summed).toBeCloseTo(ras.grossInput, 6);
  });

  it("applies to a limited company director's salary", () => {
    const company = (pensionMethod: "none" | "relief-at-source") =>
      calculateLimitedCompany(
        {
          revenue: ASSIGNMENT,
          salaryStrategy: "personal-allowance",
          pensionMethod,
          employeePensionPercent: 10,
        },
        rates,
      );
    const none = company("none");
    const ras = company("relief-at-source");
    // Gross 10% x 12,570 = 1,257 reaches the pension, of which the member pays
    // 1,005.60 and the provider claims 251.40.
    expect(ras.totalCapital - ras.takeHome - (none.totalCapital - none.takeHome)).toBeCloseTo(
      1_257,
      6,
    );
    expect(ras.personal.adjustedNetIncome).toBeCloseTo(none.personal.adjustedNetIncome - 1_257, 6);
    expect(ras.notes.some((note) => note.startsWith("Relief at source"))).toBe(true);
    const summed = ras.chartSegments.reduce((s, seg) => s + seg.value, 0);
    expect(summed).toBeCloseTo(ras.grossInput, 6);
  });

  describe("extends the dividend bands too (#54)", () => {
    // Worked by hand (2026/27, £115,000 revenue, personal-allowance salary):
    //   Employer NI (12,570 - 5,000) x 15% = 1,135.50
    //   Profit 115,000 - 12,570 - 1,135.50 = 101,294.50
    //   Corporation tax 25,323.625 - 3/200 x 148,705.50 = 23,093.0425
    //   Dividends 78,201.4575; salary uses the whole personal allowance.
    // Without a contribution: 500 at 0%, 37,200 x 10.75% = 3,999.00,
    //   40,501.4575 x 35.75% = 14,479.27; dividend tax 18,478.27.
    // With 10% relief at source (gross 1,257), FA 2004 s192(4) lifts the basic
    //   rate limit to 38,957: 500 at 0%, 38,457 x 10.75% = 4,134.1275,
    //   39,244.4575 x 35.75% = 14,029.89; dividend tax 18,164.02.
    // Saving 1,257 x (35.75% - 10.75%) = 314.25.
    const company = (
      pensionMethod: "none" | "relief-at-source",
      region: "uk" | "scotland" = "uk",
    ) =>
      calculateLimitedCompany(
        {
          revenue: ASSIGNMENT,
          salaryStrategy: "personal-allowance",
          pensionMethod,
          employeePensionPercent: 10,
          region,
        },
        rates,
      );
    const pence = (value: number) => Math.round(value * 100);

    it("charges the hand-worked dividend tax with and without the contribution", () => {
      expect(pence(company("none").personal.dividendTax.total)).toBe(1_847_827);
      expect(pence(company("relief-at-source").personal.dividendTax.total)).toBe(1_816_402);
    });

    it("costs the member 1,005.60 but gives back 314.25 in dividend tax", () => {
      expect(company("relief-at-source").takeHome).toBeCloseTo(
        company("none").takeHome - 1_005.6 + 314.25,
        6,
      );
    });

    it("applies the same UK dividend limits to a Scottish director (ITA 2007 s13(5))", () => {
      expect(pence(company("relief-at-source", "scotland").personal.dividendTax.total)).toBe(
        1_816_402,
      );
    });
  });
});
