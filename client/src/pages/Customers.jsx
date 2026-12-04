import { useEffect, useState } from 'react';
import { Search, Plus, CarFront, ReceiptText, Trash2, X } from 'lucide-react';
import { api } from '../api/client';

export function Customers({ onBillCustomer, notify }) {
  const [customers, setCustomers] = useState([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    phone: '',
    address: '',
    vehicleNumber: '',
    make: '',
    model: '',
    fuelType: 'Petrol',
  });

  const load = () => {
    setLoading(true);
    api
      .listCustomers(q)
      .then(setCustomers)
      .catch((err) => notify(err.message, 'error'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [q]);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await api.createCustomer({
        name: form.name.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        vehicles: form.vehicleNumber.trim()
          ? [
              {
                vehicleNumber: form.vehicleNumber.trim().toUpperCase(),
                make: form.make.trim(),
                model: form.model.trim(),
                fuelType: form.fuelType,
              },
            ]
          : [],
      });
      notify('Customer & vehicle added!');
      setShowModal(false);
      setForm({
        name: '',
        phone: '',
        address: '',
        vehicleNumber: '',
        make: '',
        model: '',
        fuelType: 'Petrol',
      });
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Remove customer ${c.name}?`)) return;
    try {
      await api.deleteCustomer(c._id);
      notify('Customer removed');
      load();
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  return (
    <div className="space-y-5">
      <div className="rounded-2xl bg-white border border-slate-200/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search by name, phone, or vehicle plate..."
            className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 py-2 text-sm focus:bg-white focus:border-teal-600 focus:outline-none"
          />
        </div>
        <button
          type="button"
          onClick={() => setShowModal(true)}
          className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2.5 transition cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          Add Customer
        </button>
      </div>

      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">Loading customers...</div>
      ) : customers.length === 0 ? (
        <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-sm text-slate-500">
          No customers found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {customers.map((c) => (
            <div
              key={c._id}
              className="rounded-2xl bg-white border border-slate-200/90 p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900">{c.name}</h3>
                    <p className="text-xs font-medium text-slate-500 mt-0.5">{c.phone}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDelete(c)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                {c.address && <p className="text-xs text-slate-500 mt-2">{c.address}</p>}

                <div className="mt-3 space-y-1.5">
                  {(c.vehicles || []).map((v, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl bg-slate-50 border border-slate-200/70 px-3 py-2 text-xs"
                    >
                      <span className="inline-flex items-center gap-1.5 font-mono-plate font-semibold text-slate-800">
                        <CarFront className="h-3.5 w-3.5 text-teal-700" />
                        {v.vehicleNumber}
                      </span>
                      <span className="text-slate-500 truncate ml-2">
                        {[v.make, v.model].filter(Boolean).join(' ') || v.fuelType}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <button
                type="button"
                onClick={() => onBillCustomer(c)}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-teal-50 hover:bg-teal-100 text-teal-800 font-semibold text-xs py-2.5 transition cursor-pointer"
              >
                <ReceiptText className="h-4 w-4" />
                Create Bill for Customer
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Add Customer Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleCreate}
            className="w-full max-w-md rounded-2xl bg-white border border-slate-200 p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-slate-900">Add Customer &amp; Vehicle</h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Customer Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">
                  Phone Number *
                </label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Address</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="City / Area"
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Vehicle Plate
                  </label>
                  <input
                    value={form.vehicleNumber}
                    onChange={(e) => setForm({ ...form, vehicleNumber: e.target.value.toUpperCase() })}
                    placeholder="TN 25 AB 1234"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-plate uppercase focus:border-teal-600 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Make &amp; Model
                  </label>
                  <input
                    value={form.model}
                    onChange={(e) => setForm({ ...form, model: e.target.value })}
                    placeholder="Hyundai i20"
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl text-sm font-semibold bg-teal-700 hover:bg-teal-800 text-white cursor-pointer"
              >
                Save Customer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
