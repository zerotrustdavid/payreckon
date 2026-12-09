import { describe, expect, it } from "vitest";
import { getRates, TAX_YEARS } from "../constants";
import type { TaxYearRates } from "../constants/types";
import { pensionContributions, reliefAtSourceNote, type PensionInput } from "./pension";

// Every expected figure below is worked out by hand from the 2026/27 rate file:
// qualifying earnings £6,240–£50,270, auto-enrolment trigger £10,000, and a UK
// basic rate of 20% for relief at source. Comments show the arithmetic.
const rates = getRates("2026/27");

/** Money is compared to well below a penny; anything looser hides real errors. */
const EXACT = 6;

function run(grossPay: number, input: PensionInput) {
  return pensionContributions(grossPay, rates, input);
}

describe("pensionContributions — method", () => {
  it("returns nothing at all when there is no pension", () => {
    const result = run(40_000, {
      method: "none",
      basis: "percentage",
      value: 5,
      employerValue: 3,
    });
    expect(result).toEqual({
      employeeContribution: 0,
      employerContribution: 0,
      taxRelievedAmount: 0,
      niRelievedAmount: 0,
      bandExtension: 0,
      totalContribution: 0,
      memberCost: 0,
      reliefAtSourceTopUp: 0,
    });
  });

  it("salary sacrifice escapes both income tax and NI", () => {
    // 5% x 40,000 = 2,000
    const result = run(40_000, { method: "salary-sacrifice", basis: "percentage", value: 5 });
    expect(result.employeeContribution).toBeCloseTo(2_000, EXACT);
    expect(result.taxRelievedAmount).toBeCloseTo(2_000, EXACT);
    expect(result.niRelievedAmount).toBeCloseTo(2_000, EXACT);
    expect(result.bandExtension).toBe(0);
    expect(result.memberCost).toBeCloseTo(2_000, EXACT);
    expect(result.reliefAtSourceTopUp).toBe(0);
  });

  it("net pay escapes income tax but not NI", () => {
    const result = run(40_000, { method: "net-pay", basis: "fixed", value: 3_000 });
    expect(result.employeeContribution).toBe(3_000);
    expect(result.taxRelievedAmount).toBe(3_000);
    expect(result.niRelievedAmount).toBe(0);
    expect(result.bandExtension).toBe(0);
    expect(result.memberCost).toBe(3_000);
    expect(result.reliefAtSourceTopUp).toBe(0);
  });

  it("relief at source is paid net of 20% and extends the basic-rate band by the gross", () => {
    // Gross contribution 5% x 30,000 = 1,500. The member pays 1,500 x 80% = 1,200
    // and the provider claims 1,500 x 20% = 300 from HMRC.
    const result = run(30_000, { method: "relief-at-source", basis: "percentage", value: 5 });
    expect(result.employeeContribution).toBeCloseTo(1_500, EXACT);
    expect(result.reliefAtSourceTopUp).toBeCloseTo(300, EXACT);
    expect(result.memberCost).toBeCloseTo(1_200, EXACT);
    expect(result.bandExtension).toBeCloseTo(1_500, EXACT);
    expect(result.taxRelievedAmount).toBe(0);
    expect(result.niRelievedAmount).toBe(0);
  });

  it("refuses to guess the relief-at-source rate when the basic band is missing", () => {
    const broken: TaxYearRates = {
      ...rates,
      incomeTax: {
        ...rates.incomeTax,
        ukBands: rates.incomeTax.ukBands.filter((band) => band.name !== "Basic rate"),
      },
    };
    expect(() =>
      pensionContributions(30_000, broken, {
        method: "relief-at-source",
        basis: "fixed",
        value: 1_000,
      }),
    ).toThrow(/basic rate/i);
  });

  it.each(TAX_YEARS)(
    "can use one relief-at-source rate for every member in %s",
    (taxYear) => {
      // PTM044220: relief is given at the Scottish basic rate for Scottish
      // taxpayers and the basic rate elsewhere (Wales has used the UK rate so far).
      // pension.ts relies on these being equal.
      const yearRates = getRates(taxYear);
      const basic = (bands: TaxYearRates["incomeTax"]["ukBands"]) =>
        bands.find((band) => band.name === "Basic rate")?.rate;
      expect(basic(yearRates.incomeTax.ukBands)).toBe(0.2);
      expect(basic(yearRates.incomeTax.scottishBands)).toBe(
        basic(yearRates.incomeTax.ukBands),
      );
    },
  );

  it("explains relief at source using the year's basic rate", () => {
    expect(reliefAtSourceNote(rates)).toMatch(/less 20% basic-rate tax relief/);
  });
});

describe("pensionContributions — basis", () => {
  it("applies a percentage to the whole of gross pay by default", () => {
    // 5% x 30,000 = 1,500; employer 3% x 30,000 = 900
    const result = run(30_000, {
      method: "net-pay",
      basis: "percentage",
      value: 5,
      employerValue: 3,
    });
    expect(result.employeeContribution).toBeCloseTo(1_500, EXACT);
    expect(result.employerContribution).toBeCloseTo(900, EXACT);
    expect(result.totalContribution).toBeCloseTo(2_400, EXACT);
  });

  it("uses a fixed amount as given, for both employee and employer", () => {
    const result = run(30_000, {
      method: "salary-sacrifice",
      basis: "fixed",
      value: 1_234.56,
      employerValue: 789.01,
    });
    expect(result.employeeContribution).toBe(1_234.56);
    expect(result.employerContribution).toBe(789.01);
    expect(result.totalContribution).toBeCloseTo(2_023.57, EXACT);
  });

  it("ignores the qualifying earnings band for fixed amounts", () => {
    // Gross pay is under the £6,240 lower limit, but a fixed amount is not a share of earnings.
    const result = run(5_000, {
      method: "net-pay",
      basis: "fixed",
      value: 1_000,
      useQualifyingEarnings: true,
    });
    expect(result.employeeContribution).toBe(1_000);
  });

  it("never takes more from the employee than their gross pay", () => {
    expect(
      run(20_000, { method: "net-pay", basis: "fixed", value: 50_000 }).employeeContribution,
    ).toBe(20_000);
    expect(
      run(10_000, { method: "net-pay", basis: "percentage", value: 150 }).employeeContribution,
    ).toBeCloseTo(10_000, EXACT);
  });

  it("does not cap the employer contribution at the employee's pay", () => {
    const result = run(20_000, {
      method: "net-pay",
      basis: "fixed",
      value: 0,
      employerValue: 30_000,
    });
    expect(result.employerContribution).toBe(30_000);
    expect(result.employeeContribution).toBe(0);
  });
});

describe("pensionContributions — qualifying earnings", () => {
  const qualifying = (grossPay: number, employerValue?: number) =>
    run(grossPay, {
      method: "net-pay",
      basis: "percentage",
      value: 5,
      employerValue,
      useQualifyingEarnings: true,
    });

  it("applies the percentage only to earnings inside the band", () => {
    // (30,000 - 6,240) = 23,760; 5% = 1,188; employer 3% = 712.80
    const result = qualifying(30_000, 3);
    expect(result.employeeContribution).toBeCloseTo(1_188, EXACT);
    expect(result.employerContribution).toBeCloseTo(712.8, EXACT);
  });

  it("gives nothing at or below the lower limit and starts just above it", () => {
    expect(qualifying(6_239).employeeContribution).toBe(0);
    expect(qualifying(6_240).employeeContribution).toBe(0);
    // (6,241 - 6,240) x 5% = 0.05
    expect(qualifying(6_241).employeeContribution).toBeCloseTo(0.05, EXACT);
  });

  it("stops growing at the upper limit", () => {
    // (50,269 - 6,240) x 5% = 2,201.45
    expect(qualifying(50_269).employeeContribution).toBeCloseTo(2_201.45, EXACT);
    // (50,270 - 6,240) x 5% = 2,201.50, and no more above it
    expect(qualifying(50_270).employeeContribution).toBeCloseTo(2_201.5, EXACT);
    expect(qualifying(50_271).employeeContribution).toBeCloseTo(2_201.5, EXACT);
    expect(qualifying(150_000).employeeContribution).toBeCloseTo(2_201.5, EXACT);
  });

  it("does not use the £10,000 auto-enrolment trigger to switch contributions on", () => {
    // The trigger decides who must be enrolled automatically, not whether a member
    // who is in a scheme contributes: workers below it can opt in.
    // (9,999 - 6,240) x 5% = 187.95; (10,000 - 6,240) x 5% = 188; (10,001 - 6,240) x 5% = 188.05
    expect(rates.autoEnrolment.earningsTrigger).toBe(10_000);
    expect(qualifying(9_999).employeeContribution).toBeCloseTo(187.95, EXACT);
    expect(qualifying(10_000).employeeContribution).toBeCloseTo(188, EXACT);
    expect(qualifying(10_001).employeeContribution).toBeCloseTo(188.05, EXACT);
  });
});

describe("pensionContributions — invalid input", () => {
  it.each([Number.NaN, Number.POSITIVE_INFINITY, -5, 0])(
    "treats a contribution of %s as nothing",
    (value) => {
      const result = run(30_000, {
        method: "relief-at-source",
        basis: "percentage",
        value,
        employerValue: value,
      });
      expect(result.employeeContribution).toBe(0);
      expect(result.employerContribution).toBe(0);
      expect(result.memberCost).toBe(0);
      expect(result.reliefAtSourceTopUp).toBe(0);
      expect(result.bandExtension).toBe(0);
    },
  );

  it.each([Number.NaN, Number.NEGATIVE_INFINITY, -1_000])(
    "treats gross pay of %s as zero",
    (grossPay) => {
      const percentage = run(grossPay, { method: "net-pay", basis: "percentage", value: 5 });
      expect(percentage.employeeContribution).toBe(0);
      // A fixed amount cannot exceed pay that is not there.
      const fixed = run(grossPay, { method: "net-pay", basis: "fixed", value: 1_000 });
      expect(fixed.employeeContribution).toBe(0);
    },
  );
});
