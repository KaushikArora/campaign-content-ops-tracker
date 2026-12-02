import { X } from 'lucide-react';
import { useState } from 'react';
import type { CampaignDeliverable, Platform, Priority } from '../types/ops';

interface NewDeliverableModalProps {
  sprints: string[];
  nextId: string;
  onClose: () => void;
  onCreate: (item: CampaignDeliverable) => void;
}

const AEM_TYPES = ['Landing Page', 'Experience Fragment', 'Content Fragment', 'DAM Asset'];
const SFMC_TYPES = ['Email Template', 'Journey Flow', 'CloudPage', 'SMS / Push'];

export function NewDeliverableModal({
  sprints,
  nextId,
  onClose,
  onCreate,
}: NewDeliverableModalProps) {
  const [title, setTitle] = useState('');
  const [campaignName, setCampaignName] = useState('Q4 Peak Retail Push');
  const [platform, setPlatform] = useState<Platform>('AEM');
  const [contentType, setContentType] = useState(AEM_TYPES[0]);
  const [cmsPathOrId, setCmsPathOrId] = useState('/content/brand/us/en/campaigns/');
  const [locale, setLocale] = useState('en-US');
  const [sprint, setSprint] = useState(sprints[0]);
  const [storyPoints, setStoryPoints] = useState(3);
  const [owner, setOwner] = useState('Kaushik Arora');
  const [qaReviewer, setQaReviewer] = useState('Priya Nair');
  const [priority, setPriority] = useState<Priority>('P1');
  const [dueHours, setDueHours] = useState(48);

  const handlePlatformChange = (nextPlatform: Platform) => {
    setPlatform(nextPlatform);
    if (nextPlatform === 'AEM') {
      setContentType(AEM_TYPES[0]);
      setCmsPathOrId('/content/brand/us/en/campaigns/');
      setQaReviewer('Priya Nair');
    } else {
      setContentType(SFMC_TYPES[0]);
      setCmsPathOrId('SFMC-EML-');
      setQaReviewer('Marcus Vance');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    const dueDate = new Date(Date.now() + dueHours * 60 * 60 * 1000).toISOString();

    onCreate({
      id: nextId,
      title: title.trim(),
      campaignName: campaignName.trim() || 'General Campaign',
      platform,
      contentType,
      environment: platform === 'AEM' ? 'Author' : 'Draft',
      cmsPathOrId: cmsPathOrId.trim() || `${platform}-NEW`,
      locale,
      sprint,
      storyPoints,
      owner: owner.trim() || 'Unassigned',
      qaReviewer: qaReviewer.trim() || 'QA Queue',
      priority,
      status: 'Backlog',
      dueDate,
      qaChecklist: {
        copyAndBrand: false,
        responsiveAndLinks: false,
        trackingAndUtm: false,
        accessibilityAndLegal: false,
      },
      qaNotes: 'Created in sprint backlog.',
    });
    onClose();
  };

  const typeOptions = platform === 'AEM' ? AEM_TYPES : SFMC_TYPES;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-deliverable-title"
      >
        <div className="modal-header">
          <h2 id="new-deliverable-title">New Campaign Deliverable ({nextId})</h2>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group full-width">
            <label htmlFor="new-title">Deliverable Title *</label>
            <input
              id="new-title"
              type="text"
              required
              placeholder="e.g., Holiday Flash Sale Hero Banner"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-platform">Platform</label>
              <select
                id="new-platform"
                value={platform}
                onChange={(e) => handlePlatformChange(e.target.value as Platform)}
              >
                <option value="AEM">AEM (CMS)</option>
                <option value="SFMC">SFMC (CRM)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="new-type">Content Type</label>
              <select
                id="new-type"
                value={contentType}
                onChange={(e) => setContentType(e.target.value)}
              >
                {typeOptions.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-campaign">Campaign Name</label>
              <input
                id="new-campaign"
                type="text"
                value={campaignName}
                onChange={(e) => setCampaignName(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-path">CMS Path / SFMC Asset ID</label>
              <input
                id="new-path"
                type="text"
                value={cmsPathOrId}
                onChange={(e) => setCmsPathOrId(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-sprint">Agile Sprint</label>
              <select
                id="new-sprint"
                value={sprint}
                onChange={(e) => setSprint(e.target.value)}
              >
                {sprints.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="new-locale">Locale</label>
              <select
                id="new-locale"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
              >
                <option value="en-US">en-US</option>
                <option value="en-GB">en-GB</option>
                <option value="de-DE">de-DE</option>
                <option value="fr-FR">fr-FR</option>
                <option value="ja-JP">ja-JP</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="new-owner">Content Owner</label>
              <input
                id="new-owner"
                type="text"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-qa">QA Reviewer</label>
              <input
                id="new-qa"
                type="text"
                value={qaReviewer}
                onChange={(e) => setQaReviewer(e.target.value)}
              />
            </div>
          </div>

          <div className="form-row three-col">
            <div className="form-group">
              <label htmlFor="new-priority">Priority</label>
              <select
                id="new-priority"
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
              >
                <option value="P0">P0</option>
                <option value="P1">P1</option>
                <option value="P2">P2</option>
                <option value="P3">P3</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="new-points">Story Points</label>
              <input
                id="new-points"
                type="number"
                min={1}
                max={13}
                value={storyPoints}
                onChange={(e) => setStoryPoints(Number(e.target.value) || 1)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="new-sla">SLA Target (Hours)</label>
              <input
                id="new-sla"
                type="number"
                min={4}
                max={336}
                value={dueHours}
                onChange={(e) => setDueHours(Number(e.target.value) || 24)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary">
              Create Deliverable
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
