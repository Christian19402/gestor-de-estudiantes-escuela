const prisma = require('../prisma/client');

const getAllCourses = async (page = 1, limit = 10) => {
  const skip = (page - 1) * limit;
  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      skip,
      take: limit,
      include: { enrollments: { include: { student: true } } },
      orderBy: { nombre: 'asc' },
    }),
    prisma.course.count(),
  ]);

  return {
    data: courses,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getCourseById = async (id) =>
  prisma.course.findUnique({ where: { id: Number(id) }, include: { enrollments: { include: { student: true } } } });

const createCourse = async (data) => prisma.course.create({ data });

const updateCourse = async (id, data) => {
 
  const course = await prisma.course.findUnique({ where: { id: Number(id) } });
  if (!course) {
    throw { status: 404, message: 'Curso no encontrado' };
  }
  return prisma.course.update({ where: { id: Number(id) }, data });
};

const deleteCourse = async (id) => {
 
  const course = await prisma.course.findUnique({ where: { id: Number(id) } });
  if (!course) {
    throw { status: 404, message: 'Curso no encontrado' };
  }
  return prisma.course.delete({ where: { id: Number(id) } });
  
};

module.exports = { getAllCourses, getCourseById, createCourse, updateCourse, deleteCourse };
