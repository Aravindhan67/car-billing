import { useEffect, useMemo, useState } from 'react';
import {
  Search,
  Plus,
  Minus,
  Trash2,
  CarFront,
  UserCheck,
  ReceiptText,
  Sparkles,
} from 'lucide-react';
import { api } from '../api/client';
import { formatINR } from '../utils/format';

const CATEGORIES = [
  'All',
  'Wash & Detailing',
  'Periodic Service',
  'Mechanical & AC',
  'Wheel & Tyre',
  'Spare Parts',
];

export function NewBill({ settings, prefillCustomer, onClearPrefill, onBillCreated, notify }) {
  const [services, setServices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [category, setCategory] = useState('All');
  const [serviceSearch, setServiceSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);

  // Customer & Vehicle form
  const [customerId, setCustomerId] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [vehicleModel, setVehicleModel] = useState('');
  const [odometerKm, setOdometerKm] = useState('');

  // Bill Items & Payment
  const [items, setItems] = useState([]);
  const [gstEnabled, setGstEnabled] = useState(settings?.defaultGstEnabled ?? true);
  const [discountType, setDiscountType] = useState('flat');
  const [discountValue, setDiscountValue] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('UPI / GPay');
  const [paymentMode, setPaymentMode] = useState('full'); // 'full' | 'partial' | 'pending'
  const [customPaid, setCustomPaid] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.all([
      api.listServices(true),
      api.listCustomers(),
      api.getNextInvoiceNumber(),
    ])
      .then(([svc, cust, nextNum]) => {
        setServices(svc);
        setCustomers(cust);
        setInvoiceNumber(nextNum.invoiceNumber);
      })
      .catch((err) => notify(err.message, 'error'));
  }, []);

  useEffect(() => {
    if (prefillCustomer) {
      selectCustomer(prefillCustomer);
      onClearPrefill?.();
    }
  }, [prefillCustomer]);

  const selectCustomer = (c) => {
    setCustomerId(c._id || '');
    setCustomerName(c.name || '');
    setCustomerPhone(c.phone || '');
    setCustomerAddress(c.address || '');
    const firstCar = c.vehicles?.[0];
    if (firstCar) {
      setVehicleNumber(firstCar.vehicleNumber || '');
      setVehicleModel([firstCar.make, firstCar.model].filter(Boolean).join(' '));
    }
    setCustomerSearch('');
    setShowDropdown(false);
  };

  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return customers.slice(0, 6);
    return customers
      .filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.phone.toLowerCase().includes(q) ||
          (c.vehicles || []).some((v) => v.vehicleNumber.toLowerCase().includes(q))
      )
      .slice(0, 8);
  }, [customers, customerSearch]);

  const filteredServices = useMemo(() => {
    const q = serviceSearch.trim().toLowerCase();
    return services.filter((s) => {
      const catMatch = category === 'All' || s.category === category;
      const textMatch = !q || s.name.toLowerCase().includes(q);
      return catMatch && textMatch;
    });
  }, [services, category, serviceSearch]);

  const addServiceItem = (svc) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.serviceId === svc._id);
      if (idx !== -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          serviceId: svc._id,
          name: svc.name,
          category: svc.category,
          qty: 1,
          unitPrice: svc.price,
          gstRate: svc.gstRate ?? 18,
        },
      ];
    });
  };

  const addCustomItem = () => {
    setItems((prev) => [
      ...prev,
      {
        serviceId: `custom-${Date.now()}`,
        name: '',
        category: 'Other',
        qty: 1,
        unitPrice: 0,
        gstRate: settings?.defaultGstRate ?? 18,
      },
    ]);
  };

  const updateItem = (index, field, value) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = { ...next[index], [field]: value };
      return next;
    });
  };

  const removeItem = (index) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Live Calculations
  const totals = useMemo(() => {
    const subtotal = items.reduce(
      (sum, i) => sum + (Number(i.qty) || 0) * (Number(i.unitPrice) || 0),
      0
    );
    const dVal = Math.max(0, Number(discountValue) || 0);
    const rawDisc =
      discountType === 'percent' ? (subtotal * Math.min(dVal, 100)) / 100 : dVal;
    const discountAmount = Math.min(subtotal, Math.round(rawDisc * 100) / 100);
    const taxable = Math.max(0, subtotal - discountAmount);

    let totalTax = 0;
    if (gstEnabled && subtotal > 0) {
      const ratio = taxable / subtotal;
      totalTax = items.reduce((sum, i) => {
        const line = (Number(i.qty) || 0) * (Number(i.unitPrice) || 0) * ratio;
        return sum + (line * (Number(i.gstRate) || 0)) / 100;
      }, 0);
    }
    totalTax = Math.round(totalTax * 100) / 100;
    const cgst = Math.round((totalTax / 2) * 100) / 100;
    const sgst = Math.round((totalTax - cgst) * 100) / 100;
    const grandTotal = Math.round(taxable + totalTax);

    let paidAmount = grandTotal;
    if (paymentMode === 'pending') paidAmount = 0;
    else if (paymentMode === 'partial') {
      paidAmount = Math.min(grandTotal, Math.max(0, Number(customPaid) || 0));
    }
    const balance = Math.max(0, grandTotal - paidAmount);

    return { subtotal, discountAmount, cgst, sgst, totalTax, grandTotal, paidAmount, balance };
  }, [items, discountType, discountValue, gstEnabled, paymentMode, customPaid]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerName.trim() || !customerPhone.trim() || !vehicleNumber.trim()) {
      notify('Please enter customer name, phone number, and vehicle plate.', 'error');
      return;
    }
    const validItems = items.filter((i) => i.name.trim() && Number(i.qty) > 0);
    if (validItems.length === 0) {
      notify('Add at least one service or part to the bill.', 'error');
      return;
    }

    setSaving(true);
    try {
      const created = await api.createInvoice({
        invoiceNumber,
        customerId,
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        customerAddress: customerAddress.trim(),
        vehicleNumber: vehicleNumber.trim().toUpperCase(),
        vehicleModel: vehicleModel.trim(),
        odometerKm: odometerKm.trim(),
        items: validItems.map((i) => ({
          ...i,
          qty: Number(i.qty),
          unitPrice: Number(i.unitPrice),
          gstRate: Number(i.gstRate),
        })),
        discountType,
        discountValue: Number(discountValue) || 0,
        gstEnabled,
        paymentMethod: paymentMode === 'pending' ? 'Credit' : paymentMethod,
        paidAmount: totals.paidAmount,
        notes: notes.trim(),
      });

      notify(`Invoice ${created.invoiceNumber} saved!`);
      // Reset form for next customer
      setItems([]);
      setCustomerId('');
      setCustomerName('');
      setCustomerPhone('');
      setCustomerAddress('');
      setVehicleNumber('');
      setVehicleModel('');
      setOdometerKm('');
      setDiscountValue(0);
      setPaymentMode('full');
      setCustomPaid('');
      setNotes('');
      const nextNum = await api.getNextInvoiceNumber();
      setInvoiceNumber(nextNum.invoiceNumber);
      onBillCreated(created);
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
      {/* Left Column: Customer + Service Picker */}
      <div className="xl:col-span-7 space-y-6">
        {/* Customer & Vehicle Card */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center">
                <CarFront className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-bold text-slate-900 text-base">Customer &amp; Vehicle</h2>
                <p className="text-xs text-slate-500">
                  Search existing customer or type details for walk-in
                </p>
              </div>
            </div>

            {/* Quick Customer Lookup */}
            <div className="relative w-full sm:w-64">
              <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={customerSearch}
                onFocus={() => setShowDropdown(true)}
                onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
                onChange={(e) => {
                  setCustomerSearch(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder="Find by phone or plate..."
                className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-2 text-xs focus:bg-white focus:border-teal-600 focus:outline-none"
              />
              {showDropdown && filteredCustomers.length > 0 && (
                <div className="absolute z-20 mt-1.5 w-full rounded-xl bg-white border border-slate-200 shadow-lg max-h-56 overflow-y-auto divide-y divide-slate-100">
                  {filteredCustomers.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onMouseDown={() => selectCustomer(c)}
                      className="w-full text-left px-3 py-2.5 hover:bg-teal-50 transition flex items-center justify-between cursor-pointer"
                    >
                      <div>
                        <div className="text-xs font-semibold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-500">{c.phone}</div>
                      </div>
                      {c.vehicles?.[0] && (
                        <span className="font-mono-plate text-[11px] font-semibold bg-slate-100 px-2 py-0.5 rounded">
                          {c.vehicles[0].vehicleNumber}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Customer Name *
              </label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="e.g. Karthikeyan S"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Mobile Number *
              </label>
              <input
                type="tel"
                required
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="e.g. 9842156789"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Vehicle Number *
              </label>
              <input
                type="text"
                required
                value={vehicleNumber}
                onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                placeholder="TN 25 AB 4589"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono-plate uppercase focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Car Make &amp; Model
              </label>
              <input
                type="text"
                value={vehicleModel}
                onChange={(e) => setVehicleModel(e.target.value)}
                placeholder="e.g. Maruti Swift VXI"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Odometer (km)
              </label>
              <input
                type="text"
                value={odometerKm}
                onChange={(e) => setOdometerKm(e.target.value)}
                placeholder="e.g. 42,150"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Address / Area
              </label>
              <input
                type="text"
                value={customerAddress}
                onChange={(e) => setCustomerAddress(e.target.value)}
                placeholder="City / Area"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          {customerId && (
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg">
              <UserCheck className="h-3.5 w-3.5" />
              Linked to existing customer record
            </div>
          )}
        </div>

        {/* Service & Parts Quick-Add Catalog */}
        <div className="rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-bold text-slate-900 text-base">Tap to Add Services &amp; Parts</h2>
              <p className="text-xs text-slate-500">Click any service card to add it to the bill</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative flex-1 sm:w-52">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={serviceSearch}
                  onChange={(e) => setServiceSearch(e.target.value)}
                  placeholder="Search services..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 pl-9 pr-3 py-1.5 text-xs focus:bg-white focus:border-teal-600 focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={addCustomItem}
                className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 hover:bg-teal-100 text-teal-800 text-xs font-semibold px-3 py-2 transition shrink-0 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Custom
              </button>
            </div>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  category === cat
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Service Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-80 overflow-y-auto pr-1">
            {filteredServices.map((svc) => (
              <button
                key={svc._id}
                type="button"
                onClick={() => addServiceItem(svc)}
                className="text-left rounded-xl border border-slate-200 hover:border-teal-500 hover:bg-teal-50/50 p-3 transition group cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800 group-hover:text-teal-900 line-clamp-2">
                    {svc.name}
                  </span>
                  <Plus className="h-4 w-4 text-slate-400 group-hover:text-teal-700 shrink-0" />
                </div>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-500">{svc.category}</span>
                  <span className="font-bold text-teal-700 tabular-nums">{formatINR(svc.price)}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Right Column: Live Bill & Checkout */}
      <div className="xl:col-span-5 rounded-2xl bg-white border border-slate-200/90 p-5 sm:p-6 shadow-2xs space-y-5 xl:sticky xl:top-20">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <ReceiptText className="h-5 w-5 text-teal-700" />
            <div>
              <h2 className="font-bold text-slate-900 text-base">Current Bill</h2>
              <p className="font-mono-plate text-xs text-slate-500">{invoiceNumber || '...'}</p>
            </div>
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={gstEnabled}
              onChange={(e) => setGstEnabled(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600"
            />
            Include GST
          </label>
        </div>

        {/* Selected Items */}
        {items.length === 0 ? (
          <div className="py-10 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50/50">
            <Sparkles className="h-6 w-6 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-medium text-slate-600">No items added yet</p>
            <p className="text-xs text-slate-400 mt-0.5">
              Tap services from the catalog or add a custom item
            </p>
          </div>
        ) : (
          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="rounded-xl border border-slate-200/90 bg-slate-50/50 p-3 space-y-2"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={item.name}
                    onChange={(e) => updateItem(idx, 'name', e.target.value)}
                    placeholder="Service / Part name"
                    className="flex-1 bg-white rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => removeItem(idx)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition cursor-pointer"
                    aria-label="Remove item"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 text-xs">
                  {/* Qty stepper */}
                  <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                    <button
                      type="button"
                      onClick={() => updateItem(idx, 'qty', Math.max(1, Number(item.qty) - 1))}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-l-lg cursor-pointer"
                    >
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="px-2.5 font-semibold tabular-nums">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateItem(idx, 'qty', Number(item.qty) + 1)}
                      className="p-1.5 text-slate-600 hover:bg-slate-100 rounded-r-lg cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>

                  {/* Rate input */}
                  <div className="flex items-center gap-1">
                    <span className="text-slate-400">₹</span>
                    <input
                      type="number"
                      min="0"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(idx, 'unitPrice', e.target.value)}
                      className="w-20 bg-white rounded-lg border border-slate-200 px-2 py-1 text-right font-semibold tabular-nums focus:border-teal-600 focus:outline-none"
                    />
                  </div>

                  {/* Line total */}
                  <div className="font-bold text-slate-900 tabular-nums w-20 text-right">
                    {formatINR((Number(item.qty) || 0) * (Number(item.unitPrice) || 0))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Discount & Summary */}
        <div className="space-y-2.5 border-t border-slate-100 pt-4 text-sm">
          <div className="flex items-center justify-between gap-3">
            <span className="text-slate-600 text-xs font-semibold">Discount</span>
            <div className="flex items-center gap-1.5">
              <select
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs font-semibold focus:outline-none"
              >
                <option value="flat">₹ Flat</option>
                <option value="percent">% Off</option>
              </select>
              <input
                type="number"
                min="0"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                className="w-20 rounded-lg border border-slate-200 px-2.5 py-1 text-right text-xs font-semibold tabular-nums focus:border-teal-600 focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-between text-xs text-slate-600">
            <span>Subtotal</span>
            <span className="tabular-nums font-semibold">{formatINR(totals.subtotal)}</span>
          </div>
          {totals.discountAmount > 0 && (
            <div className="flex justify-between text-xs text-emerald-700">
              <span>Discount</span>
              <span className="tabular-nums font-semibold">
                - {formatINR(totals.discountAmount)}
              </span>
            </div>
          )}
          {gstEnabled && (
            <div className="flex justify-between text-xs text-slate-500">
              <span>GST (CGST + SGST)</span>
              <span className="tabular-nums">{formatINR(totals.totalTax)}</span>
            </div>
          )}
          <div className="flex justify-between text-lg font-extrabold text-slate-900 border-t border-slate-200 pt-3">
            <span>Grand Total</span>
            <span className="tabular-nums text-teal-800">{formatINR(totals.grandTotal)}</span>
          </div>
        </div>

        {/* Payment Options */}
        <div className="space-y-3 border-t border-slate-100 pt-4">
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'full', label: 'Paid Full' },
              { id: 'partial', label: 'Partial' },
              { id: 'pending', label: 'Credit / Due' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setPaymentMode(m.id)}
                className={`py-2 rounded-xl text-xs font-semibold border transition cursor-pointer ${
                  paymentMode === m.id
                    ? 'bg-teal-700 text-white border-teal-700'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {paymentMode === 'partial' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Amount Received (₹)
              </label>
              <input
                type="number"
                min="0"
                max={totals.grandTotal}
                value={customPaid}
                onChange={(e) => setCustomPaid(e.target.value)}
                placeholder="Enter received amount"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold tabular-nums focus:border-teal-600 focus:outline-none"
              />
            </div>
          )}

          {paymentMode !== 'pending' && (
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Payment Mode
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {['UPI / GPay', 'Cash', 'Card', 'Bank Transfer'].map((pm) => (
                  <button
                    key={pm}
                    type="button"
                    onClick={() => setPaymentMethod(pm)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold border transition cursor-pointer ${
                      paymentMethod === pm
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {pm}
                  </button>
                ))}
              </div>
            </div>
          )}

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Job card notes / next service reminder (optional)"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-teal-600 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white font-bold text-sm py-3.5 shadow-sm transition cursor-pointer"
        >
          {saving ? 'Saving Invoice...' : `Save & Print Bill (${formatINR(totals.grandTotal)})`}
        </button>
      </div>
    </form>
  );
}
