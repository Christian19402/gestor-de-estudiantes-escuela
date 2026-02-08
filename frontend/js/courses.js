const Courses = {
    editingCourseId: null,
    deletingCourseId: null,
    enrollmentCourseId: null,

    init() {
        const addCourseBtn = document.getElementById('add-course-btn');
        const refreshCoursesBtn = document.getElementById('refresh-courses-btn');
        const refreshStudentCoursesBtn = document.getElementById('refresh-student-courses-btn');

        if (addCourseBtn) {
            addCourseBtn.addEventListener('click', () => {
                this.openModal();
            });
        }

        if (refreshCoursesBtn) {
            refreshCoursesBtn.addEventListener('click', () => {
                this.loadCourses();
            });
        }

        if (refreshStudentCoursesBtn) {
            refreshStudentCoursesBtn.addEventListener('click', () => {
                this.loadStudentCourses();
            });
        }

        document.getElementById('course-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveCourse();
        });

        document.getElementById('close-course-modal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancel-course-btn').addEventListener('click', () => {
            this.closeModal();
        });

        
        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            if (Courses.deletingCourseId) {
                this.confirmDeleteCourse();
            }
        });

     
        document.getElementById('enrollment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveEnrollment();
        });

        document.getElementById('close-enrollment-modal').addEventListener('click', () => {
            this.closeEnrollmentModal();
        });

        document.getElementById('cancel-enrollment-btn').addEventListener('click', () => {
            this.closeEnrollmentModal();
        });
    },

    
    async loadCourses() {
        const content = document.getElementById('courses-content');
        content.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <div class="spinner"></div>
                <p style="margin-top: 1rem; color: var(--text-secondary);">Cargando cursos...</p>
            </div>
        `;

        try {
            const response = await API.getCourses();
            const courses = response.data || response.courses || response || [];
            
            console.log('=== CURSOS CARGADOS ===');
            console.log('Cursos:', courses);
            console.log('Total:', courses.length);
            console.log('======================');

            if (courses.length === 0) {
                content.innerHTML = `
                    <div class="card" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                        <p>No hay cursos registrados</p>
                    </div>
                `;
                return;
            }

            this.renderCourses(courses);
        } catch (error) {
            console.error('Error al cargar cursos:', error);
            content.innerHTML = `
                <div class="card" style="background: #fee2e2; color: #991b1b; padding: 1rem;">
                    <p><strong>Error:</strong> ${error.message || 'Error al cargar cursos'}</p>
                </div>
            `;
        }
    },

    renderCourses(courses) {
        const content = document.getElementById('courses-content');
        
        const coursesHtml = courses.map(course => {
            const enrollmentsCount = course.enrollments?.length || 0;
            const createdDate = course.createdAt 
                ? new Date(course.createdAt).toLocaleDateString('es-ES')
                : 'N/A';

            return `
                <div class="card" style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h3 style="margin: 0 0 0.5rem 0; font-size: 1.25rem;">${course.nombre}</h3>
                            <p style="margin: 0 0 0.5rem 0; color: var(--text-secondary);">
                                ${course.descripcion || 'Sin descripción'}
                            </p>
                            <div style="display: flex; gap: 1rem; margin-top: 0.75rem; align-items: center;">
                                <span class="courses-badge">${enrollmentsCount} estudiante${enrollmentsCount !== 1 ? 's' : ''} inscrito${enrollmentsCount !== 1 ? 's' : ''}</span>
                                <span style="color: var(--text-secondary); font-size: 0.875rem;">
                                    Creado: ${createdDate}
                                </span>
                            </div>
                        </div>
                        <div style="display: flex; gap: 0.5rem; flex-direction: column;">
                            <button class="secondary-btn" onclick="Courses.editCourse(${course.id})" style="width: 100%;">
                                Editar
                            </button>
                            <button class="primary-btn" onclick="Courses.openEnrollmentModal(${course.id})" style="width: 100%;">
                                Inscribir Estudiante
                            </button>
                            <button class="danger-btn" onclick="Courses.deleteCourse(${course.id})" style="width: 100%;">
                                Eliminar
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        content.innerHTML = `
            <div>
                <div style="margin-bottom: 1.5rem;">
                    <p style="margin: 0; color: var(--text-secondary);">
                        Total: ${courses.length} curso${courses.length !== 1 ? 's' : ''}
                    </p>
                </div>
                ${coursesHtml}
            </div>
        `;
    },

    
    openModal(courseId = null) {
        const modal = document.getElementById('course-modal');
        const form = document.getElementById('course-form');
        const title = document.getElementById('course-modal-title');

        this.editingCourseId = courseId;

        if (courseId) {
            title.textContent = 'Editar Curso';
            this.loadCourseData(courseId);
        } else {
            title.textContent = 'Agregar Curso';
            form.reset();
            this.clearErrors();
        }

        modal.classList.add('active');
    },

    
    closeModal() {
        const modal = document.getElementById('course-modal');
        modal.classList.remove('active');
        this.editingCourseId = null;
        document.getElementById('course-form').reset();
        this.clearErrors();
    },

    
    async loadCourseData(id) {
        try {
            const course = await API.getCourseById(id);
            document.getElementById('course-name').value = course.nombre || '';
            document.getElementById('course-description').value = course.descripcion || '';
        } catch (error) {
            this.showMessage(error.message || 'Error al cargar datos del curso', 'error');
            this.closeModal();
        }
    },

    
    async saveCourse() {
        const name = document.getElementById('course-name').value.trim();
        const description = document.getElementById('course-description').value.trim();

        // Validación
        if (!name) {
            this.showFieldError('course-name-error', 'El nombre del curso es requerido');
            document.getElementById('course-name').classList.add('error');
            return;
        }

        const courseData = {
            nombre: name,
            descripcion: description || null,
        };

        const saveBtn = document.getElementById('save-course-btn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Guardando...';

        try {
            if (this.editingCourseId) {
                await API.updateCourse(this.editingCourseId, courseData);
                this.showMessage('Curso actualizado exitosamente', 'success');
            } else {
                await API.createCourse(courseData);
                this.showMessage('Curso creado exitosamente', 'success');
            }

            this.closeModal();
            await this.loadCourses();
        } catch (error) {
            this.showMessage(error.message || 'Error al guardar curso', 'error');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Guardar Curso';
        }
    },

    // Editar curso
    editCourse(id) {
        this.openModal(id);
    },

    // Eliminar curso
    deleteCourse(id) {
        this.deletingCourseId = id;
        const modal = document.getElementById('delete-modal');
        document.getElementById('delete-message').textContent = '¿Estás seguro de que deseas eliminar este curso?';
        modal.classList.add('active');
    },

    // Confirmar eliminación de curso
    async confirmDeleteCourse() {
        if (!this.deletingCourseId) return;

        const deleteBtn = document.getElementById('confirm-delete-btn');
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Eliminando...';

        try {
            await API.deleteCourse(this.deletingCourseId);
            this.showMessage('Curso eliminado exitosamente', 'success');
            document.getElementById('delete-modal').classList.remove('active');
            this.deletingCourseId = null;
            await this.loadCourses();
        } catch (error) {
            this.showMessage(error.message || 'Error al eliminar curso', 'error');
        } finally {
            deleteBtn.disabled = false;
            deleteBtn.textContent = 'Eliminar';
        }
    },

    
    async openEnrollmentModal(courseId) {
        this.enrollmentCourseId = courseId;
        const modal = document.getElementById('enrollment-modal');
        
        try {
            const [students, courses] = await Promise.all([
                API.getStudents(),
                API.getCourses()
            ]);

            const studentsList = students.data || students.students || students || [];
            const coursesList = courses.data || courses.courses || courses || [];

            // Llenar select de estudiantes
            const studentSelect = document.getElementById('enrollment-student');
            studentSelect.innerHTML = '<option value="">Seleccionar estudiante...</option>';
            studentsList.forEach(student => {
                const option = document.createElement('option');
                option.value = student.id;
                option.textContent = `${student.nombre} (${student.email})`;
                studentSelect.appendChild(option);
            });

           
            const courseSelect = document.getElementById('enrollment-course');
            courseSelect.innerHTML = '<option value="">Seleccionar curso...</option>';
            coursesList.forEach(course => {
                const option = document.createElement('option');
                option.value = course.id;
                option.textContent = course.nombre;
                if (course.id === courseId) {
                    option.selected = true;
                    courseSelect.disabled = true; // Si viene de un curso específico, deshabilitar
                }
                courseSelect.appendChild(option);
            });

            modal.classList.add('active');
        } catch (error) {
            this.showMessage(error.message || 'Error al cargar datos para inscripción', 'error');
        }
    },


    closeEnrollmentModal() {
        const modal = document.getElementById('enrollment-modal');
        modal.classList.remove('active');
        this.enrollmentCourseId = null;
        document.getElementById('enrollment-form').reset();
        document.getElementById('enrollment-course').disabled = false;
        this.clearErrors();
    },

  
    async saveEnrollment() {
        const studentId = document.getElementById('enrollment-student').value;
        const courseId = document.getElementById('enrollment-course').value || this.enrollmentCourseId;

        if (!studentId || !courseId) {
            this.showMessage('Por favor selecciona un estudiante y un curso', 'error');
            return;
        }

        const saveBtn = document.getElementById('save-enrollment-btn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Inscribiendo...';

        try {
            await API.enroll(parseInt(studentId), parseInt(courseId));
            this.showMessage('Estudiante inscrito exitosamente', 'success');
            this.closeEnrollmentModal();
            await this.loadCourses();
        } catch (error) {
            this.showMessage(error.message || 'Error al inscribir estudiante', 'error');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Inscribir';
        }
    },

    
    showFieldError(fieldId, message) {
        document.getElementById(fieldId).textContent = message;
    },

   
    clearErrors() {
        document.querySelectorAll('#course-modal .error-message').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('#course-modal .form-group input, #course-modal .form-group textarea').forEach(el => {
            el.classList.remove('error');
        });
    },

    // Mostrar mensaje
    showMessage(message, type = 'success') {
        const container = document.getElementById('courses-message-container');
        const messageClass = type === 'success' ? 'message-success' : 'message-error';
        
        container.innerHTML = `
            <div class="message ${messageClass}">
                <span>${message}</span>
                <button class="message-close" onclick="this.parentElement.remove()">&times;</button>
            </div>
        `;

        
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    },

    
    async loadStudentCourses() {
        const content = document.getElementById('student-courses-content');
        
        if (!content) {
            console.error('ERROR CRÍTICO: No se encontró el elemento student-courses-content');
            console.error('Elementos disponibles:', document.querySelectorAll('[id*="course"]'));
            return;
        }
        
        console.log('Elemento student-courses-content encontrado:', content);
        content.innerHTML = `
            <div style="text-align: center; padding: 3rem;">
                <div class="spinner"></div>
                <p style="margin-top: 1rem; color: var(--text-secondary);">Cargando cursos...</p>
            </div>
        `;

        try {
            console.log('=== CARGANDO CURSOS PARA ESTUDIANTE ===');
            
            
            console.log('Obteniendo lista de cursos...');
            const response = await API.getCourses();
            console.log('Respuesta completa de API.getCourses():', response);
            const courses = response.data || response.courses || response || [];
            console.log('Cursos obtenidos:', courses.length);
            console.log('Cursos:', courses);
            
            
            let studentInfo = null;
            let studentId = null;
            let enrolledCourseIds = new Set();
            
            try {
                console.log('Obteniendo información del estudiante...');
                studentInfo = await API.getMyStudentInfo();
                studentId = studentInfo?.id;
                enrolledCourseIds = new Set(
                    (studentInfo?.enrollments || []).map(e => e.courseId)
                );
                console.log('Información del estudiante obtenida:', studentId);
                console.log('Cursos inscritos:', Array.from(enrolledCourseIds));
            } catch (studentError) {
                console.warn('No se pudo obtener información del estudiante:', studentError);
               
            }

            if (courses.length === 0) {
                content.innerHTML = `
                    <div class="card" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                        <p>No hay cursos disponibles</p>
                    </div>
                `;
                return;
            }

            
            if (!studentId) {
                console.warn('No se pudo obtener el ID del estudiante, mostrando cursos sin información de inscripción');
              
                this.renderStudentCoursesWithoutEnrollment(courses);
            } else {
                console.log('Renderizando cursos con información del estudiante...');
                this.renderStudentCourses(courses, studentId, enrolledCourseIds);
            }
            
            console.log('=== CURSOS CARGADOS EXITOSAMENTE ===');
        } catch (error) {
            console.error('Error al cargar cursos para estudiante:', error);
            console.error('Detalles del error:', {
                message: error.message,
                status: error.status,
                stack: error.stack
            });
            content.innerHTML = `
                <div class="card" style="background: #fee2e2; color: #991b1b; padding: 1rem;">
                    <p><strong>Error:</strong> ${error.message || 'Error al cargar cursos'}</p>
                    <p style="margin-top: 0.5rem; font-size: 0.875rem;">
                        Por favor, intenta recargar la página o contacta al administrador.
                    </p>
                </div>
            `;
        }
    },

    renderStudentCourses(courses, studentId, enrolledCourseIds) {
        const content = document.getElementById('student-courses-content');
        
        if (!content) {
            console.error('No se encontró el elemento student-courses-content');
            return;
        }
        
        console.log('Renderizando', courses.length, 'cursos');
        
        const coursesHtml = courses.map(course => {
            const isEnrolled = enrolledCourseIds.has(course.id);
            const enrollmentsCount = course.enrollments?.length || 0;
            const createdDate = course.createdAt 
                ? new Date(course.createdAt).toLocaleDateString('es-ES')
                : 'N/A';

            return `
                <div class="card" style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h3 style="margin: 0 0 0.5rem 0; font-size: 1.25rem;">${course.nombre}</h3>
                            <p style="margin: 0 0 0.5rem 0; color: var(--text-secondary);">
                                ${course.descripcion || 'Sin descripción'}
                            </p>
                            <div style="display: flex; gap: 1rem; margin-top: 0.75rem; align-items: center;">
                                <span class="courses-badge">${enrollmentsCount} estudiante${enrollmentsCount !== 1 ? 's' : ''} inscrito${enrollmentsCount !== 1 ? 's' : ''}</span>
                                <span style="color: var(--text-secondary); font-size: 0.875rem;">
                                    Creado: ${createdDate}
                                </span>
                                ${isEnrolled ? '<span style="color: #059669; font-weight: 600;">✓ Ya estás inscrito</span>' : ''}
                            </div>
                        </div>
                        <div style="display: flex; gap: 0.5rem; flex-direction: column;">
                            ${isEnrolled 
                                ? `<button class="danger-btn" onclick="Courses.unenrollFromCourse(${course.id}, ${studentId})" style="width: 100%;">
                                    Desinscribirse
                                </button>`
                                : `<button class="primary-btn" onclick="Courses.enrollInCourse(${course.id}, ${studentId})" style="width: 100%;">
                                    Inscribirse
                                </button>`
                            }
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        console.log('Actualizando innerHTML del elemento...');
        console.log('Elemento:', content);
        console.log('HTML a insertar (primeros 200 caracteres):', coursesHtml.substring(0, 200));
        
        content.innerHTML = `
            <div>
                <div style="margin-bottom: 1.5rem;">
                    <p style="margin: 0; color: var(--text-secondary);">
                        Total: ${courses.length} curso${courses.length !== 1 ? 's' : ''} disponible${courses.length !== 1 ? 's' : ''}
                    </p>
                </div>
                ${coursesHtml}
            </div>
        `;
        
        console.log('innerHTML actualizado. Verificando...');
        console.log('Contenido actual del elemento:', content.innerHTML.substring(0, 200));
    },

    
    renderStudentCoursesWithoutEnrollment(courses) {
        const content = document.getElementById('student-courses-content');
        
        if (!content) {
            console.error('No se encontró el elemento student-courses-content');
            return;
        }
        
        console.log('Renderizando', courses.length, 'cursos sin información de inscripción');
        
        const coursesHtml = courses.map(course => {
            const enrollmentsCount = course.enrollments?.length || 0;
            const createdDate = course.createdAt 
                ? new Date(course.createdAt).toLocaleDateString('es-ES')
                : 'N/A';

            return `
                <div class="card" style="margin-bottom: 1rem;">
                    <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                        <div style="flex: 1;">
                            <h3 style="margin: 0 0 0.5rem 0; font-size: 1.25rem;">${course.nombre}</h3>
                            <p style="margin: 0 0 0.5rem 0; color: var(--text-secondary);">
                                ${course.descripcion || 'Sin descripción'}
                            </p>
                            <div style="display: flex; gap: 1rem; margin-top: 0.75rem; align-items: center;">
                                <span class="courses-badge">${enrollmentsCount} estudiante${enrollmentsCount !== 1 ? 's' : ''} inscrito${enrollmentsCount !== 1 ? 's' : ''}</span>
                                <span style="color: var(--text-secondary); font-size: 0.875rem;">
                                    Creado: ${createdDate}
                                </span>
                            </div>
                        </div>
                        <div style="display: flex; gap: 0.5rem; flex-direction: column;">
                            <button class="primary-btn" onclick="Courses.enrollInCourseWithoutId(${course.id})" style="width: 100%;">
                                Inscribirse
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        const finalHtml = `
            <div>
                <div style="margin-bottom: 1.5rem;">
                    <p style="margin: 0; color: var(--text-secondary);">
                        Total: ${courses.length} curso${courses.length !== 1 ? 's' : ''} disponible${courses.length !== 1 ? 's' : ''}
                    </p>
                </div>
                ${coursesHtml}
            </div>
        `;
        
        console.log('HTML generado (sin inscripción), actualizando contenido del elemento:', content);
        console.log('Elemento encontrado:', !!content);
        content.innerHTML = finalHtml;
        console.log('Contenido actualizado exitosamente');
    },

    
    async enrollInCourse(courseId, studentId) {
        const messageContainer = document.getElementById('student-courses-message-container');
        
        try {
            await API.enroll(studentId, courseId);
            this.showStudentMessage('Te has inscrito exitosamente en el curso', 'success');
            // Recargar cursos para actualizar el estado
            await this.loadStudentCourses();
            // También recargar la vista del estudiante para actualizar cursos inscritos
            if (StudentView && typeof StudentView.load === 'function') {
                StudentView.load();
            }
        } catch (error) {
            this.showStudentMessage(error.message || 'Error al inscribirse en el curso', 'error');
        }
    },

    
    async unenrollFromCourse(courseId, studentId) {
      
        const confirmed = confirm('¿Estás seguro de que deseas desinscribirte de este curso?');
        if (!confirmed) {
            return;
        }

        try {
            await API.unenroll(studentId, courseId);
            this.showStudentMessage('Te has desinscrito exitosamente del curso', 'success');
            // Recargar cursos para actualizar el estado
            await this.loadStudentCourses();
            // También recargar la vista del estudiante para actualizar cursos inscritos
            if (StudentView && typeof StudentView.load === 'function') {
                StudentView.load();
            }
        } catch (error) {
            this.showStudentMessage(error.message || 'Error al desinscribirse del curso', 'error');
        }
    },

    
    async enrollInCourseWithoutId(courseId) {
        try {
      
            const studentInfo = await API.getMyStudentInfo();
            const studentId = studentInfo?.id;
            
            if (!studentId) {
                this.showStudentMessage('No se pudo obtener tu información de estudiante. Por favor, contacta al administrador.', 'error');
                return;
            }
            
            await this.enrollInCourse(courseId, studentId);
        } catch (error) {
            console.error('Error al inscribirse:', error);
            this.showStudentMessage(error.message || 'Error al inscribirse en el curso', 'error');
        }
    },

    // Mostrar mensaje en la vista de estudiantes
    showStudentMessage(message, type = 'success') {
        const container = document.getElementById('student-courses-message-container');
        const messageClass = type === 'success' ? 'message-success' : 'message-error';
        
        container.innerHTML = `
            <div class="message ${messageClass}">
                <span>${message}</span>
                <button class="message-close" onclick="this.parentElement.remove()">&times;</button>
            </div>
        `;

        
        setTimeout(() => {
            container.innerHTML = '';
        }, 5000);
    },
};
