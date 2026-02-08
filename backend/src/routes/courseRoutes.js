const express = require('express');
const router = express.Router();
const courseController = require('../controllers/courseController');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateCourse } = require('../utils/validators');
const { validateId } = require('../middlewares/validateParams');

router.use(verifyToken);

router.get('/', courseController.getAll);
router.get('/:id', validateId, courseController.getById);
router.post('/', checkRole('ADMIN'), validateCourse, courseController.create);
router.put('/:id', checkRole('ADMIN'), validateId, validateCourse, courseController.update);
router.delete('/:id', checkRole('ADMIN'), validateId, courseController.remove);

module.exports = router;
