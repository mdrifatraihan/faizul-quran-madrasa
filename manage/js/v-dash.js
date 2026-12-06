/* Login + role-based dashboards */
(function () {
  const DEMO = [['director', 'shield'], ['accountant', 'wallet'], ['hifz', 'quran'], ['general', 'book'], ['office', 'clipboard']];

  M.views.login = {
    render() {
      return `<div class="login">
        <div class="login-art">
          <div class="login-brand"><img src="../assets/img/logo.svg" alt=""><div><b>${T('ফাইযুল কুরআন হিফয মাদরাসা', 'Faizul Quran Hifz Madrasa')}</b><span>${T('কাশিয়াডাঙ্গা, রাজশাহী', 'Kashiadanga, Rajshahi')}</span></div></div>
          <div class="login-hero">
            <div class="bismillah">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ</div>
            <h1>${T('মাদরাসার সব কাজ <em>এক জায়গায়</em>', 'Every madrasa task <em>in one place</em>')}</h1>
            <p>${T('ছাত্র ভর্তি থেকে টিসি, দৈনিক সবক, হাজিরা, পরীক্ষা, আয়-ব্যয় ও বাজেট, সবকিছু সহজ ও স্বচ্ছভাবে পরিচালনা করুন।', 'From admission to TC, daily sabak, attendance, exams, income, expenses and budget: run everything simply and transparently.')}</p>
            <div class="login-feats">
              <div>${ic('quran')}${T('হিফয সবক-সাবকি-আমুখতা', 'Hifz sabak, sabqi, amukhta')}</div>
              <div>${ic('wallet')}${T('আয়-ব্যয় ও রশিদ', 'Income, expenses, receipts')}</div>
              <div>${ic('pie')}${T('খাতওয়ারি রিপোর্ট ও চার্ট', 'Head-wise reports & charts')}</div>
              <div>${ic('gradcap')}${T('পরীক্ষা, প্রবেশপত্র, ফলাফল', 'Exams, admit cards, results')}</div>
              <div>${ic('msg')}${T('অভিভাবকদের SMS', 'Guardian SMS')}</div>
              <div>${ic('key')}${T('রোল ভিত্তিক নিরাপদ অ্যাক্সেস', 'Secure role-based access')}</div>
            </div>
          </div>
          <div class="login-foot">© ${N(new Date().getFullYear())} ${T('ফাইযুল কুরআন হিফয মাদরাসা', 'Faizul Quran Hifz Madrasa')}</div>
        </div>
        <div class="login-form" style="position:relative">
          <div class="login-lang lang"><button data-lang="bn" class="${M.lang === 'bn' ? 'on' : ''}">বাংলা</button><button data-lang="en" class="${M.lang === 'en' ? 'on' : ''}">English</button></div>
          <div class="login-box">
            <h2>${T('আসসালামু আলাইকুম', 'Assalamu Alaikum')}</h2>
            <p class="sub">${T('ম্যানেজমেন্ট সিস্টেমে প্রবেশ করতে লগইন করুন', 'Sign in to the management system')}</p>
            <form id="loginForm" autocomplete="off">
              <div class="field"><label>${T('ইউজার আইডি', 'User ID')}</label><input class="inp" id="lu" placeholder="director" required></div>
              <div class="field"><label>${T('পাসওয়ার্ড', 'Password')}</label><div class="pw-wrap"><input class="inp" id="lp" type="password" placeholder="••••" required><button type="button" id="pwEye">${ic('eye')}</button></div></div>
              <div id="lerr" class="alert a-red hide">${ic('alert')}<div><b>${T('আইডি বা পাসওয়ার্ড সঠিক নয়', 'Wrong ID or password')}</b></div></div>
              <button class="btn block" style="padding:12px">${ic('lock')} ${T('লগইন', 'Sign in')}</button>
            </form>
            <div class="demo-title">${T('ডেমো অ্যাকাউন্ট (পাসওয়ার্ড: ১২৩৪)', 'Demo accounts (password: 1234)')}</div>
            <div class="demo-roles">${DEMO.map(([r, i]) => `<button class="demo-role" data-demo="${r}"><span class="av" style="background:${M.ROLES[r].color}">${ic(i)}</span><span><b>${roleName(r)}</b><small>${r} / 1234</small></span></button>`).join('')}</div>
            <p class="login-note">${T('ছাত্রদের লগইন মূল ওয়েবসাইটে আলাদা', 'Student login is separate, on the main website')} · <a href="../" style="color:var(--green);font-weight:600">${T('ওয়েবসাইটে যান', 'Go to website')}</a></p>
          </div>
        </div>
      </div>`;
    },
    bind() {
      $('#loginForm').onsubmit = (e) => { e.preventDefault(); if (M.login($('#lu').value, $('#lp').value)) { location.hash = '#/dashboard'; M.route(); M.toast(T('স্বাগতম, ', 'Welcome, ') + nm(M.user)); } else $('#lerr').classList.remove('hide'); };
      $('#pwEye').onclick = () => { const p = $('#lp'); p.type = p.type === 'password' ? 'text' : 'password'; };
      $$('[data-demo]').forEach((b) => (b.onclick = () => { $$('.demo-role').forEach((x) => x.classList.remove('on')); b.classList.add('on'); $('#lu').value = b.dataset.demo; $('#lp').value = '1234'; }));
    },
  };

  /* ---------- shared dashboard pieces ---------- */
  const welcome = () => {
    const h = new Date().getHours();
    const g = h < 12 ? T('শুভ সকাল', 'Good morning') : h < 17 ? T('শুভ অপরাহ্ন', 'Good afternoon') : T('শুভ সন্ধ্যা', 'Good evening');
    return `<div class="welcome"><div style="position:relative;z-index:1"><p>${T('আসসালামু আলাইকুম', 'Assalamu alaikum')} · ${g}</p><h2>${esc(nm(M.user))}</h2><p>${roleName(M.user.role)}</p></div><div class="date-chip"><b>${fmtDate(M.today(), true)}</b>${T('শিক্ষাবর্ষ', 'Academic year')} ${N(M.today().slice(0, 4))}</div></div>`;
  };
  M.attStats = (date, list) => { const a = M.db.attendance[date] || {}; let P = 0, A = 0, L = 0, n = 0; for (const s of list) { const v = a[s.id]; if (!v) continue; n++; if (v === 'P') P++; else if (v === 'A') A++; else L++; } return { P, A, L, n, total: list.length, rate: n ? ((P + L) / n) * 100 : 0 }; };
  const last12 = () => { const cm = M.curMonth(); const out = []; let d = new Date(cm + '-01T00:00:00'); for (let i = 0; i < 12; i++) { out.unshift(M.iso(d).slice(0, 7)); d.setMonth(d.getMonth() - 1); } return out.filter((k) => k.startsWith(cm.slice(0, 4))); };
  M.incExpChart = (h = 250) => { const ms = last12(); return M.chart.bars({ labels: ms.map((k) => monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3)), series: [{ name: T('আয়', 'Income'), color: 'var(--s1)', values: ms.map((k) => M.sum(M.incIn(k))) }, { name: T('ব্যয়', 'Expense'), color: 'var(--s3)', values: ms.map((k) => M.sum(M.expIn(k))) }], h }); };
  M.headDonut = (k) => { const ex = M.expIn(k); const items = Object.keys(M.EXP).map((h) => ({ label: expName(h), value: M.sum(ex.filter((x) => x.head === h)), color: M.HEAD_COLORS[h] })).filter((x) => x.value); const tot = M.sum(ex); return M.chart.donut({ items, center: tkShort(tot), sub: T('মোট ব্যয়', 'Total spent') }); };
  const deptAtt = () => {
    const today = M.today(); const rows = ['hifz', 'nazera', 'prehifz', 'general'].filter((d) => M.scope().includes(d)).map((d) => { const st = M.attStats(today, M.students().filter((s) => s.dept === d)); return { d, st }; });
    return rows.map(({ d, st }) => `<div class="prog-row"><div><b>${deptName(d)}</b><small>${st.n ? `${T('উপস্থিত', 'Present')} ${N(st.P + st.L)} / ${N(st.n)}` : T('এখনো নেওয়া হয়নি', 'Not taken yet')}</small></div>${M.bar(st.rate, st.rate < 85 ? 'amber' : '')}<b class="num">${st.n ? pct(st.rate) : '—'}</b></div>`).join('');
  };
  const recentTx = (n = 7) => {
    const tx = [...M.db.income.map((x) => ({ ...x, kind: 'in' })), ...M.db.expense.map((x) => ({ ...x, kind: 'out' }))].sort((a, b) => b.date.localeCompare(a.date) || (b.id > a.id ? 1 : -1)).slice(0, n);
    return `<div class="list">${tx.map((x) => `<div class="li"><div class="li-ic" style="background:${x.kind === 'in' ? 'var(--green-3)' : 'var(--red-soft)'};color:${x.kind === 'in' ? 'var(--green)' : 'var(--red)'}">${ic(x.kind === 'in' ? 'trendUp' : 'trendDown')}</div><div class="grow" style="min-width:0"><b style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(x.kind === 'in' ? (M.lang === 'bn' ? x.from : x.fromEn) : T(x.note, x.noteEn))}</b><small>${x.kind === 'in' ? incName(x.src) : expName(x.head)} · ${fmtDate(x.date)}</small></div><b class="num" style="color:${x.kind === 'in' ? 'var(--green)' : 'var(--red)'}">${x.kind === 'in' ? '+' : '−'}${tk(x.amount)}</b></div>`).join('')}</div>`;
  };
  const activityList = (n = 6, filter) => `<div class="list">${M.db.activity.filter(filter || (() => true)).slice(0, n).map((a) => { const u = M.db.users.find((x) => x.u === a.user); return `<div class="li"><div class="li-ic" style="background:var(--green-4);color:var(--green)">${ic(a.icon)}</div><div class="grow"><b>${esc(T(a.bn, a.en))}</b><small>${u ? esc(nm(u)) + ' · ' : ''}${ago(a.ts)}</small></div></div>`; }).join('')}</div>`;
  const quick = (items) => `<div class="grid g2" style="gap:10px">${items.filter((x) => M.can(x[0])).map(([k, i, bn, en]) => `<a href="#/${k}" class="btn soft" style="justify-content:flex-start;padding:12px">${ic(i)} ${T(bn, en)}</a>`).join('')}</div>`;
  const examCard = () => {
    const ex = M.db.exams.find((e) => e.status === 'upcoming'); if (!ex) return '';
    const elig = M.students(); const got = elig.filter((s) => M.db.admit[ex.id] && M.db.admit[ex.id][s.id]).length; const days = Math.round((new Date(ex.start) - new Date(M.today())) / 864e5);
    return M.card(T(ex.name, ex.nameEn), `<div class="gap" style="gap:16px">${M.ring((got / elig.length) * 100, 'var(--gold)')}<div class="grow"><b style="font-size:1.05rem">${N(days)} ${T('দিন বাকি', 'days to go')}</b><div class="muted small">${fmtDate(ex.start)} – ${fmtDate(ex.end)}</div><div class="small mt" style="margin-top:6px">${T('প্রবেশপত্র নিয়েছে', 'Admit cards collected')}: <b>${N(got)}/${N(elig.length)}</b></div></div></div>`, { icon: 'gradcap', actions: M.can('exams') ? `<a class="btn ghost sm" href="#/exams">${T('রুটিন', 'Routine')}</a>` : '' });
  };

  M.views.dashboard = {
    render() {
      const r = M.user.role;
      if (r === 'hifz' || r === 'general') return teacherDash();
      if (r === 'accountant') return accDash();
      if (r === 'office') return officeDash();
      return directorDash();
    },
  };

  function directorDash() {
    const cm = M.curMonth(); const today = M.today(); const act = M.students();
    const st = M.attStats(today, act); const inc = M.sum(M.incIn(cm)); const exp = M.sum(M.expIn(cm));
    const pm = M.addDays(cm + '-01', -1).slice(0, 7); const pinc = M.sum(M.incIn(pm)), pexp = M.sum(M.expIn(pm));
    const dues = M.dues(); const dueAmt = M.sum(dues); const newAdm = act.filter((s) => s.admitted.startsWith(cm)).length;
    const trend = (a, b) => { if (!b) return ''; const p = ((a - b) / b) * 100; return `<span class="${p >= 0 ? 'up' : 'down'}">${p >= 0 ? '▲' : '▼'} ${pct(Math.abs(p))}</span> ${T('গত মাসের তুলনায়', 'vs last month')}`; };
    const hifzDone = M.db.students.filter((s) => s.dept === 'hifz' && s.status === 'active').sort((a, b) => b.para - a.para).slice(0, 5);
    return `${welcome()}
      <div class="grid g4 mb">
        ${M.kpi('users', T('মোট ছাত্র-ছাত্রী', 'Total students'), num(act.length), `${N(act.filter((s) => s.dept !== 'general').length)} ${T('কুরআন বিভাগ', 'Quran dept')} · ${N(act.filter((s) => s.dept === 'general').length)} ${T('জেনারেল', 'General')}${newAdm ? ` · <span class="up">+${N(newAdm)} ${T('নতুন', 'new')}</span>` : ''}`, 'green')}
        ${M.kpi('clipboard', T('আজকের উপস্থিতি', "Today's attendance"), pct(st.rate), `${N(st.P + st.L)} ${T('উপস্থিত', 'present')} · ${N(st.A)} ${T('অনুপস্থিত', 'absent')}`, 'blue')}
        ${M.kpi('trendUp', T('এ মাসের আয়', 'Income this month'), tk(inc), trend(inc, pinc), 'gold')}
        ${M.kpi('trendDown', T('এ মাসের ব্যয়', 'Expense this month'), tk(exp), trend(exp, pexp), 'red')}
      </div>
      <div class="grid g-2-1 mb">
        ${M.card(T('আয় বনাম ব্যয়', 'Income vs expense'), M.incExpChart(), { icon: 'chart', sub: N(cm.slice(0, 4)), actions: `<a class="btn ghost sm" href="#/reports">${T('বিস্তারিত', 'Details')}</a>` })}
        <div class="grid" style="align-content:start">
          ${M.card(T('আর্থিক অবস্থা', 'Financial position'), `<div class="list">
            <div class="li" style="padding:8px 0"><div class="grow"><small>${T('ক্যাশ ও ব্যাংক ব্যালেন্স', 'Cash & bank balance')}</small><b style="font-size:1.3rem" class="num">${tk(M.balance())}</b></div>${ic('wallet')}</div>
            <div class="li" style="padding:8px 0"><div class="grow"><small>${T('মোট বকেয়া বেতন', 'Total tuition dues')}</small><b class="num" style="color:var(--red);font-size:1.1rem">${tk(dueAmt)}</b></div><span class="badge b-red">${N(dues.length)} ${T('জন', 'students')}</span></div>
            <div class="li" style="padding:8px 0"><div class="grow"><small>${T('এ মাসে উদ্বৃত্ত / ঘাটতি', 'Surplus / deficit this month')}</small><b class="num" style="color:${inc - exp >= 0 ? 'var(--green)' : 'var(--red)'};font-size:1.1rem">${inc - exp >= 0 ? '+' : ''}${tk(inc - exp)}</b></div></div></div>`, { icon: 'wallet' })}
          ${examCard()}
        </div>
      </div>
      <div class="grid g3 mb">
        ${M.card(T('সতর্কবার্তা', 'Alerts'), M.alerts().map(M.alertHtml).join('') || `<div class="empty">${T('সব ঠিক আছে', 'All clear')}</div>`, { icon: 'bell' })}
        ${M.card(T('বিভাগভিত্তিক আজকের হাজিরা', "Today's attendance by department"), deptAtt(), { icon: 'clipboard', actions: `<a class="btn ghost sm" href="#/attendance">${T('হাজিরা', 'Attendance')}</a>` })}
        ${M.card(T('এ মাসের খাতওয়ারি ব্যয়', 'Spending by head this month'), M.headDonut(cm), { icon: 'pie' })}
      </div>
      <div class="grid g3">
        ${M.card(T('সাম্প্রতিক লেনদেন', 'Recent transactions'), recentTx(), { icon: 'receipt', flush: true, actions: `<a class="btn ghost sm" href="#/income">${T('সব', 'All')}</a>` })}
        ${M.card(T('হিফযে এগিয়ে থাকা ছাত্র', 'Leading Hifz students'), `<div class="list">${hifzDone.map((s) => `<a class="li" href="#/hifz/${s.id}" style="padding:9px 0">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${clsName(s)} · ${N(s.para)} ${T('পারা সম্পন্ন', 'paras done')}</small></div><div class="mini-paras">${Array.from({ length: 30 }, (_, i) => `<i class="${i < s.para ? 'd' : i === s.para ? 'c' : ''}"></i>`).join('')}</div></a>`).join('')}</div>`, { icon: 'trophy' })}
        ${M.card(T('সাম্প্রতিক কার্যক্রম', 'Recent activity'), activityList(), { icon: 'activity', flush: true, actions: `<a class="btn ghost sm" href="#/activity">${T('সব', 'All')}</a>` })}
      </div>`;
  }

  function accDash() {
    const cm = M.curMonth(); const today = M.today(); const inc = M.sum(M.incIn(cm)); const exp = M.sum(M.expIn(cm));
    const todayIn = M.sum(M.db.income.filter((x) => x.date === today)); const dues = M.dues();
    const b = M.db.budget.expense; const bt = Object.values(b).reduce((a, c) => a + c, 0);
    return `${welcome()}
      <div class="grid g4 mb">
        ${M.kpi('wallet', T('ক্যাশ ও ব্যাংক ব্যালেন্স', 'Cash & bank balance'), tk(M.balance()), T('আজ পর্যন্ত', 'as of today'), 'green')}
        ${M.kpi('trendUp', T('আজকের আদায়', "Today's collection"), tk(todayIn), `${N(M.db.income.filter((x) => x.date === today).length)} ${T('টি রশিদ', 'receipts')}`, 'gold')}
        ${M.kpi('trendDown', T('এ মাসের ব্যয়', 'Expense this month'), tk(exp), `${T('বাজেটের', 'of budget')} ${pct((exp / bt) * 100)}`, 'red')}
        ${M.kpi('alert', T('মোট বকেয়া', 'Total dues'), tk(M.sum(dues)), `${N(dues.length)} ${T('জন ছাত্র', 'students')}`, 'blue')}
      </div>
      <div class="grid g-2-1 mb">
        ${M.card(T('আয় বনাম ব্যয়', 'Income vs expense'), M.incExpChart(), { icon: 'chart' })}
        ${M.card(T('দ্রুত কাজ', 'Quick actions'), quick([['income', 'plus', 'বেতন / আয় গ্রহণ', 'Receive payment'], ['expense', 'trendDown', 'ব্যয় যোগ করুন', 'Add expense'], ['budget', 'file', 'মাসিক শিট', 'Monthly sheet'], ['dues', 'alert', 'বকেয়া তালিকা', 'Dues list'], ['salary', 'wallet', 'বেতন শিট', 'Salary sheet'], ['reports', 'pie', 'খাতওয়ারি রিপোর্ট', 'Head-wise report']]) + `<div class="mt">${M.alerts().filter((a) => ['budget', 'store', 'salary'].includes(a.go)).map(M.alertHtml).join('')}</div>`, { icon: 'grid' })}
      </div>
      <div class="grid g2">
        ${M.card(T('এ মাসের খাতওয়ারি ব্যয়', 'Spending by head this month'), M.headDonut(cm), { icon: 'pie' })}
        ${M.card(T('সাম্প্রতিক লেনদেন', 'Recent transactions'), recentTx(8), { icon: 'receipt', flush: true })}
      </div>`;
  }

  function teacherDash() {
    const r = M.user.role; const me = M.user.staff; const list = M.students(); const today = M.today(); const st = M.attStats(today, list);
    const mine = list.filter((s) => s.teacher === me);
    const syl = M.db.syllabus.filter((x) => x.teacher === me); const sp = syl.length ? (syl.reduce((a, x) => a + x.done / x.total, 0) / syl.length) * 100 : 0;
    const res = list.map((s) => ({ s, r: M.result('EX2', s.id) })).filter((x) => x.r);
    const weak = res.filter((x) => x.r.avg < 55).sort((a, b) => a.r.avg - b.r.avg).slice(0, 6);
    let extra = '';
    if (r === 'hifz') {
      const hs = list.filter((s) => s.dept === 'hifz'); const logged = new Set(M.db.hifzLog.filter((x) => x.date === today).map((x) => x.sid));
      const att = M.db.attendance[today] || {}; const present = hs.filter((s) => att[s.id] !== 'A');
      extra = M.kpi('quran', T('আজকের সবক রেকর্ড', "Today's sabak entries"), `${N(present.filter((s) => logged.has(s.id)).length)}/${N(present.length)}`, `<a href="#/hifz" class="up">${T('রেকর্ড দিন →', 'Record now →')}</a>`, 'gold');
    } else extra = M.kpi('gradcap', T('বার্ষিক পরীক্ষা', 'Annual exam'), fmtDate(M.db.exams[2].start), T('প্রশ্নপত্র জমার শেষ তারিখ: ৩ দিন আগে', 'Question papers due 3 days before'), 'gold');
    return `${welcome()}
      <div class="grid g4 mb">
        ${M.kpi('users', T('বিভাগের ছাত্র', 'Students in department'), num(list.length), `${T('আমার দায়িত্বে', 'Assigned to me')}: ${N(mine.length)}`, 'green')}
        ${M.kpi('clipboard', T('আজকের উপস্থিতি', "Today's attendance"), st.n ? pct(st.rate) : '—', st.n ? `${N(st.A)} ${T('জন অনুপস্থিত', 'absent')}` : T('এখনো নেওয়া হয়নি', 'Not taken yet'), 'blue')}
        ${M.kpi('book', T('সিলেবাস সম্পন্ন', 'Syllabus covered'), pct(sp), `${N(syl.length)} ${T('টি বিষয়/শ্রেণি', 'subject-classes')}`, 'violet')}
        ${extra}
      </div>
      <div class="grid g-2-1 mb">
        ${M.card(T('আমার সিলেবাস অগ্রগতি', 'My syllabus progress'), syl.map((x) => `<div class="prog-row"><div><b>${x.sub === 'hifz' ? T('হিফয হালাকা', 'Hifz halaqa') + ' (' + T('পারা', 'paras') + ')' : subName(x.sub)}</b><small>${x.cls.startsWith('hifz') ? T('হালাকা-', 'Halaqa ') + N(x.cls.slice(4)) : M.CLASSES.find((c) => c[0] === x.cls) ? T(M.CLASSES.find((c) => c[0] === x.cls)[1], M.CLASSES.find((c) => c[0] === x.cls)[2]) : deptName(x.cls)}</small></div>${M.bar((x.done / x.total) * 100, x.done / x.total < 0.7 ? 'amber' : '')}<b class="num small">${N(x.done)}/${N(x.total)}</b></div>`).join(''), { icon: 'book', actions: `<a class="btn ghost sm" href="#/academic">${T('আপডেট করুন', 'Update')}</a>` })}
        ${M.card(T('বিভাগভিত্তিক হাজিরা', 'Attendance by section'), deptAtt() + `<a class="btn soft block mt" href="#/attendance">${ic('clipboard')} ${T('আজকের হাজিরা নিন', "Take today's attendance")}</a>`, { icon: 'clipboard' })}
      </div>
      <div class="grid g2">
        ${M.card(T('বিশেষ মনোযোগ প্রয়োজন', 'Need extra attention'), `<div class="list">${weak.map(({ s, r }) => `<a class="li" href="#/students/${s.id}" style="padding:9px 0">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${groupName(s)} · ${T('দুর্বল', 'weak')}: ${r.subs.filter((k) => r.mk[k] < 50).map(subName).join(', ') || subName(r.subs.sort((a, b) => r.mk[a] - r.mk[b])[0])}</small></div><span class="grade ${M.grade(r.avg)[2]}">${N(Math.round(r.avg))}%</span></a>`).join('')}</div>`, { icon: 'alert', sub: T('অর্ধবার্ষিক পরীক্ষার ভিত্তিতে', 'based on half-yearly exam') })}
        ${M.card(T('সাম্প্রতিক কার্যক্রম', 'Recent activity'), activityList(6, (a) => a.user === M.user.u || a.user === 'director'), { icon: 'activity', flush: true })}
      </div>`;
  }

  function officeDash() {
    const cm = M.curMonth(); const act = M.students(); const today = M.today(); const st = M.attStats(today, act);
    const pend = M.db.apps.filter((a) => a.status === 'pending'); const ex = M.db.exams.find((e) => e.status === 'upcoming');
    const admitN = ex ? Object.keys(M.db.admit[ex.id] || {}).length : 0;
    return `${welcome()}
      <div class="grid g4 mb">
        ${M.kpi('userPlus', T('এ মাসে নতুন ভর্তি', 'New admissions this month'), num(act.filter((s) => s.admitted.startsWith(cm)).length), `${N(pend.length)} ${T('টি অনলাইন আবেদন অপেক্ষমাণ', 'online applications pending')}`, 'green')}
        ${M.kpi('idcard', T('প্রবেশপত্র বিতরণ', 'Admit cards issued'), `${N(admitN)}/${N(act.length)}`, ex ? T(ex.name, ex.nameEn) : '', 'gold')}
        ${M.kpi('clipboard', T('আজকের উপস্থিতি', "Today's attendance"), pct(st.rate), `${N(st.A)} ${T('জন অনুপস্থিত', 'absent')}`, 'blue')}
        ${M.kpi('msg', T('SMS ব্যালেন্স', 'SMS balance'), num(M.db.smsBalance), T('টি SMS বাকি', 'SMS left'), 'violet')}
      </div>
      <div class="grid g-2-1 mb">
        ${M.card(T('অনলাইন ভর্তি আবেদন (ওয়েবসাইট থেকে)', 'Online applications (from website)'), M.table([{ h: T('নাম', 'Name') }, { h: T('বিভাগ', 'Department') }, { h: T('তারিখ', 'Date') }, { h: '' }], pend.map((a) => `<tr><td><div class="who">${avatar(a)}<div><b>${esc(nm(a))}</b><small>${T('পিতা', 'Father')}: ${esc(M.lang === 'bn' ? a.father : a.fatherEn)}</small></div></div></td><td>${deptBadge(a.dept)}</td><td class="nowrap">${fmtDate(a.date)}</td><td class="r"><a class="btn sm" href="#/admission">${T('দেখুন', 'Review')}</a></td></tr>`), { empty: T('কোনো আবেদন নেই', 'No applications') }), { icon: 'userPlus', flush: true })}
        ${examCard()}
      </div>
      <div class="grid g2">
        ${M.card(T('দ্রুত কাজ', 'Quick actions'), quick([['admission', 'userPlus', 'নতুন ভর্তি', 'New admission'], ['exams', 'idcard', 'প্রবেশপত্র', 'Admit cards'], ['admission', 'userX', 'টিসি প্রদান', 'Issue TC'], ['sms', 'send', 'SMS পাঠান', 'Send SMS'], ['attendance', 'clipboard', 'হাজিরা', 'Attendance'], ['students', 'users', 'ছাত্র তালিকা', 'Student list']]), { icon: 'grid' })}
        ${M.card(T('সাম্প্রতিক কার্যক্রম', 'Recent activity'), activityList(6), { icon: 'activity', flush: true })}
      </div>`;
  }
})();
