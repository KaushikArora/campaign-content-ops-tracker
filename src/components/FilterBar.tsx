import {
  FileSpreadsheet,
  Kanban,
  Plus,
  RotateCcw,
  Search,
  Table2,
} from 'lucide-react';
import type { OpsFilters, Platform, SlaHealth, WorkflowStatus } from '../types/ops';
import { WORKFLOW_STATUSES } from '../utils/sla';

interface FilterBarProps {
  filters: OpsFilters;
  sprints: string[];
  viewMode: 'table' | 'board';
  onFilterChange: (next: OpsFilters) => void;
  onViewModeChange: (mode: 'table' | 'board') => void;
  onExportExcel: () => void;
  onOpenNewModal: () => void;
  onResetDemo: () => void;
}

export function FilterBar({
  filters,
  sprints,
  viewMode,
  onFilterChange,
  onViewModeChange,
  onExportExcel,
  onOpenNewModal,
  onResetDemo,
}: FilterBarProps) {
  return (
    <section className="toolbar" aria-label="Filters and Actions">
      <div className="toolbar-filters">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search ID, title, campaign, owner, CMS path..."
            value={filters.search}
            onChange={(e) => onFilterChange({ ...filters, search: e.target.value })}
            aria-label="Search deliverables"
          />
        </div>

        <select
          value={filters.platform}
          onChange={(e) =>
            onFilterChange({ ...filters, platform: e.target.value as 'All' | Platform })
          }
          aria-label="Filter by platform"
        >
          <option value="All">All Platforms (AEM & SFMC)</option>
          <option value="AEM">CMS: AEM</option>
          <option value="SFMC">CRM: SFMC</option>
        </select>

        <select
          value={filters.sprint}
          onChange={(e) => onFilterChange({ ...filters, sprint: e.target.value })}
          aria-label="Filter by sprint"
        >
          <option value="All">All Sprints</option>
          {sprints.map((sprint) => (
            <option key={sprint} value={sprint}>
              {sprint}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              status: e.target.value as 'All' | WorkflowStatus,
            })
          }
          aria-label="Filter by status"
        >
          <option value="All">All Statuses</option>
          {WORKFLOW_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>

        <select
          value={filters.slaHealth}
          onChange={(e) =>
            onFilterChange({
              ...filters,
              slaHealth: e.target.value as 'All' | SlaHealth,
            })
          }
          aria-label="Filter by SLA health"
        >
          <option value="All">All SLA States</option>
          <option value="SLA Breached">SLA Breached</option>
          <option value="At Risk">At Risk (&lt;=24h)</option>
          <option value="On Track">On Track</option>
        </select>
      </div>

      <div className="toolbar-actions">
        <div className="view-toggle" role="group" aria-label="View mode">
          <button
            type="button"
            className={viewMode === 'table' ? 'active' : ''}
            onClick={() => onViewModeChange('table')}
          >
            <Table2 size={15} />
            Table
          </button>
          <button
            type="button"
            className={viewMode === 'board' ? 'active' : ''}
            onClick={() => onViewModeChange('board')}
          >
            <Kanban size={15} />
            Sprint Board
          </button>
        </div>

        <button type="button" className="btn btn-secondary" onClick={onExportExcel}>
          <FileSpreadsheet size={16} />
          Export .xlsx
        </button>

        <button type="button" className="btn btn-primary" onClick={onOpenNewModal}>
          <Plus size={16} />
          New Deliverable
        </button>

        <button
          type="button"
          className="btn btn-ghost"
          onClick={onResetDemo}
          title="Reset to default demo data"
          aria-label="Reset demo data"
        >
          <RotateCcw size={15} />
        </button>
      </div>
    </section>
  );
}
