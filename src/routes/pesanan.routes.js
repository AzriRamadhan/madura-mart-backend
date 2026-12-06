const router = require('express').Router();
const { authorize } = require('../middleware/auth');
const validate = require('../middleware/validate');
const controller = require('../controllers/pesanan.controller');
const validators = require('../validators/pesanan.validator');

router.get('/', validate(validators.listSchema), controller.list);
router.get('/:id', validate(validators.idSchema), controller.detail);
router.post(
  '/',
  authorize('pengguna'),
  validate(validators.createSchema),
  controller.create,
);
router.patch(
  '/:id/status',
  authorize('admin'),
  validate(validators.statusSchema),
  controller.updateStatus,
);
router.patch(
  '/:id/cancel',
  authorize('pengguna'),
  validate(validators.idSchema),
  controller.cancel,
);

module.exports = router;
