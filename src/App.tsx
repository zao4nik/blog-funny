import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  Calculator,
  HandCoins,
  Share2,
  Sparkles,
  TrendingUp,
  RotateCcw,
} from "lucide-react";
import { InputCard } from "./components/InputCard";
import { FieldKey, Mode } from "./types";
import {
  clampNonNegative,
  currencyFromPercent,
  getCommissionAmount,
  getMarkupAmount,
  netPayout,
  percentFromCurrency,
  platformForNet,
  platformFromBase,
  baseFromPlatform,
  round2,
} from "./utils/calculations";

const formatCurrency = (value: number) =>
  new Intl.NumberFormat("ru-RU", {
    style: "currency",
    currency: "RUB",
    maximumFractionDigits: 2,
  }).format(round2(value));

const DEFAULTS = {
  base: 5000,
  markup: 20,
  markupMode: Mode.Percent,
  commission: 15,
  commissionMode: Mode.Percent,
};

const getInitialState = () => {
  if (typeof window === "undefined") {
    return {
      ...DEFAULTS,
      platform: platformFromBase(
        DEFAULTS.base,
        DEFAULTS.markup,
        DEFAULTS.markupMode,
      ),
    };
  }

  const params = new URLSearchParams(window.location.search);
  const getNumber = (key: string, fallback: number) => {
    const raw = params.get(key);
    const parsed = raw ? Number(raw) : Number.NaN;
    return Number.isFinite(parsed) ? parsed : fallback;
  };
  const getMode = (key: string, fallback: Mode) => {
    const raw = params.get(key);
    if (raw === Mode.Percent || raw === Mode.Currency) {
      return raw;
    }
    return fallback;
  };

  const base = getNumber("base", DEFAULTS.base);
  const markupMode = getMode("markupMode", DEFAULTS.markupMode);
  const markup = getNumber("markup", DEFAULTS.markup);
  const platform = getNumber(
    "platform",
    platformFromBase(base, markup, markupMode),
  );
  const commissionMode = getMode("commissionMode", DEFAULTS.commissionMode);
  const commission = getNumber("commission", DEFAULTS.commission);

  return {
    base,
    markup,
    markupMode,
    platform,
    commission,
    commissionMode,
  };
};

export const App = () => {
  const initial = useMemo(getInitialState, []);
  const [base, setBase] = useState(initial.base);
  const [markup, setMarkup] = useState(initial.markup);
  const [platform, setPlatform] = useState(initial.platform);
  const [commission, setCommission] = useState(initial.commission);
  const [markupMode, setMarkupMode] = useState<Mode>(initial.markupMode);
  const [commissionMode, setCommissionMode] = useState<Mode>(
    initial.commissionMode,
  );
  const [lastEdited, setLastEdited] = useState<FieldKey>("base");
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const markupAmount = round2(getMarkupAmount(base, markup, markupMode));
  const commissionAmount = round2(
    getCommissionAmount(platform, commission, commissionMode),
  );
  const net = netPayout(platform, commission, commissionMode);
  const commissionWarning = commissionAmount > platform;

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }
    const params = new URLSearchParams();
    params.set("base", base.toString());
    params.set("markup", markup.toString());
    params.set("markupMode", markupMode);
    params.set("platform", platform.toString());
    params.set("commission", commission.toString());
    params.set("commissionMode", commissionMode);
    const newUrl = `${window.location.pathname}?${params.toString()}`;
    window.history.replaceState(null, "", newUrl);
  }, [base, markup, markupMode, platform, commission, commissionMode]);

  const handleBaseChange = (value: number) => {
    const nextBase = clampNonNegative(value);
    setBase(nextBase);
    const nextPlatform = platformFromBase(nextBase, markup, markupMode);
    setPlatform(nextPlatform);
    setLastEdited("base");
  };

  const handleMarkupChange = (value: number) => {
    const nextMarkup = clampNonNegative(value);
    setMarkup(nextMarkup);
    setPlatform(platformFromBase(base, nextMarkup, markupMode));
    setLastEdited("markup");
  };

  const handlePlatformChange = (value: number) => {
    const nextPlatform = clampNonNegative(value);
    setPlatform(nextPlatform);
    setBase(baseFromPlatform(nextPlatform, markup, markupMode));
    setLastEdited("platform");
  };

  const handleCommissionChange = (value: number) => {
    setCommission(clampNonNegative(value));
    setLastEdited("commission");
  };

  const handleMarkupModeChange = (mode: Mode) => {
    if (mode === markupMode) {
      return;
    }
    const nextMarkup =
      mode === Mode.Percent
        ? percentFromCurrency(base, markup)
        : currencyFromPercent(base, markup);
    setMarkup(nextMarkup);
    setMarkupMode(mode);
    setPlatform(platformFromBase(base, nextMarkup, mode));
    setLastEdited("markup");
  };

  const handleCommissionModeChange = (mode: Mode) => {
    if (mode === commissionMode) {
      return;
    }
    const nextCommission =
      mode === Mode.Percent
        ? percentFromCurrency(platform, commission)
        : currencyFromPercent(platform, commission);
    setCommission(nextCommission);
    setCommissionMode(mode);
    setLastEdited("commission");
  };

  const handleMagic = () => {
    const nextPlatform = platformForNet(base, commission, commissionMode);
    setPlatform(nextPlatform);
    const nextMarkup =
      markupMode === Mode.Percent
        ? percentFromCurrency(base, nextPlatform - base)
        : round2(nextPlatform - base);
    setMarkup(clampNonNegative(nextMarkup));
    setLastEdited("platform");
  };

  const handleReset = () => {
    setBase(DEFAULTS.base);
    setMarkup(DEFAULTS.markup);
    setMarkupMode(DEFAULTS.markupMode);
    setPlatform(
      platformFromBase(DEFAULTS.base, DEFAULTS.markup, DEFAULTS.markupMode),
    );
    setCommission(DEFAULTS.commission);
    setCommissionMode(DEFAULTS.commissionMode);
    setLastEdited("base");
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Realty Pricing Calculator",
          text: "Посчитать цену посуточной аренды с комиссией.",
          url,
        });
        setShareStatus("Ссылка отправлена");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(url);
        setShareStatus("Ссылка скопирована");
      } else {
        setShareStatus("Скопируйте ссылку вручную");
      }
    } catch (error) {
      setShareStatus("Не удалось поделиться");
    } finally {
      window.setTimeout(() => setShareStatus(null), 2500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">
              Realty Pricing Calculator
            </p>
            <h1 className="text-2xl font-semibold text-slate-900">
              Калькулятор ценообразования для посуточной аренды
            </h1>
          </div>
          <div className="flex items-center gap-3">
            {shareStatus && (
              <span className="text-xs text-slate-500">{shareStatus}</span>
            )}
            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-500 hover:text-blue-600"
            >
              <Share2 className="h-4 w-4" />
              Поделиться
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3 text-slate-600">
              <Calculator className="h-5 w-5 text-blue-500" />
              <p className="text-sm">
                Настройте базовую выручку, наценку и комиссию, чтобы получить
                точную цену для OTA.
              </p>
            </div>
          </div>

          <InputCard
            label="Base Price (Realty Calendar)"
            description="Желаемая выручка владельца, на руки."
            value={base}
            onChange={handleBaseChange}
            highlight={lastEdited === "base"}
            icon={<Building2 className="h-5 w-5 text-blue-500" />}
            helperText={`После вычета комиссии: ${formatCurrency(net)}`}
          />

          <div className="flex items-center gap-3 text-slate-400">
            <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white">
              <ArrowRight className="h-4 w-4" />
            </span>
            <p className="text-sm">Наценка формирует финальную цену</p>
          </div>

          <InputCard
            label="Markup (Наценка)"
            description="Добавочная стоимость поверх базы."
            value={markup}
            onChange={handleMarkupChange}
            highlight={lastEdited === "markup"}
            mode={markupMode}
            onModeChange={handleMarkupModeChange}
            icon={<TrendingUp className="h-5 w-5 text-emerald-500" />}
            helperText={`Эквивалент: ${formatCurrency(markupAmount)}`}
          />

          <InputCard
            label="Platform Price (OTA)"
            description="Цена, которую видит гость."
            value={platform}
            onChange={handlePlatformChange}
            highlight={lastEdited === "platform"}
            icon={<HandCoins className="h-5 w-5 text-indigo-500" />}
            helperText={`База + наценка: ${formatCurrency(
              round2(base + markupAmount),
            )}`}
          />

          <InputCard
            label="Commission (Комиссия площадки)"
            description="Расход, удерживаемый платформой."
            value={commission}
            onChange={handleCommissionChange}
            highlight={lastEdited === "commission"}
            mode={commissionMode}
            onModeChange={handleCommissionModeChange}
            icon={<TrendingUp className="h-5 w-5 text-red-500" />}
            helperText={`Сейчас: ${formatCurrency(commissionAmount)}`}
          />
        </section>

        <aside className="lg:sticky lg:top-6">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
            <div className="bg-slate-900 px-6 py-5 text-white">
              <p className="text-xs uppercase tracking-[0.3em] text-slate-300">
                Финансовый итог
              </p>
              <h2 className="text-xl font-semibold">Net Payout</h2>
            </div>
            <div className="space-y-4 px-6 py-5">
              <div className="flex items-center justify-between text-sm text-slate-500">
                <span>Валовый доход (Platform)</span>
                <span className="font-semibold text-slate-900">
                  {formatCurrency(platform)}
                </span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-500">Минус комиссия</span>
                <span className="font-semibold text-red-500">
                  -{formatCurrency(commissionAmount)}
                </span>
              </div>
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.3em] text-emerald-600">
                  Чистая выплата
                </p>
                <p className="text-2xl font-semibold text-emerald-700">
                  {formatCurrency(net)}
                </p>
              </div>
              {commissionWarning && (
                <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-600">
                  Комиссия превышает цену. Проверьте значения.
                </div>
              )}
            </div>
            <div className="border-t border-slate-100 bg-slate-50 px-6 py-5">
              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={handleMagic}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                >
                  <Sparkles className="h-4 w-4" />
                  Рассчитать наценку под комиссию
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-600 transition hover:border-blue-500 hover:text-blue-600"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
};
