/* Simple dashboard, notices, online payments (from the website), teachers, settings, attendance report. */
(function () {
  const st = (M.ui = M.ui || {});

  /* ---------- data upgrades for older saved demo data ---------- */
  M.fix = () => {
    const d = M.db;
    if (!d.notices) {
      const t = M.today();
      d.notices = [
        { id: 'NT1', date: M.addDays(t, -1), pinned: true, title: 'বার্ষিক পরীক্ষা ২০২৬ এর রুটিন প্রকাশ', titleEn: 'Annual exam 2026 routine published', body: 'আগামী ১৩ ডিসেম্বর থেকে বার্ষিক পরীক্ষা শুরু। সকল ছাত্রকে বকেয়া পরিশোধ করে প্রবেশপত্র সংগ্রহ করতে বলা হলো।', bodyEn: 'The annual exam starts on 13 December. Students must clear dues and collect admit cards.', by: 'director', web: true },
        { id: 'NT2', date: M.addDays(t, -3), pinned: false, title: 'শিক্ষক মিটিং (বৃহস্পতিবার বাদ আসর)', titleEn: 'Teachers meeting (Thursday after Asr)', body: 'সকল শিক্ষককে অফিস কক্ষে উপস্থিত থাকার অনুরোধ করা হলো।', bodyEn: 'All teachers are requested to attend in the office room.', by: 'office', web: false },
        { id: 'NT3', date: M.addDays(t, -6), pinned: false, title: '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে', titleEn: 'Admission open for 2027', body: 'ওয়েবসাইট থেকে অনলাইনে আবেদন ও ভর্তি ফি পরিশোধ করা যাবে।', bodyEn: 'Apply and pay the admission fee online from the website.', by: 'director', web: true },
      ];
    }
    if (!d.access) {
      d.access = JSON.parse(JSON.stringify(M.ACCESS));
      for (const r of Object.keys(d.access)) { const want = (d.noticeRoles || ['office']).includes(r); const has = d.access[r].includes('notice-new'); if (want && !has) d.access[r].push('notice-new'); if (!want && has) d.access[r].splice(d.access[r].indexOf('notice-new'), 1); }
    }
    if (!d.info) d.info = { name: 'ফাইযুল কুরআন হিফয মাদরাসা', address: '১৩৪/৩ মোল্লাপাড়া (পুরাতন বোর্ড ঘর), কাশিয়াডাঙ্গা, রাজশাহী', phone: '01713796353, 01714187070', email: 'faizulquran2020@gmail.com', bkash: '01714187070', session: '2026' };
    if (!d.online) {
      d.online = [];
      const due = M.dues().slice(0, 2); const mk = (k) => 'TRX' + (Date.now() - k * 3600e3).toString(36).toUpperCase();
      due.forEach((x, i) => d.online.push({ id: 'OP' + (i + 1), type: 'fee', ts: Date.now() - (i + 1) * 3600e3, sid: x.s.id, name: x.s.name, nameEn: x.s.nameEn, cls: groupName(x.s), month: x.months[0], amount: x.s.fee, method: i ? 'Nagad' : 'bKash', trx: mk(i + 1), status: 'pending' }));
      const a = d.apps.find((x) => x.status === 'pending');
      if (a) { a.paid = { amount: 3000, method: 'bKash', trx: mk(5), ts: Date.now() - 5 * 3600e3 }; d.online.push({ id: 'OP3', type: 'admission', ts: a.paid.ts, app: a.id, name: a.name, nameEn: a.nameEn, cls: deptName(a.dept), amount: 3000, method: 'bKash', trx: a.paid.trx, status: 'pending' }); }
    }
  };

  /* ---------- website -> software: pick up payments and applications made on the website ---------- */
  M.syncInbox = () => {
    let box; try { box = JSON.parse(localStorage.getItem('fqm_inbox') || '[]'); } catch (e) { box = []; }
    if (!box.length) return;
    for (const ev of box) {
      if (d0(ev.id)) continue;
      if (ev.type === 'fee') {
        const s = M.stuById(ev.sid);
        M.db.online.unshift({ id: ev.id, type: 'fee', ts: ev.ts, sid: s ? s.id : ev.sid, name: s ? s.name : ev.name, nameEn: s ? s.nameEn : ev.name, cls: s ? groupName(s) : ev.cls || '', month: ev.month, monthLabel: ev.monthLabel, amount: +ev.amount, method: ev.method, trx: ev.trx, status: 'pending' });
      } else if (ev.type === 'admission') {
        const id = 'APP-' + (101 + M.db.apps.length);
        const dept = { hifz: 'hifz', nazera: 'nazera', prehifz: 'prehifz', tasmi: 'hifz' }[ev.dept] || 'general';
        const app = { id, name: ev.name, nameEn: ev.name, father: ev.guardian, fatherEn: ev.guardian, dept, cls: dept === 'general' ? '1' : dept, phone: ev.phone, date: M.today(), status: 'pending', source: 'website', webId: ev.webId };
        if (ev.trx) app.paid = { amount: +ev.amount, method: ev.method, trx: ev.trx, ts: ev.ts };
        M.db.apps.unshift(app);
        if (app.paid) M.db.online.unshift({ id: ev.id, type: 'admission', ts: ev.ts, app: id, name: ev.name, nameEn: ev.name, cls: deptName(dept), amount: +ev.amount, method: ev.method, trx: ev.trx, status: 'pending' });
      }
    }
    localStorage.setItem('fqm_inbox', '[]'); M.save();
    function d0(id) { return M.db.online.some((x) => x.id === id); }
  };

  /* ================= DASHBOARD ================= */
  const stat = (icon, label, value, href, tone = 'green') => `<a class="card kpi t-${tone}" href="#/${href}"><div class="k-ic">${ic(icon)}</div><div style="min-width:0"><div class="k-l">${label}</div><div class="k-v num">${value}</div></div></a>`;
  const noticeHtml = (n) => `<div class="notice">${M.can('notice-new') ? `<div class="kebab"><button class="kb-btn" data-kb aria-label="${T('অপশন', 'Options')}">${ic('dots')}</button><div class="kb-menu"><button data-nedit="${n.id}">${ic('edit')} ${T('এডিট', 'Edit')}</button><button class="del" data-ndel="${n.id}">${ic('trash')} ${T('মুছুন', 'Delete')}</button></div></div>` : ''}<h4>${n.pinned ? `<span class="badge b-red">${T('জরুরি', 'Important')}</span>` : ''}${esc(T(n.title, n.titleEn || n.title))}</h4><p>${esc(T(n.body, n.bodyEn || n.body))}</p><small>${fmtDate(n.date, true)} · ${roleName(n.by)}${n.web ? ' · ' + T('ওয়েবসাইটেও প্রকাশিত', 'also on website') : ''}</small></div>`;
  M.views.dashboard = {
    render() {
      const r = M.user.role; const cm = M.curMonth(); const today = M.today();
      const studs = M.students(); const as = M.attStats(today, studs);
      const h = new Date().getHours(); const g = h < 12 ? T('শুভ সকাল', 'Good morning') : h < 17 ? T('শুভ অপরাহ্ন', 'Good afternoon') : T('শুভ সন্ধ্যা', 'Good evening');
      const pend = M.db.online.filter((x) => x.status === 'pending');
      const dues = M.dues();
      const S = {
        students: () => stat('users', r === 'hifz' || r === 'general' ? T('আমার বিভাগের ছাত্র', 'My students') : T('মোট ছাত্র', 'Total students'), num(studs.length), 'students', 'blue'),
        att: () => stat('clipboard', T('আজ উপস্থিত', 'Present today'), as.n ? `${N(as.P + as.L)}/${N(as.n)}` : '—', 'attendance', 'green'),
        income: () => stat('trendUp', T('এ মাসের আয়', 'Income this month'), tk(M.sum(M.incIn(cm))), 'income', 'green'),
        expense: () => stat('trendDown', T('এ মাসের ব্যয়', 'Expense this month'), tk(M.sum(M.expIn(cm))), 'expense', 'red'),
        dues: () => stat('alert', T('বকেয়া', 'Dues'), `${tk(M.sum(dues))}`, 'dues', 'red'),
        online: () => stat('globe', T('যাচাই বাকি (অনলাইন)', 'Online, to confirm'), num(pend.length), 'online', 'gold'),
        apps: () => stat('userPlus', T('নতুন আবেদন', 'New applications'), num(M.db.apps.filter((a) => a.status === 'pending').length), 'admission/apps', 'gold'),
        hifz: () => stat('quran', T('আজ সবক রেকর্ড', 'Lessons recorded today'), `${N(M.db.hifzLog.filter((x) => x.date === today).length)}/${N(studs.filter((s) => s.dept === 'hifz').length)}`, 'hifz', 'gold'),
        balance: () => stat('wallet', T('হাতে আছে', 'Balance'), tk(M.balance()), 'report', 'blue'),
      };
      const sets = { director: ['students', 'att', 'income', 'dues'], accountant: ['income', 'expense', 'dues', 'balance'], hifz: ['students', 'att', 'hifz'], general: ['students', 'att'], office: ['students', 'att', 'apps', 'online'] };
      const Q = [['attendance', 'attendance', 'clipboard', 'হাজিরা নিন', 'Take attendance'], ['hifz', 'hifz', 'quran', 'সবক রেকর্ড', 'Record lessons'], ['income', 'income', 'wallet', 'ফি জমা নিন', 'Collect fee'], ['expense', 'expense', 'trendDown', 'ব্যয় লিখুন', 'Add expense'], ['admission', 'admission/new', 'userPlus', 'নতুন ভর্তি', 'New admission'], ['marks', 'exams/marks', 'edit', 'নম্বর দিন', 'Enter marks'], ['notice-new', 'notices/new', 'bell', 'নোটিশ দিন', 'Post notice'], ['report', 'report', 'file', 'মাসিক রিপোর্ট', 'Monthly report']].filter((x) => M.can(x[0])).slice(0, 4);
      const notices = M.db.notices.slice().sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date)).slice(0, 10);
      const showPay = M.can('online') && pend.length;
      return `<div class="welcome" style="margin-bottom:16px"><div style="position:relative;z-index:1"><p>${T('আসসালামু আলাইকুম', 'Assalamu alaikum')} · ${g}</p><h2>${esc(nm(M.user))}</h2><p>${fmtDate(today, true)}</p></div></div>
        <div class="grid g4 mb">${(sets[r] || sets.director).map((k) => S[k]()).join('')}</div>
        <div class="qa mb">${Q.map(([, href, i, bn, en]) => `<a href="#/${href}">${ic(i)}${T(bn, en)}</a>`).join('')}</div>
        <div class="grid ${showPay ? 'g2' : ''}">
          ${showPay ? M.card(T('অনলাইন পেমেন্ট: যাচাই বাকি', 'Online payments to confirm'), `<div class="list">${pend.slice(0, 5).map((x) => `<a class="li" href="#/online"><div class="li-ic" style="background:var(--green-3);color:var(--green)">${ic(x.type === 'fee' ? 'wallet' : 'userPlus')}</div><div class="grow"><b>${esc(T(x.name, x.nameEn))}</b><small>${x.type === 'fee' ? T('মাসিক বেতন', 'Monthly fee') + (x.month ? ' · ' + fmtMonth(x.month) : x.monthLabel ? ' · ' + esc(x.monthLabel) : '') : T('ভর্তি ফি', 'Admission fee')} · ${esc(x.method)}</small></div><b class="num">${tk(x.amount)}</b></a>`).join('')}</div>`, { icon: 'globe', actions: `<a class="btn ghost sm" href="#/online">${T('সব দেখুন', 'View all')}</a>` }) : ''}
          ${M.card(T('সর্বশেষ নোটিশ', 'Latest notices'), `<div class="notice-scroll">${notices.map((n) => noticeHtml(n)).join('')}</div>` || `<div class="empty">${T('কোনো নোটিশ নেই', 'No notices')}</div>`, { icon: 'bell', actions: `<a class="btn ghost sm" href="#/notices">${T('সব নোটিশ', 'All notices')}</a>` })}
        </div>`;
    },
  };

  /* ================= NOTICES ================= */
  M.views.notices = {
    render(args) {
      const ctl = M.can('notice-new');
      if (ctl && (args[0] === 'new' || args[0] === 'edit')) {
        const n = args[0] === 'edit' ? M.db.notices.find((x) => x.id === args[1]) || {} : {};
        return M.card(n.id ? T('নোটিশ এডিট', 'Edit notice') : T('নতুন নোটিশ', 'New notice'), `<form id="nForm" class="form-grid" style="grid-template-columns:1fr">
          <div class="field"><label>${T('শিরোনাম', 'Title')} *</label><input class="inp" name="title" required value="${esc(n.title || '')}" placeholder="${T('যেমন: শুক্রবার মাদরাসা বন্ধ থাকবে', 'e.g. Madrasa closed on Friday')}"></div>
          <div class="field"><label>${T('বিস্তারিত', 'Details')}</label><textarea class="inp" name="body" rows="5">${esc(n.body || '')}</textarea></div>
          <div class="field"><label>${T('তারিখ', 'Date')}</label><input class="inp" type="date" name="date" value="${n.date || M.today()}" style="max-width:220px"></div>
          <label class="gap"><input type="checkbox" name="pinned" ${n.pinned ? 'checked' : ''}> ${T('জরুরি নোটিশ (সবার উপরে থাকবে)', 'Important (stays on top)')}</label>
          <label class="gap"><input type="checkbox" name="web" ${n.id ? (n.web ? 'checked' : '') : 'checked'}> ${T('ওয়েবসাইটের নোটিশ বোর্ডেও দেখান', 'Also show on the website notice board')}</label>
          <div class="gap"><button class="btn">${ic('check')} ${T('প্রকাশ করুন', 'Publish')}</button><a class="btn ghost" href="#/notices">${T('বাতিল', 'Cancel')}</a></div>
          <input type="hidden" name="id" value="${n.id || ''}"></form>`, { icon: 'bell' });
      }
      const list = M.db.notices.slice().sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date));
      return `${ctl ? `<div class="page-head"><div></div><a class="btn" href="#/notices/new">${ic('plus')} ${T('নতুন নোটিশ', 'New notice')}</a></div>` : ''}
        <div class="card"><div class="card-b">${list.map((n) => noticeHtml(n)).join('') || `<div class="empty">${T('কোনো নোটিশ নেই', 'No notices')}</div>`}</div></div>`;
    },
    bind() {
      const f = $('#nForm');
      if (f) f.onsubmit = (e) => {
        e.preventDefault(); const v = Object.fromEntries(new FormData(f));
        const old = M.db.notices.find((x) => x.id === v.id);
        const n = { id: v.id || M.uid('NT'), date: v.date, pinned: !!v.pinned, web: !!v.web, title: v.title, titleEn: v.title, body: v.body, bodyEn: v.body, by: old ? old.by : M.user.role };
        if (old) Object.assign(old, n); else M.db.notices.unshift(n);
        M.save(); toWebsite(n, !n.web);
        M.toast(T('নোটিশ প্রকাশিত হয়েছে', 'Notice published')); M.go('notices');
      };
    },
  };
  document.addEventListener('click', (e) => {
    const ed = e.target.closest('[data-nedit]'); if (ed) return M.go('notices/edit/' + ed.dataset.nedit);
    const dl = e.target.closest('[data-ndel]'); if (!dl) return;
    M.modal(T('নোটিশটি মুছবেন?', 'Delete this notice?'), `<p>${T('মুছে ফেললে আর ফেরত আনা যাবে না।', 'This cannot be undone.')}</p>`, `<button class="btn ghost" data-close>${T('না', 'No')}</button><button class="btn danger" id="ndelYes">${T('হ্যাঁ, মুছুন', 'Yes, delete')}</button>`);
    $('#ndelYes').onclick = () => { const i = M.db.notices.findIndex((x) => x.id === dl.dataset.ndel); const [n] = M.db.notices.splice(i, 1); M.save(); toWebsite(n, true); M.close(); M.refresh(); M.toast(T('মুছে ফেলা হয়েছে', 'Deleted')); };
  });
  /* demo: the website and this software share the browser, so publish straight into the website's notice board */
  function toWebsite(n, remove) {
    try {
      const w = JSON.parse(localStorage.getItem('fqhm_db_v1') || 'null'); if (!w || !w.notices) return;
      w.notices = w.notices.filter((x) => x.id !== 'M-' + n.id);
      if (!remove) w.notices.unshift({ id: 'M-' + n.id, date: n.date, pinned: n.pinned, title: { bn: n.title, en: n.titleEn || n.title }, body: { bn: n.body, en: n.bodyEn || n.body } });
      localStorage.setItem('fqhm_db_v1', JSON.stringify(w));
    } catch (e) {}
  }

  /* ================= ONLINE PAYMENTS ================= */
  M.views.online = {
    render() {
      const f = st.onl || (st.onl = { s: 'pending' });
      const all = M.db.online; const list = all.filter((x) => f.s === 'all' || x.status === f.s).sort((a, b) => b.ts - a.ts);
      const can = M.canConfirm(); const cnt = (s) => all.filter((x) => x.status === s).length;
      const stBadge = (x) => x.status === 'pending' ? `<span class="badge b-amber">${T('যাচাই বাকি', 'To confirm')}</span>` : x.status === 'confirmed' ? `<span class="badge b-green">${ic('check')} ${T('নিশ্চিত', 'Confirmed')}</span>` : `<span class="badge b-red">${T('বাতিল', 'Rejected')}</span>`;
      return `<div class="sumline">${T('অভিভাবক ওয়েবসাইট থেকে টাকা দিলে এখানে চলে আসে। ট্রানজেকশন আইডি bKash/Nagad এ মিলিয়ে', 'Payments made on the website arrive here. Match the transaction ID in bKash/Nagad, then press')} <b>${T('"নিশ্চিত করুন"', '"Confirm"')}</b> ${T('চাপুন। তাহলে টাকা আয়ে যোগ হবে আর বকেয়া থেকে নাম সরে যাবে।', '. The money is added to income and removed from dues.')}${can ? '' : ` <b>${T('(নিশ্চিত করতে পারবেন পরিচালক বা অফিস)', '(Director or office can confirm)')}</b>`}</div>
        <div class="seg mb">${[['pending', T('যাচাই বাকি', 'To confirm') + ` (${N(cnt('pending'))})`], ['confirmed', T('নিশ্চিত', 'Confirmed')], ['all', T('সব', 'All')]].map(([k, l]) => `<button data-os="${k}" class="${f.s === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="card">${M.table([{ h: T('কে দিয়েছে', 'Paid by') }, { h: T('কিসের জন্য', 'For') }, { h: T('টাকা', 'Amount'), a: 'r' }, { h: T('মাধ্যম ও TrxID', 'Method & TrxID') }, { h: T('সময়', 'Time') }, { h: '', a: 'r' }], list.map((x) => `<tr>
          <td><b>${esc(T(x.name, x.nameEn))}</b><div class="small muted">${x.sid ? esc(x.sid) + ' · ' : ''}${esc(x.cls || '')}</div></td>
          <td>${x.type === 'fee' ? T('মাসিক বেতন', 'Monthly fee') + `<div class="small muted">${x.month ? fmtMonth(x.month) : esc(x.monthLabel || '')}</div>` : T('ভর্তি ফি', 'Admission fee') + `<div class="small muted">${T('আবেদন', 'Application')} ${esc(x.app)}</div>`}</td>
          <td class="r num"><b>${tk(x.amount)}</b></td><td><b>${esc(x.method)}</b><div class="small muted num">${esc(x.trx)}</div></td>
          <td class="nowrap small">${fmtDate(M.iso(new Date(x.ts)))}<div class="muted">${fmtTime(x.ts)}</div></td>
          <td class="r nowrap">${x.status === 'pending' && can ? `<button class="btn sm" data-ok="${x.id}">${ic('check')} ${T('নিশ্চিত করুন', 'Confirm')}</button> <button class="btn danger sm" data-no="${x.id}" title="${T('বাতিল', 'Reject')}">${ic('x')}</button>` : stBadge(x)}${x.status === 'confirmed' && x.inc ? ` <button class="btn ghost xs" data-orc="${x.inc}">${ic('printer')}</button>` : ''}</td></tr>`), { empty: T('এখানে কিছু নেই', 'Nothing here') })}</div>`;
    },
    bind() {
      const f = st.onl;
      $$('[data-os]').forEach((b) => (b.onclick = () => { f.s = b.dataset.os; M.refresh(); }));
      $$('[data-orc]').forEach((b) => (b.onclick = () => M.receipt(M.db.income.find((x) => x.id === b.dataset.orc))));
      $$('[data-ok]').forEach((b) => (b.onclick = () => {
        const x = M.db.online.find((y) => y.id === b.dataset.ok); if (!x || x.status !== 'pending') return;
        if (x.type === 'admission') {
          const a = M.db.apps.find((y) => y.id === x.app);
          x.status = 'confirmed'; x.by = M.user.u; M.save();
          M.toast(T('পেমেন্ট নিশ্চিত হয়েছে। এখন আবেদন থেকে ভর্তি সম্পন্ন করুন', 'Confirmed. Now complete the admission from the application'));
          if (a && a.status === 'pending' && M.can('admission')) { st.prefill = a; return M.go('admission/new'); }
          return M.refresh();
        }
        const s = M.stuById(x.sid);
        const inc = { id: M.uid('I'), date: M.iso(new Date(x.ts)), src: 'tuition', amount: x.amount, sid: s ? s.id : undefined, month: x.month, from: x.name, fromEn: x.nameEn, rcpt: M.nextNo('MR'), by: M.user.u, method: x.method + ' (' + T('অনলাইন', 'online') + ')', trx: x.trx, note: x.month ? '' : x.monthLabel || '', noteEn: x.month ? '' : x.monthLabel || '' };
        M.db.income.push(inc); M.db.income.sort((p, q) => p.date.localeCompare(q.date));
        x.status = 'confirmed'; x.by = M.user.u; x.inc = inc.id;
        M.log(`অনলাইন পেমেন্ট নিশ্চিত: ${x.name} ${tk(x.amount)}`, `Online payment confirmed: ${x.nameEn} ${tk(x.amount)}`, 'check'); M.save();
        M.refresh(); M.toast(T('নিশ্চিত হয়েছে, আয়ে যোগ হয়েছে', 'Confirmed and added to income'));
      }));
      $$('[data-no]').forEach((b) => (b.onclick = () => {
        M.modal(T('পেমেন্টটি বাতিল করবেন?', 'Reject this payment?'), `<p>${T('ট্রানজেকশন আইডি না মিললে বাতিল করুন। অভিভাবককে ফোন করে জানিয়ে দিন।', 'Reject only if the transaction ID does not match. Call the guardian to let them know.')}</p>`, `<button class="btn ghost" data-close>${T('না', 'No')}</button><button class="btn danger" id="noYes">${T('হ্যাঁ, বাতিল', 'Yes, reject')}</button>`);
        $('#noYes').onclick = () => { const x = M.db.online.find((y) => y.id === b.dataset.no); x.status = 'rejected'; x.by = M.user.u; M.save(); M.close(); M.refresh(); };
      }));
    },
  };

  /* ================= TEACHERS ================= */
  M.views.teachers = {
    render() {
      const list = M.db.staff;
      const dn = (d) => ({ hifz: T('কুরআন বিভাগ', 'Quran dept'), general: T('জেনারেল বিভাগ', 'General dept'), office: T('অফিস', 'Office'), support: T('সহায়ক কর্মী', 'Support staff') }[d]);
      return `<div class="card" id="tchTbl" data-name="staff" data-title="${T('শিক্ষক ও স্টাফ তালিকা', 'Teachers & staff')}"><div class="card-b" style="padding-bottom:0"><div class="toolbar"><span class="grow small muted">${N(list.length)} ${T('জন', 'people')}</span>${M.exportBtns('tchTbl')}</div></div>
        ${M.table([{ h: T('নাম ও পদবি', 'Name & post') }, { h: T('বিভাগ', 'Section') }, { h: T('মোবাইল', 'Mobile') }, { h: T('যোগদান', 'Joined') }, { h: T('মূল বেতন', 'Salary'), a: 'r' }], list.map((s) => `<tr><td><div class="who">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${esc(T(s.post, s.postEn))}</small></div></div></td><td>${dn(s.dept)}</td><td class="num">${N(s.phone)}</td><td class="nowrap">${fmtDate(s.joined)}</td><td class="r num">${tk(s.salary)}</td></tr>`))}</div>`;
    },
  };

  /* ================= USERS & PASSWORDS ================= */
  M.views.users = {
    render() {
      const roles = ['accountant', 'hifz', 'general', 'office'];
      const nameOf = (k) => { const l = M.LEAVES.find((x) => x.id === k); return l ? T(l.bn, l.en) : k; };
      return `<div class="sumline">${T('প্রতিটা প্যানেল কী কী দেখতে পারবে আর কে নোটিশ দিতে পারবে, তা পরিচালক এখান থেকে ঠিক করবেন। পরিচালক সবসময় সব দেখতে পারেন।', 'The director decides here what each panel can open and who can post notices. The director always sees everything.')}</div>
        <div class="card mb">${M.table([{ h: T('প্যানেল', 'Panel') }, { h: T('লগইন আইডি', 'Login ID') }, { h: T('যা দেখতে পারবে', 'Can open') }, { h: T('নোটিশ দিতে পারবে', 'Can post notices'), a: 'c' }, { h: '', a: 'r' }], M.db.users.map((u) => {
          const acc = u.role === 'director' ? null : M.accessOf(u.role).filter((k) => k !== 'dashboard' && k !== 'notice-new');
          return `<tr><td><b>${esc(nm(u))}</b><div><span class="badge" style="background:${M.ROLES[u.role].color};color:#fff">${roleName(u.role)}</span></div></td><td class="num"><code>${esc(u.u)}</code></td>
          <td class="small" style="max-width:360px">${acc ? `${N(acc.length)} ${T('টি মেনু', 'menus')}: <span class="muted">${acc.map(nameOf).join(', ')}</span>` : `<span class="badge b-green">${T('সব মেনু', 'Everything')}</span>`}</td>
          <td class="c">${u.role === 'director' ? `<span class="badge b-green">${T('সবসময়', 'Always')}</span>` : `<label class="switch"><input type="checkbox" data-nr="${u.role}" ${M.accessOf(u.role).includes('notice-new') ? 'checked' : ''}><span></span></label>`}</td>
          <td class="r nowrap">${roles.includes(u.role) ? `<button class="btn soft sm" data-acc="${u.role}">${ic('key')} ${T('অ্যাক্সেস', 'Access')}</button> ` : ''}<button class="btn ghost sm" data-pw="${u.u}">${ic('lock')} ${T('পাসওয়ার্ড', 'Password')}</button></td></tr>`;
        }))}</div>
        <div class="card"><div class="card-b gap"><button class="btn danger" id="resetDemo">${ic('refresh')} ${T('ডেমো ডেটা রিসেট', 'Reset demo data')}</button><span class="small muted">${T('শুধু ডেমোর জন্য: এই ব্রাউজারের সব পরিবর্তন মুছে প্রথম অবস্থায় ফিরবে', 'Demo only: clears every change in this browser')}</span></div></div>`;
    },
    bind() {
      const setAcc = (role, list) => { M.db.access[role] = ['dashboard', ...list.filter((k) => k !== 'dashboard')]; M.save(); };
      $$('[data-nr]').forEach((c) => (c.onchange = () => { const r = c.dataset.nr; const a = M.accessOf(r).filter((k) => k !== 'notice-new'); if (c.checked) a.push('notice-new', 'notices'); setAcc(r, [...new Set(a)]); M.toast(T('সংরক্ষিত', 'Saved')); M.route(); }));
      $$('[data-acc]').forEach((b) => (b.onclick = () => {
        const role = b.dataset.acc; const cur = M.accessOf(role);
        const groups = M.MENU.filter((g) => g.id !== 'dashboard' && g.id !== 'g-set');
        M.modal(T('অ্যাক্সেস', 'Access') + ': ' + roleName(role), `<p class="small muted mb">${T('টিক দেওয়া মেনুগুলো এই প্যানেলে দেখাবে।', 'Ticked menus will show in this panel.')}</p><div class="acc-grid">${groups.map((g) => `<div class="acc-g"><b>${ic(g.icon)} ${T(g.bn, g.en)}</b>${(g.kids || [g]).map((k) => `<label><input type="checkbox" value="${k.id}" ${cur.includes(k.id) ? 'checked' : ''}> ${T(k.bn, k.en)}</label>`).join('')}</div>`).join('')}</div>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="accSave">${ic('check')} ${T('সংরক্ষণ', 'Save')}</button>`, true);
        $('#accSave').onclick = () => { setAcc(role, $$('#modalBox .acc-grid input:checked').map((i) => i.value)); M.close(); M.toast(T('অ্যাক্সেস সংরক্ষিত হয়েছে', 'Access saved')); M.route(); };
      }));
      $$('[data-pw]').forEach((b) => (b.onclick = () => {
        const u = M.db.users.find((x) => x.u === b.dataset.pw);
        M.modal(T('পাসওয়ার্ড বদলান', 'Change password') + ': ' + esc(nm(u)), `<div class="field"><label>${T('নতুন পাসওয়ার্ড', 'New password')}</label><input class="inp" id="npw" minlength="4"></div>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="pwSave">${T('সংরক্ষণ', 'Save')}</button>`);
        $('#pwSave').onclick = () => { const v = $('#npw').value.trim(); if (v.length < 4) return M.toast(T('কমপক্ষে ৪ অক্ষর', 'At least 4 characters')); u.p = v; M.save(); M.close(); M.toast(T('পাসওয়ার্ড বদলানো হয়েছে', 'Password changed')); };
      }));
      $('#resetDemo').onclick = () => {
        M.modal(T('ডেমো ডেটা রিসেট করবেন?', 'Reset demo data?'), `<p>${T('এই ব্রাউজারে করা সব পরিবর্তন মুছে যাবে।', 'All changes in this browser will be lost.')}</p>`, `<button class="btn ghost" data-close>${T('না', 'No')}</button><button class="btn danger" id="rsYes">${T('হ্যাঁ, রিসেট', 'Yes, reset')}</button>`);
        $('#rsYes').onclick = () => { M.reset(); M.close(); M.go('dashboard'); M.route(); M.toast(T('রিসেট হয়েছে', 'Reset done')); };
      };
    },
  };

  /* ================= MADRASA INFO ================= */
  M.views.info = {
    render() {
      const i = M.db.info; const f = (k, bn, en, full) => `<div class="field ${full ? 'full' : ''}"><label>${T(bn, en)}</label><input class="inp" name="${k}" value="${esc(i[k] || '')}"></div>`;
      return M.card(T('মাদরাসার তথ্য', 'Madrasa info'), `<p class="small muted mb">${T('রশিদ, টিসি, প্রবেশপত্রে এই তথ্য ছাপা হয়', 'Printed on receipts, TCs and admit cards')}</p><form id="infoF" class="form-grid">${f('name', 'মাদরাসার নাম', 'Name', true)}${f('address', 'ঠিকানা', 'Address', true)}${f('phone', 'মোবাইল', 'Phone')}${f('email', 'ইমেইল', 'Email')}${f('bkash', 'bKash/Nagad নম্বর', 'bKash/Nagad number')}${f('session', 'শিক্ষাবর্ষ', 'Session')}<div class="full"><button class="btn">${ic('check')} ${T('সংরক্ষণ', 'Save')}</button></div></form>`, { icon: 'settings' });
    },
    bind() { $('#infoF').onsubmit = (e) => { e.preventDefault(); Object.assign(M.db.info, Object.fromEntries(new FormData(e.target))); M.save(); M.toast(T('সংরক্ষিত হয়েছে', 'Saved')); }; },
  };

  /* ================= ATTENDANCE REPORT ================= */
  M.attReport = () => {
    const f = st.attr || (st.attr = { m: M.curMonth(), g: 'all' });
    const days = Object.keys(M.db.attendance).filter((d) => d.startsWith(f.m)).sort();
    const grp = M.groups().find((g) => g.k === f.g);
    const list = M.students().filter((s) => !grp || grp.f(s));
    const rows = list.map((s) => { let P = 0, A = 0, L = 0; days.forEach((d) => { const v = (M.db.attendance[d] || {})[s.id]; if (v === 'P') P++; else if (v === 'A') A++; else if (v === 'L') L++; }); const n = P + A + L; return { s, P, A, L, r: n ? ((P + L) / n) * 100 : 0 }; }).sort((a, b) => a.r - b.r);
    return `<div class="toolbar mb">${M.monthSelect(f.m, 'arM')}<select class="inp sm" id="arG" style="width:auto"><option value="all">${T('সব শ্রেণি/হালাকা', 'All groups')}</option>${M.groups().map((g) => `<option value="${g.k}" ${g.k === f.g ? 'selected' : ''}>${g.l}</option>`).join('')}</select><span class="grow"></span>${M.exportBtns('arTbl')}</div>
      <div class="card" id="arTbl" data-name="attendance-${f.m}" data-title="${T('হাজিরা রিপোর্ট', 'Attendance report')} · ${fmtMonth(f.m)}">${M.table([{ h: T('ছাত্র', 'Student') }, { h: T('শ্রেণি', 'Class') }, { h: T('উপস্থিত', 'Present'), a: 'c' }, { h: T('দেরি', 'Late'), a: 'c' }, { h: T('অনুপস্থিত', 'Absent'), a: 'c' }, { h: T('হার', 'Rate'), a: 'r' }], rows.map((x) => `<tr><td><a class="who" href="#/students/${x.s.id}">${avatar(x.s)}<div><b>${esc(nm(x.s))}</b><small>${T('রোল', 'Roll')} ${N(x.s.roll)}</small></div></a></td><td>${groupName(x.s)}</td><td class="c num">${N(x.P)}</td><td class="c num">${N(x.L)}</td><td class="c num">${N(x.A)}</td><td class="r"><span class="badge ${x.r < 75 ? 'b-red' : x.r < 90 ? 'b-amber' : 'b-green'}">${pct(x.r)}</span></td></tr>`))}</div>
      <p class="small muted mt">${N(days.length)} ${T('কর্মদিবসের হিসাব', 'school days counted')}</p>`;
  };
  M.attReportBind = () => { $('#arM').onchange = (e) => { st.attr.m = e.target.value; M.refresh(); }; $('#arG').onchange = (e) => { st.attr.g = e.target.value; M.refresh(); }; };

  /* ================= SYLLABUS & MONTHLY REPORT (reuse existing screens) ================= */
  M.views.syllabus = {
    render() { st.acad = st.acad || { g: M.groups()[0].k, ex: 'EX2' }; st.acad.tab = 'syllabus'; return M.views.academic.render(); },
    bind() { M.views.academic.bind(); },
  };
  M.views.report = {
    render() {
      const Y = M.today().slice(0, 4); const ms = M.monthsOfYear(Y, M.curMonth()); const heads = Object.keys(M.EXP);
      const val = (h, k) => M.sum(M.expIn(k).filter((x) => x.head === h));
      const tot = heads.map((h) => ms.reduce((a, k) => a + val(h, k), 0)); const gt = tot.reduce((a, b) => a + b, 0);
      const yearTbl = `<div class="card mt" id="hwTbl" data-name="headwise-${Y}" data-title="${T('খাতওয়ারি ব্যয়', 'Head-wise expense')} ${N(Y)}"><div class="card-h"><h3>${ic('pie')} ${T('খাতওয়ারি ব্যয়, পুরো বছর', 'Head-wise expense, full year')} ${N(Y)}</h3><div class="gap">${M.exportBtns('hwTbl')}</div></div>
        ${M.table([{ h: T('খাত', 'Head') }, ...ms.map((k) => ({ h: monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3), a: 'r' })), { h: T('মোট', 'Total'), a: 'r' }], heads.map((h, i) => `<tr><td class="nowrap">${expName(h)}</td>${ms.map((k) => `<td class="r num">${num(val(h, k))}</td>`).join('')}<td class="r num"><b>${num(tot[i])}</b></td></tr>`), { foot: `<tr><td>${T('মোট', 'Total')}</td>${ms.map((k) => `<td class="r num">${num(M.sum(M.expIn(k)))}</td>`).join('')}<td class="r num">${num(gt)}</td></tr>` })}</div>`;
      return M.views.budget.render() + yearTbl;
    },
    bind() { M.views.budget.bind(); },
  };

  /* ================= QUICK STUDENT SEARCH on every list page ================= */
  const ascii = (t) => t.replace(/[০-৯]/g, (d) => '০১২৩৪৫৬৭৮৯'.indexOf(d)).toLowerCase();
  const SEARCH = ['attendance', 'hifz', 'exams', 'dues', 'admission', 'online', 'income', 'salary', 'teachers', 'syllabus'];
  M.addSearch = () => {
    const r = M.parse(); if (!SEARCH.includes(r.name)) return;
    if (r.name === 'hifz' && r.args[0] && r.args[0] !== 'progress') return;
    const v = $('#view'); if (!v || $('.sbar', v)) return;
    const items = () => $$('tbody tr, .att, .grid > a.card, .prog-row', v);
    if (items().length < 4) return;
    const key = r.name + '/' + (r.args[0] || ''); const qs = (st.sq = st.sq || {});
    const staff = r.name === 'salary' || r.name === 'teachers';
    const bar = document.createElement('div'); bar.className = 'sbar';
    bar.innerHTML = `${ic('search')}<input type="search" placeholder="${staff ? T('নাম দিয়ে খুঁজুন', 'Search by name') : T('ছাত্রের নাম, আইডি বা রোল লিখে খুঁজুন', 'Search student name, ID or roll')}" value="${esc(qs[key] || '')}"><span class="sbar-n"></span>`;
    v.prepend(bar);
    const inp = $('input', bar); const cnt = $('.sbar-n', bar);
    const run = () => {
      const q = ascii(inp.value.trim()); qs[key] = inp.value; let shown = 0; const all = items();
      all.forEach((el) => { const ok = !q || ascii(el.innerText).includes(q); el.style.display = ok ? '' : 'none'; if (ok) shown++; });
      cnt.textContent = q ? `${N(shown)} ${T('টি পাওয়া গেছে', 'found')}` : '';
    };
    inp.oninput = run; if (inp.value) run();
  };
})();
