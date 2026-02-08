# Gestor Académico - Frontend

Aplicación web cliente para gestión académica desarrollada con HTML, CSS y JavaScript vanilla.

## 📋 Características

- ✅ Autenticación (Login/Registro)
- ✅ Gestión completa de estudiantes (CRUD)
- ✅ Interfaz responsiva y profesional
- ✅ Validación de formularios en tiempo real
- ✅ Manejo de estados (carga, errores, éxito)
- ✅ Modales para confirmaciones
- ✅ Consumo de API REST con fetch

## 🚀 Inicio Rápido

### Prerrequisitos

- Un servidor web (puedes usar Live Server en VS Code, o cualquier servidor estático)
- Backend API corriendo en `http://localhost:5000` (o configurar la URL en `js/config.js`)

### Instalación

1. Asegúrate de que el backend esté corriendo
2. Abre el archivo `index.html` en un servidor web

**Opción 1: Con Live Server (VS Code)**
```bash
# Instalar extensión Live Server en VS Code
# Click derecho en index.html > "Open with Live Server"
```

**Opción 2: Con Python**
```bash
# Python 3
python -m http.server 8000

# Luego abrir http://localhost:8000
```

**Opción 3: Con Node.js (http-server)**
```bash
npm install -g http-server
http-server -p 8000
```

## 📁 Estructura del Proyecto

```
frontend/
├── index.html          # Página principal
├── styles.css          # Estilos CSS
├── js/
│   ├── config.js       # Configuración y estado global
│   ├── api.js          # Funciones de API
│   ├── auth.js         # Lógica de autenticación
│   ├── students.js     # Gestión de estudiantes
│   └── app.js          # Inicialización de la app
└── README.md
```

## 🔧 Configuración

### URL del Backend

Edita `js/config.js` para cambiar la URL del backend:

```javascript
const CONFIG = {
    API_URL: 'http://localhost:5000',  // Cambiar aquí
};
```

## 📝 Funcionalidades

### Autenticación

- **Login**: Iniciar sesión con email y password
- **Registro**: Crear nueva cuenta
- **Logout**: Cerrar sesión

### Gestión de Estudiantes

- **Listar**: Ver todos los estudiantes en una tabla
  - ID, Nombre, Email, Edad, Cursos inscritos, Fecha de creación
- **Crear**: Agregar nuevo estudiante mediante formulario modal
- **Editar**: Modificar datos de estudiante existente
- **Eliminar**: Eliminar estudiante con confirmación modal

### Validaciones

- Nombre: Requerido
- Email: Requerido, formato válido
- Edad: Opcional, número entre 1 y 100

### Estados de la Aplicación

- **Carga**: Spinner durante peticiones
- **Éxito**: Mensajes verdes de confirmación
- **Error**: Mensajes rojos con detalles del error

## 🎨 Diseño

- Diseño moderno y profesional
- Responsive (adaptable a móviles y tablets)
- Colores y tipografía consistentes
- Animaciones y transiciones suaves
- Modales para formularios y confirmaciones

## 🔌 Integración con Backend

La aplicación consume los siguientes endpoints:

### Autenticación
- `POST /api/auth/login`
- `POST /api/auth/register`
- `GET /api/auth/me`

### Estudiantes
- `GET /api/students`
- `GET /api/students/:id`
- `POST /api/students`
- `PUT /api/students/:id`
- `DELETE /api/students/:id`

## 📸 Capturas

La aplicación incluye:
- Pantalla de login/registro
- Dashboard con sidebar
- Tabla de estudiantes
- Formularios modales
- Mensajes de estado

## 🐛 Solución de Problemas

### Error de CORS

Si ves errores de CORS, asegúrate de que:
1. El backend tenga CORS configurado correctamente
2. La URL del backend en `config.js` sea correcta














model User {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  password  String
  role      Role     @default(USER)
  student   Student? @relation(fields: [studentId], references: [id])
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  studentId Int?
}

model Student {
  id        Int      @id @default(autoincrement())
  nombre    String
  email     String   @unique
  password  String
  edad      Int?

  user      User?    @relation
  enrollments Enrollment[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt
  users       User[]
}

model Course {
  id          Int          @id @default(autoincrement())
  nombre      String       @unique
  descripcion String?
  enrollments Enrollment[]
  createdAt   DateTime     @default(now())
  updatedAt   DateTime     @updatedAt
}

model Enrollment {
  id Int @id @default(autoincrement())

  studentId Int
  student   Student @relation(fields: [studentId], references: [id], onDelete: Cascade)

  courseId Int
  course   Course @relation(fields: [courseId], references: [id], onDelete: Cascade)

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([studentId, courseId])
}

enum Role {
  ADMIN
  USER
}

