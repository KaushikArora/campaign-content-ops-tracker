import type {
  CampaignDeliverable,
  OpsFilters,
  OpsMetrics,
  QaChecklist,
  SlaEvaluation,
  WorkflowStatus,
} from '../types/ops';

export const WORKFLOW_STATUSES: WorkflowStatus[] = [
  'Backlog',
  'In Authoring',
  'In QA',
  'QA Approved',
  'Published',
  'Blocked',
];

export const QA_CHECKLIST_ITEMS: Array<{ key: keyof QaChecklist; label: string }> = [
  { key: 'copyAndBrand', label: 'Copy, Tone & Brand Guidelines' },
  { key: 'responsiveAndLinks', label: 'Responsive Rendering & CTA Links' },
  { key: 'trackingAndUtm', label: 'Analytics, UTM & Tagging Validation' },
  { key: 'accessibilityAndLegal', label: 'WCAG Accessibility & Legal Sign-off' },
];

/** Count how many QA governance checks are completed (0-4). */
export function getQaCompletedCount(checklist: QaChecklist): number {
  return QA_CHECKLIST_ITEMS.filter((item) => checklist[item.key]).length;
}

/** Return true only when all 4 QA governance checks are signed off. */
export function isQaSignOffComplete(checklist: QaChecklist): boolean {
  return getQaCompletedCount(checklist) === QA_CHECKLIST_ITEMS.length;
}

/**
 * Validate whether a deliverable can transition to the requested workflow status.
 * Enforces QA sign-off governance before QA Approved or Published states.
 */
export function canTransitionStatus(
  deliverable: CampaignDeliverable,
  nextStatus: WorkflowStatus
): { allowed: boolean; reason?: string } {
  if (
    (nextStatus === 'QA Approved' || nextStatus === 'Published') &&
    !isQaSignOffComplete(deliverable.qaChecklist)
  ) {
    const completed = getQaCompletedCount(deliverable.qaChecklist);
    return {
      allowed: false,
      reason: `QA Gate Blocked: ${completed}/${QA_CHECKLIST_ITEMS.length} checks signed off. Complete all QA governance checks before marking "${nextStatus}".`,
    };
  }
  return { allowed: true };
}

/**
 * Evaluate SLA health for a deliverable against a reference timestamp.
 * - Published items compare `completedAt` (or referenceDate fallback) against `dueDate`.
 * - Active items compare `referenceDate` against `dueDate` (At Risk within 24h).
 */
export function evaluateSlaStatus(
  deliverable: CampaignDeliverable,
  referenceDate: Date = new Date()
): SlaEvaluation {
  const dueMs = new Date(deliverable.dueDate).getTime();

  if (deliverable.status === 'Published') {
    const completedMs = deliverable.completedAt
      ? new Date(deliverable.completedAt).getTime()
      : referenceDate.getTime();
    const diffHours = Math.round((dueMs - completedMs) / (1000 * 60 * 60));

    if (diffHours < 0) {
      return {
        health: 'SLA Breached',
        varianceHours: diffHours,
        label: `Published ${Math.abs(diffHours)}h late`,
      };
    }

    return {
      health: 'On Track',
      varianceHours: diffHours,
      label: 'Published within SLA',
    };
  }

  const diffHours = Math.round((dueMs - referenceDate.getTime()) / (1000 * 60 * 60));

  if (diffHours < 0) {
    return {
      health: 'SLA Breached',
      varianceHours: diffHours,
      label: `Overdue by ${Math.abs(diffHours)}h`,
    };
  }

  if (diffHours <= 24) {
    return {
      health: 'At Risk',
      varianceHours: diffHours,
      label: `Due in ${diffHours}h`,
    };
  }

  const daysRemaining = Math.floor(diffHours / 24);
  return {
    health: 'On Track',
    varianceHours: diffHours,
    label: daysRemaining >= 1 ? `${daysRemaining}d remaining` : `${diffHours}h remaining`,
  };
}

/** Filter deliverables by search query, platform, sprint, status, and SLA health. */
export function filterDeliverables(
  items: CampaignDeliverable[],
  filters: OpsFilters,
  referenceDate: Date = new Date()
): CampaignDeliverable[] {
  const query = filters.search.trim().toLowerCase();

  return items.filter((item) => {
    if (filters.platform !== 'All' && item.platform !== filters.platform) {
      return false;
    }
    if (filters.sprint !== 'All' && item.sprint !== filters.sprint) {
      return false;
    }
    if (filters.status !== 'All' && item.status !== filters.status) {
      return false;
    }
    if (filters.slaHealth !== 'All') {
      const sla = evaluateSlaStatus(item, referenceDate);
      if (sla.health !== filters.slaHealth) {
        return false;
      }
    }
    if (query) {
      const haystack = [
        item.id,
        item.title,
        item.campaignName,
        item.owner,
        item.qaReviewer,
        item.cmsPathOrId,
        item.contentType,
        item.locale,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(query)) {
        return false;
      }
    }
    return true;
  });
}

/** Aggregate executive KPI metrics for a list of deliverables. */
export function computeOpsMetrics(
  items: CampaignDeliverable[],
  referenceDate: Date = new Date()
): OpsMetrics {
  let published = 0;
  let blocked = 0;
  let qaPending = 0;
  let qaApproved = 0;
  let breachedCount = 0;
  let atRiskCount = 0;
  let onTrackCount = 0;
  let totalPoints = 0;
  let completedPoints = 0;

  for (const item of items) {
    totalPoints += item.storyPoints;

    if (item.status === 'Published') {
      published += 1;
      completedPoints += item.storyPoints;
    } else if (item.status === 'Blocked') {
      blocked += 1;
    } else if (item.status === 'In QA') {
      qaPending += 1;
    } else if (item.status === 'QA Approved') {
      qaApproved += 1;
    }

    const sla = evaluateSlaStatus(item, referenceDate);
    if (sla.health === 'SLA Breached') {
      breachedCount += 1;
    } else if (sla.health === 'At Risk') {
      atRiskCount += 1;
    } else {
      onTrackCount += 1;
    }
  }

  const slaComplianceRate =
    items.length === 0
      ? 100
      : Math.round(((items.length - breachedCount) / items.length) * 100);

  return {
    total: items.length,
    published,
    blocked,
    qaPending,
    qaApproved,
    breachedCount,
    atRiskCount,
    onTrackCount,
    slaComplianceRate,
    totalPoints,
    completedPoints,
  };
}
