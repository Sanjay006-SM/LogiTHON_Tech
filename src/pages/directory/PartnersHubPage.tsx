import React, { useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Building2, ClipboardList, Scale, Store } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { PageHeader } from '../../components/common/PageHeader';
import { ServiceProviderDirectoryPage } from './ServiceProviderDirectoryPage';
import { ServiceRequestsPage } from '../marketplace/ServiceRequestsPage';
import { QuotationComparisonPage } from '../marketplace/QuotationComparisonPage';
import { PartnerManagementPage } from '../forwarder/PartnerManagementPage';
import { canManagePartners } from '../../utils/permissions';

type PartnersTab = 'directory' | 'requests' | 'quotations' | 'management';

export const PartnersHubPage: React.FC = () => {
  const { user, ecosystemOverview } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const canViewQuotations =
    user.role === 'exporter' || user.role === 'freight_forwarder';
  const canViewManagement = canManagePartners(user.role);

  const tabs = useMemo(() => {
    const list: Array<{
      id: PartnersTab;
      label: string;
      icon: React.ComponentType<{ className?: string }>;
      count?: number;
    }> = [
      {
        id: 'directory',
        label: 'Provider Directory',
        icon: Store,
      },
      {
        id: 'requests',
        label: 'Service Requests',
        icon: ClipboardList,
        count: ecosystemOverview?.service_requests?.filter((r) => r.status === 'pending').length,
      },
    ];

    if (canViewQuotations) {
      list.push({
        id: 'quotations',
        label: 'Quotations',
        icon: Scale,
        count: ecosystemOverview?.quotations?.filter(
          (q) => q.status === 'submitted' || q.status === 'revised'
        ).length,
      });
    }

    if (canViewManagement) {
      list.push({
        id: 'management',
        label: 'Partner Management',
        icon: Building2,
      });
    }

    return list;
  }, [canViewQuotations, canViewManagement, ecosystemOverview]);

  const requestedTab = searchParams.get('tab') as PartnersTab | null;
  const activeTab: PartnersTab =
    requestedTab && tabs.some((t) => t.id === requestedTab)
      ? requestedTab
      : 'directory';

  const handleSelectTab = (tab: PartnersTab) => {
    const next = new URLSearchParams(searchParams);
    if (tab === 'directory') {
      next.delete('tab');
    } else {
      next.set('tab', tab);
    }
    setSearchParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Multi-Provider Logistics Network"
        title="Partners & Marketplace"
        description="Discover verified logistics providers, manage service requests, compare quotations, and coordinate partner assignments."
      />

      <div
        role="tablist"
        aria-label="Partners sections"
        className="flex flex-wrap gap-1 border-b border-[#DDD8D0]"
      >
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => handleSelectTab(tab.id)}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-2.5 text-xs font-medium transition-colors ${
                isActive
                  ? 'border-[#D94E28] text-[#1A1A1A] bg-white'
                  : 'border-transparent text-[#77736D] hover:text-[#1A1A1A] hover:bg-[#F0EDE7]/50'
              }`}
            >
              <Icon className={`h-3.5 w-3.5 ${isActive ? 'text-[#D94E28]' : ''}`} />
              <span>{tab.label}</span>
              {tab.count !== undefined && tab.count > 0 && (
                <span className="rounded-sm bg-[#F9EAE3] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[#D94E28]">
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div>
        {activeTab === 'directory' && <ServiceProviderDirectoryPage />}
        {activeTab === 'requests' && <ServiceRequestsPage />}
        {activeTab === 'quotations' && canViewQuotations && <QuotationComparisonPage />}
        {activeTab === 'management' && canViewManagement && <PartnerManagementPage />}
      </div>
    </div>
  );
};
