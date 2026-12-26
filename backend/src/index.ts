import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { pool } from './db/pool';
import authRoutes from './routes/auth.routes';
import resourceRoutes from './routes/resource.routes';
import bookingRoutes from './routes/booking.routes';
import adminRoutes from './routes/admin.routes';
import notificationRoutes from './routes/notification.routes';
import { errorHandler } from './middleware/error';
import { setAppContext } from './middleware/app-context';

const app = express();
const PORT = Number(process.env.PORT) || 5000;

app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}));
app.use(express.json());
app.use(cookieParser());
app.use(setAppContext);

// Health
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', service: 'campus-connect-backend' });
});
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'campus-connect-backend' });
});

const requiredServerConfig = ['DATABASE_URL', 'JWT_SECRET', 'JWT_REFRESH_SECRET'];
app.use('/api', (req, res, next) => {
  if (req.path === '/health') return next();
  const missing = requiredServerConfig.filter((key) => !process.env[key]);
  if (missing.length > 0) {
    return res.status(503).json({
      error: `Booking API is not configured. Set Vercel environment variables: ${missing.join(', ')}.`,
      status: 503,
    });
  }
  next();
});

app.use('/api/auth', authRoutes);
app.use('/api/resources', resourceRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/notifications', notificationRoutes);

app.use(errorHandler);

// Only listen when run directly (not under Vercel/serverless)
if (process.env.VERCEL !== '1' && !process.env.NOW_REGION) {
  app.listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log(`Backend listening on port ${PORT}`);
  });
}

export default app;
