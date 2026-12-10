import { Link } from "react-router-dom";
import { withProject } from "@/lib/gateway";
import { useOrg } from "@/lib/org";
import { useProject } from "@/surfaces/projects/ProjectScope";
import { providerDirectoryLink } from "@/surfaces/projects/providers/providerDirectoryData";
import { sectionLinkClass, sectionNavClass } from "./WorkspacePage";

export function ProviderNavigation({ view }: { view: "connections" | "dispatch" | "data-handling" }) {
  const { current, withScope } = useOrg();
  const { project, scope } = useProject();
  const providers = withProject(withScope("/providers"), project?.id);
  const dispatch = `${providers}${project ? "&" : "?"}view=dispatch`;
  const canManage = current?.role === "owner" || current?.role === "admin";
  const canReadDirectory = scope && (project?.role === "admin" || project?.role === "developer");

  return (
    <nav aria-label="Provider navigation" className={sectionNavClass}>
      <Link to={providers} className={sectionLinkClass} aria-current={view === "connections" ? "page" : undefined}>
        Connections and models
      </Link>
      {canManage && <Link to={dispatch} className={sectionLinkClass} aria-current={view === "dispatch" ? "page" : undefined}>Dispatch policy</Link>}
      {canReadDirectory && <Link to={providerDirectoryLink(scope)} className={sectionLinkClass}
        aria-current={view === "data-handling" ? "page" : undefined}>Provider data handling</Link>}
    </nav>
  );
}
