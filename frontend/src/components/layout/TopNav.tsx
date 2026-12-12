import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Check,
  ChevronDown,
  FolderKanban,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  Shield,
  User,
  X,
} from 'lucide-react';
import { EvidaraLogo } from '@/components/common/EvidaraLogo';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/AuthContext';
import { cn } from '@/lib/utils';
import type { ConnectionState } from '@/types/system';

export interface TopNavProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  backendState: ConnectionState;
  nlpState: ConnectionState;
}

interface NavLinkItem {
  to: string;
  label: string;
  matchPrefixes: string[];
}

const CENTER_NAV_ITEMS: NavLinkItem[] = [
  { to: '/dashboard', label: 'Dashboard', matchPrefixes: ['/dashboard'] },
  {
    to: '/research',
    label: 'My Research',
    matchPrefixes: ['/research', '/workspaces', '/projects'],
  },
  {
    to: '/discover',
    label: 'Discover Papers',
    matchPrefixes: ['/discover', '/library'],
  },
  {
    to: '/evidence',
    label: 'Evidence Analysis',
    matchPrefixes: ['/evidence', '/claims'],
  },
  {
    to: '/comparisons',
    label: 'Comparisons',
    matchPrefixes: ['/comparisons'],
  },
];

function getInitials(fullName?: string): string {
  if (!fullName) return 'EV';
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function StatusDot({ state }: { state: ConnectionState }) {
  return (
    <span
      className={cn(
        'h-2 w-2 rounded-full',
        state === 'connected'
          ? 'bg-[#347F76]'
          : state === 'error'
            ? 'bg-red-600'
            : 'bg-slate-400',
      )}
      aria-hidden="true"
    />
  );
}

export function TopNav({
  searchQuery,
  onSearchChange,
  backendState,
  nlpState,
}: TopNavProps) {
  const { user, workspaces, activeWorkspace, selectWorkspace, logout } =
    useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [workspaceMenuOpen, setWorkspaceMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const rightControlsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMobileMenuOpen(false);
    setWorkspaceMenuOpen(false);
    setNotificationsOpen(false);
    setProfileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        rightControlsRef.current &&
        !rightControlsRef.current.contains(event.target as Node)
      ) {
        setWorkspaceMenuOpen(false);
        setNotificationsOpen(false);
        setProfileMenuOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const isNavItemActive = (item: NavLinkItem): boolean =>
    item.matchPrefixes.some(
      (prefix) =>
        location.pathname === prefix ||
        location.pathname.startsWith(`${prefix}/`),
    );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const hasOfflineService = backendState === 'error' || nlpState === 'error';

  return (
    <header className="w-full shrink-0 border-b border-[#E6EBE8] bg-white">
      <div className="mx-auto flex min-h-[72px] w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        {/* Left: Brand */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="rounded-md border border-[#E6EBE8] p-2 text-[#202C35] transition-colors hover:bg-[#F7F9F8] lg:hidden"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" />
            ) : (
              <Menu className="h-4 w-4" />
            )}
          </button>
          <EvidaraLogo to="/dashboard" />
        </div>

        {/* Center: Primary Horizontal Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {CENTER_NAV_ITEMS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={cn(
                  'relative flex h-[72px] items-center px-3.5 text-[13.5px] font-medium transition-colors whitespace-nowrap',
                  active
                    ? 'text-[#202C35]'
                    : 'text-[#718096] hover:text-[#202C35]',
                )}
              >
                <span>{item.label}</span>
                {active ? (
                  <span
                    className="absolute inset-x-3 bottom-0 h-[2px] rounded-full bg-[#347F76]"
                    aria-hidden="true"
                  />
                ) : null}
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Search, Workspace Selector, Status/Notifications, Profile */}
        <div
          ref={rightControlsRef}
          className="flex items-center gap-2 sm:gap-2.5 shrink-0"
        >
          <div className="relative hidden md:block w-48 xl:w-60">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#718096]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search papers, workspaces..."
              aria-label="Global research search"
              className="h-8 bg-[#F7F9F8] pl-8 text-xs border-[#E6EBE8]"
            />
          </div>

          {/* Workspace Selector */}
          <div className="relative hidden sm:block">
            <button
              type="button"
              onClick={() => {
                setWorkspaceMenuOpen((prev) => !prev);
                setNotificationsOpen(false);
                setProfileMenuOpen(false);
              }}
              aria-label="Select active workspace"
              aria-expanded={workspaceMenuOpen}
              className="inline-flex h-8 max-w-[180px] items-center gap-1.5 rounded-md border border-[#E6EBE8] bg-[#F7F9F8] px-2.5 text-xs font-medium text-[#202C35] transition-colors hover:bg-[#EFF4F2]"
            >
              <FolderKanban className="h-3.5 w-3.5 shrink-0 text-[#347F76]" aria-hidden="true" />
              <span className="truncate">
                {activeWorkspace ? activeWorkspace.name : 'No Workspace'}
              </span>
              <ChevronDown className="h-3 w-3 shrink-0 text-[#718096]" aria-hidden="true" />
            </button>

            {workspaceMenuOpen ? (
              <div className="absolute right-0 z-50 mt-2 w-72 rounded-lg border border-[#E6EBE8] bg-white p-1.5 shadow-lg">
                <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
                  Active Workspace
                </div>
                {workspaces.length === 0 ? (
                  <p className="px-2.5 py-2 text-xs text-[#718096]">
                    No workspaces yet. Create one to isolate research resources.
                  </p>
                ) : (
                  <div className="max-h-56 space-y-0.5 overflow-y-auto">
                    {workspaces.map((ws) => {
                      const selected = ws.id === activeWorkspace?.id;
                      return (
                        <button
                          key={ws.id}
                          type="button"
                          onClick={() => {
                            selectWorkspace(ws.id);
                            setWorkspaceMenuOpen(false);
                          }}
                          className={cn(
                            'flex w-full items-center justify-between rounded-md px-2.5 py-2 text-left text-xs transition-colors',
                            selected
                              ? 'bg-[#E8F2EF] text-[#202C35] font-medium'
                              : 'text-[#202C35] hover:bg-[#F7F9F8]',
                          )}
                        >
                          <div className="min-w-0 pr-2">
                            <p className="truncate">{ws.name}</p>
                            <p className="text-[11px] text-[#718096]">
                              {ws.role} · {ws.memberCount}{' '}
                              {ws.memberCount === 1 ? 'member' : 'members'}
                            </p>
                          </div>
                          {selected ? (
                            <Check className="h-3.5 w-3.5 shrink-0 text-[#347F76]" />
                          ) : null}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="mt-1.5 border-t border-[#E6EBE8] pt-1.5 space-y-0.5">
                  <Link
                    to="/workspaces/create"
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#347F76] hover:bg-[#E8F2EF]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    New Workspace
                  </Link>
                  <Link
                    to="/workspaces"
                    className="flex items-center gap-2 rounded-md px-2.5 py-1.5 text-xs text-[#718096] hover:bg-[#F7F9F8] hover:text-[#202C35]"
                  >
                    <FolderKanban className="h-3.5 w-3.5" />
                    Manage Workspaces &amp; Team
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          {/* Service Notifications / Status Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen((prev) => !prev);
                setWorkspaceMenuOpen(false);
                setProfileMenuOpen(false);
              }}
              aria-label="Service status and notifications"
              aria-expanded={notificationsOpen}
              className="relative flex h-8 w-8 items-center justify-center rounded-md border border-[#E6EBE8] bg-white text-[#718096] transition-colors hover:bg-[#F7F9F8] hover:text-[#202C35]"
            >
              <Bell className="h-4 w-4" />
              <span
                className={cn(
                  'absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full',
                  hasOfflineService ? 'bg-red-600' : 'bg-[#347F76]',
                )}
                aria-hidden="true"
              />
            </button>

            {notificationsOpen ? (
              <div className="absolute right-0 z-50 mt-2 w-72 rounded-lg border border-[#E6EBE8] bg-white p-3 shadow-lg space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#202C35]">
                    System Telemetry
                  </span>
                  <Link
                    to="/settings"
                    className="text-[11px] font-medium text-[#347F76] hover:underline"
                  >
                    Diagnostics
                  </Link>
                </div>
                <div className="space-y-2 text-xs">
                  <div className="flex items-center justify-between rounded-md bg-[#F7F9F8] px-2.5 py-2">
                    <span className="text-[#202C35]">Java Business API</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#202C35]">
                      <StatusDot state={backendState} />
                      {backendState === 'connected'
                        ? 'Online'
                        : backendState === 'error'
                          ? 'Offline'
                          : 'Checking'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between rounded-md bg-[#F7F9F8] px-2.5 py-2">
                    <span className="text-[#202C35]">Python NLP Service</span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#202C35]">
                      <StatusDot state={nlpState} />
                      {nlpState === 'connected'
                        ? 'Online'
                        : nlpState === 'error'
                          ? 'Offline'
                          : 'Checking'}
                    </span>
                  </div>
                  {user && !user.emailVerified ? (
                    <div className="rounded-md border border-[#E6EBE8] bg-[#E8F2EF]/60 px-2.5 py-2 text-[11px] text-[#202C35]">
                      Email verification pending for{' '}
                      <span className="font-medium">{user.email}</span>.{' '}
                      <Link
                        to="/settings/profile"
                        className="font-medium text-[#347F76] underline"
                      >
                        Manage
                      </Link>
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileMenuOpen((prev) => !prev);
                setWorkspaceMenuOpen(false);
                setNotificationsOpen(false);
              }}
              aria-label="User profile menu"
              aria-expanded={profileMenuOpen}
              className="flex h-8 items-center gap-2 rounded-md border border-[#E6EBE8] bg-white px-2 transition-colors hover:bg-[#F7F9F8]"
            >
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#E8F2EF] text-[10px] font-semibold text-[#245B55]">
                {getInitials(user?.fullName)}
              </span>
              <span className="hidden xl:inline max-w-[130px] truncate text-xs font-medium text-[#202C35]">
                {user?.fullName ?? 'Researcher'}
              </span>
              <ChevronDown className="h-3 w-3 text-[#718096]" aria-hidden="true" />
            </button>

            {profileMenuOpen ? (
              <div className="absolute right-0 z-50 mt-2 w-64 rounded-lg border border-[#E6EBE8] bg-white p-1.5 shadow-lg">
                <div className="border-b border-[#E6EBE8] px-3 py-2.5">
                  <p className="truncate text-xs font-semibold text-[#202C35]">
                    {user?.fullName ?? 'Researcher'}
                  </p>
                  <p className="truncate text-[11px] text-[#718096]">
                    {user?.email ?? ''}
                  </p>
                  <div className="mt-1.5">
                    <Badge variant={user?.emailVerified ? 'teal' : 'neutral'}>
                      {user?.emailVerified ? 'Verified Email' : 'Unverified Email'}
                    </Badge>
                  </div>
                </div>
                <div className="py-1 space-y-0.5">
                  <Link
                    to="/settings/profile"
                    className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-[#202C35] hover:bg-[#F7F9F8]"
                  >
                    <User className="h-3.5 w-3.5 text-[#718096]" />
                    Profile Settings
                  </Link>
                  <Link
                    to="/settings/security"
                    className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-[#202C35] hover:bg-[#F7F9F8]"
                  >
                    <Shield className="h-3.5 w-3.5 text-[#718096]" />
                    Security &amp; Password
                  </Link>
                  <Link
                    to="/workspaces"
                    className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-[#202C35] hover:bg-[#F7F9F8]"
                  >
                    <FolderKanban className="h-3.5 w-3.5 text-[#718096]" />
                    Workspaces &amp; Invitations
                  </Link>
                  <Link
                    to="/settings"
                    className="flex items-center gap-2 rounded-md px-3 py-1.5 text-xs text-[#202C35] hover:bg-[#F7F9F8]"
                  >
                    <Settings className="h-3.5 w-3.5 text-[#718096]" />
                    System Diagnostics
                  </Link>
                </div>
                <div className="border-t border-[#E6EBE8] pt-1">
                  <button
                    type="button"
                    onClick={() => void handleLogout()}
                    className="flex w-full items-center gap-2 rounded-md px-3 py-1.5 text-left text-xs font-medium text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Drawer Panel */}
      {mobileMenuOpen ? (
        <div className="border-t border-[#E6EBE8] bg-white px-4 py-4 lg:hidden space-y-4">
          <div className="relative md:hidden">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#718096]"
              aria-hidden="true"
            />
            <Input
              type="search"
              value={searchQuery}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search papers, workspaces..."
              aria-label="Mobile research search"
              className="bg-[#F7F9F8] pl-9 text-sm"
            />
          </div>

          <nav aria-label="Mobile navigation" className="space-y-1">
            {CENTER_NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={cn(
                    'block rounded-md px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-[#E8F2EF] text-[#245B55]'
                      : 'text-[#202C35] hover:bg-[#F7F9F8]',
                  )}
                >
                  {item.label}
                </NavLink>
              );
            })}
          </nav>

          <div className="border-t border-[#E6EBE8] pt-3 space-y-2 sm:hidden">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#718096]">
              Active Workspace
            </p>
            <select
              aria-label="Mobile workspace selector"
              value={activeWorkspace?.id ?? ''}
              onChange={(e) => selectWorkspace(e.target.value)}
              className="h-9 w-full rounded-md border border-[#D7E0DC] bg-[#F7F9F8] px-3 text-sm text-[#202C35]"
            >
              {workspaces.length === 0 ? (
                <option value="">No workspace created</option>
              ) : (
                workspaces.map((ws) => (
                  <option key={ws.id} value={ws.id}>
                    {ws.name} ({ws.role})
                  </option>
                ))
              )}
            </select>
            <Link
              to="/workspaces/create"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#347F76]"
            >
              <Plus className="h-3.5 w-3.5" />
              Create New Workspace
            </Link>
          </div>
        </div>
      ) : null}
    </header>
  );
}
