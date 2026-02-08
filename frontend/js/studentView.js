const StudentView = {
    isLoading: false,

    
    async load() {
        if (this.isLoading) return;
        this.isLoading = true;

        try {
            const studentDetail = await API.getMyStudentInfo();
            AppState.currentStudent = studentDetail;

            this.renderStudentInfo(studentDetail);
            this.renderStudentCourses(studentDetail);
        } catch (error) {
            console.error('Error cargando vista del estudiante:', error);
            this.renderError(
                'student-info-content',
                error.message || 'Error al cargar información del estudiante'
            );
            this.renderError(
                'student-view-courses-content',
                error.message || 'Error al cargar cursos'
            );
        } finally {
            this.isLoading = false;
        }
    },


    renderStudentInfo(studentDetail) {
        const content = document.getElementById('student-info-content');

        const createdDate = studentDetail.createdAt
            ? new Date(studentDetail.createdAt).toLocaleDateString('es-ES')
            : 'N/A';

        content.innerHTML = `
            <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1.5rem;">
                <div>
                    <p class="label">Nombre Completo</p>
                    <p class="value">${studentDetail.nombre}</p>
                </div>
                <div>
                    <p class="label">Correo Electrónico</p>
                    <p class="value">${studentDetail.email}</p>
                </div>
                <div>
                    <p class="label">ID de Estudiante</p>
                    <p class="value">STU-${String(studentDetail.id).padStart(6, '0')}</p>
                </div>
                <div>
                    <p class="label">Edad</p>
                    <p class="value">${studentDetail.edad ?? 'N/A'}</p>
                </div>
                <div>
                    <p class="label">Fecha de Registro</p>
                    <p class="value">${createdDate}</p>
                </div>
                <div>
                    <p class="label">Cursos Inscritos</p>
                    <p class="value">
                        <span class="courses-badge">
                            ${studentDetail.enrollments?.length || 0}
                            curso${(studentDetail.enrollments?.length || 0) !== 1 ? 's' : ''}
                        </span>
                    </p>
                </div>
            </div>
        `;
    },


    renderStudentCourses(studentDetail) {
        const content = document.getElementById('student-view-courses-content');
        const enrollments = studentDetail.enrollments || [];

        if (enrollments.length === 0) {
            content.innerHTML = `
                <div style="text-align: center; padding: 2rem; color: var(--text-secondary);">
                    <p>No estás inscrito en ningún curso actualmente.</p>
                    <p style="font-size: 0.875rem;">Contacta al administrador para inscribirte.</p>
                </div>
            `;
            return;
        }

        const studentId = studentDetail.id;

        const coursesHtml = enrollments.map(enrollment => {
            const course = enrollment.course;
            const enrollmentDate = enrollment.createdAt
                ? new Date(enrollment.createdAt).toLocaleDateString('es-ES')
                : 'N/A';

            return `
                <div class="card" style="margin-bottom: 1rem;">
                    <h4>${course?.nombre || 'Curso desconocido'}</h4>
                    <p>${course?.descripcion || 'Sin descripción'}</p>
                    <small>Inscrito el: ${enrollmentDate}</small>
                    <button class="danger-btn"
                        onclick="StudentView.unenrollFromCourse(${course?.id}, ${studentId})">
                        Desinscribirse
                    </button>
                </div>
            `;
        }).join('');

        content.innerHTML = `
            <p style="margin-bottom: 1rem;">
                Total: ${enrollments.length} curso${enrollments.length !== 1 ? 's' : ''}
            </p>
            ${coursesHtml}
        `;
    },

    
    async unenrollFromCourse(courseId, studentId) {
        if (!confirm('¿Deseas desinscribirte de este curso?')) return;

        try {
            await API.unenroll(studentId, courseId);
            await this.load();
        } catch (error) {
            alert(error.message || 'Error al desinscribirse');
        }
    },

    
    renderError(containerId, message) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div style="padding: 1rem; background: #fee2e2; color: #991b1b; border-radius: 0.5rem;">
                <strong>Error:</strong> ${message}
            </div>
        `;
    }
};
