const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);

const sessionStore = new MySQLStore({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    clearExpired: true,
    checkExpirationInterval: 900000, // clean expired sessions every 15 min
    expiration: Number(process.env.SESSION_MAX_AGE)
});

const sessionMiddleware = session({
    key: 'sims.sid',
    secret: process.env.SESSION_SECRET,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,       // not accessible via JS
        secure: false,        // set true in production with HTTPS
        sameSite: 'lax',
        maxAge: Number(process.env.SESSION_MAX_AGE)
    }
});

module.exports = { sessionMiddleware, sessionStore };
