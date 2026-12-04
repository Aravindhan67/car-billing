import { Router } from 'express';
import { store } from '../lib/store.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const [invoices, customers, services] = await Promise.all([
      store.listInvoices(),
      store.listCustomers(),
      store.listServices(true),
    ]);

    const todayStr = new Date().toISOString().slice(0, 10);
    const todayInvoices = invoices.filter(
      (inv) => new Date(inv.invoiceDate).toISOString().slice(0, 10) === todayStr
    );

    const todayRevenue = todayInvoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
    const totalRevenue = invoices.reduce((sum, inv) => sum + (Number(inv.paidAmount) || 0), 0);
    const pendingBalance = invoices.reduce((sum, inv) => sum + (Number(inv.balanceAmount) || 0), 0);
    const pendingCount = invoices.filter((inv) => inv.paymentStatus !== 'Paid').length;

    res.json({
      stats: {
        todayRevenue,
        todayBillsCount: todayInvoices.length,
        totalRevenue,
        totalBillsCount: invoices.length,
        pendingBalance,
        pendingCount,
        totalCustomers: customers.length,
        activeServices: services.length,
      },
      recentInvoices: invoices.slice(0, 6),
    });
  } catch (err) {
    next(err);
  }
});

export default router;
