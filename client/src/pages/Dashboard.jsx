import { useEffect, useState } from 'react';
import {
  IndianRupee,
  ReceiptText,
  Clock,
  Users,
  Plus,
  Printer,
  ArrowRight,
} from 'lucide-react';
import { api } from '../api/client';
import { formatDate, formatINR } from '../utils/format';

export function Dashboard({ onNavigate, onViewInvoice }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-28 rounded-2xl bg-white border border-slate-200" />
        ))}
      </div>
    );
  }

  const stats = data?.stats || {};
  const recent = data?.recentInvoices || [];

  const cards = [
    {
      label: "Today's Collection",
      value: formatINR(stats.todayRevenue),
      sub: `${stats.todayBillsCount || 0} bills today`,
      icon: IndianRupee,
      accent: 'bg-teal-50 text-teal-700',
    },
    {
      label: 'Total Revenue',
      value: formatINR(stats.totalRevenue),
      sub: `${stats.totalBillsCount || 0} total invoices`,
      icon: ReceiptText,
      accent: 'bg-sky-50 text-sky-700',
    },
    {
      label: 'Pending Balance',
      value: formatINR(stats.pendingBalance),
      sub: `${stats.pendingCount || 0} unpaid / partial`,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Customers & Cars',
      value: String(stats.totalCustomers || 0),
      sub: `${stats.activeServices || 0} active services`,
      icon: Users,
      accent: 'bg-emerald-50 text-emerald-700',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-teal-700 to-teal-800 text-white p-6 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight">Welcome to CAR CARE Vandavasi</h2>
          <p className="text-sm text-teal-100 mt-1">
            Create GST or service bills in seconds, track vehicle history, and print clean invoices.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('new-bill')}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-white text-teal-800 hover:bg-teal-50 font-semibold text-sm px-5 py-2.5 shadow-sm transition shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          New Bill
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {c.label}
                </p>
                <p className="text-2xl font-extrabold text-slate-900 mt-1.5 tabular-nums">
                  {c.value}
                </p>
                <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
              </div>
              <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${c.accent}`}>
                <Icon className="h-5 w-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Invoices */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">Recent Invoices</h3>
          <button
            type="button"
            onClick={() => onNavigate('invoices')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:text-teal-800 cursor-pointer"
          >
            View all <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>

        {recent.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No bills created yet. Click <strong>New Bill</strong> to create your first invoice.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-6 text-left">Invoice #</th>
                  <th className="py-3 px-4 text-left">Customer</th>
                  <th className="py-3 px-4 text-left">Vehicle</th>
                  <th className="py-3 px-4 text-left">Date</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recent.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-6 font-mono-plate font-semibold text-slate-800">
                      {inv.invoiceNumber}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{inv.customerName}</div>
                      <div className="text-xs text-slate-500">{inv.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono-plate text-xs font-semibold bg-slate-100 text-slate-800 px-2 py-1 rounded-md">
                        {inv.vehicleNumber}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 text-xs">{formatDate(inv.invoiceDate)}</td>
                    <td className="py-3.5 px-4 text-right font-bold tabular-nums">
                      {formatINR(inv.grandTotal)}
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span
                        className={`inline-flex text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                          inv.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : inv.paymentStatus === 'Partial'
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {inv.paymentStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <button
                        type="button"
                        onClick={() => onViewInvoice(inv)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-teal-700 hover:text-teal-900 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 rounded-lg transition cursor-pointer"
                      >
                        <Printer className="h-3.5 w-3.5" />
                        Print
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
