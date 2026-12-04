import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../api/client';

export function Settings({ settings, onSaved, notify }) {
  const [form, setForm] = useState(settings || {});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings) setForm(settings);
  }, [settings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await api.updateSettings(form);
      onSaved(updated);
      notify('Shop settings saved!');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl rounded-2xl bg-white border border-slate-200/90 p-6 shadow-2xs space-y-5"
    >
      <div>
        <h2 className="font-bold text-slate-900 text-lg">CAR CARE Vandavasi — Shop Profile</h2>
        <p className="text-xs text-slate-500 mt-0.5">
          These details appear on every printed and PDF invoice.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Shop Name</label>
          <input
            value={form.shopName || ''}
            onChange={(e) => setForm({ ...form, shopName: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Tagline</label>
          <input
            value={form.tagline || ''}
            onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
          <input
            value={form.address || ''}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Phone</label>
          <input
            value={form.phone || ''}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">GSTIN</label>
          <input
            value={form.gstin || ''}
            onChange={(e) => setForm({ ...form, gstin: e.target.value.toUpperCase() })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-plate uppercase focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">UPI / GPay ID</label>
          <input
            value={form.upiId || ''}
            onChange={(e) => setForm({ ...form, upiId: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-plate focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-600 mb-1">Invoice Prefix</label>
          <input
            value={form.invoicePrefix || 'CCV'}
            onChange={(e) => setForm({ ...form, invoicePrefix: e.target.value.toUpperCase() })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-plate uppercase focus:border-teal-600 focus:outline-none"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-600 mb-1">
            Invoice Footer Note
          </label>
          <input
            value={form.footerNote || ''}
            onChange={(e) => setForm({ ...form, footerNote: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
        </div>
      </div>

      <div className="pt-2 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-5 py-2.5 transition cursor-pointer"
        >
          <Save className="h-4 w-4" />
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
