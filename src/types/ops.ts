export type Platform = 'AEM' | 'SFMC';

export type WorkflowStatus =
  | 'Backlog'
  | 'In Authoring'
  | 'In QA'
  | 'QA Approved'
  | 'Published'
  | 'Blocked';

export type Priority = 'P0' | 'P1' | 'P2' | 'P3';

export type SlaHealth = 'On Track' | 'At Risk' | 'SLA Breached';

export interface QaChecklist {
  copyAndBrand: boolean;
  responsiveAndLinks: boolean;
  trackingAndUtm: boolean;
  accessibilityAndLegal: boolean;
}

export interface CampaignDeliverable {
  id: string;
  title: string;
  campaignName: string;
  platform: Platform;
  contentType: string;
  environment: string;
  cmsPathOrId: string;
  locale: string;
  sprint: string;
  storyPoints: number;
  owner: string;
  qaReviewer: string;
  priority: Priority;
  status: WorkflowStatus;
  dueDate: string; // ISO string
  completedAt?: string; // ISO string when Published
  qaChecklist: QaChecklist;
  qaNotes: string;
  blockerReason?: string;
}

export interface SlaEvaluation {
  health: SlaHealth;
  varianceHours: number; // positive = remaining, negative = overdue
  label: string;
}

export interface OpsFilters {
  search: string;
  platform: 'All' | Platform;
  sprint: string;
  status: 'All' | WorkflowStatus;
  slaHealth: 'All' | SlaHealth;
}

export interface OpsMetrics {
  total: number;
  published: number;
  blocked: number;
  qaPending: number;
  qaApproved: number;
  breachedCount: number;
  atRiskCount: number;
  onTrackCount: number;
  slaComplianceRate: number;
  totalPoints: number;
  completedPoints: number;
}
