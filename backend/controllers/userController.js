const userService = require('../services/userService');

const getAll = async (req, res, next) => {
    try {
        const users = await userService.getAllUsers();
        res.json({ message: 'Users fetched successfully', count: users.length, data: users });
    } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
    try {
        const user = await userService.getUserById(req.params.id);
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json({ message: 'User fetched successfully', data: user });
    } catch (err) { next(err); }
};

const create = async (req, res, next) => {
    try {
        await userService.createUser(req.body);
        res.status(201).json({ message: 'User created successfully' });
    } catch (err) { next(err); }
};

const update = async (req, res, next) => {
    try {
        const user = await userService.updateUser(req.params.id, req.body);
        res.json({ message: 'User updated successfully', data: user });
    } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
    try {
        await userService.deleteUser(req.params.id);
        res.json({ message: 'User deleted successfully' });
    } catch (err) { next(err); }
};

const login = async (req, res, next) => {
    try {
        const result = await userService.loginUser(req.body, req);
        res.json({ message: 'Login successful', ...result });
    } catch (err) { next(err); }
};

const logout = async (req, res, next) => {
    try {
        await userService.logoutUser(req);
        res.clearCookie('sims.sid');
        res.json({ message: 'Logged out successfully' });
    } catch (err) { next(err); }
};

module.exports = { getAll, getOne, create, update, remove, login, logout };
