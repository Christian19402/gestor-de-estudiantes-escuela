const prisma = require('../prisma/client');

const getAllStudents = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [students, total] = await Promise.all([
    prisma.student.findMany({
      skip,
      take: limit,
      include: { enrollments: true },
      orderBy: { nombre: 'asc' },
    }),
    prisma.student.count(),
  ]);

  return {
    data: students,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getStudentById = async (id) => prisma.student.findUnique({ where: { id: Number(id) }, include: { enrollments: true } });

const createStudent = async (data) => {
  const {nombre, email, edad} = data;

  return prisma.student.create({ data: { nombre, email, edad }, });

};

const updateStudent = async (id, data) => {
  const student = await prisma.student.findUnique({
    where: { id: Number(id) },
  });

  if (!student) {
    throw { status: 404, message: 'Estudiante no encontrado' };
  }

  const { nombre, email, edad } = data;

  return prisma.student.update({
    where: { id: Number(id) },
    data: {
      nombre,
      email,
      edad,
    },
 });
};


const deleteStudent = async (id) => {
  
  const student = await prisma.student.findUnique({ where: { id: Number(id) } });
  if (!student) {
    throw { status: 404, message: 'Estudiante no encontrado' };
  }
  return prisma.student.delete({ where: { id: Number(id) } });
};

module.exports = { getAllStudents, getStudentById, createStudent, updateStudent, deleteStudent };
