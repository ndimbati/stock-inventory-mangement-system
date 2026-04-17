require('dotenv').config();
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const cookieParser = require('cookie-parser');
const logger = require('./logger');
const { sessionMiddleware } = require('./middleware/session');

const app = express();
const port = process.env.PORT || 5000;

// DB connection (runs on startup)
require('./db');

// Middleware
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(cookieParser());
app.use(sessionMiddleware);
app.use(bodyParser.json());
app.use(express.json());

// Request logger
app.use((req, res, next) => {
    logger.info(`${req.method} ${req.originalUrl}`);
    next();
});

// Routes
app.use('/api/users', require('./routes/users'));
app.use('/api/spareparts', require('./routes/spareParts'));
app.use('/api', require('./routes/stock'));
app.use('/api/transactions', require('./routes/transactions'));

app.get('/', (req, res) => {
    res.json({ message: 'SIMS API is running 🚀' });
});

// Temporary debug route — remove after fixing
app.post('/api/debug-token', (req, res) => {
    const { token } = req.body;
    if (!token) return res.status(400).json({ message: 'No token provided' });
    const jwt = require('jsonwebtoken');
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        res.json({ valid: true, decoded });
    } catch (err) {
        res.json({ valid: false, error: err.message });
    }
});

// Centralized error handler
app.use((err, req, res, next) => {
    logger.error(err.message);
    res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

app.listen(port, () => {
    console.log('');
    console.log('┌─────────────────────────────────────────────────┐');
    console.log('│         SmartPark SIMS — Server Started 🚀       │');
    console.log('├─────────────────────────────────────────────────┤');
    console.log(`│  API Server   →  http://localhost:${port}            │`);
    console.log(`│  Public Site  →  http://localhost:3000           │`);
    console.log(`│  Admin Panel  →  http://localhost:3000/admin     │`);
    console.log('└─────────────────────────────────────────────────┘');
    console.log('');
});
