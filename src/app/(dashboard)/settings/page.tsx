"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";

import { BackupRestore } from "@/components/settings/BackupRestore";
import { useSettings } from "@/hooks/use-settings";
import { saveSettings } from "@/lib/db/settings";
import { DEFAULT_PROFILE } from "@/lib/finance/constants";
import { settingsSchema } from "@/lib/validation/settings";
import { formatAmount } from "@/utils";

type SettingsFormState = {
  monthlyIncome: string;
  tithePercentage: string;
  minimumBalance: string;
  openingBalance: string;
};

const INITIAL_FORM: SettingsFormState = {
  monthlyIncome: "",
  tithePercentage: "",
  minimumBalance: "",
  openingBalance: "",
};

export default function SettingsPage() {
  const settings = useSettings();

  const [form, setForm] = useState<SettingsFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<
    Partial<Record<keyof SettingsFormState, string>>
  >({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (settings) {
      setForm({
        monthlyIncome: String(settings.monthlyIncome),
        tithePercentage: String(settings.tithePercentage),
        minimumBalance: String(settings.minimumBalance),
        openingBalance: String(settings.openingBalance),
      });

      return;
    }

    setForm({
      monthlyIncome: String(DEFAULT_PROFILE.monthlyIncome),
      tithePercentage: String(DEFAULT_PROFILE.tithePercentage),
      minimumBalance: String(DEFAULT_PROFILE.minimumBalance),
      openingBalance: String(DEFAULT_PROFILE.openingBalance),
    });
  }, [settings]);

  function updateField(field: keyof SettingsFormState, value: string) {
    setForm((current) => ({
      ...current,
      [field]: value,
    }));

    setSaved(false);

    setErrors((current) => ({
      ...current,
      [field]: undefined,
    }));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setSaved(false);

    const result = settingsSchema.safeParse({
      monthlyIncome: Number(form.monthlyIncome),
      tithePercentage: Number(form.tithePercentage),
      minimumBalance: Number(form.minimumBalance),
      openingBalance: Number(form.openingBalance),
    });

    if (!result.success) {
      const fieldErrors: Partial<Record<keyof SettingsFormState, string>> = {};

      for (const issue of result.error.issues) {
        const field = issue.path[0];

        if (
          typeof field === "string" &&
          field in INITIAL_FORM &&
          !fieldErrors[field as keyof SettingsFormState]
        ) {
          fieldErrors[field as keyof SettingsFormState] = issue.message;
        }
      }

      setErrors(fieldErrors);
      return;
    }

    try {
      setSaving(true);

      await saveSettings(result.data);

      setSaved(true);
    } finally {
      setSaving(false);
    }
  }

  if (settings === undefined && !form.monthlyIncome) {
    return (
      <main className="mx-auto max-w-3xl p-4 md:p-6 lg:p-8">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-muted" />
        <div className="mt-6 h-96 animate-pulse rounded-2xl bg-muted" />
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl space-y-8 p-4 md:p-6 lg:p-8">
      <header>
        <h1 className="text-3xl font-bold tracking-tight">
          Financial Settings
        </h1>

        <p className="mt-2 text-sm text-muted-foreground">
          Configure the financial values Financial OS uses for planning and
          balance calculations.
        </p>
      </header>

      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border bg-card p-5 md:p-6"
      >
        <div className="space-y-6">
          <div>
            <h2 className="font-semibold">Income &amp; balance</h2>

            <p className="mt-1 text-sm text-muted-foreground">
              These values are used as reference settings for your financial
              dashboard.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field
              label="Monthly income"
              value={form.monthlyIncome}
              onChange={(value) => updateField("monthlyIncome", value)}
              error={errors.monthlyIncome}
              prefix="₦"
              description="Expected monthly income."
            />

            <Field
              label="Opening balance"
              value={form.openingBalance}
              onChange={(value) => updateField("openingBalance", value)}
              error={errors.openingBalance}
              prefix="₦"
              description="Money you already had when you started using Financial OS."
            />

            <Field
              label="Tithe percentage"
              value={form.tithePercentage}
              onChange={(value) => updateField("tithePercentage", value)}
              error={errors.tithePercentage}
              suffix="%"
              description="Used for planning. It does not create a transaction automatically."
            />

            <Field
              label="Minimum balance"
              value={form.minimumBalance}
              onChange={(value) => updateField("minimumBalance", value)}
              error={errors.minimumBalance}
              prefix="₦"
              description="Your desired minimum cash buffer."
            />
          </div>

          <div className="rounded-xl border bg-muted/50 p-4">
            <p className="text-sm font-medium">Balance calculation</p>

            <p className="mt-1 text-sm text-muted-foreground">
              Available balance = opening balance + recorded income − recorded
              expenses.
            </p>
          </div>

          {saved && (
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              Settings saved successfully.
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Save className="h-4 w-4" />

              {saving ? "Saving..." : "Save settings"}
            </button>
          </div>
        </div>
      </form>

      {settings && (
        <section className="rounded-2xl border bg-card p-5 md:p-6">
          <h2 className="font-semibold">Current configuration</h2>

          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <SummaryItem
              label="Monthly income"
              value={formatAmount(settings.monthlyIncome).abbreviated}
            />

            <SummaryItem
              label="Opening balance"
              value={formatAmount(settings.openingBalance).abbreviated}
            />

            <SummaryItem label="Tithe" value={`${settings.tithePercentage}%`} />

            <SummaryItem
              label="Minimum balance"
              value={formatAmount(settings.minimumBalance).abbreviated}
            />
          </div>
        </section>
      )}
      <BackupRestore />
    </main>
  );
}

interface FieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  prefix?: string;
  suffix?: string;
  description: string;
}

function Field({
  label,
  value,
  onChange,
  error,
  prefix,
  suffix,
  description,
}: FieldProps) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>

      <div className="relative mt-2">
        {prefix && (
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {prefix}
          </span>
        )}

        <input
          type="number"
          min="0"
          step="0.01"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className={`w-full rounded-lg border bg-background px-3 py-2.5 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${
            prefix ? "pl-8" : ""
          } ${suffix ? "pr-8" : ""} ${
            error ? "border-destructive" : "border-input"
          }`}
        />

        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
            {suffix}
          </span>
        )}
      </div>

      <p className="mt-1.5 text-xs text-muted-foreground">{description}</p>

      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  );
}

interface SummaryItemProps {
  label: string;
  value: string;
}

function SummaryItem({ label, value }: SummaryItemProps) {
  return (
    <div className="rounded-xl bg-muted/50 p-4">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-semibold">{value}</p>
    </div>
  );
}
