import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  Store,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { createMessagingSocket, fetchUnreadMessagesCountApi } from '../../services/messagingApi';
import { ROLE_LABELS } from '../../utils/formatters';
import { StakeholderRole } from '../../types';

interface NavItem {
  label: string;
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
  accentBadge?: boolean;
  matchPaths?: string[];
}

interface AppSidebarProps {
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const ROLE_DASHBOARD_PATH: Record<StakeholderRole, string> = {
  exporter: '/dashboard/exporter',
  freight_forwarder: '/dashboard/forwarder',
  transporter: '/dashboard/transporter',
  customs: '/dashboard/customs',
  shipping_liner: '/dashboard/liner',
  warehouse: '/dashboard/warehouse',
  airline: '/dashboard/airline',
  ground_handler: '/dashboard/ground-handler',
  destination_agent: '/dashboard/destination',
  importer: '/dashboard/destination',
  admin: '/admin/verification',
};

export const AppSidebar: React.FC<AppSidebarProps> = ({
  mobileOpen,
  onCloseMobile,
}) => {
  const {
    user,
    sidebarCollapsed,
    setSidebarCollapsed,
    tasks,
  } = useApp();
  const { pathname } = useLocation();

  const openTasksCount = tasks.filter((t) => t.status !== 'Completed').length;
  const [unreadMessagesCount, setUnreadMessagesCount] = useState(0);

  useEffect(() => {
    let active = true;
    fetchUnreadMessagesCountApi(user.id, user.role)
      .then((count) => {
        if (active) setUnreadMessagesCount(count);
      })
      .catch(() => {
        // ignore if unauthenticated
      });

    const socket = createMessagingSocket();
    if (socket) {
      socket.on('unread_count_updated', (payload: { unread_count: number }) => {
        if (active && typeof payload?.unread_count === 'number') {
          setUnreadMessagesCount(payload.unread_count);
        }
      });
    }
    return () => {
      active = false;
      socket?.disconnect();
    };
  }, [user.id, user.role]);

  const showPreview = import.meta.env.VITE_SHOW_PREVIEW === 'true';
  const isPreviewDashboardRole =
    user.role === 'shipping_liner' || user.role === 'warehouse';
  const dashboardPath =
    !showPreview && isPreviewDashboardRole
      ? '/shipments'
      : ROLE_DASHBOARD_PATH[user.role];

  const primaryNavItems: NavItem[] = [
    {
      label: 'Dashboard',
      to: dashboardPath,
      icon: LayoutDashboard,
      matchPaths: ['/dashboard', '/admin/verification'],
    },
    {
      label: 'My Shipments',
      to: '/shipments',
      icon: Package,
      matchPaths: ['/shipments'],
    },
    {
      label: 'Partners',
      to: '/providers',
      icon: Store,
      matchPaths: ['/providers', '/directory', '/service-requests', '/quotations', '/partners'],
    },
    {
      label: 'Messages',
      to: '/messages',
      icon: MessageSquare,
      badge: unreadMessagesCount,
      accentBadge: unreadMessagesCount > 0,
      matchPaths: ['/messages', '/collaboration'],
    },
    {
      label: 'Documents & Tasks',
      to: '/documents',
      icon: FileText,
      badge: openTasksCount > 0 ? openTasksCount : undefined,
      matchPaths: ['/documents', '/tasks'],
    },
    ...(showPreview
      ? [
          {
            label: 'Analytics (Preview)',
            to: '/analytics',
            icon: BarChart3,
            matchPaths: ['/analytics'],
          },
        ]
      : []),
  ];

  const isItemActive = (item: NavItem) => {
    if (pathname === item.to) return true;
    if (item.matchPaths?.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
      return true;
    }
    return false;
  };

  const sidebarContent = (
    <div className="flex h-full flex-col border-r border-[#DDD8D0] bg-[#FAF8F5] text-[#1A1A1A]">
      {/* Brand Header */}
      <div className="flex h-16 items-center justify-between border-b border-[#DDD8D0] px-4">
        <Link
          to={dashboardPath}
          onClick={onCloseMobile}
          className="flex items-center gap-2.5 overflow-hidden"
        >
          <div className="flex h-7 w-7 shrink-0 items-center justify-center border border-[#1A1A1A] bg-[#1A1A1A] text-xs font-semibold tracking-wider text-[#FAF8F5]">
            LC
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <div className="font-serif text-base font-semibold tracking-tight leading-none">
                LogiConnect
              </div>
              <div className="mt-0.5 text-[10px] uppercase tracking-[0.14em] text-[#77736D]">
                {ROLE_LABELS[user.role]} Desk
              </div>
            </div>
          )}
        </Link>

        <button
          type="button"
          onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
          className="hidden lg:inline-flex h-7 w-7 items-center justify-center rounded-sm text-[#77736D] hover:bg-[#F0EDE7] hover:text-[#1A1A1A] transition-colors"
          aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {sidebarCollapsed ? (
            <PanelLeftOpen className="h-4 w-4" />
          ) : (
            <PanelLeftClose className="h-4 w-4" />
          )}
        </button>

        <button
          type="button"
          onClick={onCloseMobile}
          className="lg:hidden inline-flex h-7 w-7 items-center justify-center text-[#77736D] hover:text-[#1A1A1A]"
          aria-label="Close navigation"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-4" aria-label="Primary Navigation">
        {!sidebarCollapsed && (
          <p className="px-2.5 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#77736D]">
            Workspace
          </p>
        )}
        <ul className="space-y-1">
          {primaryNavItems.map((item) => {
            const Icon = item.icon;
            const active = isItemActive(item);
            return (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  onClick={onCloseMobile}
                  title={sidebarCollapsed ? item.label : undefined}
                  className={`group relative flex items-center justify-between rounded-sm px-2.5 py-2.5 text-[13px] transition-colors ${
                    active
                      ? 'bg-[#F9EAE3] font-medium text-[#1A1A1A]'
                      : 'text-[#4F4B45] hover:bg-[#F0EDE7]/70 hover:text-[#1A1A1A]'
                  }`}
                >
                  {active && (
                    <span
                      className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#D94E28]"
                      aria-hidden="true"
                    />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`h-4 w-4 shrink-0 ${
                        active
                          ? 'text-[#D94E28]'
                          : 'text-[#77736D] group-hover:text-[#1A1A1A]'
                      }`}
                    />
                    {!sidebarCollapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </span>
                  {!sidebarCollapsed &&
                    item.badge !== undefined &&
                    item.badge > 0 && (
                      <span
                        className={`ml-2 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums rounded-sm ${
                          item.accentBadge
                            ? 'bg-[#D94E28] text-white'
                            : 'bg-[#E5E0D8] text-[#1A1A1A]'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Bottom Profile & Settings Link */}
      <div className="border-t border-[#DDD8D0] p-2.5">
        <NavLink
          to="/settings"
          onClick={onCloseMobile}
          title={sidebarCollapsed ? 'Profile & Settings' : undefined}
          className={({ isActive }) =>
            `relative flex items-center gap-2.5 rounded-sm px-2.5 py-2 text-[13px] transition-colors ${
              isActive
                ? 'bg-[#F9EAE3] font-medium text-[#1A1A1A]'
                : 'text-[#4F4B45] hover:bg-[#F0EDE7]/70 hover:text-[#1A1A1A]'
            }`
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span
                  className="absolute left-0 top-1.5 bottom-1.5 w-[3px] bg-[#D94E28]"
                  aria-hidden="true"
                />
              )}
              <Settings
                className={`h-4 w-4 shrink-0 ${
                  isActive ? 'text-[#D94E28]' : 'text-[#77736D]'
                }`}
              />
              {!sidebarCollapsed && <span>Profile &amp; Settings</span>}
            </>
          )}
        </NavLink>
      </div>
    </div>
  );

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          sidebarCollapsed ? 'w-16' : 'w-60'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-[#1A1A1A]/40"
            onClick={onCloseMobile}
          />
          <motion.aside
            initial={{ x: -260 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.2 }}
            className="relative z-10 h-full w-64"
          >
            {sidebarContent}
          </motion.aside>
        </div>
      )}
    </>
  );
};
