// Funciones de autenticación
const Auth = {
    isLoading: false,

    init() {
        document.querySelectorAll('.tab').forEach(tab => {
            tab.addEventListener('click', (e) => {
                this.switchTab(e.target.dataset.tab);
            });
        });

        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleLogin();
        });

        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleRegister();
        });

        document.getElementById('switch-auth').addEventListener('click', () => {
            const currentTab = document.querySelector('.tab.active').dataset.tab;
            this.switchTab(currentTab === 'login' ? 'register' : 'login');
        });

        document.getElementById('logout-btn').addEventListener('click', () => {
            this.logout();
        });
    },

    switchTab(tabName) {
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');

        document.getElementById('login-form').classList.toggle('hidden', tabName !== 'login');
        document.getElementById('register-form').classList.toggle('hidden', tabName === 'login');

        document.getElementById('switch-text-content').textContent =
            tabName === 'login' ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?';

        document.getElementById('switch-auth').textContent =
            tabName === 'login' ? 'Registrarse' : 'Iniciar Sesión';
    },

    // ======================
    // LOGIN
    // ======================
    async handleLogin() {
        if (this.isLoading) return;
        this.isLoading = true;

        try {
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;

            const response = await API.login(email, password);

            AppState.token = response.token;
            AppState.user = response.user;
            saveAppState();

            this.showScreen('dashboard');
            this.loadDashboardByRole();
        } catch (error) {
            this.showError(error.message || 'Error al iniciar sesión');
        } finally {
            this.isLoading = false;
        }
    },

    // ======================
    // REGISTER (SIN DOBLE LOGIN)
    // ======================
    async handleRegister() {
        if (this.isLoading) return;
        this.isLoading = true;

        try {
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;

            await API.register(email, password);

            const loginResponse = await API.login(email, password);
            AppState.token = loginResponse.token;
            AppState.user = loginResponse.user;
            saveAppState();

            this.showScreen('dashboard');
            this.loadDashboardByRole();
        } catch (error) {
            this.showError(error.message || 'Error al registrar usuario');
        } finally {
            this.isLoading = false;
        }
    },

    // ======================
    // CARGA SEGÚN ROL (UNA SOLA VEZ)
    // ======================
    loadDashboardByRole() {
        if (!AppState.user) return;

        if (AppState.user.role === 'ADMIN') {
            Students.loadStudents();
        } else {
            StudentView.load();
        }
    },

    // ======================
    // CHECK AUTH
    // ======================
    async checkAuth() {
        if (!AppState.token) {
            this.showScreen('login');
            return false;
        }

        try {
            const response = await API.getMe();
            AppState.user = response.user;
            saveAppState();

            this.showScreen('dashboard');
            this.loadDashboardByRole();
            return true;
        } catch {
            this.logout();
            return false;
        }
    },

    logout() {
        AppState.token = null;
        AppState.user = null;
        saveAppState();

        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();

        this.showScreen('login');
    },

    // ======================
    // SOLO UI (NO FETCH)
    // ======================
    showScreen(screenName) {
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        document.getElementById(`${screenName}-screen`).classList.add('active');

        if (screenName === 'dashboard' && AppState.user) {
            document.getElementById('topbar-subtitle').textContent = AppState.user.email;

            const isAdmin = AppState.user.role === 'ADMIN';
            document.getElementById('admin-sidebar').style.display = isAdmin ? 'block' : 'none';
            document.getElementById('student-sidebar').style.display = isAdmin ? 'none' : 'block';

            document.getElementById('topbar-title').textContent =
                isAdmin ? 'Panel de Administración' : 'Mi Perfil';

            document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
            document.getElementById(
                isAdmin ? 'students-section' : 'student-view-section'
            ).classList.add('active');
        }
    },

    showError(message) {
        const container = document.getElementById('message-container');
        container.innerHTML = `
            <div class="message message-error">
                <span>${message}</span>
                <button class="message-close" onclick="this.parentElement.remove()">&times;</button>
            </div>
        `;
        setTimeout(() => container.innerHTML = '', 5000);
    }
};
