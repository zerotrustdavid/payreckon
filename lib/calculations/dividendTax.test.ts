import { describe, expect, it } from "vitest";
import { getRates } from "../constants";
import { dividendTax } from "./dividendTax";

const r2627 = getRates("2026/27");
const r2526 = getRates("2025/26");

describe("dividendTax — 2026/27", () => {
  it("returns £0 when there are no dividends", () => {
    expect(dividendTax(12_570, 0, r2627).total).toBe(0);
  });

  it("zero-rates dividends within the £500 allowance", () => {
    expect(dividendTax(12_570, 400, r2627).total).toBe(0);
  });

  it("taxes basic-band dividends at 10.75% after the allowance", () => {
    // 30,000 dividends: first 500 free, 29,500 x 10.75%
    expect(dividendTax(12_570, 30_000, r2627).total).toBeCloseTo(3_171.25, 2);
  });

  it("splits dividends across basic and upper bands", () => {
    // basic 37,700 - 500 allowance = 37,200 x 10.75% = 3,999
    // upper 12,300 x 35.75% = 4,397.25
    expect(dividendTax(12_570, 50_000, r2627).total).toBeCloseTo(8_396.25, 2);
  });

  it("uses leftover personal allowance to cover dividends", () => {
    // salary 5,000 leaves 7,570 of allowance; then 500 dividend allowance;
    // 1,930 x 10.75% = 207.475
    expect(dividendTax(5_000, 10_000, r2627).total).toBeCloseTo(207.475, 2);
  });

  it("reaches the additional dividend rate of 39.35%", () => {
    // PA fully tapered at total 142,570:
    // 24,630 x 10.75% + 87,440 x 35.75% + 17,430 x 39.35%
    expect(dividendTax(12_570, 130_000, r2627).total).toBeCloseTo(40_766.23, 2);
  });

  it("produces bands that sum to the total", () => {
    const result = dividendTax(12_570, 50_000, r2627);
    const summed = result.bands.reduce((s, b) => s + b.tax, 0);
    expect(summed).toBeCloseTo(result.total, 6);
  });
});

describe("dividendTax — earlier years use the lower rates", () => {
  it("charges 8.75% / 33.75% in 2025/26", () => {
    // basic 37,200 x 8.75% = 3,255; upper 12,300 x 33.75% = 4,151.25
    expect(dividendTax(12_570, 50_000, r2526).total).toBeCloseTo(7_406.25, 2);
  });

  it("is cheaper than 2026/27 for the same dividends", () => {
    expect(dividendTax(12_570, 50_000, r2526).total).toBeLessThan(
      dividendTax(12_570, 50_000, r2627).total,
    );
  });
});

describe("dividendTax — band boundaries", () => {
  it("charges dividends against UK band widths, not Scottish ones", () => {
    // Scottish rates apply to earned income only; dividends always use UK bands.
    // With salary exactly covering the personal allowance, dividends filling the
    // whole UK basic-rate band stay at the ordinary rate — the Scottish
    // higher-rate threshold (£43,662) must not pull any of it into the upper rate.
    const result = dividendTax(12_570, 37_700, r2627);
    expect(result.total).toBeCloseTo((37_700 - 500) * 0.1075, 2);
    expect(result.bands.every((b) => b.rate === 0 || b.rate === 0.1075)).toBe(true);
  });

  it("moves into the upper rate only once the UK basic band is full", () => {
    // One pound more than the basic band is charged at the upper rate.
    const result = dividendTax(12_570, 38_700, r2627);
    const upper = result.bands.find((b) => b.rate === 0.3575);
    expect(upper?.amount).toBeCloseTo(1_000, 6);
  });
});

describe("dividendTax — adjusted net income for the allowance taper", () => {
  const rates2627 = getRates("2026/27");

  it("tapers the personal allowance on the adjusted net income it is given", () => {
    // Adjusted net income 102,570 takes 1,285 off the allowance: 11,285 left.
    // Salary 12,570 uses all of it, leaving 1,285 of salary in the basic band.
    // Basic band room 37,700 - 1,285 = 36,415: 500 at 0%, 35,915 x 10.75% = 3,860.8625.
    // The other 63,585 at 35.75% = 22,731.6375. Total 26,592.50.
    const result = dividendTax(12_570, 100_000, rates2627, { adjustedNetIncome: 102_570 });
    expect(result.total).toBeCloseTo(26_592.5, 6);
  });

  it("measures the taper on salary plus dividends when not told otherwise", () => {
    // 112,570 takes 6,285 off the allowance, so 6,285 of salary is taxable.
    // Basic band room 31,415: 500 at 0%, 30,915 x 10.75% = 3,323.3625.
    // The other 68,585 at 35.75% = 24,519.1375. Total 27,842.50.
    expect(dividendTax(12_570, 100_000, rates2627).total).toBeCloseTo(27_842.5, 6);
  });
});

describe("dividendTax — relief-at-source band extension (#54)", () => {
  const rates2627 = getRates("2026/27");
  // FA 2004 s192(4) raises the basic AND higher rate limits by the gross
  // contribution; ITA 2007 s13 charges dividends by those limits.
  // Salary 12,570, dividends 200,000, allowance fully tapered (adjusted net
  // income 202,570). Taxable salary 12,570 sits in the basic band first.

  it("charges dividends against the unextended limits when there is no contribution", () => {
    // Basic room 37,700 - 12,570 = 25,130: 500 at 0%, 24,630 x 10.75% = 2,647.725.
    // Higher 125,140 - 37,700 = 87,440 x 35.75% = 31,259.80.
    // Additional 200,000 - 25,130 - 87,440 = 87,430 x 39.35% = 34,403.705.
    // Total 68,311.23.
    const result = dividendTax(12_570, 200_000, rates2627, { adjustedNetIncome: 202_570 });
    expect(result.total).toBeCloseTo(68_311.23, 6);
  });

  it("moves both limits up by the gross contribution", () => {
    // Limits become 47,700 and 135,140.
    // Basic room 35,130: 500 at 0%, 34,630 x 10.75% = 3,722.725.
    // Higher 87,440 x 35.75% = 31,259.80 (the band is still 87,440 wide).
    // Additional 200,000 - 35,130 - 87,440 = 77,430 x 39.35% = 30,468.705.
    // Total 65,451.23: 10,000 moved from 39.35% to 10.75% saves 2,860.
    const result = dividendTax(12_570, 200_000, rates2627, {
      adjustedNetIncome: 202_570,
      basicRateLimitExtension: 10_000,
    });
    expect(result.total).toBeCloseTo(65_451.23, 6);
  });

  it("ignores a missing or non-positive extension", () => {
    const base = dividendTax(12_570, 200_000, rates2627, { adjustedNetIncome: 202_570 });
    for (const extension of [0, -500, Number.NaN]) {
      expect(
        dividendTax(12_570, 200_000, rates2627, {
          adjustedNetIncome: 202_570,
          basicRateLimitExtension: extension,
        }).total,
      ).toBeCloseTo(base.total, 6);
    }
  });
});
