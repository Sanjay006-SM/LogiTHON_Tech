import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckSquare, FilePlus2, FileText } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { SimplifiedDocumentCenter } from '../../components/documents/SimplifiedDocumentCenter';
import { DocumentChecklist } from '../../components/documents/DocumentChecklist';
import { DocumentGeneratorModal } from '../../components/documents/DocumentGeneratorModal';
import { EmptyState } from '../../components/common/EmptyState';
import { TasksPage } from '../tasks/TasksPage';
import { DocumentTemplateSummary } from '../../types';
import { fetchDocumentTemplatesApi } from '../../services/ecosystemApi';

type DocumentsHubTab = 'documents' | 'tasks';

export const DocumentCentrePage: React.FC = () => {
  const {
    user,
    shipments,
    checklists,
    tasks,
    ecosystemOverview,
    refreshEcosystem,
  } = useApp();

  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab: DocumentsHubTab =
    searchParams.get('tab') === 'tasks' ? 'tasks' : 'documents';

  const [generatorOpen, setGeneratorOpen] = useState(false);
  const [permittedTemplates, setPermittedTemplates] = useState<DocumentTemplateSummary[]>([]);

  useEffect(() => {
    let active = true;
    fetchDocumentTemplatesApi(user.id, user.role)
      .then((list) => {
        if (active) setPermittedTemplates(list);
      })
      .catch(() => {
        if (active) setPermittedTemplates([]);
      });
    return () => {
      active = false;
    };
  }, [user.id, user.role]);

  const ecosystemDocs = ecosystemOverview?.documents ?? [];
  const openTasksCount = tasks.filter((t) => t.status !== 'Completed').length;

  const handleSelectTab = (tab: DocumentsHubTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'documents') {
      next.delete('tab');
    } else {
      next.set('tab', tab);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Compliance, Documentation & Execution"
        title="Documents & Tasks"
        description="Upload, classify, and verify trade documents, and coordinate operational handoff tasks across stakeholders."
        actions={
          activeTab === 'documents' && permittedTemplates.length > 0 ? (
            <button
              type="button"
              onClick={() => setGeneratorOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-sm bg-[#D94E28] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#BC3E22]"
            >
              <FilePlus2 className="h-3.5 w-3.5" />
              Generate from Template
            </button>
          ) : undefined
        }
      />

      <div
        role="tablist"
        aria-label="Documents and Tasks sections"
        className="flex flex-wrap gap-1 border-b border-[#DDD8D0]"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'documents'}
          onClick={() => handleSelectTab('documents')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'documents'
              ? 'border-[#D94E28] text-[#1A1A1A] bg-white'
              : 'border-transparent text-[#77736D] hover:text-[#1A1A1A] hover:bg-[#F0EDE7]/50'
          }`}
        >
          <FileText
            className={`h-3.5 w-3.5 ${activeTab === 'documents' ? 'text-[#D94E28]' : ''}`}
          />
          <span>Documents</span>
          {ecosystemDocs.length > 0 && (
            <span className="rounded-sm bg-[#E5E0D8] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#1A1A1A]">
              {ecosystemDocs.length}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'tasks'}
          onClick={() => handleSelectTab('tasks')}
          className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
            activeTab === 'tasks'
              ? 'border-[#D94E28] text-[#1A1A1A] bg-white'
              : 'border-transparent text-[#77736D] hover:text-[#1A1A1A] hover:bg-[#F0EDE7]/50'
          }`}
        >
          <CheckSquare
            className={`h-3.5 w-3.5 ${activeTab === 'tasks' ? 'text-[#D94E28]' : ''}`}
          />
          <span>Tasks</span>
          {openTasksCount > 0 && (
            <span className="rounded-sm bg-[#F9EAE3] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#D94E28]">
              {openTasksCount}
            </span>
          )}
        </button>
      </div>

      {activeTab === 'documents' ? (
        <div className="space-y-8">
          <SimplifiedDocumentCenter
            shipments={shipments}
            documents={ecosystemDocs}
            onRefresh={refreshEcosystem}
          />

          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                Shipment Document Checklist
              </h2>
              <span className="text-xs text-[#77736D] tabular-nums">
                {checklists.filter((c) => c.status === 'Verified').length}/
                {checklists.length} verified
              </span>
            </div>
            {checklists.length > 0 ? (
              <DocumentChecklist items={checklists} />
            ) : (
              <EmptyState
                title="No checklist items yet"
                description="Create or join a shipment to view its required document checklist."
              />
            )}
          </section>

          <DocumentGeneratorModal
            open={generatorOpen}
            onClose={() => setGeneratorOpen(false)}
          />
        </div>
      ) : (
        <TasksPage embedded />
      )}
    </div>
  );
};
