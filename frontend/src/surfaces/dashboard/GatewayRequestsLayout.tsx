import { NavLink, Outlet, useMatch } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { MenuItem } from "@/components/ui";
import { withProject } from "@/lib/gateway";
import { useOrg } from "@/lib/org";
import { useProject } from "@/surfaces/projects/ProjectScope";
import {
  WorkspaceHeader, WorkspaceNavGroup, sectionLinkClass, sectionMenuItemClass, sectionNavClass,
} from "./WorkspacePage";

type Destination = { label: string; path: string; external?: boolean };

export default function GatewayRequestsLayout() {
  const { withScope } = useOrg();
  const { project, scope } = useProject();
  const requestSection = useMatch("/dashboard/:accountId?/requests/:section");
  const activeSection = requestSection?.params.section?.toLowerCase();
  const canRead = project?.role !== "billing_viewer";
  const hasProjectAccess = Boolean(project && canRead);

  const destinations = [
    { label: "History", path: "" },
    ...(canRead ? [{ label: "Sessions", path: "sessions" }, { label: "Library", path: "library" }] : []),
  ];
  const comparisons = hasProjectAccess ? [
    { label: "Compare receipts", path: "compare" },
    { label: "Media comparison", path: "media" },
  ] : [];
  const diagnostics: Destination[] = hasProjectAccess ? [
    { label: "Upstream Requests", path: "upstream" },
    { label: "Router activity", path: "routers" },
    ...(scope ? [{ label: "Routing diagnostics", path: withProject("/routing", scope.project_id, scope.account_id), external: true }] : []),
  ] : [];
  const jobs = [
    ...(canRead ? [{ label: "Chat batches", path: "batches" }] : []),
    ...(hasProjectAccess ? [{ label: "Videos", path: "videos" }] : []),
    { label: "Generation jobs", path: "generation" },
    ...(project?.role === "admin" ? [{ label: "Exports", path: "exports" }] : []),
  ];

  function link(path: string) {
    return withProject(withScope(path ? `/requests/${path}` : "/requests"), project?.id);
  }

  function menuItems(items: Destination[]) {
    return items.map(({ path, label, external }) => (
      <MenuItem key={path} className={sectionMenuItemClass} render={<NavLink to={external ? path : link(path)} end />}>
        {label}{external && <ArrowUpRight className="size-3.5" aria-hidden />}
      </MenuItem>
    ));
  }

  const groups = [
    { label: "Comparisons", items: comparisons },
    { label: "Diagnostics", items: diagnostics },
    { label: "Jobs & exports", items: jobs },
  ].filter(({ items }) => items.length);
  const secondaryViews = groups.flatMap(({ items }) => items);
  const activeSecondary = secondaryViews.find(({ path }) => path === activeSection)?.label;

  function group(label: string, items: Destination[]) {
    if (items.length === 1) return <NavLink key={label} to={link(items[0].path)} end className={sectionLinkClass}>{items[0].label}</NavLink>;
    return (
      <WorkspaceNavGroup key={label} label={label} current={items.find(({ path }) => path === activeSection)?.label}>
        {menuItems(items)}
      </WorkspaceNavGroup>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-4">
      <WorkspaceHeader title="Requests" navigation={
        <nav aria-label="Requests navigation" className={sectionNavClass}>
          {destinations.map(({ path, label }) => <NavLink key={path} to={link(path)} end className={sectionLinkClass}>{label}</NavLink>)}
          <div className="hidden sm:contents">{groups.map(({ label, items }) => group(label, items))}</div>
          <div className="contents sm:hidden">
            {secondaryViews.length === 1 ? group("Jobs & exports", jobs) : (
              <WorkspaceNavGroup label="More views" current={activeSecondary}>
                {groups.map(({ label, items }) => (
                  <div key={label} role="group" aria-label={label} className="not-first:mt-1 not-first:border-t not-first:border-border not-first:pt-1">
                    <p className="hud px-2 py-1 text-faint" aria-hidden>{label}</p>
                    {menuItems(items)}
                  </div>
                ))}
              </WorkspaceNavGroup>
            )}
          </div>
        </nav>
      } />
      <Outlet />
    </div>
  );
}
