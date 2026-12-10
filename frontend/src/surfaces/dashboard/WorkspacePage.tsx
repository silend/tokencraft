import type { ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { Button, Menu } from "@/components/ui";
import { cn } from "@/lib/cn";

export function WorkspaceHeader({ title, description, actions, navigation }: {
  title: ReactNode;
  description?: string;
  actions?: ReactNode;
  navigation?: ReactNode;
}) {
  return (
    <header className={cn(navigation && "space-y-3")}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="min-w-0">
          <h1 className="wrap-break-word font-display text-2xl leading-tight font-bold sm:text-3xl">{title}</h1>
          {description && <p className="mt-1 max-w-prose text-sm text-muted">{description}</p>}
        </div>
        {actions && <div className="flex min-w-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
      {navigation}
    </header>
  );
}

export const sectionNavClass = "flex min-w-0 flex-wrap items-end gap-x-1 gap-y-0.5 border-b border-border";
export const sectionLinkClass = "inline-flex min-h-9 max-w-full items-center gap-1.5 border-b-2 border-transparent px-2.5 py-1 text-left font-sans text-sm font-semibold tracking-normal text-muted normal-case transition-colors hover:bg-hover hover:text-fg [&[aria-current]]:border-brand [&[aria-current]]:bg-brand/8 [&[aria-current]]:text-brand touch:min-h-control-touch";

export function WorkspaceNavGroup({ label, current, children }: {
  label: string;
  current?: string;
  children: ReactNode;
}) {
  return (
    <Menu align="start" className="max-h-[var(--available-height)] w-max max-w-[calc(100vw-1.5rem)] overflow-y-auto"
      trigger={<Button type="button" variant="ghost" className={cn(sectionLinkClass, "justify-start whitespace-normal data-popup-open:bg-hover")}
        aria-current={current ? true : undefined} aria-label={current ? `${label}: ${current}` : undefined}>
        {current ?? label} <ChevronDown className="size-3.5" aria-hidden />
      </Button>}>
      {children}
    </Menu>
  );
}

export const sectionMenuItemClass = "min-h-9 font-medium [&[aria-current]]:text-brand data-highlighted:[&[aria-current]]:text-bg touch:min-h-control-touch";
