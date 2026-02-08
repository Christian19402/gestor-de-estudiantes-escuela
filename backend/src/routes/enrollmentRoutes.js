const express = require('express');
const router = express.Router();
const enrollmentController = require('../controllers/enrollmentController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { validateEnrollment } = require('../utils/validators');
const { validateEnrollmentIds } = require('../middlewares/validateParams');

router.use(verifyToken);

router.post('/', validateEnrollment, enrollmentController.enroll);
router.delete('/:studentId/:courseId', validateEnrollmentIds, enrollmentController.unenroll);

module.exports = router;
