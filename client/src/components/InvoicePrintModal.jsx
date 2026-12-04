import { Printer, X, CarFront, CheckCircle2, Clock } from 'lucide-react';
import { amountToWordsINR, formatDateTime, formatINR } from '../utils/format';

export function InvoicePrintModal({ invoice, settings, onClose }) {
  if (!invoice) return null;

  const shop = settings || {};
  const statusColor =
    invoice.paymentStatus === 'Paid'
      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
      : invoice.paymentStatus === 'Partial'
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-rose-50 text-rose-700 border-rose-200';

  return (
    <div className="print-only-container fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs overflow-y-auto p-4 sm:p-6 flex justify-center items-start">
      <div className="print-sheet w-full max-w-3xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden my-4">
        {/* Action bar (hidden on print) */}
        <div className="no-print flex items-center justify-between px-6 py-4 bg-slate-50 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <span className="font-mono-plate text-sm font-semibold text-slate-800">
              {invoice.invoiceNumber}
            </span>
            <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${statusColor}`}>
              {invoice.paymentStatus}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-sm font-semibold px-4 py-2 transition cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              Print Invoice
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-200/70 hover:text-slate-800 transition cursor-pointer"
              aria-label="Close preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Printable Invoice Body */}
        <div className="p-6 sm:p-8 print:p-2 space-y-5 print:space-y-4 text-slate-900">
          {/* Header */}
          <div className="flex flex-col sm:flex-row print:flex-row sm:items-start print:items-start justify-between gap-4 border-b border-slate-200 pb-5 print:pb-4">
            <div className="flex items-start gap-3.5">
              <div className="h-12 w-12 rounded-xl bg-teal-700 text-white flex items-center justify-center shrink-0">
                <CarFront className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold tracking-tight text-slate-900">
                  {shop.shopName || 'CAR CARE Vandavasi'}
                </h2>
                <p className="text-xs font-medium text-teal-700 mt-0.5">
                  {shop.tagline || 'Complete Car Wash, Detailing & Multi-Brand Service Center'}
                </p>
                <p className="text-xs text-slate-600 mt-1.5 max-w-sm leading-relaxed">
                  {shop.address}
                </p>
                <div className="text-xs text-slate-600 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                  <span>Ph: {shop.phone}</span>
                  {shop.gstin && <span>GSTIN: {shop.gstin}</span>}
                </div>
              </div>
            </div>

            <div className="sm:text-right print:text-right">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {invoice.gstEnabled ? 'Tax Invoice' : 'Service Bill'}
              </div>
              <div className="font-mono-plate text-lg font-bold text-slate-900 mt-0.5">
                {invoice.invoiceNumber}
              </div>
              <div className="text-xs text-slate-500 mt-1">{formatDateTime(invoice.invoiceDate)}</div>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border bg-slate-50 border-slate-200">
                {invoice.paymentStatus === 'Paid' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Clock className="h-3.5 w-3.5 text-amber-600" />
                )}
                {invoice.paymentStatus} ({invoice.paymentMethod})
              </div>
            </div>
          </div>

          {/* Customer & Vehicle Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-4 bg-slate-50 rounded-xl p-4 border border-slate-200/80">
            <div>
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Billed To
              </div>
              <div className="font-bold text-sm text-slate-900">{invoice.customerName}</div>
              <div className="text-xs text-slate-600 mt-0.5">Ph: {invoice.customerPhone}</div>
              {invoice.customerAddress && (
                <div className="text-xs text-slate-600 mt-0.5">{invoice.customerAddress}</div>
              )}
            </div>
            <div className="sm:text-right print:text-right">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                Vehicle Details
              </div>
              <div className="font-mono-plate font-bold text-sm text-slate-900">
                {invoice.vehicleNumber}
              </div>
              {invoice.vehicleModel && (
                <div className="text-xs text-slate-600 mt-0.5">{invoice.vehicleModel}</div>
              )}
              {invoice.odometerKm && (
                <div className="text-xs text-slate-500 mt-0.5">Odometer: {invoice.odometerKm} km</div>
              )}
            </div>
          </div>

          {/* Line Items Table */}
          <div className="overflow-x-auto print-overflow-visible">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-slate-200 text-left text-xs font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-2.5 pr-3">#</th>
                  <th className="py-2.5 pr-3">Service / Spare Part</th>
                  <th className="py-2.5 px-3 text-right">Qty</th>
                  <th className="py-2.5 px-3 text-right">Rate</th>
                  {invoice.gstEnabled && <th className="py-2.5 px-3 text-right">GST</th>}
                  <th className="py-2.5 pl-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoice.items.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 pr-3 text-slate-500 tabular-nums">{idx + 1}</td>
                    <td className="py-3 pr-3">
                      <div className="font-semibold text-slate-900">{item.name}</div>
                      {item.category && (
                        <div className="text-[11px] text-slate-500">{item.category}</div>
                      )}
                    </td>
                    <td className="py-3 px-3 text-right tabular-nums">{item.qty}</td>
                    <td className="py-3 px-3 text-right tabular-nums">{formatINR(item.unitPrice)}</td>
                    {invoice.gstEnabled && (
                      <td className="py-3 px-3 text-right tabular-nums text-slate-500">
                        {item.gstRate}%
                      </td>
                    )}
                    <td className="py-3 pl-3 text-right font-semibold tabular-nums">
                      {formatINR(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Amount in Words */}
          <div className="grid grid-cols-1 sm:grid-cols-2 print:grid-cols-2 gap-6 pt-4 border-t border-slate-200">
            <div className="space-y-2 text-xs text-slate-600">
              <div>
                <span className="font-semibold text-slate-700">Amount in words:</span>
                <p className="mt-0.5 font-medium text-slate-800">
                  {amountToWordsINR(invoice.grandTotal)}
                </p>
              </div>
              {shop.upiId && (
                <div className="pt-1">
                  <span className="font-semibold text-slate-700">UPI / GPay ID:</span>{' '}
                  <span className="font-mono-plate text-slate-800">{shop.upiId}</span>
                </div>
              )}
              {invoice.notes && (
                <div className="pt-1">
                  <span className="font-semibold text-slate-700">Job Notes:</span> {invoice.notes}
                </div>
              )}
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="tabular-nums font-medium">{formatINR(invoice.subtotal)}</span>
              </div>
              {invoice.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>
                    Discount{' '}
                    {invoice.discountType === 'percent' ? `(${invoice.discountValue}%)` : ''}
                  </span>
                  <span className="tabular-nums font-medium">
                    - {formatINR(invoice.discountAmount)}
                  </span>
                </div>
              )}
              {invoice.gstEnabled && (
                <>
                  <div className="flex justify-between text-slate-600 text-xs">
                    <span>CGST</span>
                    <span className="tabular-nums">{formatINR(invoice.cgstAmount)}</span>
                  </div>
                  <div className="flex justify-between text-slate-600 text-xs">
                    <span>SGST</span>
                    <span className="tabular-nums">{formatINR(invoice.sgstAmount)}</span>
                  </div>
                </>
              )}
              <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
                <span>Grand Total</span>
                <span className="tabular-nums">{formatINR(invoice.grandTotal)}</span>
              </div>
              <div className="flex justify-between text-xs text-slate-600 pt-1">
                <span>Paid ({invoice.paymentMethod})</span>
                <span className="tabular-nums font-semibold text-emerald-700">
                  {formatINR(invoice.paidAmount)}
                </span>
              </div>
              {invoice.balanceAmount > 0 && (
                <div className="flex justify-between text-xs font-bold text-rose-600">
                  <span>Balance Due</span>
                  <span className="tabular-nums">{formatINR(invoice.balanceAmount)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="pt-5 print:pt-4 border-t border-dashed border-slate-200 flex flex-col sm:flex-row print:flex-row justify-between items-start sm:items-end print:items-end gap-4 text-xs text-slate-500">
            <p>{shop.footerNote || 'Thank you for choosing CAR CARE Vandavasi! Drive safe.'}</p>
            <div className="sm:text-right print:text-right">
              <div className="h-8" />
              <div className="border-t border-slate-300 pt-1 font-semibold text-slate-700">
                Authorized Signatory — {shop.shopName || 'CAR CARE Vandavasi'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
