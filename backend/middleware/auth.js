const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    try {
        // check session first
        if (req.session && req.session.user) {
            req.user = req.session.user;
            return next();
        }

        // fallback to JWT token
        const authHeader = req.headers['authorization'];
        if (!authHeader) return res.status(401).json({ message: 'Unauthorized: No session or token provided' });

        const parts = authHeader.trim().split(/\s+/);
        if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer') {
            return res.status(401).json({ message: 'Unauthorized: Token format must be Bearer <token>' });
        }

        const token = parts[1].trim();
        const secret = process.env.JWT_SECRET;
        if (!secret) return res.status(500).json({ message: 'Server error: JWT secret not configured' });

        const decoded = jwt.verify(token, secret);
        req.user = decoded;
        next();
    } catch (err) {
        console.error('Auth Error:', err.message);
        return res.status(403).json({ message: `Forbidden: ${err.message}` });
    }
};

module.exports = authMiddleware;
