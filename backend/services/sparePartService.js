const db = require('../db');
const logger = require('../logger');

const getAllSpareParts = async (name = '') => {
    let query = `
        SELECT sp.*,
            COALESCE(SUM(si.quantity), 0) AS total_in,
            COALESCE(SUM(so.quantity), 0) AS total_out,
            (COALESCE(SUM(si.quantity), 0) - COALESCE(SUM(so.quantity), 0)) AS current_stock
        FROM spare_parts sp
        LEFT JOIN stock_in si ON si.spare_part_id = sp.id
        LEFT JOIN stock_out so ON so.spare_part_id = sp.id
    `;
    const params = [];
    if (name) {
        query += ' WHERE sp.name LIKE ?';
        params.push(`%${name}%`);
    }
    query += ' GROUP BY sp.id ORDER BY sp.created_at DESC';
    const [rows] = await db.query(query, params);
    return rows;
};

const getSparePartById = async (id) => {
    const [rows] = await db.query(`
        SELECT sp.*,
            COALESCE(SUM(si.quantity), 0) AS total_in,
            COALESCE(SUM(so.quantity), 0) AS total_out,
            (COALESCE(SUM(si.quantity), 0) - COALESCE(SUM(so.quantity), 0)) AS current_stock
        FROM spare_parts sp
        LEFT JOIN stock_in si ON si.spare_part_id = sp.id
        LEFT JOIN stock_out so ON so.spare_part_id = sp.id
        WHERE sp.id = ?
        GROUP BY sp.id
    `, [id]);
    return rows[0] || null;
};

const createSparePart = async ({ name, description, unit_price, min_stock }) => {
    const [result] = await db.query(
        'INSERT INTO spare_parts (name, description, unit_price, min_stock) VALUES (?, ?, ?, ?)',
        [name, description, unit_price, min_stock || 0]
    );
    logger.info(`Spare part created: ${name}`);
    return getSparePartById(result.insertId);
};

const updateSparePart = async (id, { name, description, unit_price, min_stock, status }) => {
    const [existing] = await db.query('SELECT id FROM spare_parts WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('Spare part not found');

    await db.query(
        'UPDATE spare_parts SET name = ?, description = ?, unit_price = ?, min_stock = ?, status = ?, updated_at = NOW() WHERE id = ?',
        [name, description, unit_price, min_stock, status, id]
    );
    logger.info(`Spare part updated: id=${id}`);
    return getSparePartById(id);
};

const deleteSparePart = async (id) => {
    const [existing] = await db.query('SELECT id FROM spare_parts WHERE id = ?', [id]);
    if (existing.length === 0) throw new Error('Spare part not found');
    await db.query('DELETE FROM spare_parts WHERE id = ?', [id]);
    logger.info(`Spare part deleted: id=${id}`);
};

module.exports = { getAllSpareParts, getSparePartById, createSparePart, updateSparePart, deleteSparePart };
