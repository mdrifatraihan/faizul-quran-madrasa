/* Extra public pages added for the client's nav: Administration, Academic, Co-Curriculum, Laboratory, Result, Fees Payment */
(function () {
  const { t, c, n, esc } = App;
  const D = () => DB.data;
  const bn = () => I18N.lang === 'bn';
  const L = (b, e) => bn() ? b : e;
  const banner = (title, crumb) => `<section class="page-banner" style="--pb:url('${Art.hero(0)}')"><div class="container"><h1>${title}</h1><div class="crumbs"><a href="#/">${t('home')}</a> / ${crumb || title}</div></div></section>`;
  const head = (title, sub) => `<div class="section-head"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}<div class="ornament"><span></span></div></div>`;
  const table = (cols, rows) => `<div class="table-wrap"><table><thead><tr>${cols.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(x => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;

  /* ---------- Administration ---------- */
  App.pages.administration = () => {
    const committee = [
      [L('আলহাজ্ব মোঃ আব্দুল মালেক', 'Alhaj Md. Abdul Malek'), L('সভাপতি', 'President'), L('বিশিষ্ট সমাজসেবক', 'Social worker')],
      [L('হাফেয মাওলানা মুহাম্মাদ আব্দুল্লাহ', 'Hafez Mawlana Muhammad Abdullah'), L('সদস্য সচিব ও প্রিন্সিপাল', 'Member Secretary & Principal'), L('প্রতিষ্ঠাতা', 'Founder')],
      [L('মোঃ নজরুল ইসলাম', 'Md. Nazrul Islam'), L('সহ-সভাপতি', 'Vice President'), L('ব্যবসায়ী', 'Businessman')],
      [L('মোঃ আনোয়ার হোসেন', 'Md. Anwar Hossain'), L('কোষাধ্যক্ষ', 'Treasurer'), L('অবসরপ্রাপ্ত ব্যাংকার', 'Retired banker')],
      [L('মোঃ আব্দুর রহিম', 'Md. Abdur Rahim'), L('অভিভাবক প্রতিনিধি', 'Guardian Representative'), L('অভিভাবক', 'Guardian')]
    ];
    const staff = [
      [L('মোঃ রফিকুল ইসলাম', 'Md. Rafiqul Islam'), L('অফিস সহকারী ও হিসাবরক্ষক', 'Office Assistant & Accountant')],
      [L('মোঃ জসিম উদ্দিন', 'Md. Jasim Uddin'), L('হোস্টেল সুপার', 'Hostel Superintendent')],
      [L('মোসাঃ রহিমা খাতুন', 'Mst. Rahima Khatun'), L('বালিকা শাখা তত্ত্বাবধায়ক', 'Girls Section Caretaker')],
      [L('মোঃ আব্দুল কাদের', 'Md. Abdul Kader'), L('বাবুর্চি', 'Cook')],
      [L('মোঃ সোহেল রানা', 'Md. Sohel Rana'), L('নিরাপত্তা প্রহরী', 'Security Guard')]
    ];
    const card = (r, i, icon) => `<div class="card teacher"><img src="${Art.make(i + 1, icon)}" alt=""><div class="info"><h4>${r[0]}</h4><div class="role">${r[1]}</div>${r[2] ? `<div class="qual">${r[2]}</div>` : ''}</div></div>`;
    return banner(L('প্রশাসন', 'Administration')) + `
    <section class="section"><div class="container">${head(L('পরিচালনা কমিটি', 'Governing Body'), L('মাদরাসার সার্বিক পরিচালনা ও উন্নয়নে নিয়োজিত কমিটি', 'The committee responsible for running and developing the madrasa'))}
      <div class="grid g5">${committee.map((r, i) => card(r, i, 'teacher')).join('')}</div></div></section>
    <section class="section alt"><div class="container">${head(t('teachers'))}
      <div class="grid g3">${D().teachers.slice(0, 3).map((x, i) => `<div class="card teacher"><img src="${App.img(x, i, 'teacher')}" alt=""><div class="info"><h4>${esc(c(x.name))}</h4><div class="role">${esc(c(x.role))}</div></div></div>`).join('')}</div>
      <div class="center" style="margin-top:22px"><a href="#/teachers" class="btn btn-ghost">${t('viewAll')} ${ic('arrowRight')}</a></div></div></section>
    <section class="section" id="staff"><div class="container" style="max-width:860px">${head(L('কর্মকর্তা ও কর্মচারী', 'Officers & Staff'))}
      ${table([L('ক্রম', 'No.'), t('name'), t('role')], staff.map((r, i) => [n(i + 1), `<b>${r[0]}</b>`, r[1]]))}</div></section>`;
  };

  /* ---------- Academic ---------- */
  App.pages.academic = () => {
    const days = [L('শনিবার', 'Saturday'), L('রবিবার', 'Sunday'), L('সোমবার', 'Monday'), L('মঙ্গলবার', 'Tuesday'), L('বুধবার', 'Wednesday'), L('বৃহস্পতিবার', 'Thursday')];
    const routine = [
      [L('ভোর ৫:৩০ - ৭:০০', '5:30 - 7:00 AM'), L('ফজর ও সবক শোনানো', 'Fajr & new lesson recitation')],
      [L('৭:০০ - ৮:০০', '7:00 - 8:00 AM'), L('নাস্তা ও বিশ্রাম', 'Breakfast & rest')],
      [L('৮:০০ - ১১:০০', '8:00 - 11:00 AM'), L('সাতসবক ও আমুখতা', 'Sabaki & Amukhta revision')],
      [L('১১:০০ - ১:০০', '11:00 AM - 1:00 PM'), L('জেনারেল ক্লাস (বাংলা, ইংরেজি, গণিত)', 'General classes (Bangla, English, Maths)')],
      [L('১:০০ - ৩:০০', '1:00 - 3:00 PM'), L('যোহর, খাবার ও বিশ্রাম', 'Zuhr, lunch & rest')],
      [L('৩:০০ - ৫:০০', '3:00 - 5:00 PM'), L('আসর ও পরের দিনের সবক তৈরি', 'Asr & preparing next lesson')],
      [L('মাগরিব - এশা', 'Maghrib - Isha'), L('তিলাওয়াত ও তাজবীদ মশক', 'Recitation & Tajweed practice')]
    ];
    const cal = [
      [L('জানুয়ারি', 'January'), L('নতুন শিক্ষাবর্ষ শুরু, ওরিয়েন্টেশন', 'New session begins, orientation')],
      [L('মার্চ', 'March'), L('রমযান উপলক্ষে বিশেষ তারাবীহ ও খতম', 'Ramadan Taraweeh & Khatm programme')],
      [L('মে', 'May'), L('প্রথম সাময়িক পরীক্ষা', 'First term exam')],
      [L('আগস্ট', 'August'), L('দ্বিতীয় সাময়িক পরীক্ষা ও হিফয প্রতিযোগিতা', 'Second term exam & Hifz competition')],
      [L('নভেম্বর', 'November'), L('বার্ষিক পরীক্ষা', 'Annual exam')],
      [L('ডিসেম্বর', 'December'), L('ফলাফল, বার্ষিক মাহফিল ও পুরস্কার বিতরণী, ভর্তি', 'Results, annual gathering & prize giving, admission')]
    ];
    return banner(L('একাডেমিক', 'Academic')) + `
    <section class="section" id="routine"><div class="container" style="max-width:960px">${head(L('দৈনিক ক্লাস রুটিন (হিফয বিভাগ)', 'Daily Class Routine (Hifz)'), L(`${days[0]} থেকে ${days[5]}, শুক্রবার সাপ্তাহিক ছুটি`, `${days[0]} to ${days[5]}, Friday weekly holiday`))}
      ${table([L('সময়', 'Time'), L('কার্যক্রম', 'Activity')], routine.map(r => [`<b>${r[0]}</b>`, r[1]]))}</div></section>
    <section class="section alt" id="calendar"><div class="container" style="max-width:960px">${head(L('একাডেমিক ক্যালেন্ডার ২০২৭', 'Academic Calendar 2027'))}
      <div class="grid g3">${cal.map(r => `<div class="card"><div class="eyebrow">${ic('calendar')} ${r[0]}</div><p>${r[1]}</p></div>`).join('')}</div></div></section>
    <section class="section" id="syllabus"><div class="container" style="max-width:960px">${head(L('সিলেবাস', 'Syllabus'))}
      ${table([t('dept'), L('কুরআন', 'Quran'), L('জেনারেল', 'General')], D().departments.map((d, i) => [`<b>${esc(c(d.name))}</b>`, esc(c(d.note)), i < 2 ? L('বাংলা, ইংরেজি, গণিত, আরবি বর্ণমালা', 'Bangla, English, Maths, Arabic letters') : L('বাংলা, ইংরেজি, গণিত, সাধারণ জ্ঞান', 'Bangla, English, Maths, General knowledge')]))}
      <div class="center" style="margin-top:20px"><a href="#" class="btn btn-ghost" onclick="App.toast('${L('ডেমো: আসল সাইটে PDF ডাউনলোড হবে', 'Demo: the real site will download a PDF')}');return false">${ic('download')} ${L('সিলেবাস PDF ডাউনলোড', 'Download syllabus PDF')}</a></div></div></section>`;
  };

  /* ---------- Co-Curriculum ---------- */
  App.pages['co-curriculum'] = () => {
    const items = [
      ['musabaqah', 'trophy', 'trophy', L('হিফয প্রতিযোগিতা (মুসাবাকাহ)', 'Hifz Competition (Musabaqah)'), L('মাদরাসার অভ্যন্তরীণ মাসিক প্রতিযোগিতা আর জেলা, বিভাগ ও জাতীয় পর্যায়ের প্রতিযোগিতায় নিয়মিত অংশগ্রহণ। আমাদের শিক্ষার্থীরা স্বর্ণপদক অর্জন করেছে।', 'Monthly in-house contests and regular participation at district, divisional and national levels. Our students have won gold medals.')],
      ['sports', 'sun', 'students', L('খেলাধুলা ও শরীরচর্চা', 'Sports & Fitness'), L('প্রতিদিন বিকেলে নিয়ন্ত্রিত খেলাধুলা, বার্ষিক ক্রীড়া প্রতিযোগিতা আর শরীরচর্চার ব্যবস্থা।', 'Supervised games every afternoon, an annual sports day and physical exercise.')],
      ['events', 'star', 'lantern', L('মাহফিল ও অনুষ্ঠান', 'Events & Programmes'), L('বার্ষিক মাহফিল, হিফয সমাপনী (দস্তারবন্দি), পুরস্কার বিতরণী, জাতীয় দিবস উদযাপন।', 'Annual gathering, Hifz completion (Dastarbandi), prize giving and national day celebrations.')],
      ['debate', 'microphone', 'book', L('বক্তৃতা ও হামদ-নাত', 'Speech & Nasheed'), L('সাপ্তাহিক সাহিত্য সভায় বাংলা ও আরবি বক্তৃতা, হামদ-নাত ও কুইজ প্রতিযোগিতা।', 'Weekly literary sessions with Bangla and Arabic speeches, nasheed and quizzes.')]
    ];
    return banner(L('সহশিক্ষা কার্যক্রম', 'Co-Curricular Activities')) + `<section class="section"><div class="container"><div class="stack" style="gap:22px">${items.map((x, i) => `<div class="card split dept-row" id="${x[0]}" style="grid-template-columns:${i % 2 ? '1fr 300px' : '300px 1fr'};gap:28px;padding:22px"><img src="${Art.make(i + 2, x[2], x[3])}" alt="" style="border-radius:14px;${i % 2 ? 'order:2' : ''}"><div><div class="eyebrow">${ic(x[1])} ${L('সহশিক্ষা', 'Co-curriculum')}</div><h2>${x[3]}</h2><p>${x[4]}</p></div></div>`).join('')}</div></div></section>`;
  };

  /* ---------- Laboratory ---------- */
  App.pages.laboratory = () => {
    const labs = [
      ['computer', 'monitor', L('কম্পিউটার ল্যাব', 'Computer Lab'), L('শিক্ষার্থীদের জন্য কম্পিউটার, টাইপিং, ইন্টারনেটের নিরাপদ ব্যবহার আর বেসিক অফিস অ্যাপ্লিকেশন শেখানো হয়।', 'Students learn computers, typing, safe internet use and basic office applications.'), L('১০টি কম্পিউটার · মাল্টিমিডিয়া প্রজেক্টর', '10 computers · multimedia projector')],
      ['science', 'seedling', L('বিজ্ঞান ল্যাব', 'Science Lab'), L('৬ষ্ঠ থেকে ৮ম শ্রেণির জন্য হাতে-কলমে বিজ্ঞান শিক্ষার ছোট পরীক্ষাগার।', 'A small lab for hands-on science for classes 6 to 8.'), L('মাইক্রোস্কোপ · মডেল · চার্ট', 'Microscope · models · charts')],
      ['library', 'book', L('লাইব্রেরি', 'Library'), L('তাফসীর, হাদীস, সীরাত, ইসলামি সাহিত্য আর পাঠ্যবইয়ের সমৃদ্ধ সংগ্রহ। শিক্ষার্থীরা বই ইস্যু করে বাসায় নিতে পারে।', 'A rich collection of Tafsir, Hadith, Seerah, Islamic literature and textbooks. Students can borrow books.'), L('১৫০০+ বই · পড়ার কক্ষ', '1500+ books · reading room')]
    ];
    return banner(L('ল্যাবরেটরি ও লাইব্রেরি', 'Laboratory & Library')) + `<section class="section"><div class="container"><div class="grid g3">${labs.map((x, i) => `<div class="card" id="${x[0]}" style="padding:0;overflow:hidden"><img src="${Art.make(i + 1, ['mosque', 'lantern', 'book'][i], x[2])}" alt=""><div style="padding:22px"><h3 style="font-family:var(--head);color:var(--green-dark)">${ic(x[1])} ${x[2]}</h3><p class="muted" style="margin:8px 0 12px">${x[3]}</p><span class="tag gold">${x[4]}</span></div></div>`).join('')}</div></div></section>`;
  };

  /* ---------- Result (public search) ---------- */
  App.pages.result = () => {
    const exams = (D().results[D().users.student[0].id] || []).map((r, i) => [i, c(r.exam)]);
    App.onReady(() => {
      const f = document.getElementById('resForm');
      f.onsubmit = e => {
        e.preventDefault();
        const out = document.getElementById('resOut');
        const id = f.sid.value.trim().toUpperCase();
        const st = D().users.student.find(x => x.id.toUpperCase() === id && String(x.roll) === String(+f.roll.value));
        if (!st) { out.innerHTML = `<div class="card center"><p class="err">${L('এই আইডি ও রোলে কোনো শিক্ষার্থী পাওয়া যায়নি।', 'No student found with this ID and roll.')}</p></div>`; return; }
        const r = (D().results[st.id] || [])[f.exam.value];
        if (!r || !r.published) { out.innerHTML = `<div class="card center"><p>${ic('clock')} ${t('notPublished')}</p></div>`; return; }
        const tot = r.subjects.reduce((a, x) => a + x.marks, 0), full = r.subjects.reduce((a, x) => a + x.full, 0), pc = Math.round(tot * 100 / full);
        const g = p => p >= 80 ? 'A+' : p >= 70 ? 'A' : p >= 60 ? 'A-' : p >= 50 ? 'B' : p >= 40 ? 'C' : p >= 33 ? 'D' : 'F';
        out.innerHTML = `<div class="form-card"><div class="toolbar" style="justify-content:space-between;margin-bottom:14px"><div><h3 style="font-family:var(--head);color:var(--green-dark)">${esc(c(st.name))}</h3><span class="tag green">${st.id}</span> <span class="tag gold">${esc(c(st.cls))} · ${t('roll')} ${n(st.roll)}</span></div><button class="btn btn-ghost btn-sm no-print" onclick="window.print()">${ic('printer')} ${t('print')}</button></div><p class="muted" style="margin-bottom:10px">${esc(c(r.exam))}</p>
          ${table([t('subject'), t('full'), t('marks'), t('grade')], [...r.subjects.map(x => [esc(c(x.name)), n(x.full), `<b>${n(x.marks)}</b>`, `<span class="tag green">${g(Math.round(x.marks * 100 / x.full))}</span>`]), [`<b>${t('total')}</b>`, n(full), `<b>${n(tot)}</b>`, `<b>${g(pc)}</b> (${n(pc)}%)`]])}</div>`;
      };
    });
    return banner(L('ফলাফল', 'Result')) + `<section class="section alt"><div class="container" style="max-width:860px">
      <form class="form-card" id="resForm"><h3 style="font-family:var(--head);color:var(--green-dark);margin-bottom:14px">${ic('file')} ${L('পরীক্ষার ফলাফল খুঁজুন', 'Find exam result')}</h3>
        <div class="form-grid"><div class="field"><label>${t('exam')}</label><select name="exam">${exams.map(([i, l]) => `<option value="${i}" ${i === 1 ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select></div>
        <div class="field"><label>${L('শিক্ষার্থী আইডি', 'Student ID')}</label><input name="sid" required placeholder="S-2026-001"></div>
        <div class="field"><label>${t('roll')}</label><input name="roll" required inputmode="numeric" placeholder="1"></div>
        <div class="field"><label>&nbsp;</label><button class="btn btn-green btn-block">${ic('file')} ${L('ফলাফল দেখুন', 'View result')}</button></div></div>
        <div class="demo-box" style="margin-top:14px">${L('ডেমো: আইডি', 'Demo: ID')} <code>S-2026-001</code> · ${t('roll')} <code>1</code></div></form>
      <div id="resOut" style="margin-top:22px"></div></div></section>`;
  };

  /* ---------- Fees Payment ---------- */
  /* Demo bridge: the website and the management software run on the same address, so a payment made here is
     dropped into a shared "inbox" that the software reads; the director or office then confirms it.
     With a real server both will simply use the same database. */
  const inbox = () => { try { return JSON.parse(localStorage.getItem('fqm_inbox') || '[]'); } catch (e) { return []; } };
  App.sendToOffice = ev => { const b = inbox(); b.push(ev); localStorage.setItem('fqm_inbox', JSON.stringify(b)); };
  const MBN = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];
  const MEN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  /* find a student in the management software's data (IDs like FQ-26-001) and their unpaid months */
  const mgmtStudent = id => {
    let m; try { m = JSON.parse(localStorage.getItem('fqm_db_v1') || 'null'); } catch (e) { m = null; }
    if (!m || !m.students) return null;
    const s = m.students.find(x => x.id.toUpperCase() === id && x.status === 'active'); if (!s) return null;
    const paid = new Set(m.income.filter(x => x.src === 'tuition' && x.sid === s.id).map(x => x.month));
    const waiting = new Set([...(m.online || []).filter(x => x.status === 'pending' && x.sid === s.id), ...inbox().filter(x => x.sid === s.id)].map(x => x.month));
    const now = DB.today().slice(0, 7); const Y = now.slice(0, 4); const dues = [];
    for (let i = 1; i <= 12; i++) { const k = Y + '-' + String(i).padStart(2, '0'); if (k > now) break; if (k < s.admitted.slice(0, 7) || paid.has(k) || waiting.has(k)) continue; dues.push({ key: k, month: { bn: MBN[i - 1] + ' ' + n(Y), en: MEN[i - 1] + ' ' + Y }, amount: s.fee }); }
    const grp = s.dept === 'general' ? { bn: 'জেনারেল', en: 'General' } : { bn: { hifz: 'হিফয', nazera: 'নাযেরা', prehifz: 'প্রি-হিফয' }[s.dept], en: { hifz: 'Hifz', nazera: 'Nazera', prehifz: 'Pre-Hifz' }[s.dept] };
    return { id: s.id, mgmt: true, name: { bn: s.name, en: s.nameEn }, cls: grp, roll: s.roll, dues };
  };
  App.pages['fee-payment'] = () => {
    App.onReady(() => {
      const f = document.getElementById('payForm'), info = document.getElementById('payInfo');
      const lookup = () => {
        const id = f.sid.value.trim().toUpperCase();
        let st = D().users.student.find(x => x.id.toUpperCase() === id);
        if (st) st = { ...st, dues: (D().payments[st.id] || []).map((p, i) => ({ ...p, i })).filter(p => p.status === 'due') };
        else st = mgmtStudent(id);
        const sel = f.month; sel.innerHTML = '';
        if (!st) { info.innerHTML = ''; sel.innerHTML = `<option value="">—</option>`; f.amount.value = ''; return null; }
        info.innerHTML = `<b>${esc(c(st.name))}</b> · ${esc(c(st.cls))} · ${t('roll')} ${n(st.roll)}`;
        sel.innerHTML = st.dues.length ? st.dues.map((p, j) => `<option value="${j}" data-amt="${p.amount}">${esc(c(p.month))} (৳${n(p.amount)})</option>`).join('') : `<option value="">${L('কোনো বকেয়া নেই', 'No dues')}</option>`;
        f.amount.value = st.dues.length ? st.dues[0].amount : '';
        return st;
      };
      f.sid.oninput = lookup; f.month.onchange = () => { const o = f.month.selectedOptions[0]; f.amount.value = o && o.dataset.amt || ''; };
      f.onsubmit = e => {
        e.preventDefault(); const st = lookup();
        if (!st) return App.toast(L('সঠিক শিক্ষার্থী আইডি দিন', 'Enter a valid student ID'));
        if (f.month.value === '') return App.toast(L('কোনো বকেয়া নেই', 'No dues'));
        const p = st.dues[+f.month.value];
        if (!st.mgmt) { const w = D().payments[st.id][p.i]; w.status = 'paid'; w.date = DB.today(); DB.save(); }
        const trx = 'TRX' + Date.now().toString(36).toUpperCase();
        App.sendToOffice({ id: 'W' + Date.now().toString(36), type: 'fee', ts: Date.now(), sid: st.id, name: c(st.name), cls: c(st.cls), month: p.key, monthLabel: c(p.month), amount: p.amount, method: f.method.value, trx });
        document.getElementById('payBox').innerHTML = `<div class="success">${ic('check')}<h3>${L('পেমেন্ট সফল হয়েছে (ডেমো)', 'Payment successful (demo)')}</h3><p class="muted">${esc(c(st.name))} · ${esc(c(p.month))} · ৳${n(p.amount)} · ${f.method.value}</p><p class="small muted">${L('ট্রানজেকশন আইডি', 'Transaction ID')}: <b>${trx}</b></p><p class="small muted">${L('মাদরাসা অফিস যাচাই করলেই আপনার বেতন জমা হয়ে যাবে।', 'Your fee is recorded as soon as the madrasa office confirms it.')}</p><div class="toolbar" style="justify-content:center;margin-top:14px"><button class="btn btn-ghost btn-sm" onclick="window.print()">${ic('printer')} ${L('রসিদ প্রিন্ট', 'Print receipt')}</button><a class="btn btn-green btn-sm" href="#/fee-payment" onclick="setTimeout(()=>App.rerender(),0)">${L('আরেকটি পেমেন্ট', 'Another payment')}</a></div></div>`;
      };
      lookup();
    });
    const m = (v, label, color) => `<label class="pay-opt"><input type="radio" name="method" value="${v}" ${v === 'bKash' ? 'checked' : ''}><span style="--pc:${color}">${label}</span></label>`;
    return banner(L('অনলাইনে ফি পরিশোধ', 'Online Fees Payment')) + `<section class="section alt"><div class="container" style="max-width:760px">
      <div class="form-card" id="payBox"><form id="payForm" class="stack">
        <h3 style="font-family:var(--head);color:var(--green-dark)">${ic('wallet')} ${L('মাসিক বেতন ও ফি পরিশোধ', 'Pay monthly tuition & fees')}</h3>
        <div class="field"><label>${L('শিক্ষার্থী আইডি', 'Student ID')} <span class="req">*</span></label><input name="sid" required placeholder="S-2026-001"><small class="muted" id="payInfo"></small></div>
        <div class="form-grid"><div class="field"><label>${t('month')}</label><select name="month"></select></div><div class="field"><label>${t('amount')} (৳)</label><input name="amount" readonly></div></div>
        <div class="field"><label>${L('পেমেন্ট মাধ্যম', 'Payment method')}</label><div class="pay-opts">${m('bKash', 'bKash', '#e2136e')}${m('Nagad', 'Nagad', '#f7941d')}${m('Rocket', 'Rocket', '#8c3494')}</div></div>
        <button class="btn btn-green btn-block">${ic('lock')} ${L('পেমেন্ট করুন', 'Pay now')}</button>
        <div class="demo-box">${L('ডেমো: আইডি', 'Demo: ID')} <code>S-2026-001</code> ${L('বা ম্যানেজমেন্ট সফটওয়্যারের যেকোনো আইডি, যেমন', 'or any management-software ID, e.g.')} <code>FQ-26-001</code>. ${L('আসল সাইটে এখানে bKash/Nagad পেমেন্ট গেটওয়ে যুক্ত হবে।', 'On the real site this connects to the bKash/Nagad payment gateway.')}</div>
      </form></div></div></section>`;
  };
})();
