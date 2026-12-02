import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Gauge,
  Layers,
} from 'lucide-react';
import type { OpsMetrics } from '../types/ops';

interface KpiHeaderProps {
  metrics: OpsMetrics;
}

export function KpiHeader({ metrics }: KpiHeaderProps) {
  const velocityPct =
    metrics.totalPoints === 0
      ? 0
      : Math.round((metrics.completedPoints / metrics.totalPoints) * 100);

  return (
    <section className="kpi-grid" aria-label="Operations KPI Summary">
      <div className="kpi-card">
        <div className="kpi-header">
          <span className="kpi-label">Active Deliverables</span>
          <Layers className="kpi-icon icon-indigo" size={18} />
        </div>
        <div className="kpi-value">{metrics.total}</div>
        <div className="kpi-sub">
          {metrics.published} published · {metrics.blocked} blocked
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-header">
          <span className="kpi-label">SLA Compliance</span>
          <Gauge className="kpi-icon icon-emerald" size={18} />
        </div>
        <div className="kpi-value">{metrics.slaComplianceRate}%</div>
        <div className="kpi-sub">
          {metrics.onTrackCount} on track · {metrics.atRiskCount} at risk
        </div>
      </div>

      <div className="kpi-card kpi-card-alert">
        <div className="kpi-header">
          <span className="kpi-label">SLA Breached</span>
          <AlertTriangle className="kpi-icon icon-rose" size={18} />
        </div>
        <div className="kpi-value text-rose">{metrics.breachedCount}</div>
        <div className="kpi-sub">
          {metrics.atRiskCount} due within 24h
        </div>
      </div>

      <div className="kpi-card">
        <div className="kpi-header">
          <span className="kpi-label">QA Sign-Off Queue</span>
          <ClipboardCheck className="kpi-icon icon-amber" size={18} />
        </div>
        <div className="kpi-value">{metrics.qaPending}</div>
        <div className="kpi-sub">{metrics.qaApproved} QA approved ready</div>
      </div>

      <div className="kpi-card">
        <div className="kpi-header">
          <span className="kpi-label">Sprint Story Points</span>
          <CheckCircle2 className="kpi-icon icon-indigo" size={18} />
        </div>
        <div className="kpi-value">
          {metrics.completedPoints}/{metrics.totalPoints}
        </div>
        <div className="kpi-sub">{velocityPct}% sprint completion</div>
      </div>
    </section>
  );
}
