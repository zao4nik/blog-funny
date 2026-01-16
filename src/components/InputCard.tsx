import { ReactNode } from "react";
import { Mode } from "../types";

interface InputCardProps {
  label: string;
  description?: string;
  value: number;
  onChange: (value: number) => void;
  highlight?: boolean;
  mode?: Mode;
  onModeChange?: (mode: Mode) => void;
  icon?: ReactNode;
  helperText?: string;
}

const formatNumber = (value: number) =>
  Number.isFinite(value) ? value.toString() : "0";

export const InputCard = ({
  label,
  description,
  value,
  onChange,
  highlight,
  mode,
  onModeChange,
  icon,
  helperText,
}: InputCardProps) => {
  return (
    <div
      className={`rounded-2xl border bg-white p-4 shadow-sm transition-all ${
        highlight
          ? "border-blue-500 ring-2 ring-blue-100"
          : "border-slate-200"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-slate-900">{label}</p>
          {description && (
            <p className="text-xs text-slate-500">{description}</p>
          )}
        </div>
        {icon}
      </div>
      <div className="flex items-center gap-2">
        <input
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0"
          className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base font-semibold text-slate-900 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          value={formatNumber(value)}
          onChange={(event) => onChange(Number(event.target.value))}
        />
        {mode && onModeChange && (
          <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
            <button
              type="button"
              className={`px-3 py-2 text-xs font-semibold transition ${
                mode === Mode.Percent
                  ? "bg-slate-900 text-white"
                  : "text-slate-500"
              }`}
              onClick={() => onModeChange(Mode.Percent)}
            >
              %
            </button>
            <button
              type="button"
              className={`px-3 py-2 text-xs font-semibold transition ${
                mode === Mode.Currency
                  ? "bg-slate-900 text-white"
                  : "text-slate-500"
              }`}
              onClick={() => onModeChange(Mode.Currency)}
            >
              ₽
            </button>
          </div>
        )}
      </div>
      {helperText && (
        <p className="mt-2 text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
};
