import { Router } from 'express';
import { store } from '../lib/store.js';

const router = Router();

function computeTotals(body) {
  const items = (body.items || []).map((item) => {
    const qty = Math.max(1, Number(item.qty) || 1);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const gstRate = Math.max(0, Number(item.gstRate ?? 18));
    return {
      ...item,
      qty,
      unitPrice,
      gstRate,
      lineTotal: Math.round(qty * unitPrice * 100) / 100,
    };
  });

  const subtotal = items.reduce((s, i) => s + i.lineTotal, 0);
  const discountType = body.discountType === 'percent' ? 'percent' : 'flat';
  const discountValue = Math.max(0, Number(body.discountValue) || 0);
  const rawDiscount =
    discountType === 'percent' ? (subtotal * Math.min(discountValue, 100)) / 100 : discountValue;
  const discountAmount = Math.min(subtotal, Math.round(rawDiscount * 100) / 100);
  const taxableBase = Math.max(0, subtotal - discountAmount);

  const gstEnabled = body.gstEnabled !== false;
  let totalTax = 0;
  if (gstEnabled && subtotal > 0) {
    const discountRatio = taxableBase / subtotal;
    totalTax = items.reduce((sum, item) => {
      const discountedLine = item.lineTotal * discountRatio;
      return sum + (discountedLine * item.gstRate) / 100;
    }, 0);
  }
  totalTax = Math.round(totalTax * 100) / 100;
  const cgstAmount = Math.round((totalTax / 2) * 100) / 100;
  const sgstAmount = Math.round((totalTax - cgstAmount) * 100) / 100;
  const grandTotal = Math.round(taxableBase + totalTax);

  let paidAmount =
    body.paidAmount !== undefined && body.paidAmount !== ''
      ? Math.max(0, Number(body.paidAmount))
      : grandTotal;
  if (body.paymentStatus === 'Pending' && body.paidAmount === undefined) {
    paidAmount = 0;
  }
  paidAmount = Math.min(paidAmount, grandTotal);
  const balanceAmount = Math.max(0, grandTotal - paidAmount);

  let paymentStatus = 'Paid';
  if (balanceAmount >= grandTotal && grandTotal > 0) paymentStatus = 'Pending';
  else if (balanceAmount > 0) paymentStatus = 'Partial';

  return {
    items,
    subtotal,
    discountType,
    discountValue,
    discountAmount,
    gstEnabled,
    cgstAmount,
    sgstAmount,
    totalTax,
    grandTotal,
    paidAmount,
    balanceAmount,
    paymentStatus,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const list = await store.listInvoices({
      q: req.query.q || '',
      status: req.query.status || '',
    });
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.get('/next-number', async (_req, res, next) => {
  try {
    const settings = await store.getSettings();
    const nextNumber = await store.getNextInvoiceNumber(settings.invoicePrefix || 'CCV');
    res.json({ invoiceNumber: nextNumber });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const invoice = await store.getInvoice(req.params.id);
    if (!invoice) return res.status(404).json({ error: 'Invoice not found' });
    res.json(invoice);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { customerName, customerPhone, vehicleNumber, items } = req.body;
    if (!customerName || !customerPhone || !vehicleNumber) {
      return res.status(400).json({ error: 'Customer name, phone, and vehicle number are required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'At least one service or part item is required' });
    }

    const settings = await store.getSettings();
    const invoiceNumber =
      req.body.invoiceNumber || (await store.getNextInvoiceNumber(settings.invoicePrefix || 'CCV'));

    const customer = await store.upsertCustomerFromBilling({
      customerId: req.body.customerId,
      name: customerName,
      phone: customerPhone,
      address: req.body.customerAddress,
      vehicleNumber,
      vehicleModel: req.body.vehicleModel,
    });

    const totals = computeTotals(req.body);
    const created = await store.createInvoice({
      ...req.body,
      ...totals,
      invoiceNumber,
      customerId: customer?._id ? String(customer._id) : req.body.customerId || '',
      vehicleNumber: vehicleNumber.trim().toUpperCase(),
    });

    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/payment', async (req, res, next) => {
  try {
    const existing = await store.getInvoice(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Invoice not found' });

    const paidAmount = Math.min(
      existing.grandTotal,
      Math.max(0, Number(req.body.paidAmount ?? existing.grandTotal))
    );
    const balanceAmount = Math.max(0, existing.grandTotal - paidAmount);
    let paymentStatus = 'Paid';
    if (balanceAmount >= existing.grandTotal && existing.grandTotal > 0) paymentStatus = 'Pending';
    else if (balanceAmount > 0) paymentStatus = 'Partial';

    const updated = await store.updateInvoice(req.params.id, {
      paidAmount,
      balanceAmount,
      paymentStatus,
      paymentMethod: req.body.paymentMethod || existing.paymentMethod,
    });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteInvoice(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
