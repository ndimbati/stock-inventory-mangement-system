const db = require('../db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const logger = require('../logger');

const getAllUsers = async () => {
    const [rows] = await db.query('SELECT id, name, email, role, status, created_at, updated_at FROM users');
    return rows;
};

const getUserById = async (id) => {
    const [rows] = await db.query(
        'SELECT id, name, email, role, status, created_at, updated_at FROM users WHERE id = ?', [id]
    );
    return rows[0] || null;
};

const createUser = async ({ name, email, password, role }) => {
    const [existing] = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (existing.length > 0) throw new Error('Email already exists');

    const hashed = await bcrypt.hash(password, 10);
    const [result] = await db.query(
        'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)',
        [name, email, hashed, role || 'staff']
    );
    logger.info(`User created: ${email}`);
    return { id: result.insertId, name, email, role: role || 'staff' };
};

const updateUser = async (id, { name, email, role, status }) => {
    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('User not found');

    await db.query(
        'UPDATE users SET name = ?, email = ?, role = ?, status = ?, updated_at = NOW() WHERE id = ?',
        [name, email, role, status, id]
    );
    logger.info(`User updated: id=${id}`);
    return getUserById(id);
};

const deleteUser = async (id) => {
    const [existing] = await db.query('SELECT id FROM users WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('User not found');
    await db.query('DELETE FROM users WHERE id = ?', [id]);
    logger.info(`User deleted: id=${id}`);
};

const loginUser = async ({ email, password }, req) => {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    if (rows.length === 0) throw new Error('Invalid email or password');

    const user = rows[0];
    if (user.status === 'inactive') throw new Error('Account is inactive');

    const match = await bcrypt.compare(password, user.password);
    if (!match) throw new Error('Invalid email or password');

    const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email, role: user.role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    // save user in session
    req.session.user = { id: user.id, name: user.name, email: user.email, role: user.role };

    logger.info(`User logged in: ${email}`);
    return { token, user: { id: user.id, name: user.name, email: user.email, role: user.role } };
};

const logoutUser = (req) => {
    return new Promise((resolve, reject) => {
        req.session.destroy(err => {
            if (err) return reject(new Error('Logout failed'));
            resolve();
        });
    });
};

module.exports = { getAllUsers, getUserById, createUser, updateUser, deleteUser, loginUser, logoutUser };
