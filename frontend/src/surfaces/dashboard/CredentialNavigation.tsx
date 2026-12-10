import { Link } from "react-router-dom";
import { withProject } from "@/lib/gateway";
import { useOrg } from "@/lib/org";
import { useProject } from "@/surfaces/projects/ProjectScope";
import { sectionLinkClass, sectionNavClass } from "./WorkspacePage";

export function CredentialNavigation({ view }: { view: "keys" | "inventory" }) {
  const { withScope } = useOrg();
  const { project } = useProject();
  return (
    <nav aria-label="API key navigation" className={sectionNavClass}>
      <Link to={withScope("/keys")} className={sectionLinkClass} aria-current={view === "keys" ? "page" : undefined}>Organization API keys</Link>
      <Link to={withProject(withScope("/projects/keys"), project?.id)} className={sectionLinkClass}>Project API keys</Link>
      <Link to={withScope("/keys/inventory")} className={sectionLinkClass} aria-current={view === "inventory" ? "page" : undefined}>Credential inventory</Link>
    </nav>
  );
}
