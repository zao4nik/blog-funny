import { Mode } from "../types";

export const round2 = (value: number): number =>
  Math.round((value + Number.EPSILON) * 100) / 100;

export const clampNonNegative = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, value) : 0;

export const getMarkupAmount = (
  base: number,
  markup: number,
  mode: Mode,
): number => {
  if (mode === Mode.Percent) {
    return (base * markup) / 100;
  }
  return markup;
};

export const platformFromBase = (
  base: number,
  markup: number,
  mode: Mode,
): number => round2(base + getMarkupAmount(base, markup, mode));

export const baseFromPlatform = (
  platform: number,
  markup: number,
  mode: Mode,
): number => {
  if (mode === Mode.Percent) {
    const divisor = 1 + markup / 100;
    if (divisor === 0) {
      return 0;
    }
    return round2(platform / divisor);
  }
  return round2(platform - markup);
};

export const getCommissionAmount = (
  platform: number,
  commission: number,
  mode: Mode,
): number => {
  if (mode === Mode.Percent) {
    return (platform * commission) / 100;
  }
  return commission;
};

export const netPayout = (
  platform: number,
  commission: number,
  mode: Mode,
): number => round2(platform - getCommissionAmount(platform, commission, mode));

export const platformForNet = (
  base: number,
  commission: number,
  mode: Mode,
): number => {
  if (mode === Mode.Percent) {
    const factor = 1 - commission / 100;
    if (factor <= 0) {
      return 0;
    }
    return round2(base / factor);
  }
  return round2(base + commission);
};

export const percentFromCurrency = (base: number, amount: number): number => {
  if (base === 0) {
    return 0;
  }
  return round2((amount / base) * 100);
};

export const currencyFromPercent = (base: number, percent: number): number =>
  round2((base * percent) / 100);
