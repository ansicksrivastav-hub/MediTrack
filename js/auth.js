const SUPABASE_URL = 'https://jsruksmpcdabmvvriebu.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImpzcnVrc21wY2RhYm12dnJpZWJ1Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODM5MTk0MjgsImV4cCI6MjA5OTQ5NTQyOH0.ueMbapyta876tmfKiKLJKXNesglGGgIjjqS5SRMQZ6U';

const Auth = {
  supabase: null,

  init() {
    this.bindForms();

    if (!window.supabase || !window.supabase.createClient) {
      this.showError('loginError', 'Failed to load authentication service. Please refresh.');
      console.error('Supabase JS not loaded');
      return;
    }

    try {
      this.supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    } catch (e) {
      this.showError('loginError', 'Failed to initialize authentication. Please refresh.');
      console.error('Supabase init error:', e);
      return;
    }

    this.checkSession();
  },

  async checkSession() {
    try {
      const { data: { session } } = await this.supabase.auth.getSession();
      if (session) {
        this.showApp();
      } else {
        this.showAuth();
      }
    } catch (e) {
      console.error('Session check error:', e);
      this.showAuth();
    }
  },

  bindForms() {
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');

    loginForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    registerForm.addEventListener('submit', (e) => {
      e.preventDefault();
      this.handleRegister();
    });

    this.bindToggleLinks();

    document.getElementById('logoutBtn').addEventListener('click', () => {
      this.signOut();
    });
  },

  bindToggleLinks() {
    const showRegister = document.getElementById('showRegister');
    const showLogin = document.getElementById('showLogin');

    if (showRegister) {
      showRegister.addEventListener('click', (e) => {
        e.preventDefault();
        this.showRegisterForm();
      });
    }

    if (showLogin) {
      showLogin.addEventListener('click', (e) => {
        e.preventDefault();
        this.showLoginForm();
      });
    }
  },

  showLoginForm() {
    document.getElementById('loginForm').style.display = 'block';
    document.getElementById('registerForm').style.display = 'none';
    this.clearErrors();
  },

  showRegisterForm() {
    document.getElementById('loginForm').style.display = 'none';
    document.getElementById('registerForm').style.display = 'block';
    this.clearErrors();
  },

  clearErrors() {
    document.querySelectorAll('.auth-error').forEach(el => {
      el.textContent = '';
      el.style.display = 'none';
    });
  },

  showError(elementId, message) {
    const el = document.getElementById(elementId);
    if (el) {
      el.textContent = message;
      el.style.display = 'block';
    }
  },

  setLoading(btnId, loading) {
    const btn = document.getElementById(btnId);
    if (!btn) return;
    if (loading) {
      btn.disabled = true;
      btn.dataset.originalText = btn.textContent;
      btn.textContent = 'Please wait...';
    } else {
      btn.disabled = false;
      btn.textContent = btn.dataset.originalText || btn.textContent;
    }
  },

  async handleLogin() {
    if (!this.supabase) {
      this.showError('loginError', 'Authentication service not ready. Please refresh.');
      return;
    }

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;

    if (!email || !password) {
      this.showError('loginError', 'Please fill in all fields.');
      return;
    }

    this.setLoading('loginBtn', true);
    this.clearErrors();

    const { data, error } = await this.supabase.auth.signInWithPassword({ email, password });

    this.setLoading('loginBtn', false);

    if (error) {
      this.showError('loginError', error.message);
      return;
    }

    this.showApp();
  },

  async handleRegister() {
    if (!this.supabase) {
      this.showError('registerError', 'Authentication service not ready. Please refresh.');
      return;
    }

    const email = document.getElementById('registerEmail').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;

    if (!email || !password || !confirmPassword) {
      this.showError('registerError', 'Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      this.showError('registerError', 'Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      this.showError('registerError', 'Passwords do not match.');
      return;
    }

    this.setLoading('registerBtn', true);
    this.clearErrors();

    const { data, error } = await this.supabase.auth.signUp({ email, password });

    this.setLoading('registerBtn', false);

    if (error) {
      this.showError('registerError', error.message);
      return;
    }

    if (data && data.user && !data.session) {
      this.showError('registerError', 'Account created! Check your email to confirm, then login.');
      this.showLoginForm();
      return;
    }

    this.showApp();
  },

  async signOut() {
    if (this.supabase) {
      await this.supabase.auth.signOut();
    }
    this.showAuth();
  },

  showApp() {
    document.getElementById('authScreen').style.display = 'none';
    document.getElementById('appHeader').style.display = 'flex';
    document.getElementById('appNav').style.display = 'flex';
    document.getElementById('appMain').style.display = 'block';
    document.body.classList.add('app-visible');

    if (typeof App !== 'undefined' && App.init) {
      App.init();
    }
  },

  showAuth() {
    document.getElementById('authScreen').style.display = 'flex';
    document.getElementById('appHeader').style.display = 'none';
    document.getElementById('appNav').style.display = 'none';
    document.getElementById('appMain').style.display = 'none';
    document.body.classList.remove('app-visible');
    this.showLoginForm();
  }
};
