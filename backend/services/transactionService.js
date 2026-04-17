const db = require('../db');

const getAllTransactions = async () => {
    const [rows] = await db.query(`
        SELECT t.*, sp.name AS part_name, u.name AS done_by_name
        FROM transactions t
        JOIN spare_parts sp ON sp.id = t.spare_part_id
        JOIN users u ON u.id = t.done_by
        ORDER BY t.created_at DESC
    `);
    return rows;
};

const getTransactionById = async (id) => {
    const [rows] = await db.query(`
        SELECT t.*, sp.name AS part_name, u.name AS done_by_name
        FROM transactions t
        JOIN spare_parts sp ON sp.id = t.spare_part_id
        JOIN users u ON u.id = t.done_by
        WHERE t.id = ?
    `, [id]);
    return rows[0] || null;
};

const getDailyReport = async () => {
    const [rows] = await db.query(`
        SELECT
            sp.id AS spare_part_id,
            sp.name AS part_name,
            COALESCE(SUM(CASE WHEN t.type = 'IN' THEN t.quantity ELSE 0 END), 0) AS total_in_today,
            COALESCE(SUM(CASE WHEN t.type = 'OUT' THEN t.quantity ELSE 0 END), 0) AS total_out_today,
            (COALESCE(SUM(si_all.quantity), 0) - COALESCE(SUM(so_all.quantity), 0)) AS current_stock
        FROM spare_parts sp
        LEFT JOIN transactions t ON t.spare_part_id = sp.id AND DATE(t.created_at) = CURDATE()
        LEFT JOIN stock_in si_all ON si_all.spare_part_id = sp.id
        LEFT JOIN stock_out so_all ON so_all.spare_part_id = sp.id
        GROUP BY sp.id
        ORDER BY sp.name
    `);
    return rows;
};

const updateTransaction = async (id, { type, quantity }) => {
    const [existing] = await db.query('SELECT id FROM transactions WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('Transaction not found');
    await db.query(
        'UPDATE transactions SET type = ?, quantity = ? WHERE id = ?',
        [type, quantity, id]
    );
    return getTransactionById(id);
};

const deleteTransaction = async (id) => {
    const [existing] = await db.query('SELECT id FROM transactions WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('Transaction not found');
    await db.query('DELETE FROM transactions WHERE id = ?', [id]);
};

module.exports = { getAllTransactions, getTransactionById, getDailyReport, updateTransaction, deleteTransaction };
