import { Router } from 'express';
import { store } from '../lib/store.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const settings = await store.getSettings();
    res.json(settings);
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req, res, next) => {
  try {
    const updated = await store.updateSettings(req.body);
    res.json(updated);
  } catch (err) {
    next(err);
  }
});

export default router;
