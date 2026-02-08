const prisma = require('../prisma/client');

const enrollStudent = async (studentId, courseId) => {
  
  const student = await prisma.student.findUnique({
    where: { id: Number(studentId) },
  });
  if (!student) {
    throw { status: 404, message: 'Estudiante no encontrado' };
  }

  
  const course = await prisma.course.findUnique({
    where: { id: Number(courseId) },
  });
  if (!course) {
    throw { status: 404, message: 'Curso no encontrado' };
  }

  
  return prisma.enrollment.create({
    data: { studentId: Number(studentId), courseId: Number(courseId) },
    include: {
      student: true,
      course: true,
    },
  });
};

const unenrollStudent = async (studentId, courseId) => {
  
  const enrollment = await prisma.enrollment.findUnique({
    where: {
      studentId_courseId: {
        studentId: Number(studentId),
        courseId: Number(courseId),
      },
    },
  });

  if (!enrollment) {
    throw { status: 404, message: 'Inscripción no encontrada' };
  }

  return prisma.enrollment.delete({
    where: {
      studentId_courseId: {
        studentId: Number(studentId),
        courseId: Number(courseId),
      },
    },
  });
};

module.exports = { enrollStudent, unenrollStudent };
