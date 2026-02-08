# 🎓 Backend Academic API

API REST para gestión académica desarrollada con Node.js, Express y Prisma.

## 📋 Características

- ✅ Autenticación JWT con roles (ADMIN, USER)
- ✅ Gestión de estudiantes, cursos e inscripciones
- ✅ Validación de datos de entrada
- ✅ Manejo de errores robusto
- ✅ Rate limiting para seguridad
- ✅ CORS configurado
- ✅ Paginación en listados
- ✅ Logging estructurado

## 🚀 Inicio Rápido

### Prerrequisitos

- Node.js v18 o superior
- npm o yarn

### Instalación

1. Clonar el repositorio
```bash
git clone <tu-repositorio>
cd backend-academic-api
```

2. Instalar dependencias
```bash
npm install
```

3. Configurar variables de entorno
```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar .env con tus valores
```

4. Configurar la base de datos
```bash
# Generar el cliente de Prisma
npm run generate

# Ejecutar migraciones
npm run migrate:dev

# Poblar la base de datos con datos de ejemplo
npm run db:seed
```

5. Iniciar el servidor
```bash
# Desarrollo (con nodemon)
npm run dev

# Producción
npm start
```

El servidor estará disponible en `http://localhost:5000` (o el puerto configurado en `.env`)

## 📁 Estructura del Proyecto

```
backend-academic-api/
├── src/
│   ├── controllers/     # Controladores de las rutas
│   ├── routes/          # Definición de rutas
│   ├── services/        # Lógica de negocio
│   ├── middlewares/     # Middlewares (auth, errores, validación)
│   ├── prisma/          # Cliente de Prisma
│   ├── utils/           # Utilidades (validadores, logger)
│   ├── app.js           # Configuración de Express
│   └── server.js        # Punto de entrada del servidor
├── prisma/
│   ├── schema.prisma    # Esquema de la base de datos
│   ├── migrations/      # Migraciones de Prisma
│   └── seed.js          # Script para poblar la BD
├── .env.example         # Ejemplo de variables de entorno
└── package.json
```

## 🔐 Variables de Entorno

Crea un archivo `.env` en la raíz del proyecto con las siguientes variables:

```env
# Database
DATABASE_URL="file:./dev.db"

# JWT Secret (cambiar por un valor seguro en producción)
JWT_SECRET="tu-secreto-jwt-super-seguro"

# Server Port
PORT=5000

# Node Environment
NODE_ENV=development

# CORS Origin (en producción, especificar dominios permitidos)
CORS_ORIGIN="*"
```

## 📚 Endpoints de la API

### Autenticación

#### `POST /api/auth/register`
Registrar un nuevo usuario

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "message": "Usuario registrado",
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "role": "USER"
  }
}
```

#### `POST /api/auth/login`
Iniciar sesión

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "password123"
}
```

**Respuesta:**
```json
{
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "role": "USER"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### `GET /api/auth/me`
Obtener información del usuario autenticado

**Headers:**
```
Authorization: Bearer <token>
```

**Respuesta:**
```json
{
  "user": {
    "id": 1,
    "email": "usuario@example.com",
    "role": "USER"
  }
}
```

### Estudiantes

#### `GET /api/students`
Obtener lista de estudiantes (requiere ADMIN)

**Query Params:**
- `page` (opcional): Número de página (default: 1)
- `limit` (opcional): Elementos por página (default: 10)

**Headers:**
```
Authorization: Bearer <token>
```

**Respuesta:**
```json
{
  "data": [
    {
      "id": 1,
      "nombre": "Juan Pérez",
      "email": "juan@mail.com",
      "edad": 16,
      "enrollments": []
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 2,
    "totalPages": 1
  }
}
```

#### `GET /api/students/:id`
Obtener un estudiante por ID

#### `POST /api/students`
Crear un nuevo estudiante (requiere ADMIN)

**Body:**
```json
{
  "nombre": "María García",
  "email": "maria@mail.com",
  "edad": 17
}
```

#### `PUT /api/students/:id`
Actualizar un estudiante (requiere ADMIN)

#### `DELETE /api/students/:id`
Eliminar un estudiante (requiere ADMIN)

### Cursos

#### `GET /api/courses`
Obtener lista de cursos

**Query Params:**
- `page` (opcional): Número de página (default: 1)
- `limit` (opcional): Elementos por página (default: 10)

#### `GET /api/courses/:id`
Obtener un curso por ID

#### `POST /api/courses`
Crear un nuevo curso (requiere ADMIN)

**Body:**
```json
{
  "nombre": "Matemáticas Avanzadas",
  "descripcion": "Curso de matemáticas de nivel avanzado"
}
```

#### `PUT /api/courses/:id`
Actualizar un curso (requiere ADMIN)

#### `DELETE /api/courses/:id`
Eliminar un curso (requiere ADMIN)

### Inscripciones

#### `POST /api/enrollments`
Inscribir un estudiante en un curso

**Body:**
```json
{
  "studentId": 1,
  "courseId": 1
}
```

**Respuesta:**
```json
{
  "id": 1,
  "studentId": 1,
  "courseId": 1,
  "student": { ... },
  "course": { ... }
}
```

#### `DELETE /api/enrollments/:studentId/:courseId`
Eliminar una inscripción

### Health Check

#### `GET /api/health`
Verificar el estado del servidor

**Respuesta:**
```json
{
  "status": "ok",
  "timestamp": "2026-01-08T00:00:00.000Z"
}
```

## 🔒 Autenticación

La mayoría de los endpoints requieren autenticación mediante JWT. Para autenticarte:

1. Registra un usuario o inicia sesión con `POST /api/auth/login`
2. Obtén el token de la respuesta
3. Incluye el token en las peticiones usando el header:
```
Authorization: Bearer <tu-token>
```

## 👥 Roles

- **ADMIN**: Puede realizar todas las operaciones (CRUD completo)
- **USER**: Puede ver cursos e inscribirse, pero no puede gestionar estudiantes ni cursos

## 🛡️ Seguridad

- **Rate Limiting**: 
  - General: 100 requests por 15 minutos
  - Autenticación: 5 intentos por 15 minutos
- **CORS**: Configurable vía variable de entorno
- **Validación**: Todos los datos de entrada son validados
- **Password Hashing**: Usa bcrypt con salt rounds 10

## 📝 Scripts Disponibles

```bash
# Desarrollo
npm run dev              # Inicia servidor con nodemon

# Producción
npm start               # Inicia servidor en producción

# Base de datos
npm run generate        # Genera cliente de Prisma
npm run migrate:dev     # Ejecuta migraciones en desarrollo
npm run migrate:deploy  # Aplica migraciones en producción
npm run migrate:reset   # Resetea la base de datos (¡cuidado!)
npm run db:push         # Sincroniza schema sin migraciones
npm run db:seed         # Pobla la BD con datos de ejemplo
npm run db:studio       # Abre Prisma Studio (GUI para BD)

# Formato de código
npm run format          # Formatea el código con Prettier
```

## 🐛 Manejo de Errores

La API devuelve errores estructurados:

```json
{
  "message": "Descripción del error",
  "code": "ERROR_CODE",
  "field": "campo_afectado"  // Si aplica
}
```

### Códigos de Error Comunes

- `DUPLICATE_ENTRY` (409): Registro duplicado
- `FOREIGN_KEY_VIOLATION` (400): Referencia inválida
- `NOT_FOUND` (404): Recurso no encontrado
- `VALIDATION_ERROR` (400): Error de validación

## 📊 Paginación

Los endpoints de listado (`GET /api/students`, `GET /api/courses`) soportan paginación:

```
GET /api/students?page=1&limit=10
```

La respuesta incluye metadatos de paginación:
```json
{
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 50,
    "totalPages": 5
  }
}
```

## 🧪 Datos de Prueba

Después de ejecutar `npm run db:seed`, tendrás:

**Usuarios:**
- `admin@colegio.com` / `admin123` (ADMIN)
- `user@colegio.com` / `user123` (USER)

**Estudiantes:**
- Juan Pérez (juan@mail.com)
- Ana Gómez (ana@mail.com)

**Cursos:**
- Matemáticas
- Física
- Programación

## 📮 Colección de Postman/Insomnia

Se incluye una colección completa de Postman en el archivo `postman_collection.json`.

### Cómo importar en Postman:

1. Abre Postman
2. Click en **Import** (arriba a la izquierda)
3. Selecciona el archivo `postman_collection.json`
4. La colección se importará con todos los endpoints

### Variables de Entorno en Postman:

La colección usa las siguientes variables:
- `base_url`: `http://localhost:5000` (ajusta si usas otro puerto)
- `jwt_token`: Se guarda automáticamente después del login

### Configurar Variables:

1. En Postman, ve a **Environments**
2. Crea un nuevo environment o usa "Globals"
3. Agrega las variables:
   - `base_url` = `http://localhost:5000`
   - `jwt_token` = (se llena automáticamente al hacer login)

### Uso:

1. **Primero**: Ejecuta "Login" para obtener el token
2. El token se guardará automáticamente en `jwt_token`
3. Todos los demás endpoints usarán este token automáticamente

### Nota para Insomnia:

Si usas Insomnia, puedes convertir la colección de Postman usando herramientas online o importarla directamente (Insomnia soporta importación de colecciones de Postman).

## ✨ Características Adicionales

### Timestamps Automáticos
Todos los modelos incluyen campos `createdAt` y `updatedAt` que se gestionan automáticamente:
- `createdAt`: Se establece al crear el registro
- `updatedAt`: Se actualiza automáticamente al modificar el registro

### Health Check Mejorado
El endpoint `/api/health` ahora verifica:
- Estado del servidor
- Conexión a la base de datos
- Tiempo de actividad (uptime)

### Manejo de Rutas 404
Las rutas no encontradas devuelven un error 404 estructurado con información del endpoint solicitado.

## 🚧 Próximas Mejoras

- [ ] Tests unitarios y de integración
- [ ] Documentación Swagger/OpenAPI
- [ ] Soft delete para recursos
- [x] Timestamps automáticos (createdAt, updatedAt) ✅
- [ ] Filtros y búsqueda avanzada
- [ ] Endpoint para actualizar contraseña
- [ ] Refresh tokens

## 📄 Licencia

ISC

## 👨‍💻 Autor

Tu nombre aquí

---

**Nota**: Este proyecto está en desarrollo activo. Para reportar problemas o sugerencias, por favor abre un issue en el repositorio.

