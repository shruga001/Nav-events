/* ==========================================================================
   NavEvents — Role-based Event Planning Platform
   Single-file vanilla JS app (HTML/CSS/JS only, deployable on Vercel).
   Persists data to localStorage. Client-side routing via hash fragments.
   ========================================================================== */

const STORAGE_KEY = 'navevents_data';
const ROUTES = ['home', 'dashboard', 'events', 'guests', 'vendors', 'tasks', 'reports', 'profile', 'login'];

/* ---------------- Default seed data ---------------- */
const SEED_DATA = {
  user: {
    name: 'Alex Rivera',
    email: 'alex@navevents.example',
    role: 'admin',
    avatar: 'AR',
  },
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

const canManageRecords = (user = state.user) => Boolean(user && ['admin', 'planner'].includes(user.role));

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
        events: Array.isArray(parsed.events) ? parsed.events : SEED_DATA.events,
        guests: Array.isArray(parsed.guests) ? parsed.guests : SEED_DATA.guests,
        vendors: Array.isArray(parsed.vendors) ? parsed.vendors : SEED_DATA.vendors,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : SEED_DATA.tasks,
        user: parsed.user && typeof parsed.user === 'object' ? parsed.user : null,
      };
      return;
    }
  } catch (e) {
    console.warn('Failed to load state', e);
  }
  state = JSON.parse(JSON.stringify(SEED_DATA));
  state.user = null;
  saveState();
}

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch (e) {
    console.warn('Unable to save NavEvents data in this browser', e);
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

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text === null || text === undefined ? '' : text;
  return div.innerHTML;
}

function statusBadgeClass(status) {
  return `badge badge--${(status || 'draft').toLowerCase()}`;
}

/* ---------------- Navigation / Routing ---------------- */
function navigate(route) {
  if (!ROUTES.includes(route)) route = 'home';
  route = guardRouteAccess(route);
  currentRoute = route;
  if (location.hash.replace('#', '') !== route) location.hash = route;
  render();
}

function guardRouteAccess(route) {
  if (route === 'login') return 'login';
  if (!state.user) return 'login';
  if (route === 'reports' && !canManageRecords()) return 'dashboard';
  if (state.user.role === 'guest' && ['guests', 'vendors', 'tasks'].includes(route)) return 'events';
  return route;
}

function setupRouter() {
  window.addEventListener('hashchange', () => {
    const route = location.hash.replace('#', '') || (state.user ? 'home' : 'login');
    if (!ROUTES.includes(route)) {
      location.hash = state.user ? 'home' : 'login';
      return;
    }
    const allowedRoute = guardRouteAccess(route);
    if (allowedRoute !== route) {
      location.hash = allowedRoute;
      return;
    }
    currentRoute = route;
    render();
  });

  // Nav link clicks (data-route attributes)
  document.addEventListener('click', (e) => {
    const link = e.target.closest('[data-route]');
    if (!link) return;
    const route = link.getAttribute('data-route');
    if (ROUTES.includes(route)) {
      e.preventDefault();
      navigate(route);
    }
  });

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
  const isPlanner = user.role === 'planner';
  const isStaff = user.role === 'staff';

  $$('[data-role="admin-only"]').forEach(el => (el.style.display = isAdmin ? '' : 'none'));
  $$('[data-role="planner-plus"]').forEach(el => (el.style.display = (isAdmin || isPlanner) ? '' : 'none'));

  navLinks.forEach(link => {
    const r = link.getAttribute('data-route');
    link.classList.toggle('active', r === currentRoute);
    // staff cannot access reports
    if (r === 'reports' && isStaff) link.style.display = 'none';
    else link.style.display = '';
  });

  if (user) {
    avatar.textContent = user.avatar || '?';
    userLabel.textContent = user.name;
    btnUser.setAttribute('aria-expanded', 'false');
    btnNew.style.display = (isAdmin || isPlanner) ? 'inline-flex' : 'none';
    if (menuUserName) menuUserName.textContent = user.name;
    if (menuRole) {
      menuRole.textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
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

$('#btn-user')?.addEventListener('click', toggleUserMenu);
$('#btn-new-event')?.addEventListener('click', () => openEventModal());

/* ---------------- Rendering: Pages ---------------- */
function render() {
  const container = $('#content');
  container.innerHTML = '';
  updateAuthUI();

  const user = state.user;
  if (!user) {
    renderLogin(container);
    return;
  }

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
  container.innerHTML = `
    <section class="login-page">
      <div class="login-card">
        <a href="#" class="nav-brand" data-route="home">
          <span class="brand-mark">N</span>
          <span class="brand-name">Nav<span class="brand-accent">Events</span></span>
        </a>
        <h2>Welcome back</h2>
        <form id="login-form">
          <div class="field">
            <label for="login-email">Email address</label>
            <input type="email" id="login-email" placeholder="you@company.com" />
          </div>
          <div class="field">
            <label for="login-role">Role</label>
            <select id="login-role">
              <option value="admin">Administrator</option>
              <option value="planner">Event Planner</option>
              <option value="staff">Staff</option>
              <option value="guest">Guest</option>
            </select>
          </div>
          <button class="btn btn-primary btn-block" id="btn-login" type="submit">Enter platform</button>
        </form>
        <div class="login-footer">
          Demo accounts pre-loaded &middot; data persists in browser storage
        </div>
      </div>
    </section>
  `;
  $('#login-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const email = $('#login-email').value.trim() || 'demo@navevents.example';
    const role = $('#login-role').value;
    const names = { admin: 'Alex Rivera', planner: 'Maya Patel', staff: 'James Okafor', guest: 'Casey Lee' };
    const avatars = { admin: 'AR', planner: 'MP', staff: 'JO', guest: 'CL' };
    const seedUser = SEED_DATA.user;
    state.user = {
      name: role === 'guest'
        ? (state.guests.find(guest => guest.email.toLowerCase() === email.toLowerCase())?.name || names[role])
        : (role === 'admin' && email.toLowerCase() === seedUser.email ? seedUser.name : names[role] || 'Demo User'),
      email,
      role,
      avatar: avatars[role] || 'DU',
    };
    saveState();
    navigate(role === 'guest' ? 'events' : 'dashboard');
  });
}

/* ---------- Dashboard ---------- */
function renderDashboard(container) {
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
              ${canManageRecords(user)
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
              ${canManageRecords(user)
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
      <div class="avatar">${ev.title.charAt(0)}</div>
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
  const visibleEvents = getVisibleEvents();
  const visibleEventIds = new Set(visibleEvents.map(event => event.id));
  const visibleGuests = state.guests.filter(guest => visibleEventIds.has(guest.eventId));
  const visibleVendors = state.vendors.filter(vendor => visibleEventIds.has(vendor.eventId));
  container.innerHTML = `
    <section>
      <div class="page-head">
        <span class="kicker">NavEvents</span>
        <h1>Event planning, centralized.</h1>
        <p>A role-based platform for managing core records, user interactions, workflows, and status reporting across every event.</p>
      </div>
      <div class="toolbar">
        <div></div>
        <div>
          ${canManageRecords()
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
    <div class="upcoming-item" data-route="events" data-id="${ev.id}" style="cursor:pointer;">
      <div class="avatar">${ev.title.charAt(0)}</div>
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
        <div class="avatar">${g.name.charAt(0)}</div>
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
  const canManage = canManageRecords(user);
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
      list.innerHTML = `<div class="empty-state"><div class="avatar">📭</div><h2>No events found</h2><p>Try adjusting your search or filter.</p></div>`;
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
  const canManage = canManageRecords(user);
  return `
    <article class="card event-card" data-id="${ev.id}">
      <div class="card-body">
        <div class="card-meta" style="display:flex;gap:var(--sp-sm);align-items:center;flex-wrap:wrap;margin-bottom:var(--sp-md);">
          <span class="badge ${statusBadgeClass(ev.status)}">${escapeHtml(ev.status)}</span>
          <time class="caption">${fmtDate(ev.date)}</time>
        </div>
        <h3 class="card-title">${escapeHtml(ev.title)}</h3>
        <p class="card-excerpt">${escapeHtml(ev.venue)}</p>
        <div class="card-stats">
          <span><span class="stat-label">Guests</span> <span class="stat-value">${ev.guests}</span></span>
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
  if (!isEdit && !canManageRecords()) return;

  const statusOptions = ['confirmed', 'pending', 'draft', 'completed', 'cancelled']
    .map(s => `<option value="${s}" ${existing && existing.status === s ? 'selected' : ''}>${s.charAt(0).toUpperCase() + s.slice(1)}</option>`).join('');

  const readOnly = Boolean(existing && !canManageRecords());

  const modal = document.createElement('div');
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <div class="modal-header">
        <div class="modal-title">${existing ? 'Edit Event' : 'New Event'}</div>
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
            <input type="date" id="ev-date" value="${existing ? existing.date : ''}" ${readOnly ? 'readonly' : ''} required />
          </div>
          <div class="field">
            <label>Expected guests</label>
            <input type="number" id="ev-guests" value="${existing ? existing.guests : ''}" ${readOnly ? 'readonly' : ''} min="0" required />
          </div>
          <div class="field">
            <label>Budget (USD)</label>
            <input type="number" id="ev-budget" value="${existing ? existing.budget : ''}" ${readOnly ? 'readonly' : ''} min="0" step="100" required />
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
        ${isEdit ? `<button class="btn btn-outline" id="btn-modal-delete" style="color:var(--color-error);border-color:var(--color-error);">Delete</button>` : ``}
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
    render();
  });
}

/* ---------- Guests ---------- */
function renderGuests(container) {
  const user = state.user;
  const canManage = canManageRecords(user);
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
              <div class="avatar">${g.name.charAt(0)}</div>
              <div><div style="font-weight:var(--fw-medium);color:var(--color-ink);">${escapeHtml(g.name)}</div></div>
            </div>
          </td>
          <td>${escapeHtml(g.email)}</td>
          <td>${ev ? escapeHtml(ev.title) : '—'}</td>
          <td><span class="badge ${statusBadgeClass(g.rsvp)}">${escapeHtml(g.rsvp)}</span></td>
          <td>${g.plusOne ? 'Yes' : 'No'}</td>
          <td style="display:flex;gap:var(--sp-xs);">
            ${canManage ? `<button class="btn btn-outline btn-sm edit-guest" data-id="${g.id}">Edit</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');
    tbody.innerHTML = rows || `<tr><td colspan="6" style="text-align:center;padding:var(--sp-xl);color:var(--color-body);">No guests found.</td></tr>`;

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
  if (!canManageRecords()) return;
  const existing = state.guests.find(g => g.id === id);
  if (!existing || !getVisibleEvents().some(event => event.id === existing.eventId)) return;

  const eventOptions = getVisibleEvents().map(ev => `<option value="${ev.id}" ${existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');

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
  const canManage = canManageRecords(user);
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
            ${canManage ? `<button class="btn btn-outline btn-sm edit-vendor" data-id="${v.id}">Edit</button>` : ''}
          </td>
        </tr>
      `;
    }).join('');
    tbody.innerHTML = rows || `<tr><td colspan="6" style="text-align:center;padding:var(--sp-xl);color:var(--color-body);">No vendors.</td></tr>`;

    $$('.edit-vendor').forEach(btn => {
      btn.addEventListener('click', () => openVendorModal(btn.getAttribute('data-id')));
    });
  }
  renderVendorTable();
}

function openVendorModal(id) {
  if (!canManageRecords()) return;
  const existing = state.vendors.find(v => v.id === id);
  if (!existing || !getVisibleEvents().some(event => event.id === existing.eventId)) return;
  const eventOptions = getVisibleEvents().map(ev => `<option value="${ev.id}" ${existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');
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
  const canManage = canManageRecords(user);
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
    }).join('');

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
      <div class="task-item ${done ? 'completed' : ''}" data-id="${t.id}">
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
  if (!canManageRecords()) return;
  const existing = state.tasks.find(t => t.id === id);
  if (id && !existing) return;
  const events = getVisibleEvents();
  if (existing && !events.some(event => event.id === existing.eventId)) return;
  if (!events.length) return;
  const eventOptions = events.map(ev => `<option value="${ev.id}" ${existing && existing.eventId === ev.id ? 'selected' : ''}>${escapeHtml(ev.title)}</option>`).join('');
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
            <input type="date" id="tsk-due" value="${existing ? existing.due : ''}" />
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
  if (!canManageRecords(user)) {
    container.innerHTML = `<section><div class="page-head"><span class="kicker">Reports</span><h1>Reports</h1></div><div class="empty-state"><div class="avatar">🔒</div><h2>Reports are available to Administrators and Planners.</h2></div></section>`;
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
            <div class="avatar" style="width:80px;height:80px;font-size:32px;margin:0 auto var(--sp-lg);">${user.avatar}</div>
            <h2>${escapeHtml(user.name)}</h2>
            <p class="caption" style="color:var(--color-body);">${escapeHtml(user.email)}</p>
            <span class="badge ${statusBadgeClass(user.role)}" style="margin-top:var(--sp-md);display:inline-block;">${user.role.charAt(0).toUpperCase() + user.role.slice(1)}</span>
          </div>
        </div>
        <div class="card card-compact">
          <div class="card-body">
            <h3 class="card-title">Role permissions</h3>
            <ul style="list-style:none;padding:0;margin:0;color:var(--color-body);">
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Administrator:</strong> Full access to all records, reports, and user management.</li>
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Event Planner:</strong> Create and edit events, guests, vendors, and tasks.</li>
              <li style="padding:var(--sp-xs) 0;border-bottom:var(--hairline);"><strong>Staff:</strong> View records and update task completion.</li>
              <li style="padding:var(--sp-xs) 0;"><strong>Guest:</strong> Read-only view of assigned events.</li>
            </ul>
          </div>
        </div>
      </div>
      <div style="margin-top:var(--sp-xl);">
        <button class="btn btn-outline" id="btn-reset-data">Reset all demo data</button>
        <button class="btn btn-outline" id="btn-logout-page" style="margin-left:var(--sp-sm);">Sign out</button>
      </div>
    </section>
  `;

}

/* ---------- Global logout from nav ---------- */
/* ---------------- Boot ---------------- */
function init() {
  loadState();
  setupRouter();
  setupMobileNavigation();
  const requestedRoute = location.hash.replace('#', '') || (state.user ? 'home' : 'login');
  currentRoute = ROUTES.includes(requestedRoute) ? guardRouteAccess(requestedRoute) : (state.user ? 'home' : 'login');
  if (location.hash.replace('#', '') !== currentRoute) location.hash = currentRoute;
  render();
}

init();
