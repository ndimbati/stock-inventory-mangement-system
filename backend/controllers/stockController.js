const stockService = require('../services/stockService');

const stockIn = async (req, res, next) => {
    try {
        const added_by = req.body.added_by || 1;
        await stockService.addStockIn({ ...req.body, added_by });
        res.status(201).json({ message: 'Stock added successfully' });
    } catch (err) { next(err); }
};

const stockOut = async (req, res, next) => {
    try {
        const removed_by = req.body.removed_by || 1;
        await stockService.addStockOut({ ...req.body, removed_by });
        res.status(201).json({ message: 'Stock removed successfully' });
    } catch (err) { next(err); }
};

const stockReport = async (req, res, next) => {
    try {
        const report = await stockService.getStockReport();
        res.json({ message: 'Stock report fetched successfully', count: report.length, data: report });
    } catch (err) { next(err); }
};

const getAllStockIn = async (req, res, next) => {
    try {
        const records = await stockService.getAllStockIn();
        res.json({ message: 'Stock-in records fetched successfully', count: records.length, data: records });
    } catch (err) { next(err); }
};

const getAllStockOut = async (req, res, next) => {
    try {
        const records = await stockService.getAllStockOut();
        res.json({ message: 'Stock-out records fetched successfully', count: records.length, data: records });
    } catch (err) { next(err); }
};

module.exports = { stockIn, stockOut, stockReport, getAllStockIn, getAllStockOut };
