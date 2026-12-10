import { useState, type FormEvent } from "react";
import { CalendarDays, SlidersHorizontal, X } from "lucide-react";
import { Button, Card, Disclosure, Input, Select } from "@/components/ui";
import { isProviderId } from "@/lib/gateway";
import { providerLabel } from "@/surfaces/comparison/api";
import { shiftDate } from "@/surfaces/requests/historyDiagnostics";
import { customWindow, periods, recentWindow, usageModelName, windowLabel, type UsageSelection } from "./usageData";

const fieldClass = "block min-w-0 space-y-1.5 text-sm font-medium";

export function UsageControls({ query, boundClient, models, providers, keyAttribution, onChange }: {
  query: UsageSelection; boundClient: string | null; models: string[]; providers: string[];
  keyAttribution: boolean;
  onChange: (query: UsageSelection) => void;
}) {
  const [showDates, setShowDates] = useState(false);
  const [filterError, setFilterError] = useState("");
  const activePeriod = periods.find((days) => {
    const { from, to } = recentWindow(days);
    return query.from === from && query.to === to;
  });
  const applied = [
    query.model && { label: usageModelName(query.model), field: "model" as const },
    query.provider && { label: providerLabel(query.provider), field: "provider" as const },
    query.client_ref && !boundClient && { label: `Client · ${query.client_ref}`, field: "client_ref" as const },
    query.api_key_ref && { label: `API key · ${query.api_key_ref}`, field: "api_key_ref" as const },
    query.credential_id && { label: `Credential · ${query.credential_id}`, field: "credential_id" as const },
    query.app_ref && { label: `App · ${query.app_ref}`, field: "app_ref" as const },
  ].filter((item) => item !== "" && item !== false);

  return (
    <Card className="p-3 sm:p-4">
      <div className="grid grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] items-end gap-3 sm:grid-cols-2 lg:grid-cols-[minmax(15rem,1.25fr)_minmax(0,1fr)_minmax(0,0.85fr)]">
        <div className="col-span-2 min-w-0 space-y-1.5 lg:col-span-1">
          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className="flex items-center gap-2 text-sm font-medium"><CalendarDays className="h-4 w-4 text-muted" aria-hidden /> Date range</span>
            <span className="text-xs text-muted">{windowLabel(query)} · UTC</span>
          </div>
          <div role="group" aria-label="Date range" className="grid grid-cols-4 gap-0.5 border border-border bg-bg p-0.5">
            {periods.map((days) => (
              <Button key={days} type="button" variant="ghost" aria-pressed={activePeriod === days && !showDates}
                onClick={() => { setShowDates(false); onChange({ ...query, ...recentWindow(days) }); }}
                className={periodClass}>{days} days</Button>
            ))}
            <Button type="button" variant="ghost" aria-expanded={showDates} aria-pressed={showDates || activePeriod === undefined}
              onClick={() => setShowDates(!showDates)} className={periodClass}>Custom</Button>
          </div>
        </div>
        <label className={fieldClass}>Model
          <Select className="min-h-9" aria-label="Model" value={query.model} options={[
            { value: "", label: "All models" },
            ...models.map((model) => {
              const label = usageModelName(model);
              return { value: model, label, detail: label !== model ? model : undefined };
            }),
          ]} onValueChange={(model) => onChange({ ...query, model })} />
        </label>
        <label className={fieldClass}>Provider
          <Select className="min-h-9" aria-label="Provider" value={query.provider} onValueChange={(value) => onChange({ ...query, provider: value })}>
            <option value="">All providers</option>
            {providers.map((provider) => <option key={provider} value={provider}>{providerLabel(provider)}</option>)}
          </Select>
        </label>
      </div>

      {showDates && <CustomDates key={`${query.from}/${query.to}`} query={query} onApply={(window) => {
        onChange({ ...query, ...window });
        setShowDates(false);
      }} />}

      <div className="mt-2.5 flex flex-wrap items-center gap-2 border-t border-border pt-2">
        {boundClient && <span className="max-w-full wrap-anywhere bg-surface2 px-2.5 py-1 text-xs text-muted">Client scope · {boundClient}</span>}
        {applied.map(({ label, field }) => <Button type="button" variant="outline" size="sm" key={field} onClick={() => onChange({ ...query, [field]: "" })}
          aria-label={`Remove ${label} filter`} className={filterChipClass}>
          <span className="wrap-anywhere">{label}</span><X className="h-3 w-3 shrink-0" aria-hidden />
        </Button>)}
        {applied.length > 1 && <Button type="button" variant="ghost" size="sm" className="h-7 px-2 text-xs"
          onClick={() => onChange({ ...query, provider: "", model: "", client_ref: "", app_ref: "", api_key_ref: "", credential_id: "" })}>Clear filters</Button>}
        <Disclosure className="w-full" triggerClassName="px-2"
          label={<><SlidersHorizontal className="size-4" aria-hidden /> More filters</>}>
          <form key={JSON.stringify([query.model, query.provider, query.client_ref, query.app_ref, query.api_key_ref, query.credential_id])}
            className="mt-3 grid items-end gap-3 sm:grid-cols-2 xl:grid-cols-4" onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            const provider = String(fields.get("provider")).trim();
            if (provider && !isProviderId(provider)) {
              setFilterError("Enter a lowercase provider ID of up to 64 letters, digits, underscores, or hyphens.");
              return;
            }
            setFilterError("");
            onChange({ ...query, provider, model: String(fields.get("model")).trim(),
              client_ref: boundClient ? "" : String(fields.get("client")).trim(), app_ref: String(fields.get("app")).trim(),
              api_key_ref: String(fields.get("apiKey") ?? "").trim(), credential_id: String(fields.get("credential") ?? "").trim() });
          }}>
            <label className={fieldClass}>Model ID
              <Input name="model" defaultValue={query.model} maxLength={64} placeholder="All models" />
            </label>
            <label className={fieldClass}>Provider ID
              <Input name="provider" defaultValue={query.provider} maxLength={64} placeholder="All providers"
                autoCapitalize="none" spellCheck={false} onChange={() => setFilterError("")} />
            </label>
            <label className={fieldClass}>Client reference
              <Input name="client" defaultValue={boundClient ?? query.client_ref} readOnly={Boolean(boundClient)} maxLength={64} placeholder="All clients" />
            </label>
            <label className={fieldClass}>App reference
              <Input name="app" defaultValue={query.app_ref} maxLength={64} placeholder="All apps" />
            </label>
            {keyAttribution && <>
              <label className={fieldClass}>API key reference
                <Input name="apiKey" defaultValue={query.api_key_ref} maxLength={64} placeholder="All keys" spellCheck={false} />
              </label>
              <label className={fieldClass}>Credential ID
                <Input name="credential" defaultValue={query.credential_id} maxLength={64} placeholder="All credentials" spellCheck={false} />
              </label>
            </>}
            <Button type="submit" variant="outline" className="justify-self-start">Apply filters</Button>
            {filterError && <p role="alert" className="text-sm text-rose-500 sm:col-span-2 xl:col-span-4">{filterError}</p>}
          </form>
        </Disclosure>
      </div>
    </Card>
  );
}

const periodClass = "min-w-0 px-0 font-sans text-xs font-semibold tracking-normal normal-case aria-pressed:bg-brand/10 aria-pressed:text-brand sm:text-sm";
const filterChipClass = "max-w-full whitespace-normal px-2 text-left font-sans text-xs font-medium tracking-normal normal-case";

function CustomDates({ query, onApply }: {
  query: UsageSelection; onApply: (window: Pick<UsageSelection, "from" | "to">) => void;
}) {
  const [error, setError] = useState("");
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const selection = customWindow(String(fields.get("from")), String(fields.get("through")));
    setError(selection.error);
    if (!selection.error) onApply(selection.window);
  }
  return (
    <form onSubmit={submit} className="mt-3 border border-border bg-surface2/50 p-3">
      <div className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
        <label className={fieldClass}>Start date (UTC)
          <Input name="from" type="date" required className={dateInputClass} defaultValue={query.from} />
        </label>
        <label className={fieldClass}>Through date (UTC)
          <Input name="through" type="date" required className={dateInputClass} defaultValue={shiftDate(query.to, -1)} />
        </label>
        <Button type="submit" className="justify-self-start">Apply dates</Button>
      </div>
      {error && <p className="mt-2 text-sm text-rose-700 dark:text-rose-300" role="alert">{error}</p>}
    </form>
  );
}

const dateInputClass = "min-w-0 dark:scheme-dark [&::-webkit-calendar-picker-indicator]:cursor-pointer";
