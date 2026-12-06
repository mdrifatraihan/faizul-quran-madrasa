/* Operations: food store, guardian SMS, activity log, users & access */
(function () {
  const st = (M.ui = M.ui || {});

  /* ================= FOOD STORE ================= */
  M.views.store = {
    render() {
      const items = M.db.store; const low = items.filter((x) => x.stock <= x.min);
      const value = M.sum(items, (x) => x.stock * x.price);
      const riceOut = M.db.stockLog.filter((x) => x.item === 'rice' && x.type === 'out'); const perDay = riceOut.length ? M.sum(riceOut, (x) => x.qty) / riceOut.length : 15;
      const rice = items.find((x) => x.id === 'rice');
      return `<div class="page-head"><div><h2>${T('খাদ্য ভাণ্ডার (স্টোর)', 'Food store')}</h2><p>${T('বোর্ডিংয়ের মজুদ, দৈনিক ব্যবহার ও কম মজুদের সতর্কতা', 'Boarding stock, daily use and low-stock alerts')}</p></div><div class="gap">${M.exportBtns('stTbl')}<button class="btn ghost" id="useBtn">${ic('trendDown')} ${T('দৈনিক ব্যবহার', 'Daily use')}</button><button class="btn" id="inBtn">${ic('plus')} ${T('মাল গ্রহণ', 'Stock in')}</button></div></div>
        <div class="grid g4 mb">${M.kpi('box', T('মোট পণ্য', 'Items'), num(items.length), '', 'green')}${M.kpi('wallet', T('মজুদের মূল্য', 'Stock value'), tk(value), '', 'blue')}${M.kpi('alert', T('কম মজুদ', 'Low stock'), num(low.length), low.map((x) => nm(x)).join(', '), 'red')}${M.kpi('clock', T('চাল চলবে আরও', 'Rice lasts'), N(Math.floor(rice.stock / perDay)) + T(' দিন', ' days'), `${T('দৈনিক', 'daily')} ~${N(Math.round(perDay))} ${T('কেজি', 'kg')}`, 'gold')}</div>
        ${low.length ? `<div class="alert a-amber mb">${ic('alert')}<div><b>${T('কেনার তালিকা', 'Shopping list')}: ${low.map((x) => `${nm(x)} (${T('কমপক্ষে', 'need')} ${N(x.min * 2 - x.stock)} ${T(x.unit, x.unitEn)})`).join(', ')}</b></div></div>` : ''}
        <div class="grid g-2-1"><div class="card" id="stTbl" data-name="store" data-title="${T('খাদ্য ভাণ্ডার', 'Food store')}">${M.table([{ h: T('পণ্য', 'Item') }, { h: T('মজুদ', 'Stock') }, { h: T('সর্বনিম্ন', 'Min.'), a: 'r' }, { h: T('দর', 'Rate'), a: 'r' }, { h: T('মূল্য', 'Value'), a: 'r' }, { h: T('অবস্থা', 'Status'), a: 'c' }], items.map((x) => { const p = Math.min(100, (x.stock / (x.min * 2.5)) * 100); const lo = x.stock <= x.min; return `<tr><td><b>${esc(nm(x))}</b></td><td style="min-width:140px"><div class="gap" style="flex-wrap:nowrap"><b class="num nowrap">${N(x.stock)} ${T(x.unit, x.unitEn)}</b>${M.bar(p, lo ? 'red' : p < 55 ? 'amber' : '')}</div></td><td class="r num">${N(x.min)}</td><td class="r num">${tk(x.price)}</td><td class="r num">${tk(x.stock * x.price)}</td><td class="c">${lo ? `<span class="badge b-red">${T('কম', 'Low')}</span>` : `<span class="badge b-green">${T('পর্যাপ্ত', 'OK')}</span>`}</td></tr>`; }))}</div>
          ${M.card(T('সাম্প্রতিক মজুদ আদান-প্রদান', 'Recent stock movement'), `<div class="list">${M.db.stockLog.slice(-12).reverse().map((l) => { const it = items.find((x) => x.id === l.item); return `<div class="li"><div class="li-ic" style="background:${l.type === 'in' ? 'var(--green-3)' : 'var(--gold-soft)'};color:${l.type === 'in' ? 'var(--green)' : '#9a7b12'}">${ic(l.type === 'in' ? 'plus' : 'trendDown')}</div><div class="grow"><b>${esc(nm(it))} ${l.type === 'in' ? '+' : '−'}${N(l.qty)} ${T(it.unit, it.unitEn)}</b><small>${esc(T(l.note, l.noteEn))} · ${fmtDate(l.date)}</small></div></div>`; }).join('')}</div>`, { icon: 'activity', flush: true })}</div>`;
    },
    bind() {
      const form = (type) => {
        M.modal(type === 'in' ? T('মাল গ্রহণ (ক্রয়)', 'Stock in (purchase)') : T('দৈনিক ব্যবহার', 'Daily use'), `<form id="stF" class="form-grid"><div class="field full"><label>${T('পণ্য', 'Item')}</label><select class="inp" name="item">${M.db.store.map((x) => `<option value="${x.id}">${esc(nm(x))} (${N(x.stock)} ${T(x.unit, x.unitEn)})</option>`).join('')}</select></div><div class="field"><label>${T('পরিমাণ', 'Quantity')}</label><input class="inp" type="number" name="qty" required></div>${type === 'in' ? `<div class="field"><label>${T('দর (৳/একক)', 'Rate (৳/unit)')}</label><input class="inp" type="number" name="price"></div><label class="full gap small"><input type="checkbox" name="exp" checked> ${T('খাদ্য ব্যয় হিসেবে হিসাবে যোগ করুন', 'Also add as a food expense')}</label>` : `<div class="field"><label>${T('উদ্দেশ্য', 'Purpose')}</label><input class="inp" name="note" value="${T('দৈনিক রান্না', 'Daily cooking')}"></div>`}</form>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="stSave">${T('সংরক্ষণ', 'Save')}</button>`);
        const f = $('#stF'); const sync = () => { if (f.price) f.price.value = M.db.store.find((x) => x.id === f.item.value).price; }; f.item.onchange = sync; sync();
        $('#stSave').onclick = () => {
          const v = Object.fromEntries(new FormData(f)); const it = M.db.store.find((x) => x.id === v.item); const q = +v.qty; if (!q) return;
          if (type === 'out' && q > it.stock) return M.toast(T('মজুদের চেয়ে বেশি', 'More than in stock'));
          it.stock += type === 'in' ? q : -q; if (v.price) it.price = +v.price;
          M.db.stockLog.push({ id: M.uid('SL'), date: M.today(), item: it.id, type, qty: q, note: type === 'in' ? 'বাজার থেকে ক্রয়' : v.note, noteEn: type === 'in' ? 'Purchased' : v.note });
          if (type === 'in' && v.exp) M.db.expense.push({ id: M.uid('E'), date: M.today(), head: 'food', sub: { rice: 'rice', dal: 'dal', oil: 'oil', egg: 'milk', gas: 'fuel', spice: 'spice' }[it.id] || 'veg', amount: q * it.price, note: `${it.name} ${q} ${it.unit} ক্রয়`, noteEn: `${it.nameEn} ${q} ${it.unitEn} purchased`, vno: M.nextNo('VR'), by: M.user.u });
          M.log(`${type === 'in' ? 'মাল গ্রহণ' : 'ব্যবহার'}: ${it.name} ${q} ${it.unit}`, `${type === 'in' ? 'Stock in' : 'Used'}: ${it.nameEn} ${q} ${it.unitEn}`, 'box'); M.close(); M.refresh(); M.toast(T('সংরক্ষিত হয়েছে', 'Saved'));
        };
      };
      $('#inBtn').onclick = () => form('in'); $('#useBtn').onclick = () => form('out');
    },
  };

  /* ================= SMS ================= */
  const TYPES = { due: [T('বকেয়া', 'Dues'), 'b-red'], absent: [T('অনুপস্থিতি', 'Absence'), 'b-amber'], result: [T('ফলাফল', 'Result'), 'b-blue'], notice: [T('নোটিশ', 'Notice'), 'b-green'] };
  M.views.sms = {
    render() {
      const f = st.sms || (st.sms = { type: 'all' });
      const TY = { due: [T('বকেয়া', 'Dues'), 'b-red'], absent: [T('অনুপস্থিতি', 'Absence'), 'b-amber'], result: [T('ফলাফল', 'Result'), 'b-blue'], notice: [T('নোটিশ', 'Notice'), 'b-green'] }; void TYPES;
      const list = M.db.sms.filter((x) => f.type === 'all' || x.type === f.type).slice(0, 60);
      const today = M.db.sms.filter((x) => M.iso(new Date(x.ts)) === M.today()).length;
      return `<div class="page-head"><div><h2>${T('অভিভাবক SMS', 'Guardian SMS')}</h2><p>${T('নোটিশ, বকেয়া, অনুপস্থিতি ও ফলাফল: সব SMS এর রেকর্ড', 'Notices, dues, absence and results: a record of every SMS')}</p></div><button class="btn" id="newSms">${ic('send')} ${T('নতুন SMS', 'New SMS')}</button></div>
        <div class="grid g4 mb">${M.kpi('msg', T('SMS ব্যালেন্স', 'SMS balance'), num(M.db.smsBalance), T('টি বাকি', 'left'), 'green')}${M.kpi('send', T('আজ পাঠানো', 'Sent today'), num(today), '', 'blue')}${M.kpi('check', T('ডেলিভারি হার', 'Delivery rate'), pct((M.db.sms.filter((x) => x.status === 'delivered').length / M.db.sms.length) * 100), '', 'gold')}${M.kpi('users', T('অভিভাবকের নম্বর', 'Guardian numbers'), num(M.db.students.filter((s) => s.status === 'active').length), '', 'violet')}</div>
        <div class="seg mb">${[['all', T('সব', 'All')], ...Object.entries(TY).map(([k, v]) => [k, v[0]])].map(([k, l]) => `<button data-sty="${k}" class="${f.type === k ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="card">${M.table([{ h: T('সময়', 'Time') }, { h: T('প্রাপক', 'To') }, { h: T('ধরন', 'Type') }, { h: T('বার্তা', 'Message') }, { h: T('অবস্থা', 'Status'), a: 'c' }], list.map((x) => `<tr><td class="nowrap small">${fmtDate(M.iso(new Date(x.ts)))}<div class="muted">${fmtTime(x.ts)}</div></td><td class="nowrap"><b style="font-weight:600">${esc(M.lang === 'bn' ? x.to : x.toEn || x.to)}</b><div class="small muted num">${N(x.phone)}</div></td><td><span class="badge ${TY[x.type][1]}">${TY[x.type][0]}</span></td><td class="small" style="max-width:420px">${esc(x.text)}</td><td class="c">${x.status === 'delivered' ? `<span class="badge b-green">${ic('check')} ${T('পৌঁছেছে', 'Delivered')}</span>` : `<span class="badge b-red">${T('ব্যর্থ', 'Failed')}</span>`}</td></tr>`))}</div>`;
    },
    bind() {
      $$('[data-sty]').forEach((b) => (b.onclick = () => { st.sms.type = b.dataset.sty; M.refresh(); }));
      $('#newSms').onclick = () => {
        const groups = [['all', T('সকল অভিভাবক', 'All guardians')], ['hifz', T('হিফয বিভাগ', 'Hifz dept')], ['nazera', T('নাযেরা', 'Nazera')], ['prehifz', T('প্রি-হিফয', 'Pre-Hifz')], ['general', T('জেনারেল বিভাগ', 'General dept')], ['dues', T('শুধু বকেয়াদার', 'Only those with dues')]];
        const tpl = [['notice', 'আগামী [তারিখ] থেকে বার্ষিক পরীক্ষা শুরু। প্রবেশপত্র অফিস থেকে সংগ্রহ করুন। -ফাইযুল কুরআন মাদরাসা'], ['notice', 'আগামীকাল মাদরাসা বন্ধ থাকবে। -ফাইযুল কুরআন মাদরাসা'], ['notice', 'অভিভাবক সমাবেশ আগামী শুক্রবার বাদ জুমা। সবাইকে উপস্থিত থাকার অনুরোধ। -ফাইযুল কুরআন মাদরাসা']];
        M.modal(T('নতুন SMS পাঠান', 'Send new SMS'), `<form id="smsF" class="form-grid" style="grid-template-columns:1fr"><div class="field"><label>${T('প্রাপক', 'Recipients')}</label><select class="inp" name="g">${groups.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div><div class="field"><label>${T('টেমপ্লেট', 'Template')}</label><div class="chips">${tpl.map((t, i) => `<button type="button" class="chip" data-tpl="${i}">${T('টেমপ্লেট', 'Template')} ${N(i + 1)}</button>`).join('')}</div></div><div class="field"><label>${T('বার্তা', 'Message')}</label><textarea class="inp" name="text" required>${tpl[0][1]}</textarea><small class="muted" id="smsCnt"></small></div></form>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="smsGo">${ic('send')} ${T('পাঠান', 'Send')}</button>`);
        const f = $('#smsF'); const rec = () => { const g = f.g.value; return g === 'dues' ? M.dues().map((d) => d.s) : M.db.students.filter((s) => s.status === 'active' && (g === 'all' || s.dept === g)); };
        const cnt = () => { const n = rec().length; const parts = Math.ceil(f.text.value.length / 70) || 1; $('#smsCnt').textContent = `${N(f.text.value.length)} ${T('অক্ষর', 'chars')} · ${N(parts)} ${T('অংশ', 'part')} · ${N(n)} ${T('জন প্রাপক', 'recipients')} · ${T('খরচ হবে', 'uses')} ${N(n * parts)} SMS`; };
        f.g.onchange = cnt; f.text.oninput = cnt; cnt();
        $$('[data-tpl]').forEach((b) => (b.onclick = () => { f.text.value = tpl[+b.dataset.tpl][1]; cnt(); }));
        $('#smsGo').onclick = () => { const r = rec(); const text = f.text.value; if (!text.trim()) return; r.forEach((s, i) => M.db.sms.unshift({ id: M.uid('S'), ts: Date.now() - i, type: f.g.value === 'dues' ? 'due' : 'notice', to: s.father, toEn: s.fatherEn, phone: s.phone, text, status: Math.random() < 0.97 ? 'delivered' : 'failed' })); M.db.smsBalance -= r.length * (Math.ceil(text.length / 70) || 1); M.log(`SMS পাঠানো: ${N(r.length)} জন অভিভাবক`, `SMS sent to ${r.length} guardians`, 'msg'); M.close(); M.refresh(); M.toast(T(`${N(r.length)}টি SMS পাঠানো হয়েছে`, `${r.length} SMS sent`)); };
      };
    },
  };

  /* ================= ACTIVITY ================= */
  M.views.activity = {
    render() {
      const f = st.act || (st.act = { u: 'all' });
      const list = M.db.activity.filter((a) => f.u === 'all' || a.user === f.u);
      return `<div class="page-head"><div><h2>${T('কার্যক্রম লগ', 'Activity log')}</h2><p>${T('কে, কখন, কী করেছেন: স্বচ্ছতার জন্য প্রতিটি পরিবর্তনের রেকর্ড', 'Who did what and when: every change is recorded')}</p></div><div class="gap"><select class="inp sm" id="actU" style="width:auto"><option value="all">${T('সব ব্যবহারকারী', 'All users')}</option>${M.db.users.map((u) => `<option value="${u.u}" ${f.u === u.u ? 'selected' : ''}>${esc(nm(u))} (${roleName(u.role)})</option>`).join('')}</select>${M.exportBtns('actTbl')}</div></div>
        <div class="card" id="actTbl" data-name="activity" data-title="${T('কার্যক্রম লগ', 'Activity log')}">${M.table([{ h: T('সময়', 'Time') }, { h: T('ব্যবহারকারী', 'User') }, { h: T('কাজ', 'Action') }], list.slice(0, 100).map((a) => { const u = M.db.users.find((x) => x.u === a.user); return `<tr><td class="nowrap small">${fmtDate(M.iso(new Date(a.ts)))} · ${fmtTime(a.ts)}<div class="muted">${ago(a.ts)}</div></td><td>${u ? `<div class="who">${avatar(u)}<div><b>${esc(nm(u))}</b><small>${roleName(u.role)}</small></div></div>` : a.user}</td><td><span class="gap" style="gap:8px;flex-wrap:nowrap"><span style="color:var(--green)">${ic(a.icon)}</span>${esc(T(a.bn, a.en))}</span></td></tr>`; }))}</div>`;
    },
    bind() { $('#actU').onchange = (e) => { st.act.u = e.target.value; M.refresh(); }; },
  };

  /* ================= USERS & ACCESS ================= */
  M.views.access = {
    render() {
      const roles = ['accountant', 'hifz', 'general', 'office'];
      const mods = M.MODULES.filter((m) => m.k !== 'access' && m.k !== 'dashboard');
      return `<div class="page-head"><div><h2>${T('ব্যবহারকারী ও অনুমতি', 'Users & access')}</h2><p>${T('পরিচালক ঠিক করবেন কে কোন অংশ দেখতে ও ব্যবহার করতে পারবেন', 'The director decides who can see and use each part')}</p></div></div>
        <div class="grid g-1-2 mb">
          ${M.card(T('ব্যবহারকারী', 'Users'), `<div class="list">${M.db.users.map((u) => `<div class="li" style="padding:10px 0"><span class="av" style="background:${M.ROLES[u.role].color}">${ic(M.ROLES[u.role].icon)}</span><div class="grow"><b>${esc(nm(u))}</b><small>${roleName(u.role)} · ${T('আইডি', 'ID')}: <b>${u.u}</b></small></div>${u.role === 'director' ? `<span class="badge b-gold">${T('পূর্ণ অ্যাক্সেস', 'Full access')}</span>` : `<button class="btn ghost xs" data-pw="${u.u}">${ic('key')} ${T('পাসওয়ার্ড', 'Password')}</button>`}</div>`).join('')}</div>`, { icon: 'users' })}
          <div class="card"><div class="card-h"><h3>${ic('key')} ${T('মডিউল অনুমতি', 'Module permissions')}</h3><span class="sub">${T('পরিবর্তন সাথে সাথে কার্যকর হয়', 'Changes apply immediately')}</span></div><div class="card-b flush">${M.table([{ h: T('মডিউল', 'Module') }, ...roles.map((r) => ({ h: roleName(r).split(' (')[0].replace('বিভাগের ', ''), a: 'c' }))], mods.map((m) => `<tr><td class="nowrap"><span class="gap" style="gap:8px;flex-wrap:nowrap">${ic(m.icon)}${T(m.bn, m.en)}</span></td>${roles.map((r) => `<td class="c"><label class="sw"><input type="checkbox" data-perm="${r}" data-mod="${m.k}" ${M.db.perms[r].includes(m.k) ? 'checked' : ''}><span></span></label></td>`).join('')}</tr>`), { cls: 'perm' })}</div></div>
        </div>
        ${M.card(T('ডেমো সেটিংস', 'Demo settings'), `<div class="gap"><button class="btn danger" id="resetDemo">${ic('refresh')} ${T('ডেমো ডেটা রিসেট', 'Reset demo data')}</button><span class="small muted">${T('সব নমুনা তথ্য শুরুর অবস্থায় ফিরে যাবে। আসল সংস্করণে ডেটা নিরাপদ সার্ভারে থাকবে ও প্রতিদিন ব্যাকআপ হবে।', 'All sample data returns to its starting state. In production, data lives on a secure server with daily backups.')}</span></div>`, { icon: 'settings' })}`;
    },
    bind() {
      $$('[data-perm]').forEach((c) => (c.onchange = () => { const arr = M.db.perms[c.dataset.perm]; if (c.checked) arr.push(c.dataset.mod); else arr.splice(arr.indexOf(c.dataset.mod), 1); M.log(`অনুমতি ${c.checked ? 'চালু' : 'বন্ধ'}: ${roleName(c.dataset.perm)} → ${M.modName(c.dataset.mod)}`, `Access ${c.checked ? 'granted' : 'removed'}: ${roleName(c.dataset.perm)} → ${M.modName(c.dataset.mod)}`, 'key'); M.toast(T('অনুমতি হালনাগাদ হয়েছে', 'Permission updated')); }));
      $$('[data-pw]').forEach((b) => (b.onclick = () => { const u = M.db.users.find((x) => x.u === b.dataset.pw); M.modal(T('পাসওয়ার্ড পরিবর্তন', 'Change password') + ': ' + esc(nm(u)), `<div class="field"><label>${T('নতুন পাসওয়ার্ড', 'New password')}</label><input class="inp" id="npw" value="${esc(u.p)}"></div>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="pwSave">${T('সংরক্ষণ', 'Save')}</button>`); $('#pwSave').onclick = () => { u.p = $('#npw').value || u.p; M.log(`পাসওয়ার্ড পরিবর্তন: ${u.u}`, `Password changed: ${u.u}`, 'key'); M.close(); M.toast(T('পাসওয়ার্ড পরিবর্তন হয়েছে', 'Password changed')); }; }));
      $('#resetDemo').onclick = () => { M.modal(T('ডেমো ডেটা রিসেট করবেন?', 'Reset demo data?'), `<p>${T('এই ব্রাউজারে করা সব পরিবর্তন মুছে যাবে।', 'All changes made in this browser will be erased.')}</p>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn danger" id="rsGo">${T('রিসেট', 'Reset')}</button>`); $('#rsGo').onclick = () => { const u = M.user.u; M.reset(); localStorage.setItem('fqm_session', u); M.close(); M.route(); M.toast(T('ডেমো ডেটা রিসেট হয়েছে', 'Demo data reset')); }; };
    },
  };
})();
