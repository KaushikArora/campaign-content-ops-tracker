import { AlertCircle, CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import type { CampaignDeliverable } from '../types/ops';
import {
  evaluateSlaStatus,
  getQaCompletedCount,
  QA_CHECKLIST_ITEMS,
} from '../utils/sla';

interface DeliverablesTableProps {
  deliverables: CampaignDeliverable[];
  onSelect: (item: CampaignDeliverable) => void;
}

export function DeliverablesTable({ deliverables, onSelect }: DeliverablesTableProps) {
  if (deliverables.length === 0) {
    return (
      <div className="empty-state">
        <p>No deliverables match the current filters.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="ops-table">
        <thead>
          <tr>
            <th>ID &amp; Deliverable</th>
            <th>Platform &amp; Path</th>
            <th>Sprint / Pts</th>
            <th>Owner / QA</th>
            <th>Status</th>
            <th>QA Gate</th>
            <th>SLA Health</th>
          </tr>
        </thead>
        <tbody>
          {deliverables.map((item) => {
            const sla = evaluateSlaStatus(item);
            const qaDone = getQaCompletedCount(item.qaChecklist);
            const qaTotal = QA_CHECKLIST_ITEMS.length;

            return (
              <tr
                key={item.id}
                onClick={() => onSelect(item)}
                className="clickable-row"
              >
                <td>
                  <div className="cell-primary">
                    <span className="id-chip">{item.id}</span>
                    <span className={`priority-pill priority-${item.priority.toLowerCase()}`}>
                      {item.priority}
                    </span>
                    <span className="row-title">{item.title}</span>
                  </div>
                  <div className="cell-sub">
                    {item.campaignName} · {item.contentType} · {item.locale}
                  </div>
                </td>

                <td>
                  <div className="cell-primary">
                    <span className={`platform-badge platform-${item.platform.toLowerCase()}`}>
                      {item.platform}
                    </span>
                    <span className="env-tag">{item.environment}</span>
                  </div>
                  <div className="cell-mono" title={item.cmsPathOrId}>
                    {item.cmsPathOrId}
                  </div>
                </td>

                <td>
                  <div className="cell-primary">{item.sprint.split('·')[0].trim()}</div>
                  <div className="cell-sub">{item.storyPoints} pts</div>
                </td>

                <td>
                  <div className="cell-primary">{item.owner}</div>
                  <div className="cell-sub">QA: {item.qaReviewer}</div>
                </td>

                <td>
                  <span
                    className={`status-badge status-${item.status
                      .toLowerCase()
                      .replace(/\s+/g, '-')}`}
                  >
                    {item.status}
                  </span>
                </td>

                <td>
                  <div className="qa-pill">
                    <ShieldCheck
                      size={14}
                      className={qaDone === qaTotal ? 'icon-emerald' : 'icon-amber'}
                    />
                    <span>
                      {qaDone}/{qaTotal}
                    </span>
                  </div>
                </td>

                <td>
                  <div
                    className={`sla-badge sla-${sla.health
                      .toLowerCase()
                      .replace(/\s+/g, '-')}`}
                  >
                    {sla.health === 'SLA Breached' && <AlertCircle size={14} />}
                    {sla.health === 'At Risk' && <Clock size={14} />}
                    {sla.health === 'On Track' && <CheckCircle2 size={14} />}
                    <span>{sla.label}</span>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
