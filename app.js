const APP_KEY = 'private-job-live-v2';
const LEGACY_KEY = 'private-job-demo-v1';
const BRAND = 'Private Job';
const SHORT_BRAND = 'Pvt Job';
const PUBLIC_ORIGIN = 'https://socicalsall30-a11y.github.io/private-job';
const SUPABASE_CONFIG_KEY = 'private-job-supabase-config';
const CARD_THEMES = {
  navy: { label: 'Executive Navy & Mint', bg: '#102c3b', accent: '#73e0bd', text: '#f6f7f2', muted: '#c7d8d6', gold: '#f6b95b' },
  emerald: { label: 'Emerald Corporate Green', bg: '#064e3b', accent: '#f6b95b', text: '#ffffff', muted: '#d1fae5', gold: '#f6b95b' },
  slate: { label: 'Royal Slate & Gold', bg: '#1e293b', accent: '#f59e0b', text: '#ffffff', muted: '#cbd5e1', gold: '#f59e0b' }
};
const LOCATION_DATA = {
  'Andaman and Nicobar Islands': ['Port Blair'], 'Andhra Pradesh': ['Anantapur', 'Guntur', 'Kurnool', 'Nellore', 'Vijayawada', 'Visakhapatnam'], 'Arunachal Pradesh': ['Itanagar', 'Tawang'], 'Assam': ['Dibrugarh', 'Guwahati', 'Jorhat', 'Silchar'], 'Bihar': ['Darbhanga', 'Gaya', 'Muzaffarpur', 'Patna', 'Purnia'], 'Chandigarh': ['Chandigarh'], 'Chhattisgarh': ['Bhilai', 'Bilaspur', 'Raipur'], 'Dadra and Nagar Haveli and Daman and Diu': ['Daman', 'Silvassa'], 'Delhi': ['Central Delhi', 'East Delhi', 'New Delhi', 'North Delhi', 'South Delhi', 'West Delhi'], 'Goa': ['Margao', 'Panaji'], 'Gujarat': ['Ahmedabad', 'Gandhinagar', 'Rajkot', 'Surat', 'Vadodara'], 'Haryana': ['Faridabad', 'Gurugram', 'Hisar', 'Panipat', 'Rohtak'], 'Himachal Pradesh': ['Dharamshala', 'Shimla'], 'Jammu and Kashmir': ['Jammu', 'Srinagar'], 'Jharkhand': ['Bokaro', 'Dhanbad', 'Jamshedpur', 'Ranchi'], 'Karnataka': ['Bengaluru', 'Hubballi', 'Mangaluru', 'Mysuru'], 'Kerala': ['Kochi', 'Kozhikode', 'Thiruvananthapuram'], 'Ladakh': ['Leh'], 'Lakshadweep': ['Kavaratti'], 'Madhya Pradesh': ['Bhopal', 'Gwalior', 'Indore', 'Jabalpur'], 'Maharashtra': ['Aurangabad', 'Mumbai', 'Nagpur', 'Nashik', 'Pune', 'Thane'], 'Manipur': ['Imphal'], 'Meghalaya': ['Shillong'], 'Mizoram': ['Aizawl'], 'Nagaland': ['Dimapur', 'Kohima'], 'Odisha': ['Bhubaneswar', 'Cuttack', 'Rourkela'], 'Puducherry': ['Puducherry'], 'Punjab': ['Amritsar', 'Jalandhar', 'Ludhiana', 'Patiala'], 'Rajasthan': ['Ajmer', 'Jaipur', 'Jodhpur', 'Kota', 'Udaipur'], 'Sikkim': ['Gangtok'], 'Tamil Nadu': ['Chennai', 'Coimbatore', 'Madurai', 'Salem', 'Tiruchirappalli'], 'Telangana': ['Hyderabad', 'Warangal'], 'Tripura': ['Agartala'], 'Uttar Pradesh': ['Agra', 'Ghaziabad', 'Gautam Buddha Nagar / Noida', 'Kanpur', 'Lucknow', 'Meerut', 'Varanasi'], 'Uttarakhand': ['Dehradun', 'Haridwar', 'Nainital'], 'West Bengal': ['Asansol', 'Durgapur', 'Howrah', 'Kolkata', 'Siliguri']
};

const seed = {
  inviteCodes: [],
  users: [
    { id: 'admin-1', role: 'admin', name: 'Super Admin', email: 'socicalsall30@gmail.com', password: 'change-me' }
  ],
  jobs: [],
  inquiries: [],
  applications: []
};

const state = {
  store: null,
  route: 'home',
  profileId: null,
  authMode: 'login',
  modal: null,
  drawer: false,
  toast: null,
  toastTimer: null,
  quickDraft: null,
  supabaseError: '',
  filters: { state: '', district: '', salary: '', search: '' },
  cardOptions: { theme: 'navy', showPhone: false, phone: '' },
  secretTaps: 0,
  secretTest: false,
  jobId: null,
  candidateMode: 'login',
  adminMode: 'email',
  secretTapTimer: null,
  lastTouchAt: 0
};

const app = document.querySelector('#app');

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function escapeHtml(value) { return String(value ?? '').replace(/[&<>'"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[c])); }
function initials(name) { return String(name).split(' ').map(part => part[0]).join('').slice(0, 2).toUpperCase(); }
function stars(rating) { return `${'★'.repeat(rating)}${'☆'.repeat(5 - rating)}`; }
function formatMinutes(minutes) { return minutes >= 60 ? `${(minutes / 60).toFixed(1)} hrs` : `${minutes} mins`; }
function formatDate(date) { return new Intl.DateTimeFormat('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }).format(new Date(date)); }
function salaryAmount(value) { const numbers = String(value || '').replace(/,/g, '').match(/\d+(?:\.\d+)?/g); if (!numbers?.length) return null; const amount = Number(numbers[0]); return /lpa|lakhs?/i.test(value) ? amount * 100000 : /k/i.test(value) ? amount * 1000 : amount; }
function isFraudText(value) {
  const text = String(value || '').toLowerCase().replace(/[₹,]/g, ' ');
  const amount = String.raw`(?:\b(?:rs\.?|inr)?\s*\d{2,6}\b|₹\s*\d+)`;
  return new RegExp(`(?:pay|payment|charge|charges|fee|fees|deposit|advance|registration)\\s*(?:of|is|:|-)?\\s*${amount}`, 'i').test(text)
    || /(?:form|document|registration|apply)\s*(?:fee|fees|charge|charges)/i.test(text)
    || /(?:pahle|pehle)\s*pay|amount\s*pay|online\s*pay|pay\s*kar|document\s*ke\s*sath\s*pay/i.test(text)
    || /charge\s*apply|apply\s*charge|job\s*charge|advance\s*payment|security\s*deposit/i.test(text)
    || (/no\s*interview\s*direct\s*joining/i.test(text) && /(?:pay|payment|fee|fees|charge|deposit|advance)/i.test(text));
}
function fraudWarning(value) { return isFraudText(value) ? '<div class="error-banner fraud-warning" role="alert"><strong>Posting blocked by Fraud Guard.</strong> Genuine Private Job listings never ask candidates for registration, document, application, security, or advance fees. Remove the payment language before publishing.</div>' : ''; }
function jobMetadata(job) { if (job.metadata) return job.metadata; const tags = Array.isArray(job.tags) ? job.tags : []; const raw = tags.find(tag => typeof tag === 'string' && tag.trim().startsWith('{')); try { return raw ? JSON.parse(raw) : {}; } catch { return {}; } }
function jobLabels(job) { const tags = Array.isArray(job.tags) ? job.tags : Array.isArray(job.tags?.labels) ? job.tags.labels : []; return tags.filter(tag => typeof tag === 'string' && !tag.trim().startsWith('{') && tag.trim()); }
function formatSalaryRange(min, max, fallback = '') { const a = Number(min) || 0, b = Number(max) || 0; const money = n => n >= 100000 ? `₹${(n / 100000).toFixed(1).replace('.0','')} LPA` : `₹${Math.round(n).toLocaleString('en-IN')}`; return a || b ? `${money(a || b)}${b && b !== a ? ` – ${b >= 100000 ? `₹${(b / 100000).toFixed(1).replace('.0','')} LPA` : `₹${Math.round(b).toLocaleString('en-IN')}`}` : ''}` : fallback; }
function jobForId(id) { return state.store.jobs.find(job => job.id === id); }

function currentUser() { return state.store.users.find(user => user.id === state.store.session?.userId) || null; }
function hrById(hrId) { return state.store.users.find(user => user.role === 'hr' && user.hrId === hrId); }
function sortedHrs() { return state.store.users.filter(user => user.role === 'hr').sort((a, b) => b.rating - a.rating || b.engagementMinutes - a.engagementMinutes || new Date(a.createdAt) - new Date(b.createdAt)); }
function sortedJobs() { const { state: selectedState, district, salary, search } = state.filters; const keyword = search.trim().toLowerCase(); return state.store.jobs.map(job => ({ ...job, hr: hrById(job.hrId) || { hrId: job.hrId || 'Unassigned', rating: 0, engagementMinutes: 0, createdAt: new Date().toISOString() } })).filter(job => { const location = `${job.location || ''} ${job.state || ''} ${job.district || ''}`.toLowerCase(); if (selectedState && !(job.state || '').toLowerCase().includes(selectedState.toLowerCase()) && !location.includes(selectedState.toLowerCase())) return false; if (district && !(job.district || '').toLowerCase().includes(district.toLowerCase()) && !String(job.location || '').toLowerCase().includes(district.toLowerCase())) return false; const amount = salaryAmount(job.salary); if (salary === '15000' && !(amount !== null && amount <= 15000)) return false; if (salary === '20000' && !(amount !== null && amount <= 20000)) return false; if (salary === '30000' && !(amount !== null && amount <= 30000)) return false; if (salary === '40000' && !(amount !== null && amount <= 40000)) return false; if (salary === '40000+' && !(amount !== null && amount >= 40000)) return false; return true; }).sort((a, b) => { const aMatch = keyword && `${a.title} ${a.category} ${a.company}`.toLowerCase().includes(keyword) ? 1 : 0; const bMatch = keyword && `${b.title} ${b.category} ${b.company}`.toLowerCase().includes(keyword) ? 1 : 0; return bMatch - aMatch || b.hr.rating - a.hr.rating || b.hr.engagementMinutes - a.hr.engagementMinutes || new Date(a.hr.createdAt) - new Date(b.hr.createdAt); }); }
function persist() { localStorage.setItem(APP_KEY, JSON.stringify(state.store)); }
function showToast(message) { clearTimeout(state.toastTimer); state.toast = message; render(); state.toastTimer = setTimeout(() => { state.toast = null; render(); }, 3000); }
function getSupabaseConfig() {
  try { return JSON.parse(localStorage.getItem(SUPABASE_CONFIG_KEY)) || window.PVT_JOB_SUPABASE || { url: '', anonKey: '' }; } catch { return window.PVT_JOB_SUPABASE || { url: '', anonKey: '' }; }
}
function supabaseEnabled() { const config = getSupabaseConfig(); return Boolean(config?.url && config?.anonKey); }
function supabaseHeaders() { return { apikey: getSupabaseConfig().anonKey, Authorization: `Bearer ${getSupabaseConfig().anonKey}`, 'Content-Type': 'application/json', Prefer: 'return=minimal,resolution=merge-duplicates' }; }
async function supabaseRequest(table, options = {}) {
  if (!supabaseEnabled()) return null;
  const config = getSupabaseConfig();
  const response = await fetch(`${config.url.replace(/\/$/, '')}/rest/v1/${table}`, { ...options, headers: { ...supabaseHeaders(), ...(options.headers || {}) } });
  if (!response.ok) throw new Error(`Supabase ${table} request failed (${response.status})`);
  return response.status === 204 ? null : response.json();
}
function remoteRecord(table, record) {
  if (table === 'hr_accounts') return { id: record.id, hr_id: record.hrId, role: 'hr', name: record.name, company: record.company, phone: record.phone, email: record.email, password: record.password, rating: record.rating, engagement_minutes: record.engagementMinutes, created_at: record.createdAt, verified: record.verified, open_for_roles: record.openForRoles, photo: record.photo };
  if (table === 'invite_codes') return { code: record.code, status: record.status === 'Unused' ? 'Available' : record.status, created_at: record.createdAt, copied_at: record.copiedAt, used_at: record.usedAt, used_by: record.usedBy };
  if (table === 'job_listings') return { id: record.id, title: record.title, company: record.company, location: record.location, state: record.state, district: record.district, salary: record.salary, category: record.category, contact: record.contact, tags: record.tags || [], type: record.type, hr_id: record.hrId, poster_image_data: record.posterImageData, posted_at: record.postedAt };
  if (table === 'company_inquiries') return { id: record.id, company: record.company, contact: record.contact, brief: record.brief, hr_id: record.hrId, created_at: record.createdAt };
  if (table === 'job_applications') return { id: record.id, job_id: record.jobId, hr_id: record.hrId, full_name: record.fullName, mobile: record.mobile, address: record.address, experience: record.experience, cv_url: record.cvUrl || '', created_at: record.createdAt };
  return record;
}
function localUser(record) { return { ...record, hrId: record.hrId || record.hr_id, engagementMinutes: record.engagementMinutes ?? record.engagement_minutes ?? 0, createdAt: record.createdAt || record.created_at, openForRoles: record.openForRoles ?? record.open_for_roles ?? false }; }
function localJob(record) { return { ...record, hrId: record.hrId || record.hr_id, posterImageData: record.posterImageData || record.poster_image_data, postedAt: record.postedAt || record.posted_at }; }
function localInquiry(record) { return { ...record, hrId: record.hrId || record.hr_id, createdAt: record.createdAt || record.created_at }; }
function localApplication(record) { return { ...record, jobId: record.jobId || record.job_id, hrId: record.hrId || record.hr_id, createdAt: record.createdAt || record.created_at, cvUrl: record.cvUrl || record.cv_url }; }
async function writeRemote(table, record) {
  if (!supabaseEnabled()) return;
  try { await supabaseRequest(table, { method: 'POST', body: JSON.stringify(remoteRecord(table, record)) }); } catch (error) { state.supabaseError = error.message; }
}
async function pullRemoteStore() {
  if (!supabaseEnabled()) return;
  try {
    const safeRequest = (table, options) => supabaseRequest(table, options).catch(() => null);
    const [users, invites, jobs, inquiries, applications] = await Promise.all([
      safeRequest('hr_accounts', { method: 'GET' }), safeRequest('invite_codes', { method: 'GET' }),
      safeRequest('job_listings', { method: 'GET' }), safeRequest('company_inquiries', { method: 'GET' }),
      safeRequest('job_applications', { method: 'GET' })
    ]);
    const admin = state.store.users.find(user => user.role === 'admin') || seed.users[0];
    const candidates = state.store.users.filter(user => user.role === 'candidate');
    state.store.users = [{ ...seed.users[0], ...admin }, ...candidates, ...(users || []).map(user => ({ ...localUser(user), role: 'hr' }))];
    state.store.inviteCodes = (invites || []).map(code => ({ ...code, status: code.status === 'Unused' ? 'Available' : code.status, createdAt: code.createdAt || code.created_at, copiedAt: code.copiedAt || code.copied_at, usedAt: code.usedAt || code.used_at, usedBy: code.usedBy || code.used_by }));
    state.store.jobs = (jobs || []).map(localJob);
    state.store.inquiries = (inquiries || []).map(localInquiry);
    if (applications) state.store.applications = applications.map(localApplication);
    persist(); render();
  } catch (error) { state.supabaseError = error.message; render(); }
}
function loadStore() {
  try {
    const current = localStorage.getItem(APP_KEY);
    if (current) state.store = JSON.parse(current);
    else {
      const legacy = JSON.parse(localStorage.getItem(LEGACY_KEY) || 'null');
      const sampleNames = new Set(['Ananya Mehta', 'Rohit Verma', 'Kavya Nair', 'Imran Khan', 'Pooja Shah', 'Siddharth Rao']);
      state.store = legacy ? { ...clone(seed), users: [seed.users[0], ...(legacy.users || []).filter(user => user.role === 'hr' && !sampleNames.has(user.name))], jobs: (legacy.jobs || []).filter(job => !String(job.id || '').startsWith('job-')), inquiries: legacy.inquiries || [] } : clone(seed);
    }
  } catch { state.store = clone(seed); }
  const removedSampleNames = new Set(['Ananya Mehta', 'Rohit Verma', 'Kavya Nair', 'Imran Khan', 'Pooja Shah', 'Siddharth Rao']);
  state.store.users = [seed.users[0], ...(state.store.users || []).filter(user => user.id !== seed.users[0].id && (user.role !== 'hr' || !removedSampleNames.has(user.name)))];
  state.store.inviteCodes = (state.store.inviteCodes || []).map(code => code.status === 'Unused' ? { ...code, status: 'Available' } : code);
  if (!state.store.session) state.store.session = null;
  if (!Array.isArray(state.store.applications)) state.store.applications = [];
}
function setHash(route, profileId = null) {
  const hash = profileId ? `#/profile/${encodeURIComponent(profileId)}` : `#/${route === 'home' ? '' : route}`;
  if (window.location.hash !== hash) window.location.hash = hash; else { state.route = route; state.profileId = profileId; render(); }
}
function readHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('profile/')) { state.route = 'profile'; state.profileId = decodeURIComponent(raw.split('/')[1] || 'HR-1001'); return; }
  const path = window.location.pathname.replace(/^\/+|\/+$/g, '');
  if (!raw && path.startsWith('profile/')) { state.route = 'profile'; state.profileId = decodeURIComponent(path.split('/')[1] || 'HR-1001'); return; }
  state.route = raw || path || 'home';
  state.profileId = null;
}
function socialLinks() { return `<div class="social-links"><a href="https://wa.me/919876543210" target="_blank" rel="noopener">WhatsApp</a><a href="https://t.me/privatejob" target="_blank" rel="noopener">Telegram</a><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a><a href="https://www.facebook.com/" target="_blank" rel="noopener">Facebook</a><a href="https://x.com/" target="_blank" rel="noopener">X</a></div>`; }
function navItems() {
  const user = currentUser();
  const dashboard = user?.role === 'admin' ? 'Admin' : user?.role === 'hr' ? 'Dashboard' : user?.role === 'candidate' ? 'Candidate' : 'Sign in';
  return [
    { route: 'home', icon: '⌂', label: 'Home' },
    { route: 'hr-directory', icon: '✦', label: 'HRs' },
    { route: 'jobs', icon: '▤', label: 'Jobs' },
    { route: user?.role === 'hr' ? 'dashboard' : user?.role === 'candidate' ? 'candidate' : 'auth', icon: user?.role === 'hr' ? '◉' : user?.role === 'candidate' ? '◎' : '↗', label: dashboard },
    { route: user?.role === 'hr' ? 'profile' : 'about', icon: user?.role === 'hr' ? '◎' : '↗', label: user?.role === 'hr' ? 'My card' : 'About' }
  ];
}
function stateOptions(selected = '') { return `<option value="">All India</option>${Object.keys(LOCATION_DATA).map(name => `<option value="${escapeHtml(name)}" ${name === selected ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}`; }
function districtOptions(selectedState = '', selected = '') { const districts = LOCATION_DATA[selectedState] || []; return `<option value="">All districts</option>${districts.map(name => `<option value="${escapeHtml(name)}" ${name === selected ? 'selected' : ''}>${escapeHtml(name)}</option>`).join('')}`; }
function jobFilters() { const f = state.filters; return `<section class="panel job-filters"><div class="section-heading"><div><span class="eyebrow">Find your location</span><h2>Smart job search</h2><p>All India is shown by default. Choose a state and district to strictly narrow active roles.</p></div><button class="button secondary compact" data-action="clear-filters">Clear filters</button></div><div class="form-grid filter-grid"><div class="field"><label for="job-search">Search role or category</label><input id="job-search" data-filter="search" value="${escapeHtml(f.search)}" placeholder="Back Office, Salesman…" /></div><div class="field"><label for="job-state">State</label><select id="job-state" data-filter="state">${stateOptions(f.state)}</select></div><div class="field"><label for="job-district">District</label><select id="job-district" data-filter="district" ${f.state ? '' : 'disabled'}>${districtOptions(f.state, f.district)}</select></div><div class="field"><label for="job-salary">Salary</label><select id="job-salary" data-filter="salary"><option value="">All Salaries</option><option value="15000" ${f.salary === '15000' ? 'selected' : ''}>Up to ₹15,000</option><option value="20000" ${f.salary === '20000' ? 'selected' : ''}>Up to ₹20,000</option><option value="30000" ${f.salary === '30000' ? 'selected' : ''}>Up to ₹30,000</option><option value="40000" ${f.salary === '40000' ? 'selected' : ''}>Up to ₹40,000</option><option value="40000+" ${f.salary === '40000+' ? 'selected' : ''}>₹40,000+</option></select></div></div></section>`; }
function backButton() { return '<button class="back-button" data-action="back">← Back</button>'; }
function aboutView() { const hrs = sortedHrs().slice(0, 6); return layout(`<main class="page"><div class="subpage-top">${backButton()}<span class="eyebrow">About ${SHORT_BRAND}</span></div><section class="hero"><div><span class="hero-kicker">Trusted hiring, faster</span><h1>Clear signals for better <em>private-sector hiring.</em></h1><p>Private Job connects candidates and companies with real HR recruiters, transparent ranking signals, and direct hiring context.</p><p class="helper"><strong>Created by Shiv Kumar</strong> · Sector 62, Noida, NCR · <a class="inline-link" href="mailto:rajanyadav0988@gmail.com">rajanyadav0988@gmail.com</a></p></div></section><div class="share-tools"><button class="button mint" data-action="share-website-qr">Share Website QR Card</button><span class="helper">Download a high-resolution card with a scannable PJ QR.</span></div><section class="section"><div class="section-heading"><div><h2>Best Top-Rated HRs</h2><p>Highest star rating first, then active watch time.</p></div></div>${hrs.length ? `<div class="feed-grid three">${hrs.map(hrCard).join('')}</div>` : '<div class="empty">Top-rated HR profiles will appear here after real recruiters register.</div>'}</section><section class="section"><div class="section-heading"><div><h2>Verified Hiring Companies</h2><p>Companies can send a hiring brief directly through a recruiter profile.</p></div></div><div class="company-showcase"><span class="badge">Verified network</span><h3>Hiring teams that value clear recruiter ownership.</h3><p class="helper">Company verification and inquiry routing are prepared in the Supabase-ready data layer. Use “Hire Through Me” on any HR profile to start a conversation.</p><div class="hero-actions"><button class="button secondary compact" data-action="open-admin-access">Super Admin Access</button></div>${socialLinks()}</div></section></main>`); }
function firstMatch(text, patterns) { for (const pattern of patterns) { const match = text.match(pattern); if (match?.[1]) return match[1].trim(); } return ''; }
function parseWhatsAppJobMessage(raw) {
  const text = String(raw || '').replace(/\r/g, ''); const lines = text.split('\n').map(line => line.trim()).filter(Boolean);
  const title = firstMatch(text, [/job\s*title\s*[:\-]\s*(.+)/i, /role\s*[:\-]\s*(.+)/i, /position\s*[:\-]\s*(.+)/i]) || lines.find(line => !/^(location|salary|ctc|category|role category|contact|phone|email|company|vacancies|skills|benefits)\s*[:\-]/i.test(line)) || '';
  const location = firstMatch(text, [/location\s*[:\-]\s*(.+)/i, /based\s*in\s*[:\-]?\s*(.+)/i]);
  const salary = firstMatch(text, [/(?:salary|ctc|package|compensation)\s*[:\-]\s*(.+)/i]) || (text.match(/(?:₹|rs\.?|inr)\s*[\d,.]+\s*(?:[-–]\s*(?:₹|rs\.?|inr)?\s*[\d,.]+)?\s*(?:lpa|lakhs?|per month|pm)?/i) || [])[0] || '';
  const category = firstMatch(text, [/role\s*category\s*[:\-]\s*(.+)/i, /category\s*[:\-]\s*(.+)/i, /department\s*[:\-]\s*(.+)/i]);
  const email = (text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i) || [])[0] || ''; const phone = (text.match(/(?:\+?91[\s-]?)?[6-9]\d{9}/) || [])[0] || '';
  const contact = firstMatch(text, [/contact\s*[:\-]\s*(.+)/i, /apply\s*[:\-]\s*(.+)/i]) || [email, phone].filter(Boolean).join(' · ');
  const company = firstMatch(text, [/company\s*[:\-]\s*(.+)/i, /organisation\s*[:\-]\s*(.+)/i]);
  const vacancies = firstMatch(text, [/(?:vacancies|openings|positions)\s*[:\-]\s*(\d+)/i]);
  const skills = firstMatch(text, [/skills?\s*[:\-]\s*(.+)/i, /requirements?\s*[:\-]\s*(.+)/i]);
  const benefits = firstMatch(text, [/benefits?\s*[:\-]\s*(.+)/i, /perks?\s*[:\-]\s*(.+)/i]);
  return { rawMessage: text, title, location, salary, category, contact, company, vacancies: vacancies || '1', skills: skills || '', benefits: benefits || '', type: 'Full-time', fraudBlocked: isFraudText(text) };
}
function categoryOptions(selected = '') { const items = ['Sales & MR','Delivery & Logistics','Security Guard & Supervisor','Packing, Helper & Housekeeping','Telecaller & Customer Support','Accountant & Back Office','Salon, Barber & Beauty','Driver & Field Staff','IT, Data & Tech','Other']; return items.map(item => `<option value="${escapeHtml(item)}" ${selected === item ? 'selected' : ''}>${escapeHtml(item)}</option>`).join(''); }
function benefitOptions(selected = []) { const items = ['PF','ESIC','Bonus / Incentives','Free Food','Free Room / Stay','TA / DA','Free Uniform','Weekly Off']; return items.map(item => `<label class="chip-check"><input type="checkbox" name="benefits" value="${escapeHtml(item)}" ${selected.includes(item) ? 'checked' : ''} /><span>${escapeHtml(item)}</span></label>`).join(''); }
function quickParserPanel(role, user) {
  const draft = state.quickDraft || {}; const hrs = sortedHrs(); const selectedHr = draft.hrId || (role === 'hr' ? user.hrId : hrs[0]?.hrId || ''); const remote = getSupabaseConfig(); const meta = draft;
  const salaryMin = Number(meta.salaryMin || 5000), salaryMax = Number(meta.salaryMax || 25000);
  return `<section class="panel quick-poster"><div class="section-heading"><div><span class="eyebrow">Premium job publishing</span><h2>Quick WhatsApp Job Poster</h2><p>Paste a job forward to auto-fill the posting form. Fraud Guard blocks fee and payment requests before publication.</p></div><span class="tag mint">Fraud Guard active</span></div>
  <form class="form-grid" data-form="quick-parser"><div class="field"><label for="quick-raw">Paste WhatsApp Job Message</label><textarea id="quick-raw" name="rawMessage" required placeholder="Job Title: Sales Executive\nCompany: Acme Pvt Ltd\nLocation: Pune\nSalary: ₹18,000–₹25,000\nVacancies: 4\nBenefits: PF, ESIC\nSkills: Communication, field sales\nContact: 9876543210">${escapeHtml(draft.rawMessage || '')}</textarea></div>${fraudWarning(draft.rawMessage || '')}<div class="form-grid two"><div class="field"><label for="quick-company">Company</label><input id="quick-company" name="company" value="${escapeHtml(draft.company || '')}" placeholder="Company name" /></div><div class="field"><label for="quick-hr">Recruiter HR ID</label>${role === 'hr' ? `<input id="quick-hr" name="hrId" value="${escapeHtml(selectedHr)}" readonly />` : `<select id="quick-hr" name="hrId" required><option value="">Select HR</option>${hrs.map(hr => `<option value="${escapeHtml(hr.hrId)}" ${hr.hrId === selectedHr ? 'selected' : ''}>${escapeHtml(hr.hrId)} · ${escapeHtml(hr.name)}</option>`).join('')}</select>`}</div></div><div class="field"><label for="quick-image">Attach job poster image (optional)</label><input id="quick-image" type="file" accept="image/*" data-action="quick-poster-image" /></div><button class="button mint full">Smart Auto-Fill Fields</button></form>
  ${draft.title ? `<form class="form-grid quick-preview" data-form="quick-publish"><div class="section-heading"><div><h3>Ready-to-publish job card</h3><p>Review every field before publishing.</p></div>${draft.fraudBlocked ? '<span class="tag danger">Blocked</span>' : '<span class="verified">Ready for review</span>'}</div>${fraudWarning(draft.rawMessage || '')}<div class="form-grid two"><div class="field"><label>Job Title</label><input name="title" required value="${escapeHtml(draft.title)}" /></div><div class="field"><label>Company</label><input name="company" value="${escapeHtml(draft.company)}" /></div><div class="field"><label>Location</label><input name="location" required value="${escapeHtml(draft.location)}" /></div><div class="field"><label>State</label><select name="state">${stateOptions(draft.state || '')}</select></div><div class="field"><label>District</label><select name="district">${districtOptions(draft.state || '', draft.district || '')}</select></div><div class="field"><label>Category</label><select name="category">${categoryOptions(draft.category || '')}</select></div><div class="field"><label>Custom category (if Other)</label><input name="customCategory" value="${escapeHtml(draft.customCategory || '')}" placeholder="Your category" /></div><div class="field"><label>Total Vacancies</label><input name="vacancies" type="number" min="1" value="${escapeHtml(draft.vacancies || '1')}" /></div><div class="field"><label>Valid Until</label><input name="validUntil" type="date" value="${escapeHtml(draft.validUntil || '')}" /></div><div class="field"><label>Contact</label><input name="contact" value="${escapeHtml(draft.contact)}" /></div></div><div class="salary-editor"><label>Salary range</label><div class="salary-sliders"><input type="range" name="salaryMinRange" min="5000" max="100000" step="1000" value="${salaryMin}" /><input type="range" name="salaryMaxRange" min="5000" max="100000" step="1000" value="${salaryMax}" /></div><div class="form-grid two"><input name="salaryMin" type="number" min="5000" max="100000" value="${salaryMin}" placeholder="Min ₹" /><input name="salaryMax" type="number" min="5000" max="100000" value="${salaryMax}" placeholder="Max ₹" /></div><p class="salary-preview">${formatSalaryRange(salaryMin, salaryMax, draft.salary || 'Set a salary range')}</p></div><div class="field"><label>Benefits</label><div class="chip-list">${benefitOptions(Array.isArray(draft.benefits) ? draft.benefits : String(draft.benefits || '').split(/[,·]/).map(x => x.trim()).filter(Boolean))}</div></div><div class="field"><label>Skills &amp; Responsibilities</label><textarea name="skills" placeholder="Skills, responsibilities, duty timings, interview address, and requirements">${escapeHtml(draft.skills || '')}</textarea></div><label class="switch"><input type="checkbox" name="immediate" ${draft.immediate ? 'checked' : ''} /><span class="switch-track"></span> Immediate Joining</label><input type="hidden" name="hrId" value="${escapeHtml(selectedHr)}" /><input type="hidden" name="posterImageData" value="${escapeHtml(draft.posterImageData || '')}" /><button class="button saffron full" ${draft.fraudBlocked ? 'disabled' : ''}>Publish Verified Job</button></form>` : ''}
  <form class="supabase-form" data-form="supabase-settings"><div class="section-heading"><div><h3>Supabase connection</h3><p>${supabaseEnabled() ? 'Connected configuration saved locally. Remote pulls run on page load.' : 'Optional REST adapter ready for the existing schema.'}</p></div><span class="tag">${supabaseEnabled() ? 'Configured' : 'Local mode'}</span></div><div class="form-grid two"><div class="field"><label for="supabase-url">Supabase URL</label><input id="supabase-url" name="url" type="url" value="${escapeHtml(remote.url || '')}" /></div><div class="field"><label for="supabase-key">Anon Key</label><input id="supabase-key" name="anonKey" value="${escapeHtml(remote.anonKey || '')}" /></div></div><button class="button secondary compact">Save Supabase settings</button></form></section>`;
}
function navigate(route) {
  state.drawer = false;
  if (route === 'auth') { state.modal = 'role-select'; render(); return; }
  if (route === 'profile') { const user = currentUser(); setHash('profile', user?.hrId || 'HR-1001'); return; }
  setHash(route);
}

function layout(content) {
  const user = currentUser();
  const active = state.route;
  return `<div class="app-shell">
    <header class="topbar">
        <button class="brand" data-action="secret-trigger" aria-label="Go to Private Job home">
        <span class="brand-mark">PJ</span><span class="brand-copy"><span class="brand-name">${BRAND} <span class="live-badge">● LIVE</span></span><span class="brand-tag">24×7 Active Job Updates for You</span></span>
      </button>
      <nav class="desktop-nav" aria-label="Desktop navigation">
        <button class="nav-link ${active === 'home' ? 'active' : ''}" data-action="navigate" data-route="home">Home</button>
        <button class="nav-link ${active === 'hr-directory' ? 'active' : ''}" data-action="navigate" data-route="hr-directory">HR directory</button>
        <button class="nav-link ${active === 'jobs' ? 'active' : ''}" data-action="navigate" data-route="jobs">Private jobs</button>
        ${user?.role === 'hr' ? `<button class="nav-link ${active === 'dashboard' ? 'active' : ''}" data-action="navigate" data-route="dashboard">Dashboard</button>` : ''}
        ${user?.role === 'admin' ? `<button class="nav-link ${active === 'admin' ? 'active' : ''}" data-action="navigate" data-route="admin">Super Admin</button>` : ''}
        <button class="nav-link ${active === 'about' ? 'active' : ''}" data-action="navigate" data-route="about">About</button>
      </nav>
      <div class="top-actions"><span class="header-user">${user ? `${user.role === 'candidate' ? '<span class="badge">Candidate</span> ' : ''}Signed in as <strong>${escapeHtml(user.name)}</strong>` : 'Verified hiring network'}</span><button class="icon-button desktop-menu-button" data-action="toggle-drawer" aria-label="Open menu">☰</button></div>
    </header>
    ${content}
    <footer class="footer"><strong>${BRAND}</strong> · The faster route to trusted private-sector hiring.<br />Built for India with the ${SHORT_BRAND} promise: clear IDs, clear signals.${socialLinks()}</footer>
    <nav class="bottom-nav" aria-label="Mobile navigation">${navItems().map(item => `<button class="${(active === item.route || (item.route === 'auth' && state.modal === 'auth')) ? 'active' : ''}" data-action="navigate" data-route="${item.route}"><b>${item.icon}</b><span>${item.label}</span></button>`).join('')}</nav>
    ${state.drawer ? drawer() : ''}
    ${state.modal ? modal() : ''}
    ${state.toast ? `<div class="toast" role="status">${escapeHtml(state.toast)}</div>` : ''}
  </div>`;
}
function drawer() {
  const user = currentUser();
  return `<div class="drawer-backdrop" data-action="close-drawer"><aside class="drawer" data-stop-click="true"><button class="drawer-close" data-action="close-drawer">Close ×</button><span class="eyebrow">${SHORT_BRAND} menu</span><button data-action="navigate" data-route="home">⌂ &nbsp; Home and top-rated HRs</button><button data-action="navigate" data-route="hr-directory">✦ &nbsp; Browse verified HRs</button><button data-action="navigate" data-route="jobs">▤ &nbsp; Explore private jobs</button><button data-action="navigate" data-route="about">ⓘ &nbsp; About</button>${user?.role === 'hr' ? '<button data-action="navigate" data-route="dashboard">◉ &nbsp; HR dashboard</button>' : ''}${user?.role === 'admin' ? '<button data-action="navigate" data-route="admin">⚙ &nbsp; Super Admin dashboard</button>' : ''}${user ? '<button data-action="signout">↪ &nbsp; Sign out</button>' : '<button data-action="open-auth">↗ &nbsp; Sign in or create account</button>'}</aside></div>`;
}
function modal() {
  if (state.modal === 'role-select') return roleSelectModal();
  if (state.modal === 'auth') return authModal();
  if (state.modal === 'candidate-auth') return candidateAuthModal();
  if (state.modal === 'admin-access') return adminAccessModal();
  if (state.modal === 'inquiry') return inquiryModal();
  if (state.modal === 'card-options') return cardOptionsModal();
  if (state.modal === 'job-details') return jobDetailsModal();
  if (state.modal === 'application') return applicationModal();
  if (state.modal === 'secret-test') return secretTestModal();
  return '';
}

function homeView() {
  const hrs = sortedHrs();
  const jobs = sortedJobs();
  return layout(`<main class="page">
    <section class="hero"><div><span class="hero-kicker">All-India hiring network · ${SHORT_BRAND}</span><h1>Find the recruiter who <em>moves first.</em></h1><p>Private Job puts verified HR recruiters, current private jobs, and clear hiring signals in one fast feed.</p><div class="hero-actions"><button class="button mint" data-action="navigate" data-route="hr-directory">Browse top HRs</button><button class="button secondary" data-action="navigate" data-route="jobs">See private jobs</button></div></div><div class="hero-aside"><div class="metric-card"><span class="metric-value">${hrs.length}+</span><span class="metric-label">HR profiles ranked by rating and active engagement</span></div><div class="metric-card"><span class="metric-value">${jobs.length}</span><span class="metric-label">Fresh roles with direct recruiter context</span></div></div></section>
    <section class="section"><div class="section-heading"><div><h2>Top-rated HRs</h2><p>Rating first. Watch time next. Seniority breaks the tie.</p></div><button class="section-link" data-action="navigate" data-route="hr-directory">View directory →</button></div>${hrs.length ? `<div class="feed-grid three">${hrs.slice(0, 3).map(hrCard).join('')}</div>` : '<div class="empty">No HR profiles are live yet. Super Admin invite codes will open the directory as real recruiters register.</div>'}</section>
    ${jobFilters()}<section class="section"><div class="section-heading"><div><h2>Roles moving now</h2><p>Keyword matches appear first, followed by other active roles.</p></div><button class="section-link" data-action="navigate" data-route="jobs">All jobs →</button></div>${jobs.length ? `<div class="feed-grid two">${jobs.slice(0, 4).map(jobCard).join('')}</div>` : '<div class="empty">No job postings match the current filters.</div>'}</section>
  </main>`);
}
function hrCard(hr) {
  return `<article class="hr-card"><div class="hr-card-top"><div class="person"><div class="avatar">${escapeHtml(hr.photo || initials(hr.name))}</div><div><h3>${escapeHtml(hr.name)}</h3><div class="person-meta"><span class="badge">${escapeHtml(hr.hrId)}</span>${hr.verified ? '<span class="verified">Verified HR</span>' : '<span>Profile under review</span>'}</div></div></div><span class="rating" title="${hr.rating} out of 5 stars">${stars(hr.rating)}</span></div><div class="rank-note">Rank signal: <strong>${formatMinutes(hr.engagementMinutes)}</strong> active watch time · account since ${formatDate(hr.createdAt)}.</div><div class="card-actions"><button class="button compact" data-action="view-profile" data-hr-id="${hr.hrId}">View profile</button><button class="button compact secondary" data-action="open-inquiry" data-hr-id="${hr.hrId}">Hire through me</button></div></article>`;
}
function jobCard(job) {
  const meta = jobMetadata(job); const labels = jobLabels(job); const benefits = Array.isArray(meta.benefits) ? meta.benefits : [];
  const salary = formatSalaryRange(meta.salaryMin, meta.salaryMax, job.salary || 'Salary shared during screening');
  return `<article class="job-card">${job.posterImageData ? `<img class="job-poster" src="${escapeHtml(job.posterImageData)}" alt="Job poster for ${escapeHtml(job.title)}" />` : ''}<div class="job-top"><div><h3>${escapeHtml(job.title)}</h3><div class="job-company">${escapeHtml(job.company || 'Private employer')} · ${escapeHtml(job.location || 'All India')}</div></div><span class="rating">${job.hr.rating ? stars(job.hr.rating) : 'New'}</span></div><div class="job-tags"><span class="tag mint">${escapeHtml(meta.category || job.category || 'Other')}</span>${job.hr?.verified ? '<span class="verified">Verified HR</span>' : ''}${meta.immediate ? '<span class="tag immediate">Immediate Joining</span>' : ''}<span class="tag">${escapeHtml(job.hr?.name || meta.hrName || job.hrId || 'HR')}</span></div><div class="job-summary"><div><strong>${escapeHtml(salary)}</strong><span>${escapeHtml(job.state || '')}${job.district ? ` · ${escapeHtml(job.district)}` : ''} · ${meta.vacancies || 1} vacancy${Number(meta.vacancies) === 1 ? '' : 'ies'}</span></div>${benefits.length ? `<div class="benefit-pills">${benefits.map(item => `<span class="tag mint">${escapeHtml(item)}</span>`).join('')}</div>` : ''}</div><div class="job-footer"><div class="job-meta">Posted ${formatDate(job.postedAt)}${meta.validUntil ? ` · Valid until ${escapeHtml(meta.validUntil)}` : ''}</div><div class="card-actions"><button class="button compact secondary" data-action="read-more" data-job-id="${escapeHtml(job.id)}">Read More</button><button class="button compact secondary" data-action="save-job" data-job-id="${escapeHtml(job.id)}">Save</button><button class="button compact saffron" data-action="open-application" data-job-id="${escapeHtml(job.id)}">Apply / Drop CV</button><button class="button compact secondary" data-action="download-job-poster" data-job-id="${escapeHtml(job.id)}">QR Poster</button><button class="button compact mint" data-action="share-job-whatsapp" data-job-id="${escapeHtml(job.id)}">Share on WhatsApp</button></div></div></article>`;
}
function directoryView() { return layout(`<main class="page"><div class="subpage-top">${backButton()}<span class="eyebrow">Ranked directory</span></div><section class="dashboard-head"><div><h1>People behind the roles.</h1><p>Every profile is sorted by rating, then active watch time, then the older HR account. The order stays explainable.</p></div><span class="badge">${sortedHrs().length} HRs live</span></section>${sortedHrs().length ? `<div class="feed-grid two">${sortedHrs().map(hrCard).join('')}</div>` : '<div class="empty">The HR directory is ready for your first real recruiter.</div>'}</main>`); }
function jobsView() { return layout(`<main class="page"><div class="subpage-top">${backButton()}<span class="eyebrow">Private jobs</span></div><section class="dashboard-head"><div><h1>Roles with a recruiter you can reach.</h1><p>All India is shown by default. Use the cascading location filter, salary filter, or smart keyword search.</p></div><span class="helper">Browse and apply without an account</span></section>${jobFilters()}${sortedJobs().length ? `<div class="feed-grid two">${sortedJobs().map(jobCard).join('')}</div>` : '<div class="empty">No live job listings match the current filters.</div>'}</main>`); }
function profileView() {
  const hr = hrById(state.profileId) || sortedHrs()[0];
  if (!hr) return layout(`<main class="page"><div class="subpage-top">${backButton()}</div><div class="empty">No HR profile is available yet.</div></main>`);
  const jobs = state.store.jobs.filter(job => job.hrId === hr.hrId);
  const viewer = currentUser();
  const companyVisibility = viewer?.role === 'company' && viewer.verified ? `<div class="rank-note">Corporate visibility: <strong>${hr.openForRoles ? 'Open for HR Roles' : 'Not currently open for HR roles'}</strong>. This signal is shown only to verified corporate employers.</div>` : '';
  return layout(`<main class="page page-narrow"><div class="subpage-top">${backButton()}<span class="eyebrow">Public HR profile</span></div><section class="panel"><div class="dashboard-head"><div class="person"><div class="avatar">${escapeHtml(hr.photo || initials(hr.name))}</div><div><h1>${escapeHtml(hr.name)}</h1><div class="person-meta"><span class="badge">${escapeHtml(hr.hrId)}</span>${hr.verified ? '<span class="verified">Verified HR</span>' : '<span>Profile under review</span>'}</div></div></div><span class="rating">${stars(hr.rating)}</span></div><div class="rank-note">${hr.rating}★ profile · ${formatMinutes(hr.engagementMinutes)} active watch time · senior account since ${formatDate(hr.createdAt)}.</div>${companyVisibility}<div class="hero-actions"><button class="button mint" data-action="download-card" data-hr-id="${hr.hrId}">Download My Hiring Card</button><button class="button secondary" data-action="open-inquiry" data-hr-id="${hr.hrId}">Hire Through Me (For Companies)</button></div></section><section class="section"><div class="section-heading"><div><h2>Roles led by ${escapeHtml(hr.name.split(' ')[0])}</h2><p>Direct openings with the HR ID attached.</p></div></div><div class="feed-grid">${jobs.length ? jobs.map(jobCard).join('') : '<div class="empty">No current roles listed. Companies can still send a hiring brief.</div>'}</div></section></main>`);
}
function roleSelectModal() { return `<div class="modal-backdrop" data-action="close-modal"><section class="modal role-modal" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">Private Job access</span><h2>How would you like to continue?</h2><p class="helper">Choose the portal that matches your role.</p></div><button class="close-button" data-action="close-modal">×</button></div><div class="role-grid"><button class="role-card" data-action="choose-role" data-role="hr"><strong>I'm HR</strong><span>Recruiter / Employer portal</span><small>Post jobs, manage your profile, and publish verified vacancies.</small></button><button class="role-card" data-action="choose-role" data-role="candidate"><strong>I am Candidate</strong><span>Job seeker portal</span><small>Save jobs, track applications, and contact HR directly.</small></button></div></section></div>`; }
function candidateAuthModal() { const signup = state.candidateMode === 'signup'; return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-card" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">Candidate access</span><h2>${signup ? 'Create your candidate profile' : 'Welcome back, job seeker'}</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="auth-switch"><button class="${!signup ? 'active' : ''}" data-action="candidate-mode" data-mode="login">Sign in</button><button class="${signup ? 'active' : ''}" data-action="candidate-mode" data-mode="signup">Quick register</button></div>${signup ? `<form class="form-grid" data-form="candidate-signup"><div class="field"><label for="candidate-name">Name</label><input id="candidate-name" name="name" required placeholder="Your full name" value="" /></div><div class="field"><label for="candidate-mobile">Mobile number</label><input id="candidate-mobile" name="mobile" required placeholder="+91 98…" /></div><div class="field"><label for="candidate-email">Email</label><input id="candidate-email" name="email" type="email" required placeholder="you@example.com" /></div><button class="button mint full">Create candidate profile</button></form>` : `<form class="form-grid" data-form="candidate-login"><div class="field"><label for="candidate-login-email">Email</label><input id="candidate-login-email" name="email" type="email" required placeholder="you@example.com" /></div><button class="button full">Continue as candidate</button><p class="helper">Use the same email you registered with.</p></form>`}<p class="helper"><button class="inline-link" data-action="open-admin-access">Super Admin Access</button></p></section></div>`; }
function adminAccessModal() { const emailMode = state.adminMode === 'email'; return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-card" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">PVT JOB ACCESS</span><h2>Super Admin Login</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="auth-switch"><button class="${emailMode ? 'active' : ''}" data-action="admin-mode" data-mode="email">Admin Email</button><button class="${!emailMode ? 'active' : ''}" data-action="admin-mode" data-mode="master">Master Code</button></div>${emailMode ? `<form class="form-grid" data-form="admin-login"><div class="field"><label for="admin-login-email">Admin email</label><input id="admin-login-email" name="email" type="email" required value="socicalsall30@gmail.com" /></div><div class="field"><label for="admin-login-password">Password</label><input id="admin-login-password" name="password" type="password" required placeholder="Admin password" /></div><button class="button mint full">Open Super Admin Dashboard</button></form>` : `<form class="form-grid" data-form="master-login"><div class="field"><label for="master-code">8-character Master Access Key</label><input id="master-code" name="code" type="password" required minlength="8" maxlength="8" autocomplete="off" placeholder="Enter 8-character secret key" /></div><button class="button mint full">Open Super Admin Dashboard</button><p class="helper">This reusable master key is separate from HR invite tokens and is never consumed.</p></form>`}</section></div>`; }
function authModal() {
  const signup = state.authMode === 'signup';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-card" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">${SHORT_BRAND} access</span><h2>${signup ? 'Join as an HR recruiter' : 'Sign in to Private Job'}</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="auth-switch"><button class="${!signup ? 'active' : ''}" data-action="auth-mode" data-mode="login">Sign in</button><button class="${signup ? 'active' : ''}" data-action="auth-mode" data-mode="signup">New HR signup</button></div>${signup ? `<form class="form-grid" data-form="hr-signup"><div class="form-grid two"><div class="field"><label for="signup-name">HR Name (optional)</label><input id="signup-name" name="name" placeholder="" value="" /></div><div class="field"><label for="signup-company">Company</label><input id="signup-company" name="company" required placeholder="Company name" /></div></div><div class="field"><label for="signup-phone">Mobile number</label><input id="signup-phone" name="phone" required inputmode="numeric" placeholder="10-digit mobile number" /></div><div class="field"><label for="signup-email">Email</label><input id="signup-email" name="email" type="email" required placeholder="you@company.com" /></div><div class="field"><label for="signup-password">Password</label><input id="signup-password" name="password" type="password" minlength="6" required placeholder="6+ characters" /></div><p class="helper">Register directly with your company details. Your permanent HR ID is assigned automatically.</p><button class="button mint full">Create HR account</button></form>` : `<form class="form-grid" data-form="login"><div class="field"><label for="login-email">Email or HR ID</label><input id="login-email" name="email" required placeholder="you@company.com or HR-1001" /></div><div class="field"><label for="login-password">Password</label><input id="login-password" name="password" type="password" required placeholder="Your password" /></div><button class="button full">Sign in</button><p class="helper">Existing HRs sign in directly with email and password. No invite code is requested again.</p></form>`}</section></div>`;
}
function inquiryModal() {
  const hr = hrById(state.profileId) || sortedHrs()[0];
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">For companies</span><h2>Hire through ${escapeHtml(hr.name)}</h2></div><button class="close-button" data-action="close-modal">×</button></div><p class="helper">Send a short brief to ${escapeHtml(hr.hrId)}. A Private Job follow-up can coordinate bulk recruitment.</p><form class="form-grid" data-form="inquiry" data-hr-id="${escapeHtml(hr.hrId)}"><div class="form-grid two"><div class="field"><label for="company-name">Company name</label><input id="company-name" name="company" required placeholder="Your company" /></div><div class="field"><label for="company-contact">Work email</label><input id="company-contact" name="contact" type="email" required placeholder="name@company.com" /></div></div><div class="field"><label for="hiring-brief">Hiring brief</label><textarea id="hiring-brief" name="brief" required placeholder="Roles, headcount, location, and timeline"></textarea></div><button class="button mint full">Send hiring inquiry</button></form></section></div>`;
}
function jobDetailsModal() {
  const job = jobForId(state.jobId); if (!job) return '';
  const meta = jobMetadata(job); const benefits = Array.isArray(meta.benefits) ? meta.benefits : []; const phone = String(job.contact || '').match(/(?:\+?91[\s-]?)?[6-9]\d{9}/)?.[0] || '';
  return `<div class="modal-backdrop" data-action="close-modal"><section class="modal" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">Full job details</span><h2>${escapeHtml(job.title)}</h2></div><button class="close-button" data-action="close-modal">×</button></div><div class="detail-grid"><div><span class="detail-label">Company</span><strong>${escapeHtml(job.company || 'Private employer')}</strong></div><div><span class="detail-label">Posted by</span><strong>${escapeHtml(meta.hrName || job.hr?.name || job.hrId)} ${job.hr?.verified ? '✓ Verified' : ''}</strong></div><div><span class="detail-label">Salary</span><strong>${escapeHtml(formatSalaryRange(meta.salaryMin, meta.salaryMax, job.salary))}</strong></div><div><span class="detail-label">Location</span><strong>${escapeHtml([job.state, job.district, job.location].filter(Boolean).join(' · '))}</strong></div></div>${benefits.length ? `<div class="benefit-pills detail-benefits">${benefits.map(item => `<span class="tag mint">${escapeHtml(item)}</span>`).join('')}</div>` : ''}<div class="detail-copy"><h3>Skills &amp; Responsibilities</h3><p>${escapeHtml(meta.skills || 'Contact the HR for complete role responsibilities and requirements.')}</p></div><div class="hero-actions"><a class="button mint" href="${phone ? `tel:${phone.replace(/[^+\d]/g,'')}` : '#'}">Call HR</a><button class="button saffron" data-action="open-application" data-job-id="${escapeHtml(job.id)}">Apply / Drop CV</button><button class="button secondary" data-action="apply-job-whatsapp" data-job-id="${escapeHtml(job.id)}">WhatsApp Apply</button><button class="button secondary" data-action="download-job-poster" data-job-id="${escapeHtml(job.id)}">Download Job Poster</button></div></section></div>`;
}
function cardOptionsModal() { const hr = hrById(state.profileId); const o = state.cardOptions; return `<div class="modal-backdrop" data-action="close-modal"><section class="modal" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">Executive hiring card</span><h2>Choose your official card style</h2></div><button class="close-button" data-action="close-modal">×</button></div><form class="form-grid" data-form="card-options"><div class="field"><label for="card-theme">3-color theme</label><select id="card-theme" name="theme">${Object.entries(CARD_THEMES).map(([key, theme]) => `<option value="${key}" ${o.theme === key ? 'selected' : ''}>${theme.label}</option>`).join('')}</select></div><div class="field"><label for="card-phone">Phone number (optional)</label><input id="card-phone" name="phone" value="${escapeHtml(o.phone || hr?.phone || '')}" placeholder="+91 98…" /></div><label class="switch"><input type="checkbox" name="showPhone" ${o.showPhone ? 'checked' : ''} /><span class="switch-track"></span> Display phone number on downloaded card</label><button class="button mint full">Preview and download 1200×700 PNG</button></form></section></div>`; }
function secretTestModal() { return `<div class="modal-backdrop" data-action="close-modal"><section class="modal auth-card" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">PVT JOB ACCESS</span><h2>Private test views</h2></div><button class="close-button" data-action="close-modal">×</button></div><p class="helper">Hidden testing controls. They are not shown during ordinary visitor sessions.</p><div class="form-grid"><button class="button secondary full" data-action="demo-login" data-demo="candidate">Test candidate view</button><button class="button secondary full" data-action="demo-login" data-demo="company">Test verified company view</button><button class="button secondary full" data-action="demo-login" data-demo="admin">Test Super Admin view</button></div></section></div>`; }
function hrDashboard() {
  const user = currentUser();
  const myJobs = state.store.jobs.filter(job => job.hrId === user.hrId);
  return layout(`<main class="page"><section class="dashboard-head"><div><span class="eyebrow">Private HR workspace</span><h1>Good to see you, ${escapeHtml(user.name.split(' ')[0])}.</h1><p>Your public profile is ranked by ${user.rating}★, active engagement, and account seniority. Keep your signal current.</p></div><span class="badge">${escapeHtml(user.hrId)}</span></section><div class="split"><section class="panel"><div class="section-heading"><div><h2>Profile controls</h2><p>Visible to verified corporate employers only.</p></div><span class="verified">Verified HR</span></div><div class="list"><div class="list-row"><div class="list-row-copy"><strong>Open for HR Roles</strong><span>Let verified corporate employers know you are open to HR opportunities.</span></div><label class="switch"><input type="checkbox" data-action="toggle-open-roles" ${user.openForRoles ? 'checked' : ''} /><span class="switch-track"></span></label></div><div class="list-row"><div class="list-row-copy"><strong>Public rating</strong><span>${stars(user.rating)} · ranking tier ${user.rating}★</span></div><strong>${user.rating}.0</strong></div><div class="list-row"><div class="list-row-copy"><strong>Active watch time</strong><span>Feeds the engagement tie-breaker.</span></div><strong>${formatMinutes(user.engagementMinutes)}</strong></div></div><div class="hero-actions"><button class="button mint" data-action="download-card" data-hr-id="${user.hrId}">Download My Hiring Card</button><button class="button secondary" data-action="view-profile" data-hr-id="${user.hrId}">View public profile</button></div></section><section class="panel"><div class="section-heading"><div><h2>Your live roles</h2><p>HR ID is included on every job card.</p></div></div>${myJobs.length ? `<div class="list">${myJobs.map(job => `<div class="list-row"><div class="list-row-copy"><strong>${escapeHtml(job.title)}</strong><span>${escapeHtml(job.company || 'Private employer')} · ${escapeHtml(job.location)}</span></div><span class="tag mint">${escapeHtml(user.hrId)}</span></div>`).join('')}</div>` : '<div class="empty">No roles yet. Your next listing will appear here.</div>'}</section></div>${quickParserPanel('hr', user)}${applicationsPanel(user.hrId)}</main>`);
}
function deleteJob(jobId) { const admin = currentUser(); if (admin?.role !== 'admin') return; const job = jobForId(jobId); if (!job) return; state.store.jobs = state.store.jobs.filter(item => item.id !== jobId); persist(); if (supabaseEnabled()) supabaseRequest('job_listings', { method: 'DELETE', headers: { 'Prefer': 'return=minimal' }, body: JSON.stringify({ id: jobId }) }).catch(() => {}); render(); showToast('Job listing removed.'); }
function toggleHrVerification(hrId) { const admin = currentUser(); const hr = hrById(hrId); if (admin?.role !== 'admin' || !hr) return; hr.verified = !hr.verified; persist(); writeRemote('hr_accounts', hr); render(); showToast(`${hr.hrId} is now ${hr.verified ? 'verified' : 'under review'}.`); }
function adminDashboard() {
  const available = state.store.inviteCodes.filter(code => ['Available', 'Unused'].includes(code.status));
  const copied = state.store.inviteCodes.filter(code => code.status === 'Copied');
  const used = state.store.inviteCodes.filter(code => code.status === 'Used');
  const admin = currentUser();
  return layout(`<main class="page"><div class="subpage-top">${backButton()}<span class="eyebrow">Control room</span></div><section class="dashboard-head"><div><h1>Super Admin dashboard.</h1><p>Manage Login Tokens, recruiter onboarding, portal health, and live publishing.</p></div><span class="badge">${available.length} available</span></section><div class="split"><section class="panel"><div class="section-heading"><div><h2>Login Token / Login Code</h2><p>Maintain a 50-token stock. Available tokens can be copied once; registration permanently marks them Used.</p></div><button class="button mint compact" data-action="refill-tokens">Generate / refill 50 tokens</button></div><div class="stat-row"><div class="stat"><strong>${available.length}</strong><span>Available</span></div><div class="stat"><strong>${copied.length}</strong><span>Copied</span></div><div class="stat"><strong>${used.length}</strong><span>No Use / Used</span></div></div><div class="list">${state.store.inviteCodes.slice().reverse().map(code => `<div class="list-row token-row"><div class="list-row-copy"><strong>${escapeHtml(code.code)}</strong><span>${code.status === 'Used' ? `Used by ${escapeHtml(code.usedBy || 'HR')}` : code.status === 'Copied' ? 'Shared with an HR' : `Created ${formatDate(code.createdAt)}`}</span></div><div class="token-actions"><span class="tag ${code.status === 'Available' ? 'mint' : ''}">${code.status === 'Used' ? 'No Use / Used' : code.status}</span>${['Available', 'Unused'].includes(code.status) ? `<button class="button compact secondary" data-action="copy-token" data-code="${escapeHtml(code.code)}">Copy</button>` : ''}</div></div>`).join('')}</div></section><section class="panel"><div class="section-heading"><div><h2>Admin account</h2><p>Update the Super Admin email and password.</p></div><span class="verified">Protected</span></div><form class="form-grid" data-form="admin-settings"><div class="field"><label for="admin-email">Login email</label><input id="admin-email" name="email" type="email" required value="${escapeHtml(admin.email)}" /></div><div class="field"><label for="admin-password">New password</label><input id="admin-password" name="password" type="password" minlength="6" placeholder="Leave blank to keep current" /></div><button class="button secondary">Save admin credentials</button></form><div class="section-heading mini-heading"><div><h3>Portal health</h3><p>Simple signals for the Super Admin.</p></div></div><div class="stat-row"><div class="stat"><strong>${state.store.users.filter(u => u.role === 'hr').length}</strong><span>HR profiles</span></div><div class="stat"><strong>${state.store.jobs.length}</strong><span>Live jobs</span></div></div><div class="list"><div class="list-row"><div class="list-row-copy"><strong>Inquiry leads</strong><span>Company briefs captured</span></div><strong>${state.store.inquiries.length}</strong></div></div></section></div>${quickParserPanel('admin', currentUser())}${state.store.applications.length ? `<section class="section"><div class="panel"><div class="section-heading"><div><h2>Applications Received</h2><p>All candidate applications across the portal.</p></div><span class="badge">${state.store.applications.length}</span></div><div class="list">${state.store.applications.slice().reverse().map(a => { const job = jobForId(a.jobId); return `<div class="list-row application-row"><div class="list-row-copy"><strong>${escapeHtml(a.fullName)} · ${escapeHtml(job?.title || 'Job')}</strong><span>${escapeHtml(a.mobile)} · ${escapeHtml(a.experience)}</span><small>${escapeHtml(a.address)}</small></div>${applicationActions(a)}</div>`; }).join('')}</div></div></section>` : ''}<section class="section admin-manage"><div class="section-heading"><div><h2>Live moderation</h2><p>Verify HR profiles and remove job listings from the local/remote publishing view.</p></div></div><div class="split"><div class="panel"><h3>HR accounts</h3><div class="list">${state.store.users.filter(u => u.role === 'hr').map(hr => `<div class="list-row"><div class="list-row-copy"><strong>${escapeHtml(hr.hrId)} · ${escapeHtml(hr.name)}</strong><span>${hr.verified ? 'Verified' : 'Under review'}</span></div><button class="button compact secondary" data-action="toggle-hr-verification" data-hr-id="${escapeHtml(hr.hrId)}">${hr.verified ? 'Unverify' : 'Verify'}</button></div>`).join('') || '<div class="empty">No HR accounts yet.</div>'}</div></div><div class="panel"><h3>Job listings</h3><div class="list">${state.store.jobs.map(job => `<div class="list-row"><div class="list-row-copy"><strong>${escapeHtml(job.title)}</strong><span>${escapeHtml(job.location || 'All India')}</span></div><button class="button compact coral" data-action="delete-job" data-job-id="${escapeHtml(job.id)}">Delete</button></div>`).join('') || '<div class="empty">No job listings yet.</div>'}</div></div></div></section></main>`);
}
function candidateDashboard() { const user = currentUser(); const saved = (user.savedJobs || []).map(jobForId).filter(Boolean); const applied = (user.appliedJobs || []).map(jobForId).filter(Boolean); return layout(`<main class="page"><section class="dashboard-head"><div><span class="eyebrow">Candidate profile</span><h1>Welcome, ${escapeHtml(user.name)}.</h1><p>Use Read More, Call HR, and WhatsApp Apply on any job card.</p></div><span class="badge">Candidate</span></section><section class="split"><section class="panel"><div class="section-heading"><div><h2>Saved jobs</h2><p>Your shortlist on this device.</p></div></div>${saved.length ? `<div class="list">${saved.map(job => `<div class="list-row"><div class="list-row-copy"><strong>${escapeHtml(job.title)}</strong><span>${escapeHtml(job.location || 'All India')}</span></div><button class="button compact mint" data-action="read-more" data-job-id="${escapeHtml(job.id)}">Open</button></div>`).join('')}</div>` : '<div class="empty">No saved jobs yet.</div>'}</section><section class="panel"><div class="section-heading"><div><h2>Applied jobs</h2><p>Your WhatsApp Apply history on this device.</p></div></div>${applied.length ? `<div class="list">${applied.map(job => `<div class="list-row"><div class="list-row-copy"><strong>${escapeHtml(job.title)}</strong><span>${escapeHtml(job.company || 'Private employer')}</span></div><button class="button compact secondary" data-action="share-job-whatsapp" data-job-id="${escapeHtml(job.id)}">Apply again</button></div>`).join('')}</div>` : '<div class="empty">No applications recorded yet.</div>'}</section></div></main>`); }
function authPage() { return layout(`<main class="page auth-wrap"><section class="auth-card"><span class="eyebrow">${SHORT_BRAND} access</span><h1>Enter the network.</h1><p class="helper">Sign in as HR or create a free HR recruiter account.</p><button class="button mint full" data-action="open-auth">Sign in / sign up</button></section></main>`); }
function renderContent() {
  const user = currentUser();
  if (state.route === 'hr-directory') return directoryView();
  if (state.route === 'jobs') return jobsView();
  if (state.route === 'profile') return profileView();
  if (state.route === 'about') return aboutView();
  if (state.route === 'dashboard' && user?.role === 'hr') return hrDashboard();
  if (state.route === 'candidate' && user?.role === 'candidate') return candidateDashboard();
  if (state.route === 'admin' && user?.role === 'admin') return adminDashboard();
  if (state.route === 'auth') return authPage();
  return homeView();
}
function render() { app.innerHTML = renderContent(); }

function nextHrId() {
  const ids = state.store.users.filter(user => user.role === 'hr').map(user => Number(String(user.hrId || '').replace('HR-', ''))).filter(Boolean);
  return `HR-${Math.max(1000, ...ids) + 1}`;
}
function createInviteCode() {
  let code = '';
  do { code = `INV-${Math.floor(1000 + Math.random() * 9000)}`; } while (state.store.inviteCodes.some(item => item.code === code));
  state.store.inviteCodes.push({ code, status: 'Available', createdAt: new Date().toISOString() });
  persist(); writeRemote('invite_codes', state.store.inviteCodes.at(-1)); showToast(`${code} created and ready for one HR signup.`);
}
function refillTokens() { const before = state.store.inviteCodes.filter(code => ['Available', 'Unused'].includes(code.status)).length; for (let i = before; i < 50; i++) createInviteCode(); showToast(`${Math.max(0, 50 - before)} Login Tokens added. Stock is now ${Math.max(before, 50)} available.`); }
function copyToken(codeValue) { const code = state.store.inviteCodes.find(item => item.code === codeValue); if (!code || !['Available', 'Unused'].includes(code.status)) return; const finish = () => { code.status = 'Copied'; code.copiedAt = new Date().toISOString(); persist(); writeRemote('invite_codes', code); render(); showToast(`${codeValue} copied. It is now marked Copied.`); }; navigator.clipboard?.writeText(codeValue).then(finish).catch(finish); }
function saveAdminSettings(form) { const values = Object.fromEntries(new FormData(form).entries()); const admin = currentUser(); if (!admin) return; admin.email = String(values.email || '').trim().toLowerCase(); if (values.password) admin.password = values.password; persist(); render(); showToast('Super Admin credentials updated on this admin device.'); }
function loginMaster(code) { if (String(code || '') !== 'Sk#74@Mp9') { showToast('Master Access Key did not match.'); return; } const admin = state.store.users.find(user => user.role === 'admin') || seed.users[0]; if (!state.store.users.some(user => user.id === admin.id)) state.store.users.unshift(admin); state.store.session = { userId: admin.id }; state.modal = null; persist(); setHash('admin'); showToast('Super Admin dashboard unlocked.'); }
function candidateSignup(form) { const values = Object.fromEntries(new FormData(form).entries()); const email = String(values.email || '').trim().toLowerCase(); if (state.store.users.some(user => user.email?.toLowerCase() === email)) { showToast('That email already has an account.'); return; } const user = { id: `candidate-${Date.now()}`, role: 'candidate', name: values.name.trim(), email, phone: values.mobile.trim(), savedJobs: [], appliedJobs: [], createdAt: new Date().toISOString() }; state.store.users.push(user); state.store.session = { userId: user.id }; state.modal = null; persist(); setHash('candidate'); showToast(`Welcome, ${user.name}.`); }
function candidateLogin(email) { const user = state.store.users.find(item => item.role === 'candidate' && item.email?.toLowerCase() === String(email || '').trim().toLowerCase()); if (!user) { showToast('No candidate profile found. Choose Quick register first.'); return; } state.store.session = { userId: user.id }; state.modal = null; persist(); setHash('candidate'); showToast(`Welcome back, ${user.name}.`); }
function secretTap() { const now = Date.now(); if (now - state.lastTouchAt < 450) return; state.lastTouchAt = now; state.secretTaps += 1; clearTimeout(state.secretTapTimer); state.secretTapTimer = setTimeout(() => { state.secretTaps = 0; }, 3000); document.querySelectorAll('[data-action="secret-trigger"]').forEach(node => { node.classList.add('tap-feedback'); setTimeout(() => node.classList.remove('tap-feedback'), 220); }); if (state.secretTaps >= 5) { state.secretTaps = 0; state.modal = 'admin-access'; render(); showToast('PVT JOB ACCESS ready.'); } }
function saveJob(jobId) { const user = currentUser(); if (!user || user.role !== 'candidate') { showToast('Save is optional and requires a candidate profile. Apply without signing in.'); return; } user.savedJobs = Array.from(new Set([...(user.savedJobs || []), jobId])); persist(); render(); showToast('Job saved to your candidate profile.'); }
function login(email, password) {
  const normalized = email.trim().toLowerCase();
  const user = state.store.users.find(item => (item.email.toLowerCase() === normalized || item.hrId?.toLowerCase() === normalized) && item.password === password);
  if (!user) { showToast('Sign in details did not match a Private Job account.'); return; }
  state.store.session = { userId: user.id }; persist(); state.modal = null; setHash(user.role === 'admin' ? 'admin' : user.role === 'hr' ? 'dashboard' : 'home'); showToast(`Signed in as ${user.name}.`);
}
function signupHr(form) {
  const values = Object.fromEntries(new FormData(form).entries()); const email = values.email.trim().toLowerCase();
  if (state.store.users.some(user => user.email?.toLowerCase() === email)) { showToast('An account already uses that email.'); return; }
  const phone = values.phone.trim().replace(/\D/g, ''); if (phone.length !== 10) { showToast('Enter a valid 10-digit mobile number.'); return; }
  const hrId = nextHrId(); const displayName = values.name.trim() || values.company.trim() || 'HR Recruiter';
  const user = { id: `hr-${hrId.slice(3)}`, role: 'hr', hrId, name: displayName, company: values.company.trim(), phone, email, password: values.password, rating: 3, engagementMinutes: 0, createdAt: new Date().toISOString(), verified: false, openForRoles: false, photo: initials(displayName) };
  state.store.users.push(user); state.store.session = { userId: user.id }; persist(); writeRemote('hr_accounts', user); state.modal = null; setHash('dashboard'); showToast(`Account created. Your permanent HR ID is ${hrId}.`);
}
function loginDemo(role) {
  const user = role === 'admin' ? state.store.users.find(item => item.role === 'admin') : role === 'hr' ? state.store.users.find(item => item.hrId === 'HR-1001') : role === 'company' ? { id: 'company-demo', role: 'company', name: 'Demo Corporate Employer', email: 'company@pvtjob.demo', verified: true } : { id: 'candidate-demo', role: 'candidate', name: 'Demo Candidate', email: 'candidate@pvtjob.demo' };
  if (!state.store.users.some(item => item.id === user.id)) state.store.users.push(user);
  state.store.session = { userId: user.id }; persist(); state.modal = null; setHash(role === 'admin' ? 'admin' : role === 'hr' ? 'dashboard' : 'home'); showToast(`Demo ${role} session started.`);
}
function downloadHiringCard(hrId, options = state.cardOptions) {
  const hr = hrById(hrId); if (!hr) return;
  const theme = CARD_THEMES[options.theme] || CARD_THEMES.navy; const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 700; const ctx = canvas.getContext('2d');
  ctx.fillStyle = theme.bg; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.strokeStyle = theme.accent; ctx.lineWidth = 10; ctx.strokeRect(24, 24, 1152, 652); ctx.fillStyle = theme.accent; ctx.fillRect(24, 24, 1152, 14);
  ctx.fillStyle = theme.text; ctx.font = '900 28px Arial'; ctx.fillText(BRAND, 72, 92); ctx.fillStyle = theme.accent; ctx.font = '700 15px Arial'; ctx.fillText(`${SHORT_BRAND.toUpperCase()} · TRUSTED HIRING, FASTER`, 72, 119);
  ctx.fillStyle = theme.accent; ctx.beginPath(); ctx.arc(154, 308, 108, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = theme.bg; ctx.font = '900 60px Arial'; ctx.textAlign = 'center'; ctx.fillText(hr.photo || initials(hr.name), 154, 329); ctx.textAlign = 'left';
  ctx.fillStyle = theme.accent; ctx.font = '800 16px Arial'; ctx.fillText('✓ VERIFIED HR', 315, 172); ctx.fillStyle = theme.text; ctx.font = '900 54px Arial'; ctx.fillText(hr.name, 315, 258); ctx.fillStyle = theme.accent; ctx.font = '800 28px Arial'; ctx.fillText(hr.hrId, 315, 310); ctx.fillStyle = theme.gold; ctx.font = '700 27px Arial'; ctx.fillText(`${stars(hr.rating)}  ${hr.rating}.0 rating`, 315, 363); ctx.fillStyle = theme.muted; ctx.font = '500 18px Arial'; ctx.fillText('Verified HR recruiter on Private Job', 315, 407); if (options.showPhone && options.phone) ctx.fillText(`Phone: ${options.phone}`, 315, 445); ctx.fillStyle = theme.muted; ctx.font = '500 15px Arial'; ctx.fillText('Scan to open this public hiring profile', 824, 170);
  const profileUrl = `${PUBLIC_ORIGIN}/#/profile/${encodeURIComponent(hr.hrId)}`;
  drawQr(ctx, 850, 210, 250, profileUrl, () => { ctx.fillStyle = theme.muted; ctx.font = '500 14px Arial'; ctx.fillText('Private Job · trusted hiring, faster', 72, 625); const link = document.createElement('a'); link.download = `${hr.hrId}-private-job-card.png`; try { link.href = canvas.toDataURL('image/png'); link.click(); showToast('Executive hiring card downloaded as a PNG.'); } catch { showToast('The card was prepared, but this browser blocked the QR image download.'); } });
}
function downloadWebsiteQrCard() {
  const canvas = document.createElement('canvas'); canvas.width = 1600; canvas.height = 900; const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#102c3b'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#73e0bd'; ctx.fillRect(0, 0, canvas.width, 20); ctx.fillRect(0, canvas.height - 20, canvas.width, 20);
  ctx.fillStyle = '#f6f7f2'; ctx.font = '900 86px Arial'; ctx.fillText('Private Job', 90, 150); ctx.fillStyle = '#73e0bd'; ctx.font = '700 34px Arial'; ctx.fillText('Pvt Job · Verified HRs · All India', 94, 205);
  ctx.fillStyle = '#f6f7f2'; ctx.font = '700 42px Arial'; ctx.fillText('घर बैठे पाएं डायरेक्ट HR से पक्की प्राइवेट जॉब', 90, 330); ctx.font = '500 28px Arial'; ctx.fillText('Scan to open the official Private Job portal', 94, 395); ctx.fillText('Direct HR contact · Verified hiring · Free to browse', 94, 445);
  const qr = new Image(); qr.onload = () => { ctx.fillStyle = '#fff'; ctx.fillRect(1030, 185, 430, 430); ctx.drawImage(qr, 1050, 205, 390, 390); ctx.fillStyle = '#73e0bd'; ctx.font = '800 25px Arial'; ctx.fillText('socicalsall30-a11y.github.io/private-job', 90, 760); const link = document.createElement('a'); link.download = 'private-job-website-share-card.png'; link.href = canvas.toDataURL('image/png'); link.click(); showToast('Website QR share card downloaded.'); }; qr.onerror = () => showToast('The QR asset could not be loaded. Please try again.'); qr.src = './website-qr.png';
}
function shareJobWhatsApp(jobId, apply = false) {
  const job = jobForId(jobId); if (!job) return;
  if (apply && currentUser()?.role === 'candidate') { const user = currentUser(); user.appliedJobs = Array.from(new Set([...(user.appliedJobs || []), jobId])); persist(); }
  const meta = jobMetadata(job); const link = `${PUBLIC_ORIGIN}/#/jobs?job=${encodeURIComponent(job.id)}`;
  const text = `${apply ? 'I want to apply for' : 'Private Job vacancy'}: ${job.title}
${job.company || 'Private employer'} · ${job.location || 'All India'}
Salary: ${formatSalaryRange(meta.salaryMin, meta.salaryMax, job.salary || 'Discuss with HR')}
Vacancies: ${meta.vacancies || 1}
Direct HR: ${meta.hrName || job.hr?.name || job.hrId}
Open job: ${link}`;
  window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer');
}
function downloadJobPoster(jobId) {
  const job = jobForId(jobId); if (!job) return; const meta = jobMetadata(job); const canvas = document.createElement('canvas'); canvas.width = 1080; canvas.height = 1600; const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#102c3b'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#73e0bd'; ctx.fillRect(0, 0, canvas.width, 18); ctx.fillRect(0, canvas.height - 18, canvas.width, 18);
  ctx.fillStyle = '#73e0bd'; ctx.font = '900 42px Arial'; ctx.fillText('PJ PRIVATE JOB', 70, 100); ctx.fillStyle = '#f6f7f2'; ctx.font = '900 62px Arial'; wrapCanvasText(ctx, job.title, 70, 230, 820, 75);
  ctx.fillStyle = '#73e0bd'; ctx.font = '700 30px Arial'; ctx.fillText(meta.category || job.category || 'Private Job', 70, 410); ctx.fillStyle = '#f6f7f2'; ctx.font = '500 32px Arial'; ctx.fillText(`${job.company || 'Private employer'} · ${job.location || 'All India'}`, 70, 470); ctx.fillText(formatSalaryRange(meta.salaryMin, meta.salaryMax, job.salary || 'Salary shared during screening'), 70, 530); ctx.fillText(`${meta.vacancies || 1} vacancy${Number(meta.vacancies) === 1 ? '' : 'ies'}${meta.immediate ? ' · Immediate Joining' : ''}`, 70, 590);
  if (Array.isArray(meta.benefits) && meta.benefits.length) { ctx.fillStyle = '#73e0bd'; ctx.font = '700 28px Arial'; ctx.fillText(meta.benefits.join(' · '), 70, 660); }
  ctx.fillStyle = '#f6f7f2'; ctx.font = '500 27px Arial'; wrapCanvasText(ctx, meta.skills || 'Contact the verified HR for role responsibilities and interview details.', 70, 770, 830, 42);
  const qr = new Image(); qr.onload = () => { ctx.fillStyle = '#fff'; ctx.fillRect(350, 1180, 380, 380); ctx.drawImage(qr, 370, 1200, 340, 340); ctx.fillStyle = '#73e0bd'; ctx.font = '700 25px Arial'; ctx.fillText('Scan for Private Job', 420, 1575); const link = document.createElement('a'); link.download = `${job.id}-private-job-poster.png`; link.href = canvas.toDataURL('image/png'); link.click(); showToast('Shareable job poster downloaded.'); }; qr.src = './website-qr.png';
}
function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight) { const words = String(text).split(/\s+/); let line = ''; for (const word of words) { const test = line ? `${line} ${word}` : word; if (ctx.measureText(test).width > maxWidth && line) { ctx.fillText(line, x, y); line = word; y += lineHeight; } else line = test; } if (line) ctx.fillText(line, x, y); }

function drawQr(ctx, x, y, size, value, done) {
  const qr = new Image(); qr.crossOrigin = 'anonymous';
  qr.onload = () => { ctx.fillStyle = '#fff'; ctx.fillRect(x - 12, y - 12, size + 24, size + 24); ctx.drawImage(qr, x, y, size, size); done(); };
  qr.onerror = () => { drawQrPattern(ctx, x, y, size, value); done(); };
  qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=0&data=${encodeURIComponent(value)}`;
}
function drawQrPattern(ctx, x, y, size, value) {
  const cells = 25; const cell = size / cells; let hash = 0; for (let i = 0; i < value.length; i++) hash = ((hash << 5) - hash + value.charCodeAt(i)) | 0;
  ctx.fillStyle = '#fff'; ctx.fillRect(x - 12, y - 12, size + 24, size + 24); ctx.fillStyle = '#102c3b';
  const finder = (fx, fy) => { ctx.fillRect(x + fx * cell, y + fy * cell, 7 * cell, 7 * cell); ctx.fillStyle = '#fff'; ctx.fillRect(x + (fx + 1) * cell, y + (fy + 1) * cell, 5 * cell, 5 * cell); ctx.fillStyle = '#102c3b'; ctx.fillRect(x + (fx + 2) * cell, y + (fy + 2) * cell, 3 * cell, 3 * cell); };
  finder(0, 0); finder(18, 0); finder(0, 18);
  for (let row = 0; row < cells; row++) for (let col = 0; col < cells; col++) { const inFinder = (col < 8 && row < 8) || (col > 16 && row < 8) || (col < 8 && row > 16); if (!inFinder && ((Math.abs(Math.sin((row + 1) * (col + 3) + hash)) * 1000) % 7 < 3.3)) ctx.fillRect(x + col * cell, y + row * cell, cell, cell); }
}
function openApplication(jobId) { state.jobId = jobId; state.modal = 'application'; render(); }
function submitApplication(form) { const values = Object.fromEntries(new FormData(form).entries()); const file = form.querySelector('input[type=file]')?.files?.[0]; const finish = cvUrl => { const job = jobForId(state.jobId); const application = { id: `application-${Date.now()}`, jobId: state.jobId, hrId: job?.hrId || '', fullName: values.fullName.trim(), mobile: values.mobile.trim(), address: values.address.trim(), experience: values.experience.trim(), cvUrl: cvUrl || '', createdAt: new Date().toISOString() }; state.store.applications.push(application); persist(); writeRemote('job_applications', application); state.modal = null; render(); showToast('Application received. The HR can contact you directly.'); }; if (file) { const reader = new FileReader(); reader.onload = () => finish(reader.result); reader.readAsDataURL(file); } else finish(''); }
function applicationModal() { const job = jobForId(state.jobId); if (!job) return ''; return `<div class="modal-backdrop" data-action="close-modal"><section class="modal" data-stop-click="true"><div class="modal-head"><div><span class="eyebrow">Private Job application</span><h2>Apply / Drop CV</h2><p class="helper">${escapeHtml(job.title)} · ${escapeHtml(job.company || 'Private employer')}</p></div><button class="close-button" data-action="close-modal">×</button></div><form class="form-grid" data-form="application"><div class="field"><label>Full Name</label><input name="fullName" required placeholder="Your full name" /></div><div class="field"><label>10-digit Mobile</label><input name="mobile" required inputmode="numeric" pattern="[0-9]{10}" placeholder="9876543210" /></div><div class="field"><label>Address</label><textarea name="address" required placeholder="City, district, state"></textarea></div><div class="field"><label>Experience</label><input name="experience" required placeholder="Fresher or years of experience" /></div><div class="field"><label>CV Upload (optional)</label><input name="cv" type="file" accept=".pdf,.doc,.docx,image/*" /></div><button class="button mint full">Submit Application</button></form></section></div>`; }
function applicationActions(application) { return `<div class="card-actions"><button class="button compact secondary" data-action="copy-application-number" data-mobile="${escapeHtml(application.mobile)}">Copy Number</button><a class="button compact secondary" href="tel:${escapeHtml(application.mobile.replace(/[^+\d]/g,''))}">Call</a><a class="button compact mint" target="_blank" rel="noopener" href="https://wa.me/91${escapeHtml(application.mobile.replace(/\D/g,''))}">WhatsApp</a>${application.cvUrl ? `<a class="button compact secondary" download="${escapeHtml(application.fullName)}-cv" href="${escapeHtml(application.cvUrl)}">Download CV</a>` : ''}</div>`; }
function applicationsPanel(hrId) { const applications = state.store.applications.filter(a => a.hrId === hrId); return `<section class="panel section"><div class="section-heading"><div><h2>Applications Received</h2><p>Direct applications for your job listings.</p></div><span class="badge">${applications.length}</span></div>${applications.length ? `<div class="list">${applications.slice().reverse().map(a => { const job = jobForId(a.jobId); return `<div class="list-row application-row"><div class="list-row-copy"><strong>${escapeHtml(a.fullName)} · ${escapeHtml(job?.title || 'Job')}</strong><span>${escapeHtml(a.mobile)} · ${escapeHtml(a.experience)}</span><small>${escapeHtml(a.address)}</small></div>${applicationActions(a)}</div>`; }).join('')}</div>` : '<div class="empty">No applications received yet.</div>'}</section>`; }
function copyApplicationNumber(mobile) { navigator.clipboard?.writeText(mobile).catch(() => {}); showToast('Mobile number copied.'); }
function submitInquiry(form) { const values = Object.fromEntries(new FormData(form).entries()); const inquiry = { ...values, hrId: form.dataset.hrId, createdAt: new Date().toISOString() }; state.store.inquiries.push(inquiry); persist(); writeRemote('company_inquiries', inquiry); state.modal = null; render(); showToast('Hiring brief sent. Private Job will route it to the HR.'); }
function saveSupabaseSettings(form) { const values = Object.fromEntries(new FormData(form).entries()); localStorage.setItem(SUPABASE_CONFIG_KEY, JSON.stringify({ url: String(values.url || '').trim(), anonKey: String(values.anonKey || '').trim() })); state.supabaseError = ''; render(); showToast('Supabase settings saved. Central sync is ready.'); if (supabaseEnabled()) pullRemoteStore(); }
function publishQuickJob(form) {
  const values = Object.fromEntries(new FormData(form).entries()); const raw = state.quickDraft?.rawMessage || ''; const combined = `${raw} ${values.title} ${values.company} ${values.skills}`;
  if (isFraudText(combined)) { state.quickDraft = { ...(state.quickDraft || {}), ...values, fraudBlocked: true }; render(); showToast('Posting blocked: remove fee or payment language before publishing.'); return; }
  const hr = hrById(values.hrId); if (!hr) { showToast('Select a valid recruiter HR before publishing.'); return; }
  const category = values.category === 'Other' ? (values.customCategory || 'Other') : values.category; const benefits = new FormData(form).getAll('benefits'); const salaryMin = Number(values.salaryMin || values.salaryMinRange || 5000), salaryMax = Number(values.salaryMax || values.salaryMaxRange || salaryMin);
  const metadata = { vacancies: Number(values.vacancies || 1), benefits, skills: values.skills || '', hrName: hr.name, immediate: values.immediate === 'on', validUntil: values.validUntil || '', salaryMin, salaryMax, category };
  const job = { id: `job-${Date.now()}`, title: values.title.trim(), company: values.company.trim() || 'Private employer', location: values.location.trim(), state: values.state || '', district: values.district || '', salary: formatSalaryRange(salaryMin, salaryMax, values.salary || ''), category, contact: values.contact.trim(), tags: [category, ...benefits, JSON.stringify(metadata)], metadata, type: 'Full-time', hrId: values.hrId, posterImageData: values.posterImageData || state.quickDraft?.posterImageData || '', postedAt: new Date().toISOString() };
  if (!job.title || !job.location) { showToast('Job title and location are required.'); return; }
  state.store.jobs.push(job); persist(); writeRemote('job_listings', job); state.quickDraft = null; render(); showToast('Verified job card published to Private Job.');
}

app.addEventListener('click', event => {
  const target = event.target.closest('[data-action]'); if (!target) return;
  if (target.dataset.stopClick === 'true') return;
  const action = target.dataset.action;
  if (action === 'close-modal' && event.target !== target) return;
  if (action === 'navigate') return navigate(target.dataset.route);
  if (action === 'back') { if (window.history.length > 1) window.history.back(); else setHash('home'); return; }
  if (action === 'secret-trigger') return secretTap();
  if (action === 'clear-filters') { state.filters = { state: '', district: '', salary: '', search: '' }; render(); return; }
  if (action === 'toggle-drawer') { state.drawer = true; render(); return; }
  if (action === 'close-drawer') { state.drawer = false; render(); return; }
  if (action === 'close-modal') { state.modal = null; render(); return; }
  if (action === 'open-auth') { state.modal = 'role-select'; render(); return; }
  if (action === 'choose-role') { state.modal = target.dataset.role === 'candidate' ? 'candidate-auth' : 'auth'; state.authMode = 'login'; state.candidateMode = 'login'; render(); return; }
  if (action === 'candidate-mode') { state.candidateMode = target.dataset.mode; render(); return; }
  if (action === 'admin-mode') { state.adminMode = target.dataset.mode; render(); return; }
  if (action === 'open-admin-access') { state.modal = 'admin-access'; state.adminMode = 'email'; render(); return; }
  if (action === 'save-job') return saveJob(target.dataset.jobId);
  if (action === 'open-application') return openApplication(target.dataset.jobId);
  if (action === 'copy-application-number') return copyApplicationNumber(target.dataset.mobile);
  if (action === 'delete-job') return deleteJob(target.dataset.jobId);
  if (action === 'toggle-hr-verification') return toggleHrVerification(target.dataset.hrId);
  if (action === 'auth-mode') { state.authMode = target.dataset.mode; render(); return; }
  if (action === 'demo-login') return loginDemo(target.dataset.demo);
  if (action === 'view-profile') return setHash('profile', target.dataset.hrId);
  if (action === 'open-inquiry') { state.profileId = target.dataset.hrId; state.modal = 'inquiry'; render(); return; }
  if (action === 'generate-code') return createInviteCode();
  if (action === 'refill-tokens') return refillTokens();
  if (action === 'copy-token') return copyToken(target.dataset.code);
  if (action === 'download-card') { state.profileId = target.dataset.hrId; state.modal = 'card-options'; render(); return; }
  if (action === 'download-card-now') return downloadHiringCard(target.dataset.hrId);
  if (action === 'share-website-qr') return downloadWebsiteQrCard();
  if (action === 'share-job-whatsapp') return shareJobWhatsApp(target.dataset.jobId);
  if (action === 'read-more') { state.jobId = target.dataset.jobId; state.modal = 'job-details'; render(); return; }
  if (action === 'apply-job-whatsapp') return shareJobWhatsApp(target.dataset.jobId, true);
  if (action === 'download-job-poster') return downloadJobPoster(target.dataset.jobId);
  if (action === 'signout') { state.store.session = null; persist(); state.drawer = false; setHash('home'); showToast('Signed out of Private Job.'); }
});
app.addEventListener('submit', event => { event.preventDefault(); const form = event.target; if (form.dataset.form === 'login') login(new FormData(form).get('email'), new FormData(form).get('password')); if (form.dataset.form === 'candidate-signup') candidateSignup(form); if (form.dataset.form === 'candidate-login') candidateLogin(new FormData(form).get('email')); if (form.dataset.form === 'admin-login') login(new FormData(form).get('email'), new FormData(form).get('password')); if (form.dataset.form === 'master-login') loginMaster(new FormData(form).get('code')); if (form.dataset.form === 'hr-signup') signupHr(form); if (form.dataset.form === 'inquiry') submitInquiry(form); if (form.dataset.form === 'application') submitApplication(form); if (form.dataset.form === 'admin-settings') saveAdminSettings(form); if (form.dataset.form === 'card-options') { const values = Object.fromEntries(new FormData(form).entries()); state.cardOptions = { theme: values.theme || 'navy', showPhone: values.showPhone === 'on', phone: values.phone || '' }; state.modal = null; downloadHiringCard(state.profileId, state.cardOptions); } if (form.dataset.form === 'quick-parser') { const values = Object.fromEntries(new FormData(form).entries()); const parsed = parseWhatsAppJobMessage(values.rawMessage); state.quickDraft = { ...parsed, company: values.company || parsed.company || '', hrId: values.hrId || '', fraudBlocked: isFraudText(values.rawMessage) }; render(); showToast(state.quickDraft.fraudBlocked ? 'Fraud Guard blocked this draft. Remove payment language.' : 'Fields extracted. Review the job card before publishing.'); } if (form.dataset.form === 'quick-publish') publishQuickJob(form); if (form.dataset.form === 'supabase-settings') saveSupabaseSettings(form); });
app.addEventListener('change', event => { if (event.target.dataset.action === 'toggle-open-roles') { const user = currentUser(); if (!user || user.role !== 'hr') return; user.openForRoles = event.target.checked; persist(); showToast(user.openForRoles ? 'Verified employers can now see you are open for HR roles.' : 'Open for HR Roles is now private.'); return; } if (event.target.dataset.action === 'quick-poster-image' && event.target.files?.[0]) { const reader = new FileReader(); reader.onload = () => { state.quickDraft = { ...(state.quickDraft || {}), posterImageData: reader.result }; render(); }; reader.readAsDataURL(event.target.files[0]); } });
app.addEventListener('change', event => { if (event.target.dataset.filter) { state.filters[event.target.dataset.filter] = event.target.value; if (event.target.dataset.filter === 'state') state.filters.district = ''; render(); } });
app.addEventListener('input', event => { if (event.target.dataset.filter === 'search') { state.filters.search = event.target.value; render(); const input = document.querySelector('[data-filter="search"]'); if (input) { input.focus(); input.setSelectionRange(input.value.length, input.value.length); } } const form = event.target.closest('[data-form="quick-publish"]'); if (form && ['salaryMinRange','salaryMaxRange','salaryMin','salaryMax'].includes(event.target.name)) { const rangeName = event.target.name.includes('Min') ? 'salaryMinRange' : 'salaryMaxRange'; const numberName = event.target.name.includes('Min') ? 'salaryMin' : 'salaryMax'; if (event.target.name === rangeName) form.elements[numberName].value = event.target.value; else form.elements[rangeName].value = event.target.value; const preview = form.querySelector('.salary-preview'); if (preview) preview.textContent = formatSalaryRange(form.elements.salaryMin.value, form.elements.salaryMax.value, 'Set a salary range'); } });
document.addEventListener('touchend', event => { const target = event.target.closest('[data-action="secret-trigger"]'); if (target) { event.preventDefault(); secretTap(); } }, { passive: false });
window.addEventListener('hashchange', () => { readHash(); render(); });

loadStore(); readHash(); render(); pullRemoteStore(); setInterval(() => { if (supabaseEnabled() && !state.modal) pullRemoteStore(); }, 60000);
