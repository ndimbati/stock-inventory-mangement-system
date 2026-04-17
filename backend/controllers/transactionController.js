const transactionService = require('../services/transactionService');

const getAll = async (req, res, next) => {
    try {
        const transactions = await transactionService.getAllTransactions();
        res.json({ message: 'Transactions fetched successfully', count: transactions.length, data: transactions });
    } catch (err) { next(err); }
};

const getOne = async (req, res, next) => {
    try {
        const transaction = await transactionService.getTransactionById(req.params.id);
        if (!transaction) return res.status(404).json({ message: 'Transaction not found' });
        res.json({ message: 'Transaction fetched successfully', data: transaction });
    } catch (err) { next(err); }
};

const dailyReport = async (req, res, next) => {
    try {
        const report = await transactionService.getDailyReport();
        res.json({ message: 'Daily report fetched successfully', count: report.length, data: report });
    } catch (err) { next(err); }
};

const update = async (req, res, next) => {
    try {
        const transaction = await transactionService.updateTransaction(req.params.id, req.body);
        res.json({ message: 'Transaction updated successfully', data: transaction });
    } catch (err) { next(err); }
};

const remove = async (req, res, next) => {
    try {
        await transactionService.deleteTransaction(req.params.id);
        res.json({ message: 'Transaction deleted successfully' });
    } catch (err) { next(err); }
};

module.exports = { getAll, getOne, dailyReport, update, remove };
