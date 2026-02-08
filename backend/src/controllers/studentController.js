const studentService = require('../services/studentService');
const bcrypt = require('bcrypt');
const prisma = require('../prisma/client');

const getAll = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const result = await studentService.getAllStudents(page, limit);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

const getById = async (req, res, next) => {
  try {
    const student = await studentService.getStudentById(req.params.id);
    if (!student) {
      return res.status(404).json({ message: 'Estudiante no encontrado' });
    }

    // USER solo puede ver su propio estudiante
    if (req.user.role !== 'ADMIN' && student.email !== req.user.email) {
      return res.status(403).json({ message: 'No tienes permiso para acceder a este estudiante' });
    }

    res.json(student);
  } catch (err) {
    next(err);
  }
};

const create = async (req, res, next) => {
  try {
    const { nombre, email, edad, password } = req.body;

    if (!password) {
      return res.status(400).json({ message: 'La contraseña es obligatoria' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        role: 'USER',
        student: {
          create: {
            nombre,
            email,
            edad,
          }
        }
      },
      include: {
        student: true
      }
    });

    res.status(201).json(user);

  } catch (err) {
    next(err);
  }
};


const update = async (req, res, next) => {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);
    res.json(student);
  } catch (err) {
    next(err);
  }
};

const remove = async (req, res, next) => {
  try {
    await prisma.student.delete({
      where: { id: Number(req.params.id) },
    });

    res.json({ message: 'Estudiante eliminado' });
  } catch (err) {
    next(err);
  }
};

module.exports = { getAll, getById, create, update, remove };
