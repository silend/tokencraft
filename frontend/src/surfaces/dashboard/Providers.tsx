import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { DispatchControls } from "./DispatchControls";
import { ProviderNavigation } from "./ProviderNavigation";
import { useOrg } from "@/lib/org";
import { ProviderManagement } from "@/surfaces/projects/providers/ProviderManagement";
import { ProjectProviderKeys } from "@/surfaces/projects/ProjectProviderKeys";
import { WorkspaceHeader } from "./WorkspacePage";
import { ProjectDisclosure } from "@/surfaces/projects/ProjectDisclosure";
import { useProject } from "@/surfaces/projects/ProjectScope";

export default function Providers() {
  const { current } = useOrg();
  const [params] = useSearchParams();
  const view = params.get("view") === "dispatch" ? "dispatch" : "connections";
  const canManage = current?.role === "owner" || current?.role === "admin";

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <WorkspaceHeader title="Providers" navigation={current && <ProviderNavigation view={view} />} />
      {canManage ? <ProviderSettings key={current.account_id} accountId={current.account_id} dispatch={view === "dispatch"} />
        : <p className="text-sm text-muted">{current ? "Organization owners and admins can manage providers." : "Choose an organization to manage providers."}</p>}
    </div>
  );
}

function ProviderSettings({ accountId, dispatch }: { accountId: string; dispatch: boolean }) {
  const { projects } = useProject();
  const [openedConnections, setOpenedConnections] = useState(!dispatch);
  const [openedDispatch, setOpenedDispatch] = useState(dispatch);
  useEffect(() => {
    if (dispatch) setOpenedDispatch(true);
    else setOpenedConnections(true);
  }, [dispatch]);

  const scope = { account_id: accountId };
  return (
    <>
      {(openedConnections || !dispatch) && <div hidden={dispatch}>
        <ProviderManagement scope={scope} projects={projects}>
          <ProjectDisclosure title="Provider credentials" description="Organization defaults" defer>
            <ProjectProviderKeys scope={scope} />
          </ProjectDisclosure>
        </ProviderManagement>
      </div>}
      {(openedDispatch || dispatch) && <section className="max-w-5xl space-y-3" aria-labelledby="dispatch-heading" hidden={!dispatch}>
        <h2 id="dispatch-heading" className="text-lg font-semibold">Dispatch policy</h2>
        <DispatchControls accountId={accountId} projects={projects} />
      </section>}
    </>
  );
}
