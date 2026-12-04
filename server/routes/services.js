import { Router } from 'express';
import { store } from '../lib/store.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const activeOnly = req.query.active === 'true';
    const list = await store.listServices(activeOnly);
    res.json(list);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { name, price } = req.body;
    if (!name || price === undefined) {
      return res.status(400).json({ error: 'Service name and price are required' });
    }
    const created = await store.createService({
      ...req.body,
      price: Number(price),
      gstRate: Number(req.body.gstRate ?? 18),
    });
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const updated = await store.updateService(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: 'Service not found' });
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const removed = await store.deleteService(req.params.id);
    if (!removed) return res.status(404).json({ error: 'Service not found' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

export default router;
