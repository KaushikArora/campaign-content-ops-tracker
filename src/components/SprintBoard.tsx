import { AlertCircle, ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import type { CampaignDeliverable, WorkflowStatus } from '../types/ops';
import {
  evaluateSlaStatus,
  getQaCompletedCount,
  QA_CHECKLIST_ITEMS,
  WORKFLOW_STATUSES,
} from '../utils/sla';

interface SprintBoardProps {
  deliverables: CampaignDeliverable[];
  onSelect: (item: CampaignDeliverable) => void;
  onQuickTransition: (item: CampaignDeliverable, nextStatus: WorkflowStatus) => void;
}

const NEXT_STATUS_MAP: Partial<Record<WorkflowStatus, WorkflowStatus>> = {
  Backlog: 'In Authoring',
  'In Authoring': 'In QA',
  'In QA': 'QA Approved',
  'QA Approved': 'Published',
};

export function SprintBoard({
  deliverables,
  onSelect,
  onQuickTransition,
}: SprintBoardProps) {
  return (
    <div className="board-grid" role="region" aria-label="Agile Sprint Board">
      {WORKFLOW_STATUSES.map((status) => {
        const columnItems = deliverables.filter((d) => d.status === status);
        const points = columnItems.reduce((sum, d) => sum + d.storyPoints, 0);

        return (
          <div key={status} className="board-column">
            <div className="board-column-header">
              <div className="board-column-title">
                <span>{status}</span>
                <span className="count-badge">{columnItems.length}</span>
              </div>
              <span className="points-label">{points} pts</span>
            </div>

            <div className="board-cards">
              {columnItems.length === 0 ? (
                <div className="board-empty">No items</div>
              ) : (
                columnItems.map((item) => {
                  const sla = evaluateSlaStatus(item);
                  const qaDone = getQaCompletedCount(item.qaChecklist);
                  const nextStatus = NEXT_STATUS_MAP[item.status];

                  return (
                    <article
                      key={item.id}
                      className="board-card"
                      onClick={() => onSelect(item)}
                    >
                      <div className="board-card-top">
                        <span className="id-chip">{item.id}</span>
                        <span
                          className={`platform-badge platform-${item.platform.toLowerCase()}`}
                        >
                          {item.platform}
                        </span>
                        <span
                          className={`priority-pill priority-${item.priority.toLowerCase()}`}
                        >
                          {item.priority}
                        </span>
                      </div>

                      <h4 className="board-card-title">{item.title}</h4>
                      <p className="board-card-meta">
                        {item.owner} · {item.storyPoints} pts · {item.locale}
                      </p>

                      <div className="board-card-footer">
                        <span className="qa-pill">
                          <ShieldCheck
                            size={13}
                            className={
                              qaDone === QA_CHECKLIST_ITEMS.length
                                ? 'icon-emerald'
                                : 'icon-amber'
                            }
                          />
                          {qaDone}/{QA_CHECKLIST_ITEMS.length}
                        </span>

                        <span
                          className={`sla-mini sla-${sla.health
                            .toLowerCase()
                            .replace(/\s+/g, '-')}`}
                        >
                          {sla.health === 'SLA Breached' && <AlertCircle size={12} />}
                          {sla.health === 'At Risk' && <Clock size={12} />}
                          {sla.health === 'SLA Breached'
                            ? 'Breached'
                            : sla.health === 'At Risk'
                              ? 'At Risk'
                              : 'On Track'}
                        </span>
                      </div>

                      {nextStatus && (
                        <button
                          type="button"
                          className="board-advance-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            onQuickTransition(item, nextStatus);
                          }}
                        >
                          Move to {nextStatus}
                          <ArrowRight size={13} />
                        </button>
                      )}
                    </article>
                  );
                })
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
