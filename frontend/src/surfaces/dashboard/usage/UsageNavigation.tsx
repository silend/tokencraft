import { Link } from "react-router-dom";
import { withProject } from "@/lib/gateway";
import { useOrg } from "@/lib/org";
import { useProject } from "@/surfaces/projects/ProjectScope";
import { sectionLinkClass, sectionNavClass } from "../WorkspacePage";

const views = [
  { id: "report", label: "Usage report", path: "/usage" },
  { id: "rankings", label: "Project rankings", path: "/usage/rankings" },
  { id: "performance", label: "Provider performance", path: "/usage/performance" },
] as const;

export function UsageNavigation({ view }: { view: (typeof views)[number]["id"] }) {
  const { withScope } = useOrg();
  const { project } = useProject();
  return (
    <nav aria-label="Usage navigation" className={sectionNavClass}>
      {views.map(({ id, label, path }) => {
        if (id === "performance" && (!project || project.role === "billing_viewer")) return null;
        return <Link key={id} to={withProject(withScope(path), project?.id)} className={sectionLinkClass}
          aria-current={id === view ? "page" : undefined}>{label}</Link>;
      })}
    </nav>
  );
}
