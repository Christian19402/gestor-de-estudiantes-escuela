const API = {
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API_URL}${endpoint}`;
        const token = AppState.token;

        const headers = {
            'Content-Type': 'application/json',
            ...(token && { Authorization: `Bearer ${token}` }),
            ...options.headers,
        };

        const response = await fetch(url, {
            ...options,
            headers,
        });

        const text = await response.text();
        let data = {};

        try {
            data = text ? JSON.parse(text) : {};
        } catch {
            throw new Error(`Error ${response.status}: ${response.statusText}`);
        }

        if (!response.ok) {
            const error = new Error(
                data.message || `Error ${response.status}`
            );
            error.status = response.status;
            throw error;
        }

        return data;
    },

    
    login(email, password) {
        return this.request('/api/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    register(email, password) {
        return this.request('/api/auth/register', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
        });
    },

    getMe() {
        return this.request('/api/auth/me');
    },


    getMyStudentInfo() {
        return this.request('/api/auth/me');
    },

    getStudents() {
        return this.request('/api/students');
    },

    getStudentById(id) {
        return this.request(`/api/students/${id}`);
    },

    createStudent(data) {
        return this.request('/api/students', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    updateStudent(id, data) {
        return this.request(`/api/students/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    deleteStudent(id) {
        return this.request(`/api/students/${id}`, {
            method: 'DELETE',
        });
    },

    
    getCourses() {
        return this.request('/api/courses');
    },

    getCourseById(id) {
        return this.request(`/api/courses/${id}`);
    },

    createCourse(data) {
        return this.request('/api/courses', {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    updateCourse(id, data) {
        return this.request(`/api/courses/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data),
        });
    },

    deleteCourse(id) {
        return this.request(`/api/courses/${id}`, {
            method: 'DELETE',
        });
    },

    
    enroll(studentId, courseId) {
        return this.request('/api/enrollments', {
            method: 'POST',
            body: JSON.stringify({ studentId, courseId }),
        });
    },

    unenroll(studentId, courseId) {
        return this.request(`/api/enrollments/${studentId}/${courseId}`, {
            method: 'DELETE',
        });
    },
};
