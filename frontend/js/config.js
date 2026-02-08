const CONFIG = {
    API_URL: 'http://localhost:5000',
    // API_URL: import.meta.env?.VITE_API_URL || 'http://localhost:5000',
};


const AppState = {
    user: null,
    token: null,
    currentSection: 'students',
    editingStudentId: null,
    deletingStudentId: null,
    currentStudent: null, 
};


function initAppState() {
    const savedToken = localStorage.getItem('token');
    const savedUser = localStorage.getItem('user');
    
    if (savedToken) {
        AppState.token = savedToken;
    }
    
    if (savedUser) {
        try {
            AppState.user = JSON.parse(savedUser);
            
            // Log del usuario cargado desde localStorage
            console.log('=== USUARIO CARGADO DESDE LOCALSTORAGE ===');
            console.log('Usuario:', AppState.user);
            console.log('Email:', AppState.user?.email);
            console.log('Rol:', AppState.user?.role);
            console.log('ID:', AppState.user?.id);
            console.log('Token presente:', !!AppState.token);
            console.log('==========================================');
        } catch (e) {
            console.error('Error al parsear usuario desde localStorage:', e);
        }
    } else {
        console.log('No hay usuario guardado en localStorage');
    }
}


function saveAppState() {
    if (AppState.token) {
        localStorage.setItem('token', AppState.token);
    } else {
        localStorage.removeItem('token');
    }
    
    if (AppState.user) {
        localStorage.setItem('user', JSON.stringify(AppState.user));
        console.log('Estado guardado en localStorage - Usuario:', AppState.user);
    } else {
        localStorage.removeItem('user');
        console.log('Usuario eliminado de localStorage');
    }
}


initAppState();
