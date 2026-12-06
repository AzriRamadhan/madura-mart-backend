const router = require('express').Router();
const { authorize } = require('../middleware/auth');
const { uploadGambar } = require('../middleware/upload');
const c = require('../controllers/upload.controller');

router.post('/', authorize('admin'), uploadGambar, c.upload);

module.exports = router;
