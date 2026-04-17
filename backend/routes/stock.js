const router = require('express').Router();
const ctrl = require('../controllers/stockController');

router.get('/stock-in', ctrl.getAllStockIn);
router.get('/stock-out', ctrl.getAllStockOut);
router.get('/stock-report', ctrl.stockReport);
router.post('/stock-in', ctrl.stockIn);
router.post('/stock-out', ctrl.stockOut);

module.exports = router;
