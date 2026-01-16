export enum Mode {
  Percent = "percent",
  Currency = "currency",
}

export type FieldKey = "base" | "markup" | "platform" | "commission";

export interface PricingState {
  base: number;
  markup: number;
  platform: number;
  commission: number;
  markupMode: Mode;
  commissionMode: Mode;
}
