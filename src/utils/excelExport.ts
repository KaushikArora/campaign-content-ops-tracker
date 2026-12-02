import * as XLSX from 'xlsx';
import type { CampaignDeliverable } from '../types/ops';
import {
  computeOpsMetrics,
  evaluateSlaStatus,
  getQaCompletedCount,
  QA_CHECKLIST_ITEMS,
} from './sla';

/**
 * Generate and download a multi-sheet .xlsx status report:
 * 1. Executive Summary
 * 2. Campaign Deliverables
 * 3. SLA & Blockers
 */
export function exportDeliverablesToExcel(
  deliverables: CampaignDeliverable[],
  scopeLabel = 'Filtered View'
): string {
  const now = new Date();
  const metrics = computeOpsMetrics(deliverables, now);

  const aemCount = deliverables.filter((d) => d.platform === 'AEM').length;
  const sfmcCount = deliverables.filter((d) => d.platform === 'SFMC').length;

  // Sheet 1: Executive Summary
  const summaryRows = [
    { Metric: 'Report Generated At', Value: now.toISOString() },
    { Metric: 'Export Scope', Value: scopeLabel },
    { Metric: 'Total Deliverables', Value: metrics.total },
    { Metric: 'AEM (CMS) Deliverables', Value: aemCount },
    { Metric: 'SFMC (CRM) Deliverables', Value: sfmcCount },
    { Metric: 'Published Deliverables', Value: metrics.published },
    { Metric: 'QA Approved (Ready to Publish)', Value: metrics.qaApproved },
    { Metric: 'Pending QA Sign-off', Value: metrics.qaPending },
    { Metric: 'Blocked Deliverables', Value: metrics.blocked },
    { Metric: 'SLA Compliance Rate (%)', Value: `${metrics.slaComplianceRate}%` },
    { Metric: 'SLA Breached Count', Value: metrics.breachedCount },
    { Metric: 'SLA At Risk Count (<=24h)', Value: metrics.atRiskCount },
    {
      Metric: 'Sprint Story Points (Completed / Total)',
      Value: `${metrics.completedPoints} / ${metrics.totalPoints}`,
    },
  ];

  // Sheet 2: Campaign Deliverables
  const deliverableRows = deliverables.map((item) => {
    const sla = evaluateSlaStatus(item, now);
    const qaDone = getQaCompletedCount(item.qaChecklist);
    return {
      ID: item.id,
      Title: item.title,
      Campaign: item.campaignName,
      Platform: item.platform,
      'Content Type': item.contentType,
      Environment: item.environment,
      'CMS / CRM Path or ID': item.cmsPathOrId,
      Locale: item.locale,
      Sprint: item.sprint,
      'Story Points': item.storyPoints,
      Owner: item.owner,
      'QA Reviewer': item.qaReviewer,
      Priority: item.priority,
      Status: item.status,
      'QA Sign-off': `${qaDone}/${QA_CHECKLIST_ITEMS.length}`,
      'Due Date (UTC)': new Date(item.dueDate).toISOString().slice(0, 16).replace('T', ' '),
      'SLA Health': sla.health,
      'SLA Detail': sla.label,
      'QA Notes': item.qaNotes,
      'Blocker Reason': item.blockerReason ?? '',
    };
  });

  // Sheet 3: SLA & Blockers
  const escalationRows = deliverables
    .map((item) => ({ item, sla: evaluateSlaStatus(item, now) }))
    .filter(
      ({ item, sla }) =>
        item.status === 'Blocked' ||
        sla.health === 'SLA Breached' ||
        sla.health === 'At Risk'
    )
    .map(({ item, sla }) => ({
      ID: item.id,
      Title: item.title,
      Platform: item.platform,
      Owner: item.owner,
      Status: item.status,
      'SLA Health': sla.health,
      'SLA Detail': sla.label,
      'Blocker / QA Notes': item.blockerReason || item.qaNotes,
    }));

  const wb = XLSX.utils.book_new();

  const summarySheet = XLSX.utils.json_to_sheet(summaryRows);
  summarySheet['!cols'] = [{ wch: 38 }, { wch: 32 }];
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Executive Summary');

  const deliverablesSheet = XLSX.utils.json_to_sheet(
    deliverableRows.length > 0 ? deliverableRows : [{ Info: 'No deliverables in current filter' }]
  );
  deliverablesSheet['!cols'] = [
    { wch: 10 },
    { wch: 36 },
    { wch: 22 },
    { wch: 10 },
    { wch: 20 },
    { wch: 12 },
    { wch: 40 },
    { wch: 10 },
    { wch: 26 },
    { wch: 12 },
    { wch: 18 },
    { wch: 18 },
    { wch: 10 },
    { wch: 14 },
    { wch: 12 },
    { wch: 18 },
    { wch: 14 },
    { wch: 22 },
    { wch: 40 },
    { wch: 32 },
  ];
  XLSX.utils.book_append_sheet(wb, deliverablesSheet, 'Campaign Deliverables');

  const escalationSheet = XLSX.utils.json_to_sheet(
    escalationRows.length > 0 ? escalationRows : [{ Status: 'No SLA breaches or blockers' }]
  );
  escalationSheet['!cols'] = [
    { wch: 10 },
    { wch: 36 },
    { wch: 10 },
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 22 },
    { wch: 44 },
  ];
  XLSX.utils.book_append_sheet(wb, escalationSheet, 'SLA & Blockers');

  const dateStamp = now.toISOString().slice(0, 10);
  const filename = `campaign-content-ops-status-${dateStamp}.xlsx`;
  XLSX.writeFile(wb, filename);
  return filename;
}
