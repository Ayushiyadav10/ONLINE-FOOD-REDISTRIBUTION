// js/script.js
// Landing page interactions: mobile menu, playcards/platform cards, auth modal (login/signup).
// Loaded with defer from index.html

document.addEventListener('DOMContentLoaded', function () {
  // Helpers
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* MOBILE MENU */
  const menuButton = $('#mobile-menu-button');
  const mobileMenu = $('#mobile-menu');
  const iconOpen = $('#icon-open');
  const iconClose = $('#icon-close');

  if (menuButton && mobileMenu) {
    function toggleMobileMenu(force) {
      const open = !mobileMenu.hasAttribute('hidden');
      const target = (typeof force === 'boolean') ? force : !open;
      if (target) {
        mobileMenu.removeAttribute('hidden');
        menuButton.setAttribute('aria-expanded', 'true');
        iconOpen.classList.add('hidden');
        iconClose.classList.remove('hidden');
      } else {
        mobileMenu.setAttribute('hidden', '');
        menuButton.setAttribute('aria-expanded', 'false');
        iconOpen.classList.remove('hidden');
        iconClose.classList.add('hidden');
      }
    }
    menuButton.addEventListener('click', () => toggleMobileMenu());
    menuButton.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleMobileMenu(); } });
    document.addEventListener('click', (e) => {
      if (!mobileMenu.contains(e.target) && !menuButton.contains(e.target)) {
        if (!mobileMenu.hasAttribute('hidden')) toggleMobileMenu(false);
      }
    });
  }

  /* PLAYCARDS & PLATFORM CARDS - keyboard accessible, toggle aria-pressed/demo animation */
  $$('.playcard').forEach(card => {
    card.addEventListener('click', () => {
      const pressed = card.getAttribute('aria-pressed') === 'true';
      card.setAttribute('aria-pressed', (!pressed).toString());
      if (typeof card.animate === 'function') {
        card.animate([
          { transform: 'translateY(-10px) scale(1.02)' },
          { transform: 'translateY(-6px) scale(1.01)' },
          { transform: 'translateY(-10px) scale(1.02)' }
        ], { duration: 280, easing: 'ease-out' });
      }
    });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
  });

  $$('.platform-card').forEach(card => {
    card.addEventListener('click', () => {
      const active = card.classList.toggle('active');
      if (typeof card.animate === 'function') {
        card.animate([
          { transform: active ? 'translateY(-10px) scale(1.02)' : 'translateY(0)' },
          { transform: active ? 'translateY(-6px) scale(1.01)' : 'translateY(0)' }
        ], { duration: 240, easing: 'ease-out' });
      }
    });
    card.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); card.click(); } });
  });

  /* AUTH MODAL - login/signup demo flow with role selection and visible role buttons */
  const authBackdrop = $('#auth-modal-backdrop');
  const authModal = $('#auth-modal');
  const openAuthButtons = Array.from(document.querySelectorAll('.open-auth-modal'));
  const quickSignup = $('#quick-signup');
  const quickLogin = $('#quick-login');
  const mobileSignup = $('#mobile-signup');
  const mobileLogin = $('#mobile-login');
  const ctaSignup = $('#cta-signup');
  const ctaLogin = $('#cta-login');

  const modeLoginBtn = $('#mode-login');
  const modeSignupBtn = $('#mode-signup');
  const loginForm = $('#login-form');
  const signupForm = $('#signup-form');
  const authClose = $('#auth-close');

  // Role option elements
  const roleOptions = Array.from(document.querySelectorAll('.role-option'));
  const roleInputs = Array.from(document.getElementsByName('auth-role'));

  let lastFocused = null;

  // Initialize role UI (mark selected based on checked radio)
  function syncRoleUIFromRadios() {
    const checked = roleInputs.find(r => r.checked);
    roleOptions.forEach(el => {
      if (el.getAttribute('data-role') === (checked ? checked.value : 'donor')) {
        el.classList.add('selected');
      } else {
        el.classList.remove('selected');
      }
    });
  }
  syncRoleUIFromRadios();

  // Toggle role when clicking role-option or keyboard
  roleOptions.forEach(opt => {
    opt.addEventListener('click', () => {
      const role = opt.getAttribute('data-role');
      // set the corresponding radio
      roleInputs.forEach(r => r.checked = (r.value === role));
      syncRoleUIFromRadios();
      // focus for accessibility
      opt.focus();
    });
    opt.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        opt.click();
      }
    });
  });

  // Programmatic open modal
  function openAuthModal(initialMode = 'login', role = 'donor') {
    lastFocused = document.activeElement;
    // set role radio
    roleInputs.forEach(r => r.checked = (r.value === role));
    syncRoleUIFromRadios();
    // set mode
    if (initialMode === 'signup') showSignup();
    else showLogin();
    authBackdrop.classList.remove('hidden');
    setTimeout(() => {
      const first = authModal.querySelector(initialMode === 'signup' ? '#signup-name' : '#login-email');
      if (first) first.focus();
    }, 120);
    document.body.style.overflow = 'hidden';
  }

  function closeAuthModal() {
    authBackdrop.classList.add('hidden');
    document.body.style.overflow = '';
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
  }

  function showLogin() {
    loginForm.classList.remove('hidden');
    signupForm.classList.add('hidden');
    modeLoginBtn.classList.add('bg-white/3');
    modeSignupBtn.classList.remove('bg-white/3');
    // update accessible label
    $('#auth-title').textContent = 'Sign in to your account';
    $('#auth-sub').textContent = 'Choose whether you are a Donor or an NGO and sign in.';
  }

  function showSignup() {
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
    modeSignupBtn.classList.add('bg-white/3');
    modeLoginBtn.classList.remove('bg-white/3');
    $('#auth-title').textContent = 'Create a new account';
    $('#auth-sub').textContent = 'Sign up as a Donor or NGO to start contributing.';
  }

  // Attach open handlers
  openAuthButtons.forEach(btn => btn.addEventListener('click', (e) => {
    const role = btn.getAttribute('data-role') || 'donor';
    openAuthModal('login', role);
  }));
  if (quickSignup) quickSignup.addEventListener('click', () => openAuthModal('signup', 'donor'));
  if (quickLogin) quickLogin.addEventListener('click', () => openAuthModal('login', 'donor'));
  if (mobileSignup) mobileSignup.addEventListener('click', () => openAuthModal('signup', 'donor'));
  if (mobileLogin) mobileLogin.addEventListener('click', () => openAuthModal('login', 'donor'));
  if (ctaSignup) ctaSignup.addEventListener('click', () => openAuthModal('signup', 'donor'));
  if (ctaLogin) ctaLogin.addEventListener('click', () => openAuthModal('login', 'donor'));

  // Mode toggle buttons
  if (modeLoginBtn) modeLoginBtn.addEventListener('click', showLogin);
  if (modeSignupBtn) modeSignupBtn.addEventListener('click', showSignup);

  // Switch-to-signup / switch-to-login quick buttons in form footers
  const switchToSignup = $('#switch-to-signup');
  const switchToLogin = $('#switch-to-login');
  if (switchToSignup) switchToSignup.addEventListener('click', () => showSignup());
  if (switchToLogin) switchToLogin.addEventListener('click', () => showLogin());

  // Close handlers
  if (authClose) authClose.addEventListener('click', closeAuthModal);
  if (authBackdrop) authBackdrop.addEventListener('click', (e) => { if (e.target === authBackdrop) closeAuthModal(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !authBackdrop.classList.contains('hidden')) closeAuthModal(); });

  // Demo submit handlers -> redirect to donor.html or ngo.html
 if (loginForm) loginForm.addEventListener('submit', async (e) => {

  
  e.preventDefault();

  const email = document.getElementById("login-email").value;
  const password = document.getElementById("login-password").value;

  const res = await fetch("http://localhost:5000/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await res.json();
if (res.ok) {

  // SAVE USER IN BROWSER
  localStorage.setItem("user", JSON.stringify({
    name: data.name,
    email: data.email,
    role: data.role
  }));

  closeAuthModal();

  if (data.role === "donor") {
    window.location.href = "donor.html";
  } else {
    window.location.href = "ngo.html";
  }
}

 else {
    alert(data.message);
  }
});


 if (signupForm) signupForm.addEventListener('submit', async (e) => {
  e.preventDefault();

  const name = document.getElementById("signup-name").value;
  const email = document.getElementById("signup-email").value;
  const password = document.getElementById("signup-password").value;
  const role = document.querySelector('input[name="auth-role"]:checked').value;

  const res = await fetch("http://localhost:5000/auth/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, email, password, role })
  });

  const data = await res.json();

  if (res.ok) {
    alert("Account created! Please login now.");
  } else {
    alert(data.message);
  }
});




});
