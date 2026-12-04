import { Router } from 'express';
import { isMongoConnected } from '../config/db.js';

const router = Router();

router.get('/', (_req, res) => {
  res.json({
    ok: true,
    service: 'CAR CARE Vandavasi Billing API',
    database: isMongoConnected() ? 'mongodb' : 'local-json-fallback',
    timestamp: new Date().toISOString(),
  });
});

export default router;
