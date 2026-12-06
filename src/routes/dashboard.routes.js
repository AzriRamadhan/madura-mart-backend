const router = require('express').Router();
const { authorize } = require('../middleware/auth');
const c = require('../controllers/dashboard.controller');

router.get('/', authorize('admin'), c.stats);

module.exports = router;
