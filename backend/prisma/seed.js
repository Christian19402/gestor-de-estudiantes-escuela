require('dotenv').config();
const prisma = require('../src/prisma/client');
const bcrypt = require('bcrypt');

async function main() {
  console.log('Iniciando seed...');

  // Contraseñas
  const adminPassword = await bcrypt.hash('admin123', 10);
  const userPassword = await bcrypt.hash('user123', 10);
  const juanPassword = await bcrypt.hash('juan123', 10);
  const anaPassword = await bcrypt.hash('ana123', 10);

  // ADMIN (solo User, no Student)
  await prisma.user.upsert({
    where: { email: 'admin@colegio.com' },
    update: { password: adminPassword },
    create: {
      email: 'admin@colegio.com',
      password: adminPassword,
      role: 'ADMIN',
    },
  });

  // USER (estudiante asociado)
  await prisma.user.upsert({
    where: { email: 'user@colegio.com' },
    update: { password: userPassword },
    create: {
      email: 'user@colegio.com',
      password: userPassword,
      role: 'USER',
      student: {
        create: {
          nombre: 'Usuario Estudiante',
          email: 'user@colegio.com',
          password: userPassword,
          edad: 18,
        },
      },
    },
  });

  console.log('✓ Usuarios creados/actualizados');

  // Crear cursos (usando upsert)
  await prisma.course.upsert({
    where: { nombre: 'Matemáticas' },
    update: {},
    create: { nombre: 'Matemáticas', descripcion: 'Curso de Matemáticas' },
  });

  await prisma.course.upsert({
    where: { nombre: 'Física' },
    update: {},
    create: { nombre: 'Física', descripcion: 'Curso de Física' },
  });

  await prisma.course.upsert({
    where: { nombre: 'Programación' },
    update: {},
    create: { nombre: 'Programación', descripcion: 'Curso de Programación Web' },
  });

  console.log('✓ Cursos creados/actualizados');

  await prisma.user.upsert({
    where: { email: 'juan@gmail.com' },
    update: { password: juanPassword },
    create: {
      email: 'juan@gmail.com',
      password: juanPassword,
      role: 'USER',
      student: {
        create: {
          nombre: 'Juan Pérez',
          email: 'juan@gmail.com',
          password: juanPassword,
          edad: 16,
        },
      },
    },
  });

  await prisma.user.upsert({
    where: { email: 'ana@mail.com' },
    update: { password: anaPassword },
    create: {
      email: 'ana@mail.com',
      password: anaPassword,
      role: 'USER',
      student: {
        create: {
          nombre: 'Ana Gómez',
          email: 'ana@mail.com',
          password: anaPassword,
          edad: 17,
        },
      },
    },
  });

  console.log('✓ Estudiantes creados/actualizados');

  console.log('✅ Seed completado exitosamente');
}

main()
  .catch((e) => {
    console.error('❌ Error en seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
