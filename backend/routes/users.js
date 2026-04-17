const router = require('express').Router();
const ctrl = require('../controllers/userController');

router.post('/login', ctrl.login);
router.post('/logout', ctrl.logout);
router.post('/register', ctrl.create);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.remove);

module.exports = router;
