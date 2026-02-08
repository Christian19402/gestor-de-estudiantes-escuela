# 📊 Diagrama de Base de Datos - Academic API

## Modelo de Datos

```
┌─────────────────────────────────────────────────────────────┐
│                         USER                                 │
├─────────────────────────────────────────────────────────────┤
│ id: Int (PK, Auto)                                          │
│ email: String (Unique)                                      │
│ password: String (Hashed)                                   │
│ role: Role (ADMIN | USER)                                   │
│ createdAt: DateTime                                         │
│ updatedAt: DateTime                                         │
└─────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────┐
│                        STUDENT                               │
├─────────────────────────────────────────────────────────────┤
│ id: Int (PK, Auto)                                          │
│ nombre: String                                              │
│ email: String (Unique)                                      │
│ edad: Int? (Optional)                                       │
│ createdAt: DateTime                                         │
│ updatedAt: DateTime                                         │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ 1
                              │
                              │ N
┌─────────────────────────────────────────────────────────────┐
│                      ENROLLMENT                              │
├─────────────────────────────────────────────────────────────┤
│ id: Int (PK, Auto)                                          │
│ studentId: Int (FK → Student.id)                            │
│ courseId: Int (FK → Course.id)                              │
│ createdAt: DateTime                                         │
│ updatedAt: DateTime                                         │
│                                                             │
│ Unique Constraint: (studentId, courseId)                    │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ N
                              │
                              │ 1
┌─────────────────────────────────────────────────────────────┐
│                         COURSE                               │
├─────────────────────────────────────────────────────────────┤
│ id: Int (PK, Auto)                                          │
│ nombre: String (Unique)                                     │
│ descripcion: String? (Optional)                             │
│ createdAt: DateTime                                         │
│ updatedAt: DateTime                                         │
└─────────────────────────────────────────────────────────────┘
```

## Relaciones

### Student ↔ Enrollment ↔ Course
- **Student** tiene muchas **Enrollments** (1:N)
- **Course** tiene muchas **Enrollments** (1:N)
- **Enrollment** pertenece a un **Student** y un **Course** (N:1, N:1)
- Un estudiante no puede estar inscrito dos veces en el mismo curso (constraint único)

### User (Independiente)
- **User** es independiente y no tiene relación directa con **Student**
- La relación se establece mediante comparación de emails en la lógica de negocio

## Descripción de Modelos

### User
Sistema de autenticación y autorización.
- **id**: Identificador único
- **email**: Email único del usuario
- **password**: Contraseña hasheada con bcrypt
- **role**: Rol del usuario (ADMIN o USER)
- **createdAt/updatedAt**: Timestamps automáticos

### Student
Información de los estudiantes del colegio.
- **id**: Identificador único
- **nombre**: Nombre completo del estudiante
- **email**: Email único del estudiante
- **edad**: Edad del estudiante (opcional)
- **createdAt/updatedAt**: Timestamps automáticos

### Course
Cursos disponibles en el colegio.
- **id**: Identificador único
- **nombre**: Nombre único del curso
- **descripcion**: Descripción del curso (opcional)
- **createdAt/updatedAt**: Timestamps automáticos

### Enrollment
Inscripciones de estudiantes en cursos.
- **id**: Identificador único
- **studentId**: Referencia al estudiante
- **courseId**: Referencia al curso
- **createdAt/updatedAt**: Timestamps automáticos
- **Constraint único**: Un estudiante no puede estar inscrito dos veces en el mismo curso

## Cardinalidades

```
User (1) ──────── (0)  [Sin relación directa]
                              │
                              │ (Comparación por email)
                              │
Student (1) ──────── (N) Enrollment (N) ──────── (1) Course
```

## Índices

- **User.email**: Índice único
- **Student.email**: Índice único
- **Course.nombre**: Índice único
- **Enrollment(studentId, courseId)**: Índice único compuesto

## Notas de Diseño

1. **User y Student son entidades separadas**: Un usuario del sistema puede no ser necesariamente un estudiante, y viceversa. La relación se establece mediante comparación de emails en la lógica de aplicación.

2. **Timestamps automáticos**: Todos los modelos incluyen `createdAt` y `updatedAt` que se gestionan automáticamente por Prisma.

3. **Soft Delete**: No implementado actualmente. Los registros se eliminan permanentemente.

4. **Integridad Referencial**: Las relaciones están configuradas con `ON DELETE RESTRICT` para prevenir eliminaciones accidentales.


