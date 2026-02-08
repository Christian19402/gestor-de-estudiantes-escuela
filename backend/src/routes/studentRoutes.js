const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const prisma = require('../prisma/client');
const { verifyToken, checkRole } = require('../middlewares/authMiddleware');
const { validateStudent } = require('../utils/validators');
const { validateId } = require('../middlewares/validateParams');

router.use(verifyToken);

router.get('/me', async (req, res, next) => {
  try {
    const student = await prisma.student.findFirst({
      where: {
        email: req.user.email,
      },
      include: {
        enrollments: {
          include: {
            course: true,
          },
        },
      },
    });

    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    res.json(student);
  } catch (error) {
    next(error);
  }
});

router.get('/', checkRole('ADMIN'), studentController.getAll);
router.get('/:id', checkRole('ADMIN'), validateId, studentController.getById);
router.post('/', checkRole('ADMIN'), validateStudent, studentController.create);
router.put('/:id', checkRole('ADMIN'), validateId, validateStudent, studentController.update);
router.delete('/:id', checkRole('ADMIN'), validateId, studentController.remove);

module.exports = router;
