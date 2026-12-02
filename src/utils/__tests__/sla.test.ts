import { describe, expect, it } from 'vitest';
import type { CampaignDeliverable } from '../../types/ops';
import {
  canTransitionStatus,
  computeOpsMetrics,
  evaluateSlaStatus,
  filterDeliverables,
  getQaCompletedCount,
} from '../sla';

const baseItem: CampaignDeliverable = {
  id: 'OPS-999',
  title: 'Test Campaign Page',
  campaignName: 'Q4 Test',
  platform: 'AEM',
  contentType: 'Landing Page',
  environment: 'Stage',
  cmsPathOrId: '/content/brand/us/en/test',
  locale: 'en-US',
  sprint: 'Sprint 24 · Holiday Launch',
  storyPoints: 5,
  owner: 'Kaushik Arora',
  qaReviewer: 'Priya Nair',
  priority: 'P1',
  status: 'In QA',
  dueDate: '2026-12-05T12:00:00.000Z',
  qaChecklist: {
    copyAndBrand: true,
    responsiveAndLinks: true,
    trackingAndUtm: false,
    accessibilityAndLegal: true,
  },
  qaNotes: 'Pending UTM check',
};

describe('SLA & QA Governance Utilities', () => {
  it('flags overdue active deliverables as SLA Breached', () => {
    const ref = new Date('2026-12-06T00:00:00.000Z'); // 12h after dueDate
    const result = evaluateSlaStatus(baseItem, ref);
    expect(result.health).toBe('SLA Breached');
    expect(result.varianceHours).toBe(-12);
    expect(result.label).toBe('Overdue by 12h');
  });

  it('flags deliverables due within 24h as At Risk', () => {
    const ref = new Date('2026-12-05T00:00:00.000Z'); // 12h before dueDate
    const result = evaluateSlaStatus(baseItem, ref);
    expect(result.health).toBe('At Risk');
    expect(result.varianceHours).toBe(12);
    expect(result.label).toBe('Due in 12h');
  });

  it('evaluates published deliverables against completedAt', () => {
    const publishedOnTime: CampaignDeliverable = {
      ...baseItem,
      status: 'Published',
      completedAt: '2026-12-05T08:00:00.000Z',
    };
    const publishedLate: CampaignDeliverable = {
      ...baseItem,
      status: 'Published',
      completedAt: '2026-12-05T18:00:00.000Z',
    };

    expect(evaluateSlaStatus(publishedOnTime).health).toBe('On Track');
    expect(evaluateSlaStatus(publishedLate).health).toBe('SLA Breached');
    expect(evaluateSlaStatus(publishedLate).label).toBe('Published 6h late');
  });

  it('enforces QA sign-off gate before QA Approved or Published', () => {
    expect(getQaCompletedCount(baseItem.qaChecklist)).toBe(3);

    const blockedTransition = canTransitionStatus(baseItem, 'QA Approved');
    expect(blockedTransition.allowed).toBe(false);
    expect(blockedTransition.reason).toContain('3/4 checks signed off');

    const readyItem: CampaignDeliverable = {
      ...baseItem,
      qaChecklist: {
        copyAndBrand: true,
        responsiveAndLinks: true,
        trackingAndUtm: true,
        accessibilityAndLegal: true,
      },
    };
    expect(canTransitionStatus(readyItem, 'QA Approved').allowed).toBe(true);
    expect(canTransitionStatus(readyItem, 'Published').allowed).toBe(true);
  });

  it('filters deliverables and computes executive metrics accurately', () => {
    const ref = new Date('2026-12-05T00:00:00.000Z');
    const items: CampaignDeliverable[] = [
      baseItem, // At Risk, 5 pts, In QA
      {
        ...baseItem,
        id: 'OPS-998',
        platform: 'SFMC',
        status: 'Published',
        storyPoints: 3,
        completedAt: '2026-12-04T12:00:00.000Z',
      }, // On Track, 3 pts, Published
    ];

    const sfmcOnly = filterDeliverables(
      items,
      { search: '', platform: 'SFMC', sprint: 'All', status: 'All', slaHealth: 'All' },
      ref
    );
    expect(sfmcOnly).toHaveLength(1);
    expect(sfmcOnly[0].id).toBe('OPS-998');

    const metrics = computeOpsMetrics(items, ref);
    expect(metrics.total).toBe(2);
    expect(metrics.published).toBe(1);
    expect(metrics.qaPending).toBe(1);
    expect(metrics.atRiskCount).toBe(1);
    expect(metrics.breachedCount).toBe(0);
    expect(metrics.slaComplianceRate).toBe(100);
    expect(metrics.totalPoints).toBe(8);
    expect(metrics.completedPoints).toBe(3);
  });
});
