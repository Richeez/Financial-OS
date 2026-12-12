export const CATEGORIES = [
  {
    key: "food",
    label: "Food",
  },
  {
    key: "transport",
    label: "Transport",
  },
  {
    key: "data",
    label: "Data",
  },
  {
    key: "family",
    label: "Family support",
  },
  {
    key: "miscellaneous",
    label: "Miscellaneous",
  },
] as const;

export const CATEGORY_LABELS: Record<string, string> = {
  food: "Food",
  transport: "Transport",
  data: "Data",
  family: "Family support",
  miscellaneous: "Miscellaneous",
  debt: "Debt repayment",
  savings: "Savings",
  investment: "Investment",
  other: "Other",
  uncategorized: "Uncategorized",
};

export const CATEGORY_COLORS: Record<string, string> = {
  food: "#16a34a",
  transport: "#2563eb",
  data: "#9333ea",
  family: "#d97706",
  miscellaneous: "#64748b",
  debt: "#dc2626",
  savings: "#0d9488",
  investment: "#7c3aed",
  other: "#475569",
  uncategorized: "#94a3b8",
};
