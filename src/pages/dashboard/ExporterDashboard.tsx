import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileWarning,
  MessageSquare,
  Plus,
  Scale,
  Star,
  Store,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ShipmentTable } from '../../components/shipments/ShipmentTable';
import { StatusBadge } from '../../components/common/StatusBadge';
import { EmptyState } from '../../components/common/EmptyState';
import { LogiMap } from '../../components/maps/LogiMap';
import { buildShipmentJourneyMapData } from '../../data/mapLocations';
import { fetchEcosystemProviders } from '../../services/ecosystemApi';
import { fetchUnreadMessagesCountApi } from '../../services/messagingApi';
import { ProviderMatchResult } from '../../types';
import { formatShortDate } from '../../utils/formatters';

export const ExporterDashboard: React.FC = () => {
  const {
    user,
    shipments,
    stakeholders,
    documents,
    tasks,
    aiPlans,
    ecosystemOverview,
    updateTaskStatus,
  } = useApp();

  const [selectedMapShipmentId, setSelectedMapShipmentId] = useState(
    shipments[0]?.id ?? ''
  );
  const [recommendedForwarders, setRecommendedForwarders] = useState<ProviderMatchResult[]>([]);
  const [unreadMessages, setUnreadMessages] = useState(0);

  useEffect(() => {
    let active = true;
    fetchEcosystemProviders({ category: 'freight_forwarder' })
      .then((res) => {
        if (active) setRecommendedForwarders(res.providers.slice(0, 4));
      })
      .catch(() => {
        if (active) setRecommendedForwarders([]);
      });
    fetchUnreadMessagesCountApi(user.id, user.role)
      .then((count) => {
        if (active) setUnreadMessages(count);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user.id, user.role]);

  const trackedShipment =
    shipments.find((s) => s.id === selectedMapShipmentId) ?? shipments[0];
  const mapData = trackedShipment
    ? buildShipmentJourneyMapData(trackedShipment)
    : null;

  const exporterTasks = tasks.filter(
    (t) =>
      t.status !== 'Completed' &&
      (t.assignedRole === 'exporter' || t.priority === 'Urgent')
  );
  const flaggedDocs = documents.filter(
    (d) => d.reviewStatus === 'Needs Review' || d.reviewStatus === 'Rejected'
  );
  const validatedDocsCount = documents.filter(
    (d) => d.reviewStatus === 'Approved' || d.reviewStatus === 'Validated'
  ).length;
  const receivedQuotations = ecosystemOverview?.quotations ?? [];
  const pendingActionsCount = exporterTasks.length + flaggedDocs.length;

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Exporter Operations Desk · ${user.company}`}
        title={`Good morning, ${user.name.split(' ')[0]}`}
        description="Create export shipments, compare freight forwarder quotations, track document readiness, and stay on top of pending actions."
        actions={
          <>
            <Link
              to="/providers"
              className="rounded-sm border border-[#DDD8D0] bg-white px-4 py-2.5 text-xs font-medium text-[#1A1A1A] hover:bg-[#F0EDE7] transition-colors"
            >
              Find Forwarders
            </Link>
            <Link
              to="/providers?tab=quotations"
              className="rounded-sm border border-[#DDD8D0] bg-white px-4 py-2.5 text-xs font-medium text-[#1A1A1A] hover:bg-[#F0EDE7] transition-colors"
            >
              Quotations ({receivedQuotations.length})
            </Link>
            <Link
              to="/shipments/new"
              className="inline-flex items-center gap-2 rounded-sm bg-[#D94E28] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#BD411F] active:scale-[0.98] transition-all"
            >
              <Plus className="h-4 w-4" />
              Create Shipment
            </Link>
          </>
        }
      />

      {/* KPI Strip */}
      <div className="grid grid-cols-2 divide-y divide-[#DDD8D0] border border-[#DDD8D0] bg-white md:grid-cols-4 md:divide-x md:divide-y-0">
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            My Shipments
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {shipments.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {shipments.filter((s) => s.status === 'Action Required').length} requiring attention
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Quotations Received
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {receivedQuotations.length}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {receivedQuotations.filter((q) => q.status === 'submitted' || q.status === 'revised').length} awaiting review
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Document Status
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#1A1A1A]">
            {validatedDocsCount}
            <span className="text-lg text-[#77736D]">/{documents.length}</span>
          </p>
          <p className="mt-1 text-xs text-[#B42318]">
            {flaggedDocs.length} flagged for correction
          </p>
        </div>
        <div className="p-5">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#77736D]">
            Pending Actions
          </p>
          <p className="mt-2 font-serif text-3xl font-semibold tabular-nums text-[#D94E28]">
            {pendingActionsCount}
          </p>
          <p className="mt-1 text-xs text-[#77736D]">
            {exporterTasks.length} tasks · {flaggedDocs.length} doc reviews
          </p>
        </div>
      </div>

      {/* Main Layout */}
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-12">
        <div className="xl:col-span-8 space-y-8">
          {/* My Shipments */}
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-xl font-semibold text-[#1A1A1A]">
                My Shipments
              </h2>
              <Link
                to="/shipments"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E28] hover:underline"
              >
                View all shipments <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            {shipments.length === 0 ? (
              <EmptyState
                title="No shipments yet"
                description="Create your first shipment to start managing your export logistics."
                action={
                  <Link
                    to="/shipments/new"
                    className="inline-flex items-center gap-2 rounded-sm bg-[#D94E28] px-4 py-2 text-xs font-medium text-white hover:bg-[#BD411F]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Create Shipment
                  </Link>
                }
              />
            ) : (
              <ShipmentTable
                shipments={shipments.slice(0, 5)}
                stakeholders={stakeholders}
                compact
              />
            )}
          </section>

          {/* Quotations Received */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-4">
              <div className="flex items-center gap-2">
                <Scale className="h-4 w-4 text-[#D94E28]" />
                <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                  Quotations Received
                </h2>
              </div>
              <Link
                to="/providers?tab=quotations"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E28] hover:underline"
              >
                Compare &amp; Accept <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {receivedQuotations.length === 0 ? (
                <div className="p-5 text-xs text-[#77736D]">
                  No quotations received yet. Send a service request from{' '}
                  <Link to="/providers" className="font-medium text-[#D94E28] hover:underline">
                    Partners
                  </Link>{' '}
                  to receive freight quotes.
                </div>
              ) : (
                receivedQuotations.slice(0, 4).map((q) => (
                  <div
                    key={q.quotation_id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2 text-xs">
                        <span className="font-mono font-semibold text-[#D94E28]">
                          {q.shipment_id}
                        </span>
                        <span className="font-medium text-[#1A1A1A] truncate">
                          {q.provider_name}
                        </span>
                      </div>
                      <p className="text-xs text-[#57534E]">
                        {q.currency} {q.total_cost.toLocaleString()} · {q.transit_time_days} days transit
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <StatusBadge status={q.status} />
                      <Link
                        to="/providers?tab=quotations"
                        className="text-xs font-medium text-[#1A1A1A] hover:text-[#D94E28]"
                      >
                        Review
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Recommended Freight Forwarders */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-4">
              <div className="flex items-center gap-2">
                <Store className="h-4 w-4 text-[#D94E28]" />
                <h2 className="font-serif text-lg font-semibold text-[#1A1A1A]">
                  Recommended Freight Forwarders
                </h2>
              </div>
              <Link
                to="/providers?category=freight_forwarder"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E28] hover:underline"
              >
                Browse Directory <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {recommendedForwarders.length === 0 ? (
                <p className="p-5 text-xs text-[#77736D]">
                  No freight forwarders loaded yet. Open the Provider Directory to discover verified forwarders.
                </p>
              ) : (
                recommendedForwarders.map((match) => (
                  <div
                    key={match.provider.provider_id}
                    className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0 space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium text-[#1A1A1A] truncate">
                          {match.provider.company_name}
                        </span>
                        {match.provider.verification_status === 'verified' && (
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#1E5631]" />
                        )}
                      </div>
                      <p className="text-xs text-[#77736D]">
                        {match.provider.location}, {match.provider.country} ·{' '}
                        <span className="inline-flex items-center gap-0.5 text-[#1A1A1A]">
                          <Star className="h-3 w-3 fill-[#D94E28] text-[#D94E28]" />
                          {(match.provider.rating ?? 0).toFixed(1)}
                        </span>
                      </p>
                    </div>
                    <Link
                      to={`/providers?category=freight_forwarder${shipments[0] ? `&shipmentId=${shipments[0].id}` : ''}`}
                      className="shrink-0 rounded-sm border border-[#1A1A1A] bg-white px-3 py-1.5 text-xs font-medium text-[#1A1A1A] hover:bg-[#1A1A1A] hover:text-white transition-colors"
                    >
                      Request Quote
                    </Link>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Shipment Tracking Map */}
          {trackedShipment && mapData && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#57534E]">
                  Shipment Route Tracker ({Object.keys(aiPlans).length} AI plans):
                </span>
                <select
                  aria-label="Select shipment on tracking map"
                  value={trackedShipment.id}
                  onChange={(e) => setSelectedMapShipmentId(e.target.value)}
                  className="rounded-sm border border-[#DDD8D0] bg-white px-2.5 py-1 text-xs font-medium text-[#1A1A1A]"
                >
                  {shipments.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.reference} — {s.originPort} → {s.destinationPort}
                    </option>
                  ))}
                </select>
              </div>
              <LogiMap
                title={`Shipment Tracking Map — ${trackedShipment.reference}`}
                subtitle={`${trackedShipment.originLocation} → ${trackedShipment.originPort} → ${trackedShipment.destinationPort} → ${trackedShipment.destinationLocation}`}
                badgeText={`Progress: ${mapData.progressPercent}% (${trackedShipment.status})`}
                markers={mapData.markers}
                paths={mapData.paths}
                heightClass="h-[260px]"
                footerRight={`ETA: ${formatShortDate(trackedShipment.expectedArrival)}`}
              />
            </div>
          )}
        </div>

        {/* Right Rail: Pending Actions, Document Status, Messages */}
        <div className="xl:col-span-4 space-y-6">
          {/* Pending Actions */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-3.5">
              <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                Pending Actions
              </h3>
              <Link
                to="/documents?tab=tasks"
                className="text-xs font-medium text-[#D94E28] hover:underline"
              >
                All Tasks ({exporterTasks.length})
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {exporterTasks.length === 0 && flaggedDocs.length === 0 && (
                <p className="p-4 text-xs text-[#77736D]">
                  You are all caught up — no pending actions.
                </p>
              )}
              {exporterTasks.slice(0, 4).map((task) => (
                <div key={task.id} className="p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold text-[#77736D]">
                      {task.shipmentRef}
                    </span>
                    <StatusBadge status={task.priority} />
                  </div>
                  <p className="text-sm font-medium text-[#1A1A1A]">{task.title}</p>
                  <div className="flex items-center justify-between text-xs text-[#77736D]">
                    <span>Due {formatShortDate(task.dueDate)}</span>
                    <button
                      type="button"
                      onClick={() => updateTaskStatus(task.id, 'Completed')}
                      className="font-medium text-[#1E5631] hover:underline"
                    >
                      Mark Done
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Document Status */}
          <section className="border border-[#DDD8D0] bg-white">
            <div className="flex items-center justify-between border-b border-[#DDD8D0] px-5 py-3.5">
              <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                Document Status
              </h3>
              <Link to="/documents" className="text-xs font-medium text-[#D94E28] hover:underline">
                Documents &amp; Tasks
              </Link>
            </div>
            <div className="divide-y divide-[#DDD8D0]">
              {documents.length === 0 && (
                <p className="p-4 text-xs text-[#77736D]">No documents uploaded yet.</p>
              )}
              {documents.slice(0, 4).map((doc) => (
                <Link
                  key={doc.id}
                  to={`/documents/${doc.id}`}
                  className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-[#FAF8F5] transition-colors"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-[#1A1A1A] truncate">
                      {doc.name}
                    </p>
                    <p className="text-[11px] text-[#77736D]">
                      {doc.shipmentRef} · {doc.type}
                    </p>
                  </div>
                  <StatusBadge status={doc.reviewStatus} />
                </Link>
              ))}
              {flaggedDocs.length > 0 && (
                <div className="flex items-center gap-2 bg-[#FDF4ED] px-4 py-2.5 text-xs text-[#9A3412]">
                  <FileWarning className="h-4 w-4 shrink-0" />
                  <span>{flaggedDocs.length} document(s) need field correction.</span>
                </div>
              )}
            </div>
          </section>

          {/* Messages */}
          <section className="border border-[#DDD8D0] bg-white p-5 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-[#D94E28]" />
                <h3 className="font-serif text-base font-semibold text-[#1A1A1A]">
                  Messages
                </h3>
              </div>
              {unreadMessages > 0 && (
                <span className="rounded-sm bg-[#D94E28] px-2 py-0.5 text-[10px] font-semibold tabular-nums text-white">
                  {unreadMessages} unread
                </span>
              )}
            </div>
            <p className="text-xs text-[#57534E]">
              {unreadMessages > 0
                ? `You have ${unreadMessages} unread message(s) from logistics partners.`
                : 'Communicate directly with your freight forwarders, customs brokers, and transporters.'}
            </p>
            <Link
              to="/messages"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#D94E28] hover:underline"
            >
              Open Messages <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
};
