// Validaciones básicas sin dependencias externas

const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validateRegister = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push('El email es requerido');
  } else if (!validateEmail(email)) {
    errors.push('El email no es válido');
  }

  if (!password) {
    errors.push('La contraseña es requerida');
  } else if (password.length < 6) {
    errors.push('La contraseña debe tener al menos 6 caracteres');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Error de validación', errors });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;
  const errors = [];

  if (!email) {
    errors.push('El email es requerido');
  }

  if (!password) {
    errors.push('La contraseña es requerida');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Error de validación', errors });
  }

  next();
};

const validateStudent = (req, res, next) => {
  const { nombre, email, edad } = req.body;
  const errors = [];

  if (!nombre || nombre.trim().length === 0) {
    errors.push('El nombre es requerido');
  }

  if (!email) {
    errors.push('El email es requerido');
  } else if (!validateEmail(email)) {
    errors.push('El email no es válido');
  }

  if (edad !== undefined && edad !== null) {
    if (typeof edad !== 'number' || edad < 0 || edad > 150) {
      errors.push('La edad debe ser un número entre 0 y 150');
    }
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Error de validación', errors });
  }

  next();
};

const validateCourse = (req, res, next) => {
  const { nombre } = req.body;
  const errors = [];

  if (!nombre || nombre.trim().length === 0) {
    errors.push('El nombre del curso es requerido');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Error de validación', errors });
  }

  next();
};

const validateEnrollment = (req, res, next) => {
  const { studentId, courseId } = req.body;
  const errors = [];

  if (!studentId) {
    errors.push('El ID del estudiante es requerido');
  } else if (isNaN(Number(studentId))) {
    errors.push('El ID del estudiante debe ser un número');
  }

  if (!courseId) {
    errors.push('El ID del curso es requerido');
  } else if (isNaN(Number(courseId))) {
    errors.push('El ID del curso debe ser un número');
  }

  if (errors.length > 0) {
    return res.status(400).json({ message: 'Error de validación', errors });
  }

  next();
};

module.exports = {
  validateEmail,
  validateRegister,
  validateLogin,
  validateStudent,
  validateCourse,
  validateEnrollment,
};


