import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ClipboardList,
  Compass,
  FileCheck2,
  FileSpreadsheet,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ShipmentTable } from '../../components/shipments/ShipmentTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FreightQuotation } from '../../types';
import { formatShortDate, formatVolume, formatWeight, ROLE_LABELS } from '../../utils/formatters';

export const ForwarderDashboard: React.FC = () => {
  const {
    user,
    shipments,
    stakeholders,
    documents,
    tasks,
    aiPlans,
    quotations,
    ecosystemOverview,
    updateQuotation,
  } = useApp();

  const [quoteTarget, setQuoteTarget] = useState<FreightQuotation | null>(null);
  const [quoteCost, setQuoteCost] = useState('');
  const [quoteDays, setQuoteDays] = useState('23');
  const [quoteNotes, setQuoteNotes] = useState('');

  const openQuoteModal = (q: FreightQuotation) => {
    setQuoteTarget(q);
    setQuoteCost(q.estimatedCost);
    setQuoteDays(String(q.transitDays));
    setQuoteNotes(q.notes);
  };

  const totalWeight = shipments.reduce((sum, s) => sum + s.weightKg, 0);
  const totalVolume = shipments.reduce((sum, s) => sum + s.volumeCbm, 0);
  const incomingRequests = ecosystemOverview?.service_requests ?? [];
  const pendingRequests = incomingRequests.filter((r) => r.status === 'pending');
  const forwarderTasks = tasks.filter(
    (t) =>
      t.status !== 'Completed' &&
      (t.assignedRole === 'freight_forwarder' || t.status === 'Pending')
  );
  const docsNeedingReview = documents.filter(
    (d) => d.reviewStatus === 'Needs Review' || d.reviewStatus === 'Processing'
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Freight Forwarder Desk · ${user.company}`}
        title="Forwarder Operations"
        description="Respond to incoming service requests, submit quotations, manage assigned shipments, and coordinate partners and document reviews."
        actions={
          <>
            <Link
              to="/providers?tab=requests"
              className="rounded-sm border border-[#DDD8D0] bg-white px-4 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#F0EDE7]"
            >
              Service Requests ({pendingRequests.length})
            </Link>
            <Link
              to="/planning"
              className="inline-flex items-center gap-2 rounded-sm border border-[#DDD8D0] bg-white px-4 py-2 text-xs font-medium text-[#1A1A1A] hover:bg-[#F0EDE7]"
            >
              <Compass className="h-3.5 w-3.5 text-[#D94E28]" />
              AI Planning
            </Link>
            <Link
              to="/providers?tab=management"
              className="rounded-sm bg-[#D94E28] px-4 py-2 text-xs font-medium text-white hover:bg-[#BD411F]"
            >
              Partner Management
            </Link>
          </>
        }
      />

      {/* Forwarder KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#DDD8D0] border border-[#DDD8D0] bg-white md:grid-cols-4 md:divide-x md:divide-y-0">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Incoming Service Requests
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#D94E28]">
            {incomingRequests.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {pendingRequests.length} awaiting response
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Quotations
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {quotations.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {quotations.filter((q) => q.status !== 'Sent').length} awaiting send
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Assigned Shipments
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {shipments.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D] tabular-nums">
            {(totalWeight / 1000).toFixed(1)}t · {formatVolume(totalVolume)}
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Pending Tasks
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {forwarderTasks.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {docsNeedingReview.length} document review(s)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-8">
          {/* Incoming Service Requests */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-4 w-4 text-[#D94E28]" />
                <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                  Incoming Service Requests
                </h2>
              </div>
              <Link
                to="/providers?tab=requests"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E28] hover:underline"
              >
                Open Service Requests <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {incomingRequests.length === 0 ? (
                <p className="p-5 text-xs text-[#77736D]">
                  No incoming service requests yet. Exporter quote requests will appear here.
                </p>
              ) : (
                incomingRequests.slice(0, 4).map((req) => (
                  <div
                    key={req.request_id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#D94E28]">
                          {req.request_id}
                        </span>
                        <span className="text-[#77736D]">·</span>
                        <span className="font-medium text-[#1A1A1A]">
                          {req.shipment_id}
                        </span>
                      </div>
                      <p className="text-xs text-[#57534E] truncate">
                        {req.origin} → {req.destination} · {req.cargo_summary}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge status={req.status} />
                      <Link
                        to="/providers?tab=requests"
                        className="text-xs font-medium text-[#1A1A1A] hover:text-[#D94E28]"
                      >
                        Respond
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Assigned Shipments */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                Assigned Shipments
              </h2>
              <Link
                to="/shipments"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E28] hover:underline"
              >
                All shipments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <ShipmentTable shipments={shipments} stakeholders={stakeholders} compact />
          </section>

          {/* Quotations */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-4">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="h-4 w-4 text-[#D94E28]" />
                <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                  Quotations
                </h2>
              </div>
              <Link
                to="/providers?tab=quotations"
                className="text-xs font-medium text-[#D94E28] hover:underline"
              >
                Compare &amp; Manage
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {quotations.length === 0 && (
                <p className="p-5 text-xs text-[#77736D]">
                  No quotation requests yet. Check Service Requests to submit new freight quotations.
                </p>
              )}
              {quotations.map((q) => (
                <div
                  key={q.id}
                  className="p-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#D94E28]">
                        {q.shipmentRef}
                      </span>
                      <StatusBadge status={q.status} />
                    </div>
                    <p className="text-sm font-medium text-[#1A1A1A]">
                      {q.exporterName} — {q.cargoType}
                    </p>
                    <p className="text-xs text-[#57534E]">
                      {q.origin} → {q.destination} · {formatWeight(q.weightKg)} · Est. {q.estimatedCost} ({q.transitDays}d)
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openQuoteModal(q)}
                      className="rounded-sm border border-[#DDD8D0] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1A1A] hover:bg-[#F0EDE7]"
                    >
                      Prepare Quotation
                    </button>
                    <button
                      type="button"
                      onClick={() => updateQuotation(q.id, { status: 'Sent' })}
                      className="rounded-sm bg-[#D94E28] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#BD411F]"
                    >
                      Send Quotation
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Right Column: AI Planning, Partner Coordination, Document Reviews, Pending Tasks */}
        <div className="xl:col-span-4 space-y-6">
          <section className="border border-[#DDD8D0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] pb-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#D94E28]" />
                <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                  AI Planning
                </h3>
              </div>
              <Link to="/planning" className="text-xs font-medium text-[#D94E28] hover:underline">
                Open Planner
              </Link>
            </div>
            {Object.values(aiPlans).length === 0 && (
              <p className="text-xs text-[#77736D]">No route plans generated yet.</p>
            )}
            {Object.values(aiPlans).slice(0, 3).map((plan) => {
              const shp = shipments.find((s) => s.id === plan.shipmentId);
              return (
                <div key={plan.shipmentId} className="border border-[#DDD8D0] bg-[#FAF8F5] p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-mono font-semibold text-[#1A1A1A]">
                      {shp?.reference}
                    </span>
                    <span className="text-[11px] text-[#77736D]">
                      {plan.routes.length} routes scored
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#57534E]">
                    {plan.planningSummary.recommendedStrategy}
                  </p>
                </div>
              );
            })}
          </section>

          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-[#77736D]" />
                <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                  Partner Coordination
                </h3>
              </div>
              <Link
                to="/providers?tab=management"
                className="text-xs font-medium text-[#D94E28] hover:underline"
              >
                Manage
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {stakeholders.length === 0 && (
                <p className="px-4 py-3 text-xs text-[#77736D]">
                  No partners assigned yet. Open Partner Management to assign transporters, customs brokers, or shipping lines.
                </p>
              )}
              {stakeholders.slice(0, 4).map((stk) => (
                <div
                  key={stk.id}
                  className="flex items-center justify-between gap-2 px-4 py-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-[#1A1A1A] truncate">{stk.company}</p>
                    <p className="text-[11px] text-[#77736D]">
                      {ROLE_LABELS[stk.role]} · {stk.name}
                    </p>
                  </div>
                  <StatusBadge status={stk.invitationStatus} />
                </div>
              ))}
            </div>
          </section>

          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-3.5">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#77736D]" />
                <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                  Document Reviews
                </h3>
              </div>
              <Link to="/documents" className="text-xs font-medium text-[#D94E28] hover:underline">
                Documents
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {documents.length === 0 && (
                <p className="px-4 py-3 text-xs text-[#77736D]">No documents uploaded yet.</p>
              )}
              {documents.slice(0, 4).map((d) => (
                <Link
                  key={d.id}
                  to={`/documents/${d.id}`}
                  className="flex items-center justify-between px-4 py-2.5 text-xs hover:bg-[#FAF8F5]"
                >
                  <span className="truncate font-medium text-[#1A1A1A] max-w-[180px]">
                    {d.type}
                  </span>
                  <StatusBadge status={d.reviewStatus} />
                </Link>
              ))}
            </div>
          </section>

          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-3.5">
              <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                Pending Tasks
              </h3>
              <Link
                to="/documents?tab=tasks"
                className="text-xs font-medium text-[#D94E28] hover:underline"
              >
                View all
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {forwarderTasks.length === 0 && (
                <p className="px-4 py-3 text-xs text-[#77736D]">No pending tasks.</p>
              )}
              {forwarderTasks.slice(0, 4).map((t) => (
                <div key={t.id} className="px-4 py-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[#77736D]">{t.shipmentRef}</span>
                    <StatusBadge status={t.priority} />
                  </div>
                  <p className="font-medium text-[#1A1A1A]">{t.title}</p>
                  <p className="text-[11px] text-[#77736D]">Due {formatShortDate(t.dueDate)}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {quoteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-[#1A1A1A]/45" onClick={() => setQuoteTarget(null)} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateQuotation(quoteTarget.id, {
                estimatedCost: quoteCost,
                transitDays: Number(quoteDays) || quoteTarget.transitDays,
                notes: quoteNotes,
                status: 'Prepared',
              });
              setQuoteTarget(null);
            }}
            className="relative z-10 w-full max-w-md border border-[#DDD8D0] bg-[#FAF8F5] p-6 space-y-4"
          >
            <h3 className="font-serif text-lg font-semibold text-[#1A1A1A]">
              Prepare Quotation — {quoteTarget.shipmentRef}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium mb-1">Estimated Freight</label>
                <input
                  type="text"
                  required
                  value={quoteCost}
                  onChange={(e) => setQuoteCost(e.target.value)}
                  className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Transit Days</label>
                <input
                  type="number"
                  required
                  value={quoteDays}
                  onChange={(e) => setQuoteDays(e.target.value)}
                  className="w-full rounded-sm border border-[#DDD8D0] bg-white px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1">Quotation Notes</label>
              <textarea
                rows={3}
                value={quoteNotes}
                onChange={(e) => setQuoteNotes(e.target.value)}
                className="w-full rounded-sm border border-[#DDD8D0] bg-white p-2.5 text-xs"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setQuoteTarget(null)}
                className="rounded-sm border border-[#DDD8D0] bg-white px-4 py-2 text-xs font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-sm bg-[#D94E28] px-4 py-2 text-xs font-medium text-white"
              >
                Save Quotation
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
