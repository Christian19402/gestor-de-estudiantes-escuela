// Middleware para validar que los IDs en los parámetros sean números válidos

const validateId = (req, res, next) => {
  const id = req.params.id;
  if (id && isNaN(Number(id))) {
    return res.status(400).json({ message: 'ID debe ser un número válido' });
  }
  next();
};

const validateStudentId = (req, res, next) => {
  const studentId = req.params.studentId || req.body.studentId;
  if (studentId && isNaN(Number(studentId))) {
    return res.status(400).json({ message: 'ID del estudiante debe ser un número válido' });
  }
  next();
};

const validateCourseId = (req, res, next) => {
  const courseId = req.params.courseId || req.body.courseId;
  if (courseId && isNaN(Number(courseId))) {
    return res.status(400).json({ message: 'ID del curso debe ser un número válido' });
  }
  next();
};

const validateEnrollmentIds = (req, res, next) => {
  const { studentId, courseId } = req.params;
  if (studentId && isNaN(Number(studentId))) {
    return res.status(400).json({ message: 'ID del estudiante debe ser un número válido' });
  }
  if (courseId && isNaN(Number(courseId))) {
    return res.status(400).json({ message: 'ID del curso debe ser un número válido' });
  }
  next();
};

module.exports = {
  validateId,
  validateStudentId,
  validateCourseId,
  validateEnrollmentIds,
};


