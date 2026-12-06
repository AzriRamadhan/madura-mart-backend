const router = require('express').Router();
const c = require('../controllers/kategori.controller');
const validate = require('../middleware/validate');
const { authorize } = require('../middleware/auth');
const v = require('../validators/kategori.validator');

router.get('/', c.list);
router.get('/:id', validate(v.idSchema), c.detail);
router.post('/', authorize('admin'), validate(v.createSchema), c.create);
router.put('/:id', authorize('admin'), validate(v.updateSchema), c.update);
router.delete('/:id', authorize('admin'), validate(v.idSchema), c.remove);

module.exports = router;
