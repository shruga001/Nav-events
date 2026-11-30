/* ==========================================================================
   Momentra — Role-based Event Planning Platform
   Single-file vanilla JS app (HTML/CSS/JS only, deployable on Vercel).
   Persists data to localStorage. Client-side routing via hash fragments.
   ========================================================================== */

const STORAGE_KEY = 'navevents_data';
const ROUTES = ['home', 'dashboard', 'events', 'guests', 'vendors', 'tasks', 'reports', 'profile', 'login'];
const ROLES = ['admin', 'intern', 'junior_volunteer', 'senior_volunteer'];
const DEMO_USERS = [
  { id: 'usr-demo-admin', name: 'Alex Rivera', email: 'admin@navevents.demo', passwordHash: '3eb3fe66b31e3b4d10fa70b5cad49c7112294af6ae4e476a1c405155d45aa121', role: 'admin', avatar: 'AR' },
  { id: 'usr-demo-intern', name: 'Ivy Chen', email: 'intern@navevents.demo', passwordHash: '207f9b2933fd906c2f438ef0cb1de9b002eae3a829a0a0f878b272a1e11c34a6', role: 'intern', avatar: 'IC' },
  { id: 'usr-demo-junior', name: 'Jordan Lee', email: 'junior@navevents.demo', passwordHash: '198d5f9c864500c06e7b6f07ac418d56207ba9690ffb01a922068511b097e036', role: 'junior_volunteer', avatar: 'JL' },
  { id: 'usr-demo-senior', name: 'Sam Rivera', email: 'senior@navevents.demo', passwordHash: 'd79b645a2a98134791b7d095f61aaae4c2c70e232f42fb345d081677b2b4f0b8', role: 'senior_volunteer', avatar: 'SR' },
];
const DEMO_ADMIN = DEMO_USERS[0];

/* ---------------- Default seed data ---------------- */
const SEED_DATA = {
  user: null,
  users: DEMO_USERS,
  events: [
    {
      id: 'evt-101',
      title: 'Spring Product Launch',
      venue: 'Grand Ballroom, City Center',
      date: '2026-05-14',
      status: 'confirmed',
      guests: 120,
      budget: 45000,
      description: 'Annual spring product launch for key partners and press.',
    },
    {
      id: 'evt-102',
      title: 'Tech Summit 2026',
      venue: 'Convention Hall A',
      date: '2026-07-22',
      status: 'pending',
      guests: 300,
      budget: 85000,
      description: 'Regional technology summit with guest speakers and workshops.',
    },
    {
      id: 'evt-103',
      title: 'Charity Gala Dinner',
      venue: 'Riverside Hotel',
      date: '2026-09-05',
      status: 'draft',
      guests: 80,
      budget: 22000,
      description: 'Fundraising dinner for local education initiatives.',
    },
    {
      id: 'evt-104',
      title: 'Developer Workshop',
      venue: 'Co-working Hub East',
      date: '2026-04-10',
      status: 'completed',
      guests: 45,
      budget: 6500,
      description: 'Hands-on full-stack developer workshop.',
    },
  ],
  guests: [
    { id: 'gst-1', name: 'Maya Patel', email: 'maya@example.com', eventId: 'evt-101', rsvp: 'confirmed', plusOne: false },
    { id: 'gst-2', name: 'James Okafor', email: 'james@example.com', eventId: 'evt-101', rsvp: 'pending', plusOne: true },
    { id: 'gst-3', name: 'Sofia Mendez', email: 'sofia@example.com', eventId: 'evt-102', rsvp: 'confirmed', plusOne: false },
    { id: 'gst-4', name: 'Liam Chen', email: 'liam@example.com', eventId: 'evt-102', rsvp: 'draft', plusOne: false },
    { id: 'gst-5', name: 'Aisha Rahman', email: 'aisha@example.com', eventId: 'evt-103', rsvp: 'pending', plusOne: true },
  ],
  vendors: [
    { id: 'ven-1', name: 'Bloom & Stem Florists', contact: 'Priya Nair', phone: '+1 555-0142', email: 'priya@bloomstem.example', service: 'Floral Decor', status: 'confirmed', eventId: 'evt-101' },
    { id: 'ven-2', name: 'Catering Co.', contact: 'Derek Wu', phone: '+1 555-0188', email: 'derek@cateringco.example', service: 'Catering', status: 'pending', eventId: 'evt-101' },
    { id: 'ven-3', name: 'SoundRise AV', contact: 'Tina Brooks', phone: '+1 555-0210', email: 'tina@soundrise.example', service: 'Audio/Visual', status: 'confirmed', eventId: 'evt-102' },
  ],
  tasks: [
    { id: 'tsk-1', title: 'Finalize venue contract', eventId: 'evt-101', status: 'completed', due: '2026-04-20', owner: 'Alex Rivera' },
    { id: 'tsk-2', title: 'Send guest invitations', eventId: 'evt-101', status: 'completed', due: '2026-04-25', owner: 'Alex Rivera' },
    { id: 'tsk-3', title: 'Confirm catering menu', eventId: 'evt-101', status: 'pending', due: '2026-05-01', owner: 'Maya Patel' },
    { id: 'tsk-4', title: 'Book AV equipment', eventId: 'evt-102', status: 'draft', due: '2026-07-10', owner: 'James Okafor' },
    { id: 'tsk-5', title: 'Design event signage', eventId: 'evt-103', status: 'draft', due: '2026-08-20', owner: 'Sofia Mendez' },
  ],
};

/* ---------------- State ---------------- */
let state = {
  user: null,
  events: [],
  guests: [],
  vendors: [],
  tasks: [],
};

let currentRoute = 'login';

const hasRole = (roles, user = state.user) => Boolean(user && roles.includes(user.role));
const canManageEvents = (user = state.user) => hasRole(['admin', 'senior_volunteer'], user);
const canManageGuests = (user = state.user) => hasRole(['admin', 'junior_volunteer', 'senior_volunteer'], user);
const canManageVendors = (user = state.user) => hasRole(['admin', 'senior_volunteer'], user);
const canManageTasks = (user = state.user) => hasRole(['admin', 'junior_volunteer', 'senior_volunteer'], user);
const canViewReports = (user = state.user) => hasRole(['admin', 'senior_volunteer'], user);
const pageHref = (route) => route === 'home' ? 'index.html' : `${route}.html`;

function getVisibleEvents() {
  if (!state.user || state.user.role !== 'guest') return state.events;
  const assignedEventIds = new Set(state.guests
    .filter(guest => (guest.email || '').toLowerCase() === (state.user.email || '').toLowerCase())
    .map(guest => guest.eventId));
  return state.events.filter(event => assignedEventIds.has(event.id));
}

/* ---------------- Storage ---------------- */
function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      state = {
        ...SEED_DATA,
        ...parsed,
        users: Array.isArray(parsed.users) ? mergeDemoUsers(parsed.users) : [...DEMO_USERS],
        events: Array.isArray(parsed.events) ? parsed.events : SEED_DATA.events,
        guests: Array.isArray(parsed.guests) ? parsed.guests : SEED_DATA.guests,
        vendors: Array.isArray(parsed.vendors) ? parsed.vendors : SEED_DATA.vendors,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : SEED_DATA.tasks,
        user: null,
      };
      // Derive the active user's role from the account record instead of trusting a
      // separately stored session object that can be edited in developer tools.
      const savedSession = parsed.user && typeof parsed.user === 'object' ? parsed.user : null;
      const activeAccount = savedSession && state.users.find(account => account.id === savedSession.id && account.email === savedSession.email);
      state.user = activeAccount ? {
        id: activeAccount.id,
        name: activeAccount.name,
        email: activeAccount.email,
        role: activeAccount.role,
        avatar: activeAccount.avatar,
      } : null;
      return;
    }
  } catch (e) {
    console.warn('Failed to load state', e);
  }
  state = JSON.parse(JSON.stringify(SEED_DATA));
  state.user = null;
  saveState();
}

function mergeDemoUsers(savedUsers) {
  const accounts = new Map(DEMO_USERS.map(account => [account.email.toLowerCase(), account]));
  savedUsers.forEach(account => {
    if (!account || typeof account.email !== 'string' || typeof account.passwordHash !== 'string') return;
    const email = account.email.trim().slice(0, 254).toLowerCase();
    if (!email.includes('@') || email === DEMO_ADMIN.email || !/^[a-f0-9]{64}$/i.test(account.passwordHash)) return;
    const name = typeof account.name === 'string' ? account.name.trim().slice(0, 100) : '';
    if (!name) return;
    const id = typeof account.id === 'string' && /^[a-z0-9_-]{1,100}$/i.test(account.id) ? account.id : `usr-${crypto.randomUUID()}`;
    const role = ROLES.includes(account.role) ? account.role : 'intern';
    const passwordSalt = typeof account.passwordSalt === 'string' && /^[a-f0-9]{32}$/i.test(account.passwordSalt) ? account.passwordSalt : undefined;
    const normalized = {
      id, name, email, passwordHash: account.passwordHash.toLowerCase(), role,
      avatar: name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase(),
      ...(passwordSalt ? { passwordSalt } : {}),
    };
    accounts.set(email, normalized);
  });
  accounts.set(DEMO_ADMIN.email, DEMO_ADMIN);
  return Array.from(accounts.values());
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.warn('Unable to save Momentra data in this browser', e);
    return false;
  }
}

function resetState() {
  state = JSON.parse(JSON.stringify(SEED_DATA));
  saveState();
}

/* ---------------- Helpers ---------------- */
function $ (sel, ctx = document) { return ctx.querySelector(sel); }
function $$ (sel, ctx = document) { return Array.from(ctx.querySelectorAll(sel)); }

function fmtDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso + 'T00:00:00');
  return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function fmtMoney(n) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0 }).format(Number(n) || 0);
}

async function legacyPasswordHash(password) {
  const bytes = new TextEncoder().encode(password);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPassword(password, salt = crypto.getRandomValues(new Uint8Array(16))) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 310000 }, key, 256);
  const hash = Array.from(new Uint8Array(bits), byte => byte.toString(16).padStart(2, '0')).join('');
  return { salt: Array.from(salt, byte => byte.toString(16).padStart(2, '0')).join(''), hash };
}

async function verifyPassword(account, password) {
  if (account.passwordSalt && /^[a-f0-9]{32}$/i.test(account.passwordSalt)) {
    const salt = new Uint8Array(account.passwordSalt.match(/.{2}/g).map(byte => parseInt(byte, 16)));
    return (await hashPassword(password, salt)).hash === account.passwordHash;
  }
  // Existing demo accounts use a legacy hash and are upgraded after a valid sign in.
  return account.passwordHash === await legacyPasswordHash(password);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text === null || text === undefined ? '' : text;
  return div.innerHTML;
}

function statusBadgeClass(status) {
  const allowed = ['draft', 'pending', 'confirmed', 'completed', 'cancelled', ...ROLES];
  const normalized = typeof status === 'string' ? status.toLowerCase() : 'draft';
  return `badge badge--${allowed.includes(normalized) ? normalized : 'draft'}`;
}

function roleLabel(role) {
  return ({
    admin: 'Admin',
    intern: 'Intern',
    junior_volunteer: 'Junior Volunteer',
    senior_volunteer: 'Senior Volunteer',
  })[role] || 'Team member';
}

/* ---------------- Navigation / Routing ---------------- */
function navigate(route) {
  if (!ROUTES.includes(route)) route = 'home';
  route = guardRouteAccess(route);
  if (window.location.pathname.toLowerCase().endsWith(pageHref(route).toLowerCase())) {
    currentRoute = route;
    render();
    return;
  }
  window.location.assign(pageHref(route));
}

function getPageRoute() {
  const file = window.location.pathname.split('/').pop().toLowerCase();
  const page = file.replace(/\.html$/, '');
  return page === 'index' || !page ? 'home' : page;
}

function initializePageRoute() {
  const requestedRoute = getPageRoute();
  const route = ROUTES.includes(requestedRoute) ? guardRouteAccess(requestedRoute) : 'home';
  if (route !== requestedRoute) {
    window.location.replace(pageHref(route));
    return false;
  }
  currentRoute = route;
  return true;
}

function guardRouteAccess(route) {
  if (route === 'login') return 'login';
  if (!state.user) return 'login';
  if (route === 'reports' && !canViewReports()) return 'dashboard';
  if (state.user.role === 'guest' && ['guests', 'vendors', 'tasks'].includes(route)) return 'events';
  return route;
}

function setupRouter() {
}

/* ---------------- Auth UI ---------------- */
function updateAuthUI() {
  const user = state.user;
  const btnUser = $('#btn-user');
  const avatar = $('#avatar-initial');
  const userLabel = $('#user-label');
  const btnNew = $('#btn-new-event');
  const menuUserName = $('#menu-user-name');
  const menuRole = $('#menu-user-role');
  const menuSettings = $('#menu-item-settings');
  const btnLogout = $('#btn-logout');
  const navLinks = $$('.nav-link');
  if (!user) {
    avatar.textContent = '?';
    userLabel.textContent = 'Sign in';
    btnNew.style.display = 'none';
    navLinks.forEach(link => { link.style.display = 'none'; });
    if (menuUserName) menuUserName.textContent = 'Signed out';
    if (menuRole) menuRole.textContent = 'Guest';
    if (menuSettings) menuSettings.style.display = 'none';
    if (btnLogout) btnLogout.style.display = 'none';
    return;
  }

  // role-based nav visibility
  const isAdmin = user.role === 'admin';
  const canPlan = canManageEvents(user);

  $$('[data-role="admin-only"]').forEach(el => (el.style.display = isAdmin ? '' : 'none'));
  $$('[data-role="planner-plus"]').forEach(el => (el.style.display = canPlan ? '' : 'none'));

  navLinks.forEach(link => {
    const r = link.getAttribute('data-route');
    link.classList.toggle('active', r === currentRoute);
    // Reports are reserved for admins and senior volunteers.
    if (r === 'reports' && !canViewReports(user)) link.style.display = 'none';
    else link.style.display = '';
  });

  if (user) {
    avatar.textContent = user.avatar || '?';
    userLabel.textContent = user.name;
    btnUser.setAttribute('aria-expanded', 'false');
    btnNew.style.display = canManageEvents(user) ? 'inline-flex' : 'none';
    btnNew.disabled = !canManageEvents(user);
    if (menuUserName) menuUserName.textContent = user.name;
    if (menuRole) {
      menuRole.textContent = roleLabel(user.role);
      menuRole.className = 'badge ' + statusBadgeClass(user.role);
    }
    if (menuSettings) menuSettings.style.display = isAdmin ? '' : 'none';
    if (btnLogout) btnLogout.style.display = '';
  }
}

function toggleUserMenu() {
  const menu = $('#user-menu');
  if (!menu) return;
  const expanded = $('#btn-user').getAttribute('aria-expanded') === 'true';
  $('#btn-user').setAttribute('aria-expanded', String(!expanded));
  menu.hidden = expanded;
}

document.addEventListener('click', (e) => {
  const menu = $('#user-menu');
  const btn = $('#btn-user');
  if (!menu || !btn) return;
  if (!btn.contains(e.target) && !menu.contains(e.target)) {
    btn.setAttribute('aria-expanded', 'false');
    menu.hidden = true;
  }
});

function setupMobileNavigation() {
  const toggle = $('#nav-toggle');
  const menu = $('#nav-menu');
  if (!toggle || !menu) return;
  const closeMenu = () => {
    menu.classList.remove('open');
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  };
  toggle.addEventListener('click', () => {
    const isOpen = menu.classList.toggle('open');
    toggle.setAttribute('aria-expanded', String(isOpen));
    toggle.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  });
  menu.addEventListener('click', (event) => {
    if (event.target.closest('[data-route]')) closeMenu();
  });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 768) closeMenu();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  $('#btn-user')?.addEventListener('click', () => {
    if (!state.user) {
      navigate('login');
      return;
    }
    toggleUserMenu();
  });
  $('#btn-new-event')?.addEventListener('click', () => openEventModal());
  $$('[data-route]').forEach(link => {
    const route = link.dataset.route;
    if (ROUTES.includes(route)) link.href = pageHref(route);
  });
});

/* ---------------- Rendering: Pages ---------------- */
function render() {
  const container = $('#content');
  container.innerHTML = '';
  updateAuthUI();

  const user = state.user;
  if (!user) {
    document.body.classList.add('auth-page');
    renderLogin(container);
    return;
  }
  document.body.classList.remove('auth-page');

  switch (currentRoute) {
    case 'home':
      renderHome(container);
      break;
    case 'dashboard':
      renderDashboard(container);
      break;
    case 'events':
      renderEvents(container);
      break;
    case 'guests':
      renderGuests(container);
      break;
    case 'vendors':
      renderVendors(container);
      break;
    case 'tasks':
      renderTasks(container);
      break;
    case 'reports':
      renderReports(container);
      break;
    case 'profile':
      renderProfile(container);
      break;
    default:
      renderHome(container);
  }
}

/* ---------- Login ---------- */
function renderLogin(container) {
  document.body.classList.add('auth-page');
  container.innerHTML = `
    <section class="login-page">
      <aside class="auth-visual" aria-label="Momentra event planning">
        <a class="auth-wordmark" href="/index.html"><span class="brand-mark">M</span> Momentra</a>
        <div class="auth-visual-copy"><span class="auth-eyebrow">MAKE ROOM FOR WHAT MATTERS</span><h1>Great events<br />start with a<br /><em>little wonder.</em></h1><p>Bring your people, plans, and possibilities together in one thoughtful space.</p></div>
        <div class="auth-glass-card glass-card-one"><span class="glass-card-label">NEXT GATHERING</span><strong>Spring launch</strong><span>Design the moment · 14 Feb</span></div>
        <div class="auth-glass-card glass-card-two"><span class="glass-dot"></span><span>Every detail, in good hands</span></div>
        <span class="auth-orb auth-orb-one"></span><span class="auth-orb auth-orb-two"></span>
        <div class="auth-visual-foot"><span>PLAN WITH INTENTION</span><span>01 / 04</span></div>
      </aside>
      <div class="auth-panel">
        <div class="login-card" id="auth-card">
        <a href="/index.html" class="auth-mobile-brand"><span class="brand-mark">M</span><span>Momentra</span></a>
        <span class="auth-eyebrow auth-panel-eyebrow">YOUR EVENT SPACE</span>
        <h2 id="auth-heading">Welcome back</h2>
        <p class="auth-description" id="auth-description">Sign in to pick up where your plans left off.</p>
        <div class="auth-tabs" role="tablist" aria-label="Choose sign in or sign up"><span class="auth-tab-indicator"></span><button class="auth-tab active" type="button" role="tab" aria-selected="true" data-auth-mode="signin">Sign in</button><button class="auth-tab" type="button" role="tab" aria-selected="false" data-auth-mode="signup">Create account</button></div>
        <p class="auth-error" id="auth-error" role="alert" hidden></p>
        <form id="login-form">
          <div class="field signup-only" hidden><label for="login-name">Your name</label><input id="login-name" maxlength="100" placeholder="How should we call you?" autocomplete="name" /></div>
          <div class="field">
            <label for="login-email">Email address</label>
            <input type="email" id="login-email" maxlength="254" placeholder="you@company.com" autocomplete="email" required />
          </div>
          <div class="field"><label for="login-password">Password</label><input type="password" id="login-password" placeholder="Your password" autocomplete="current-password" required minlength="8" maxlength="128" /></div>
          <button class="btn btn-primary btn-block auth-submit" id="btn-login" type="submit"><span>Sign in</span><span aria-hidden="true">↗</span></button>
        </form>
        <div class="login-footer"><details class="demo-credentials"><summary>Explore with a demo account</summary><ul><li><span>Admin</span><code>admin@navevents.demo · Admin123!</code></li><li><span>Intern</span><code>intern@navevents.demo · Intern123!</code></li><li><span>Junior volunteer</span><code>junior@navevents.demo · Junior123!</code></li><li><span>Senior volunteer</span><code>senior@navevents.demo · Senior123!</code></li></ul></details><p>Accounts on this demo are saved in this browser.</p></div>
        <div class="auth-legal">By continuing, you agree to make every gathering a little more memorable.</div>
        </div>
      </div>
    </section>
  `;
  let mode = 'signin';
  $$('[data-auth-mode]').forEach(tab => tab.addEventListener('click', () => {
    mode = tab.dataset.authMode;
    $$('[data-auth-mode]').forEach(item => {
      item.classList.toggle('active', item === tab);
      item.setAttribute('aria-selected', String(item === tab));
    });
    $('#auth-card').classList.toggle('mode-signup', mode === 'signup');
    $('#auth-heading').textContent = mode === 'signup' ? 'Let’s make something memorable' : 'Welcome back';
    $('#auth-description').textContent = mode === 'signup' ? 'Create your space and join the planning team.' : 'Sign in to pick up where your plans left off.';
    $('.signup-only').hidden = mode !== 'signup';
    $('#login-name').required = mode === 'signup';
    $('#login-password').autocomplete = mode === 'signup' ? 'new-password' : 'current-password';
    $('#login-password').minLength = mode === 'signup' ? 12 : 8;
    $('#login-password').maxLength = 128;
    $('#login-password').placeholder = mode === 'signup' ? 'At least 12 characters' : 'Your password';
    $('#btn-login').querySelector('span').textContent = mode === 'signup' ? 'Join the team' : 'Sign in';
    $('#auth-error').hidden = true;
  }));
  $('#login-form').addEventListener('submit', async (event) => {
    event.preventDefault();
    const email = $('#login-email').value.trim().toLowerCase();
    const password = $('#login-password').value;
    const error = $('#auth-error');
    if (mode === 'signup') {
      if (state.users.some(account => account.email.toLowerCase() === email)) {
        error.textContent = 'An account with this email already exists.';
        error.hidden = false;
        return;
      }
      const name = $('#login-name').value.trim();
      const credentials = await hashPassword(password);
      const account = { id: `usr-${crypto.randomUUID()}`, name, email, passwordSalt: credentials.salt, passwordHash: credentials.hash, role: 'intern', avatar: name.split(/\s+/).map(part => part[0]).join('').slice(0, 2).toUpperCase() };
      state.users.push(account);
      state.user = { id: account.id, name: account.name, email: account.email, role: account.role, avatar: account.avatar };
    } else {
      const account = state.users.find(item => item.email.toLowerCase() === email);
      if (!account || !(await verifyPassword(account, password))) {
        error.textContent = 'Email or password is incorrect.';
        error.hidden = false;
        return;
      }
      if (!account.passwordSalt) {
        const credentials = await hashPassword(password);
        account.passwordSalt = credentials.salt;
        account.passwordHash = credentials.hash;
      }
      state.user = { id: account.id, name: account.name, email: account.email, role: account.role, avatar: account.avatar };
    }
    saveState();
    navigate('dashboard');
  });
}

/* ---------- Dashboard ---------- */
function renderDashboard(container) {
  const user = state.user;
  const visibleEvents = getVisibleEvents();
  const visibleEventIds = new Set(visibleEvents.map(event => event.id));
  const visibleGuests = state.guests.filter(guest => visibleEventIds.has(guest.eventId));
  const visibleVendors = state.vendors.filter(vendor => visibleEventIds.has(vendor.eventId));
  const visibleTasks = state.tasks.filter(task => visibleEventIds.has(task.eventId));
  const totalEvents = visibleEvents.length;
  const totalGuests = visibleGuests.length;
  const totalVendors = visibleVendors.length;
  const totalTasks = visibleTasks.length;
  const completedTasks = visibleTasks.filter(t => t.status === 'completed').length;
  const pendingTasks = visibleTasks.filter(t => t.status === 'pending').length;
  const totalBudget = visibleEvents.reduce((s, e) => s + (Number(e.budget) || 0), 0);
  const confirmedEvents = visibleEvents.filter(e => e.status === 'confirmed').length;

  const upcomingEvents = [...visibleEvents].filter(event => event.date >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5);

  const openTasks = visibleTasks.filter(t => t.status !== 'completed').slice(0, 5);

  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Dashboard</span>
        <h1>Overview</h1>
        <p>At-a-glance view of your events, guests, vendors, budgets, and task progress.</p>
      </div>

      <div class="stat-grid">
        <div class="stat-tile">
          <span class="stat-value">${totalEvents}</span>
          <span class="stat-label">Total events</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${confirmedEvents}</span>
          <span class="stat-label">Confirmed events</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${totalGuests}</span>
          <span class="stat-label">Guest records</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${totalVendors}</span>
          <span class="stat-label">Vendors</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${fmtMoney(totalBudget)}</span>
          <span class="stat-label">Combined budget</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${completedTasks}/${totalTasks}</span>
          <span class="stat-label">Tasks completed</span>
        </div>
      </div>

      <div class="grid grid-cols-2">
        <div class="card card-compact">
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-md);">
              <h3 class="card-title">Upcoming events</h3>
              ${canManageEvents(user)
                ? `<button class="btn btn-outline btn-sm" id="dash-new-event">New Event</button>`
                : ''}
            </div>
            <div class="upcoming-list" id="dash-upcoming"></div>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:var(--sp-md);">
              <h3 class="card-title">Open tasks</h3>
              ${canManageTasks(user)
                ? `<button class="btn btn-outline btn-sm" id="dash-new-task">New Task</button>`
                : ''}
            </div>
            <div id="dash-tasks"></div>
          </div>
        </div>
      </div>

      <div class="card card-compact" style="margin-top:var(--sp-lg);">
        <div class="card-body">
          <h3 class="card-title">Task progress</h3>
          <div style="display:flex;gap:var(--sp-lg);margin-top:var(--sp-md);">
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;font-size:var(--caption);margin-bottom:var(--sp-xs);">
                <span>Completed</span>
                <span>${completedTasks}</span>
              </div>
              <div style="background:var(--color-surface-strong);height:8px;border-radius:4px;overflow:hidden;">
                <div style="background:var(--color-success);height:100%;width:${totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0}%;"></div>
              </div>
            </div>
            <div style="flex:1;">
              <div style="display:flex;justify-content:space-between;font-size:var(--caption);margin-bottom:var(--sp-xs);">
                <span>Pending</span>
                <span>${pendingTasks}</span>
              </div>
              <div style="background:var(--color-surface-strong);height:8px;border-radius:4px;overflow:hidden;">
                <div style="background:var(--color-muted);height:100%;width:${totalTasks ? Math.round((pendingTasks / totalTasks) * 100) : 0}%;"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  const upcomingList = $('#dash-upcoming');
  upcomingList.innerHTML = upcomingEvents.map(ev => `
    <div class="upcoming-item" style="cursor:default;">
      <div class="avatar">${escapeHtml(ev.title.charAt(0))}</div>
      <div class="info">
        <h4>${escapeHtml(ev.title)}</h4>
        <p>${fmtDate(ev.date)} &middot; ${escapeHtml(ev.status)}</p>
      </div>
    </div>
  `).join('') || '<p class="caption" style="color:var(--color-body-strong);">No upcoming events.</p>';

  const taskList = $('#dash-tasks');
  taskList.innerHTML = openTasks.map(t => {
    const ev = state.events.find(e => e.id === t.eventId);
    return `
      <div class="task-item" style="cursor:default;">
        <div class="task-checkbox" aria-label="Toggle task completion" role="checkbox" aria-checked="${t.status === 'completed'}" tabindex="0"></div>
        <div class="info" style="flex:1;">
          <h4>${escapeHtml(t.title)}</h4>
          <p>Due ${fmtDate(t.due)} &middot; ${ev ? escapeHtml(ev.title) : '—'}</p>
        </div>
      </div>
    `;
  }).join('') || '<p class="caption" style="color:var(--color-body-strong);">No open tasks.</p>';

  $$('#dash-tasks .task-checkbox').forEach((cb, i) => {
    const toggleTask = () => {
      const t = openTasks[i];
      t.status = t.status === 'completed' ? 'pending' : 'completed';
      saveState();
      render();
    };
    cb.addEventListener('click', toggleTask);
    cb.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleTask();
      }
    });
  });

  $('#dash-new-event')?.addEventListener('click', () => openEventModal());
  $('#dash-new-task')?.addEventListener('click', () => openTaskModal());
}

/* ---------- Home ---------- */
function renderHome(container) {
  const user = state.user;
  const visibleEvents = getVisibleEvents();
  const visibleEventIds = new Set(visibleEvents.map(event => event.id));
  const visibleGuests = state.guests.filter(guest => visibleEventIds.has(guest.eventId));
  const visibleVendors = state.vendors.filter(vendor => visibleEventIds.has(vendor.eventId));
  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Momentra</span>
        <h1>Event planning, centralized.</h1>
        <p>A role-based platform for managing core records, user interactions, workflows, and status reporting across every event.</p>
      </div>
      <div class="toolbar">
        <div></div>
        <div>
          ${canManageEvents()
            ? `<button class="btn btn-primary" id="btn-home-new">New Event</button>`
            : ``}
        </div>
      </div>
      <div class="grid grid-cols-3" style="margin-bottom:var(--sp-section);">
        <div class="stat-tile">
          <span class="stat-value">${visibleEvents.length}</span>
          <span class="stat-label">Total events</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${visibleGuests.length}</span>
          <span class="stat-label">Guest records</span>
        </div>
        <div class="stat-tile">
          <span class="stat-value">${visibleVendors.length}</span>
          <span class="stat-label">Vendor partners</span>
        </div>
      </div>
      <div class="grid grid-cols-3">
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Upcoming events</h3>
            <div class="upcoming-list" id="home-upcoming"></div>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Recent guests</h3>
            <div id="home-guests"></div>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Open tasks</h3>
            <div id="home-tasks"></div>
          </div>
        </div>
      </div>
    </section>
  `;

  const upcoming = $('#home-upcoming');
  const upcomingEvents = [...visibleEvents].filter(event => event.date >= new Date().toISOString().slice(0, 10))
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 4);
  upcoming.innerHTML = upcomingEvents.map(ev => `
    <div class="upcoming-item" data-route="events" data-id="${escapeHtml(ev.id)}" style="cursor:pointer;">
      <div class="avatar">${escapeHtml(ev.title.charAt(0))}</div>
      <div class="info">
        <h4>${escapeHtml(ev.title)}</h4>
        <p>${fmtDate(ev.date)} &middot; ${escapeHtml(ev.venue)}</p>
      </div>
    </div>
  `).join('') || '<p class="caption" style="color:var(--color-body-strong);">No upcoming events.</p>';

  $$('#home-upcoming .upcoming-item').forEach(el => {
    el.addEventListener('click', () => navigate('events'));
  });

  const guestList = $('#home-guests');
  const recentGuests = visibleGuests.slice(0, 4);
  guestList.innerHTML = recentGuests.map(g => {
    const ev = state.events.find(e => e.id === g.eventId);
    return `
      <div class="upcoming-item" style="cursor:default;">
        <div class="avatar">${escapeHtml(g.name.charAt(0))}</div>
        <div class="info">
          <h4>${escapeHtml(g.name)}</h4>
          <p>${escapeHtml(g.rsvp)} &middot; ${ev ? escapeHtml(ev.title) : '—'}</p>
        </div>
      </div>
    `;
  }).join('') || '<p class="caption" style="color:var(--color-body-strong);">No guests.</p>';

  const taskList = $('#home-tasks');
  const openTasks = state.tasks.filter(t => visibleEventIds.has(t.eventId) && t.status !== 'completed').slice(0, 4);
  taskList.innerHTML = openTasks.map(t => {
    const ev = state.events.find(e => e.id === t.eventId);
    return `
      <div class="task-item">
        <div class="task-checkbox" aria-label="Mark complete" role="checkbox" aria-checked="false" tabindex="0"></div>
        <div class="info">
          <h4>${escapeHtml(t.title)}</h4>
          <p>${fmtDate(t.due)} &middot; ${ev ? escapeHtml(ev.title) : '—'}</p>
        </div>
      </div>
    `;
  }).join('') || '<p class="caption" style="color:var(--color-body-strong);">No open tasks.</p>';

  $$('#home-tasks .task-checkbox').forEach((cb, i) => {
    const completeTask = () => {
      const t = openTasks[i];
      t.status = 'completed';
      saveState();
      navigate('home');
    };
    cb.addEventListener('click', completeTask);
    cb.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        completeTask();
      }
    });
  });

  $('#btn-home-new')?.addEventListener('click', () => openEventModal());
}

/* ---------- Events ---------- */
function renderEvents(container) {
  const user = state.user;
  const canManage = canManageEvents(user);
  const visibleEvents = getVisibleEvents();

  const statuses = ['All', 'confirmed', 'pending', 'draft', 'completed', 'cancelled'];
  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Events</span>
        <h1>Events</h1>
        <p>Create, view, and manage all events in one place.</p>
      </div>
      <div class="toolbar">
        <div class="search-field">
          <input type="text" id="event-search" placeholder="Search events by title or venue" />
        </div>
        <div style="display:flex;gap:var(--sp-sm);align-items:center;">
          <select id="event-filter" style="height:44px;padding:0 16px;border:var(--hairline-strong);border-radius:var(--r-md);background:#fff;color:var(--color-ink);font-family:inherit;">
            ${statuses.map(s => `<option value="${s}">${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('')}
          </select>
          ${canManage
            ? `<button class="btn btn-primary" id="btn-new-event-page">New Event</button>`
            : ``}
        </div>
      </div>
      <div class="event-list" id="event-list"></div>
    </section>
  `;

  const list = $('#event-list');
  const searchInput = $('#event-search');
  const filterSelect = $('#event-filter');

  function renderEventList() {
    const q = searchInput.value.toLowerCase();
    const f = filterSelect.value;
    const filtered = visibleEvents.filter(ev => {
      const matchText = (ev.title || '').toLowerCase().includes(q) || (ev.venue || '').toLowerCase().includes(q);
      const matchStatus = f === 'All' || ev.status === f;
      return matchText && matchStatus;
    });
    if (filtered.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="avatar">${visibleEvents.length ? '⌕' : 'N'}</div><h2>${visibleEvents.length ? 'No matching events' : 'No events yet'}</h2><p>${visibleEvents.length ? 'Try adjusting your search or filter.' : 'Create your first event to get the planning workspace started.'}</p>${!visibleEvents.length && canManage ? '<button class="btn btn-primary" id="empty-new-event">Create an event</button>' : ''}</div>`;
      $('#empty-new-event')?.addEventListener('click', () => openEventModal());
      return;
    }
    list.innerHTML = filtered.map(ev => renderEventCard(ev)).join('');
    $$('.view-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.closest('.event-card').getAttribute('data-id');
        openEventModal(id);
      });
    });
    $$('.event-card').forEach(card => {
      card.addEventListener('click', (e) => {
        if (e.target.classList.contains('view-btn') || e.target.closest('.view-btn')) return;
        if (!canManage) {
          openEventModal(card.getAttribute('data-id'));
          return;
        }
        const id = card.getAttribute('data-id');
        openEventModal(id);
      });
    });
    if (canManage) {
      $$('.delete-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          const id = btn.closest('.event-card').getAttribute('data-id');
          if (confirm('Delete this event? This cannot be undone.')) {
            state.events = state.events.filter(ev => ev.id !== id);
            state.guests = state.guests.filter(g => g.eventId !== id);
            state.vendors = state.vendors.filter(v => v.eventId !== id);
            state.tasks = state.tasks.filter(t => t.eventId !== id);
            saveState();
            visibleEvents.splice(visibleEvents.findIndex(event => event.id === id), 1);
            renderEventList();
          }
        });
      });
    }
  }

  searchInput.addEventListener('input', renderEventList);
  filterSelect.addEventListener('change', renderEventList);
  $('#btn-new-event-page')?.addEventListener('click', () => openEventModal());

  renderEventList();
}

function renderEventCard(ev) {
  const user = state.user;
  const canManage = canManageEvents(user);
  return `
    <article class="card event-card" data-id="${escapeHtml(ev.id)}">
      <div class="card-body">
        <div class="card-meta" style="display:flex;gap:var(--sp-sm);align-items:center;flex-wrap:wrap;margin-bottom:var(--sp-md);">
          <span class="badge ${statusBadgeClass(ev.status)}">${escapeHtml(ev.status)}</span>
          <time class="caption">${fmtDate(ev.date)}</time>
        </div>
        <h3 class="card-title">${escapeHtml(ev.title)}</h3>
        <p class="card-excerpt">${escapeHtml(ev.venue)}</p>
        <div class="card-stats">
          <span><span class="stat-label">Guests</span> <span class="stat-value">${escapeHtml(ev.guests)}</span></span>
          <span><span class="stat-label">Budget</span> <span class="stat-value">${fmtMoney(ev.budget)}</span></span>
        </div>
        <div class="card-actions" style="margin-top:var(--sp-lg);display:flex;gap:var(--sp-xs);">
          <button class="btn btn-outline btn-sm view-btn">View</button>
          ${canManage ? `<button class="btn btn-outline btn-sm delete-btn" style="color:var(--color-error);border-color:var(--color-error);" title="Delete event">Delete</button>` : ``}
        </div>
      </div>
    </article>
  `;
}

/* Event modal (create / edit / view) */
function openEventModal(id) {
  const existing = id ? state.events.find(ev => ev.id === id) : null;
  if (id && (!existing || !getVisibleEvents().some(event => event.id === id))) return;
  const isEdit = !!existing;
  if (!isEdit && !canManageEvents()) return;

  const statusOptions = ['confirmed', 'pending', 'draft', 'completed', 'cancelled']
    .map(s => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('');

  const readOnly = Boolean(existing && !canManageEvents());

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${existing ? (readOnly ? 'Event details' : 'Edit Event') : 'New Event'}</div>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <form id="event-form">
          <div class="field">
            <label>Event title</label>
            <input type="text" id="ev-title" value="${escapeHtml(existing ? existing.title : '')}" ${readOnly ? 'readonly' : ''} required />
          </div>
          <div class="field">
            <label>Venue</label>
            <input type="text" id="ev-venue" value="${escapeHtml(existing ? existing.venue : '')}" ${readOnly ? 'readonly' : ''} required />
          </div>
          <div class="field">
            <label>Date</label>
            <input type="date" id="ev-date" value="${escapeHtml(existing ? existing.date : '')}" ${readOnly ? 'readonly' : ''} required />
          </div>
          <div class="field">
            <label>Expected guests</label>
            <input type="number" id="ev-guests" value="${escapeHtml(existing ? existing.guests : '')}" ${readOnly ? 'readonly' : ''} min="0" required />
          </div>
          <div class="field">
            <label>Budget (USD)</label>
            <input type="number" id="ev-budget" value="${escapeHtml(existing ? existing.budget : '')}" ${readOnly ? 'readonly' : ''} min="0" step="100" required />
          </div>
          <div class="field">
            <label>Status</label>
            <select id="ev-status" ${readOnly ? 'disabled' : ''}>${statusOptions}</select>
          </div>
          <div class="field">
            <label>Description</label>
            <textarea id="ev-desc" ${readOnly ? 'readonly' : ''}>${escapeHtml(existing ? existing.description : '')}</textarea>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="btn-modal-cancel">Cancel</button>
        ${isEdit && !readOnly ? `<button class="btn btn-outline" id="btn-modal-delete" style="color:var(--color-error);border-color:var(--color-error);">Delete</button>` : ``}
        ${!readOnly ? `<button class="btn btn-primary" id="btn-modal-save">${isEdit ? 'Save changes' : 'Create event'}</button>` : ''}
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  modal.classList.add('open');

  const close = () => { modal.remove(); };
  modal.querySelector('.modal-close').addEventListener('click', close);
  $('#btn-modal-cancel').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  if (readOnly) return;

  $('#btn-modal-delete')?.addEventListener('click', () => {
    if (confirm('Delete this event? Related guests, vendors, and tasks will also be removed.')) {
      state.events = state.events.filter(ev => ev.id !== id);
      state.guests = state.guests.filter(g => g.eventId !== id);
      state.vendors = state.vendors.filter(v => v.eventId !== id);
      state.tasks = state.tasks.filter(t => t.eventId !== id);
      saveState();
      modal.remove();
      render();
    }
  });

  $('#btn-modal-save').addEventListener('click', () => $('#event-form').requestSubmit());
  $('#event-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      id: existing ? existing.id : 'evt-' + Math.floor(1000 + Math.random() * 9000),
      title: $('#ev-title').value.trim(),
      venue: $('#ev-venue').value.trim(),
      date: $('#ev-date').value,
      status: $('#ev-status').value,
      guests: parseInt($('#ev-guests').value) || 0,
      budget: parseInt($('#ev-budget').value) || 0,
      description: $('#ev-desc').value.trim(),
    };
    if (existing) {
      Object.assign(state.events.find(ev => ev.id === id), data);
    } else {
      state.events.push(data);
    }
    saveState();
    modal.remove();
    if (!existing) navigate('events');
    else render();
  });
}

/* ---------- Guests ---------- */
function renderGuests(container) {
  const user = state.user;
  const canManage = canManageGuests(user);
  const visibleEventIds = new Set(getVisibleEvents().map(event => event.id));
  const visibleGuests = state.guests.filter(guest => visibleEventIds.has(guest.eventId));

  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Guests</span>
        <h1>Guest list</h1>
        <p>Manage RSVPs and guest records for all events.</p>
      </div>
      <div class="toolbar">
        <div class="search-field" style="width:280px;">
          <input type="text" id="guest-search" placeholder="Search guests by name or email" />
        </div>
        <div style="display:flex;gap:var(--sp-sm);align-items:center;">
          <select id="guest-rsvp" style="height:44px;padding:0 16px;border:var(--hairline-strong);border-radius:var(--r-md);background:#fff;color:var(--color-ink);font-family:inherit;">
            <option value="All">All RSVPs</option>
            <option value="confirmed">Confirmed</option>
            <option value="pending">Pending</option>
            <option value="draft">Draft</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Guest</th>
              <th>Email</th>
              <th>Event</th>
              <th>RSVP</th>
              <th>Plus One</th>
              <th style="width:120px;"></th>
            </tr>
          </thead>
          <tbody id="guest-table-body"></tbody>
        </table>
      </div>
    </section>
  `;

  const tbody = $('#guest-table-body');
  const searchInput = $('#guest-search');
  const rsvpSelect = $('#guest-rsvp');

  function renderGuestTable() {
    const q = searchInput.value.toLowerCase();
    const f = rsvpSelect.value;
    const rows = visibleGuests.filter(g => {
      const matchText = (g.name || '').toLowerCase().includes(q) || (g.email || '').toLowerCase().includes(q);
      const matchRsvp = f === 'All' || g.rsvp === f;
      return matchText && matchRsvp;
    }).map(g => {
      const ev = state.events.find(e => e.id === g.eventId);
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:var(--sp-sm);">
              <div class="avatar">${escapeHtml(g.name.charAt(0))}</div>
              <div><div style="font-weight:var(--fw-medium);color:var(--color-ink);">${escapeHtml(g.name)}</div></div>
            </div>
          </td>
          <td>${escapeHtml(g.email)}</td>
          <td>${ev ? escapeHtml(ev.title) : '—'}</td>
          <td><span class="badge ${statusBadgeClass(g.rsvp)}">${escapeHtml(g.rsvp)}</span></td>
          <td>${g.plusOne ? 'Yes' : 'No'}</td>
          <td style="display:flex;gap:var(--sp-xs);">
            ${canManage ? `<button class="btn btn-outline btn-sm edit-guest" data-id="${escapeHtml(g.id)}">Edit</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');
    tbody.innerHTML = rows || `<tr><td colspan="6" style="text-align:center;padding:var(--sp-xl);color:var(--color-body);">No guest records yet. Add guests from an event to see them here.</td></tr>`;

    $$('.edit-guest').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-id');
        openGuestModal(id);
      });
    });
  }

  searchInput.addEventListener('input', renderGuestTable);
  rsvpSelect.addEventListener('change', renderGuestTable);
  renderGuestTable();
}

function openGuestModal(id) {
  if (!canManageGuests()) return;
  const existing = state.guests.find(g => g.id === id);
  if (!existing || !getVisibleEvents().some(event => event.id === existing.eventId)) return;

  const eventOptions = getVisibleEvents().map(ev => `<option value="${escapeHtml(ev.id)}" ${existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width:520px;">
      <div class="modal-header">
        <div class="modal-title">Edit Guest</div>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <form id="guest-form">
          <div class="field">
            <label>Name</label>
            <input type="text" id="gt-name" value="${escapeHtml(existing.name)}" required />
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" id="gt-email" value="${escapeHtml(existing.email)}" required />
          </div>
          <div class="field">
            <label>Event</label>
            <select id="gt-event">${eventOptions}</select>
          </div>
          <div class="field">
            <label>RSVP status</label>
            <select id="gt-rsvp">
              <option value="confirmed" ${existing.rsvp === 'confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="pending" ${existing.rsvp === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="draft" ${existing.rsvp === 'draft' ? 'selected' : ''}>Draft</option>
              <option value="cancelled" ${existing.rsvp === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </div>
          <div class="field" style="display:flex;align-items:center;gap:var(--sp-sm);">
            <input type="checkbox" id="gt-plusone" ${existing.plusOne ? 'checked' : ''} />
            <label for="gt-plusone" style="margin:0;font-weight:normal;text-transform:none;letter-spacing:normal;font-size:var(--body-sm);">Plus one</label>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="btn-gt-cancel">Cancel</button>
        <button class="btn btn-primary" id="btn-gt-save">Save changes</button>
      </div>
    </div>
  `;

  document.body.appendChild(modal);
  modal.classList.add('open');
  const close = () => modal.remove();
  modal.querySelector('.modal-close').addEventListener('click', close);
  $('#btn-gt-cancel').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });

  $('#btn-gt-save').addEventListener('click', () => $('#guest-form').requestSubmit());
  $('#guest-form').addEventListener('submit', (e) => {
    e.preventDefault();
    Object.assign(existing, {
      name: $('#gt-name').value.trim(),
      email: $('#gt-email').value.trim(),
      eventId: $('#gt-event').value,
      rsvp: $('#gt-rsvp').value,
      plusOne: $('#gt-plusone').checked,
    });
    saveState();
    modal.remove();
    render();
  });
}

/* ---------- Vendors ---------- */
function renderVendors(container) {
  const user = state.user;
  const canManage = canManageVendors(user);
  const visibleEventIds = new Set(getVisibleEvents().map(event => event.id));

  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Vendors</span>
        <h1>Vendor partners</h1>
        <p>Track vendors, services, and booking status for each event.</p>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Vendor</th>
              <th>Contact</th>
              <th>Service</th>
              <th>Event</th>
              <th>Status</th>
              <th style="width:140px;"></th>
            </tr>
          </thead>
          <tbody id="vendor-table-body"></tbody>
        </table>
      </div>
    </section>
  `;

  const tbody = $('#vendor-table-body');
  function renderVendorTable() {
    const rows = state.vendors.filter(vendor => visibleEventIds.has(vendor.eventId)).map(v => {
      const ev = state.events.find(e => e.id === v.eventId);
      return `
        <tr>
          <td>
            <div style="display:flex;align-items:center;gap:var(--sp-sm);">
              <div class="avatar">${escapeHtml((v.name || '?').charAt(0))}</div>
              <div><div style="font-weight:var(--fw-medium);color:var(--color-ink);">${escapeHtml(v.name)}</div></div>
            </div>
          </td>
          <td>${escapeHtml(v.contact)}</td>
          <td>${escapeHtml(v.service)}</td>
          <td>${ev ? escapeHtml(ev.title) : '—'}</td>
          <td><span class="badge ${statusBadgeClass(v.status)}">${escapeHtml(v.status)}</span></td>
          <td style="display:flex;gap:var(--sp-xs);">
            ${canManage ? `<button class="btn btn-outline btn-sm edit-vendor" data-id="${escapeHtml(v.id)}">Edit</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');
    tbody.innerHTML = rows || `<tr><td colspan="6" style="text-align:center;padding:var(--sp-xl);color:var(--color-body);">No vendor partners yet. Vendors will appear here when added to an event.</td></tr>`;

    $$('.edit-vendor').forEach(btn => {
      btn.addEventListener('click', () => openVendorModal(btn.getAttribute('data-id')));
    });
  }
  renderVendorTable();
}

function openVendorModal(id) {
  if (!canManageVendors()) return;
  const existing = state.vendors.find(v => v.id === id);
  if (!existing || !getVisibleEvents().some(event => event.id === existing.eventId)) return;
  const eventOptions = getVisibleEvents().map(ev => `<option value="${escapeHtml(ev.id)}" ${existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');
  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width:520px;">
      <div class="modal-header">
        <div class="modal-title">Edit Vendor</div>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <form id="ven-form">
          <div class="field">
            <label>Vendor name</label>
            <input type="text" id="ven-name" value="${escapeHtml(existing.name)}" required />
          </div>
          <div class="field">
            <label>Contact person</label>
            <input type="text" id="ven-contact" value="${escapeHtml(existing.contact)}" required />
          </div>
          <div class="field">
            <label>Phone</label>
            <input type="tel" id="ven-phone" value="${escapeHtml(existing.phone)}" />
          </div>
          <div class="field">
            <label>Email</label>
            <input type="email" id="ven-email" value="${escapeHtml(existing.email)}" />
          </div>
          <div class="field">
            <label>Service</label>
            <input type="text" id="ven-service" value="${escapeHtml(existing.service)}" required />
          </div>
          <div class="field">
            <label>Event</label>
            <select id="ven-event">${eventOptions}</select>
          </div>
          <div class="field">
            <label>Status</label>
            <select id="ven-status">
              <option value="confirmed" ${existing.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
              <option value="pending" ${existing.status === 'pending' ? 'selected' : ''}>Pending</option>
              <option value="draft" ${existing.status === 'draft' ? 'selected' : ''}>Draft</option>
              <option value="cancelled" ${existing.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
            </select>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="btn-ven-cancel">Cancel</button>
        <button class="btn btn-primary" id="btn-ven-save">Save changes</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.classList.add('open');
  const close = () => modal.remove();
  modal.querySelector('.modal-close').addEventListener('click', close);
  $('#btn-ven-cancel').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  $('#btn-ven-save').addEventListener('click', () => $('#ven-form').requestSubmit());
  $('#ven-form').addEventListener('submit', (e) => {
    e.preventDefault();
    Object.assign(existing, {
      name: $('#ven-name').value.trim(),
      contact: $('#ven-contact').value.trim(),
      phone: $('#ven-phone').value.trim(),
      email: $('#ven-email').value.trim(),
      service: $('#ven-service').value.trim(),
      eventId: $('#ven-event').value,
      status: $('#ven-status').value,
    });
    saveState();
    modal.remove();
    render();
  });
}

/* ---------- Tasks ---------- */
function renderTasks(container) {
  const user = state.user;
  const canManage = canManageTasks(user);
  const visibleEventIds = new Set(getVisibleEvents().map(event => event.id));

  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Tasks</span>
        <h1>Task workflow</h1>
        <p>Track to-dos, due dates, and ownership across events.</p>
      </div>
      <div class="toolbar">
        <div></div>
        <div>
          ${canManage ? `<button class="btn btn-primary" id="btn-new-task">New Task</button>` : ''}
        </div>
      </div>
      <div id="task-list"></div>
    </section>
  `;

  const list = $('#task-list');
  function renderTaskList() {
    const byStatus = { draft: [], pending: [], completed: [] };
    state.tasks.filter(task => visibleEventIds.has(task.eventId)).forEach(t => {
      if (byStatus[t.status]) byStatus[t.status].push(t);
      else byStatus.pending.push(t);
    });
    const sections = [
      { key: 'draft', label: 'Draft' },
      { key: 'pending', label: 'In progress' },
      { key: 'completed', label: 'Completed' },
    ];
    list.innerHTML = sections.map(sec => {
      const items = byStatus[sec.key];
      if (!items.length) return '';
      return `
        <div style="margin-bottom:var(--sp-lg);">
          <h3 style="font-size:var(--title-sm);color:var(--color-ink);margin-bottom:var(--sp-sm);">${sec.label} (${items.length})</h3>
          <div style="display:flex;flex-direction:column;gap:var(--sp-xs);">
            ${items.map(t => renderTaskItem(t)).join('')}
          </div>
        </div>
      `;
    }).join('') || '<div class="empty-state"><h2>No tasks yet</h2><p>Create a task to track the next step for an event.</p></div>';

    $$('.task-checkbox').forEach(cb => {
      const toggleTask = () => {
        const id = cb.closest('.task-item').getAttribute('data-id');
        const t = state.tasks.find(x => x.id === id);
        if (t) {
          t.status = t.status === 'completed' ? 'pending' : 'completed';
          saveState();
          render();
        }
      };
      cb.addEventListener('click', toggleTask);
      cb.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          toggleTask();
        }
      });
    });
    $$('.edit-task').forEach(btn => {
      btn.addEventListener('click', () => openTaskModal(btn.getAttribute('data-id')));
    });
    $('#btn-new-task')?.addEventListener('click', () => openTaskModal());
  }

  function renderTaskItem(t) {
    const ev = state.events.find(e => e.id === t.eventId);
    const done = t.status === 'completed';
    return `
      <div class="task-item ${done ? 'completed' : ''}" data-id="${escapeHtml(t.id)}">
        <div class="task-checkbox" aria-label="Toggle task completion" role="checkbox" aria-checked="${done}" tabindex="0"></div>
        <div class="info" style="flex:1;">
          <h4>${escapeHtml(t.title)}</h4>
          <p>Due ${fmtDate(t.due)} &middot; ${ev ? escapeHtml(ev.title) : '—'} &middot; ${escapeHtml(t.owner)}</p>
        </div>
        <button class="btn btn-outline btn-sm edit-task" title="Edit task">Edit</button>
      </div>
    `;
  }
  renderTaskList();
}

function openTaskModal(id) {
  if (!canManageTasks()) return;
  const existing = state.tasks.find(t => t.id === id);
  if (id && !existing) return;
  const events = getVisibleEvents();
  if (existing && !events.some(event => event.id === existing.eventId)) return;
  if (!events.length) return;
  const eventOptions = events.map(ev => `<option value="${escapeHtml(ev.id)}" ${existing && existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');
  const statusOptions = ['draft', 'pending', 'completed'].map(s => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('');

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal" style="max-width:520px;">
      <div class="modal-header">
        <div class="modal-title">${existing ? 'Edit Task' : 'New Task'}</div>
        <button class="modal-close" aria-label="Close">&times;</button>
      </div>
      <div class="modal-body">
        <form id="tsk-form">
          <div class="field">
            <label>Task title</label>
            <input type="text" id="tsk-title" value="${escapeHtml(existing ? existing.title : '')}" required />
          </div>
          <div class="field">
            <label>Event</label>
            <select id="tsk-event">${eventOptions}</select>
          </div>
          <div class="field">
            <label>Owner</label>
            <input type="text" id="tsk-owner" value="${escapeHtml(existing ? existing.owner : (state.user ? state.user.name : ''))}" />
          </div>
          <div class="field">
            <label>Due date</label>
            <input type="date" id="tsk-due" value="${escapeHtml(existing ? existing.due : '')}" />
          </div>
          <div class="field">
            <label>Status</label>
            <select id="tsk-status">${statusOptions}</select>
          </div>
        </form>
      </div>
      <div class="modal-footer">
        <button class="btn btn-outline" id="btn-tsk-cancel">Cancel</button>
        <button class="btn btn-primary" id="btn-tsk-save">${existing ? 'Save changes' : 'Create task'}</button>
      </div>
    </div>
  `;
  document.body.appendChild(modal);
  modal.classList.add('open');
  const close = () => modal.remove();
  modal.querySelector('.modal-close').addEventListener('click', close);
  $('#btn-tsk-cancel').addEventListener('click', close);
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  $('#btn-tsk-save').addEventListener('click', () => $('#tsk-form').requestSubmit());
  $('#tsk-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      id: existing ? existing.id : 'tsk-' + Math.floor(1000 + Math.random() * 9000),
      title: $('#tsk-title').value.trim(),
      eventId: $('#tsk-event').value,
      owner: $('#tsk-owner').value.trim() || state.user.name,
      due: $('#tsk-due').value,
      status: $('#tsk-status').value,
    };
    if (existing) Object.assign(existing, data);
    else state.tasks.push(data);
    saveState();
    modal.remove();
    render();
  });
}

/* ---------- Reports ---------- */
function renderReports(container) {
  const user = state.user;
  if (!canViewReports(user)) {
    container.innerHTML = `<section><div class="page-head"><span class="kicker">Reports</span><h1>Reports</h1></div><div class="empty-state"><div class="avatar">🔒</div><h2>Reports are available to Admins and Senior Volunteers.</h2></div></section>`;
    return;
  }

  const totalEvents = state.events.length;
  const totalGuests = state.guests.length;
  const totalVendors = state.vendors.length;
  const totalTasks = state.tasks.length;
  const completedTasks = state.tasks.filter(t => t.status === 'completed').length;
  const totalBudget = state.events.reduce((s, e) => s + (Number(e.budget) || 0), 0);
  const confirmedEvents = state.events.filter(e => e.status === 'confirmed').length;

  const statusCounts = {};
  state.events.forEach(e => { statusCounts[e.status] = (statusCounts[e.status] || 0) + 1; });

  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Reports</span>
        <h1>Status reporting</h1>
        <p>Aggregate view of events, guests, vendors, budgets, and task progress.</p>
      </div>
      <div class="stat-grid">
        <div class="stat-tile"><span class="stat-value">${totalEvents}</span><span class="stat-label">Total events</span></div>
        <div class="stat-tile"><span class="stat-value">${confirmedEvents}</span><span class="stat-label">Confirmed events</span></div>
        <div class="stat-tile"><span class="stat-value">${totalGuests}</span><span class="stat-label">Guest records</span></div>
        <div class="stat-tile"><span class="stat-value">${totalVendors}</span><span class="stat-label">Vendors</span></div>
        <div class="stat-tile"><span class="stat-value">${fmtMoney(totalBudget)}</span><span class="stat-label">Combined budget</span></div>
        <div class="stat-tile"><span class="stat-value">${completedTasks}/${totalTasks}</span><span class="stat-label">Tasks completed</span></div>
      </div>

      <div class="grid grid-cols-2">
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Events by status</h3>
            <div class="report-section" style="display:flex;flex-direction:column;gap:var(--sp-sm);">
              ${Object.entries(statusCounts).map(([status, count]) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:var(--sp-sm) 0;border-bottom:var(--hairline);">
                  <span>${status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  <span style="font-weight:var(--fw-medium);color:var(--color-ink);">${count}</span>
                </div>
              `).join('') || '<p class="caption">No events.</p>'}
            </div>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Recent activity</h3>
            <div class="report-section">
              <p class="caption">Data is stored locally in your browser and persists across sessions.</p>
              <p class="caption">Events: ${state.events.map(e => escapeHtml(e.title)).join(', ') || 'none'}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;
}

document.addEventListener('click', (event) => {
  if (event.target.closest('#btn-reset-data')) {
    if (confirm('Reset all data to the demo seed? This cannot be undone.')) {
      resetState();
      navigate('login');
    }
    return;
  }
  if (event.target.closest('#btn-logout-page, #btn-logout')) {
    event.preventDefault();
    state.user = null;
    saveState();
    navigate('login');
  }
});

/* ---------- Profile ---------- */
function renderProfile(container) {
  const user = state.user;
  const adminUsers = user.role === 'admin' ? state.users : [];
  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">Profile</span>
        <h1>Account</h1>
        <p>Your profile and platform role.</p>
      </div>
      <div class="grid grid-cols-2">
        <div class="card card-compact">
          <div class="card-body" style="text-align:center;">
            <div class="avatar" style="width:80px;height:80px;font-size:32px;margin:0 auto var(--sp-lg);">${escapeHtml(user.avatar)}</div>
            <h2>${escapeHtml(user.name)}</h2>
            <p class="caption" style="color:var(--color-body);">${escapeHtml(user.email)}</p>
            <span class="badge ${statusBadgeClass(user.role)}" style="margin-top:var(--sp-md);display:inline-block;">${roleLabel(user.role)}</span>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Role permissions</h3>
            <ul style="list-style:none;padding:0;margin:0;color:var(--color-body);">
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Admin:</strong> Manage the team, all event records, and reports.</li>
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Senior volunteer:</strong> Lead event planning, manage all records, and view reports.</li>
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Junior volunteer:</strong> Manage guest RSVPs and tasks; view events and vendors.</li>
              <li style="padding:var(--sp-xs) 0;"><strong>Intern:</strong> View event records and update task completion.</li>
            </ul>
          </div>
        </div>
      </div>
      ${user.role === 'admin' ? `
        <section class="card card-compact" style="margin-top:var(--sp-xl);">
          <div class="card-body"><h3 class="card-title">Team accounts</h3>
            <p class="caption" style="margin-bottom:var(--sp-md);">New accounts start as Intern. Promote trusted teammates as they take on more responsibility.</p>
            <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Role</th></tr></thead><tbody>
              ${adminUsers.map(account => `<tr><td>${escapeHtml(account.name)}</td><td>${escapeHtml(account.email)}</td><td>${account.email === DEMO_ADMIN.email ? '<span class="badge badge--confirmed">Admin account</span>' : `<select class="member-role" data-user-id="${escapeHtml(account.id)}" aria-label="Role for ${escapeHtml(account.name)}"><option value="intern" ${account.role === 'intern' ? 'selected' : ''}>Intern</option><option value="junior_volunteer" ${account.role === 'junior_volunteer' ? 'selected' : ''}>Junior volunteer</option><option value="senior_volunteer" ${account.role === 'senior_volunteer' ? 'selected' : ''}>Senior volunteer</option><option value="admin" ${account.role === 'admin' ? 'selected' : ''}>Admin</option></select>`}</td></tr>`).join('')}
            </tbody></table></div>
          </div>
        </section>` : ''}
      <div style="margin-top:var(--sp-xl);">
        <button class="btn btn-outline" id="btn-reset-data">Reset all demo data</button>
        <button class="btn btn-outline" id="btn-logout-page" style="margin-left:var(--sp-sm);">Sign out</button>
      </div>
    </section>
  `;
  $$('.member-role').forEach(select => select.addEventListener('change', () => {
    const account = state.users.find(item => item.id === select.dataset.userId);
    if (state.user?.role !== 'admin' || !account || account.email === DEMO_ADMIN.email || !ROLES.includes(select.value)) return;
    account.role = select.value;
    saveState();
  }));
}

/* ---------- Global logout from nav ---------- */
/* ---------------- Boot ---------------- */
function init() {
  loadState();
  setupRouter();
  setupMobileNavigation();
  if (!initializePageRoute()) return;
  render();
}

init();
