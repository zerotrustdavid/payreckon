import { describe, expect, it } from "vitest";
import { defaultTaxYear, LATEST_TAX_YEAR, TAX_YEARS, taxYearContaining } from ".";

describe("taxYearContaining", () => {
  it("starts a new tax year on 6 April, by the date in London", () => {
    // 6 April 2026 00:00 BST is 5 April 2026 23:00 UTC.
    expect(taxYearContaining(new Date("2026-04-05T22:59:59Z"))).toBe("2025/26");
    expect(taxYearContaining(new Date("2026-04-05T23:00:00Z"))).toBe("2026/27");
  });

  it("ends the tax year on 5 April", () => {
    expect(taxYearContaining(new Date("2027-04-05T12:00:00Z"))).toBe("2026/27");
    expect(taxYearContaining(new Date("2027-04-06T12:00:00Z"))).toBe("2027/28");
  });

  it("handles January to March and the turn of a century's last two digits", () => {
    expect(taxYearContaining(new Date("2027-01-15T12:00:00Z"))).toBe("2026/27");
    expect(taxYearContaining(new Date("2099-12-31T12:00:00Z"))).toBe("2099/00");
  });
});

describe("defaultTaxYear (#34)", () => {
  it("opens on the tax year in progress", () => {
    expect(defaultTaxYear(new Date("2025-06-01T12:00:00Z"))).toBe("2025/26");
    expect(defaultTaxYear(new Date("2026-12-09T12:00:00Z"))).toBe("2026/27");
  });

  it("falls back to the newest year once today is past every supported year", () => {
    expect(defaultTaxYear(new Date("2027-04-06T12:00:00Z"))).toBe(LATEST_TAX_YEAR);
  });

  it("falls back to the oldest year before the supported range", () => {
    expect(defaultTaxYear(new Date("2023-01-01T12:00:00Z"))).toBe(TAX_YEARS[0]);
  });

  it("always returns a supported year", () => {
    for (const iso of ["2020-04-06", "2024-04-05", "2024-04-06", "2030-01-01"]) {
      expect(TAX_YEARS).toContain(defaultTaxYear(new Date(`${iso}T12:00:00Z`)));
    }
  });
});
