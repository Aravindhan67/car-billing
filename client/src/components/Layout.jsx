import { useState } from 'react';
import {
  LayoutDashboard,
  ReceiptText,
  FileSpreadsheet,
  Users,
  Wrench,
  Settings,
  CarFront,
  Menu,
  X,
  Plus,
  Database,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'new-bill', label: 'New Bill (POS)', icon: ReceiptText },
  { id: 'invoices', label: 'Invoices & Bills', icon: FileSpreadsheet },
  { id: 'customers', label: 'Customers & Cars', icon: Users },
  { id: 'services', label: 'Service Catalog', icon: Wrench },
  { id: 'settings', label: 'Shop Settings', icon: Settings },
];

export function Layout({ activeTab, onNavigate, shopName, dbMode, children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNav = (id) => {
    onNavigate(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex bg-slate-50 text-slate-900">
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          className="no-print fixed inset-0 z-30 bg-slate-900/40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`no-print fixed inset-y-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-teal-700 text-white flex items-center justify-center shadow-sm">
              <CarFront className="h-5 w-5" />
            </div>
            <div className="leading-tight">
              <div className="font-bold text-sm tracking-tight text-slate-900">
                {shopName || 'CAR CARE Studio'}
              </div>
              <div className="text-[11px] font-medium text-teal-700">Billing &amp; Workshop</div>
            </div>
          </div>
          <button
            type="button"
            className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
            onClick={() => setMobileOpen(false)}
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Quick CTA */}
        <div className="p-4">
          <button
            type="button"
            onClick={() => handleNav('new-bill')}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 active:scale-[0.99] text-white font-semibold text-sm py-2.5 px-4 shadow-sm transition cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Create New Bill
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-teal-50 text-teal-800 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`h-4 w-4 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Footer DB status */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600 border border-slate-200/70">
            <Database className="h-3.5 w-3.5 text-teal-700 shrink-0" />
            <span className="truncate">
              {dbMode === 'mongodb' ? 'MongoDB Connected' : 'Local JSON Store'}
            </span>
            <span
              className={`ml-auto h-2 w-2 rounded-full ${
                dbMode === 'mongodb' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}
            />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Mobile Header */}
        <header className="no-print h-16 bg-white border-b border-slate-200 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <h1 className="text-base sm:text-lg font-bold text-slate-900">
              {NAV_ITEMS.find((n) => n.id === activeTab)?.label || 'CAR CARE Studio'}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 bg-slate-100 px-3 py-1.5 rounded-full">
              Multi-Brand Workshop
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
