/* Login page + Student / Teacher / Admin panels */
(function () {
  const { t, c, n, esc } = App;
  const D = () => DB.data;
  const L = () => I18N.lang;
  const bi = (bn, en) => L() === 'bn' ? bn : en;

  /* ---------- login page ---------- */
  App.pages.login = parts => {
    const role = ['teacher', 'admin'].includes(parts[0]) ? parts[0] : 'student';
    const s = App.session(); if (s) setTimeout(() => location.hash = '#/' + s.role, 0);
    App.onReady(() => App.bindLogin(document.querySelector('.login-card'), role));
    const label = { student: t('studentLogin'), teacher: t('teacherLogin'), admin: t('adminLogin') }[role];
    const icon = { student: 'user', teacher: 'book', admin: 'settings' }[role];
    const others = role === 'student'
      ? `<div class="divider">${t('staffArea')}</div><div class="staff-links"><button onclick="location.hash='#/login/teacher'">${ic('book')} ${t('teacherLogin')}</button><button onclick="location.hash='#/login/admin'">${ic('settings')} ${t('adminLogin')}</button></div>`
      : `<div class="divider">${t('more')}</div><div class="staff-links"><button onclick="location.hash='#/login'">${ic('user')} ${t('studentLogin')}</button><button class="${role === 'teacher' ? 'on' : ''}" onclick="location.hash='#/login/teacher'">${ic('book')} ${t('teacher')}</button><button class="${role === 'admin' ? 'on' : ''}" onclick="location.hash='#/login/admin'">${ic('settings')} ${t('admin')}</button></div>`;
    return `<section class="login-page"><div class="login-card">
      <div class="top"><img src="${App.logo()}" alt=""><span class="role-badge">${ic(icon)} ${label}</span><h2>${esc(c(D().settings.name))}</h2></div>
      <div class="body">${App.loginForm(role)}${others}
        ${role === 'student' ? `<div class="divider">${t('newHere')}</div><button class="btn btn-ghost btn-block" onclick="App.openAuth('reg')">${ic('phone')} ${t('quickReg')}</button>` : ''}
      </div></div></section>`;
  };

  /* ---------- shared panel shell ---------- */
  function shell(role, me, tabs, active, title, body) {
    const initials = c(me.name).replace(/^(হাফেয[া]? |মাওলানা |Hafez |Hafeza |Mawlana )+/, '').trim().charAt(0);
    App.onReady(() => {
      const side = document.getElementById('side');
      document.getElementById('dashBurger').onclick = () => side.classList.toggle('open');
      document.getElementById('logoutBtn').onclick = () => { App.setSession(null); location.hash = '#/login' + (role === 'student' ? '' : '/' + role); };
      document.getElementById('dashLang').onclick = () => { I18N.set(L() === 'bn' ? 'en' : 'bn'); App.rerender(); };
    });
    return `<div class="dash">
      <aside class="side" id="side">
        <div class="who"><div class="av">${esc(initials)}</div><div><b>${esc(c(me.name))}</b><small>${t(role)} · ${esc(me.id)}</small></div></div>
        <nav>${tabs.map(([k, i, lbl]) => `<a href="#/${role}/${k}" class="${active === k ? 'on' : ''}">${ic(i)} ${lbl}</a>`).join('')}</nav>
        <div class="bottom"><nav><a href="#/">${ic('home')} ${t('home')}</a><a href="javascript:void 0" id="logoutBtn">${ic('logout')} ${t('logout')}</a></nav></div>
      </aside>
      <main class="dash-main">
        <div class="dash-top"><div style="display:flex;gap:10px;align-items:center"><button class="icon-btn dash-burger" id="dashBurger">${ic('menu')}</button><h1>${title}</h1></div>
          <div class="right"><button class="lang-btn" id="dashLang">${ic('globe')} <span>${t('langBtn')}</span></button></div></div>
        ${body}
      </main></div>`;
  }
  function guard(role) {
    const s = App.session();
    if (!s || s.role !== role) { setTimeout(() => location.hash = '#/login' + (role === 'student' ? '' : '/' + role), 0); return null; }
    return s;
  }
  const kpi = (icon, cls, val, label) => `<div class="kpi"><div class="ico ${cls}">${ic(icon)}</div><div><b>${val}</b><small>${label}</small></div></div>`;
  const pct = (a, b) => b ? Math.round(a * 100 / b) : 0;
  const gradeOf = p => p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'A-' : p >= 50 ? 'B' : p >= 40 ? 'C' : p >= 33 ? 'D' : 'F';
  const attStats = a => { const v = Object.values(a || {}); const P = v.filter(x => x === 'P').length; return { P, A: v.filter(x => x === 'A').length, L: v.filter(x => x === 'L').length, total: v.length, rate: pct(P, v.length) }; };
  const studentById = id => D().users.student.find(s => s.id === id);
  const teacherInfo = id => D().teachers.find(x => x.id === id) || { name: { bn: id, en: id }, role: {} };

  /* ---------- image upload helper (resize in browser to keep localStorage small) ---------- */
  App.pickImage = (maxW, cb) => {
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = 'image/*';
    inp.onchange = () => {
      const f = inp.files[0]; if (!f) return; const r = new FileReader();
      r.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, maxW / im.width); const cv = document.createElement('canvas'); cv.width = im.width * k; cv.height = im.height * k; cv.getContext('2d').drawImage(im, 0, 0, cv.width, cv.height); cb(cv.toDataURL('image/jpeg', .82)); }; im.src = r.result; };
      r.readAsDataURL(f);
    };
    inp.click();
  };

  /* ================= STUDENT PANEL ================= */
  App.pages.student = parts => {
    const s = guard('student'); if (!s) return '';
    const me = studentById(s.id), tab = parts[0] || 'dash';
    const att = D().attendance[me.id] || {}, st = attStats(att), hz = D().hifz[me.id] || { paras: 0, log: [] };
    const res = D().results[me.id] || [], pays = D().payments[me.id] || [];
    const due = pays.filter(p => p.status === 'due').reduce((a, p) => a + p.amount, 0);
    const tabs = [['dash', 'chart', t('dashboard')], ['profile', 'user', t('profile')], ['attendance', 'calendar', t('attendance')], ['results', 'file', t('results')], ['hifz', 'quran', t('hifzProgress')], ['fees', 'wallet', t('payments')], ['notices', 'bell', t('notices')]];
    const notices = [...D().classNotices.filter(x => x.cls === 'all' || x.cls === me.dept).map(x => ({ date: x.date, title: c(x.text), by: c(teacherInfo(x.by).name) })), ...D().notices.map(x => ({ date: x.date, title: c(x.title), by: t('admin') }))].sort((a, b) => b.date.localeCompare(a.date));

    const paraGrid = () => `<div class="para-grid">${Array.from({ length: 30 }, (_, i) => `<span class="${i < hz.paras ? 'done' : i === hz.paras && me.dept !== 'prehifz' && me.dept !== 'nazera' ? 'cur' : ''}">${n(i + 1)}</span>`).join('')}</div>`;
    const calendar = () => {
      const days = []; const now = new Date();
      for (let i = 27; i >= 0; i--) { const d = new Date(now); d.setDate(d.getDate() - i); days.push(d); }
      const pad = days[0].getDay();
      const wd = L() === 'bn' ? ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'] : ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      return `<div class="cal">${wd.map(w => `<div class="h">${w}</div>`).join('')}${'<div style="background:none"></div>'.repeat(pad)}${days.map(d => { const k = d.toISOString().slice(0, 10); return `<div class="${att[k] || ''}" title="${k}">${n(d.getDate())}</div>`; }).join('')}</div>
      <div class="legend"><span><i style="background:var(--green-3)"></i>${t('present')}</span><span><i style="background:#fdecea"></i>${t('absent')}</span><span><i style="background:var(--gold-soft)"></i>${t('leave')}</span><span><i style="background:#f1f4f2"></i>${bi('ছুটির দিন', 'Holiday')}</span></div>`;
    };
    const resultTable = r => { const tot = r.subjects.reduce((a, x) => a + x.marks, 0), full = r.subjects.reduce((a, x) => a + x.full, 0); return `<div class="table-wrap"><table><thead><tr><th>${t('subject')}</th><th>${t('full')}</th><th>${t('marks')}</th><th>${t('grade')}</th></tr></thead><tbody>${r.subjects.map(x => `<tr><td>${esc(c(x.name))}</td><td>${n(x.full)}</td><td><b>${n(x.marks)}</b></td><td><span class="tag green">${gradeOf(pct(x.marks, x.full))}</span></td></tr>`).join('')}<tr style="background:var(--gold-soft)"><td><b>${t('total')}</b></td><td>${n(full)}</td><td><b>${n(tot)}</b></td><td><b>${gradeOf(pct(tot, full))}</b> (${n(pct(tot, full))}%)</td></tr></tbody></table></div>`; };
    const feeTable = () => `<div class="table-wrap"><table><thead><tr><th>${t('month')}</th><th>${t('amount')}</th><th>${t('status')}</th><th>${t('date')}</th></tr></thead><tbody>${pays.map(p => `<tr><td>${esc(c(p.month))}</td><td>৳ ${n(p.amount)}</td><td>${p.status === 'paid' ? `<span class="tag green">${t('paid')}</span>` : `<span class="tag red">${t('due')}</span>`}</td><td>${p.date ? I18N.date(p.date) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
    const hifzLog = () => hz.log.length ? `<div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${t('sabak')}</th><th>${t('sabaki')}</th><th>${t('amukhta')}</th><th>${t('grade')}</th><th>${t('note')}</th></tr></thead><tbody>${hz.log.map(l => `<tr><td>${I18N.date(l.date)}</td><td>${esc(l.sabak)}</td><td>${esc(l.sabaki)}</td><td>${esc(l.amukhta)}</td><td><span class="tag ${l.grade === 'A' ? 'green' : 'gold'}">${l.grade}</span></td><td>${esc(c(l.note))}</td></tr>`).join('')}</tbody></table></div>` : `<p class="empty">${t('noData')}</p>`;
    const nList = list => list.map(x => `<div class="notice-item" style="cursor:default"><div class="notice-date"><b>${n(new Date(x.date).getDate())}</b><small>${new Date(x.date).toLocaleDateString(L() === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short' })}</small></div><div><h4>${esc(x.title)}</h4><p>${esc(x.by)}</p></div></div>`).join('');

    let body = '', title = t('dashboard');
    if (tab === 'dash') {
      title = `${t('welcome')}, ${esc(c(me.name).split(' ')[0])}`;
      body = `<div class="kpis">${kpi('calendar', 'g', n(st.rate) + '%', t('rate'))}${kpi('quran', 'y', n(hz.paras) + '/' + n(30), t('parasDone'))}${kpi('file', 'b', res.filter(r => r.published).length ? gradeOf(pct(res.filter(r => r.published).slice(-1)[0].subjects.reduce((a, x) => a + x.marks, 0), 600)) : '—', t('results'))}${kpi('wallet', due ? 'r' : 'g', '৳ ' + n(due), t('due'))}</div>
      <div class="grid g2" style="align-items:start"><div class="panel"><h3>${t('hifzProgress')} <a class="btn btn-sm btn-ghost" href="#/student/hifz">${t('viewAll')}</a></h3><div class="progress"><span style="width:${pct(hz.paras, 30)}%"></span></div><p class="small muted" style="margin:8px 0 14px">${n(hz.paras)} ${t('parasDone')} · ${t('currentSabak')}: <b>${esc(n(c(hz.sabak)))}</b></p>${paraGrid()}</div>
      <div class="panel"><h3>${t('attendance')} <a class="btn btn-sm btn-ghost" href="#/student/attendance">${t('viewAll')}</a></h3>${calendar()}</div></div>
      <div class="panel"><h3>${t('notices')}</h3>${nList(notices.slice(0, 4))}</div>`;
    } else if (tab === 'profile') {
      title = t('profile');
      body = `<div class="panel"><div class="profile-head"><div class="av">${esc(c(me.name).charAt(0))}</div><div><h2 style="font-family:var(--head);color:var(--green-dark)">${esc(c(me.name))}</h2><span class="tag green">${esc(me.id)}</span> <span class="tag gold">${esc(c(me.cls))}</span></div></div>
        <div class="kv"><div><small>${t('dept')}</small><b>${esc(App.deptName(me.dept))}</b></div><div><small>${t('roll')}</small><b>${n(me.roll)}</b></div><div><small>${t('residence')}</small><b>${esc(c(me.residence))}</b></div><div><small>${t('dob')}</small><b>${I18N.date(me.dob)}</b></div><div><small>${t('guardian')}</small><b>${esc(c(me.guardian))}</b></div><div><small>${t('mobile')}</small><b>${n(me.phone)}</b></div></div></div>
        <div class="panel"><h3>${t('changePass')}</h3><form id="passForm" class="toolbar"><input class="input" type="password" name="p" minlength="4" required placeholder="${t('newPass')}"><button class="btn btn-green btn-sm">${t('save')}</button></form></div>`;
      App.onReady(() => document.getElementById('passForm').onsubmit = e => { e.preventDefault(); me.pass = e.target.p.value; DB.save(); e.target.reset(); App.toast(t('saved')); });
    } else if (tab === 'attendance') {
      title = t('attendance');
      body = `<div class="kpis">${kpi('check', 'g', n(st.P), t('present'))}${kpi('x', 'r', n(st.A), t('absent'))}${kpi('calendar', 'y', n(st.L), t('leave'))}${kpi('chart', 'b', n(st.rate) + '%', t('rate'))}</div><div class="panel" style="max-width:640px"><h3>${bi('গত ৪ সপ্তাহ', 'Last 4 weeks')}</h3>${calendar()}</div>`;
    } else if (tab === 'results') {
      title = t('results');
      body = res.map(r => `<div class="panel"><h3>${esc(c(r.exam))} ${r.published ? `<button class="btn btn-sm btn-ghost no-print" onclick="window.print()">${ic('printer')} ${t('print')}</button>` : ''}</h3>${r.published ? resultTable(r) : `<p class="empty">${ic('clock')} ${t('notPublished')}</p>`}</div>`).join('');
    } else if (tab === 'hifz') {
      title = t('hifzProgress');
      body = `<div class="panel"><h3>${n(hz.paras)} / ${n(30)} ${t('parasDone')}</h3><div class="progress" style="margin-bottom:16px"><span style="width:${pct(hz.paras, 30)}%"></span></div>${paraGrid()}<p style="margin-top:14px">${t('currentSabak')}: <b>${esc(n(c(hz.sabak)))}</b></p></div><div class="panel"><h3>${t('hifzLog')}</h3>${hifzLog()}</div>`;
    } else if (tab === 'fees') {
      title = t('payments');
      body = `<div class="kpis">${kpi('check', 'g', '৳ ' + n(pays.filter(p => p.status === 'paid').reduce((a, p) => a + p.amount, 0)), t('paid'))}${kpi('wallet', 'r', '৳ ' + n(due), t('due'))}</div><div class="panel"><h3>${t('payments')} ${due ? `<a class="btn btn-sm" style="background:#e2136e;color:#fff" href="#/donate">${t('payNow')}</a>` : ''}</h3>${feeTable()}</div>`;
    } else {
      title = t('notices'); body = `<div class="panel">${nList(notices)}</div>`;
    }
    return shell('student', me, tabs, tab, title, body);
  };

  /* ================= TEACHER PANEL ================= */
  App.pages.teacher = parts => {
    const s = guard('teacher'); if (!s) return '';
    const info = teacherInfo(s.id), me = { id: s.id, name: info.name };
    const tab = parts[0] || 'dash';
    const studs = D().users.student;
    const tabs = [['dash', 'chart', t('dashboard')], ['students', 'users', t('myStudents')], ['attendance', 'calendar', t('takeAttendance')], ['marks', 'file', t('enterMarks')], ['hifz', 'quran', t('hifzLog')], ['notices', 'bell', t('classNotices')]];
    const deptSel = (name, all) => `<select class="input" name="${name}">${all ? `<option value="all">${t('allClasses')}</option>` : ''}${D().departments.map(d => `<option value="${d.id}">${esc(c(d.name))}</option>`).join('')}</select>`;
    const today = DB.today();
    let body = '', title = t('dashboard');

    if (tab === 'dash') {
      title = `${t('welcome')}, ${esc(c(info.name))}`;
      const marked = studs.filter(x => (D().attendance[x.id] || {})[today]).length;
      body = `<div class="kpis">${kpi('users', 'g', n(studs.length), t('myStudents'))}${kpi('calendar', 'y', n(marked) + '/' + n(studs.length), bi('আজ হাজিরা নেওয়া হয়েছে', 'Marked today'))}${kpi('quran', 'b', n(studs.reduce((a, x) => a + ((D().hifz[x.id] || {}).paras || 0), 0)), bi('মোট পারা সম্পন্ন', 'Total paras done'))}${kpi('bell', 'r', n(D().classNotices.filter(x => x.by === s.id).length), t('classNotices'))}</div>
      <div class="grid g3">${[['attendance', 'calendar', t('takeAttendance')], ['marks', 'file', t('enterMarks')], ['hifz', 'quran', t('hifzLog')]].map(([k, i, l]) => `<a href="#/teacher/${k}" class="card feature" style="border:1px solid var(--line)"><div class="ico">${ic(i)}</div><h3>${l}</h3></a>`).join('')}</div>
      <div class="panel" style="margin-top:22px"><h3>${t('hifzProgress')}</h3><div class="table-wrap"><table><thead><tr><th>${t('name')}</th><th>${t('cls')}</th><th>${t('parasDone')}</th><th style="width:40%">%</th></tr></thead><tbody>${studs.filter(x => ['hifz', 'tasmi'].includes(x.dept)).map(x => { const p = (D().hifz[x.id] || {}).paras || 0; return `<tr><td>${esc(c(x.name))}</td><td>${esc(c(x.cls))}</td><td>${n(p)}/${n(30)}</td><td><div class="progress"><span style="width:${pct(p, 30)}%"></span></div></td></tr>`; }).join('')}</tbody></table></div></div>`;
    } else if (tab === 'students') {
      title = t('myStudents');
      body = `<div class="panel"><div class="table-wrap"><table><thead><tr><th>${t('userId')}</th><th>${t('name')}</th><th>${t('cls')}</th><th>${t('roll')}</th><th>${t('rate')}</th><th>${t('guardian')}</th><th>${t('mobile')}</th></tr></thead><tbody>${studs.map(x => `<tr><td>${esc(x.id)}</td><td><b>${esc(c(x.name))}</b></td><td>${esc(c(x.cls))}</td><td>${n(x.roll)}</td><td>${n(attStats(D().attendance[x.id]).rate)}%</td><td>${esc(c(x.guardian))}</td><td><a href="tel:${x.phone}" style="color:var(--green)">${n(x.phone)}</a></td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (tab === 'attendance') {
      title = t('takeAttendance');
      App.onReady(() => {
        const f = document.getElementById('attForm');
        f.date.onchange = () => { studs.forEach(x => { const v = (D().attendance[x.id] || {})[f.date.value] || 'P'; const r = f.querySelector(`input[name="a_${x.id}"][value="${v}"]`); if (r) r.checked = true; }); };
        f.onsubmit = e => { e.preventDefault(); studs.forEach(x => { const v = f.querySelector(`input[name="a_${x.id}"]:checked`).value; (D().attendance[x.id] = D().attendance[x.id] || {})[f.date.value] = v; }); DB.save(); App.toast(t('saved')); };
        f.date.onchange();
      });
      body = `<form class="panel" id="attForm"><h3><span class="toolbar"><input type="date" class="input" name="date" value="${today}" style="min-width:0"></span><button class="btn btn-green btn-sm">${ic('check')} ${t('save')}</button></h3>
        <div class="table-wrap"><table><thead><tr><th>${t('roll')}</th><th>${t('name')}</th><th>${t('cls')}</th><th>${t('status')}</th></tr></thead><tbody>${studs.map(x => `<tr><td>${n(x.roll)}</td><td><b>${esc(c(x.name))}</b></td><td>${esc(c(x.cls))}</td><td><div class="att-row">${[['P', t('present')], ['A', t('absent')], ['L', t('leave')]].map(([v, l]) => `<label><input type="radio" name="a_${x.id}" value="${v}" ${v === 'P' ? 'checked' : ''}>${l}</label>`).join('')}</div></td></tr>`).join('')}</tbody></table></div></form>`;
    } else if (tab === 'marks') {
      title = t('enterMarks');
      const exams = (D().results[studs[0].id] || []).map((r, i) => [i, c(r.exam)]);
      const sub = (D().results[studs[0].id] || [{ subjects: [] }])[0].subjects;
      App.onReady(() => {
        const f = document.getElementById('marksForm');
        const fill = () => studs.forEach(x => { const r = (D().results[x.id] || [])[f.exam.value]; const inp = f.querySelector(`[name="m_${x.id}"]`); if (r && inp) inp.value = r.subjects[f.subject.value].marks; });
        f.exam.onchange = fill; f.subject.onchange = fill; fill();
        f.onsubmit = e => { e.preventDefault(); studs.forEach(x => { const r = (D().results[x.id] || [])[f.exam.value]; if (r) r.subjects[f.subject.value].marks = Math.max(0, Math.min(100, +f.querySelector(`[name="m_${x.id}"]`).value || 0)); if (r && f.publish.checked) r.published = true; }); DB.save(); App.toast(t('saved')); };
      });
      body = `<form class="panel" id="marksForm"><h3><span class="toolbar"><select class="input" name="exam">${exams.map(([i, l]) => `<option value="${i}">${esc(l)}</option>`).join('')}</select><select class="input" name="subject">${sub.map((s, i) => `<option value="${i}">${esc(c(s.name))}</option>`).join('')}</select></span>
        <span class="toolbar"><label class="small"><input type="checkbox" name="publish"> ${bi('ফলাফল প্রকাশ করুন', 'Publish result')}</label><button class="btn btn-green btn-sm">${ic('check')} ${t('save')}</button></span></h3>
        <div class="table-wrap"><table><thead><tr><th>${t('roll')}</th><th>${t('name')}</th><th>${t('cls')}</th><th>${t('marks')} (${n(100)})</th></tr></thead><tbody>${studs.map(x => `<tr><td>${n(x.roll)}</td><td><b>${esc(c(x.name))}</b></td><td>${esc(c(x.cls))}</td><td><input class="input marks-input" type="number" min="0" max="100" name="m_${x.id}"></td></tr>`).join('')}</tbody></table></div></form>`;
    } else if (tab === 'hifz') {
      title = t('hifzLog');
      const hs = studs.filter(x => ['hifz', 'tasmi', 'musabaqah'].includes(x.dept));
      App.onReady(() => {
        const f = document.getElementById('hifzForm');
        const show = () => { const h = D().hifz[f.sid.value]; f.paras.value = h.paras; document.getElementById('hifzHist').innerHTML = h.log.slice(0, 5).map(l => `<tr><td>${I18N.date(l.date)}</td><td>${esc(l.sabak)}</td><td>${esc(l.sabaki)}</td><td>${esc(l.amukhta)}</td><td>${l.grade}</td><td>${esc(c(l.note))}</td></tr>`).join('') || `<tr><td colspan="6" class="empty">${t('noData')}</td></tr>`; };
        f.sid.onchange = show; show();
        f.onsubmit = e => { e.preventDefault(); const h = D().hifz[f.sid.value]; h.paras = Math.min(30, +f.paras.value); h.sabak = { bn: 'পারা ' + I18N.num(Math.min(30, h.paras + 1)), en: 'Para ' + Math.min(30, h.paras + 1) }; h.log.unshift({ date: DB.today(), sabak: f.sabak.value, sabaki: f.sabaki.value, amukhta: f.amukhta.value, grade: f.grade.value, note: { bn: f.note.value, en: f.note.value } }); DB.save(); App.toast(t('saved')); show(); f.note.value = ''; };
      });
      body = `<form class="panel" id="hifzForm"><h3>${t('hifzLog')} · ${I18N.date(today)}</h3>
        <div class="form-grid"><div class="field"><label>${t('selectStudent')}</label><select name="sid">${hs.map(x => `<option value="${x.id}">${esc(c(x.name))} (${esc(c(x.cls))})</option>`).join('')}</select></div>
        <div class="field"><label>${t('parasDone')}</label><input type="number" name="paras" min="0" max="30"></div>
        <div class="field"><label>${t('sabak')}</label><input name="sabak" value="${bi('১ পৃষ্ঠা', '1 page')}"></div><div class="field"><label>${t('sabaki')}</label><input name="sabaki" value="${bi('১ পারা', '1 para')}"></div>
        <div class="field"><label>${t('amukhta')}</label><input name="amukhta" value="${bi('৫ পারা', '5 paras')}"></div><div class="field"><label>${t('grade')}</label><select name="grade"><option>A</option><option>B</option><option>C</option></select></div>
        <div class="field full"><label>${t('note')}</label><input name="note"></div><div class="full"><button class="btn btn-green">${ic('check')} ${t('save')}</button></div></div></form>
        <div class="panel"><h3>${bi('সাম্প্রতিক রেকর্ড', 'Recent records')}</h3><div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${t('sabak')}</th><th>${t('sabaki')}</th><th>${t('amukhta')}</th><th>${t('grade')}</th><th>${t('note')}</th></tr></thead><tbody id="hifzHist"></tbody></table></div></div>`;
    } else {
      title = t('classNotices');
      App.onReady(() => {
        document.getElementById('cnForm').onsubmit = e => { e.preventDefault(); D().classNotices.unshift({ id: DB.uid('c'), by: s.id, cls: e.target.cls.value, date: DB.today(), text: { bn: e.target.text.value, en: e.target.text.value } }); DB.save(); App.toast(t('saved')); App.rerender(); };
        document.querySelectorAll('[data-delcn]').forEach(b => b.onclick = () => { D().classNotices = D().classNotices.filter(x => x.id !== b.dataset.delcn); DB.save(); App.rerender(); });
      });
      body = `<form class="panel" id="cnForm"><h3>${t('postNotice')}</h3><div class="stack">${deptSel('cls', true)}<textarea class="input" name="text" required rows="3"></textarea><div><button class="btn btn-green">${ic('bell')} ${t('postNotice')}</button></div></div></form>
        <div class="panel">${D().classNotices.map(x => `<div class="notice-item" style="cursor:default"><div class="notice-date"><b>${n(new Date(x.date).getDate())}</b><small>${new Date(x.date).toLocaleDateString(L() === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short' })}</small></div><div style="flex:1"><h4>${esc(c(x.text))}</h4><p>${x.cls === 'all' ? t('allClasses') : esc(App.deptName(x.cls))} · ${esc(c(teacherInfo(x.by).name))}</p></div>${x.by === s.id ? `<button class="btn btn-sm btn-danger" data-delcn="${x.id}">${ic('trash')}</button>` : ''}</div>`).join('')}</div>`;
    }
    return shell('teacher', me, tabs, tab, title, body);
  };

  /* ================= ADMIN PANEL ================= */
  App.pages.admin = parts => {
    const s = guard('admin'); if (!s) return '';
    const me = D().users.admin.find(x => x.id === s.id);
    const tab = parts[0] || 'dash';
    const d = D(), S = d.settings;
    const tabs = [['dash', 'chart', t('overview')], ['leads', 'phone', t('leads')], ['chats', 'quote', bi('চ্যাট ইনবক্স', 'Chat Inbox')], ['applications', 'file', t('applications')], ['notices', 'bell', t('notices')], ['slider', 'image', t('heroSlider')], ['gallery', 'image', t('gallery')], ['teachers', 'users', t('teachers')], ['accounts', 'lock', t('accounts')], ['settings', 'settings', t('siteSettings')]];
    const twin = (name, val, area) => `<div class="field"><label>${t('bnText')}</label>${area ? `<textarea name="${name}_bn">${esc(val.bn)}</textarea>` : `<input name="${name}_bn" value="${esc(val.bn)}">`}</div><div class="field"><label>${t('enText')}</label>${area ? `<textarea name="${name}_en">${esc(val.en)}</textarea>` : `<input name="${name}_en" value="${esc(val.en)}">`}</div>`;
    const getTwin = (f, name) => ({ bn: f[name + '_bn'].value, en: f[name + '_en'].value });
    const purposeTag = p => ({ admission: `<span class="tag green">${t('pAdmission')}</span>`, info: `<span class="tag blue">${t('pInfo')}</span>`, donation: `<span class="tag gold">${t('pDonation')}</span>` }[p] || p);
    const statusTag = st => ({ new: `<span class="tag red">${t('newS')}</span>`, called: `<span class="tag green">${t('called')}</span>`, pending: `<span class="tag gold">${t('pending')}</span>`, approved: `<span class="tag green">${t('approved')}</span>`, rejected: `<span class="tag red">${t('rejected')}</span>` }[st] || st);
    let body = '', title = t('overview');

    const exportCsv = (rows, file) => {
      const csv = '﻿' + rows.map(r => r.map(v => `"${String(v ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' })); a.download = file; a.click();
    };

    if (tab === 'dash') {
      const nl = d.leads.filter(x => x.status === 'new').length, pa = d.applications.filter(x => x.status === 'pending').length;
      body = `<div class="kpis">${kpi('phone', 'r', n(nl), t('newLeads'))}${kpi('file', 'y', n(pa), t('pendingApps'))}${kpi('users', 'g', n(d.users.student.length), t('totalStudents'))}${kpi('book', 'b', n(d.teachers.length), t('totalTeachers'))}</div>
        <div class="grid g2" style="align-items:start">
          <div class="panel"><h3>${t('leads')} <a href="#/admin/leads" class="btn btn-sm btn-ghost">${t('viewAll')}</a></h3><div class="table-wrap"><table><tbody>${d.leads.slice(0, 5).map(l => `<tr><td><b>${esc(l.name)}</b><br><small class="muted">${I18N.date(l.date)}</small></td><td><a href="tel:${l.phone}" style="color:var(--green)">${n(l.phone)}</a></td><td>${statusTag(l.status)}</td></tr>`).join('')}</tbody></table></div></div>
          <div class="panel"><h3>${t('applications')} <a href="#/admin/applications" class="btn btn-sm btn-ghost">${t('viewAll')}</a></h3><div class="table-wrap"><table><tbody>${d.applications.slice(0, 5).map(a => `<tr><td><b>${esc(a.student)}</b><br><small class="muted">${esc(App.deptName(a.dept))}</small></td><td>${n(a.phone)}</td><td>${statusTag(a.status)}</td></tr>`).join('')}</tbody></table></div></div>
        </div>
        <div class="panel"><h3>${bi('দ্রুত কাজ', 'Quick actions')}</h3><div class="toolbar">${[['notices', 'bell', t('postNotice')], ['slider', 'image', t('heroSlider')], ['settings', 'settings', t('logo')], ['accounts', 'plus', t('createAccount')]].map(([k, i, l]) => `<a href="#/admin/${k}" class="btn btn-ghost">${ic(i)} ${l}</a>`).join('')}<a href="#/" target="_blank" class="btn btn-green">${ic('globe')} ${bi('ওয়েবসাইট দেখুন', 'View website')}</a></div></div>`;
    } else if (tab === 'leads') {
      title = t('leads');
      App.onReady(() => {
        const q = document.getElementById('lq'), fp = document.getElementById('lp');
        const draw = () => { const v = q.value.toLowerCase(); document.getElementById('lbody').innerHTML = d.leads.filter(l => (fp.value === 'all' || l.purpose === fp.value) && (l.name + l.phone).toLowerCase().includes(v)).map(l => `<tr><td>${I18N.date(l.date)}</td><td><b>${esc(l.name)}</b></td><td><a href="tel:${l.phone}" style="color:var(--green);font-weight:600">${n(l.phone)}</a></td><td>${purposeTag(l.purpose)}</td><td style="white-space:normal;max-width:220px">${esc(l.note)}</td><td>${statusTag(l.status)}</td><td><div class="toolbar"><a class="btn btn-sm btn-ghost" href="https://wa.me/88${l.phone}" target="_blank" rel="noopener">${ic('whatsapp')}</a>${l.status === 'new' ? `<button class="btn btn-sm btn-ghost" data-called="${l.id}">${ic('check')} ${t('markCalled')}</button>` : ''}<button class="btn btn-sm btn-danger" data-dell="${l.id}">${ic('trash')}</button></div></td></tr>`).join('') || `<tr><td colspan="7" class="empty">${t('noData')}</td></tr>`;
          document.querySelectorAll('[data-called]').forEach(b => b.onclick = () => { d.leads.find(x => x.id === b.dataset.called).status = 'called'; DB.save(); draw(); });
          document.querySelectorAll('[data-dell]').forEach(b => b.onclick = () => { d.leads = d.leads.filter(x => x.id !== b.dataset.dell); DB.save(); draw(); }); };
        q.oninput = draw; fp.onchange = draw; draw();
        document.getElementById('lcsv').onclick = () => exportCsv([[t('date'), t('name'), t('mobile'), t('purpose'), t('note'), t('status')], ...d.leads.map(l => [l.date, l.name, l.phone, l.purpose, l.note, l.status])], 'registrations.csv');
      });
      body = `<div class="panel"><h3><span class="toolbar"><input class="input" id="lq" placeholder="${t('search')}..."><select class="input" id="lp" style="min-width:0"><option value="all">${t('all')}</option><option value="admission">${t('pAdmission')}</option><option value="info">${t('pInfo')}</option><option value="donation">${t('pDonation')}</option></select></span><button class="btn btn-green btn-sm" id="lcsv">${ic('download')} ${t('exportCsv')}</button></h3>
        <div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${t('name')}</th><th>${t('mobile')}</th><th>${t('purpose')}</th><th>${t('note')}</th><th>${t('status')}</th><th></th></tr></thead><tbody id="lbody"></tbody></table></div></div>`;
    } else if (tab === 'chats') {
      title = bi('চ্যাট ইনবক্স', 'Chat Inbox');
      const chats = Object.values(d.chats || {}).sort((a, b) => b.updated.localeCompare(a.updated));
      App.onReady(() => {
        document.querySelectorAll('[data-chat]').forEach(r => r.onclick = () => {
          const ch = d.chats[r.dataset.chat];
          App.modal(`<div class="modal-head"><small>${esc(ch.id)} · ${new Date(ch.updated).toLocaleString(L() === 'bn' ? 'bn-BD' : 'en-GB')}</small><h3>${bi('কথোপকথন', 'Conversation')}</h3></div><div class="cb-msgs" style="max-height:60vh">${ch.msgs.map(m => `<div class="cb-msg ${m.from}">${m.from === 'bot' ? m.text : esc(m.text)}</div>`).join('')}</div>`);
        });
        document.querySelectorAll('[data-delchat]').forEach(b => b.onclick = e => { e.stopPropagation(); delete d.chats[b.dataset.delchat]; DB.save(); App.rerender(); });
      });
      body = `<div class="panel"><h3>${n(chats.length)} ${bi('টি কথোপকথন', 'conversations')}</h3><p class="small muted" style="margin:-6px 0 14px">${bi('ওয়েবসাইটের চ্যাটবটে ভিজিটররা যা জিজ্ঞেস করেছেন। কেউ নম্বর দিলে সেটা "রেজিস্ট্রেশন তালিকা"তেও চলে যায়।', 'What visitors asked the website chatbot. Numbers typed in chat also go to Registrations.')}</p>
        <div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${bi('শেষ প্রশ্ন', 'Last question')}</th><th>${bi('বার্তা', 'Messages')}</th><th></th></tr></thead><tbody>${chats.map(ch => { const last = [...ch.msgs].reverse().find(m => m.from === 'user'); return `<tr data-chat="${ch.id}" style="cursor:pointer"><td>${new Date(ch.updated).toLocaleString(L() === 'bn' ? 'bn-BD' : 'en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</td><td style="white-space:normal"><b>${esc(last ? last.text : '-')}</b></td><td>${n(ch.msgs.length)}</td><td><div class="toolbar"><button class="btn btn-sm btn-ghost">${t('readMore')}</button><button class="btn btn-sm btn-danger" data-delchat="${ch.id}">${ic('trash')}</button></div></td></tr>`; }).join('') || `<tr><td colspan="4" class="empty">${t('noData')}</td></tr>`}</tbody></table></div></div>`;
    } else if (tab === 'applications') {
      title = t('applications');
      App.onReady(() => {
        document.querySelectorAll('[data-app]').forEach(b => b.onclick = () => { d.applications.find(x => x.id === b.dataset.app).status = b.dataset.st; DB.save(); App.rerender(); });
        document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => { const a = d.applications.find(x => x.id === b.dataset.view); App.modal(`<div class="modal-head"><small>${esc(a.id)} · ${I18N.date(a.date)}</small><h3>${esc(a.student)}</h3></div><div class="modal-body"><div class="kv" style="margin:0">${[[t('dob'), I18N.date(a.dob)], [t('gender'), t(a.gender)], [t('dept'), App.deptName(a.dept)], [t('residence'), { res: t('residential'), non: t('nonResidential'), day: t('dayCare') }[a.residence]], [t('prevEdu'), a.prev || '—'], [t('guardian'), a.guardian], [t('mobile'), n(a.phone)], [t('address'), a.address || '—']].map(([k, v]) => `<div><small>${k}</small><b>${esc(v)}</b></div>`).join('')}</div></div>`); });
        document.getElementById('acsv').onclick = () => exportCsv([['ID', t('date'), t('name'), t('dob'), t('dept'), t('residence'), t('guardian'), t('mobile'), t('address'), t('status')], ...d.applications.map(a => [a.id, a.date, a.student, a.dob, a.dept, a.residence, a.guardian, a.phone, a.address, a.status])], 'applications.csv');
      });
      body = `<div class="panel"><h3>${n(d.applications.length)} ${t('applications')} <button class="btn btn-green btn-sm" id="acsv">${ic('download')} ${t('exportCsv')}</button></h3><div class="table-wrap"><table><thead><tr><th>ID</th><th>${t('date')}</th><th>${t('name')}</th><th>${t('dept')}</th><th>${t('guardian')}</th><th>${t('mobile')}</th><th>${t('status')}</th><th></th></tr></thead><tbody>${d.applications.map(a => `<tr><td>${esc(a.id)}</td><td>${I18N.date(a.date)}</td><td><b>${esc(a.student)}</b></td><td>${esc(App.deptName(a.dept))}</td><td>${esc(a.guardian)}</td><td><a href="tel:${a.phone}" style="color:var(--green)">${n(a.phone)}</a></td><td>${statusTag(a.status)}</td><td><div class="toolbar"><button class="btn btn-sm btn-ghost" data-view="${a.id}">${t('readMore')}</button>${a.status === 'pending' ? `<button class="btn btn-sm btn-green" data-app="${a.id}" data-st="approved">${t('approve')}</button><button class="btn btn-sm btn-danger" data-app="${a.id}" data-st="rejected">${t('reject')}</button>` : ''}</div></td></tr>`).join('') || `<tr><td colspan="8" class="empty">${t('noData')}</td></tr>`}</tbody></table></div></div>`;
    } else if (tab === 'notices') {
      title = t('notices');
      App.onReady(() => {
        const f = document.getElementById('nForm');
        f.onsubmit = e => { e.preventDefault(); const item = { id: f.nid.value || DB.uid('n'), date: f.date.value, pinned: f.pinned.checked, title: getTwin(f, 'title'), body: getTwin(f, 'body') }; const i = d.notices.findIndex(x => x.id === item.id); i >= 0 ? d.notices[i] = item : d.notices.unshift(item); DB.save(); App.toast(t('saved')); App.rerender(); };
        document.querySelectorAll('[data-edn]').forEach(b => b.onclick = () => { const x = d.notices.find(z => z.id === b.dataset.edn); f.nid.value = x.id; f.date.value = x.date; f.pinned.checked = x.pinned; ['title', 'body'].forEach(k => { f[k + '_bn'].value = x[k].bn; f[k + '_en'].value = x[k].en; }); f.scrollIntoView({ behavior: 'smooth' }); });
        document.querySelectorAll('[data-deln]').forEach(b => b.onclick = () => { d.notices = d.notices.filter(z => z.id !== b.dataset.deln); DB.save(); App.rerender(); });
      });
      body = `<form class="panel" id="nForm"><h3>${t('postNotice')}</h3><input type="hidden" name="nid"><div class="form-grid">${twin('title', { bn: '', en: '' })}${twin('body', { bn: '', en: '' }, true)}<div class="field"><label>${t('date')}</label><input type="date" name="date" value="${DB.today()}"></div><div class="field"><label>&nbsp;</label><label><input type="checkbox" name="pinned"> ${t('pinned')}</label></div><div class="full"><button class="btn btn-green">${ic('check')} ${t('save')}</button></div></div></form>
        <div class="panel"><div class="table-wrap"><table><thead><tr><th>${t('date')}</th><th>${t('title')}</th><th></th></tr></thead><tbody>${[...d.notices].sort((a, b) => b.date.localeCompare(a.date)).map(x => `<tr><td>${I18N.date(x.date)}</td><td style="white-space:normal"><b>${esc(c(x.title))}</b> ${x.pinned ? `<span class="pin">${t('pinned')}</span>` : ''}</td><td><div class="toolbar"><button class="btn btn-sm btn-ghost" data-edn="${x.id}">${ic('edit')}</button><button class="btn btn-sm btn-danger" data-deln="${x.id}">${ic('trash')}</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (tab === 'slider') {
      title = t('heroSlider');
      App.onReady(() => {
        document.querySelectorAll('[data-simg]').forEach(b => b.onclick = () => App.pickImage(1600, url => { d.slides[b.dataset.simg].img = url; if (DB.save()) App.rerender(); }));
        document.querySelectorAll('[data-sdel]').forEach(b => b.onclick = () => { d.slides.splice(+b.dataset.sdel, 1); DB.save(); App.rerender(); });
        document.getElementById('sAdd').onclick = () => { d.slides.push({ img: '', art: d.slides.length, title: { bn: 'নতুন স্লাইড', en: 'New slide' }, sub: { bn: '', en: '' } }); DB.save(); App.rerender(); };
        document.querySelectorAll('.slide-edit').forEach(f => f.onsubmit = e => { e.preventDefault(); const sl = d.slides[f.dataset.i]; sl.title = getTwin(f, 'title'); sl.sub = getTwin(f, 'sub'); DB.save(); App.toast(t('saved')); });
      });
      body = d.slides.map((sl, i) => `<form class="panel slide-edit" data-i="${i}"><div><img src="${App.heroImg(sl, i)}" alt=""><div class="toolbar" style="margin-top:8px"><button type="button" class="btn btn-sm btn-ghost" data-simg="${i}">${ic('image')} ${t('replaceImg')}</button><button type="button" class="btn btn-sm btn-danger" data-sdel="${i}">${ic('trash')}</button></div></div>
        <div class="form-grid" style="gap:10px">${twin('title', sl.title)}${twin('sub', sl.sub, true)}<div class="full"><button class="btn btn-green btn-sm">${ic('check')} ${t('save')}</button></div></div></form>`).join('') + `<button class="btn btn-ghost" id="sAdd">${ic('plus')} ${t('add')}</button>`;
    } else if (tab === 'gallery') {
      title = t('gallery');
      App.onReady(() => {
        document.getElementById('gAdd').onclick = () => App.pickImage(1000, url => { d.gallery.unshift({ img: url, art: 'mosque', cap: { bn: '', en: '' } }); if (DB.save()) App.rerender(); });
        document.querySelectorAll('[data-gdel]').forEach(b => b.onclick = () => { d.gallery.splice(+b.dataset.gdel, 1); DB.save(); App.rerender(); });
        document.querySelectorAll('[data-gcap]').forEach(inp => inp.onchange = () => { const g = d.gallery[inp.dataset.gcap]; g.cap = { bn: inp.value, en: inp.value }; DB.save(); App.toast(t('saved')); });
      });
      body = `<div class="panel"><h3>${n(d.gallery.length)} ${t('photos')} <button class="btn btn-green btn-sm" id="gAdd">${ic('plus')} ${t('upload')}</button></h3><div class="grid g4">${d.gallery.map((g, i) => `<div><img src="${App.img(g, i + 2, g.art)}" style="border-radius:10px;aspect-ratio:4/3;object-fit:cover;width:100%"><div class="toolbar" style="margin-top:6px;flex-wrap:nowrap"><input class="input" style="min-width:0;flex:1;padding:6px 10px" data-gcap="${i}" value="${esc(c(g.cap))}" placeholder="${t('caption')}"><button class="btn btn-sm btn-danger" data-gdel="${i}">${ic('trash')}</button></div></div>`).join('')}</div></div>`;
    } else if (tab === 'teachers') {
      title = t('teachers');
      App.onReady(() => {
        const f = document.getElementById('tForm');
        f.onsubmit = e => { e.preventDefault(); const id = f.tid.value || ('T-' + String(d.teachers.length + 1).padStart(2, '0')); const item = { ...(d.teachers.find(x => x.id === id) || { img: '' }), id, name: getTwin(f, 'name'), role: getTwin(f, 'role'), qual: getTwin(f, 'qual') }; const i = d.teachers.findIndex(x => x.id === id); i >= 0 ? d.teachers[i] = item : d.teachers.push(item); DB.save(); App.toast(t('saved')); App.rerender(); };
        document.querySelectorAll('[data-edt]').forEach(b => b.onclick = () => { const x = d.teachers.find(z => z.id === b.dataset.edt); f.tid.value = x.id; ['name', 'role', 'qual'].forEach(k => { f[k + '_bn'].value = x[k].bn; f[k + '_en'].value = x[k].en; }); f.scrollIntoView({ behavior: 'smooth' }); });
        document.querySelectorAll('[data-timg]').forEach(b => b.onclick = () => App.pickImage(500, url => { d.teachers.find(z => z.id === b.dataset.timg).img = url; if (DB.save()) App.rerender(); }));
        document.querySelectorAll('[data-delt]').forEach(b => b.onclick = () => { d.teachers = d.teachers.filter(z => z.id !== b.dataset.delt); DB.save(); App.rerender(); });
      });
      body = `<form class="panel" id="tForm"><h3>${t('add')} / ${t('edit')}</h3><input type="hidden" name="tid"><div class="form-grid">${twin('name', { bn: '', en: '' })}${twin('role', { bn: '', en: '' })}${twin('qual', { bn: '', en: '' })}<div class="full"><button class="btn btn-green">${ic('check')} ${t('save')}</button></div></div></form>
        <div class="panel"><div class="table-wrap"><table><thead><tr><th></th><th>ID</th><th>${t('name')}</th><th>${t('role')}</th><th></th></tr></thead><tbody>${d.teachers.map((x, i) => `<tr><td><img src="${App.img(x, i, 'teacher')}" style="width:44px;height:44px;border-radius:50%;object-fit:cover"></td><td>${x.id}</td><td><b>${esc(c(x.name))}</b></td><td>${esc(c(x.role))}</td><td><div class="toolbar"><button class="btn btn-sm btn-ghost" data-timg="${x.id}">${ic('image')}</button><button class="btn btn-sm btn-ghost" data-edt="${x.id}">${ic('edit')}</button><button class="btn btn-sm btn-danger" data-delt="${x.id}">${ic('trash')}</button></div></td></tr>`).join('')}</tbody></table></div></div>`;
    } else if (tab === 'accounts') {
      title = t('accounts');
      App.onReady(() => {
        document.getElementById('stForm').onsubmit = e => {
          e.preventDefault(); const f = e.target; const id = 'S-' + new Date().getFullYear() + '-' + String(d.users.student.length + 1).padStart(3, '0');
          const nm = f.name.value; d.users.student.push({ id, pass: f.pass.value, name: { bn: nm, en: nm }, dept: f.dept.value, cls: { bn: App.deptName(f.dept.value), en: f.dept.value }, roll: d.users.student.filter(x => x.dept === f.dept.value).length + 1, residence: { bn: f.res.selectedOptions[0].text, en: f.res.value }, guardian: { bn: f.guardian.value, en: f.guardian.value }, phone: f.phone.value, dob: f.dob.value, joined: DB.today() });
          d.attendance[id] = {}; d.results[id] = JSON.parse(JSON.stringify(d.results[d.users.student[0].id])).map(r => ({ ...r, published: false, subjects: r.subjects.map(s => ({ ...s, marks: 0 })) })); d.payments[id] = []; d.hifz[id] = { paras: 0, sabak: { bn: '-', en: '-' }, log: [] };
          DB.save(); App.toast(`${t('saved')}: ${id}`); App.rerender();
        };
        document.getElementById('tcForm').onsubmit = e => { e.preventDefault(); const f = e.target; const ex = d.users.teacher.find(x => x.id === f.tid.value); ex ? ex.pass = f.pass.value : d.users.teacher.push({ id: f.tid.value, pass: f.pass.value }); DB.save(); App.toast(t('saved')); App.rerender(); };
      });
      body = `<div class="grid g2" style="align-items:start"><form class="panel" id="stForm"><h3>${ic('user')} ${t('createAccount')}: ${t('student')}</h3><div class="stack">
          <div class="field"><label>${t('name')}</label><input name="name" required></div>
          <div class="form-grid"><div class="field"><label>${t('dept')}</label><select name="dept">${d.departments.map(x => `<option value="${x.id}">${esc(c(x.name))}</option>`).join('')}</select></div><div class="field"><label>${t('residence')}</label><select name="res"><option value="Residential">${t('residential')}</option><option value="Non-residential">${t('nonResidential')}</option><option value="Day-care">${t('dayCare')}</option></select></div>
          <div class="field"><label>${t('dob')}</label><input type="date" name="dob"></div><div class="field"><label>${t('guardian')}</label><input name="guardian"></div>
          <div class="field"><label>${t('mobile')}</label><input name="phone"></div><div class="field"><label>${t('password')}</label><input name="pass" value="1234" required></div></div>
          <button class="btn btn-green">${ic('plus')} ${t('createAccount')}</button></div></form>
        <form class="panel" id="tcForm"><h3>${ic('book')} ${t('createAccount')}: ${t('teacher')}</h3><div class="stack"><div class="field"><label>${t('teacher')}</label><select name="tid">${d.teachers.map(x => `<option value="${x.id}">${x.id} · ${esc(c(x.name))}</option>`).join('')}</select></div><div class="field"><label>${t('password')}</label><input name="pass" value="1234" required></div><button class="btn btn-green">${ic('check')} ${t('save')}</button></div>
          <p class="small muted" style="margin-top:12px">${bi('শিক্ষকের তথ্য "শিক্ষকমণ্ডলী" ট্যাব থেকে যোগ করুন, তারপর এখানে লগইন দিন।', 'Add the teacher in the Teachers tab first, then give a login here.')}</p></form></div>
        <div class="panel"><h3>${t('student')} (${n(d.users.student.length)})</h3><div class="table-wrap"><table><thead><tr><th>${t('userId')}</th><th>${t('name')}</th><th>${t('cls')}</th><th>${t('mobile')}</th><th>${t('password')}</th></tr></thead><tbody>${d.users.student.map(x => `<tr><td>${x.id}</td><td>${esc(c(x.name))}</td><td>${esc(c(x.cls))}</td><td>${n(x.phone)}</td><td><code>${esc(x.pass)}</code></td></tr>`).join('')}</tbody></table></div></div>
        <div class="panel"><h3>${t('teacher')} (${n(d.users.teacher.length)})</h3><div class="table-wrap"><table><thead><tr><th>${t('userId')}</th><th>${t('name')}</th><th>${t('password')}</th></tr></thead><tbody>${d.users.teacher.map(x => `<tr><td>${x.id}</td><td>${esc(c(teacherInfo(x.id).name))}</td><td><code>${esc(x.pass)}</code></td></tr>`).join('')}</tbody></table></div></div>`;
    } else {
      title = t('siteSettings');
      App.onReady(() => {
        document.getElementById('logoBtn').onclick = () => App.pickImage(400, url => { S.logo = url; if (DB.save()) App.rerender(); });
        document.getElementById('logoReset').onclick = () => { S.logo = ''; DB.save(); App.rerender(); };
        document.getElementById('bannerBtn').onclick = () => App.pickImage(1400, url => { S.banner = url; if (DB.save()) App.rerender(); });
        document.getElementById('setForm').onsubmit = e => { e.preventDefault(); const f = e.target; S.name = getTwin(f, 'name'); S.tagline = getTwin(f, 'tagline'); S.address = getTwin(f, 'address'); S.admissionYear = getTwin(f, 'year'); S.phones = f.phones.value.split(',').map(x => x.trim()).filter(Boolean); S.email = f.email.value; S.whatsapp = f.whatsapp.value; S.facebook = f.facebook.value; S.bkash = f.bkash.value; S.nagad = f.nagad.value; S.admissionOpen = f.open.checked; DB.save(); App.toast(t('saved')); };
        document.getElementById('resetDemo').onclick = () => { DB.reset(); App.setSession(null); location.hash = '#/'; };
      });
      body = `<div class="panel"><h3>${t('logo')} & ${bi('ব্যানার', 'Banner')}</h3><div class="grid g2"><div class="img-pick"><img class="round" src="${App.logo()}"><button class="btn btn-sm btn-ghost" id="logoBtn">${ic('image')} ${t('upload')}</button><button class="btn btn-sm btn-danger" id="logoReset">${ic('trash')}</button></div><div class="img-pick"><img src="${S.banner}"><button class="btn btn-sm btn-ghost" id="bannerBtn">${ic('image')} ${t('replaceImg')}</button></div></div></div>
        <form class="panel" id="setForm"><h3>${t('siteSettings')}</h3><div class="form-grid">${twin('name', S.name)}${twin('tagline', S.tagline)}${twin('address', S.address)}${twin('year', S.admissionYear)}
          <div class="field"><label>${t('phone')} (comma)</label><input name="phones" value="${S.phones.join(', ')}"></div><div class="field"><label>${t('email')}</label><input name="email" value="${esc(S.email)}"></div>
          <div class="field"><label>WhatsApp (880...)</label><input name="whatsapp" value="${esc(S.whatsapp)}"></div><div class="field"><label>Facebook</label><input name="facebook" value="${esc(S.facebook)}"></div>
          <div class="field"><label>bKash</label><input name="bkash" value="${esc(S.bkash)}"></div><div class="field"><label>Nagad</label><input name="nagad" value="${esc(S.nagad)}"></div>
          <div class="field full"><label><input type="checkbox" name="open" ${S.admissionOpen ? 'checked' : ''}> ${t('admissionOpenQ')}</label></div>
          <div class="full"><button class="btn btn-green">${ic('check')} ${t('save')}</button></div></div></form>
        <div class="panel"><h3>${t('resetDemo')}</h3><p class="small muted" style="margin-bottom:10px">${bi('সব ডেমো ডেটা শুরুর অবস্থায় ফিরে যাবে।', 'All demo data goes back to the starting state.')}</p><button class="btn btn-danger" id="resetDemo">${ic('trash')} ${t('resetDemo')}</button></div>`;
    }
    return shell('admin', me, tabs, tab, title, body);
  };
})();
