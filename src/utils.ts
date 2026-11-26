import { db } from "./lib/db";

export function getMonthRange(month: string) {
  const start = `${month}-01`;

  const endDate = new Date(
    Number(month.slice(0, 4)),
    Number(month.slice(5, 7)),
    0,
  );

  const end = `${month}-${String(endDate.getDate()).padStart(2, "0")}`;

  return {
    start,
    end,
  };
}

export async function seedDatabase() {
  const transactionCount = await db.transactions.count();

  if (transactionCount > 0) {
    return;
  }

  await db.transactions.bulkAdd([
    {
      type: "income",
      amount: 50_000,
      description: "Office Assistant",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "income",
      amount: 100_000,
      description: "Frontend Developer",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "expense",
      amount: 18_000,
      category: "food",
      description: "Monthly Food",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "expense",
      amount: 26_000,
      category: "transport",
      description: "Monthly Transport",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "expense",
      amount: 10_000,
      category: "data",
      description: "Monthly Data",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "expense",
      amount: 23_000,
      category: "family",
      description: "Family Support",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },

    {
      type: "expense",
      amount: 15_000,
      category: "miscellaneous",
      description: "Miscellaneous",
      date: "2026-11-01",
      createdAt: new Date().toISOString(),
    },
  ]);
}

// Supported currency locales
const currencyToLocaleMap = {
  NGN: "en-NG",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
  JPY: "ja-JP",
  INR: "en-IN",
  CNY: "zh-CN",
} as const;

type SupportedCurrency = keyof typeof currencyToLocaleMap;
type CurrencyCode = SupportedCurrency | (string & {});

const DEFAULT_DECIMAL_PLACES = 2;
const DEFAULT_ABBREVIATION_START_FROM = 9_999_999;

// Resolve locale
const getLocaleForCurrency = (currency: CurrencyCode): string => {
  if (currency in currencyToLocaleMap)
    return currencyToLocaleMap[currency as SupportedCurrency];

  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency,
    }).resolvedOptions().locale;
  } catch {
    return "en-US";
  }
};

// Resolve symbol
const getCurrencySymbol = (currency: CurrencyCode, locale: string): string => {
  try {
    return (
      new Intl.NumberFormat(locale, {
        style: "currency",
        currency,
      })
        .formatToParts(0)
        .find((x) => x.type === "currency")?.value ?? currency
    );
  } catch {
    return currency;
  }
};

interface FormattedAmount {
  abbreviated: string;
  full: string;
}

interface FormatAmountOptions {
  decimalPlaces?: number;

  /**
   * Show decimals in full value once amount reaches this.
   * Example:
   * 12 -> $12
   * 1200 -> $1,200.00
   */
  decimalVisibleFrom?: number;

  abbreviationStartFrom?: number;

  accounting?: boolean;

  /**
   * round | truncate
   */
  rounding?: "round" | "truncate";

  /**
   * Remove trailing zeros.
   * 9.0M -> 9M
   */
  trimTrailingZeros?: boolean;
}

export const formatAmount = (
  amount: number | string | null | undefined,
  currency: CurrencyCode = "NGN",
  options: FormatAmountOptions = {},
): FormattedAmount => {
  const {
    decimalPlaces = DEFAULT_DECIMAL_PLACES,
    decimalVisibleFrom,
    abbreviationStartFrom = DEFAULT_ABBREVIATION_START_FROM,
    accounting = false,
    rounding = "truncate",
    trimTrailingZeros = true,
  } = options;

  if (amount == null)
    return {
      abbreviated: "",
      full: "",
    };

  const parsed =
    typeof amount === "number" ? amount : Number.parseFloat(amount);

  if (Number.isNaN(parsed))
    return {
      abbreviated: "",
      full: "",
    };

  const locale = getLocaleForCurrency(currency);
  const symbol = getCurrencySymbol(currency, locale);

  const negative = parsed < 0;
  const absolute = Math.abs(parsed);

  const clean = (value: number) => {
    const fixed = value.toFixed(decimalPlaces);

    if (!trimTrailingZeros) return fixed;

    return fixed.replace(/\.0+$|(\.\d*[1-9])0+$/, "$1");
  };

  /**
   * FULL FORMAT
   */

  const showDecimals =
    absolute % 1 !== 0 ||
    (decimalVisibleFrom !== undefined && absolute >= decimalVisibleFrom);

  let full = new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    minimumFractionDigits: showDecimals ? decimalPlaces : 0,
    maximumFractionDigits: showDecimals ? decimalPlaces : 0,
  }).format(absolute);

  /**
   * ABBREVIATED
   */

  let abbreviatedCore: string;

  if (absolute < abbreviationStartFrom) {
    abbreviatedCore = new Intl.NumberFormat(locale, {
      minimumFractionDigits: 0,
      maximumFractionDigits: decimalPlaces,
    }).format(absolute);
  } else {
    let value = absolute;

    if (rounding === "truncate") {
      const compact = new Intl.NumberFormat(locale, {
        notation: "compact",
        compactDisplay: "short",
        maximumFractionDigits: 20,
      }).format(value);

      const match = compact.match(/^([\d.,]+)(.*)$/);

      if (match) {
        const number = Number.parseFloat(match[1].replace(/,/g, ""));

        const suffix = match[2];

        const factor = 10 ** decimalPlaces;

        const truncated = Math.trunc(number * factor) / factor;

        abbreviatedCore = clean(truncated) + suffix;
      } else {
        abbreviatedCore = compact;
      }
    } else {
      abbreviatedCore = new Intl.NumberFormat(locale, {
        notation: "compact",
        compactDisplay: "short",
        minimumFractionDigits: 0,
        maximumFractionDigits: decimalPlaces,
      }).format(value);

      if (trimTrailingZeros) {
        abbreviatedCore = abbreviatedCore.replace(
          /(\.\d*?[1-9])0+(?=\D|$)|\.0+(?=\D|$)/,
          "$1",
        );
      }
    }
  }

  /**
   * NEGATIVE
   */

  if (negative) {
    full = accounting
      ? `${symbol}(${full.replace(symbol, "")})`
      : full.replace(symbol, `${symbol}-`);

    abbreviatedCore = accounting
      ? `(${abbreviatedCore})`
      : `-${abbreviatedCore}`;
  }

  return {
    abbreviated: symbol + abbreviatedCore,
    full,
  };
};

export function getCurrentMonth(): string {
  const date = new Date();

  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

export function formatMonth(month: string): string {
  const [year, monthNumber] = month.split("-");

  if (!year || !monthNumber) {
    return month;
  }

  return new Intl.DateTimeFormat("en-NG", {
    month: "long",
    year: "numeric",
  }).format(new Date(Number(year), Number(monthNumber) - 1, 1));
}

const DEFAULT_MESSAGE = "Something went wrong. Please try again.";

export const getErrorMessage = (
  error: unknown,
  fallbackMessage = DEFAULT_MESSAGE,
): string => {
  if (typeof error === "string") return error;

  if (error instanceof Error && error.message) {
    return error.message;
  }

  // Don't expose raw Axios errors or internal JavaScript exceptions.
  return fallbackMessage;
};
