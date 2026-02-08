const App = {
    // Inicializar aplicación
    async init() {
        console.log('=== INICIALIZANDO APLICACIÓN ===');
        console.log('Estado inicial:', AppState);
        
        // Inicializar módulos
        Auth.init();
        Students.init();
        Courses.init();
        this.initNavigation();

        // Verificar autenticación al cargar
        const isAuthenticated = await Auth.checkAuth();
        
        if (isAuthenticated) {
            console.log('Usuario autenticado, cargando datos iniciales...');
            // Los datos se cargan según el rol en showScreen
        } else {
            console.log('Usuario no autenticado');
        }
        
        console.log('=== APLICACIÓN INICIALIZADA ===');
    },

    // Inicializar navegación del sidebar
    initNavigation() {
        document.querySelectorAll('.nav-item').forEach(item => {
            item.addEventListener('click', (e) => {
                const section = e.target.dataset.section;
                this.showSection(section);
            });
        });
    },

    // Mostrar sección
    showSection(sectionName) {
        // Verificar permisos según el rol
        if (AppState.user?.role === 'ADMIN') {
            // ADMIN puede acceder a students y courses
            if (sectionName !== 'students' && sectionName !== 'courses') {
                return;
            }
        } else if (AppState.user?.role === 'USER') {
            // USER puede acceder a student-view y student-courses
            if (sectionName !== 'student-view' && sectionName !== 'student-courses') {
                return;
            }
        } else {
            return;
        }

        // Actualizar nav items
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        const navItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (navItem) {
            navItem.classList.add('active');
        }

        // Mostrar sección correspondiente
        document.querySelectorAll('.section').forEach(section => {
            section.classList.remove('active');
        });
        const section = document.getElementById(`${sectionName}-section`);
        if (section) {
            section.classList.add('active');
        }

        // Cargar datos si es necesario
        if (sectionName === 'students') {
            Students.loadStudents();
        } else if (sectionName === 'courses') {
            Courses.loadCourses();
        } else if (sectionName === 'student-view') {
            StudentView.load();
        } else if (sectionName === 'student-courses') {
            Courses.loadStudentCourses();
        }
    },
};

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    App.init();
});



