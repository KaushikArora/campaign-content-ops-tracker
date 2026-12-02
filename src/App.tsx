import { Layers3 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { DeliverableDrawer } from './components/DeliverableDrawer';
import { DeliverablesTable } from './components/DeliverablesTable';
import { FilterBar } from './components/FilterBar';
import { KpiHeader } from './components/KpiHeader';
import { NewDeliverableModal } from './components/NewDeliverableModal';
import { SprintBoard } from './components/SprintBoard';
import { createSeedDeliverables, SPRINTS } from './data/seedDeliverables';
import type { CampaignDeliverable, OpsFilters, WorkflowStatus } from './types/ops';
import { exportDeliverablesToExcel } from './utils/excelExport';
import {
  canTransitionStatus,
  computeOpsMetrics,
  filterDeliverables,
} from './utils/sla';

const STORAGE_KEY = 'campaign-content-ops-tracker:v1';

const INITIAL_FILTERS: OpsFilters = {
  search: '',
  platform: 'All',
  sprint: 'All',
  status: 'All',
  slaHealth: 'All',
};

function loadInitialDeliverables(): CampaignDeliverable[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Fallback to seed data if storage is unavailable or corrupted
  }
  return createSeedDeliverables();
}

export function App() {
  const [deliverables, setDeliverables] = useState<CampaignDeliverable[]>(
    loadInitialDeliverables
  );
  const [filters, setFilters] = useState<OpsFilters>(INITIAL_FILTERS);
  const [viewMode, setViewMode] = useState<'table' | 'board'>('table');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [toast, setToast] = useState<{ type: 'info' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(deliverables));
    } catch {
      // Ignore storage quota errors
    }
  }, [deliverables]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const filteredDeliverables = useMemo(
    () => filterDeliverables(deliverables, filters),
    [deliverables, filters]
  );

  const metrics = useMemo(
    () => computeOpsMetrics(filteredDeliverables),
    [filteredDeliverables]
  );

  const selectedDeliverable = useMemo(
    () => deliverables.find((d) => d.id === selectedId) ?? null,
    [deliverables, selectedId]
  );

  const nextId = useMemo(() => {
    const maxNum = deliverables.reduce((max, item) => {
      const num = Number.parseInt(item.id.replace('OPS-', ''), 10);
      return Number.isNaN(num) ? max : Math.max(max, num);
    }, 100);
    return `OPS-${maxNum + 1}`;
  }, [deliverables]);

  const handleUpdateDeliverable = (updated: CampaignDeliverable) => {
    setDeliverables((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  };

  const handleDeleteDeliverable = (id: string) => {
    setDeliverables((prev) => prev.filter((item) => item.id !== id));
    setSelectedId(null);
    setToast({ type: 'info', text: `Deliverable ${id} removed.` });
  };

  const handleCreateDeliverable = (item: CampaignDeliverable) => {
    setDeliverables((prev) => [item, ...prev]);
    setToast({ type: 'info', text: `Created ${item.id} (${item.platform}).` });
  };

  const handleQuickTransition = (
    item: CampaignDeliverable,
    nextStatus: WorkflowStatus
  ) => {
    const check = canTransitionStatus(item, nextStatus);
    if (!check.allowed) {
      setSelectedId(item.id);
      setToast({
        type: 'error',
        text: check.reason ?? 'Complete QA governance checks first.',
      });
      return;
    }

    handleUpdateDeliverable({
      ...item,
      status: nextStatus,
      completedAt:
        nextStatus === 'Published'
          ? item.completedAt ?? new Date().toISOString()
          : undefined,
      environment:
        nextStatus === 'Published'
          ? item.platform === 'AEM'
            ? 'Publish'
            : 'Live'
          : item.environment,
    });
    setToast({
      type: 'info',
      text: `${item.id} moved to ${nextStatus}.`,
    });
  };

  const handleExportExcel = () => {
    const scope =
      filters.platform === 'All' && filters.sprint === 'All' && filters.status === 'All'
        ? 'All Deliverables'
        : `Filtered (${filters.platform} / ${filters.sprint})`;
    const filename = exportDeliverablesToExcel(filteredDeliverables, scope);
    setToast({ type: 'info', text: `Exported ${filename}` });
  };

  const handleResetDemo = () => {
    const fresh = createSeedDeliverables();
    setDeliverables(fresh);
    setFilters(INITIAL_FILTERS);
    setSelectedId(null);
    setToast({ type: 'info', text: 'Demo data restored to defaults.' });
  };

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="brand-block">
          <div className="brand-icon">
            <Layers3 size={22} />
          </div>
          <div>
            <h1>Campaign Content Ops Tracker</h1>
            <p>
              CMS (AEM) &amp; CRM (SFMC) Delivery · Agile Sprints · QA Sign-Off
              Governance · SLA Tracking
            </p>
          </div>
        </div>
        <div className="header-pill">
          <span className="dot-live" />
          <span>Ops Governance Active</span>
        </div>
      </header>

      <main className="main-content">
        {toast && (
          <div
            className={`toast-banner ${toast.type === 'error' ? 'toast-error' : 'toast-info'}`}
            role="status"
          >
            {toast.text}
          </div>
        )}

        <KpiHeader metrics={metrics} />

        <FilterBar
          filters={filters}
          sprints={SPRINTS}
          viewMode={viewMode}
          onFilterChange={setFilters}
          onViewModeChange={setViewMode}
          onExportExcel={handleExportExcel}
          onOpenNewModal={() => setIsNewModalOpen(true)}
          onResetDemo={handleResetDemo}
        />

        {viewMode === 'table' ? (
          <DeliverablesTable
            deliverables={filteredDeliverables}
            onSelect={(item) => setSelectedId(item.id)}
          />
        ) : (
          <SprintBoard
            deliverables={filteredDeliverables}
            onSelect={(item) => setSelectedId(item.id)}
            onQuickTransition={handleQuickTransition}
          />
        )}
      </main>

      {selectedDeliverable && (
        <DeliverableDrawer
          deliverable={selectedDeliverable}
          onClose={() => setSelectedId(null)}
          onUpdate={handleUpdateDeliverable}
          onDelete={handleDeleteDeliverable}
        />
      )}

      {isNewModalOpen && (
        <NewDeliverableModal
          sprints={SPRINTS}
          nextId={nextId}
          onClose={() => setIsNewModalOpen(false)}
          onCreate={handleCreateDeliverable}
        />
      )}
    </div>
  );
}

export default App;
