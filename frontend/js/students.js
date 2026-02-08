
const Students = {
   
    init() {
        document.getElementById('add-student-btn').addEventListener('click', () => {
            this.openModal();
        });

        document.getElementById('refresh-students-btn').addEventListener('click', () => {
            this.loadStudents();
        });

        document.getElementById('student-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.saveStudent();
        });

        document.getElementById('close-modal').addEventListener('click', () => {
            this.closeModal();
        });

        document.getElementById('cancel-student-btn').addEventListener('click', () => {
            this.closeModal();
        });

        // Modal de eliminación
        document.getElementById('close-delete-modal').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        document.getElementById('cancel-delete-btn').addEventListener('click', () => {
            this.closeDeleteModal();
        });

        document.getElementById('confirm-delete-btn').addEventListener('click', () => {
            if (Students.deletingStudentId) {
                this.confirmDelete();
            }
        });
    },

    
    async loadStudents() {
        const tbody = document.getElementById('students-tbody');
        tbody.innerHTML = `
            <tr>
                <td colspan="6" class="loading-row">
                    <div class="spinner"></div>
                    <span>Cargando estudiantes...</span>
                </td>
            </tr>
        `;

        try {
            const response = await API.getStudents();
            const students = response.data || response.students || response || [];
            
            if (students.length === 0) {
                tbody.innerHTML = `
                    <tr>
                        <td colspan="6" style="text-align: center; padding: 3rem; color: var(--text-secondary);">
                            No hay estudiantes registrados
                        </td>
                    </tr>
                `;
                return;
            }

           
            const studentsWithEnrollments = await Promise.all(
                students.map(async (student) => {
                    try {
                        const studentDetail = await API.getStudentById(student.id);
                        return {
                            ...student,
                            enrollments: studentDetail.enrollments || []
                        };
                    } catch (e) {
                        return { ...student, enrollments: [] };
                    }
                })
            );

            this.renderStudents(studentsWithEnrollments);
        } catch (error) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" style="text-align: center; padding: 3rem; color: var(--error-color);">
                    ${error.message || 'Error al cargar estudiantes'}
                    </td>
                </tr>
            `;
            this.showMessage(error.message || 'Error al cargar estudiantes', 'error');
        }
    },


    renderStudents(students) {
        const tbody = document.getElementById('students-tbody');
        tbody.innerHTML = '';

        students.forEach(student => {
            const row = document.createElement('tr');
            const enrollmentsCount = student.enrollments?.length || 0;
            const createdDate = student.createdAt 
                ? new Date(student.createdAt).toLocaleDateString('es-ES')
                : 'N/A';

            row.innerHTML = `
                <td>
                    <div>
                        <strong>${student.nombre}</strong>
                        <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 0.25rem;">
                            ${student.email}
                        </div>
                    </div>
                </td>
                <td>STU-${String(student.id).padStart(6, '0')}</td>
                <td>${student.edad || 'N/A'}</td>
                <td>
                    <span class="courses-badge">${enrollmentsCount} curso${enrollmentsCount !== 1 ? 's' : ''}</span>
                </td>
                <td>${createdDate}</td>
                <td>
                    <button class="link-btn" onclick="Students.editStudent(${student.id})" style="margin-right: 1rem;">
                        Editar
                    </button>
                    <button class="link-btn danger-btn" onclick="Students.deleteStudent(${student.id})" style="color: var(--error-color);">
                        Eliminar
                    </button>
                </td>
            `;

            tbody.appendChild(row);
        });
    },


    openModal(studentId = null) {
        const modal = document.getElementById('student-modal');
        const form = document.getElementById('student-form');
        const title = document.getElementById('modal-title');
        const passwordInput = document.getElementById('student-password');
        const passwordGroup = passwordInput.closest('.form-group');
    
        AppState.editingStudentId = studentId;
    
        if (studentId) {
            title.textContent = 'Editar Estudiante';
            passwordGroup.style.display = 'none';
            document.getElementById('student-password').required = false;
            this.loadStudentData(studentId);
          } else {
            title.textContent = 'Agregar Estudiante';
            passwordGroup.style.display = 'block';
            document.getElementById('student-password').required = true;
            form.reset();
          }
    
        modal.classList.add('active');
    },

   
    closeModal() {
        const modal = document.getElementById('student-modal');
        modal.classList.remove('active');
        AppState.editingStudentId = null;
        document.getElementById('student-form').reset();
        this.clearErrors();
    },

    
    async loadStudentData(id) {
        try {
            const student = await API.getStudentById(id);
            document.getElementById('student-name').value = student.nombre || '';
            document.getElementById('student-email').value = student.email || '';
            document.getElementById('student-age').value = student.edad || '';
            // Ocultar campo de password en edición
            document.getElementById('student-password').closest('.form-group').style.display = 'none';
        } catch (error) {
            this.showMessage(error.message || 'Error al cargar datos del estudiante', 'error');
            this.closeModal();
        }
    },

    
    async saveStudent() {
        const name = document.getElementById('student-name').value.trim();
        const email = document.getElementById('student-email').value.trim();
        const age = document.getElementById('student-age').value;
        const password = document.getElementById('student-password').value;

    
        if (!this.validateForm(name, email, age, password)) {
            return;
        }

        const studentData = {
            nombre: name,
            email: email,
        };

        if (age) {
            studentData.edad = parseInt(age);
        }

       
        if (!AppState.editingStudentId && password) {
            studentData.password = password;
        }

        const saveBtn = document.getElementById('save-student-btn');
        saveBtn.disabled = true;
        saveBtn.textContent = 'Guardando...';

        try {
            if (AppState.editingStudentId) {
                await API.updateStudent(AppState.editingStudentId, studentData);
                this.showMessage('Estudiante actualizado exitosamente', 'success');
            } else {
                const newStudent = await API.createStudent(studentData);
                this.showMessage('Estudiante creado exitosamente', 'success');
                // Guardar el ID del estudiante creado si el usuario actual coincide
                if (newStudent && newStudent.email === AppState.user?.email) {
                    localStorage.setItem('studentId', newStudent.id.toString());
                }
            }

            this.closeModal();
            await this.loadStudents();
        } catch (error) {
            this.showMessage(error.message || 'Error al guardar estudiante', 'error');
        } finally {
            saveBtn.disabled = false;
            saveBtn.textContent = 'Guardar Estudiante';
        }
    },

    validateForm(name, email, age, password) {
        this.clearErrors();
        let isValid = true;

        if (!name) {
            this.showFieldError('name-error', 'El nombre es requerido');
            document.getElementById('student-name').classList.add('error');
            isValid = false;
        }

        if (!email) {
            this.showFieldError('email-error', 'El email es requerido');
            document.getElementById('student-email').classList.add('error');
            isValid = false;
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            this.showFieldError('email-error', 'El email no es válido');
            document.getElementById('student-email').classList.add('error');
            isValid = false;
        }

        if (age && (isNaN(age) || age < 1 || age > 100)) {
            this.showFieldError('age-error', 'La edad debe ser un número entre 1 y 100');
            document.getElementById('student-age').classList.add('error');
            isValid = false;
        }

        
        if (!AppState.editingStudentId) {
            if (!password) {
                this.showFieldError('password-error', 'La contraseña es requerida');
                document.getElementById('student-password').classList.add('error');
                isValid = false;
            } else if (password.length < 8) {
                this.showFieldError('password-error', 'La contraseña debe tener al menos 8 caracteres');
                document.getElementById('student-password').classList.add('error');
                isValid = false;
            }
        }

        return isValid;
    },

    showFieldError(fieldId, message) {
        document.getElementById(fieldId).textContent = message;
    },

    
    clearErrors() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.textContent = '';
        });
        document.querySelectorAll('.form-group input').forEach(el => {
            el.classList.remove('error');
        });
    },

   
    editStudent(id) {
        this.openModal(id);
    },

    
    deleteStudent(id) {
        AppState.deletingStudentId = id;
        const modal = document.getElementById('delete-modal');
        document.getElementById('delete-message').textContent = '¿Estás seguro de que deseas eliminar este estudiante?';
        modal.classList.add('active');
    },

    
    async confirmDelete() {
        if (!AppState.deletingStudentId) return;

        const deleteBtn = document.getElementById('confirm-delete-btn');
        deleteBtn.disabled = true;
        deleteBtn.textContent = 'Eliminando...';

        try {
            await API.deleteStudent(AppState.deletingStudentId);
            this.showMessage('Estudiante eliminado exitosamente', 'success');
            this.closeDeleteModal();
            await this.loadStudents();
        } catch (error) {
            this.showMessage(error.message || 'Error al eliminar estudiante', 'error');
        } finally {
            deleteBtn.disabled = false;
            deleteBtn.textContent = 'Eliminar';
        }
    },

    
    closeDeleteModal() {
        const modal = document.getElementById('delete-modal');
        modal.classList.remove('active');
        AppState.deletingStudentId = null;
    },

    
    showMessage(message, type = 'success') {
        const container = document.getElementById('message-container');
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
window.Students = Students;



