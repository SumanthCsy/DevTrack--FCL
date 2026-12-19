// Express middleware, API routes, and shared error handlers.
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import { createResourceRoutes } from './routes/resourceRoutes.js';
import Interview from './models/Interview.js';
import Reminder from './models/Reminder.js';
import Recruiter from './models/Recruiter.js';
import Company from './models/Company.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
// Request parsing and cross-origin session settings.
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

// API route registration.
app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/interviews', createResourceRoutes(Interview));
app.use('/api/reminders', createResourceRoutes(Reminder));
app.use('/api/recruiters', createResourceRoutes(Recruiter));
app.use('/api/companies', createResourceRoutes(Company));

// Shared fallback and error response handlers.
app.use(notFound);
app.use(errorHandler);
export default app;
