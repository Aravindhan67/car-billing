import { useEffect, useState } from 'react';
import { Search, Printer, CheckCircle2, Trash2 } from 'lucide-react';
import { api } from '../api/client';
import { formatDate, formatINR } from '../utils/format';

export function Invoices({ onViewInvoice, notify }) {
  const [invoices, setInvoices] = useState([]);
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    api
      .listInvoices({ q, status })
      .then(setInvoices)
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [q, status]);

  const markAsPaid = async (inv) => {
    try {
      await api.updateInvoicePayment(inv._id, {
        paidAmount: inv.grandTotal,
        paymentMethod: inv.paymentMethod === 'Credit' ? 'UPI / GPay' : inv.paymentMethod,
      });
      notify(`Invoice ${inv.invoiceNumber} marked as Paid.`);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (inv) => {
    if (!window.confirm(`Delete invoice ${inv.invoiceNumber}?`)) return;
    try {
      await api.deleteInvoice(inv._id);
      notify(`Deleted ${inv.invoiceNumber}`);
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search invoice #, customer, phone, or TN plate..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm focus:bg-white focus:border-teal-600 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {['All', 'Paid', 'Partial', 'Pending'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatus(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                status === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="rounded-2xl bg-white border border-slate-200/90 shadow-2xs overflow-hidden">
        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading invoices...</div>
        ) : invoices.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No matching invoices found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50/80 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="py-3 px-6 text-left">Invoice</th>
                  <th className="py-3 px-4 text-left">Customer</th>
                  <th className="py-3 px-4 text-left">Vehicle</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Balance</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-6 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.map((inv) => (
                  <tr key={inv._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3.5 px-6">
                      <div className="font-mono-plate font-semibold text-slate-900">
                        {inv.invoiceNumber}
                      </div>
                      <div className="text-xs text-slate-500">{formatDate(inv.invoiceDate)}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{inv.customerName}</div>
                      <div className="text-xs text-slate-500">{inv.customerPhone}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-mono-plate text-xs font-semibold bg-slate-100 text-slate-800 px-2 py-1 rounded-md">
                        {inv.vehicleNumber}
                      </span>
                      {inv.vehicleModel && (
                        <div className="text-xs text-slate-500 mt-1">{inv.vehicleModel}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold tabular-nums">
                      {formatINR(inv.grandTotal)}
                    </td>
                    <td className="py-3.5 px-4 text-right tabular-nums text-xs font-semibold text-rose-600">
                      {inv.balanceAmount > 0 ? formatINR(inv.balanceAmount) : '—'}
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
                      <div className="inline-flex items-center gap-1.5">
                        {inv.paymentStatus !== 'Paid' && (
                          <button
                            type="button"
                            onClick={() => markAsPaid(inv)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                            title="Mark as Paid"
                          >
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Settle
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onViewInvoice(inv)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 bg-teal-50 hover:bg-teal-100 px-2.5 py-1.5 rounded-lg transition cursor-pointer"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          Print
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(inv)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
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
