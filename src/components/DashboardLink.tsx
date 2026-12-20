import { DASHBOARDS, openDashboard } from "../lib/dashboards";
import type { SourceId } from "../lib/types";
import "../styles/dashboard-link.css";
import { GlobeIcon } from "./icons";

/** A small globe that opens the tool's own usage page in the browser (issue 153): the panel's cards and tabs, Limits. */
export default function DashboardLink(props: { source: Exclude<SourceId, "all"> }) {
  const label = () => `${DASHBOARDS[props.source].label} in the browser`;
  return (
    <button
      type="button"
      class="dashboard-link"
      title={label()}
      aria-label={label()}
      onClick={() => openDashboard(props.source)}
    >
      <GlobeIcon />
    </button>
  );
}
