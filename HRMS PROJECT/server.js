/*
 * HRMS - Human Resource Management System
 * Main backend entry point.
 *
 * This file configures Express, connects to MongoDB and starts the API.
 * Individual API endpoints are organised in server/src/routes.js.
 */

import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import routes from './server/src/routes.js';

const app = express();

// Middleware used by the API.
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// A quick endpoint for checking that the backend is available.
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'HRMS API' });
});

// All HRMS application routes are grouped under /api.
app.use('/api', routes);

// Send consistent error messages to the frontend.
app.use((error, _req, res, _next) => {
  console.error('API error:', error);

  if (error.code === 11000) {
    return res.status(409).json({
      message: 'A record with this unique value already exists.'
    });
  }

  const isValidationError = error.name === 'ValidationError';
  return res.status(isValidationError ? 400 : 500).json({
    message: isValidationError
      ? error.message
      : 'Something went wrong on the server.'
  });
});

const PORT = process.env.PORT || 5000;

// Connect to MongoDB first, then start accepting requests.
async function startServer() {
  if (!process.env.MONGO_URI || !process.env.JWT_SECRET) {
    throw new Error(
      'Please add MONGO_URI and JWT_SECRET to the .env file in the project folder.'
    );
  }

  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  app.listen(PORT, () => {
    console.log(`HRMS API is running at http://localhost:${PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Unable to start HRMS:', error.message);
  process.exit(1);
});
