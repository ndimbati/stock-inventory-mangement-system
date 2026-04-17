const db = require('../db');
const logger = require('../logger');

const getCurrentStock = async (spare_part_id) => {
    const [rows] = await db.query(`
        SELECT
            COALESCE(SUM(si.quantity), 0) AS total_in,
            COALESCE(SUM(so.quantity), 0) AS total_out,
            (COALESCE(SUM(si.quantity), 0) - COALESCE(SUM(so.quantity), 0)) AS current_stock
        FROM spare_parts sp
        LEFT JOIN stock_in si ON si.spare_part_id = sp.id
        LEFT JOIN stock_out so ON so.spare_part_id = sp.id
        WHERE sp.id = ?
        GROUP BY sp.id
    `, [spare_part_id]);
    return rows[0] ? Number(rows[0].current_stock) : 0;
};

const addStockIn = async ({ spare_part_id, quantity, unit_price, added_by }) => {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0');
    if (unit_price <= 0) throw new Error('Unit price must be greater than 0');

    const [part] = await db.query('SELECT id FROM spare_parts WHERE id = ?', [spare_part_id]);
    if (part.length === 0) throw new Error('Spare part not found');

    const total_price = quantity * unit_price;
    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [result] = await conn.query(
            'INSERT INTO stock_in (spare_part_id, quantity, unit_price, total_price, added_by) VALUES (?, ?, ?, ?, ?)',
            [spare_part_id, quantity, unit_price, total_price, added_by]
        );
        await conn.query(
            'INSERT INTO transactions (spare_part_id, type, quantity, done_by) VALUES (?, "IN", ?, ?)',
            [spare_part_id, quantity, added_by]
        );
        await conn.commit();
        logger.info(`Stock IN: part_id=${spare_part_id}, qty=${quantity}, by user=${added_by}`);
        const [rows] = await db.query('SELECT * FROM stock_in WHERE id = ?', [result.insertId]);
        return rows[0];
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

const addStockOut = async ({ spare_part_id, quantity, removed_by }) => {
    if (quantity <= 0) throw new Error('Quantity must be greater than 0');

    const [part] = await db.query('SELECT id FROM spare_parts WHERE id = ?', [spare_part_id]);
    if (part.length === 0) throw new Error('Spare part not found');

    const available = await getCurrentStock(spare_part_id);
    if (quantity > available) {
        throw new Error(`Not enough stock. Available: ${available}, Requested: ${quantity}`);
    }

    const conn = await db.getConnection();
    try {
        await conn.beginTransaction();
        const [result] = await conn.query(
            'INSERT INTO stock_out (spare_part_id, quantity, removed_by) VALUES (?, ?, ?)',
            [spare_part_id, quantity, removed_by]
        );
        await conn.query(
            'INSERT INTO transactions (spare_part_id, type, quantity, done_by) VALUES (?, "OUT", ?, ?)',
            [spare_part_id, quantity, removed_by]
        );
        await conn.commit();
        logger.info(`Stock OUT: part_id=${spare_part_id}, qty=${quantity}, by user=${removed_by}`);
        const [rows] = await db.query('SELECT * FROM stock_out WHERE id = ?', [result.insertId]);
        return rows[0];
    } catch (err) {
        await conn.rollback();
        throw err;
    } finally {
        conn.release();
    }
};

const getStockReport = async () => {
    const [rows] = await db.query(`
        SELECT
            sp.id,
            sp.name,
            sp.unit_price,
            sp.min_stock,
            sp.status,
            COALESCE(SUM(si.quantity), 0) AS total_in,
            COALESCE(SUM(so.quantity), 0) AS total_out,
            (COALESCE(SUM(si.quantity), 0) - COALESCE(SUM(so.quantity), 0)) AS current_stock,
            CASE
                WHEN (COALESCE(SUM(si.quantity), 0) - COALESCE(SUM(so.quantity), 0)) <= sp.min_stock
                THEN 'LOW STOCK' ELSE 'OK'
            END AS stock_alert
        FROM spare_parts sp
        LEFT JOIN stock_in si ON si.spare_part_id = sp.id
        LEFT JOIN stock_out so ON so.spare_part_id = sp.id
        GROUP BY sp.id
        ORDER BY sp.name
    `);
    return rows;
};

const getAllStockIn = async () => {
    const [rows] = await db.query(`
        SELECT si.*, sp.name AS part_name, u.name AS added_by_name
        FROM stock_in si
        JOIN spare_parts sp ON sp.id = si.spare_part_id
        JOIN users u ON u.id = si.added_by
        ORDER BY si.created_at DESC
    `);
    return rows;
};

const getAllStockOut = async () => {
    const [rows] = await db.query(`
        SELECT so.*, sp.name AS part_name, u.name AS removed_by_name
        FROM stock_out so
        JOIN spare_parts sp ON sp.id = so.spare_part_id
        JOIN users u ON u.id = so.removed_by
        ORDER BY so.created_at DESC
    `);
    return rows;
};

module.exports = { addStockIn, addStockOut, getStockReport, getAllStockIn, getAllStockOut };
