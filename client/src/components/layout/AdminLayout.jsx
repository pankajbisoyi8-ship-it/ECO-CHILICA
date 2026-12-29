import React, { useState } from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  FileSpreadsheet,
  MapPin,
  Trees,
  Store,
  BookOpen,
  Droplet,
  Users,
  LogOut,
  Menu,
  X,
  ExternalLink,
  Shield,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Badge from '../ui/Badge';

export const AdminLayout = () => {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('You have logged out successfully');
    navigate('/admin/login');
  };

  const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
    { to: '/admin/reports', label: 'Incident Reports', icon: FileSpreadsheet },
    {
      section: 'Eco-Tourism Content',
      items: [
        { to: '/admin/content/locations', label: 'Locations & Spots', icon: MapPin },
        { to: '/admin/content/species', label: 'Species Catalog', icon: Trees },
        { to: '/admin/content/listings', label: 'Stays, Boats & Food', icon: Store },
        { to: '/admin/content/guidelines', label: 'Guidelines', icon: BookOpen },
      ],
    },
    { to: '/admin/water', label: 'Water Quality Logs', icon: Droplet },
  ];

  if (isAdmin) {
    navItems.push({ to: '/admin/users', label: 'Staff & Verifiers', icon: Users });
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 bg-white border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden p-2 rounded-xl text-slate-600 hover:bg-slate-100 min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Toggle sidebar menu"
          >
            {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-lagoon-700 flex items-center justify-center text-white font-bold">
              🐬
            </div>
            <div className="hidden sm:block">
              <span className="font-bold text-slate-900 text-sm tracking-tight block">
                Chilika EcoWatch
              </span>
              <span className="text-[10px] text-slate-500 font-semibold tracking-wider uppercase block">
                Control & Verification Desk
              </span>
            </div>
          </Link>
        </div>

        {/* User profile & actions */}
        <div className="flex items-center gap-3">
          <Link
            to="/"
            target="_blank"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 transition"
          >
            <span>Public Site</span>
            <ExternalLink className="w-3 h-3 text-slate-400" />
          </Link>

          <div className="flex items-center gap-2 pl-3 border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <div className="text-xs font-semibold text-slate-900 leading-tight">
                {user?.name || 'Authorized Staff'}
              </div>
              <div className="text-[10px] text-slate-500">{user?.email}</div>
            </div>
            <Badge tone={isAdmin ? 'amber' : 'blue'} size="sm">
              {isAdmin ? 'Admin' : 'Verifier'}
            </Badge>

            <button
              onClick={handleLogout}
              className="p-2 rounded-xl text-slate-500 hover:text-rose-600 hover:bg-rose-50 transition min-h-[44px] min-w-[44px] flex items-center justify-center"
              title="Logout"
              aria-label="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace with Sidebar */}
      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar Overlay for mobile */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-slate-900/40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Sidebar */}
        <aside
          className={`fixed lg:static top-16 bottom-0 left-0 z-20 w-64 bg-white border-r border-slate-200/80 flex flex-col transform transition-transform duration-200 ease-in-out lg:translate-x-0 ${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="flex-1 py-6 px-4 space-y-6 overflow-y-auto">
            {navItems.map((item, idx) => {
              if (item.section) {
                return (
                  <div key={idx} className="space-y-1">
                    <div className="px-3 text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2">
                      {item.section}
                    </div>
                    {item.items.map((subItem) => {
                      const Icon = subItem.icon;
                      return (
                        <NavLink
                          key={subItem.to}
                          to={subItem.to}
                          onClick={() => setSidebarOpen(false)}
                          className={({ isActive }) =>
                            `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition min-h-[44px] ${
                              isActive
                                ? 'bg-lagoon-50 text-lagoon-800 font-semibold'
                                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                            }`
                          }
                        >
                          <Icon className="w-4 h-4 text-slate-500" />
                          <span>{subItem.label}</span>
                        </NavLink>
                      );
                    })}
                  </div>
                );
              }

              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition min-h-[44px] ${
                      isActive
                        ? 'bg-lagoon-50 text-lagoon-800 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 text-slate-500" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>

          <div className="p-4 border-t border-slate-100 text-xs text-slate-400">
            <div>Chilika CDA Desk · Phase 1</div>
            <div>Mock Data Mode: Active</div>
          </div>
        </aside>

        {/* Dynamic Page Content */}
        <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
