import { Button, MenuItem } from "@/components/ui";
import { WorkspaceNavGroup, sectionLinkClass, sectionMenuItemClass, sectionNavClass } from "@/surfaces/dashboard/WorkspacePage";

const groups = [
  {
    label: "Build tools",
    modes: [
      { id: "audio", label: "Audio", standalone: true },
      { id: "responses", label: "Background Responses", standalone: true },
      { id: "builder", label: "Request Builder" },
      { id: "decisions", label: "Decisions" },
      { id: "retrieval", label: "Retrieval" },
      { id: "extraction", label: "Extraction" },
    ],
  },
  {
    label: "Compare & evaluate",
    modes: [
      { id: "compare", label: "Compare models", standalone: true },
      { id: "image-compare", label: "Image comparison", standalone: true },
      { id: "evaluation", label: "Evaluations", standalone: true },
      { id: "tool-checks", label: "Tool checks", standalone: true },
    ],
  },
] as const satisfies readonly {
  label: string;
  modes: readonly { id: string; label: string; standalone?: boolean }[];
}[];

export type PlaygroundMode = "single" | (typeof groups)[number]["modes"][number]["id"];

export function PlaygroundModeNav({ current, hasPreset, onChange }: {
  current: string;
  hasPreset: boolean;
  onChange: (mode: PlaygroundMode) => void;
}) {
  return (
    <div role="group" aria-label="Playground mode" className={sectionNavClass}>
      <Button type="button" variant="ghost" className={sectionLinkClass} aria-current={current === "single" || undefined}
        onClick={() => onChange("single")}>Single run</Button>
      {groups.map(({ label, modes }) => {
        const available = modes.filter((mode) => !hasPreset || !("standalone" in mode));
        if (!available.length) return null;
        return (
          <WorkspaceNavGroup key={label} label={label} current={available.find(({ id }) => id === current)?.label}>
            {available.map(({ id, label }) => (
              <MenuItem key={id} className={sectionMenuItemClass} aria-current={current === id || undefined} onClick={() => onChange(id)}>
                {label}
              </MenuItem>
            ))}
          </WorkspaceNavGroup>
        );
      })}
    </div>
  );
}
