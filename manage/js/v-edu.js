/* Academics: students, admission & TC, attendance, hifz, teacher panel, exams */
(function () {
  const st = (M.ui = M.ui || {});
  M.groups = () => {
    const g = []; const sc = M.scope();
    if (sc.includes('hifz')) { g.push({ k: 'h1', l: T('হিফয হালাকা-১', 'Hifz Halaqa 1'), f: (s) => s.dept === 'hifz' && s.halaqa === 1 }); g.push({ k: 'h2', l: T('হিফয হালাকা-২', 'Hifz Halaqa 2'), f: (s) => s.dept === 'hifz' && s.halaqa === 2 }); }
    if (sc.includes('nazera')) g.push({ k: 'nz', l: deptName('nazera'), f: (s) => s.dept === 'nazera' });
    if (sc.includes('prehifz')) g.push({ k: 'ph', l: deptName('prehifz'), f: (s) => s.dept === 'prehifz' });
    if (sc.includes('general')) M.CLASSES.forEach(([c, bn, en]) => g.push({ k: 'c' + c, l: T(bn, en), f: (s) => s.dept === 'general' && s.cls === c }));
    return g;
  };
  M.attRate = (sid, days = 30) => { let p = 0, n = 0; for (const [d, rec] of Object.entries(M.db.attendance)) { if (!rec[sid]) continue; n++; if (rec[sid] !== 'A') p++; } return n ? (p / n) * 100 : 0; };
  const resLabel = (r) => ({ res: T('আবাসিক', 'Residential'), non: T('অনাবাসিক', 'Day scholar'), day: T('ডে-কেয়ার', 'Day-care') }[r]);
  const chipsGroups = (cur, attr = 'data-grp', withAll) => `<div class="chips mb">${withAll ? `<button class="chip ${cur === 'all' ? 'on' : ''}" ${attr}="all">${T('সব', 'All')}</button>` : ''}${M.groups().map((g) => `<button class="chip ${g.k === cur ? 'on' : ''}" ${attr}="${g.k}">${g.l}</button>`).join('')}</div>`;

  /* ================= STUDENTS ================= */
  M.views.students = {
    render(args) {
      if (args[0]) return profile(args[0]);
      const f = st.stu || (st.stu = { dept: 'all', q: '', page: 1 });
      const depts = ['all', ...M.scope()];
      const dues = {}; M.dues().forEach((d) => (dues[d.s.id] = d.months.length));
      let list = M.students().filter((s) => (f.dept === 'all' || s.dept === f.dept) && (!f.q || (s.name + s.nameEn + s.id + s.phone + s.father).toLowerCase().includes(f.q.toLowerCase())));
      const per = 15; const pages = Math.max(1, Math.ceil(list.length / per)); f.page = Math.min(f.page, pages);
      const rows = list.slice((f.page - 1) * per, f.page * per).map((s) => {
        const ar = M.attRate(s.id);
        return `<tr><td><a class="who" href="#/students/${s.id}">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${s.id} · ${T('রোল', 'Roll')} ${N(s.roll)}</small></div></a></td><td>${deptBadge(s.dept)}<div class="small muted">${clsName(s)}</div></td><td><b style="font-weight:500">${esc(M.lang === 'bn' ? s.father : s.fatherEn)}</b><div class="small muted num">${N(s.phone)}</div></td><td>${resLabel(s.res)}</td><td class="r num">${tk(s.fee)}</td><td class="c"><span class="badge ${ar >= 90 ? 'b-green' : ar >= 80 ? 'b-gold' : 'b-red'}">${pct(ar)}</span></td><td class="c">${dues[s.id] ? `<span class="badge ${dues[s.id] >= 3 ? 'b-red' : 'b-amber'}">${N(dues[s.id])} ${T('মাস', 'mo')}</span>` : `<span class="badge b-green">${T('পরিশোধিত', 'Paid')}</span>`}</td></tr>`;
      });
      return `<div class="page-head"><div><h2>${T('ছাত্র-ছাত্রী তালিকা', 'Student list')}</h2><p>${T('সক্রিয় ছাত্র', 'Active students')}: ${N(M.students().length)}${M.scope().length < 4 ? ' · ' + T('শুধু আপনার বিভাগ', 'your department only') : ''}</p></div><div class="gap">${M.can('admission') ? `<a class="btn" href="#/admission/new">${ic('userPlus')} ${T('নতুন ভর্তি', 'New admission')}</a>` : ''}</div></div>
        ${M.tabs(depts.map((d) => [d, d === 'all' ? T('সব বিভাগ', 'All departments') : deptName(d)]), f.dept, 'data-dept')}
        <div class="card"><div class="card-b" style="padding-bottom:0"><div class="toolbar"><div class="search">${ic('search')}<input class="inp" id="stuQ" placeholder="${T('নাম, আইডি বা মোবাইল দিয়ে খুঁজুন', 'Search name, ID or phone')}" value="${esc(f.q)}"></div><span class="grow"></span>${M.exportBtns('stuTbl')}</div></div>
        <div id="stuTbl" data-name="students" data-title="${T('ছাত্র-ছাত্রী তালিকা', 'Student list')}">${M.table([{ h: T('ছাত্র', 'Student') }, { h: T('বিভাগ / শ্রেণি', 'Dept / class') }, { h: T('অভিভাবক', 'Guardian') }, { h: T('ধরন', 'Type') }, { h: T('মাসিক বেতন', 'Monthly fee'), a: 'r' }, { h: T('উপস্থিতি', 'Attendance'), a: 'c' }, { h: T('বকেয়া', 'Dues'), a: 'c' }], rows)}</div>
        <div class="pager"><span>${N(list.length)} ${T('জনের মধ্যে', 'students ·')} ${N((f.page - 1) * per + (list.length ? 1 : 0))}–${N(Math.min(list.length, f.page * per))}</span><div class="gap"><button class="btn ghost sm" data-pg="-1" ${f.page <= 1 ? 'disabled' : ''}>${ic('chevLeft')}</button><span>${N(f.page)}/${N(pages)}</span><button class="btn ghost sm" data-pg="1" ${f.page >= pages ? 'disabled' : ''}>${ic('chevRight')}</button></div></div></div>`;
    },
    bind(args) {
      if (args[0]) return bindProfile(args[0]);
      const f = st.stu;
      $$('[data-dept]').forEach((b) => (b.onclick = () => { f.dept = b.dataset.dept; f.page = 1; M.refresh(); }));
      $$('[data-pg]').forEach((b) => (b.onclick = () => { f.page += +b.dataset.pg; M.refresh(); }));
      const q = $('#stuQ'); q.oninput = () => { f.q = q.value; f.page = 1; clearTimeout(st.qt); st.qt = setTimeout(() => { M.refresh(); const n = $('#stuQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 250); };
    },
  };

  function profile(id) {
    const s = M.stuById(id); if (!s) return `<div class="empty">${T('পাওয়া যায়নি', 'Not found')}</div>`;
    const idx = M.feeIndex(); const months = M.monthsOfYear(M.curMonth().slice(0, 4), M.curMonth());
    const r1 = M.result('EX1', s.id), r2 = M.result('EX2', s.id); const rm = M.db.remarks[s.id];
    const ar = M.attRate(s.id); const tc = M.db.tcs.find((t) => t.sid === s.id);
    const teacher = M.staffById(s.teacher);
    const fees = months.map((k) => { const x = idx[s.id + '|' + k]; const before = k < s.admitted.slice(0, 7); return `<div style="text-align:center;padding:8px 4px;border-radius:10px;background:${before ? '#f4f6f5' : x ? 'var(--green-3)' : 'var(--red-soft)'};color:${before ? '#a0aca6' : x ? 'var(--green-dark)' : 'var(--red)'}"><div class="small" style="font-weight:700">${monName(+k.slice(5) - 1, true)}</div><div style="font-size:.72rem">${before ? '—' : x ? T('পরিশোধ', 'Paid') : T('বকেয়া', 'Due')}</div></div>`; }).join('');
    const marksTbl = r2 ? M.table([{ h: T('বিষয়', 'Subject') }, { h: T('প্রথম সাময়িক', '1st term'), a: 'c' }, { h: T('অর্ধবার্ষিক', 'Half-yearly'), a: 'c' }, { h: T('গ্রেড', 'Grade'), a: 'c' }], r2.subs.map((k) => `<tr><td>${subName(k)}</td><td class="c num">${r1 ? N(r1.mk[k]) : '—'}</td><td class="c num"><b>${N(r2.mk[k])}</b> ${r1 ? (r2.mk[k] > r1.mk[k] ? '<span style="color:var(--green)">▲</span>' : r2.mk[k] < r1.mk[k] ? '<span style="color:var(--red)">▼</span>' : '') : ''}</td><td class="c"><span class="grade ${M.grade(r2.mk[k])[2]}">${M.grade(r2.mk[k])[0]}</span></td></tr>`), { foot: `<tr><td>GPA</td><td class="c">${r1 ? N(r1.gpa.toFixed(2)) : '—'}</td><td class="c">${N(r2.gpa.toFixed(2))}</td><td class="c">${r2.letter}</td></tr>` }) : `<div class="empty">${T('এখনো পরীক্ষা দেয়নি', 'No exam yet')}</div>`;
    const sorted = r2 ? [...r2.subs].sort((a, b) => r2.mk[b] - r2.mk[a]) : [];
    return `<div class="page-head"><a class="btn ghost sm" href="#/students">${ic('chevLeft')} ${T('তালিকায় ফিরুন', 'Back to list')}</a><div class="gap"><button class="btn ghost sm" id="prProfile">${ic('printer')} ${T('প্রিন্ট', 'Print')}</button>${M.can('admission') && s.status === 'active' ? `<a class="btn danger sm" href="#/admission/tc/${s.id}">${ic('userX')} ${T('টিসি প্রদান', 'Issue TC')}</a>` : ''}</div></div>
      <div class="card mb"><div class="card-b"><div class="profile-head">${avatar(s)}<div class="grow"><h2 style="font-size:1.4rem;line-height:1.3">${esc(nm(s))}</h2><div class="gap small muted" style="gap:8px">${s.id} · ${groupName(s)} · ${T('রোল', 'Roll')} ${N(s.roll)} ${deptBadge(s.dept)} ${s.status === 'tc' ? `<span class="badge b-red">${T('টিসি প্রাপ্ত', 'TC issued')}</span>` : `<span class="badge b-green">${T('সক্রিয়', 'Active')}</span>`}</div></div>
        <div class="gap" style="gap:18px"><div class="center">${M.ring(ar)}<div class="small muted">${T('উপস্থিতি', 'Attendance')}</div></div>${r2 ? `<div class="center"><div class="ring" style="--p:${r2.gpa * 20};--c:var(--gold)"><span>${N(r2.gpa.toFixed(2))}</span></div><div class="small muted">GPA</div></div>` : ''}${s.para != null ? `<div class="center"><div class="ring" style="--p:${(s.para / 30) * 100};--c:var(--s2)"><span>${N(s.para)}</span></div><div class="small muted">${T('পারা', 'Paras')}</div></div>` : ''}</div></div>
        <div class="kv mt">
          <div><small>${T('পিতার নাম', "Father's name")}</small><b>${esc(M.lang === 'bn' ? s.father : s.fatherEn)}</b></div>
          <div><small>${T('মোবাইল', 'Mobile')}</small><b class="num">${N(s.phone)}</b></div>
          <div><small>${T('ঠিকানা', 'Address')}</small><b>${esc(M.lang === 'bn' ? s.addr : s.addrEn)}</b></div>
          <div><small>${T('জন্ম তারিখ', 'Date of birth')}</small><b>${fmtDate(s.dob)}</b></div>
          <div><small>${T('ভর্তির তারিখ', 'Admitted')}</small><b>${fmtDate(s.admitted)}</b></div>
          <div><small>${T('ধরন', 'Type')}</small><b>${resLabel(s.res)}</b></div>
          <div><small>${T('মাসিক বেতন', 'Monthly fee')}</small><b>${tk(s.fee)}</b></div>
          <div><small>${T('দায়িত্বপ্রাপ্ত শিক্ষক', 'Class teacher')}</small><b>${teacher ? esc(nm(teacher)) : '—'}</b></div>
          ${tc ? `<div><small>${T('টিসি', 'TC')}</small><b>${tc.no} · ${fmtDate(tc.date)}</b></div>` : ''}
        </div></div></div>
      <div class="grid g2 mb">
        ${M.card(T('পরীক্ষার ফলাফল', 'Exam results'), marksTbl, { icon: 'gradcap', flush: true })}
        <div class="grid" style="align-content:start">
          ${M.card(T('শক্তি ও দুর্বলতা', 'Strengths & weaknesses'), `${sorted.length ? `<div class="small muted">${T('ভালো বিষয়', 'Strong subjects')}</div><div class="chips" style="margin:4px 0 10px">${sorted.slice(0, 2).map((k) => `<span class="badge b-green">${subName(k)} · ${N(r2.mk[k])}</span>`).join('')}</div><div class="small muted">${T('দুর্বল বিষয়', 'Weak subjects')}</div><div class="chips" style="margin:4px 0 10px">${sorted.slice(-2).reverse().map((k) => `<span class="badge ${r2.mk[k] < 50 ? 'b-red' : 'b-amber'}">${subName(k)} · ${N(r2.mk[k])}</span>`).join('')}</div>` : ''}${rm ? `<div class="alert a-green">${ic('star')}<div><b>${esc(T(rm.strong, rm.strongEn))}</b><small>${T('শিক্ষকের মন্তব্য', "Teacher's note")}</small></div></div><div class="alert a-amber">${ic('alert')}<div><b>${esc(T(rm.weak, rm.weakEn))}</b><small>${T('যেখানে উন্নতি দরকার', 'Needs improvement')}</small></div></div>` : ''}`, { icon: 'star' })}
          ${M.card(T('বেতন পরিশোধের অবস্থা', 'Fee payment status') + ' ' + N(M.curMonth().slice(0, 4)), `<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:6px">${fees}</div>`, { icon: 'wallet' })}
        </div>
      </div>
      ${s.para != null ? M.card(T('কুরআন অগ্রগতি', 'Quran progress'), `<div class="paras">${Array.from({ length: 30 }, (_, i) => `<span class="${i < s.para ? 'done' : i === s.para ? 'cur' : ''}">${N(i + 1)}</span>`).join('')}</div>`, { icon: 'quran', actions: s.dept === 'hifz' && M.can('hifz') ? `<a class="btn ghost sm" href="#/hifz/${s.id}">${T('সবক রেকর্ড', 'Sabak record')}</a>` : '' }) : ''}`;
  }
  function bindProfile(id) {
    const b = $('#prProfile'); if (b) b.onclick = () => { const s = M.stuById(id); M.print(M.docHead(T('ছাত্র প্রোফাইল', 'Student profile')) + $('#view').querySelector('.card').innerHTML.replace(/<div class="ring[\s\S]*?<\/div><\/div>/g, '') + `<p style="margin-top:10px">${T('তৈরির তারিখ', 'Generated')}: ${fmtDate(M.today())} · ${s.id}</p>`); };
  }

  /* ================= ADMISSION & TC ================= */
  M.views.admission = {
    render(args) {
      const tab = args[0] === 'new' ? 'new' : args[0] === 'tc' ? 'tc' : st.admTab || 'apps';
      const pend = M.db.apps.filter((a) => a.status === 'pending');
      const flow = [['userPlus', 'ভর্তি', 'Admission'], ['users', 'ক্লাস ও হাজিরা', 'Class & attendance'], ['gradcap', 'পরীক্ষা ও প্রবেশপত্র', 'Exams & admit card'], ['trophy', 'ফলাফল', 'Results'], ['userX', 'টিসি', 'TC']];
      let body = '';
      if (tab === 'apps') body = M.card(T('অনলাইন ভর্তি আবেদন', 'Online admission applications'), M.table([{ h: T('আবেদনকারী', 'Applicant') }, { h: T('বিভাগ', 'Department') }, { h: T('মোবাইল', 'Mobile') }, { h: T('তারিখ', 'Date') }, { h: T('উৎস', 'Source') }, { h: '', a: 'r' }], M.db.apps.map((a) => `<tr><td><div class="who">${avatar(a)}<div><b>${esc(nm(a))}</b><small>${T('পিতা', 'Father')}: ${esc(M.lang === 'bn' ? a.father : a.fatherEn)}</small></div></div></td><td>${deptBadge(a.dept)}</td><td class="num">${N(a.phone)}</td><td class="nowrap">${fmtDate(a.date)}</td><td><span class="badge b-blue">${ic('globe')} ${T('ওয়েবসাইট', 'Website')}</span></td><td class="r nowrap">${a.status === 'pending' ? `<button class="btn sm" data-approve="${a.id}">${ic('check')} ${T('ভর্তি করুন', 'Admit')}</button> <button class="btn danger sm" data-reject="${a.id}">${ic('x')}</button>` : `<span class="badge ${a.status === 'admitted' ? 'b-green' : 'b-gray'}">${a.status === 'admitted' ? T('ভর্তি হয়েছে', 'Admitted') : T('বাতিল', 'Rejected')}</span>`}</td></tr>`)), { icon: 'globe', flush: true });
      if (tab === 'new') body = admissionForm(st.prefill);
      if (tab === 'tc') body = tcView(args[1]);
      return `<div class="page-head"><div><h2>${T('ভর্তি থেকে টিসি', 'Admission to TC')}</h2><p>${T('একজন ছাত্রের পুরো যাত্রা এক জায়গায়', "A student's whole journey in one place")}</p></div></div>
        <div class="card mb"><div class="card-b"><div style="display:flex;justify-content:space-between;gap:6px;overflow-x:auto">${flow.map(([i, bn, en], k) => `<div style="flex:1;min-width:110px;text-align:center;position:relative"><div style="width:46px;height:46px;margin:0 auto 6px;border-radius:50%;display:grid;place-items:center;background:${k === 0 || k === 4 ? 'var(--green)' : 'var(--green-3)'};color:${k === 0 || k === 4 ? '#fff' : 'var(--green)'}">${ic(i)}</div><b class="small">${T(bn, en)}</b>${k < 4 ? '<div style="position:absolute;top:22px;left:calc(50% + 30px);right:calc(-50% + 30px);height:2px;background:repeating-linear-gradient(90deg,var(--gold) 0 6px,transparent 6px 10px)"></div>' : ''}</div>`).join('')}</div></div></div>
        ${M.tabs([['apps', T('অনলাইন আবেদন', 'Online applications') + (pend.length ? ` (${N(pend.length)})` : ''), 'globe'], ['new', T('নতুন ভর্তি', 'New admission'), 'userPlus'], ['tc', T('টিসি (ছাড়পত্র)', 'Transfer certificate'), 'userX']], tab, 'data-atab')}${body}`;
    },
    bind(args) {
      $$('[data-atab]').forEach((b) => (b.onclick = () => { st.admTab = b.dataset.atab; st.prefill = null; M.go('admission' + (b.dataset.atab === 'apps' ? '' : '/' + b.dataset.atab)); if (b.dataset.atab === 'apps') M.refresh(); }));
      $$('[data-approve]').forEach((b) => (b.onclick = () => { st.prefill = M.db.apps.find((a) => a.id === b.dataset.approve); M.go('admission/new'); }));
      $$('[data-reject]').forEach((b) => (b.onclick = () => { const a = M.db.apps.find((x) => x.id === b.dataset.reject); a.status = 'rejected'; M.log(`ভর্তি আবেদন বাতিল: ${a.name}`, `Rejected application: ${a.nameEn}`, 'x'); M.refresh(); }));
      const f = $('#admForm');
      if (f) {
        const upd = () => { const d = f.dept.value; $('#clsWrap').classList.toggle('hide', d !== 'general'); $('#halWrap').classList.toggle('hide', d !== 'hifz'); const base = { hifz: 2200, nazera: 1500, prehifz: 1200 }[d] || (['nursery', 'kg', '1', '2'].includes(f.cls.value) ? 800 : ['3', '4', '5'].includes(f.cls.value) ? 1000 : 1200); f.fee.value = base + (f.res.value === 'res' ? 1800 : f.res.value === 'day' ? 500 : 0); f.afee.value = d === 'hifz' ? 5000 : d === 'general' ? 3000 : 2500; };
        ['dept', 'cls', 'res'].forEach((n) => (f[n].onchange = upd)); upd();
        f.onsubmit = (e) => {
          e.preventDefault(); const v = Object.fromEntries(new FormData(f));
          const n = M.db.students.length + 1; const Y = M.today().slice(2, 4);
          const s = { id: 'FQ-' + Y + '-' + String(n).padStart(3, '0'), name: v.name, nameEn: v.nameEn || v.name, gender: v.gender, father: v.father, fatherEn: v.fatherEn || v.father, phone: v.phone, addr: v.addr, addrEn: v.addr, dept: v.dept, cls: v.dept === 'general' ? v.cls : v.dept, halaqa: v.dept === 'hifz' ? +v.halaqa : 0, teacher: v.dept === 'hifz' ? (v.halaqa === '1' ? 'T-01' : 'T-02') : v.dept === 'nazera' ? 'T-03' : v.dept === 'prehifz' ? 'T-04' : 'T-05', res: v.res, fee: +v.fee, admitted: M.today(), status: 'active', dob: v.dob || '2016-01-01', ability: 70, blood: v.blood || '' };
          if (v.dept === 'hifz' || v.dept === 'nazera') s.para = 0;
          s.roll = M.db.students.filter((x) => x.dept === s.dept && x.cls === s.cls && x.halaqa === s.halaqa).length + 1;
          M.db.students.push(s);
          const rc = M.nextNo('MR');
          M.db.income.push({ id: M.uid('I'), date: M.today(), src: 'admission', amount: +v.afee, sid: s.id, from: s.name, fromEn: s.nameEn, rcpt: rc, by: M.user.u, note: 'ভর্তি ফি', noteEn: 'Admission fee' });
          if (st.prefill) { const a = M.db.apps.find((x) => x.id === st.prefill.id); if (a) a.status = 'admitted'; st.prefill = null; }
          M.log(`নতুন ভর্তি: ${s.name} (${s.id})`, `New admission: ${s.nameEn} (${s.id})`, 'userPlus');
          M.db.sms.unshift({ id: M.uid('S'), ts: Date.now(), type: 'notice', to: s.father, toEn: s.fatherEn, phone: s.phone, text: `আলহামদুলিল্লাহ, ${s.name} এর ভর্তি সম্পন্ন হয়েছে। আইডি: ${s.id}। -ফাইযুল কুরআন মাদরাসা`, status: 'delivered' }); M.db.smsBalance--;
          M.save();
          M.go('students/' + s.id);
          setTimeout(() => {
          M.modal(T('ভর্তি সম্পন্ন হয়েছে', 'Admission complete'), `<div class="center"><div style="width:64px;height:64px;border-radius:50%;background:var(--green-3);color:var(--green);display:grid;place-items:center;margin:0 auto 10px">${ic('check')}</div><h3>${esc(s.name)}</h3><p class="muted">${T('আইডি', 'ID')}: <b>${s.id}</b> · ${groupName(s)}</p><p class="small muted mt">${T('অভিভাবককে স্বাগত SMS পাঠানো হয়েছে', 'Welcome SMS sent to guardian')}</p></div>`, `<button class="btn ghost" data-close>${T('বন্ধ', 'Close')}</button><button class="btn" id="prAdm">${ic('printer')} ${T('ভর্তি রশিদ প্রিন্ট', 'Print admission receipt')}</button>`);
          $('#prAdm').onclick = () => M.receipt(M.db.income[M.db.income.length - 1]);
          }, 80);
        };
      }
      const t = $('#tcForm');
      if (t) {
        t.onsubmit = (e) => {
          e.preventDefault(); const v = Object.fromEntries(new FormData(t)); const s = M.stuById(v.sid); if (!s) return;
          const due = M.dues().find((d) => d.s.id === s.id);
          if (due && !v.force) { M.toast(T('আগে বকেয়া পরিশোধ করতে হবে', 'Dues must be cleared first')); $('#tcDue').classList.remove('hide'); return; }
          const no = 'TC-' + M.today().slice(0, 4) + '-' + String(M.db.tcs.length + 1).padStart(3, '0');
          const tc = { no, sid: s.id, date: M.today(), reason: v.reason, reasonEn: v.reason, conduct: v.conduct, by: M.user.u };
          M.db.tcs.push(tc); s.status = 'tc'; s.tcDate = M.today();
          M.log(`টিসি প্রদান: ${s.name} (${no})`, `TC issued: ${s.nameEn} (${no})`, 'userX'); M.save();
          M.toast(T('টিসি তৈরি হয়েছে', 'TC created')); printTC(tc); M.go('admission/tc');
        };
      }
      $$('[data-tcprint]').forEach((b) => (b.onclick = () => printTC(M.db.tcs.find((x) => x.no === b.dataset.tcprint))));
    },
  };
  function admissionForm(p) {
    p = p || {};
    const sel = (n, opts, v) => `<select class="inp" name="${n}">${opts.map(([k, l]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
    return M.card(T('ভর্তি ফরম', 'Admission form') + (p.id ? ` · ${p.id}` : ''), `${p.id ? `<div class="alert a-blue">${ic('globe')}<div><b>${T('ওয়েবসাইটের অনলাইন আবেদন থেকে তথ্য নেওয়া হয়েছে', 'Pre-filled from the online application')}</b></div></div>` : ''}
      <form id="admForm" class="form-grid">
        <div class="field"><label>${T('ছাত্রের নাম (বাংলা)', 'Student name (Bangla)')} *</label><input class="inp" name="name" required value="${esc(p.name || '')}"></div>
        <div class="field"><label>${T('ছাত্রের নাম (ইংরেজি)', 'Student name (English)')}</label><input class="inp" name="nameEn" value="${esc(p.nameEn || '')}"></div>
        <div class="field"><label>${T('পিতার নাম', "Father's name")} *</label><input class="inp" name="father" required value="${esc(p.father || '')}"></div>
        <div class="field"><label>${T('অভিভাবকের মোবাইল', "Guardian's mobile")} *</label><input class="inp" name="phone" required pattern="01[0-9]{9}" value="${esc(p.phone || '')}" placeholder="01XXXXXXXXX"></div>
        <div class="field"><label>${T('জন্ম তারিখ', 'Date of birth')}</label><input class="inp" type="date" name="dob"></div>
        <div class="field"><label>${T('লিঙ্গ', 'Gender')}</label>${sel('gender', [['m', T('ছেলে', 'Boy')], ['f', T('মেয়ে', 'Girl')]])}</div>
        <div class="field"><label>${T('বিভাগ', 'Department')} *</label>${sel('dept', Object.keys(M.DEPTS).map((k) => [k, deptName(k)]), p.dept)}</div>
        <div class="field" id="clsWrap"><label>${T('শ্রেণি', 'Class')}</label>${sel('cls', M.CLASSES.map(([c, bn, en]) => [c, T(bn, en)]), p.cls)}</div>
        <div class="field" id="halWrap"><label>${T('হালাকা', 'Halaqa')}</label>${sel('halaqa', [['1', T('হালাকা-১', 'Halaqa 1')], ['2', T('হালাকা-২', 'Halaqa 2')]])}</div>
        <div class="field"><label>${T('ধরন', 'Type')}</label>${sel('res', [['res', resLabel('res')], ['non', resLabel('non')], ['day', resLabel('day')]], 'res')}</div>
        <div class="field"><label>${T('মাসিক বেতন (৳)', 'Monthly fee (৳)')}</label><input class="inp" type="number" name="fee"></div>
        <div class="field"><label>${T('ভর্তি ফি (৳)', 'Admission fee (৳)')}</label><input class="inp" type="number" name="afee"></div>
        <div class="field full"><label>${T('ঠিকানা', 'Address')}</label><input class="inp" name="addr" placeholder="${T('গ্রাম/মহল্লা, থানা, জেলা', 'Village/area, thana, district')}"></div>
        <div class="full gap" style="justify-content:flex-end"><button type="reset" class="btn ghost">${T('মুছুন', 'Clear')}</button><button class="btn">${ic('check')} ${T('ভর্তি সম্পন্ন ও ফি গ্রহণ', 'Admit & collect fee')}</button></div>
      </form>`, { icon: 'userPlus' });
  }
  function tcView(preSid) {
    const act = M.db.students.filter((s) => s.status === 'active');
    return `<div class="grid g-1-2">
      ${M.card(T('টিসি প্রদান', 'Issue TC'), `<form id="tcForm" class="form-grid" style="grid-template-columns:1fr">
        <div class="field"><label>${T('ছাত্র নির্বাচন', 'Select student')}</label><select class="inp" name="sid">${act.map((s) => `<option value="${s.id}" ${s.id === preSid ? 'selected' : ''}>${esc(nm(s))} · ${s.id} · ${groupName(s)}</option>`).join('')}</select></div>
        <div class="field"><label>${T('কারণ', 'Reason')}</label><input class="inp" name="reason" required value="${T('অভিভাবকের ইচ্ছায়', 'At guardian’s request')}"></div>
        <div class="field"><label>${T('আচরণ', 'Conduct')}</label><select class="inp" name="conduct"><option>${T('উত্তম', 'Excellent')}</option><option>${T('ভালো', 'Good')}</option><option>${T('সন্তোষজনক', 'Satisfactory')}</option></select></div>
        <label id="tcDue" class="alert a-red hide"><input type="checkbox" name="force" value="1" style="margin-top:4px"> <div><b>${T('এই ছাত্রের বেতন বকেয়া আছে', 'This student has unpaid dues')}</b><small>${T('তবুও টিসি দিতে টিক দিন (পরিচালকের অনুমতি সাপেক্ষে)', 'Tick to issue anyway (with director approval)')}</small></div></label>
        <button class="btn">${ic('file')} ${T('টিসি তৈরি ও প্রিন্ট', 'Create & print TC')}</button></form>`, { icon: 'userX' })}
      ${M.card(T('প্রদানকৃত টিসি', 'Issued TCs') + ' ' + N(M.today().slice(0, 4)), M.table([{ h: T('নং', 'No.') }, { h: T('ছাত্র', 'Student') }, { h: T('তারিখ', 'Date') }, { h: T('কারণ', 'Reason') }, { h: '' }], M.db.tcs.slice().reverse().map((t) => { const s = M.stuById(t.sid); return `<tr><td class="nowrap"><b>${t.no}</b></td><td><div class="who">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${groupName(s)}</small></div></div></td><td class="nowrap">${fmtDate(t.date)}</td><td>${esc(T(t.reason, t.reasonEn))}</td><td class="r"><button class="btn ghost sm" data-tcprint="${t.no}">${ic('printer')}</button></td></tr>`; })), { icon: 'file', flush: true })}
    </div>`;
  }
  function printTC(t) {
    const s = M.stuById(t.sid); const r = M.result('EX2', s.id);
    M.print(`${M.docHead(T('ছাড়পত্র (ট্রান্সফার সার্টিফিকেট)', 'Transfer Certificate'))}
      <div class="doc-row"><div>${T('টিসি নং', 'TC No.')}: <b>${t.no}</b></div><div style="text-align:right">${T('তারিখ', 'Date')}: <b>${fmtDate(t.date)}</b></div></div>
      <p style="font-size:14px;line-height:2;margin:16px 0">${M.lang === 'bn' ? `এই মর্মে প্রত্যয়ন করা যাচ্ছে যে, <b>${esc(s.name)}</b>, পিতা: <b>${esc(s.father)}</b>, ঠিকানা: ${esc(s.addr)}, অত্র মাদরাসার <b>${groupName(s)}</b> এর একজন নিয়মিত ছাত্র/ছাত্রী ছিল। তার আইডি নং ${s.id}, রোল ${N(s.roll)}। সে ${fmtDate(s.admitted)} তারিখে ভর্তি হয় এবং ${fmtDate(t.date)} তারিখ পর্যন্ত অধ্যয়ন করে। ${s.para ? `সে ${N(s.para)} পারা হিফয সম্পন্ন করেছে। ` : ''}${r ? `সর্বশেষ অর্ধবার্ষিক পরীক্ষায় তার জিপিএ ${N(r.gpa.toFixed(2))}। ` : ''}মাদরাসায় অবস্থানকালে তার আচার-আচরণ <b>${esc(t.conduct)}</b> ছিল। ${esc(t.reason)} কারণে তাকে ছাড়পত্র প্রদান করা হলো। আমি তার সার্বিক কল্যাণ কামনা করি।` : `This is to certify that <b>${esc(s.nameEn)}</b>, son/daughter of <b>${esc(s.fatherEn)}</b>, ${esc(s.addrEn)}, was a regular student of <b>${groupName(s)}</b> of this madrasa (ID ${s.id}, Roll ${s.roll}). Admitted on ${fmtDate(s.admitted)}, studied until ${fmtDate(t.date)}. ${s.para ? `Completed Hifz of ${s.para} paras. ` : ''}${r ? `GPA in the last half-yearly exam: ${r.gpa.toFixed(2)}. ` : ''}Conduct: <b>${esc(t.conduct)}</b>. This certificate is issued for: ${esc(t.reasonEn || t.reason)}. We wish him/her every success.`}</p>
      <div style="margin-top:20px"><span class="stamp">${T('বকেয়া নেই', 'No dues')}</span></div>
      <div class="doc-sign"><span>${T('শ্রেণি শিক্ষক', 'Class teacher')}</span><span>${T('অফিস সহকারী', 'Office')}</span><span>${T('মুহতামিম / পরিচালক', 'Director')}</span></div>`);
  }

  /* ================= ATTENDANCE ================= */
  M.views.attendance = {
    render() {
      const a = st.att || (st.att = { date: M.today(), g: M.groups()[0].k });
      const g = M.groups().find((x) => x.k === a.g) || M.groups()[0]; a.g = g.k;
      const list = M.students().filter(g.f); const rec = M.db.attendance[a.date] || {};
      const draft = (st.attDraft && st.attDraft.key === a.date + g.k) ? st.attDraft.v : (st.attDraft = { key: a.date + g.k, v: Object.fromEntries(list.map((s) => [s.id, rec[s.id] || ''])) }).v;
      const taken = list.some((s) => rec[s.id]);
      const c = { P: 0, A: 0, L: 0 }; list.forEach((s) => draft[s.id] && c[draft[s.id]]++);
      const days = Object.keys(M.db.attendance).sort().slice(-20); const all = M.students();
      const trend = M.chart.line({ labels: days.map((d) => N(+d.slice(8)) + ' ' + monName(+d.slice(5, 7) - 1, true).slice(0, M.lang === 'bn' ? 4 : 3)), series: [{ name: T('উপস্থিতির হার', 'Attendance rate'), color: 'var(--s1)', values: days.map((d) => M.attStats(d, all).rate) }], h: 180, max: 100, min: 60, fmt: (v) => N(Math.round(v)) + '%' });
      return `<div class="page-head"><div><h2>${T('দৈনিক হাজিরা', 'Daily attendance')}</h2><p>${fmtDate(a.date, true)}</p></div><div class="gap"><input type="date" class="inp sm" id="attDate" value="${a.date}" max="${M.today()}" style="width:auto"></div></div>
        ${chipsGroups(g.k)}
        <div class="grid g-2-1">
          <div class="card"><div class="card-h"><h3>${ic('clipboard')} ${g.l} <span class="sub">${N(list.length)} ${T('জন', 'students')}</span></h3><div class="gap">${taken ? `<span class="badge b-green">${ic('check')} ${T('সংরক্ষিত', 'Saved')}</span>` : `<span class="badge b-amber">${T('এখনো নেওয়া হয়নি', 'Not taken yet')}</span>`}<button class="btn soft sm" id="allP">${T('সবাই উপস্থিত', 'All present')}</button></div></div>
            <div class="card-b"><div class="att-grid">${list.map((s) => `<div class="att ${draft[s.id]}">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${T('রোল', 'Roll')} ${N(s.roll)}</small></div><div class="pal">${['P', 'L', 'A'].map((k) => `<button data-att="${s.id}" data-v="${k}" class="${k} ${draft[s.id] === k ? 'on' : ''}" title="${k === 'P' ? T('উপস্থিত', 'Present') : k === 'A' ? T('অনুপস্থিত', 'Absent') : T('দেরি', 'Late')}">${k === 'P' ? T('উ', 'P') : k === 'A' ? T('অ', 'A') : T('দে', 'L')}</button>`).join('')}</div></div>`).join('')}</div>
            <div class="gap mt" style="justify-content:space-between"><div class="gap small"><span class="badge b-green">${T('উপস্থিত', 'Present')} ${N(c.P)}</span><span class="badge b-gold">${T('দেরি', 'Late')} ${N(c.L)}</span><span class="badge b-red">${T('অনুপস্থিত', 'Absent')} ${N(c.A)}</span></div><button class="btn" id="attSave">${ic('check')} ${T('হাজিরা সংরক্ষণ', 'Save attendance')}</button></div></div></div>
          <div class="grid" style="align-content:start">
            ${M.card(T('উপস্থিতির প্রবণতা', 'Attendance trend'), trend, { icon: 'chart', sub: T('গত ২০ কর্মদিবস', 'last 20 school days') })}
            ${M.card(T('কম উপস্থিতি (৩০ দিন)', 'Low attendance (30 days)'), `<div class="list">${M.students().map((s) => ({ s, r: M.attRate(s.id) })).sort((x, y) => x.r - y.r).slice(0, 5).map(({ s, r }) => `<a class="li" style="padding:8px 0" href="#/students/${s.id}">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${groupName(s)}</small></div><span class="badge ${r < 85 ? 'b-red' : 'b-amber'}">${pct(r)}</span></a>`).join('')}</div>`, { icon: 'alert' })}
          </div>
        </div>`;
    },
    bind() {
      const a = st.att;
      $('#attDate').onchange = (e) => { a.date = e.target.value; st.attDraft = null; M.refresh(); };
      $$('[data-grp]').forEach((b) => (b.onclick = () => { a.g = b.dataset.grp; st.attDraft = null; M.refresh(); }));
      $$('[data-att]').forEach((b) => (b.onclick = () => { st.attDraft.v[b.dataset.att] = b.dataset.v; M.refresh(); }));
      $('#allP').onclick = () => { Object.keys(st.attDraft.v).forEach((k) => (st.attDraft.v[k] = 'P')); M.refresh(); };
      $('#attSave').onclick = () => {
        const v = st.attDraft.v; if (Object.values(v).some((x) => !x)) return M.toast(T('সবার হাজিরা দিন', 'Mark every student'));
        M.db.attendance[a.date] = { ...(M.db.attendance[a.date] || {}), ...v };
        const g = M.groups().find((x) => x.k === a.g);
        M.log(`হাজিরা সংরক্ষণ: ${g.l} (${fmtDate(a.date)})`, `Attendance saved: ${g.l}`, 'clipboard');
        const ab = Object.keys(v).filter((k) => v[k] === 'A').map(M.stuById);
        M.refresh(); M.toast(T('হাজিরা সংরক্ষিত হয়েছে', 'Attendance saved'));
        if (ab.length && a.date === M.today()) {
          M.modal(T('অনুপস্থিতদের অভিভাবককে জানাবেন?', 'Notify guardians of absentees?'), `<p class="muted mb">${T('নিচের ছাত্রদের অভিভাবকের মোবাইলে SMS যাবে:', 'An SMS will go to these guardians:')}</p><div class="list">${ab.map((s) => `<div class="li" style="padding:8px 0">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${esc(M.lang === 'bn' ? s.father : s.fatherEn)} · ${N(s.phone)}</small></div></div>`).join('')}</div><div class="alert a-blue mt">${ic('msg')}<div><small>"আসসালামু আলাইকুম। আজ আপনার সন্তান [নাম] মাদরাসায় অনুপস্থিত। -ফাইযুল কুরআন মাদরাসা"</small></div></div>`, `<button class="btn ghost" data-close>${T('পরে', 'Later')}</button><button class="btn" id="sendAb">${ic('send')} ${T('SMS পাঠান', 'Send SMS')} (${N(ab.length)})</button>`);
          $('#sendAb').onclick = () => { ab.forEach((s) => M.db.sms.unshift({ id: M.uid('S'), ts: Date.now(), type: 'absent', to: s.father, toEn: s.fatherEn, phone: s.phone, text: `আসসালামু আলাইকুম। আজ আপনার সন্তান ${s.name} মাদরাসায় অনুপস্থিত। -ফাইযুল কুরআন মাদরাসা`, status: 'delivered' })); M.db.smsBalance -= ab.length; M.log(`অনুপস্থিতির SMS পাঠানো: ${ab.length}টি`, `Absence SMS sent: ${ab.length}`, 'msg'); M.close(); M.toast(T('SMS পাঠানো হয়েছে', 'SMS sent')); };
        }
      };
    },
  };

  /* ================= HIFZ ================= */
  M.views.hifz = {
    render(args) {
      if (args[0]) return hifzDetail(args[0]);
      const h = st.hifz || (st.hifz = { tab: 'today', hal: M.user.staff === 'T-02' ? 2 : 1, date: M.today() });
      const list = M.students().filter((s) => s.dept === 'hifz' && s.halaqa === h.hal);
      const halTabs = `<div class="chips mb">${[1, 2].map((n) => `<button class="chip ${h.hal === n ? 'on' : ''}" data-hal="${n}">${T('হালাকা-' + N(n), 'Halaqa ' + n)} · ${esc(nm(M.staffById(n === 1 ? 'T-01' : 'T-02')))}</button>`).join('')}</div>`;
      const head = `<div class="page-head"><div><h2>${T('হিফয বিভাগ: দৈনিক সবক রেকর্ড', 'Hifz: daily lesson record')}</h2><p>${T('সবক (নতুন পাঠ) · সাবকি (সাম্প্রতিক পুনরাবৃত্তি) · আমুখতা (পুরাতন পারা দোহরানো)', 'Sabak (new) · Sabqi (recent revision) · Amukhta (old paras revision)')}</p></div></div>${M.tabs([['today', T('দৈনিক রেকর্ড', 'Daily record'), 'edit'], ['progress', T('অগ্রগতি', 'Progress'), 'chart']], h.tab, 'data-htab')}${halTabs}`;
      if (h.tab === 'progress') {
        return head + `<div class="grid g3">${list.map((s) => { const logs = M.db.hifzLog.filter((x) => x.sid === s.id).slice(-10); const avgM = logs.length ? logs.reduce((a, x) => a + x.mistakes, 0) / logs.length : 0; return `<a class="card card-b" href="#/hifz/${s.id}" style="display:block"><div class="who mb">${avatar(s)}<div class="grow"><b>${esc(nm(s))}</b><small>${N(s.para)} ${T('পারা সম্পন্ন', 'paras done')} · ${T('চলছে', 'now')}: ${N(s.para + 1)}</small></div><span class="badge ${avgM <= 2 ? 'b-green' : avgM <= 4 ? 'b-gold' : 'b-red'}">${T('ভুল', 'err')} ${N(avgM.toFixed(1))}</span></div><div class="paras" style="gap:3px">${Array.from({ length: 30 }, (_, i) => `<span style="font-size:.6rem;border-radius:5px" class="${i < s.para ? 'done' : i === s.para ? 'cur' : ''}">${N(i + 1)}</span>`).join('')}</div></a>`; }).join('')}</div>`;
      }
      const draft = (st.hDraft && st.hDraft.key === h.date + h.hal) ? st.hDraft.v : (st.hDraft = { key: h.date + h.hal, v: {} }).v;
      const att = M.db.attendance[h.date] || {};
      const rows = list.map((s) => {
        const ex = M.db.hifzLog.find((x) => x.sid === s.id && x.date === h.date); const prev = M.db.hifzLog.filter((x) => x.sid === s.id && x.date < h.date).pop();
        const d = draft[s.id] || (draft[s.id] = ex ? { ...ex } : { sabakPara: s.para + 1, sabakFrom: prev ? prev.sabakTo : 1, sabakTo: prev ? prev.sabakTo + 1 : 2, sabqiPara: s.para + 1, amukhta: prev ? prev.amukhta : '1-' + Math.max(1, s.para), mistakes: 0, grade: 'mumtaz' });
        const absent = att[s.id] === 'A';
        const inp = (k, w, t = 'number') => `<input class="inp sm num" style="width:${w}px" type="${t}" data-hf="${s.id}" data-k="${k}" value="${esc(d[k])}" ${absent ? 'disabled' : ''}>`;
        return `<tr style="${absent ? 'opacity:.5' : ''}"><td><a class="who" href="#/hifz/${s.id}">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${absent ? `<span style="color:var(--red)">${T('অনুপস্থিত', 'Absent')}</span>` : ex ? `<span style="color:var(--green)">✓ ${T('রেকর্ড হয়েছে', 'Recorded')}</span>` : T('বাকি', 'Pending')}</small></div></a></td>
          <td class="nowrap">${T('পারা', 'P')} ${inp('sabakPara', 54)} ${T('পৃ.', 'pg')} ${inp('sabakFrom', 54)}–${inp('sabakTo', 54)}</td><td>${inp('sabqiPara', 58)}</td><td>${inp('amukhta', 76, 'text')}</td><td>${inp('mistakes', 54)}</td>
          <td><select class="inp sm" data-hf="${s.id}" data-k="grade" ${absent ? 'disabled' : ''} style="width:auto">${Object.keys(M.HG).map((g) => `<option value="${g}" ${d.grade === g ? 'selected' : ''}>${T(M.HG[g][0], M.HG[g][1])}</option>`).join('')}</select></td></tr>`;
      });
      const done = list.filter((s) => M.db.hifzLog.some((x) => x.sid === s.id && x.date === h.date)).length;
      return head + `<div class="card"><div class="card-h"><h3>${ic('quran')} ${fmtDate(h.date, true)} <span class="sub">${N(done)}/${N(list.length)} ${T('জনের রেকর্ড সম্পন্ন', 'recorded')}</span></h3><div class="gap"><input type="date" class="inp sm" id="hDate" value="${h.date}" max="${M.today()}" style="width:auto"></div></div>
        <div class="card-b flush">${M.table([{ h: T('ছাত্র', 'Student') }, { h: T('সবক (নতুন পাঠ)', 'Sabak (new lesson)') }, { h: T('সাবকি পারা', 'Sabqi para') }, { h: T('আমুখতা পারা', 'Amukhta paras') }, { h: T('ভুল', 'Mistakes') }, { h: T('মান', 'Grade') }], rows)}</div>
        <div class="pager"><span>${T('মান: মুমতায (০-১ ভুল) · জায়্যিদ জিদ্দান (২-৩) · জায়্যিদ (৪-৫) · মাকবুল (৬+)', 'Grade: Mumtaz (0-1 err) · Jayyid Jiddan (2-3) · Jayyid (4-5) · Maqbul (6+)')}</span><button class="btn" id="hSave">${ic('check')} ${T('সবক রেকর্ড সংরক্ষণ', 'Save record')}</button></div></div>`;
    },
    bind(args) {
      if (args[0]) return;
      const h = st.hifz;
      $$('[data-htab]').forEach((b) => (b.onclick = () => { h.tab = b.dataset.htab; M.refresh(); }));
      $$('[data-hal]').forEach((b) => (b.onclick = () => { h.hal = +b.dataset.hal; st.hDraft = null; M.refresh(); }));
      const dd = $('#hDate'); if (dd) dd.onchange = () => { h.date = dd.value; st.hDraft = null; M.refresh(); };
      $$('[data-hf]').forEach((el) => (el.onchange = () => { const d = st.hDraft.v[el.dataset.hf]; d[el.dataset.k] = el.type === 'number' ? +el.value : el.value; if (el.dataset.k === 'mistakes') { d.grade = ['mumtaz', 'mumtaz', 'jj', 'jj', 'jayyid', 'jayyid'][+el.value] || 'maqbul'; M.refresh(); } }));
      const sv = $('#hSave'); if (sv) sv.onclick = () => {
        const att = M.db.attendance[h.date] || {}; let n = 0;
        for (const [sid, d] of Object.entries(st.hDraft.v)) {
          if (att[sid] === 'A') continue; const i = M.db.hifzLog.findIndex((x) => x.sid === sid && x.date === h.date);
          const rec = { id: i >= 0 ? M.db.hifzLog[i].id : M.uid('H'), date: h.date, sid, sabakPara: +d.sabakPara, sabakFrom: +d.sabakFrom, sabakTo: +d.sabakTo, sabakLines: 15, sabqiPara: +d.sabqiPara, amukhta: d.amukhta, mistakes: +d.mistakes, grade: d.grade, by: M.user.staff || M.user.u };
          if (i >= 0) M.db.hifzLog[i] = rec; else M.db.hifzLog.push(rec); n++;
        }
        M.log(`হালাকা-${N(h.hal)} এর সবক রেকর্ড সংরক্ষণ (${N(n)} জন)`, `Saved sabak record for Halaqa ${h.hal} (${n})`, 'quran'); st.hDraft = null; M.refresh(); M.toast(T('সবক রেকর্ড সংরক্ষিত', 'Record saved'));
      };
    },
  };
  function hifzDetail(id) {
    const s = M.stuById(id); const logs = M.db.hifzLog.filter((x) => x.sid === id).sort((a, b) => a.date.localeCompare(b.date));
    const chart = logs.length ? M.chart.line({ labels: logs.map((x) => N(+x.date.slice(8))), series: [{ name: T('ভুলের সংখ্যা', 'Mistakes'), color: 'var(--s3)', values: logs.map((x) => x.mistakes) }], h: 170, max: Math.max(6, ...logs.map((x) => x.mistakes)) }) : '';
    const pagesDone = logs.reduce((a, x) => a + Math.max(0, x.sabakTo - x.sabakFrom), 0);
    return `<div class="page-head"><a class="btn ghost sm" href="#/hifz">${ic('chevLeft')} ${T('হিফয রেকর্ড', 'Hifz record')}</a></div>
      <div class="grid g-1-2 mb">
        ${M.card('', `<div class="who mb">${avatar(s)}<div><b style="font-size:1.1rem">${esc(nm(s))}</b><small>${groupName(s)} · ${s.id}</small></div></div><div class="paras">${Array.from({ length: 30 }, (_, i) => `<span class="${i < s.para ? 'done' : i === s.para ? 'cur' : ''}">${N(i + 1)}</span>`).join('')}</div><div class="legend mt"><span><i style="background:var(--green)"></i>${T('সম্পন্ন', 'Done')} ${N(s.para)}</span><span><i style="background:var(--gold)"></i>${T('চলমান', 'Current')}</span><span><i style="background:#eef2ef"></i>${T('বাকি', 'Remaining')} ${N(29 - s.para)}</span></div><div class="kv mt"><div><small>${T('গত ১২ দিনে নতুন সবক', 'New pages, last 12 days')}</small><b>${N(pagesDone)} ${T('পৃষ্ঠা', 'pages')}</b></div><div><small>${T('আনুমানিক হিফয সমাপ্তি', 'Est. completion')}</small><b>${pagesDone ? fmtMonth(M.addDays(M.today(), Math.round(((29 - s.para) * 20 + 10) / (pagesDone / 12) * 1.17)).slice(0, 7)) : '—'}</b></div></div>`)}
        ${M.card(T('দৈনিক ভুলের প্রবণতা', 'Daily mistakes trend'), chart, { icon: 'chart' })}
      </div>
      ${M.card(T('সবক রেকর্ডের ইতিহাস', 'Lesson history'), M.table([{ h: T('তারিখ', 'Date') }, { h: T('সবক', 'Sabak') }, { h: T('সাবকি', 'Sabqi') }, { h: T('আমুখতা', 'Amukhta') }, { h: T('ভুল', 'Mistakes'), a: 'c' }, { h: T('মান', 'Grade') }], logs.slice().reverse().map((x) => `<tr><td class="nowrap">${fmtDate(x.date, true)}</td><td>${T('পারা', 'Para')} ${N(x.sabakPara)}, ${T('পৃ.', 'pg')} ${N(x.sabakFrom)}–${N(x.sabakTo)}</td><td>${T('পারা', 'Para')} ${N(x.sabqiPara)}</td><td>${N(x.amukhta)}</td><td class="c">${N(x.mistakes)}</td><td>${hgBadge(x.grade)}</td></tr>`)), { icon: 'book', flush: true })}`;
  }

  /* ================= TEACHER PANEL ================= */
  M.views.academic = {
    render() {
      const isDir = M.user.role === 'director';
      const a = st.acad || (st.acad = { tab: isDir ? 'teachers' : 'syllabus', g: M.groups()[0].k, ex: 'EX2' });
      const tabs = [...(isDir ? [['teachers', T('শিক্ষক সারাংশ', 'Teacher summary'), 'users']] : []), ['syllabus', T('সিলেবাস অগ্রগতি', 'Syllabus progress'), 'book'], ['marks', T('নম্বর প্রদান', 'Marks entry'), 'edit'], ['sw', T('শক্তি ও দুর্বলতা', 'Strengths & weaknesses'), 'star']];
      let body = '';
      if (a.tab === 'teachers') {
        const teachers = M.db.staff.filter((s) => s.id.startsWith('T'));
        body = M.card(T('শিক্ষকভিত্তিক অগ্রগতি', 'Progress by teacher'), M.table([{ h: T('শিক্ষক', 'Teacher') }, { h: T('বিভাগ', 'Department') }, { h: T('ছাত্র', 'Students'), a: 'c' }, { h: T('সিলেবাস', 'Syllabus') }, { h: T('গড় নম্বর (অর্ধবার্ষিক)', 'Avg. marks (half-yearly)'), a: 'c' }, { h: T('শেষ আপডেট', 'Last update') }], teachers.map((t) => {
          const syl = M.db.syllabus.filter((x) => x.teacher === t.id); const p = syl.length ? (syl.reduce((s, x) => s + x.done / x.total, 0) / syl.length) * 100 : 0;
          const studs = M.db.students.filter((s) => s.status === 'active' && s.teacher === t.id); const rs = studs.map((s) => M.result('EX2', s.id)).filter(Boolean); const avg = rs.length ? rs.reduce((x, r) => x + r.avg, 0) / rs.length : 0;
          const last = syl.map((x) => x.updated).sort().pop();
          return `<tr><td><div class="who">${avatar(t)}<div><b>${esc(nm(t))}</b><small>${esc(T(t.post, t.postEn))}</small></div></div></td><td>${t.dept === 'hifz' ? deptBadge('hifz') : deptBadge('general')}</td><td class="c num">${N(studs.length)}</td><td style="min-width:160px"><div class="gap" style="flex-wrap:nowrap">${M.bar(p, p < 75 ? 'amber' : '')}<b class="small num">${pct(p)}</b></div></td><td class="c"><span class="grade ${M.grade(avg)[2]}">${N(Math.round(avg))}</span></td><td class="small muted nowrap">${last ? fmtDate(last) : '—'}</td></tr>`;
        })), { icon: 'users', flush: true });
      }
      if (a.tab === 'syllabus') {
        const mine = isDir ? M.db.syllabus : M.db.syllabus.filter((x) => x.teacher === M.user.staff || (M.user.role === 'hifz' ? M.staffById(x.teacher).dept === 'hifz' && x.teacher === M.user.staff : false));
        const byT = {}; mine.forEach((x) => (byT[x.teacher] = byT[x.teacher] || []).push(x));
        body = `<div class="grid g2">${Object.entries(byT).map(([tid, arr]) => M.card(nm(M.staffById(tid)), arr.map((x) => `<div class="prog-row"><div><b>${x.sub === 'hifz' ? T('হিফয (পারা)', 'Hifz (paras)') : subName(x.sub)}</b><small>${x.cls.startsWith('hifz') ? T('হালাকা-', 'Halaqa ') + N(x.cls.slice(4)) : M.CLASSES.find((c) => c[0] === x.cls) ? T(M.CLASSES.find((c) => c[0] === x.cls)[1], M.CLASSES.find((c) => c[0] === x.cls)[2]) : deptName(x.cls)} · ${fmtDate(x.updated)}</small></div>${M.bar((x.done / x.total) * 100, x.done / x.total < 0.7 ? 'amber' : '')}<div class="gap nowrap" style="gap:4px"><button class="btn ghost xs" data-sy="${x.id}" data-d="-1">−</button><b class="num small">${N(x.done)}/${N(x.total)}</b><button class="btn soft xs" data-sy="${x.id}" data-d="1">+</button></div></div>`).join(''), { icon: 'book', sub: esc(T(M.staffById(tid).post, M.staffById(tid).postEn)) })).join('')}</div>`;
      }
      if (a.tab === 'marks') {
        const g = M.groups().find((x) => x.k === a.g) || M.groups()[0]; const list = M.students().filter(g.f); const subs = list.length ? M.subjectsFor(list[0]) : [];
        const ex = M.db.exams.find((e) => e.id === a.ex); M.db.marks[a.ex] = M.db.marks[a.ex] || {};
        body = `${chipsGroups(g.k)}<div class="card"><div class="card-h"><h3>${ic('edit')} ${g.l}</h3><div class="gap"><select class="inp sm" id="exSel" style="width:auto">${M.db.exams.map((e) => `<option value="${e.id}" ${e.id === a.ex ? 'selected' : ''}>${T(e.name, e.nameEn)}</option>`).join('')}</select></div></div><div class="card-b flush">
          ${M.table([{ h: T('ছাত্র', 'Student') }, ...subs.map((k) => ({ h: subName(k), a: 'c' })), { h: T('মোট', 'Total'), a: 'c' }, { h: 'GPA', a: 'c' }], list.map((s) => { const mk = M.db.marks[a.ex][s.id] || {}; const r = M.result(a.ex, s.id); return `<tr><td><div class="who">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${T('রোল', 'Roll')} ${N(s.roll)}</small></div></div></td>${subs.map((k) => `<td class="c"><input class="inp sm num center" style="width:62px;${mk[k] != null && mk[k] < 33 ? 'border-color:var(--red);color:var(--red)' : ''}" type="number" min="0" max="100" data-mk="${s.id}" data-sub="${k}" value="${mk[k] != null ? mk[k] : ''}"></td>`).join('')}<td class="c num"><b>${r ? N(r.total) : '—'}</b></td><td class="c">${r ? `<span class="grade ${M.grade(r.avg)[2]}">${N(r.gpa.toFixed(2))}</span>` : '—'}</td></tr>`; }))}</div>
          <div class="pager"><span>${ex.status === 'upcoming' ? T('পরীক্ষা শেষে নম্বর দিন; অপ্রকাশিত অবস্থায় সংরক্ষিত থাকবে', 'Enter after the exam; stays unpublished until released') : T('পূর্ণমান ১০০ · পাস নম্বর ৩৩', 'Full marks 100 · pass mark 33')}</span><button class="btn" id="mkSave">${ic('check')} ${T('নম্বর সংরক্ষণ', 'Save marks')}</button></div></div>`;
      }
      if (a.tab === 'sw') {
        const list = M.students().map((s) => ({ s, r: M.result('EX2', s.id) })).filter((x) => x.r);
        body = M.card(T('বিষয়ভিত্তিক শক্তি ও দুর্বলতা', 'Subject strengths & weaknesses'), M.table([{ h: T('ছাত্র', 'Student') }, { h: T('শক্তিশালী', 'Strong in') }, { h: T('দুর্বল', 'Weak in') }, { h: T('শিক্ষকের মন্তব্য', "Teacher's note") }, { h: '' }], list.map(({ s, r }) => { const so = [...r.subs].sort((x, y) => r.mk[y] - r.mk[x]); const rm = M.db.remarks[s.id]; return `<tr><td><a class="who" href="#/students/${s.id}">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${groupName(s)}</small></div></a></td><td><div class="chips">${so.slice(0, 2).map((k) => `<span class="badge b-green">${subName(k)} ${N(r.mk[k])}</span>`).join('')}</div></td><td><div class="chips">${so.slice(-2).reverse().map((k) => `<span class="badge ${r.mk[k] < 50 ? 'b-red' : 'b-amber'}">${subName(k)} ${N(r.mk[k])}</span>`).join('')}</div></td><td class="small" style="max-width:240px">${rm ? esc(T(rm.weak, rm.weakEn)) : '<span class="muted">—</span>'}</td><td><button class="btn ghost xs" data-rm="${s.id}">${ic('edit')}</button></td></tr>`; })), { icon: 'star', flush: true, sub: T('অর্ধবার্ষিক পরীক্ষার ভিত্তিতে', 'from half-yearly exam') });
      }
      return `<div class="page-head"><div><h2>${isDir ? T('শিক্ষক প্যানেল (সব বিভাগ)', 'Teacher panel (all departments)') : T('শিক্ষক প্যানেল', 'Teacher panel') + ' · ' + (M.user.role === 'hifz' ? T('হিফয বিভাগ', 'Hifz department') : T('জেনারেল বিভাগ', 'General department'))}</h2><p>${T('সিলেবাস, নম্বর ও ছাত্রদের মূল্যায়ন', 'Syllabus, marks and student assessment')}</p></div></div>${M.tabs(tabs, a.tab, 'data-ctab')}${body}`;
    },
    bind() {
      const a = st.acad;
      $$('[data-ctab]').forEach((b) => (b.onclick = () => { a.tab = b.dataset.ctab; M.refresh(); }));
      $$('[data-grp]').forEach((b) => (b.onclick = () => { a.g = b.dataset.grp; M.refresh(); }));
      $$('[data-sy]').forEach((b) => (b.onclick = () => { const x = M.db.syllabus.find((y) => y.id === b.dataset.sy); x.done = Math.max(0, Math.min(x.total, x.done + +b.dataset.d)); x.updated = M.today(); M.log(`সিলেবাস আপডেট: ${subName(x.sub)} (${x.done}/${x.total})`, `Syllabus updated: ${subName(x.sub)} (${x.done}/${x.total})`, 'book'); M.refresh(); }));
      const es = $('#exSel'); if (es) es.onchange = () => { a.ex = es.value; M.refresh(); };
      const ms = $('#mkSave'); if (ms) ms.onclick = () => { $$('[data-mk]').forEach((i) => { if (i.value === '') return; const m = (M.db.marks[a.ex][i.dataset.mk] = M.db.marks[a.ex][i.dataset.mk] || {}); m[i.dataset.sub] = Math.max(0, Math.min(100, +i.value)); }); M.log('পরীক্ষার নম্বর সংরক্ষণ', 'Saved exam marks', 'edit'); M.refresh(); M.toast(T('নম্বর সংরক্ষিত হয়েছে', 'Marks saved')); };
      $$('[data-rm]').forEach((b) => (b.onclick = () => {
        const s = M.stuById(b.dataset.rm); const rm = M.db.remarks[s.id] || {};
        M.modal(T('মন্তব্য', 'Note') + ': ' + esc(nm(s)), `<div class="form-grid" style="grid-template-columns:1fr"><div class="field"><label>${T('শক্তির দিক', 'Strengths')}</label><input class="inp" id="rmS" value="${esc(rm.strong || '')}"></div><div class="field"><label>${T('দুর্বলতা / করণীয়', 'Weakness / action')}</label><textarea class="inp" id="rmW">${esc(rm.weak || '')}</textarea></div></div>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="rmSave">${T('সংরক্ষণ', 'Save')}</button>`);
        $('#rmSave').onclick = () => { M.db.remarks[s.id] = { strong: $('#rmS').value, strongEn: $('#rmS').value, weak: $('#rmW').value, weakEn: $('#rmW').value, date: M.today() }; M.log(`মন্তব্য হালনাগাদ: ${s.name}`, `Note updated: ${s.nameEn}`, 'star'); M.close(); M.refresh(); };
      }));
    },
  };

  /* ================= EXAMS ================= */
  M.views.exams = {
    render() {
      const e = st.ex || (st.ex = { tab: 'routine', g: 'all', ex: 'EX2' });
      const up = M.db.exams.find((x) => x.status === 'upcoming');
      const tabs = [['routine', T('পরীক্ষার রুটিন', 'Exam routine'), 'calendar'], ['admit', T('প্রবেশপত্র', 'Admit cards'), 'idcard'], ['results', T('ফলাফল', 'Results'), 'trophy']];
      let body = '';
      const sc = M.scope();
      if (e.tab === 'routine') {
        const rows = M.db.routine.filter((r) => r.dept === 'general' ? sc.includes('general') : sc.some((d) => d !== 'general'));
        body = `<div class="card" id="rtn" data-name="routine" data-title="${T(up.name, up.nameEn)} · ${T('রুটিন', 'Routine')}"><div class="card-h"><h3>${ic('calendar')} ${T(up.name, up.nameEn)}</h3><div class="gap">${M.exportBtns('rtn')}</div></div><div class="card-b flush">${M.table([{ h: T('তারিখ', 'Date') }, { h: T('বিভাগ', 'Section') }, { h: T('বিষয়', 'Subject') }, { h: T('সময়', 'Time') }], rows.sort((x, y) => x.date.localeCompare(y.date)).map((r) => `<tr><td class="nowrap"><b>${fmtDate(r.date, true)}</b></td><td>${r.dept === 'general' ? deptBadge('general') + ' <span class="small muted">' + T('নার্সারি–৮ম', 'Nursery–8') + '</span>' : `<span class="badge b-green">${T('কুরআন বিভাগ (মৌখিক)', 'Quran dept (oral)')}</span>`}</td><td>${subName(r.sub)}</td><td class="num nowrap">${N(r.time)}</td></tr>`))}</div></div>
        <div class="grid g3 mt">${M.db.exams.map((x) => M.card(T(x.name, x.nameEn), `<div class="small muted">${fmtDate(x.start)} – ${fmtDate(x.end)}</div><div class="mt">${x.status === 'done' ? `<span class="badge b-green">${ic('check')} ${T('ফলাফল প্রকাশিত', 'Results published')}</span>` : `<span class="badge b-gold">${ic('clock')} ${T('আসন্ন', 'Upcoming')}</span>`}</div>`, { icon: 'gradcap' })).join('')}</div>`;
      }
      if (e.tab === 'admit') {
        const dues = {}; M.dues().forEach((d) => (dues[d.s.id] = d.months.length));
        const list = M.students().filter((s) => e.g === 'all' || M.groups().find((g) => g.k === e.g).f(s)); const ad = M.db.admit[up.id] = M.db.admit[up.id] || {};
        const got = list.filter((s) => ad[s.id]).length;
        body = `${chipsGroups(e.g, 'data-grp', true)}<div class="card"><div class="card-h"><h3>${ic('idcard')} ${T('প্রবেশপত্র বিতরণ', 'Admit card distribution')} <span class="sub">${N(got)}/${N(list.length)} ${T('জন নিয়েছে', 'collected')}</span></h3><div class="gap">${M.can('admission') || M.user.role === 'director' ? `<button class="btn ghost sm" id="prAll">${ic('printer')} ${T('বাকিদের প্রবেশপত্র প্রিন্ট', 'Print remaining')}</button>` : ''}</div></div><div class="card-b" style="padding-top:8px">${M.bar((got / Math.max(1, list.length)) * 100, 'gold')}</div><div class="card-b flush">
          ${M.table([{ h: T('ছাত্র', 'Student') }, { h: T('শ্রেণি', 'Class') }, { h: T('বেতন', 'Fees'), a: 'c' }, { h: T('অবস্থা', 'Status'), a: 'c' }, { h: '', a: 'r' }], list.map((s) => `<tr><td><div class="who">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${s.id}</small></div></div></td><td>${groupName(s)}</td><td class="c">${dues[s.id] ? `<span class="badge ${dues[s.id] >= 2 ? 'b-red' : 'b-amber'}">${N(dues[s.id])} ${T('মাস বকেয়া', 'mo due')}</span>` : `<span class="badge b-green">${T('পরিশোধিত', 'Clear')}</span>`}</td><td class="c">${ad[s.id] ? `<span class="badge b-green">${ic('check')} ${T('নিয়েছে', 'Collected')} · ${fmtDate(ad[s.id])}</span>` : `<span class="badge b-gray">${T('নেয়নি', 'Not yet')}</span>`}</td><td class="r nowrap"><button class="btn ghost xs" data-admit-pr="${s.id}">${ic('printer')}</button> ${ad[s.id] ? '' : `<button class="btn xs" data-admit="${s.id}">${T('প্রদান', 'Issue')}</button>`}</td></tr>`))}</div></div>`;
      }
      if (e.tab === 'results') {
        const done = M.db.exams.filter((x) => x.status === 'done');
        const list = M.students().filter((s) => e.g === 'all' || M.groups().find((g) => g.k === e.g).f(s)).map((s) => ({ s, r: M.result(e.ex, s.id) })).filter((x) => x.r).sort((a, b) => (a.r.fail - b.r.fail) || b.r.gpa - a.r.gpa || b.r.total - a.r.total);
        const dist = ['A+', 'A', 'A-', 'B', 'C', 'D', 'F'].map((g) => list.filter((x) => x.r.letter === g).length);
        const pass = list.filter((x) => !x.r.fail).length;
        body = `<div class="toolbar"><select class="inp sm" id="exSel2">${done.map((x) => `<option value="${x.id}" ${x.id === e.ex ? 'selected' : ''}>${T(x.name, x.nameEn)}</option>`).join('')}</select></div>${chipsGroups(e.g, 'data-grp', true)}
          <div class="grid g4 mb">${M.kpi('users', T('পরীক্ষার্থী', 'Examinees'), num(list.length), '', 'blue')}${M.kpi('check', T('পাসের হার', 'Pass rate'), pct(list.length ? (pass / list.length) * 100 : 0), `${N(pass)} ${T('জন পাস', 'passed')}`, 'green')}${M.kpi('star', 'A+', num(dist[0]), T('জন', 'students'), 'gold')}${M.kpi('alert', T('অকৃতকার্য', 'Failed'), num(dist[6]), T('বিশেষ যত্ন দরকার', 'need support'), 'red')}</div>
          <div class="grid g-2-1"><div class="card" id="resTbl" data-name="results" data-title="${T('ফলাফল', 'Results')}"><div class="card-h"><h3>${ic('trophy')} ${T('মেধাতালিকা', 'Merit list')}</h3><div class="gap">${M.exportBtns('resTbl')}</div></div><div class="card-b flush">${M.table([{ h: T('মেধা', 'Pos.'), a: 'c' }, { h: T('ছাত্র', 'Student') }, { h: T('শ্রেণি', 'Class') }, { h: T('মোট', 'Total'), a: 'c' }, { h: 'GPA', a: 'c' }, { h: T('গ্রেড', 'Grade'), a: 'c' }], list.map(({ s, r }, i) => `<tr><td class="c"><b>${N(i + 1)}</b></td><td><a class="who" href="#/students/${s.id}">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${s.id}</small></div></a></td><td class="small">${groupName(s)}</td><td class="c num">${N(r.total)}</td><td class="c num"><b>${N(r.gpa.toFixed(2))}</b></td><td class="c"><span class="grade ${r.fail ? 'g-f' : M.grade(r.avg)[2]}">${r.letter}</span></td></tr>`))}</div></div>
          ${M.card(T('গ্রেড বিন্যাস', 'Grade distribution'), M.chart.bars({ labels: ['A+', 'A', 'A-', 'B', 'C', 'D', 'F'], series: [{ name: T('ছাত্র', 'Students'), color: 'var(--s1)', values: dist }], h: 220, fmt: (v) => N(Math.round(v)), tipFmt: (v) => N(v) + T(' জন', '') }), { icon: 'chart' })}</div>`;
      }
      return `<div class="page-head"><div><h2>${T('পরীক্ষা ও ফলাফল', 'Exams & results')}</h2><p>${T('রুটিন, প্রবেশপত্র কে নিয়েছে, এবং ফলাফল', 'Routine, who has collected admit cards, and results')}</p></div></div>${M.tabs(tabs, e.tab, 'data-etab')}${body}`;
    },
    bind() {
      const e = st.ex; const up = M.db.exams.find((x) => x.status === 'upcoming');
      $$('[data-etab]').forEach((b) => (b.onclick = () => { e.tab = b.dataset.etab; M.refresh(); }));
      $$('[data-grp]').forEach((b) => (b.onclick = () => { e.g = b.dataset.grp; M.refresh(); }));
      const s2 = $('#exSel2'); if (s2) s2.onchange = () => { e.ex = s2.value; M.refresh(); };
      $$('[data-admit]').forEach((b) => (b.onclick = () => { const s = M.stuById(b.dataset.admit); M.db.admit[up.id][s.id] = M.today(); M.log(`প্রবেশপত্র প্রদান: ${s.name}`, `Admit card issued: ${s.nameEn}`, 'idcard'); M.refresh(); M.toast(T('প্রবেশপত্র প্রদান করা হয়েছে', 'Admit card issued')); }));
      $$('[data-admit-pr]').forEach((b) => (b.onclick = () => M.print(admitCard(M.stuById(b.dataset.admitPr), up))));
      const pa = $('#prAll'); if (pa) pa.onclick = () => { const ad = M.db.admit[up.id]; const list = M.students().filter((s) => !ad[s.id] && (e.g === 'all' || M.groups().find((g) => g.k === e.g).f(s))); M.print(list.map((s, i) => `<div class="${i % 2 ? 'pb' : ''}" style="margin-bottom:18px">${admitCard(s, up)}</div>`).join('')); };
    },
  };
  function admitCard(s, ex) {
    const rows = M.db.routine.filter((r) => (s.dept === 'general') === (r.dept === 'general'));
    return `<div class="admit">${M.docHead(T('প্রবেশপত্র', 'Admit Card') + ' · ' + T(ex.name, ex.nameEn))}<div style="display:flex;gap:12px;align-items:flex-start"><table style="flex:1"><tr><th>${T('নাম', 'Name')}</th><td>${esc(nm(s))}</td><th>${T('আইডি', 'ID')}</th><td>${s.id}</td></tr><tr><th>${T('পিতা', 'Father')}</th><td>${esc(M.lang === 'bn' ? s.father : s.fatherEn)}</td><th>${T('রোল', 'Roll')}</th><td>${N(s.roll)}</td></tr><tr><th>${T('শ্রেণি', 'Class')}</th><td colspan="3">${groupName(s)}</td></tr></table><div class="admit-photo">${T('ছবি', 'Photo')}</div></div>
      <table><tr><th>${T('তারিখ', 'Date')}</th><th>${T('বিষয়', 'Subject')}</th><th>${T('সময়', 'Time')}</th></tr>${rows.map((r) => `<tr><td>${fmtDate(r.date, true)}</td><td>${subName(r.sub)}</td><td>${N(r.time)}</td></tr>`).join('')}</table>
      <p style="font-size:11px">${T('পরীক্ষার হলে প্রবেশপত্র অবশ্যই সঙ্গে আনতে হবে।', 'Bring this admit card to the exam hall.')}</p>
      <div class="doc-sign" style="margin-top:26px"><span>${T('পরীক্ষা নিয়ন্ত্রক', 'Exam controller')}</span><span>${T('মুহতামিম', 'Director')}</span></div></div>`;
  }
})();
