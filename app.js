/* ==========================================================
   MatrimonyHub - shared script (used by every page)
   - Data lives in JavaScript arrays/objects.
   - localStorage keeps those arrays between page loads, so
     the project works without any database.
   ========================================================== */

/* ---------- 1. Constants ---------- */
const K = {
  clients: 'mh_clients',
  matches: 'mh_matches',
  inquiries: 'mh_inquiries',
  messages: 'mh_messages',
  stories: 'mh_stories',
  staff: 'mh_staff',
  session: 'mh_session'
};
const EDU = ["High School", "Diploma", "Bachelor's", "Master's", "Doctorate"]; // ordered low -> high
const RELIGIONS = ["Hindu", "Muslim", "Christian", "Sikh", "Jain", "Buddhist", "Other"];
const MARITAL = ["Never Married", "Divorced", "Widowed"];
const CLIENT_STATUS = ["Active", "Matched", "Married", "On Hold"];
const MATCH_STATUS = ["Proposed", "Accepted", "Rejected", "Married"];
const INQUIRY_STATUS = ["New", "Accepted", "Declined"];

/* ---------- 2. Small helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

// Escape text before putting it inside innerHTML (prevents broken HTML / script injection)
function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}
function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString();
}
function fmtDate(iso) {
  if (!iso) return '-';
  const d = new Date(iso);
  return isNaN(d) ? iso : d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}
function fmtTime(iso) {
  const d = new Date(iso);
  return isNaN(d) ? '' : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}
function fmtMoney(n) {
  const v = Number(n);
  if (!v) return '-';
  return '₹' + v.toLocaleString('en-IN') + ' / yr';
}
function uid(prefix, list) {
  // Next id such as C015, based on the highest existing number
  const nums = list.map(x => parseInt(String(x.id).replace(/\D/g, ''), 10) || 0);
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return prefix + String(next).padStart(3, '0');
}

/* ---------- 3. Storage (localStorage wrapper) ---------- */
function load(key, fallbackFn) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore corrupted data and reseed below */ }
  const seed = fallbackFn();
  localStorage.setItem(key, JSON.stringify(seed));
  return seed;
}
function save(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (e) {
    alert('Browser storage is full. Try removing some client photos.');
  }
}
const getClients = () => load(K.clients, seedClients);
const saveClients = v => save(K.clients, v);
const getMatches = () => load(K.matches, seedMatches);
const saveMatches = v => save(K.matches, v);
const getInquiries = () => load(K.inquiries, seedInquiries);
const saveInquiries = v => save(K.inquiries, v);
const getMessages = () => load(K.messages, seedMessages);
const saveMessages = v => save(K.messages, v);
const getStories = () => load(K.stories, seedStories);
const saveStories = v => save(K.stories, v);
const getStaff = () => load(K.staff, () => [{ username: 'admin', password: 'admin123', name: 'Bureau Admin' }]);
const saveStaff = v => save(K.staff, v);
const getClient = id => getClients().find(c => c.id === id);

function resetDemoData() {
  [K.clients, K.matches, K.inquiries, K.messages, K.stories].forEach(k => localStorage.removeItem(k));
}

/* ---------- 4. Sample data ---------- */
function seedClients() {
  // [id, name, gender, age, religion, caste, city, state, education, profession, income, marital, height, status, pref]
  const rows = [
    ['C001', 'Rohan Deshmukh', 'Male', 29, 'Hindu', 'Maratha', 'Pune', 'Maharashtra', "Master's", 'Software Engineer', 1200000, 'Never Married', 175, 'Active',
      { ageMin: 23, ageMax: 28, religion: 'Hindu', city: 'Any', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C002', 'Priya Kulkarni', 'Female', 26, 'Hindu', 'Brahmin', 'Pune', 'Maharashtra', "Bachelor's", 'School Teacher', 600000, 'Never Married', 160, 'Active',
      { ageMin: 27, ageMax: 32, religion: 'Hindu', city: 'Pune', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C003', 'Arjun Reddy', 'Male', 31, 'Hindu', 'Reddy', 'Hyderabad', 'Telangana', "Bachelor's", 'Business Owner', 1800000, 'Never Married', 178, 'Matched',
      { ageMin: 25, ageMax: 30, religion: 'Hindu', city: 'Any', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C004', 'Sneha Iyer', 'Female', 27, 'Hindu', 'Iyer', 'Chennai', 'Tamil Nadu', "Master's", 'Data Analyst', 950000, 'Never Married', 162, 'Active',
      { ageMin: 28, ageMax: 33, religion: 'Hindu', city: 'Any', education: "Master's", maritalStatus: 'Never Married' }],
    ['C005', 'Imran Sheikh', 'Male', 30, 'Muslim', 'Sheikh', 'Mumbai', 'Maharashtra', "Master's", 'Doctor', 2000000, 'Never Married', 177, 'Married',
      { ageMin: 24, ageMax: 29, religion: 'Muslim', city: 'Any', education: "Master's", maritalStatus: 'Never Married' }],
    ['C006', 'Ayesha Khan', 'Female', 27, 'Muslim', 'Khan', 'Mumbai', 'Maharashtra', "Master's", 'Doctor', 1800000, 'Never Married', 163, 'Married',
      { ageMin: 28, ageMax: 33, religion: 'Muslim', city: 'Mumbai', education: "Master's", maritalStatus: 'Never Married' }],
    ['C007', 'David Fernandes', 'Male', 28, 'Christian', 'Roman Catholic', 'Bengaluru', 'Karnataka', "Bachelor's", 'Accountant', 800000, 'Never Married', 172, 'Active',
      { ageMin: 24, ageMax: 28, religion: 'Christian', city: 'Any', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C008', "Sarah D'Souza", 'Female', 26, 'Christian', 'Roman Catholic', 'Bengaluru', 'Karnataka', "Bachelor's", 'Nurse', 550000, 'Never Married', 158, 'Active',
      { ageMin: 27, ageMax: 32, religion: 'Christian', city: 'Bengaluru', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C009', 'Gurpreet Singh', 'Male', 32, 'Sikh', 'Jat', 'Delhi', 'Delhi', "Bachelor's", 'Civil Engineer', 1400000, 'Never Married', 180, 'Active',
      { ageMin: 25, ageMax: 30, religion: 'Sikh', city: 'Any', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C010', 'Simran Kaur', 'Female', 28, 'Sikh', 'Khatri', 'Delhi', 'Delhi', "Master's", 'Architect', 1100000, 'Never Married', 165, 'Active',
      { ageMin: 29, ageMax: 34, religion: 'Sikh', city: 'Delhi', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C011', 'Anjali Patil', 'Female', 25, 'Hindu', 'Maratha', 'Pune', 'Maharashtra', "Bachelor's", 'Graphic Designer', 500000, 'Never Married', 157, 'Active',
      { ageMin: 26, ageMax: 31, religion: 'Hindu', city: 'Pune', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C012', 'Kavya Reddy', 'Female', 28, 'Hindu', 'Reddy', 'Hyderabad', 'Telangana', "Master's", 'Marketing Manager', 1000000, 'Never Married', 164, 'Matched',
      { ageMin: 29, ageMax: 35, religion: 'Hindu', city: 'Hyderabad', education: "Bachelor's", maritalStatus: 'Never Married' }],
    ['C013', 'Vikram Joshi', 'Male', 33, 'Hindu', 'Brahmin', 'Mumbai', 'Maharashtra', "Master's", 'Banker', 2200000, 'Divorced', 176, 'Active',
      { ageMin: 26, ageMax: 32, religion: 'Hindu', city: 'Any', education: "Bachelor's", maritalStatus: 'Any' }],
    ['C014', 'Neha Sharma', 'Female', 29, 'Hindu', 'Brahmin', 'Delhi', 'Delhi', "Master's", 'Lawyer', 1500000, 'Never Married', 166, 'On Hold',
      { ageMin: 29, ageMax: 35, religion: 'Hindu', city: 'Any', education: "Master's", maritalStatus: 'Never Married' }]
  ];
  const fathers = ['Businessman', 'Retired Officer', 'Teacher', 'Engineer', 'Farmer', 'Doctor'];
  const mothers = ['Homemaker', 'Teacher', 'Homemaker', 'Nurse', 'Homemaker', 'Professor'];
  const abouts = [
    'Enjoys trekking, cooking and weekend road trips. Looking for a caring and open-minded partner.',
    'Loves music, reading and spending time with family. Values honesty and respect.',
    'Ambitious and family-oriented. Enjoys cricket and travelling.',
    'Calm, creative and independent. Likes painting and classical music.'
  ];
  return rows.map((r, i) => ({
    id: r[0], name: r[1], gender: r[2], age: r[3], religion: r[4], caste: r[5],
    motherTongue: ({ Pune: 'Marathi', Hyderabad: 'Telugu', Chennai: 'Tamil', Mumbai: 'Hindi', Bengaluru: 'English', Delhi: 'Punjabi' })[r[6]] || 'Hindi',
    city: r[6], state: r[7], education: r[8], profession: r[9], income: r[10],
    maritalStatus: r[11], height: r[12], status: r[13], pref: r[14],
    phone: '98' + String(10000000 + i * 1234567).slice(0, 8),
    email: r[1].toLowerCase().replace(/[^a-z]+/g, '.') + '@example.com',
    fatherOcc: fathers[i % fathers.length], motherOcc: mothers[i % mothers.length],
    siblings: (i % 3) + 1, familyType: i % 2 ? 'Joint' : 'Nuclear',
    about: abouts[i % abouts.length],
    photo: '', createdAt: daysAgo(40 - i * 3)
  }));
}
function seedMatches() {
  return [
    { id: 'M001', aId: 'C001', bId: 'C002', status: 'Proposed', date: daysAgo(4) },
    { id: 'M002', aId: 'C003', bId: 'C012', status: 'Accepted', date: daysAgo(9) },
    { id: 'M003', aId: 'C005', bId: 'C006', status: 'Married', date: daysAgo(30) },
    { id: 'M004', aId: 'C007', bId: 'C008', status: 'Proposed', date: daysAgo(2) }
  ];
}
function seedInquiries() {
  return [
    { id: 'Q001', fromId: 'C004', toId: 'C013', note: 'Sneha liked Vikram\'s profile and wants to know more.', status: 'New', date: daysAgo(1) },
    { id: 'Q002', fromId: 'C009', toId: 'C010', note: 'Family would like to arrange a meeting.', status: 'Accepted', date: daysAgo(5) },
    { id: 'Q003', fromId: 'C011', toId: 'C001', note: 'Anjali is interested in Rohan.', status: 'New', date: daysAgo(2) },
    { id: 'Q004', fromId: 'C013', toId: 'C014', note: 'Asked about Neha\'s availability.', status: 'Declined', date: daysAgo(12) }
  ];
}
function seedMessages() {
  return [
    { id: 'G001', clientId: 'C001', from: 'bureau', text: 'Hello Rohan, we have shared your profile with Priya\'s family.', time: daysAgo(3) },
    { id: 'G002', clientId: 'C001', from: 'client', text: 'Thank you! Please let me know when they respond.', time: daysAgo(3) },
    { id: 'G003', clientId: 'C003', from: 'bureau', text: 'Good news Arjun, Kavya\'s family accepted the proposal.', time: daysAgo(8) },
    { id: 'G004', clientId: 'C008', from: 'client', text: 'Can I update my partner preferences?', time: daysAgo(1) }
  ];
}
function seedStories() {
  return [
    { id: 'S001', couple: 'Imran & Ayesha', city: 'Mumbai', date: daysAgo(20),
      text: 'Both are doctors with very busy schedules. The bureau matched them on values and profession, and they met after just two meetings arranged by our team.' },
    { id: 'S002', couple: 'Karthik & Divya', city: 'Chennai', date: daysAgo(150),
      text: 'Karthik registered in January. By June they were engaged. Their families say the matching was very accurate.' }
  ];
}

/* ---------- 5. Matchmaking logic ---------- */
// How well does candidate `cand` fit what `seeker` is looking for? (5 checks)
function prefScore(seeker, cand) {
  const p = seeker.pref || {};
  const any = v => !v || v === 'Any';
  const checks = [
    { label: 'Age', ok: cand.age >= (p.ageMin || 18) && cand.age <= (p.ageMax || 99) },
    { label: 'Religion', ok: any(p.religion) || p.religion === cand.religion },
    { label: 'Location', ok: any(p.city) || String(p.city).toLowerCase() === String(cand.city).toLowerCase() },
    { label: 'Education', ok: any(p.education) || EDU.indexOf(cand.education) >= EDU.indexOf(p.education) },
    { label: 'Marital status', ok: any(p.maritalStatus) || p.maritalStatus === cand.maritalStatus }
  ];
  const met = checks.filter(c => c.ok).length;
  return { checks, met, total: checks.length, pct: Math.round((met / checks.length) * 100) };
}
// Compatibility = average of "A fits B's wishes" and "B fits A's wishes"
function compatibility(a, b) {
  const ab = prefScore(a, b);   // does b fit what a wants?
  const ba = prefScore(b, a);   // does a fit what b wants?
  return { pct: Math.round((ab.pct + ba.pct) / 2), ab, ba };
}
function findMatches(client) {
  return getClients()
    .filter(c => c.id !== client.id && c.gender !== client.gender && c.status !== 'Married')
    .map(c => ({ client: c, ...compatibility(client, c) }))
    .sort((x, y) => y.pct - x.pct);
}
// Keep client status in step with their match records
function syncClientStatus(clientIds) {
  const matches = getMatches();
  const clients = getClients();
  clientIds.forEach(id => {
    const c = clients.find(x => x.id === id);
    if (!c || c.status === 'On Hold') return;
    const mine = matches.filter(m => m.aId === id || m.bId === id);
    if (mine.some(m => m.status === 'Married')) c.status = 'Married';
    else if (mine.some(m => m.status === 'Accepted')) c.status = 'Matched';
    else if (c.status === 'Matched' || c.status === 'Married') c.status = 'Active';
  });
  saveClients(clients);
}
// Remove every record linked to a client (used when a client is deleted)
function deleteClientEverywhere(id) {
  saveClients(getClients().filter(c => c.id !== id));
  saveMatches(getMatches().filter(m => m.aId !== id && m.bId !== id));
  saveInquiries(getInquiries().filter(q => q.fromId !== id && q.toId !== id));
  saveMessages(getMessages().filter(m => m.clientId !== id));
}

/* ---------- 6. UI pieces ---------- */
const AVATAR_COLORS = ['#1A5276', '#2471a3', '#117a65', '#7d3c98', '#b9770e', '#a93226', '#2e4053'];
function avatar(c, size = 56) {
  if (!c) return `<div class="avatar" style="width:${size}px;height:${size}px;background:#999">?</div>`;
  if (c.photo) return `<img class="avatar" src="${c.photo}" alt="${esc(c.name)}" style="width:${size}px;height:${size}px">`;
  const initials = c.name.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const color = AVATAR_COLORS[c.name.length % AVATAR_COLORS.length];
  return `<div class="avatar" style="width:${size}px;height:${size}px;background:${color};font-size:${Math.round(size / 2.6)}px">${esc(initials)}</div>`;
}
function badge(text, type) {
  const map = { Active: 'ok', Matched: '', Married: 'warn', 'On Hold': 'grey', Proposed: '', Accepted: 'ok', Rejected: 'bad', New: 'warn', Declined: 'bad' };
  const cls = type ?? map[text] ?? '';
  return `<span class="badge ${cls}">${esc(text)}</span>`;
}
function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}
function openModal(html) {
  closeModal();
  const bg = document.createElement('div');
  bg.className = 'modal-bg';
  bg.id = 'modal-bg';
  bg.innerHTML = `<div class="modal">${html}</div>`;
  bg.addEventListener('click', e => { if (e.target === bg) closeModal(); });
  document.body.appendChild(bg);
  return bg;
}
function closeModal() {
  const m = document.getElementById('modal-bg');
  if (m) m.remove();
}
function fillSelect(sel, options, { any = false, placeholder = '' } = {}) {
  let html = '';
  if (placeholder) html += `<option value="">${esc(placeholder)}</option>`;
  if (any) html += '<option value="Any">Any</option>';
  html += options.map(o => (typeof o === 'object'
    ? `<option value="${esc(o.value)}">${esc(o.label)}</option>`
    : `<option value="${esc(o)}">${esc(o)}</option>`)).join('');
  sel.innerHTML = html;
}
function clientOptions(list = getClients()) {
  return list.map(c => ({ value: c.id, label: `${c.name} (${c.id})` }));
}

/* ---------- 7. Login session ---------- */
const getSession = () => { try { return JSON.parse(localStorage.getItem(K.session)); } catch (e) { return null; } };
function logout() { localStorage.removeItem(K.session); location.href = 'login.html'; }

/* ---------- 8. Page shell (sidebar + top bar) ---------- */
const ICONS = {
  logo: '<path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>',
  dashboard: '<rect x="3" y="3" width="7" height="9"/><rect x="14" y="3" width="7" height="5"/><rect x="14" y="12" width="7" height="9"/><rect x="3" y="16" width="7" height="5"/>',
  register: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>',
  clients: '<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',
  matches: '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>',
  inquiries: '<polyline points="22 12 16 12 14 15 10 15 8 12 2 12"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
  messages: '<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
  stories: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  reports: '<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',
  profile: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',
  menu: '<line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/>'
};
const svg = name => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

const STAFF_NAV = [
  ['dashboard', 'Dashboard', 'dashboard.html'],
  ['register', 'Register Client', 'register.html'],
  ['clients', 'Client Directory', 'clients.html'],
  ['matches', 'Matchmaking', 'matches.html'],
  ['inquiries', 'Inquiries', 'inquiries.html'],
  ['messages', 'Messages', 'messages.html'],
  ['stories', 'Success Stories', 'stories.html'],
  ['reports', 'Reports', 'reports.html']
];

// Call this at the top of every protected page.
// Returns the session object, or null (after redirecting) if not allowed.
function initPage(active, title, { staffOnly = false } = {}) {
  const session = getSession();
  if (!session) { location.replace('login.html'); return null; }
  if (staffOnly && session.role !== 'staff') { location.replace('profile.html'); return null; }

  const nav = session.role === 'staff'
    ? STAFF_NAV
    : [
      ['clients', 'My Profile', 'profile.html'],
      ['messages', 'Messages', 'messages.html'],
      ['stories', 'Success Stories', 'stories.html']
    ];

  const main = document.getElementById('page');
  const layout = document.createElement('div');
  layout.className = 'layout';
  layout.innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="brand">${svg('logo')} MatrimonyHub</div>
      <nav class="nav">
        ${nav.map(([key, label, href]) =>
    `<a href="${href}" class="${key === active ? 'active' : ''}">${svg(key)}<span>${label}</span></a>`).join('')}
        <a href="#" id="logout-link">${svg('logout')}<span>Log out</span></a>
      </nav>
      <div class="sidebar-foot">
        ${session.role === 'staff' ? '<a href="#" id="reset-link" style="color:#a9cce3">Reset demo data</a><br>' : ''}
        Demo project - data saved in your browser
      </div>
    </aside>
    <div class="overlay" id="overlay"></div>
    <div class="main-col">
      <header class="topbar">
        <button class="menu-btn" id="menu-btn" aria-label="Open menu"><svg viewBox="0 0 24 24">${ICONS.menu}</svg></button>
        <h2>${esc(title)}</h2>
        <div class="user-chip">
          <div class="who">${esc(session.name)}<small>${session.role === 'staff' ? 'Bureau staff' : 'Client'}</small></div>
          <div class="avatar-sm">${esc(session.name[0].toUpperCase())}</div>
        </div>
      </header>
    </div>`;
  document.body.insertBefore(layout, main);
  layout.querySelector('.main-col').appendChild(main);

  const sidebar = $('#sidebar'), overlay = $('#overlay');
  const toggle = open => { sidebar.classList.toggle('open', open); overlay.classList.toggle('show', open); };
  $('#menu-btn').addEventListener('click', () => toggle(!sidebar.classList.contains('open')));
  overlay.addEventListener('click', () => toggle(false));
  $('#logout-link').addEventListener('click', e => { e.preventDefault(); logout(); });
  const reset = $('#reset-link');
  if (reset) reset.addEventListener('click', e => {
    e.preventDefault();
    if (confirm('Reset all clients, matches, inquiries, messages and stories back to the sample data?')) {
      resetDemoData();
      location.reload();
    }
  });
  return session;
}
