import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import authRoutes from './routes/authRoutes.js';
import applicationRoutes from './routes/applicationRoutes.js';
import dashboardRoutes from './routes/dashboardRoutes.js';
import { createResourceRoutes } from './routes/resourceRoutes.js';
import Interview from './models/Interview.js';
import Reminder from './models/Reminder.js';
import Recruiter from './models/Recruiter.js';
import Company from './models/Company.js';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/interviews', createResourceRoutes(Interview));
app.use('/api/reminders', createResourceRoutes(Reminder));
app.use('/api/recruiters', createResourceRoutes(Recruiter));
app.use('/api/companies', createResourceRoutes(Company));

app.use(notFound);
app.use(errorHandler);
export default app;
