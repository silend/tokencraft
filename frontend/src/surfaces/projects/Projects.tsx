import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, useLocation, useMatch } from "react-router-dom";
import { Plus } from "lucide-react";
import { Button, DialogTitle, Input, MenuItem, Modal } from "@/components/ui";
import { cn } from "@/lib/cn";
import { errorMessage, withProject, type ProjectScope } from "@/lib/gateway";
import { useOrg } from "@/lib/org";
import { WorkspaceHeader, WorkspaceNavGroup, sectionLinkClass, sectionMenuItemClass, sectionNavClass } from "@/surfaces/dashboard/WorkspacePage";
import { projectsApi, type Project } from "./api";
import { ProjectStatus, useProject } from "./ProjectScope";
import { ProjectGrants } from "./ProjectGrants";
import { ProjectCredentials } from "./ProjectCredentials";
import { ProjectManagementKeys } from "./ProjectManagementKeys";
import { ProjectInferenceApps } from "./ProjectInferenceApps";
import { ProjectWebhooks } from "./ProjectWebhooks";
import { ProjectRouting } from "./ProjectRouting";
import { ProjectRoutingGuardrails } from "./ProjectRoutingGuardrails";
import { ProjectPolicyPromotion } from "./ProjectPolicyPromotion";
import { ProjectPresets } from "./ProjectPresets";
import { ProjectClassifiers } from "./ProjectClassifiers";
import { ProjectClientBudgets } from "./ProjectClientBudgets";
import { PolicyInfo, ProjectDisclosure } from "./ProjectDisclosure";
import { ProjectProviderAccess } from "./providers/ProviderAccess";

const sections = [
  { id: "keys", label: "API keys", path: "/projects/keys" },
  { id: "management-keys", label: "Management keys", path: "/projects/management-keys" },
  { id: "inference-apps", label: "Inference apps", path: "/projects/inference-apps" },
  { id: "routing", label: "Routing and access", path: "/projects/routing" },
  { id: "providers", label: "Provider access", path: "/projects/providers" },
  { id: "presets", label: "Chat presets", path: "/projects/presets" },
  { id: "classifiers", label: "Request classifiers", path: "/projects/classifiers" },
] as const;
type ProjectView = (typeof sections)[number]["id"];

export default function Projects() {
  const { current } = useOrg();
  const { project, scope } = useProject();
  const canManage = current?.role === "owner" || current?.role === "admin";
  const { hash } = useLocation();
  const match = useMatch("/dashboard/:accountId?/projects/:section");
  const view = sections.find(({ id }) => id === match?.params.section?.toLowerCase())?.id
    ?? (hash === "#project-controls" ? "routing" : hash === "#project-providers" ? "providers" : "keys");

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <WorkspaceHeader title="Project settings"
        navigation={canManage && project && scope && <ProjectSettingsNav view={view} projectId={project.id} />}
        actions={canManage && <CreateProject key={current.account_id} accountId={current.account_id} />} />
      {!project || !scope ? <ProjectStatus /> : !canManage ? (
        <p className="text-sm text-muted">Organization owners and admins can manage project settings.</p>
      ) : <ProjectSettings key={`${scope.account_id}:${project.id}`} project={project} scope={scope} view={view} />}
    </div>
  );
}

function ProjectSettingsNav({ view, projectId }: { view: ProjectView; projectId: string }) {
  const { withScope } = useOrg();
  const pathFor = (path: string) => withProject(withScope(path), projectId);
  const isPrimary = (id: ProjectView) => id === "keys" || id === "routing";
  const secondary = sections.filter(({ id }) => !isPrimary(id));
  return (
    <nav aria-label="Project settings" className={sectionNavClass}>
      {sections.map(({ id, path, label }) => <Link key={id} to={pathFor(path)}
        aria-current={view === id ? "page" : undefined}
        className={cn(sectionLinkClass, !isPrimary(id) && "hidden sm:inline-flex")}>{label}</Link>)}
      <div className="sm:hidden">
        <WorkspaceNavGroup label="More settings" current={secondary.find(({ id }) => id === view)?.label}>
          {secondary.map(({ id, path, label }) => <MenuItem key={id} className={sectionMenuItemClass}
            aria-current={id === view ? "page" : undefined} render={<Link to={pathFor(path)} />}>{label}</MenuItem>)}
        </WorkspaceNavGroup>
      </div>
    </nav>
  );
}

function ProjectSettings({ view, scope, project }: { view: ProjectView; scope: ProjectScope; project: Project }) {
  const { withScope } = useOrg();
  const [routingVersion, setRoutingVersion] = useState(0);
  // Keep visited sections mounted so switching sections preserves edits and one-time tokens.
  const [visited, setVisited] = useState<ReadonlySet<ProjectView>>(() => new Set([view]));
  useEffect(() => {
    setVisited((sections) => sections.has(view) ? sections : new Set([...sections, view]));
  }, [view]);

  const panelClass = "min-w-0 scroll-mt-20 space-y-3 border border-border bg-surface p-card";

  return (
    <div className="space-y-4">
      {(view === "keys" || visited.has("keys")) && (
        <section id="project-keys" hidden={view !== "keys"} aria-labelledby="project-keys-title" className={panelClass}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 id="project-keys-title" className="font-display text-xl font-semibold">Project API keys</h2>
            <Link to={withProject(withScope("/keys"), project.id)} className="text-sm font-medium text-brand hover:underline">Organization API keys</Link>
          </div>
          <ProjectCredentials scope={scope} isDefault={project.is_default} />
        </section>
      )}
      {view === "management-keys" && (
        <section aria-labelledby="project-management-keys-title" className={panelClass}>
          <ProjectManagementKeys scope={scope} />
        </section>
      )}
      {view === "inference-apps" && <section aria-labelledby="project-inference-apps-title" className={panelClass}>
        <ProjectInferenceApps scope={scope} />
      </section>}
      {(view === "routing" || visited.has("routing")) && (
        <section id="project-controls" hidden={view !== "routing"} aria-labelledby="project-controls-title" className={panelClass}>
          <h2 id="project-controls-title" className="font-display text-xl font-semibold">Routing and access</h2>
          <div className="space-y-2">
            <h3 className="hud text-muted">Routing rules</h3>
            <ProjectDisclosure title="Routing policy" description="Provider allowlist, route preferences, and limits" defer>
              <ProjectRouting key={routingVersion} scope={scope} />
            </ProjectDisclosure>
            <ProjectDisclosure title="Named routing guardrails" description="Reusable restrictions for service principals and API keys" defer>
              <ProjectRoutingGuardrails scope={scope} />
            </ProjectDisclosure>
            <ProjectDisclosure title="Promote routing preferences" description="Review changes from another project" defer>
              <ProjectPolicyPromotion scope={scope} targetName={project.name} onApplied={() => setRoutingVersion((value) => value + 1)} />
            </ProjectDisclosure>
          </div>
          <div className="space-y-2">
            <h3 className="hud text-muted">Budgets, access and delivery</h3>
            <ProjectDisclosure title="Per-client spending" description="Estimate caps by client and budget window" defer
              help={<PolicyInfo title="per-client spending" topic="policy-spending-capacity">
                A matching client budget applies in addition to the project and organization monthly budgets.
              </PolicyInfo>}>
              <ProjectClientBudgets scope={scope} />
            </ProjectDisclosure>
            {!project.is_default && <ProjectDisclosure title="Project access" description="People with access to this project" defer>
              <ProjectGrants scope={scope} />
            </ProjectDisclosure>}
            <ProjectDisclosure title="Delivery" description="Request and workflow webhooks, OpenTelemetry traces" defer>
              <ProjectWebhooks scope={scope} />
            </ProjectDisclosure>
          </div>
        </section>
      )}
      {(view === "providers" || visited.has("providers")) && (
        <div id="project-providers" hidden={view !== "providers"} className={panelClass}>
          <ProjectProviderAccess scope={scope} onSaved={() => setRoutingVersion((value) => value + 1)} />
        </div>
      )}
      {(view === "presets" || visited.has("presets")) && (
        <section hidden={view !== "presets"} aria-labelledby="project-presets-title" className={panelClass}>
          <ProjectPresets scope={scope} />
        </section>
      )}
      {(view === "classifiers" || visited.has("classifiers")) && (
        <section hidden={view !== "classifiers"} aria-labelledby="project-classifiers-title" className={panelClass}>
          <ProjectClassifiers scope={scope} />
        </section>
      )}
    </div>
  );
}

function CreateProject({ accountId }: { accountId: string }) {
  const { select, reload } = useProject();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  async function create(event: FormEvent) {
    event.preventDefault();
    if (saving || !name.trim()) return;
    setSaving(true);
    setError("");
    try {
      const project = await projectsApi.create(accountId, name.trim());
      if (!mounted.current) return;
      close();
      reload();
      select(project.id);
    } catch (error) {
      if (mounted.current) setError(errorMessage(error));
    } finally {
      if (mounted.current) setSaving(false);
    }
  }

  function close() {
    setOpen(false);
    setName("");
    setError("");
  }

  return (
    <>
      <Button type="button" variant="primary" aria-haspopup="dialog" aria-label="New project"
        className="shrink-0" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden />
        New project
      </Button>
      <Modal open={open} onClose={() => { if (!saving) close(); }}>
        <DialogTitle className="font-display text-xl font-semibold">Create project</DialogTitle>
        <form className="mt-4 space-y-4" onSubmit={create}>
          <label className="block space-y-1.5 text-sm font-medium">Project name
            <Input value={name} maxLength={80} required disabled={saving} onChange={(event) => setName(event.target.value)} placeholder="e.g. Studio video" />
          </label>
          {error && <p className="text-sm text-rose-600 dark:text-rose-300" role="alert">{error}</p>}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" disabled={saving} onClick={close}>Cancel</Button>
            <Button type="submit" disabled={saving || !name.trim()}>{saving ? "Creating…" : "Create project"}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
