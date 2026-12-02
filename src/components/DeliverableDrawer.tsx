import { AlertTriangle, CheckSquare, ShieldCheck, Square, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import type { CampaignDeliverable, QaChecklist, WorkflowStatus } from '../types/ops';
import {
  canTransitionStatus,
  evaluateSlaStatus,
  getQaCompletedCount,
  QA_CHECKLIST_ITEMS,
  WORKFLOW_STATUSES,
} from '../utils/sla';

interface DeliverableDrawerProps {
  deliverable: CampaignDeliverable;
  onClose: () => void;
  onUpdate: (updated: CampaignDeliverable) => void;
  onDelete: (id: string) => void;
}

export function DeliverableDrawer({
  deliverable,
  onClose,
  onUpdate,
  onDelete,
}: DeliverableDrawerProps) {
  const [gateError, setGateError] = useState<string | null>(null);
  const sla = evaluateSlaStatus(deliverable);
  const qaDone = getQaCompletedCount(deliverable.qaChecklist);

  const handleToggleQa = (key: keyof QaChecklist) => {
    setGateError(null);
    const updatedChecklist: QaChecklist = {
      ...deliverable.qaChecklist,
      [key]: !deliverable.qaChecklist[key],
    };
    onUpdate({
      ...deliverable,
      qaChecklist: updatedChecklist,
    });
  };

  const handleStatusChange = (nextStatus: WorkflowStatus) => {
    const check = canTransitionStatus(deliverable, nextStatus);
    if (!check.allowed) {
      setGateError(check.reason ?? 'QA Gate blocked this transition.');
      return;
    }

    setGateError(null);
    onUpdate({
      ...deliverable,
      status: nextStatus,
      completedAt:
        nextStatus === 'Published'
          ? deliverable.completedAt ?? new Date().toISOString()
          : undefined,
      environment:
        nextStatus === 'Published'
          ? deliverable.platform === 'AEM'
            ? 'Publish'
            : 'Live'
          : deliverable.environment,
    });
  };

  return (
    <div className="drawer-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label={`Inspect ${deliverable.id}`}
      >
        <div className="drawer-header">
          <div>
            <div className="drawer-badges">
              <span className="id-chip">{deliverable.id}</span>
              <span
                className={`platform-badge platform-${deliverable.platform.toLowerCase()}`}
              >
                {deliverable.platform}
              </span>
              <span
                className={`sla-badge sla-${sla.health
                  .toLowerCase()
                  .replace(/\s+/g, '-')}`}
              >
                {sla.label}
              </span>
            </div>
            <h2>{deliverable.title}</h2>
            <p className="drawer-subtitle">
              {deliverable.campaignName} · {deliverable.contentType} ({deliverable.locale})
            </p>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close drawer"
          >
            <X size={20} />
          </button>
        </div>

        <div className="drawer-body">
          <div className="meta-grid">
            <div>
              <span className="meta-label">CMS / CRM Path or ID</span>
              <code className="meta-code">{deliverable.cmsPathOrId}</code>
            </div>
            <div>
              <span className="meta-label">Environment</span>
              <span className="meta-value">{deliverable.environment}</span>
            </div>
            <div>
              <span className="meta-label">Owner</span>
              <span className="meta-value">{deliverable.owner}</span>
            </div>
            <div>
              <span className="meta-label">QA Reviewer</span>
              <span className="meta-value">{deliverable.qaReviewer}</span>
            </div>
            <div>
              <span className="meta-label">Sprint &amp; Points</span>
              <span className="meta-value">
                {deliverable.sprint} ({deliverable.storyPoints} pts)
              </span>
            </div>
            <div>
              <span className="meta-label">SLA Due Date</span>
              <span className="meta-value">
                {new Date(deliverable.dueDate).toLocaleString()}
              </span>
            </div>
          </div>

          <div className="drawer-section">
            <label htmlFor="drawer-status-select" className="section-title">
              Workflow Status Transition
            </label>
            <select
              id="drawer-status-select"
              value={deliverable.status}
              onChange={(e) => handleStatusChange(e.target.value as WorkflowStatus)}
              className="full-select"
            >
              {WORKFLOW_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {gateError && (
              <div className="gate-error" role="alert">
                <AlertTriangle size={16} />
                <span>{gateError}</span>
              </div>
            )}
          </div>

          <div className="drawer-section">
            <div className="section-header-row">
              <span className="section-title">
                <ShieldCheck size={16} />
                QA Sign-Off Governance Gate
              </span>
              <span className="qa-count-label">
                {qaDone}/{QA_CHECKLIST_ITEMS.length} Signed Off
              </span>
            </div>

            <div className="qa-checklist">
              {QA_CHECKLIST_ITEMS.map((item) => {
                const checked = deliverable.qaChecklist[item.key];
                return (
                  <button
                    key={item.key}
                    type="button"
                    className={`qa-check-item ${checked ? 'checked' : ''}`}
                    onClick={() => handleToggleQa(item.key)}
                  >
                    {checked ? (
                      <CheckSquare size={17} className="icon-emerald" />
                    ) : (
                      <Square size={17} className="icon-muted" />
                    )}
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="drawer-section">
            <label htmlFor="qa-notes" className="section-title">
              QA Notes &amp; Verification Log
            </label>
            <textarea
              id="qa-notes"
              rows={3}
              value={deliverable.qaNotes}
              onChange={(e) =>
                onUpdate({ ...deliverable, qaNotes: e.target.value })
              }
              placeholder="Document test results, AEM/SFMC links, or sign-off notes..."
            />
          </div>

          {deliverable.status === 'Blocked' && (
            <div className="drawer-section">
              <label htmlFor="blocker-reason" className="section-title text-rose">
                Blocker Escalation Reason
              </label>
              <textarea
                id="blocker-reason"
                rows={2}
                value={deliverable.blockerReason ?? ''}
                onChange={(e) =>
                  onUpdate({ ...deliverable, blockerReason: e.target.value })
                }
                placeholder="Describe dependency or compliance blocker..."
              />
            </div>
          )}
        </div>

        <div className="drawer-footer">
          <button
            type="button"
            className="btn btn-danger-outline"
            onClick={() => onDelete(deliverable.id)}
          >
            <Trash2 size={15} />
            Delete Deliverable
          </button>
          <button type="button" className="btn btn-primary" onClick={onClose}>
            Done
          </button>
        </div>
      </aside>
    </div>
  );
}
