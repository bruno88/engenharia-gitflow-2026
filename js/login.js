const STORAGE_USERS_KEY = 'app_users_db';
const STORAGE_SESSION_KEY = 'app_current_user_email';

/* INICIALIZAÇÃO */
window.addEventListener('DOMContentLoaded', () => {
    checkSession();
});

/* NAVEGAÇÃO ENTRE TELAS DE AUTENTICAÇÃO */
function switchSection(sectionId) {
    const sections = document.querySelectorAll('.card-section');
    sections.forEach(sec => {
        sec.classList.remove('active');
    });

    const target = document.getElementById(sectionId);
    if (target) {
        target.classList.add('active');
    }
}

/* NOTIFICAÇÕES TOAST */
function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerText = message;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out forwards';
        toast.addEventListener('animationend', () => {
            toast.remove();
        });
    }, 3000);
}

/* MÉTODOS DE BANCO DE DADOS (localStorage) */
function getUsers() {
    const users = localStorage.getItem(STORAGE_USERS_KEY);
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
}

function getCurrentUser() {
    const email = localStorage.getItem(STORAGE_SESSION_KEY);
    if (!email) return null;
    const users = getUsers();
    return users.find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
}

function isAdminUser(user) {
    return Boolean(user && user.role === 'admin');
}

/* CONTROLE DE EXIBIÇÃO DO SITE E PERMISSÃO DE ADMIN */
function applyAdminPermissions(user) {
    const adminVehicleSection = document.getElementById('admin-vehicle-section');
    const isAdmin = isAdminUser(user);

    if (adminVehicleSection) {
        adminVehicleSection.style.display = isAdmin ? '' : 'none';
    }
}

function setAuthenticatedView(isAuthenticated, user = null) {
    const appContainer = document.getElementById('app-container');
    const siteContent = document.getElementById('site-content');

    if (isAuthenticated) {
        if (appContainer) appContainer.style.display = 'none';
        if (siteContent) siteContent.style.display = 'block';
        applyAdminPermissions(user);
    } else {
        if (appContainer) appContainer.style.display = '';
        if (siteContent) siteContent.style.display = 'none';
        applyAdminPermissions(null);
    }
}

function enterCarSite(user) {
    setAuthenticatedView(true, user);
}

/* CADASTRO */
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('reg-name').value.trim();
        const email = document.getElementById('reg-email').value.trim().toLowerCase();
        const password = document.getElementById('reg-password').value;
        const roleSelect = document.getElementById('reg-role');
        const role = roleSelect ? roleSelect.value : 'user';

        const users = getUsers();
        const userExists = users.some(user => user.email === email);

        if (userExists) {
            showToast('Este e-mail já está cadastrado!', 'error');
            return;
        }

        const newUser = { name, email, password, role };
        users.push(newUser);
        saveUsers(users);

        const perfilTexto = role === 'admin' ? 'Administrador' : 'Usuário Comum';
        showToast(`Cadastro como ${perfilTexto} realizado! Faça login.`);
        registerForm.reset();
        switchSection('login-section');
    });
}

/* LOGIN -> ENTRA DIRETO NO SITE */
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const email = document.getElementById('login-email').value.trim().toLowerCase();
        const password = document.getElementById('login-password').value;
        const loginRoleSelect = document.getElementById('login-role');
        const selectedRole = loginRoleSelect ? loginRoleSelect.value : 'user';

        const users = getUsers();
        const user = users.find(u => u.email === email && u.password === password);

        if (!user) {
            showToast('E-mail ou senha incorretos!', 'error');
            return;
        }

        const userRole = user.role || 'user';
        if (userRole !== selectedRole) {
            const esperado = userRole === 'admin' ? 'Administrador' : 'Usuário Comum';
            showToast(`Esta conta é do tipo ${esperado}. Selecione a opção correta!`, 'error');
            return;
        }

        localStorage.setItem(STORAGE_SESSION_KEY, user.email);
        showToast(`Bem-vindo, ${user.name}!`);
        loginForm.reset();
        enterCarSite(user);
    });
}

/* BLOQUEIO EXTRA NO ENVIO DO FORMULÁRIO DE VEÍCULO */
const formCadastroVeiculo = document.getElementById('formCadastroVeiculo');
if (formCadastroVeiculo) {
    formCadastroVeiculo.addEventListener('submit', (e) => {
        const currentUser = getCurrentUser();
        if (!isAdminUser(currentUser)) {
            e.preventDefault();
            e.stopImmediatePropagation();
            showToast('Acesso negado: apenas administradores podem cadastrar veículos!', 'error');
        }
    }, true);
}

/* LOGOUT */
function logout() {
    localStorage.removeItem(STORAGE_SESSION_KEY);
    setAuthenticatedView(false, null);
    showToast('Você saiu da sua conta.');
    switchSection('login-section');
}

/* VERIFICAR SESSÃO ATIVA AO RECARREGAR */
function checkSession() {
    const activeUser = getCurrentUser();
    if (activeUser) {
        enterCarSite(activeUser);
    } else {
        setAuthenticatedView(false, null);
        switchSection('login-section');
    }
}