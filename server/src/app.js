const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const authRoutes = require('./routes/authRoutes');
const applicationRoutes = require('./routes/applicationRoutes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

// The app is built here without starting a server or connecting to MongoDB,
// so tests can import it and send requests to it directly.
const app = express();

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((url) => url.trim());

app.use(cors({ origin: allowedOrigins }));
app.use(express.json({ limit: '20kb' }));
if (process.env.NODE_ENV !== 'test') app.use(morgan('dev'));

app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'InternTrack API is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/applications', applicationRoutes);

// Must be last: unknown routes, then the error handler.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
