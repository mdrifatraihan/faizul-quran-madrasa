/* Core: helpers, i18n, store, auth, router, shell, UI components, charts. */
(function () {
  const M = (window.M = { views: {}, lang: localStorage.getItem('fqm_lang') || 'bn' });

  /* ---------- i18n & formatting ---------- */
  const T = (window.T = (bn, en) => (M.lang === 'bn' ? bn : en == null ? bn : en));
  const BD = '০১২৩৪৫৬৭৮৯';
  const N = (window.N = (v) => (M.lang === 'bn' ? String(v).replace(/\d/g, (d) => BD[d]) : String(v)));
  const grp = (n) => {
    n = Math.round(n); const neg = n < 0; const s = String(Math.abs(n));
    let last = s.slice(-3); let rest = s.slice(0, -3);
    if (rest) last = ',' + last;
    rest = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    return (neg ? '-' : '') + rest + last;
  };
  window.num = (n) => N(grp(n));
  window.tk = (n) => '৳' + N(grp(n));
  window.tkShort = (n) => {
    const a = Math.abs(n);
    if (a >= 100000) return '৳' + N((n / 100000).toFixed(a >= 1000000 ? 1 : 2).replace(/\.?0+$/, '')) + T(' লাখ', 'L');
    if (a >= 1000) return '৳' + N((n / 1000).toFixed(1).replace(/\.0$/, '')) + T(' হা.', 'K');
    return tk(n);
  };
  window.pct = (n) => N(Math.round(n)) + '%';
  window.nm = (o) => (o ? (M.lang === 'bn' ? o.name : o.nameEn || o.name) : '');
  window.esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  M.MBN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  M.MEN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  M.DBN = ['রবিবার', 'সোমবার', 'মঙ্গলবার', 'বুধবার', 'বৃহস্পতিবার', 'শুক্রবার', 'শনিবার'];
  M.DEN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  window.monName = (i, short) => { const s = M.lang === 'bn' ? M.MBN[i] : M.MEN[i]; return short && M.lang !== 'bn' ? s.slice(0, 3) : s; };
  window.ym = (iso) => iso.slice(0, 7);
  window.fmtMonth = (k) => monName(+k.slice(5, 7) - 1) + ' ' + N(k.slice(0, 4));
  window.fmtDate = (iso, withDay) => {
    if (!iso) return '';
    const d = new Date(iso + 'T00:00:00');
    const s = N(d.getDate()) + ' ' + monName(d.getMonth(), true) + ' ' + N(d.getFullYear());
    return withDay ? (M.lang === 'bn' ? M.DBN : M.DEN)[d.getDay()] + ', ' + s : s;
  };
  window.fmtTime = (ts) => { const d = new Date(ts); let h = d.getHours(); const m = String(d.getMinutes()).padStart(2, '0'); const ap = h >= 12 ? T('অপরাহ্ন', 'PM') : T('পূর্বাহ্ন', 'AM'); h = h % 12 || 12; return N(h + ':' + m) + ' ' + ap; };
  window.ago = (ts) => {
    const s = (Date.now() - ts) / 1000;
    if (s < 60) return T('এইমাত্র', 'just now');
    if (s < 3600) return N(Math.floor(s / 60)) + T(' মিনিট আগে', ' min ago');
    if (s < 86400) return N(Math.floor(s / 3600)) + T(' ঘণ্টা আগে', ' h ago');
    return N(Math.floor(s / 86400)) + T(' দিন আগে', ' d ago');
  };
  const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  M.iso = iso;
  M.today = () => iso(new Date());
  M.addDays = (s, n) => { const d = new Date(s + 'T00:00:00'); d.setDate(d.getDate() + n); return iso(d); };
  M.uid = (p) => p + Date.now().toString(36).slice(-5) + Math.random().toString(36).slice(2, 5);

  /* ---------- labels ---------- */
  M.DEPTS = {
    hifz: { bn: 'হিফয', en: 'Hifz', c: 'b-green' },
    nazera: { bn: 'নাযেরা', en: 'Nazera', c: 'b-blue' },
    prehifz: { bn: 'প্রি-হিফয (নূরানী)', en: 'Pre-Hifz (Noorani)', c: 'b-violet' },
    general: { bn: 'জেনারেল', en: 'General', c: 'b-gold' },
  };
  window.deptName = (k) => T(M.DEPTS[k].bn, M.DEPTS[k].en);
  window.deptBadge = (k) => `<span class="badge ${M.DEPTS[k].c}">${deptName(k)}</span>`;
  M.CLASSES = [['nursery', 'নার্সারি', 'Nursery'], ['kg', 'কেজি', 'KG'], ['1', '১ম শ্রেণি', 'Class 1'], ['2', '২য় শ্রেণি', 'Class 2'], ['3', '৩য় শ্রেণি', 'Class 3'], ['4', '৪র্থ শ্রেণি', 'Class 4'], ['5', '৫ম শ্রেণি', 'Class 5'], ['6', '৬ষ্ঠ শ্রেণি', 'Class 6'], ['7', '৭ম শ্রেণি', 'Class 7'], ['8', '৮ম শ্রেণি', 'Class 8']];
  window.clsName = (s) => {
    if (s.dept !== 'general') return s.halaqa ? T('হালাকা-' + N(s.halaqa), 'Halaqa ' + s.halaqa) : deptName(s.dept);
    const c = M.CLASSES.find((x) => x[0] === s.cls); return c ? T(c[1], c[2]) : s.cls;
  };
  window.groupName = (s) => (s.dept === 'general' ? clsName(s) : deptName(s.dept) + (s.halaqa ? ' · ' + clsName(s) : ''));
  M.INC = { tuition: ['মাসিক বেতন', 'Tuition fee'], admission: ['ভর্তি ফি', 'Admission fee'], donation: ['দান / অনুদান', 'Donation'], zakat: ['যাকাত / ফিতরা', 'Zakat / Fitra'], exam: ['পরীক্ষা ফি', 'Exam fee'], other: ['অন্যান্য আয়', 'Other income'] };
  M.EXP = { food: ['খাদ্য (বোর্ডিং)', 'Food (boarding)'], salary: ['বেতন-ভাতা', 'Salaries'], utility: ['বিদ্যুৎ-পানি-গ্যাস', 'Utilities'], maintenance: ['মেরামত ও রক্ষণাবেক্ষণ', 'Maintenance'], stationery: ['শিক্ষা উপকরণ', 'Stationery & books'], transport: ['যাতায়াত', 'Transport'], health: ['চিকিৎসা', 'Medical'], other: ['অন্যান্য ব্যয়', 'Other'] };
  M.FOOD = { rice: ['চাল', 'Rice'], dal: ['ডাল', 'Lentils'], meat: ['মাছ / মাংস', 'Fish / meat'], veg: ['সবজি', 'Vegetables'], oil: ['তেল', 'Cooking oil'], spice: ['মসলা', 'Spices'], milk: ['দুধ / ডিম', 'Milk / eggs'], fuel: ['গ্যাস / জ্বালানি', 'Gas / fuel'] };
  M.HEAD_COLORS = { food: 'var(--s1)', salary: 'var(--s2)', utility: 'var(--s3)', maintenance: 'var(--s4)', stationery: 'var(--s5)', transport: 'var(--s6)', health: 'var(--s7)', other: 'var(--s8)' };
  M.INC_COLORS = { tuition: 'var(--s1)', admission: 'var(--s2)', donation: 'var(--s3)', zakat: 'var(--s4)', exam: 'var(--s5)', other: 'var(--s8)' };
  window.incName = (k) => T(M.INC[k][0], M.INC[k][1]);
  window.expName = (k) => T(M.EXP[k][0], M.EXP[k][1]);
  window.foodName = (k) => (M.FOOD[k] ? T(M.FOOD[k][0], M.FOOD[k][1]) : '');
  M.ROLES = {
    director: { bn: 'পরিচালক (মুহতামিম)', en: 'Director (Muhtamim)', color: '#008e48', icon: 'shield' },
    accountant: { bn: 'হিসাবরক্ষক', en: 'Accountant', color: '#257de0', icon: 'wallet' },
    hifz: { bn: 'হিফয বিভাগের শিক্ষক', en: 'Hifz teacher', color: '#c9a227', icon: 'quran' },
    general: { bn: 'জেনারেল বিভাগের শিক্ষক', en: 'General teacher', color: '#6a4ce2', icon: 'book' },
    office: { bn: 'অফিস সহকারী', en: 'Office staff', color: '#f47230', icon: 'clipboard' },
  };
  window.roleName = (r) => T(M.ROLES[r].bn, M.ROLES[r].en);
  const AVC = ['#008e48', '#257de0', '#c9a227', '#6a4ce2', '#f47230', '#00a3a3', '#e24d8b', '#00592f'];
  window.avatar = (o, cls = '') => {
    const n = (o.nameEn || o.name || '?').replace(/^(Md\.|Mst\.|Hafez|Mufti|Maulana|Qari|Alhaj)\s*/gi, '');
    let h = 0; for (const ch of o.id || n) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    const init = (M.lang === 'bn' ? (o.name || '').replace(/^(মোঃ|মোছাঃ|হাফেয|মাওলানা|মুফতি|কারী|আলহাজ্ব)\s*/g, '').replace(/^(মোঃ|মাওলানা|মুফতি|কারী)\s*/g, '').charAt(0) : n.charAt(0)) || '?';
    return `<span class="av ${cls}" style="background:${AVC[h % AVC.length]}">${esc(init)}</span>`;
  };

  /* ---------- store ---------- */
  const KEY = 'fqm_db_v1';
  M.load = () => {
    try { const s = localStorage.getItem(KEY); if (s) { M.db = JSON.parse(s); M.fix && M.fix(); return; } } catch (e) {}
    M.db = M.seed(); M.fix && M.fix(); M.save();
  };
  M.save = () => { try { localStorage.setItem(KEY, JSON.stringify(M.db)); } catch (e) { console.warn(e); } };
  M.reset = () => { localStorage.removeItem(KEY); M.load(); };
  M.log = (bn, en, icon = 'edit') => {
    M.db.activity.unshift({ id: M.uid('L'), ts: Date.now(), user: M.user ? M.user.u : 'system', bn, en, icon });
    M.db.activity = M.db.activity.slice(0, 300);
    M.save();
  };

  /* ---------- auth & permissions ---------- */
  /* Menu tree: groups with sub-items (like a classic admin panel). Each leaf id is also its permission key. */
  M.MENU = [
    { id: 'dashboard', icon: 'grid', bn: 'ড্যাশবোর্ড', en: 'Dashboard', href: 'dashboard' },
    { id: 'g-stu', icon: 'users', bn: 'ছাত্র-ছাত্রী', en: 'Students', kids: [
      { id: 'students', href: 'students', bn: 'ছাত্র তালিকা', en: 'Student list', solo: ['আমার ছাত্র', 'My students'] },
      { id: 'admission', href: 'admission/new', bn: 'নতুন ভর্তি', en: 'New admission' },
      { id: 'apps', href: 'admission/apps', bn: 'অনলাইন আবেদন', en: 'Online applications' },
      { id: 'tc', href: 'admission/tc', bn: 'টিসি (ছাড়পত্র)', en: 'TC (transfer)' } ] },
    { id: 'g-att', icon: 'clipboard', bn: 'হাজিরা', en: 'Attendance', kids: [
      { id: 'attendance', href: 'attendance', bn: 'আজকের হাজিরা', en: "Today's attendance", solo: ['হাজিরা', 'Attendance'] },
      { id: 'att-report', href: 'attendance/report', bn: 'হাজিরা রিপোর্ট', en: 'Attendance report' } ] },
    { id: 'g-hifz', icon: 'quran', bn: 'হিফয বিভাগ', en: 'Hifz section', kids: [
      { id: 'hifz', href: 'hifz', bn: 'দৈনিক সবক রেকর্ড', en: 'Daily lesson record' },
      { id: 'hifz-progress', href: 'hifz/progress', bn: 'ছাত্রের অগ্রগতি', en: 'Student progress' } ] },
    { id: 'syllabus', icon: 'book', bn: 'সিলেবাস অগ্রগতি', en: 'Syllabus progress', href: 'syllabus' },
    { id: 'g-exam', icon: 'gradcap', bn: 'পরীক্ষা', en: 'Exams', kids: [
      { id: 'routine', href: 'exams/routine', bn: 'পরীক্ষার রুটিন', en: 'Exam routine' },
      { id: 'marks', href: 'exams/marks', bn: 'নম্বর দিন', en: 'Enter marks' },
      { id: 'admit', href: 'exams/admit', bn: 'প্রবেশপত্র', en: 'Admit cards' },
      { id: 'results', href: 'exams/results', bn: 'ফলাফল', en: 'Results' } ] },
    { id: 'g-acc', icon: 'wallet', bn: 'হিসাব', en: 'Accounts', kids: [
      { id: 'online', href: 'online', bn: 'অনলাইন পেমেন্ট', en: 'Online payments' },
      { id: 'income', href: 'income', bn: 'আয় / ফি আদায়', en: 'Income / fee collection' },
      { id: 'expense', href: 'expense', bn: 'ব্যয়', en: 'Expenses' },
      { id: 'dues', href: 'dues', bn: 'বকেয়া', en: 'Dues', solo: ['বকেয়া বেতন', 'Dues'] },
      { id: 'report', href: 'report', bn: 'মাসিক রিপোর্ট', en: 'Monthly report' } ] },
    { id: 'g-staff', icon: 'idcard', bn: 'শিক্ষক ও স্টাফ', en: 'Teachers & staff', kids: [
      { id: 'teachers', href: 'teachers', bn: 'শিক্ষক তালিকা', en: 'Teacher list' },
      { id: 'salary', href: 'salary', bn: 'বেতন শিট', en: 'Salary sheet' } ] },
    { id: 'g-notice', icon: 'bell', bn: 'নোটিশ', en: 'Notices', kids: [
      { id: 'notice-new', href: 'notices/new', bn: 'নোটিশ দিন', en: 'Post a notice' },
      { id: 'notices', href: 'notices', bn: 'সব নোটিশ', en: 'All notices', solo: ['নোটিশ', 'Notices'] } ] },
    { id: 'g-set', icon: 'key', bn: 'সেটিংস', en: 'Settings', kids: [
      { id: 'users', href: 'users', bn: 'ইউজার ও পাসওয়ার্ড', en: 'Users & passwords' },
      { id: 'info', href: 'info', bn: 'মাদরাসার তথ্য', en: 'Madrasa info' } ] },
  ];
  M.LEAVES = M.MENU.flatMap((g) => (g.kids ? g.kids.map((k) => ({ ...k, g })) : [{ ...g, g: null }]));
  /* which menu items each panel gets (director gets everything) */
  M.ACCESS = {
    accountant: ['dashboard', 'online', 'income', 'expense', 'dues', 'report', 'salary', 'notices'],
    hifz: ['dashboard', 'students', 'attendance', 'hifz', 'hifz-progress', 'syllabus', 'marks', 'results', 'notices'],
    general: ['dashboard', 'students', 'attendance', 'syllabus', 'marks', 'results', 'notices'],
    office: ['dashboard', 'online', 'students', 'admission', 'apps', 'tc', 'attendance', 'att-report', 'routine', 'admit', 'dues', 'notice-new', 'notices'],
  };
  const ALIAS = { exams: ['routine', 'admit', 'results', 'marks'], budget: ['report'], reports: ['report'], academic: ['syllabus', 'marks'] };
  M.can = (k) => {
    if (!M.user) return false;
    if (ALIAS[k]) return ALIAS[k].some(M.can);
    if (M.user.role === 'director') return M.LEAVES.some((l) => l.id === k);
    return M.accessOf(M.user.role).includes(k);
  };
  M.accessOf = (role) => (M.db && M.db.access && M.db.access[role]) || M.ACCESS[role] || [];
  M.canConfirm = () => M.user && ['director', 'office'].includes(M.user.role);
  M.leafFor = (r) => { const h = [r.name, ...r.args].join('/'); let best = null; for (const l of M.LEAVES) if ((h === l.href || h.startsWith(l.href + '/')) && (!best || l.href.length > best.href.length)) best = l; if (!best) best = M.LEAVES.find((l) => l.href.startsWith(r.name + '/') && M.can(l.id)) || M.LEAVES.find((l) => l.href.startsWith(r.name + '/')) || null; return best; };
  M.modName = (k) => { const l = M.LEAVES.find((x) => x.id === k); return l ? T(l.bn, l.en) : k; };
  M.scope = () => { const r = M.user && M.user.role; return r === 'hifz' ? ['hifz', 'nazera', 'prehifz'] : r === 'general' ? ['general'] : ['hifz', 'nazera', 'prehifz', 'general']; };
  M.students = (all) => M.db.students.filter((s) => (all || s.status === 'active') && M.scope().includes(s.dept));
  M.staffById = (id) => M.db.staff.find((s) => s.id === id);
  M.stuById = (id) => M.db.students.find((s) => s.id === id);
  M.login = (u, p) => {
    const user = M.db.users.find((x) => x.u === u.trim().toLowerCase() && x.p === p);
    if (!user) return false;
    localStorage.setItem('fqm_session', user.u); M.user = user;
    M.log(roleName(user.role) + ' লগইন করেছেন', roleName(user.role) + ' signed in', 'lock');
    return true;
  };
  M.logout = () => { localStorage.removeItem('fqm_session'); M.user = null; location.hash = '#/login'; M.route(); };

  /* ---------- finance helpers ---------- */
  M.sum = (arr, f = (x) => x.amount) => arr.reduce((a, b) => a + f(b), 0);
  M.incIn = (k) => M.db.income.filter((x) => x.date.startsWith(k));
  M.expIn = (k) => M.db.expense.filter((x) => x.date.startsWith(k));
  M.feeIndex = () => { const m = {}; for (const x of M.db.income) if (x.src === 'tuition') m[x.sid + '|' + x.month] = x; return m; };
  M.monthsOfYear = (y, upto) => { const out = []; for (let i = 1; i <= 12; i++) { const k = y + '-' + String(i).padStart(2, '0'); if (upto && k > upto) break; out.push(k); } return out; };
  M.curMonth = () => M.today().slice(0, 7);
  M.dues = () => {
    const idx = M.feeIndex(); const cm = M.curMonth(); const res = [];
    for (const s of M.db.students) {
      if (s.status !== 'active') continue;
      const months = M.monthsOfYear(cm.slice(0, 4), cm).filter((k) => k >= s.admitted.slice(0, 7) && !idx[s.id + '|' + k]);
      if (months.length) res.push({ s, months, amount: months.length * s.fee });
    }
    return res.sort((a, b) => b.months.length - a.months.length || b.amount - a.amount);
  };
  M.balance = () => M.db.opening + M.sum(M.db.income) - M.sum(M.db.expense);
  M.nextNo = (p) => { M.db.counters[p] = (M.db.counters[p] || 0) + 1; return p + '-' + String(M.db.counters[p]).padStart(4, '0'); };

  /* ---------- UI helpers ---------- */
  const $ = (window.$ = (s, r = document) => r.querySelector(s));
  window.$$ = (s, r = document) => [...r.querySelectorAll(s)];
  M.toast = (msg) => { const t = $('#toast'); t.innerHTML = ic('check') + '<span>' + msg + '</span>'; t.classList.add('on'); clearTimeout(M._tt); M._tt = setTimeout(() => t.classList.remove('on'), 2600); };
  M.modal = (title, body, foot = '', wide) => {
    $('#modalBox').className = 'modal-box' + (wide ? ' wide' : '');
    $('#modalBox').innerHTML = `<div class="m-h"><h3>${title}</h3><button data-close aria-label="close">${ic('x')}</button></div><div class="m-b">${body}</div>${foot ? `<div class="m-f">${foot}</div>` : ''}`;
    $('#modal').classList.add('on');
    return $('#modalBox');
  };
  M.close = () => $('#modal').classList.remove('on');
  M.card = (title, body, { icon, actions = '', sub = '', flush, cls = '' } = {}) =>
    `<div class="card ${cls}">${title ? `<div class="card-h"><h3>${icon ? ic(icon) : ''}${title}${sub ? ` <span class="sub">${sub}</span>` : ''}</h3><div class="gap">${actions}</div></div>` : ''}<div class="card-b ${flush ? 'flush' : ''}">${body}</div></div>`;
  M.kpi = (icon, label, value, sub = '', tone = 'green') => `<div class="card kpi t-${tone}"><div class="k-ic">${ic(icon)}</div><div style="min-width:0"><div class="k-l">${label}</div><div class="k-v num">${value}</div><div class="k-s">${sub}</div></div></div>`;
  M.tabs = (items, cur, attr = 'data-tab') => `<div class="tabs">${items.map(([k, l, i]) => `<button ${attr}="${k}" class="${k === cur ? 'on' : ''}">${i ? ic(i) : ''}${l}</button>`).join('')}</div>`;
  M.table = (cols, rows, opts = {}) => {
    if (!rows.length) return `<div class="empty">${ic('search')}<div>${opts.empty || T('কোনো তথ্য পাওয়া যায়নি', 'Nothing found')}</div></div>`;
    return `<div class="tbl-wrap"><table class="tbl ${opts.cls || ''}"><thead><tr>${cols.map((c) => `<th class="${c.a || ''}">${c.h}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody>${opts.foot ? `<tfoot>${opts.foot}</tfoot>` : ''}</table></div>`;
  };
  M.bar = (p, cls = '') => `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, p))}%"></i></div>`;
  M.ring = (p, c) => `<div class="ring" style="--p:${Math.round(p)};--c:${c || 'var(--green)'}"><span>${pct(p)}</span></div>`;
  M.monthSelect = (cur, id = 'mSel', upto) => {
    const y = M.today().slice(0, 4); const ms = M.monthsOfYear(y, upto || M.curMonth()).reverse();
    return `<select class="inp sm" id="${id}" style="width:auto">${ms.map((k) => `<option value="${k}" ${k === cur ? 'selected' : ''}>${fmtMonth(k)}</option>`).join('')}</select>`;
  };
  M.exportBtns = (id) => `<button class="btn ghost sm" data-xls="${id}">${ic('excel')} Excel</button><button class="btn ghost sm" data-pdf="${id}">${ic('download')} PDF</button>`;
  M.csv = (name, rows) => {
    const s = '﻿' + rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv;charset=utf-8' })); a.download = name + '.csv'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    M.toast(T('Excel ফাইল ডাউনলোড হয়েছে', 'Excel file downloaded'));
  };
  M.docHead = (title) => `<div class="doc-head"><img src="../assets/img/logo.svg" alt=""><div class="t"><h2>${T('ফাইযুল কুরআন হিফয মাদরাসা', 'Faizul Quran Hifz Madrasa')}</h2><p>${T('১৩৪/৩ মোল্লাপাড়া (পুরাতন বোর্ড ঘর), কাশিয়াডাঙ্গা, রাজশাহী · ০১৭১৩৭৯৬৩৫৩', '134/3 Mollapara (Old Board Ghor), Kashiadanga, Rajshahi · 01713796353')}</p></div><img src="../assets/img/logo.svg" alt="" style="visibility:hidden"></div>${title ? `<div class="doc-title"><span>${title}</span></div>` : ''}`;
  M.print = (html) => { $('#printArea').innerHTML = `<div class="doc">${html}</div>`; setTimeout(() => window.print(), 250); };
  /* table → print/CSV from DOM */
  M.tableToRows = (el) => $$('tr', el).map((tr) => $$('th,td', tr).map((td) => td.innerText.replace(/\s+/g, ' ').trim()));

  /* ---------- charts (SVG) ---------- */
  const niceMax = (v) => { if (v <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(v))); const n = v / p; return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p; };
  M.chart = {};
  /* grouped or stacked bars: labels[], series[{name,color,values[]}] */
  M.chart.bars = ({ labels, series, h = 240, stacked = false, fmt = tkShort, tipFmt = tk }) => {
    const W = 640, pl = 54, pr = 8, pt = 12, pb = 28, ih = h - pt - pb, iw = W - pl - pr;
    const totals = labels.map((_, i) => series.reduce((a, s) => a + (s.values[i] || 0), 0));
    const max = niceMax(stacked ? Math.max(...totals) : Math.max(...series.flatMap((s) => s.values)));
    const y = (v) => pt + ih - (v / max) * ih;
    const band = iw / labels.length; const gpad = band * (stacked ? 0.28 : 0.2);
    const bw = stacked ? band - gpad * 2 : (band - gpad * 2 - (series.length - 1) * 2) / series.length;
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; g += `<line class="grid-l" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 8}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; }
    labels.forEach((l, i) => {
      const x0 = pl + band * i + gpad; let acc = 0;
      series.forEach((s, j) => {
        const v = s.values[i] || 0; if (!v && stacked) return;
        const tip = `<b>${esc(l)}</b><br>${esc(s.name)}: ${tipFmt(v)}${stacked ? '<br>' + T('মোট', 'Total') + ': ' + tipFmt(totals[i]) : ''}`;
        if (stacked) {
          const yt = y(acc + v), yb = y(acc); acc += v; const hh = Math.max(0, yb - yt - (acc < totals[i] ? 0 : 0));
          const last = j === series.length - 1 || series.slice(j + 1).every((t) => !(t.values[i] || 0));
          g += last ? `<path class="m" data-tip="${esc(tip)}" fill="${s.color}" d="M${x0},${yb} V${yt + 4} q0,-4 4,-4 H${x0 + bw - 4} q4,0 4,4 V${yb} Z"/>` : `<rect class="m" data-tip="${esc(tip)}" x="${x0}" y="${yt}" width="${bw}" height="${Math.max(0, hh - 1.5)}" fill="${s.color}"/>`;
        } else {
          const x = x0 + j * (bw + 2), yt = y(v), yb = y(0); const r = Math.min(4, bw / 2, (yb - yt));
          g += `<path class="m" data-tip="${esc(tip)}" fill="${s.color}" d="M${x},${yb} V${yt + r} q0,-${r} ${r},-${r} H${x + bw - r} q${r},0 ${r},${r} V${yb} Z"/>`;
        }
      });
      g += `<text x="${pl + band * i + band / 2}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>`;
    });
    g += `<line class="axis" x1="${pl}" x2="${W - pr}" y1="${y(0)}" y2="${y(0)}"/>`;
    const legend = series.length > 1 ? `<div class="legend mb">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
    return `${legend}<svg class="chart" viewBox="0 0 ${W} ${h}" preserveAspectRatio="xMidYMid meet">${g}</svg>`;
  };
  M.chart.line = ({ labels, series, h = 200, fmt = (v) => N(Math.round(v)), tipFmt, max: fixedMax, min = 0 }) => {
    const W = 640, pl = 40, pr = 12, pt = 12, pb = 28, ih = h - pt - pb, iw = W - pl - pr;
    const max = fixedMax || niceMax(Math.max(...series.flatMap((s) => s.values)));
    const x = (i) => pl + (labels.length === 1 ? iw / 2 : (iw * i) / (labels.length - 1));
    const y = (v) => pt + ih - ((v - min) / (max - min)) * ih;
    let g = '';
    for (let i = 0; i <= 4; i++) { const v = min + ((max - min) / 4) * i; g += `<line class="grid-l" x1="${pl}" x2="${W - pr}" y1="${y(v)}" y2="${y(v)}"/><text x="${pl - 6}" y="${y(v) + 4}" text-anchor="end">${fmt(v)}</text>`; }
    const step = Math.ceil(labels.length / 8);
    labels.forEach((l, i) => { if (i % step === 0 || i === labels.length - 1) g += `<text x="${x(i)}" y="${h - 8}" text-anchor="middle">${esc(l)}</text>`; });
    series.forEach((s) => {
      const pts = s.values.map((v, i) => `${x(i)},${y(v)}`).join(' ');
      g += `<polygon points="${x(0)},${y(min)} ${pts} ${x(s.values.length - 1)},${y(min)}" fill="${s.color}" opacity=".08"/>`;
      g += `<polyline points="${pts}" fill="none" stroke="${s.color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
      s.values.forEach((v, i) => { g += `<circle class="m" cx="${x(i)}" cy="${y(v)}" r="9" fill="transparent" data-tip="${esc(`<b>${labels[i]}</b><br>${s.name}: ${(tipFmt || fmt)(v)}`)}"/><circle cx="${x(i)}" cy="${y(v)}" r="3" fill="#fff" stroke="${s.color}" stroke-width="2" pointer-events="none"/>`; });
    });
    const legend = series.length > 1 ? `<div class="legend mb">${series.map((s) => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>` : '';
    return `${legend}<svg class="chart" viewBox="0 0 ${W} ${h}">${g}</svg>`;
  };
  M.chart.donut = ({ items, center, sub, fmt = tk }) => {
    const total = items.reduce((a, b) => a + b.value, 0) || 1; const R = 80, r = 54, cx = 90, cy = 90; let a0 = -Math.PI / 2; let g = '';
    items.filter((it) => it.value > 0).forEach((it) => {
      const a = (it.value / total) * Math.PI * 2; const a1 = a0 + a; const gap = items.length > 1 ? 0.012 : 0;
      const p = (ang, rad) => [cx + rad * Math.cos(ang), cy + rad * Math.sin(ang)];
      const [x1, y1] = p(a0 + gap, R), [x2, y2] = p(a1 - gap, R), [x3, y3] = p(a1 - gap, r), [x4, y4] = p(a0 + gap, r); const lg = a > Math.PI ? 1 : 0;
      const d = a >= Math.PI * 2 - 0.001 ? `M${cx},${cy - R} A${R},${R} 0 1 1 ${cx - 0.01},${cy - R} L${cx - 0.01},${cy - r} A${r},${r} 0 1 0 ${cx},${cy - r} Z` : `M${x1},${y1} A${R},${R} 0 ${lg} 1 ${x2},${y2} L${x3},${y3} A${r},${r} 0 ${lg} 0 ${x4},${y4} Z`;
      g += `<path class="m" d="${d}" fill="${it.color}" data-tip="${esc(`<b>${it.label}</b><br>${fmt(it.value)} · ${pct((it.value / total) * 100)}`)}"/>`;
      a0 = a1;
    });
    g += `<text x="${cx}" y="${cy - 2}" text-anchor="middle" style="font-size:17px;font-weight:700;fill:#16231c">${center || ''}</text><text x="${cx}" y="${cy + 16}" text-anchor="middle" style="font-size:10.5px">${sub || ''}</text>`;
    const leg = items.map((it) => `<div><i style="background:${it.color}"></i><span>${it.label}</span><span class="v">${fmt(it.value)}</span><span class="p">${pct((it.value / total) * 100)}</span></div>`).join('');
    return `<div class="donut-wrap"><svg class="chart" viewBox="0 0 180 180">${g}</svg><div class="donut-legend">${leg}</div></div>`;
  };
  /* tooltip */
  document.addEventListener('mousemove', (e) => {
    const t = e.target.closest && e.target.closest('[data-tip]'); const tip = $('#tip'); if (!tip) return;
    if (!t) { tip.classList.remove('on'); return; }
    tip.innerHTML = t.getAttribute('data-tip'); tip.classList.add('on');
    const w = tip.offsetWidth; tip.style.left = Math.min(window.innerWidth - w - 10, e.clientX + 14) + 'px'; tip.style.top = e.clientY - tip.offsetHeight - 12 + 'px';
  });

  /* ---------- router & shell ---------- */
  M.parse = () => { const h = (location.hash || '#/').slice(2).split('/'); return { name: h[0] || 'dashboard', args: h.slice(1).map(decodeURIComponent) }; };
  M.go = (p) => { location.hash = '#/' + p; };
  M.setLang = (l) => { M.lang = l; localStorage.setItem('fqm_lang', l); document.documentElement.lang = l; M.route(); };

  M.alerts = () => {
    const out = []; const today = M.today();
    const pend = (M.db.online || []).filter((x) => x.status === 'pending');
    if (M.can('online') && pend.length) out.push({ t: 'blue', icon: 'globe', bn: `ওয়েবসাইট থেকে ${N(pend.length)}টি পেমেন্ট যাচাইয়ের অপেক্ষায়`, en: `${pend.length} website payments waiting for confirmation`, go: 'online' });
    const apps = M.db.apps.filter((a) => a.status === 'pending');
    if (M.can('apps') && apps.length) out.push({ t: 'blue', icon: 'userPlus', bn: `${N(apps.length)}টি নতুন ভর্তির আবেদন`, en: `${apps.length} new admission applications`, go: 'admission/apps' });
    const many = M.dues().filter((x) => x.months.length >= 3);
    if (M.can('dues') && many.length) out.push({ t: 'red', icon: 'alert', bn: `${N(many.length)} জন ছাত্রের ৩ মাস বা তার বেশি বেতন বকেয়া`, en: `${many.length} students have 3+ months of dues`, go: 'dues' });
    const att = M.db.attendance[today] || {};
    const missing = [...new Set(M.students().filter((s) => !att[s.id]).map((s) => groupName(s)))];
    if (M.can('attendance') && missing.length && new Date().getDay() !== 5) out.push({ t: 'amber', icon: 'clipboard', bn: `আজ এখনো হাজিরা নেওয়া হয়নি: ${missing.slice(0, 3).join(', ')}`, en: `Attendance not taken today: ${missing.slice(0, 3).join(', ')}`, go: 'attendance' });
    return out;
  };
  M.alertHtml = (a) => `<a class="alert a-${a.t}" href="#/${a.go}">${ic(a.icon)}<div><b>${T(a.bn, a.en)}</b><small>${T('দেখুন', 'Open')} →</small></div></a>`;

  M.badge = (id) => {
    if (id === 'online') return (M.db.online || []).filter((x) => x.status === 'pending').length;
    if (id === 'apps') return M.db.apps.filter((a) => a.status === 'pending').length;
    return 0;
  };
  const em = (id) => (M.badge(id) ? `<em>${N(M.badge(id))}</em>` : '');
  M.shell = () => {
    const u = M.user; const leaf = M.leafFor(M.parse()) || M.LEAVES[0];
    let nav = '';
    for (const g of M.MENU) {
      if (!g.kids) { if (M.can(g.id)) nav += `<a class="sm-item ${leaf.id === g.id ? 'on' : ''}" href="#/${g.href}">${ic(g.icon)}<span>${T(g.bn, g.en)}</span>${em(g.id)}</a>`; continue; }
      const kids = g.kids.filter((k) => M.can(k.id)); if (!kids.length) continue;
      if (kids.length === 1) { const k = kids[0]; const lbl = k.solo || [k.bn, k.en]; nav += `<a class="sm-item ${leaf.id === k.id ? 'on' : ''}" href="#/${k.href}">${ic(g.icon)}<span>${T(lbl[0], lbl[1])}</span>${em(k.id)}</a>`; continue; }
      const open = leaf.g && leaf.g.id === g.id; const cnt = kids.reduce((a, k) => a + M.badge(k.id), 0);
      nav += `<div class="sm-grp ${open ? 'open' : ''}"><button class="sm-item sm-head ${open ? 'act' : ''}" data-grp-toggle>${ic(g.icon)}<span>${T(g.bn, g.en)}</span>${cnt ? `<em class="gcnt">${N(cnt)}</em>` : ''}<i class="chev">${ic('chevRight')}</i></button><div class="sm-kids">${kids.map((k) => `<a class="${leaf.id === k.id ? 'on' : ''}" href="#/${k.href}">${T(k.bn, k.en)}${em(k.id)}</a>`).join('')}</div></div>`;
    }
    nav += `<button class="sm-item" id="logoutBtn">${ic('logout')}<span>${T('লগআউট', 'Log out')}</span></button>`;
    const alerts = M.alerts();
    return `
    <div class="app" id="app">
      <header class="topbar">
        <a class="tb-brand" href="#/dashboard"><img src="../assets/img/logo.svg" alt=""><span><b>${T('ফাইযুল কুরআন হিফয মাদরাসা', 'Faizul Quran Hifz Madrasa')}</b><small>${T('ম্যানেজমেন্ট সফটওয়্যার', 'Management software')}</small></span></a>
        <a class="tb-btn tb-home" href="#/dashboard" title="${T('ড্যাশবোর্ড', 'Dashboard')}">${ic('home')}</a>
        <button class="tb-btn burger" id="menuBtn" aria-label="menu"><i></i><i></i><i></i></button>
        <div class="tb-right">
          <div class="lang"><button data-lang="bn" class="${M.lang === 'bn' ? 'on' : ''}">বাং</button><button data-lang="en" class="${M.lang === 'en' ? 'on' : ''}">EN</button></div>
          <div style="position:relative"><button class="tb-btn" id="bellBtn" aria-label="alerts">${ic('bell')}${alerts.length ? `<span class="dot">${N(alerts.length)}</span>` : ''}</button>
            <div class="pop" id="bellPop"><div class="pop-h">${T('জরুরি কাজ', 'To do')}</div><div class="list" style="padding:10px">${alerts.map(M.alertHtml).join('') || `<div class="empty">${T('সব ঠিক আছে', 'All clear')}</div>`}</div></div></div>
        </div>
      </header>
      <aside class="side">
        <div class="side-who"><span>${T('লগইন', 'Login as')}:</span> <span class="role-chip" style="background:${M.ROLES[u.role].color}">${roleName(u.role)}</span><div class="who-name">${esc(nm(u))}</div></div>
        <nav class="side-menu">${nav}</nav>
      </aside>
      <div class="scrim" id="scrim"></div>
      <div class="main">
        <div class="demo-ribbon">${T('ডেমো সংস্করণ · সব তথ্য নমুনা, শুধু এই ব্রাউজারে সংরক্ষিত', 'Demo version · sample data, saved only in this browser')}</div>
        <div class="page-title">${ic(leaf.g ? leaf.g.icon : leaf.icon)}<h1 id="pageTitle"></h1>${leaf.g ? `<span class="crumb">${T(leaf.g.bn, leaf.g.en)}</span>` : ''}</div>
        <main class="view fade-in" id="view"></main>
      </div>
    </div>`;
  };

  M.route = () => {
    document.documentElement.lang = M.lang;
    M.close();
    const r = M.parse();
    const sess = localStorage.getItem('fqm_session');
    M.user = sess ? M.db.users.find((x) => x.u === sess) : null;
    $('#tip') && $('#tip').classList.remove('on');
    if (!M.user || r.name === 'login') { if (M.user && r.name === 'login') return M.go('dashboard'); $('#root').innerHTML = M.views.login.render(); M.views.login.bind && M.views.login.bind(); document.title = T('লগইন', 'Login') + ' · ' + T('ফাইযুল কুরআন ম্যানেজমেন্ট', 'Faizul Quran Management'); return; }
    M.syncInbox && M.syncInbox();
    let leaf = M.leafFor(r);
    if (!leaf || !M.can(leaf.id)) { if (r.name !== 'dashboard') return M.go('dashboard'); leaf = M.LEAVES[0]; }
    const name = r.name; const v = M.views[name] || M.views.dashboard;
    $('#root').innerHTML = M.shell();
    const title = T(leaf.bn, leaf.en);
    $('#pageTitle').textContent = title; document.title = title + ' · ' + T('ফাইযুল কুরআন ম্যানেজমেন্ট', 'Faizul Quran Management');
    try { $('#view').innerHTML = v.render(r.args); v.bind && v.bind(r.args); M.addSearch && M.addSearch(); } catch (e) { console.error(e); $('#view').innerHTML = `<div class="card card-b">${T('ত্রুটি', 'Error')}: ${esc(e.message)}</div>`; }
    window.scrollTo(0, 0);
  };
  /* re-render only the current view (keep scroll) */
  M.refresh = () => { const r = M.parse(); const v = M.views[r.name] || M.views.dashboard; const y = window.scrollY; $('#view').innerHTML = v.render(r.args); v.bind && v.bind(r.args); M.addSearch && M.addSearch(); window.scrollTo(0, y); };

  document.addEventListener('click', (e) => {
    const t = e.target;
    if (t.closest('[data-close]') || t.id === 'modal') return M.close();
    const l = t.closest('[data-lang]'); if (l) return M.setLang(l.dataset.lang);
    if (t.closest('#logoutBtn')) return M.logout();
    const kb = t.closest('[data-kb]'); $$('.kebab.open').forEach((x) => { if (!kb || x !== kb.parentElement) x.classList.remove('open'); }); if (kb) { e.preventDefault(); return kb.parentElement.classList.toggle('open'); }
    if (t.closest('#menuBtn')) { e.preventDefault(); return $('#app').classList.toggle(window.innerWidth > 980 ? 'mini' : 'open'); }
    const gt = t.closest('[data-grp-toggle]'); if (gt) { const g = gt.parentElement; const was = g.classList.contains('open'); $$('.sm-grp.open').forEach((x) => x.classList.remove('open')); if (!was) g.classList.add('open'); return; }
    if (t.closest('#scrim') || t.closest('.sm-kids a') || t.closest('a.sm-item')) $('#app') && $('#app').classList.remove('open');
    if (t.closest('#bellBtn')) return $('#bellPop').classList.toggle('on');
    if (!t.closest('#bellPop')) $('#bellPop') && $('#bellPop').classList.remove('on');
    const x = t.closest('[data-xls]'); if (x) { const el = document.getElementById(x.dataset.xls); return M.csv((el.dataset.name || 'report') + '-' + M.today(), M.tableToRows(el)); }
    const p = t.closest('[data-pdf]'); if (p) { const el = document.getElementById(p.dataset.pdf); return M.print(M.docHead(el.dataset.title || '') + el.innerHTML.replace(/<button[\s\S]*?<\/button>/g, '') + `<p style="margin-top:12px;font-size:11px;color:#666">${T('প্রিন্টের তারিখ', 'Printed on')}: ${fmtDate(M.today())}</p>`); }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') M.close(); });
  window.addEventListener('hashchange', M.route);

  /* ---------- PWA ---------- */
  M.pwa = () => {
    if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault(); M._bip = e;
      if (localStorage.getItem('fqm_noinstall')) return;
      const d = document.createElement('div'); d.className = 'install';
      d.innerHTML = `<img src="icons/icon-192.png" alt=""><div><b>${T('অ্যাপ হিসেবে ইনস্টল করুন', 'Install as an app')}</b><small>${T('মোবাইল বা কম্পিউটারে এক ট্যাপে খুলুন', 'Open in one tap on phone or PC')}</small></div><button class="btn sm" id="insYes">${ic('install')} ${T('ইনস্টল', 'Install')}</button><button class="btn ghost sm" id="insNo">${ic('x')}</button>`;
      document.body.appendChild(d);
      $('#insYes').onclick = () => { d.remove(); M._bip.prompt(); };
      $('#insNo').onclick = () => { d.remove(); localStorage.setItem('fqm_noinstall', 1); };
    });
  };

  M.start = () => { M.load(); M.route(); M.pwa(); };
})();
