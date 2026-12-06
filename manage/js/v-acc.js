/* Accounts: income, expense, head-wise report, budget sheet, dues, salary, donors */
(function () {
  const st = (M.ui = M.ui || {});
  const words = (n) => (M.lang === 'bn' ? tk(n) + ' টাকা মাত্র' : 'Taka ' + n.toLocaleString('en-IN') + ' only');

  M.receipt = (x) => {
    const s = x.sid && M.stuById(x.sid);
    M.print(`<div style="max-width:620px;margin:auto">${M.docHead(T('মানি রশিদ', 'Money receipt'))}
      <div class="doc-row"><div>${T('রশিদ নং', 'Receipt no.')}: <b>${x.rcpt}</b></div><div style="text-align:right">${T('তারিখ', 'Date')}: <b>${fmtDate(x.date)}</b></div></div>
      <table><tr><th style="width:38%">${T('প্রদানকারী', 'Received from')}</th><td>${esc(M.lang === 'bn' ? x.from : x.fromEn)}${s ? ` (${s.id}, ${groupName(s)})` : ''}</td></tr>
      <tr><th>${T('খাত', 'Head')}</th><td>${incName(x.src)}${x.month ? ' — ' + fmtMonth(x.month) : ''}${x.note ? ' — ' + esc(T(x.note, x.noteEn)) : ''}</td></tr>
      <tr><th>${T('টাকার পরিমাণ', 'Amount')}</th><td><b style="font-size:16px">${tk(x.amount)}</b></td></tr><tr><th>${T('কথায়', 'In words')}</th><td>${words(x.amount)}</td></tr>
      <tr><th>${T('পরিশোধের মাধ্যম', 'Paid via')}</th><td>${x.method || T('নগদ', 'Cash')}</td></tr></table>
      ${x.src === 'zakat' || x.src === 'donation' ? `<p style="margin-top:8px;font-style:italic">${T('জাযাকাল্লাহু খাইরান। আল্লাহ তাআলা আপনার দান কবুল করুন।', 'JazakAllahu khairan. May Allah accept your charity.')}</p>` : ''}
      <div class="doc-sign"><span>${T('গ্রহীতা (হিসাবরক্ষক)', 'Received by (Accountant)')}</span><span>${T('মুহতামিম', 'Director')}</span></div></div>`);
  };

  /* ================= INCOME ================= */
  M.views.income = {
    render() {
      const f = st.inc || (st.inc = { m: M.curMonth(), src: 'all', q: '', page: 1 });
      const all = M.incIn(f.m); const list = all.filter((x) => (f.src === 'all' || x.src === f.src) && (!f.q || (x.from + x.fromEn + x.rcpt).toLowerCase().includes(f.q.toLowerCase()))).slice().reverse();
      const per = 15; const pages = Math.max(1, Math.ceil(list.length / per)); f.page = Math.min(f.page, pages);
      const bySrc = Object.keys(M.INC).map((k) => ({ k, v: M.sum(all.filter((x) => x.src === k)) }));
      return `<div class="page-head"><div><h2>${T('আয়', 'Income')} · ${fmtMonth(f.m)}</h2><p>${T('উৎস অনুযায়ী সব আদায়, প্রতিটির প্রিন্টযোগ্য রশিদ', 'All collections by source, each with a printable receipt')}</p></div><div class="gap">${M.monthSelect(f.m)}<button class="btn" id="addInc">${ic('plus')} ${T('আয় / বেতন গ্রহণ', 'Receive payment')}</button></div></div>
        <div class="grid g4 mb">${M.kpi('trendUp', T('মোট আয়', 'Total income'), tk(M.sum(all)), `${N(all.length)} ${T('টি রশিদ', 'receipts')}`, 'green')}${M.kpi('gradcap', incName('tuition'), tk(bySrc[0].v), `${N(all.filter((x) => x.src === 'tuition').length)} ${T('জন', 'students')}`, 'blue')}${M.kpi('heart', T('দান ও যাকাত', 'Donation & zakat'), tk(bySrc[2].v + bySrc[3].v), '', 'gold')}${M.kpi('userPlus', T('ভর্তি ও অন্যান্য', 'Admission & other'), tk(bySrc[1].v + bySrc[4].v + bySrc[5].v), '', 'violet')}</div>
        <div class="grid g-2-1">
          <div class="card" id="incTbl" data-name="income-${f.m}" data-title="${T('আয়ের তালিকা', 'Income list')} · ${fmtMonth(f.m)}"><div class="card-b" style="padding-bottom:0"><div class="toolbar"><div class="search">${ic('search')}<input class="inp" id="incQ" placeholder="${T('নাম বা রশিদ নং', 'Name or receipt no.')}" value="${esc(f.q)}"></div><select class="inp sm" id="incSrc"><option value="all">${T('সব উৎস', 'All sources')}</option>${Object.keys(M.INC).map((k) => `<option value="${k}" ${f.src === k ? 'selected' : ''}>${incName(k)}</option>`).join('')}</select><span class="grow"></span>${M.exportBtns('incTbl')}</div></div>
            ${M.table([{ h: T('রশিদ', 'Receipt') }, { h: T('তারিখ', 'Date') }, { h: T('প্রদানকারী', 'From') }, { h: T('উৎস', 'Source') }, { h: T('পরিমাণ', 'Amount'), a: 'r' }, { h: '' }], list.slice((f.page - 1) * per, f.page * per).map((x) => `<tr><td class="nowrap"><b>${x.rcpt}</b></td><td class="nowrap">${fmtDate(x.date)}</td><td>${esc(M.lang === 'bn' ? x.from : x.fromEn)}${x.month ? `<div class="small muted">${fmtMonth(x.month)}</div>` : ''}</td><td><span class="badge b-gray"><i style="width:8px;height:8px;border-radius:2px;background:${M.INC_COLORS[x.src]};display:inline-block"></i>${incName(x.src)}</span></td><td class="r num"><b>${tk(x.amount)}</b></td><td class="r"><button class="btn ghost xs" data-rc="${x.id}" title="${T('রশিদ', 'Receipt')}">${ic('printer')}</button></td></tr>`), { foot: `<tr><td colspan="4">${T('মোট', 'Total')} (${N(list.length)})</td><td class="r num">${tk(M.sum(list))}</td><td></td></tr>` })}
            <div class="pager"><span>${T('পৃষ্ঠা', 'Page')} ${N(f.page)}/${N(pages)}</span><div class="gap"><button class="btn ghost sm" data-pg="-1" ${f.page <= 1 ? 'disabled' : ''}>${ic('chevLeft')}</button><button class="btn ghost sm" data-pg="1" ${f.page >= pages ? 'disabled' : ''}>${ic('chevRight')}</button></div></div></div>
          ${M.card(T('উৎসভিত্তিক আয়', 'Income by source'), M.chart.donut({ items: bySrc.filter((x) => x.v).map((x) => ({ label: incName(x.k), value: x.v, color: M.INC_COLORS[x.k] })), center: tkShort(M.sum(all)), sub: T('মোট আয়', 'Total income') }), { icon: 'pie' })}
        </div>`;
    },
    bind() {
      const f = st.inc;
      $('#mSel').onchange = (e) => { f.m = e.target.value; f.page = 1; M.refresh(); };
      $('#incSrc').onchange = (e) => { f.src = e.target.value; f.page = 1; M.refresh(); };
      const q = $('#incQ'); q.oninput = () => { f.q = q.value; clearTimeout(st.qt); st.qt = setTimeout(() => { M.refresh(); const n = $('#incQ'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }, 300); };
      $$('[data-pg]').forEach((b) => (b.onclick = () => { f.page += +b.dataset.pg; M.refresh(); }));
      $$('[data-rc]').forEach((b) => (b.onclick = () => M.receipt(M.db.income.find((x) => x.id === b.dataset.rc))));
      $('#addInc').onclick = () => M.incomeForm();
    },
  };
  M.incomeForm = (preSid) => {
    const act = M.db.students.filter((s) => s.status === 'active');
    M.modal(T('আয় / বেতন গ্রহণ', 'Receive payment'), `<form id="incF" class="form-grid">
      <div class="field"><label>${T('উৎস', 'Source')}</label><select class="inp" name="src">${Object.keys(M.INC).map((k) => `<option value="${k}">${incName(k)}</option>`).join('')}</select></div>
      <div class="field"><label>${T('তারিখ', 'Date')}</label><input class="inp" type="date" name="date" value="${M.today()}"></div>
      <div class="field full" id="fStu"><label>${T('ছাত্র', 'Student')}</label><select class="inp" name="sid">${act.map((s) => `<option value="${s.id}" ${s.id === preSid ? 'selected' : ''}>${esc(nm(s))} · ${s.id} · ${groupName(s)}</option>`).join('')}</select></div>
      <div class="field full" id="fMon"><label>${T('কোন মাসের বেতন', 'Months paid for')}</label><div class="chips" id="monChips"></div></div>
      <div class="field full hide" id="fFrom"><label>${T('প্রদানকারী / দাতা', 'Payer / donor')}</label><input class="inp" name="from" list="donorList"><datalist id="donorList">${M.db.donors.map((d) => `<option value="${esc(d.name)}">`).join('')}</datalist></div>
      <div class="field"><label>${T('পরিমাণ (৳)', 'Amount (৳)')}</label><input class="inp" type="number" name="amount" required></div>
      <div class="field"><label>${T('মাধ্যম', 'Method')}</label><select class="inp" name="method"><option>${T('নগদ', 'Cash')}</option><option>bKash</option><option>Nagad</option><option>${T('ব্যাংক', 'Bank')}</option></select></div>
      </form>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="incSave">${ic('check')} ${T('সংরক্ষণ ও রশিদ', 'Save & receipt')}</button>`);
    const f = $('#incF'); const idx = M.feeIndex(); let sel = new Set();
    const chips = () => { const s = M.stuById(f.sid.value); const ms = M.monthsOfYear(M.curMonth().slice(0, 4), M.curMonth()).filter((k) => k >= s.admitted.slice(0, 7)); const due = ms.filter((k) => !idx[s.id + '|' + k]); sel = new Set(due.slice(0, 1)); $('#monChips').innerHTML = ms.map((k) => idx[s.id + '|' + k] ? `<span class="chip" style="opacity:.45">${monName(+k.slice(5) - 1, true)} ✓</span>` : `<button type="button" class="chip ${sel.has(k) ? 'on' : ''}" data-mon="${k}">${monName(+k.slice(5) - 1, true)}</button>`).join('') || `<span class="muted small">${T('কোনো বকেয়া নেই', 'No dues')}</span>`; f.amount.value = sel.size * s.fee; $$('[data-mon]').forEach((b) => (b.onclick = () => { sel.has(b.dataset.mon) ? sel.delete(b.dataset.mon) : sel.add(b.dataset.mon); b.classList.toggle('on'); f.amount.value = sel.size * s.fee; })); };
    const mode = () => { const t = f.src.value === 'tuition'; const stu = t || f.src.value === 'admission' || f.src.value === 'exam'; $('#fStu').classList.toggle('hide', !stu); $('#fMon').classList.toggle('hide', !t); $('#fFrom').classList.toggle('hide', stu); if (t) chips(); else f.amount.value = ''; };
    f.src.onchange = mode; f.sid.onchange = chips; mode();
    $('#incSave').onclick = () => {
      const v = Object.fromEntries(new FormData(f)); const s = M.stuById(v.sid); const t = v.src === 'tuition';
      if (t && !sel.size) return M.toast(T('মাস নির্বাচন করুন', 'Select month(s)'));
      if (!+v.amount) return M.toast(T('পরিমাণ লিখুন', 'Enter amount'));
      const stu = ['tuition', 'admission', 'exam'].includes(v.src); let last;
      const mk = (amount, month) => { const d = M.db.donors.find((x) => x.name === v.from); const x = { id: M.uid('I'), date: v.date, src: v.src, amount, sid: stu ? s.id : undefined, month, from: stu ? s.name : v.from || T('অজ্ঞাত', 'Anonymous'), fromEn: stu ? s.nameEn : d ? d.nameEn : v.from, donor: d ? d.id : undefined, rcpt: M.nextNo('MR'), by: M.user.u, method: v.method }; M.db.income.push(x); last = x; };
      if (t) [...sel].sort().forEach((k) => mk(Math.round(+v.amount / sel.size), k)); else mk(+v.amount);
      M.db.income.sort((a, b) => a.date.localeCompare(b.date));
      M.log(`${incName(v.src)} গ্রহণ: ${tk(+v.amount)} (${last.from})`, `${incName(v.src)} received: ${tk(+v.amount)}`, 'trendUp');
      M.close(); M.refresh(); M.toast(T('আয় সংরক্ষিত হয়েছে', 'Payment saved')); M.receipt(last);
    };
  };

  /* ================= EXPENSE ================= */
  M.views.expense = {
    render() {
      const f = st.exp || (st.exp = { m: M.curMonth(), head: 'all', tab: 'all' });
      const all = M.expIn(f.m); const list = all.filter((x) => (f.tab === 'food' ? x.head === 'food' : f.head === 'all' || x.head === f.head)).slice().reverse();
      const food = all.filter((x) => x.head === 'food');
      const foodBy = Object.keys(M.FOOD).map((k) => ({ label: foodName(k), value: M.sum(food.filter((x) => x.sub === k)) }));
      const res = M.db.students.filter((s) => s.status === 'active' && s.res === 'res').length;
      const days = f.m === M.curMonth() ? +M.today().slice(8) : new Date(+f.m.slice(0, 4), +f.m.slice(5), 0).getDate();
      return `<div class="page-head"><div><h2>${T('ব্যয়', 'Expenses')} · ${fmtMonth(f.m)}</h2><p>${T('খাতভিত্তিক সব খরচ; বোর্ডিংয়ের খাদ্য খরচ আলাদা অংশে', 'All spending by head; boarding food tracked separately')}</p></div><div class="gap">${M.monthSelect(f.m)}<button class="btn" id="addExp">${ic('plus')} ${T('ব্যয় যোগ করুন', 'Add expense')}</button></div></div>
        ${M.tabs([['all', T('সব ব্যয়', 'All expenses'), 'trendDown'], ['food', T('খাদ্য (বোর্ডিং) বিভাগ', 'Food (boarding) section'), 'box']], f.tab, 'data-xtab')}
        ${f.tab === 'food' ? `<div class="grid g4 mb">${M.kpi('box', T('এ মাসে খাদ্য খরচ', 'Food spend this month'), tk(M.sum(food)), `${N(food.length)} ${T('টি এন্ট্রি', 'entries')}`, 'green')}${M.kpi('users', T('আবাসিক ছাত্র', 'Boarders'), num(res), T('+ ৬ জন স্টাফ', '+ 6 staff'), 'blue')}${M.kpi('chart', T('দৈনিক গড়', 'Daily average'), tk(M.sum(food) / days), '', 'gold')}${M.kpi('user', T('জনপ্রতি দৈনিক', 'Per person / day'), tk(M.sum(food) / days / (res + 6)), T('৩ বেলা খাবার', '3 meals'), 'violet')}</div>
          <div class="grid g-1-2 mb">${M.card(T('খাদ্যের উপখাত', 'Food sub-heads'), M.chart.donut({ items: foodBy.filter((x) => x.value).map((x, i) => ({ ...x, color: `var(--s${(i % 7) + 1})` })), center: tkShort(M.sum(food)), sub: T('খাদ্য', 'Food') }), { icon: 'pie' })}
          ${M.card(T('মাসভিত্তিক খাদ্য খরচ', 'Monthly food spending'), M.chart.bars({ labels: M.monthsOfYear(f.m.slice(0, 4), M.curMonth()).map((k) => monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3)), series: [{ name: T('খাদ্য', 'Food'), color: 'var(--s1)', values: M.monthsOfYear(f.m.slice(0, 4), M.curMonth()).map((k) => M.sum(M.expIn(k).filter((x) => x.head === 'food'))) }], h: 220 }), { icon: 'chart', sub: T('রমযানে বেশি', 'higher in Ramadan') })}</div>` : `<div class="grid g4 mb">${Object.keys(M.EXP).slice(0, 4).map((h, i) => M.kpi(['box', 'wallet', 'sun', 'settings'][i], expName(h), tk(M.sum(all.filter((x) => x.head === h))), `${T('বাজেট', 'Budget')} ${tk(M.db.budget.expense[h])}`, ['green', 'blue', 'gold', 'violet'][i])).join('')}</div>`}
        <div class="card" id="expTbl" data-name="expense-${f.m}" data-title="${T('ব্যয়ের তালিকা', 'Expense list')} · ${fmtMonth(f.m)}"><div class="card-b" style="padding-bottom:0"><div class="toolbar">${f.tab === 'all' ? `<select class="inp sm" id="expHead"><option value="all">${T('সব খাত', 'All heads')}</option>${Object.keys(M.EXP).map((k) => `<option value="${k}" ${f.head === k ? 'selected' : ''}>${expName(k)}</option>`).join('')}</select>` : ''}<span class="grow"></span>${M.exportBtns('expTbl')}</div></div>
          ${M.table([{ h: T('ভাউচার', 'Voucher') }, { h: T('তারিখ', 'Date') }, { h: T('বিবরণ', 'Description') }, { h: T('খাত', 'Head') }, { h: T('পরিমাণ', 'Amount'), a: 'r' }], list.map((x) => `<tr><td class="nowrap"><b>${x.vno}</b></td><td class="nowrap">${fmtDate(x.date)}</td><td>${esc(T(x.note, x.noteEn))}</td><td><span class="badge b-gray"><i style="width:8px;height:8px;border-radius:2px;background:${M.HEAD_COLORS[x.head]};display:inline-block"></i>${expName(x.head)}${x.sub ? ' · ' + foodName(x.sub) : ''}</span></td><td class="r num"><b>${tk(x.amount)}</b></td></tr>`), { foot: `<tr><td colspan="4">${T('মোট', 'Total')} (${N(list.length)})</td><td class="r num">${tk(M.sum(list))}</td></tr>` })}</div>`;
    },
    bind() {
      const f = st.exp;
      $('#mSel').onchange = (e) => { f.m = e.target.value; M.refresh(); };
      const h = $('#expHead'); if (h) h.onchange = () => { f.head = h.value; M.refresh(); };
      $$('[data-xtab]').forEach((b) => (b.onclick = () => { f.tab = b.dataset.xtab; M.refresh(); }));
      $('#addExp').onclick = () => {
        M.modal(T('ব্যয় যোগ করুন', 'Add expense'), `<form id="expF" class="form-grid">
          <div class="field"><label>${T('খাত', 'Head')}</label><select class="inp" name="head">${Object.keys(M.EXP).map((k) => `<option value="${k}" ${f.tab === 'food' && k === 'food' ? 'selected' : ''}>${expName(k)}</option>`).join('')}</select></div>
          <div class="field" id="subW"><label>${T('উপখাত', 'Sub-head')}</label><select class="inp" name="sub">${Object.keys(M.FOOD).map((k) => `<option value="${k}">${foodName(k)}</option>`).join('')}</select></div>
          <div class="field"><label>${T('তারিখ', 'Date')}</label><input class="inp" type="date" name="date" value="${M.today()}"></div>
          <div class="field"><label>${T('পরিমাণ (৳)', 'Amount (৳)')}</label><input class="inp" type="number" name="amount" required></div>
          <div class="field full"><label>${T('বিবরণ', 'Description')}</label><input class="inp" name="note" required placeholder="${T('যেমন: সাপ্তাহিক সবজি বাজার', 'e.g. weekly vegetables')}"></div></form>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="expSave">${ic('check')} ${T('সংরক্ষণ', 'Save')}</button>`);
        const fm = $('#expF'); const t = () => $('#subW').classList.toggle('hide', fm.head.value !== 'food'); fm.head.onchange = t; t();
        $('#expSave').onclick = () => { const v = Object.fromEntries(new FormData(fm)); if (!+v.amount || !v.note) return M.toast(T('সব ঘর পূরণ করুন', 'Fill all fields')); M.db.expense.push({ id: M.uid('E'), date: v.date, head: v.head, sub: v.head === 'food' ? v.sub : '', amount: +v.amount, note: v.note, noteEn: v.note, vno: M.nextNo('VR'), by: M.user.u }); M.db.expense.sort((a, b) => a.date.localeCompare(b.date)); M.log(`ব্যয় যোগ: ${v.note} ${tk(+v.amount)}`, `Expense added: ${v.note} ${tk(+v.amount)}`, 'trendDown'); M.close(); M.refresh(); M.toast(T('ব্যয় সংরক্ষিত হয়েছে', 'Expense saved')); };
      };
    },
  };

  /* ================= HEAD-WISE REPORT ================= */
  M.views.reports = {
    render() {
      const f = st.rep || (st.rep = { mode: 'year', m: M.curMonth() });
      const Y = M.today().slice(0, 4); const ms = M.monthsOfYear(Y, M.curMonth()); const heads = Object.keys(M.EXP);
      const val = (h, k) => M.sum(M.expIn(k).filter((x) => x.head === h));
      let body;
      if (f.mode === 'year') {
        const tot = heads.map((h) => ms.reduce((a, k) => a + val(h, k), 0)); const gt = tot.reduce((a, b) => a + b, 0);
        body = `<div class="grid g-2-1 mb">${M.card(T('মাসভিত্তিক খাতওয়ারি ব্যয়', 'Monthly spending by head'), M.chart.bars({ labels: ms.map((k) => monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3)), series: heads.map((h) => ({ name: expName(h), color: M.HEAD_COLORS[h], values: ms.map((k) => val(h, k)) })), stacked: true, h: 280 }), { icon: 'chart' })}
          ${M.card(T('বছরের মোট', 'Year total') + ' ' + N(Y), M.chart.donut({ items: heads.map((h, i) => ({ label: expName(h), value: tot[i], color: M.HEAD_COLORS[h] })), center: tkShort(gt), sub: T('মোট ব্যয়', 'Total spent') }), { icon: 'pie' })}</div>
          <div class="card" id="repTbl" data-name="headwise-${Y}" data-title="${T('খাতওয়ারি ব্যয় সারাংশ', 'Head-wise expense summary')} ${N(Y)}"><div class="card-h"><h3>${ic('excel')} ${T('খাতওয়ারি ব্যয় সারাংশ', 'Head-wise expense summary')} ${N(Y)}</h3><div class="gap">${M.exportBtns('repTbl')}</div></div><div class="card-b flush">
          ${M.table([{ h: T('খাত', 'Head') }, ...ms.map((k) => ({ h: monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3), a: 'r' })), { h: T('মোট', 'Total'), a: 'r' }, { h: '%', a: 'r' }], heads.map((h, i) => `<tr><td class="nowrap"><span class="legend"><span><i style="background:${M.HEAD_COLORS[h]}"></i>${expName(h)}</span></span></td>${ms.map((k) => `<td class="r num small">${num(val(h, k))}</td>`).join('')}<td class="r num"><b>${num(tot[i])}</b></td><td class="r num small">${pct((tot[i] / gt) * 100)}</td></tr>`), { foot: `<tr><td>${T('মোট', 'Total')}</td>${ms.map((k) => `<td class="r num small">${num(M.sum(M.expIn(k)))}</td>`).join('')}<td class="r num">${num(gt)}</td><td class="r">${pct(100)}</td></tr><tr><td>${T('মোট আয়', 'Total income')}</td>${ms.map((k) => `<td class="r num small" style="color:var(--green)">${num(M.sum(M.incIn(k)))}</td>`).join('')}<td class="r num" style="color:var(--green)">${num(M.sum(M.db.income.filter((x) => x.date.startsWith(Y))))}</td><td></td></tr>` })}</div></div>`;
      } else {
        const k = f.m; const pk = M.addDays(k + '-01', -1).slice(0, 7);
        const rows = heads.map((h) => ({ h, v: val(h, k), p: val(h, pk), b: M.db.budget.expense[h] }));
        const gt = M.sum(rows, (r) => r.v);
        body = `<div class="grid g-1-2 mb">${M.card(fmtMonth(k), M.chart.donut({ items: rows.map((r) => ({ label: expName(r.h), value: r.v, color: M.HEAD_COLORS[r.h] })), center: tkShort(gt), sub: T('মোট ব্যয়', 'Total spent') }), { icon: 'pie' })}
          ${M.card(T('এ মাস বনাম গত মাস', 'This month vs last month'), M.chart.bars({ labels: heads.map((h) => expName(h).split(/[ (]/)[0]), series: [{ name: fmtMonth(pk), color: 'var(--s8)', values: rows.map((r) => r.p) }, { name: fmtMonth(k), color: 'var(--s1)', values: rows.map((r) => r.v) }], h: 250 }), { icon: 'chart' })}</div>
          <div class="card" id="repTbl" data-name="headwise-${k}" data-title="${T('খাতওয়ারি ব্যয়', 'Head-wise expense')} · ${fmtMonth(k)}"><div class="card-h"><h3>${ic('excel')} ${T('খাতওয়ারি ব্যয়', 'Head-wise expense')} · ${fmtMonth(k)}</h3><div class="gap">${M.exportBtns('repTbl')}</div></div><div class="card-b flush">${M.table([{ h: T('খাত', 'Head') }, { h: fmtMonth(pk), a: 'r' }, { h: fmtMonth(k), a: 'r' }, { h: T('পরিবর্তন', 'Change'), a: 'r' }, { h: T('মোটের %', '% of total'), a: 'r' }], rows.map((r) => `<tr><td>${expName(r.h)}</td><td class="r num">${tk(r.p)}</td><td class="r num"><b>${tk(r.v)}</b></td><td class="r num" style="color:${r.v > r.p ? 'var(--red)' : 'var(--green)'}">${r.p ? (r.v > r.p ? '▲ ' : '▼ ') + pct(Math.abs(((r.v - r.p) / r.p) * 100)) : '—'}</td><td class="r num">${pct(gt ? (r.v / gt) * 100 : 0)}</td></tr>`), { foot: `<tr><td>${T('মোট', 'Total')}</td><td class="r num">${tk(M.sum(rows, (r) => r.p))}</td><td class="r num">${tk(gt)}</td><td></td><td class="r">${pct(100)}</td></tr>` })}</div></div>`;
      }
      return `<div class="page-head"><div><h2>${T('খাতওয়ারি ব্যয় রিপোর্ট', 'Head-wise expense report')}</h2><p>${T('কোন খাতে কত খরচ, মাসিক ও বাৎসরিক', 'How much went to each head, monthly and yearly')}</p></div><div class="gap"><div class="seg"><button data-mode="month" class="${f.mode === 'month' ? 'on' : ''}">${T('মাসিক', 'Monthly')}</button><button data-mode="year" class="${f.mode === 'year' ? 'on' : ''}">${T('বাৎসরিক', 'Yearly')}</button></div>${f.mode === 'month' ? M.monthSelect(f.m) : ''}</div></div>${body}`;
    },
    bind() {
      const f = st.rep;
      $$('[data-mode]').forEach((b) => (b.onclick = () => { f.mode = b.dataset.mode; M.refresh(); }));
      const s = $('#mSel'); if (s) s.onchange = () => { f.m = s.value; M.refresh(); };
    },
  };

  /* ================= MONTHLY BUDGET SHEET ================= */
  M.views.budget = {
    render() {
      const f = st.bud || (st.bud = { m: M.addDays(M.curMonth() + '-01', -1).slice(0, 7) });
      const k = f.m; const b = M.db.budget; const inc = M.incIn(k), exp = M.expIn(k);
      const before = M.db.opening + M.sum(M.db.income.filter((x) => x.date < k)) - M.sum(M.db.expense.filter((x) => x.date < k));
      const ti = M.sum(inc), te = M.sum(exp);
      const row = (label, bud, act, isExp) => { const d = act - bud; const p = bud ? (act / bud) * 100 : 0; const bad = isExp ? act > bud : act < bud; return `<tr><td>${label}</td><td class="r num">${tk(bud)}</td><td class="r num"><b>${tk(act)}</b></td><td class="r num" style="color:${bud ? (bad ? 'var(--red)' : 'var(--green)') : 'inherit'}">${bud ? (d >= 0 ? '+' : '−') + tk(Math.abs(d)) : '—'}</td><td style="min-width:110px">${bud ? M.bar(p, bad ? 'red' : isExp && p > 85 ? 'amber' : '') : ''}</td></tr>`; };
      const cols = [{ h: T('খাত', 'Head') }, { h: T('বাজেট', 'Budget'), a: 'r' }, { h: T('প্রকৃত', 'Actual'), a: 'r' }, { h: T('পার্থক্য', 'Variance'), a: 'r' }, { h: '' }];
      const bi = Object.values(b.income).reduce((a, c) => a + c, 0), be = Object.values(b.expense).reduce((a, c) => a + c, 0);
      return `<div class="page-head"><div><h2>${T('মাসিক বাজেট বনাম প্রকৃত হিসাব', 'Monthly budget vs actual')}</h2><p>${T('মাসিক হিসাব বিবরণী: প্রারম্ভিক জের, আয়, ব্যয় ও সমাপনী জের', 'Monthly statement: opening balance, income, expenses, closing balance')}</p></div><div class="gap">${M.monthSelect(k)}${M.exportBtns('budSheet')}${M.can('budget') && M.user.role !== 'office' ? `<button class="btn soft sm" id="editBud">${ic('edit')} ${T('বাজেট নির্ধারণ', 'Set budget')}</button>` : ''}</div></div>
        <div class="grid g4 mb">${M.kpi('wallet', T('প্রারম্ভিক জের', 'Opening balance'), tk(before), fmtDate(k + '-01'), 'blue')}${M.kpi('trendUp', T('মোট আয়', 'Total income'), tk(ti), `${T('বাজেট', 'Budget')} ${tk(bi)}`, 'green')}${M.kpi('trendDown', T('মোট ব্যয়', 'Total expense'), tk(te), `${T('বাজেট', 'Budget')} ${tk(be)}`, 'red')}${M.kpi('check', T('সমাপনী জের', 'Closing balance'), tk(before + ti - te), (ti - te >= 0 ? T('উদ্বৃত্ত', 'Surplus') : T('ঘাটতি', 'Deficit')) + ' ' + tk(Math.abs(ti - te)), 'gold')}</div>
        <div class="card" id="budSheet" data-name="budget-${k}" data-title="${T('মাসিক হিসাব বিবরণী', 'Monthly statement')} · ${fmtMonth(k)}"><div class="card-h"><h3>${ic('file')} ${T('মাসিক হিসাব বিবরণী', 'Monthly statement')} · ${fmtMonth(k)}</h3></div><div class="card-b flush">
          ${M.table(cols, [`<tr class="sec"><td colspan="5">${T('প্রারম্ভিক জের', 'Opening balance')}: ${tk(before)}</td></tr>`, `<tr class="sec"><td colspan="5">${T('ক) আয়', 'A) Income')}</td></tr>`, ...Object.keys(M.INC).map((h) => row(incName(h), b.income[h] || 0, M.sum(inc.filter((x) => x.src === h)), false)), `<tr class="tot"><td>${T('মোট আয়', 'Total income')}</td><td class="r num">${tk(bi)}</td><td class="r num">${tk(ti)}</td><td></td><td></td></tr>`, `<tr class="sec"><td colspan="5">${T('খ) ব্যয়', 'B) Expenses')}</td></tr>`, ...Object.keys(M.EXP).map((h) => row(expName(h), b.expense[h], M.sum(exp.filter((x) => x.head === h)), true)), `<tr class="tot"><td>${T('মোট ব্যয়', 'Total expense')}</td><td class="r num">${tk(be)}</td><td class="r num">${tk(te)}</td><td></td><td></td></tr>`], { foot: `<tr><td>${T('সমাপনী জের (প্রারম্ভিক + আয় − ব্যয়)', 'Closing balance (opening + income − expense)')}</td><td></td><td class="r num">${tk(before + ti - te)}</td><td class="r num" style="color:${ti - te >= 0 ? 'var(--green)' : 'var(--red)'}">${ti - te >= 0 ? '+' : '−'}${tk(Math.abs(ti - te))}</td><td></td></tr>` })}
          <div class="doc-sign" style="padding:0 18px 18px;margin-top:30px"><span>${T('হিসাবরক্ষক', 'Accountant')}</span><span>${T('অডিটর', 'Auditor')}</span><span>${T('মুহতামিম', 'Director')}</span></div></div></div>`;
    },
    bind() {
      $('#mSel').onchange = (e) => { st.bud.m = e.target.value; M.refresh(); };
      const eb = $('#editBud'); if (eb) eb.onclick = () => {
        const b = M.db.budget;
        M.modal(T('মাসিক বাজেট নির্ধারণ', 'Set monthly budget'), `<form id="budF"><h4 class="mb">${T('আয়', 'Income')}</h4><div class="form-grid mb">${Object.keys(M.INC).map((h) => `<div class="field"><label>${incName(h)}</label><input class="inp" type="number" name="i_${h}" value="${b.income[h] || 0}"></div>`).join('')}</div><h4 class="mb">${T('ব্যয়', 'Expense')}</h4><div class="form-grid">${Object.keys(M.EXP).map((h) => `<div class="field"><label>${expName(h)}</label><input class="inp" type="number" name="e_${h}" value="${b.expense[h]}"></div>`).join('')}</div></form>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="budSave">${T('সংরক্ষণ', 'Save')}</button>`);
        $('#budSave').onclick = () => { const v = Object.fromEntries(new FormData($('#budF'))); for (const [kk, val] of Object.entries(v)) { const [t, h] = kk.split('_'); (t === 'i' ? b.income : b.expense)[h] = +val; } M.log('মাসিক বাজেট হালনাগাদ', 'Monthly budget updated', 'file'); M.close(); M.refresh(); };
      };
    },
  };

  /* ================= DUES ================= */
  M.views.dues = {
    render() {
      const f = st.dues || (st.dues = { min: 1 });
      const d = M.dues().filter((x) => x.months.length >= f.min && M.scope().includes(x.s.dept)); const all = M.dues();
      return `<div class="page-head"><div><h2>${T('বকেয়া তালিকা', 'Dues list')}</h2><p>${T('যাদের মাসিক বেতন বাকি, এক ক্লিকে অভিভাবককে রিমাইন্ডার', 'Students with unpaid fees; remind guardians in one click')}</p></div><div class="gap">${M.exportBtns('dueTbl')}<button class="btn gold" id="remindAll">${ic('send')} ${T('সবাইকে রিমাইন্ডার SMS', 'Remind all by SMS')} (${N(d.length)})</button></div></div>
        <div class="grid g4 mb">${M.kpi('alert', T('মোট বকেয়া', 'Total dues'), tk(M.sum(all)), `${N(all.length)} ${T('জন', 'students')}`, 'red')}${M.kpi('clock', T('শুধু চলতি মাস', 'Current month only'), num(all.filter((x) => x.months.length === 1).length), T('জন (স্বাভাবিক)', 'students (normal)'), 'gold')}${M.kpi('alert', T('২ মাস', '2 months'), num(all.filter((x) => x.months.length === 2).length), T('জন', 'students'), 'violet')}${M.kpi('alert', T('৩+ মাস', '3+ months'), num(all.filter((x) => x.months.length >= 3).length), T('জন: জরুরি', 'students: urgent'), 'red')}</div>
        <div class="seg mb">${[[1, T('সব', 'All')], [2, T('২+ মাস', '2+ months')], [3, T('৩+ মাস', '3+ months')]].map(([n, l]) => `<button data-min="${n}" class="${f.min === n ? 'on' : ''}">${l}</button>`).join('')}</div>
        <div class="card" id="dueTbl" data-name="dues" data-title="${T('বকেয়া তালিকা', 'Dues list')}">${M.table([{ h: T('ছাত্র', 'Student') }, { h: T('শ্রেণি', 'Class') }, { h: T('অভিভাবক', 'Guardian') }, { h: T('বকেয়া মাস', 'Months due') }, { h: T('মোট', 'Total'), a: 'r' }, { h: '', a: 'r' }], d.map((x) => `<tr><td><a class="who" href="#/students/${x.s.id}">${avatar(x.s)}<div><b>${esc(nm(x.s))}</b><small>${x.s.id}</small></div></a></td><td class="small">${groupName(x.s)}</td><td>${esc(M.lang === 'bn' ? x.s.father : x.s.fatherEn)}<div class="small muted num">${N(x.s.phone)}</div></td><td><div class="chips">${x.months.map((k) => `<span class="badge ${x.months.length >= 3 ? 'b-red' : 'b-amber'}">${monName(+k.slice(5) - 1, true)}</span>`).join('')}</div></td><td class="r num"><b style="color:var(--red)">${tk(x.amount)}</b></td><td class="r nowrap"><button class="btn ghost xs" data-remind="${x.s.id}" title="SMS">${ic('msg')}</button> ${M.can('income') ? `<button class="btn xs" data-collect="${x.s.id}">${T('আদায়', 'Collect')}</button>` : ''}</td></tr>`), { foot: `<tr><td colspan="4">${T('মোট', 'Total')} (${N(d.length)})</td><td class="r num">${tk(M.sum(d))}</td><td></td></tr>` })}</div>`;
    },
    bind() {
      const f = st.dues;
      $$('[data-min]').forEach((b) => (b.onclick = () => { f.min = +b.dataset.min; M.refresh(); }));
      const send = (list) => { list.forEach((x) => M.db.sms.unshift({ id: M.uid('S'), ts: Date.now(), type: 'due', to: x.s.father, toEn: x.s.fatherEn, phone: x.s.phone, text: `সম্মানিত অভিভাবক, ${x.s.name} এর ${x.months.map((k) => M.MBN[+k.slice(5) - 1]).join(', ')} মাসের বেতন ${tk(x.amount)} বকেয়া। অনুগ্রহ করে পরিশোধ করুন। -ফাইযুল কুরআন মাদরাসা`, status: 'delivered' })); M.db.smsBalance -= list.length; M.log(`বকেয়া রিমাইন্ডার SMS: ${list.length}টি`, `Dues reminder SMS: ${list.length}`, 'msg'); M.toast(T(`${N(list.length)}টি SMS পাঠানো হয়েছে`, `${list.length} SMS sent`)); };
      $$('[data-remind]').forEach((b) => (b.onclick = () => send(M.dues().filter((x) => x.s.id === b.dataset.remind))));
      $$('[data-collect]').forEach((b) => (b.onclick = () => M.incomeForm(b.dataset.collect)));
      $('#remindAll').onclick = () => { const list = M.dues().filter((x) => x.months.length >= f.min); M.modal(T('রিমাইন্ডার SMS পাঠাবেন?', 'Send reminder SMS?'), `<p>${T(`${N(list.length)} জন অভিভাবকের কাছে বকেয়ার রিমাইন্ডার যাবে।`, `${list.length} guardians will get a dues reminder.`)}</p><div class="alert a-blue mt">${ic('msg')}<div><small>"সম্মানিত অভিভাবক, [নাম] এর [মাস] মাসের বেতন [টাকা] বকেয়া। অনুগ্রহ করে পরিশোধ করুন। -ফাইযুল কুরআন মাদরাসা"</small></div></div>`, `<button class="btn ghost" data-close>${T('বাতিল', 'Cancel')}</button><button class="btn" id="goSend">${ic('send')} ${T('পাঠান', 'Send')}</button>`); $('#goSend').onclick = () => { send(list); M.close(); }; };
    },
  };

  /* ================= SALARY ================= */
  M.views.salary = {
    render() {
      const f = st.sal || (st.sal = { m: M.addDays(M.curMonth() + '-01', -1).slice(0, 7) });
      const k = f.m; const sh = (M.db.salary[k] = M.db.salary[k] || {});
      const rows = M.db.staff.map((s) => { const r = (sh[s.id] = sh[s.id] || { paid: false, advance: 0, bonus: 0 }); return { s, r, net: s.salary + (r.bonus || 0) - (r.advance || 0) }; });
      const paid = rows.filter((x) => x.r.paid); const tot = M.sum(rows, (x) => x.net);
      return `<div class="page-head"><div><h2>${T('বেতন শিট', 'Salary sheet')} · ${fmtMonth(k)}</h2><p>${T('শিক্ষক ও কর্মচারীদের মাসিক বেতন, অগ্রিম ও ভাতা', 'Monthly salaries, advances and bonuses')}</p></div><div class="gap">${M.monthSelect(k)}${M.exportBtns('salTbl')}${paid.length < rows.length ? `<button class="btn" id="payAll">${ic('check')} ${T('বাকি সবার বেতন পরিশোধ', 'Pay all remaining')}</button>` : ''}</div></div>
        <div class="grid g4 mb">${M.kpi('users', T('শিক্ষক ও কর্মচারী', 'Staff'), num(rows.length), `${N(rows.filter((x) => x.s.id.startsWith('T')).length)} ${T('শিক্ষক', 'teachers')}`, 'blue')}${M.kpi('wallet', T('মোট প্রদেয়', 'Total payable'), tk(tot), '', 'green')}${M.kpi('check', T('পরিশোধিত', 'Paid'), `${N(paid.length)}/${N(rows.length)}`, tk(M.sum(paid, (x) => x.net)), 'gold')}${M.kpi('clock', T('বাকি', 'Pending'), tk(tot - M.sum(paid, (x) => x.net)), '', 'red')}</div>
        <div class="card" id="salTbl" data-name="salary-${k}" data-title="${T('বেতন শিট', 'Salary sheet')} · ${fmtMonth(k)}">${M.table([{ h: T('নাম ও পদবি', 'Name & post') }, { h: T('মূল বেতন', 'Basic'), a: 'r' }, { h: T('ভাতা/বোনাস', 'Bonus'), a: 'r' }, { h: T('অগ্রিম কর্তন', 'Advance'), a: 'r' }, { h: T('নিট প্রদেয়', 'Net pay'), a: 'r' }, { h: T('অবস্থা', 'Status'), a: 'c' }, { h: '', a: 'r' }], rows.map(({ s, r, net }) => `<tr><td><div class="who">${avatar(s)}<div><b>${esc(nm(s))}</b><small>${esc(T(s.post, s.postEn))}</small></div></div></td><td class="r num">${tk(s.salary)}</td><td class="r num">${r.bonus ? tk(r.bonus) : '—'}</td><td class="r num" style="color:${r.advance ? 'var(--red)' : 'inherit'}">${r.advance ? '−' + tk(r.advance) : '—'}</td><td class="r num"><b>${tk(net)}</b></td><td class="c">${r.paid ? `<span class="badge b-green">${ic('check')} ${fmtDate(r.date)}</span>` : `<span class="badge b-amber">${T('বাকি', 'Pending')}</span>`}</td><td class="r nowrap">${r.paid ? `<button class="btn ghost xs" data-slip="${s.id}">${ic('printer')}</button>` : `<button class="btn xs" data-pay="${s.id}">${T('পরিশোধ', 'Pay')}</button>`}</td></tr>`), { foot: `<tr><td>${T('মোট', 'Total')}</td><td class="r num">${tk(M.sum(rows, (x) => x.s.salary))}</td><td class="r num">${tk(M.sum(rows, (x) => x.r.bonus || 0))}</td><td class="r num">${tk(M.sum(rows, (x) => x.r.advance || 0))}</td><td class="r num">${tk(tot)}</td><td></td><td></td></tr>` })}</div>`;
    },
    bind() {
      const f = st.sal; const k = f.m;
      $('#mSel').onchange = (e) => { f.m = e.target.value; M.refresh(); };
      const pay = (id) => { const s = M.staffById(id); const r = M.db.salary[k][id]; if (r.paid) return; r.paid = true; r.date = M.today(); const net = s.salary + (r.bonus || 0) - (r.advance || 0); M.db.expense.push({ id: M.uid('E'), date: M.today(), head: 'salary', sub: '', amount: net, note: `${s.name} — ${M.MBN[+k.slice(5) - 1]} মাসের বেতন`, noteEn: `${s.nameEn} — salary for ${M.MEN[+k.slice(5) - 1]}`, vno: M.nextNo('VR'), by: M.user.u }); return net; };
      $$('[data-pay]').forEach((b) => (b.onclick = () => { const s = M.staffById(b.dataset.pay); const n = pay(s.id); M.log(`বেতন পরিশোধ: ${s.name} ${tk(n)}`, `Salary paid: ${s.nameEn} ${tk(n)}`, 'wallet'); M.refresh(); M.toast(T('বেতন পরিশোধ হয়েছে; ব্যয়ে যোগ হয়েছে', 'Salary paid and added to expenses')); }));
      const pa = $('#payAll'); if (pa) pa.onclick = () => { let t = 0, n = 0; M.db.staff.forEach((s) => { const x = pay(s.id); if (x) { t += x; n++; } }); M.log(`${fmtMonth(k)} মাসের বেতন পরিশোধ: ${N(n)} জন, ${tk(t)}`, `Salaries paid for ${k}: ${n}, ${tk(t)}`, 'wallet'); M.refresh(); M.toast(T('সবার বেতন পরিশোধ হয়েছে', 'All salaries paid')); };
      $$('[data-slip]').forEach((b) => (b.onclick = () => { const s = M.staffById(b.dataset.slip); const r = M.db.salary[k][s.id]; M.print(`<div style="max-width:560px;margin:auto">${M.docHead(T('বেতন স্লিপ', 'Pay slip') + ' · ' + fmtMonth(k))}<table><tr><th>${T('নাম', 'Name')}</th><td>${esc(nm(s))}</td></tr><tr><th>${T('পদবি', 'Post')}</th><td>${esc(T(s.post, s.postEn))}</td></tr><tr><th>${T('মূল বেতন', 'Basic')}</th><td class="r">${tk(s.salary)}</td></tr><tr><th>${T('ভাতা/বোনাস', 'Bonus')}</th><td class="r">${tk(r.bonus || 0)}</td></tr><tr><th>${T('অগ্রিম কর্তন', 'Advance deducted')}</th><td class="r">−${tk(r.advance || 0)}</td></tr><tr><th>${T('নিট প্রদেয়', 'Net pay')}</th><td class="r"><b>${tk(s.salary + (r.bonus || 0) - (r.advance || 0))}</b></td></tr><tr><th>${T('পরিশোধের তারিখ', 'Paid on')}</th><td>${fmtDate(r.date)}</td></tr></table><div class="doc-sign"><span>${T('গ্রহীতা', 'Receiver')}</span><span>${T('হিসাবরক্ষক', 'Accountant')}</span><span>${T('মুহতামিম', 'Director')}</span></div></div>`); }));
    },
  };

  /* ================= DONORS ================= */
  M.views.donors = {
    render() {
      const Y = M.today().slice(0, 4);
      const rows = M.db.donors.map((d) => { const g = M.db.income.filter((x) => x.donor === d.id); return { d, total: M.sum(g), n: g.length, last: g.length ? g[g.length - 1].date : '' }; }).sort((a, b) => b.total - a.total);
      const don = M.db.income.filter((x) => (x.src === 'donation' || x.src === 'zakat') && x.date.startsWith(Y)); const ms = M.monthsOfYear(Y, M.curMonth());
      const type = { monthly: [T('মাসিক দাতা', 'Monthly'), 'b-green'], once: [T('এককালীন', 'One-time'), 'b-blue'], zakat: [T('যাকাতদাতা', 'Zakat'), 'b-gold'] };
      return `<div class="page-head"><div><h2>${T('দাতা ও দানের রশিদ', 'Donors & receipts')}</h2><p>${T('নিয়মিত দাতা, যাকাত ও সাধারণ দানের হিসাব', 'Regular donors, zakat and general donations')}</p></div><div class="gap">${M.exportBtns('donTbl')}${M.can('income') ? `<button class="btn" id="addDon">${ic('plus')} ${T('দান গ্রহণ', 'Receive donation')}</button>` : ''}</div></div>
        <div class="grid g4 mb">${M.kpi('heart', T('এ বছর মোট দান', 'Donations this year'), tk(M.sum(don.filter((x) => x.src === 'donation'))), '', 'green')}${M.kpi('star', T('যাকাত ও ফিতরা', 'Zakat & fitra'), tk(M.sum(don.filter((x) => x.src === 'zakat'))), T('রমযান মাসে', 'in Ramadan'), 'gold')}${M.kpi('users', T('নিবন্ধিত দাতা', 'Registered donors'), num(M.db.donors.length), `${N(M.db.donors.filter((d) => d.type === 'monthly').length)} ${T('জন মাসিক', 'monthly')}`, 'blue')}${M.kpi('wallet', T('মাসিক প্রতিশ্রুতি', 'Monthly pledges'), tk(M.sum(M.db.donors, (d) => d.monthly)), '', 'violet')}</div>
        <div class="grid g-2-1 mb"><div class="card" id="donTbl" data-name="donors" data-title="${T('দাতাদের তালিকা', 'Donor list')}"><div class="card-h"><h3>${ic('heart')} ${T('দাতাদের তালিকা', 'Donor list')}</h3></div><div class="card-b flush">${M.table([{ h: T('দাতা', 'Donor') }, { h: T('ধরন', 'Type') }, { h: T('মোট দান', 'Total given'), a: 'r' }, { h: T('শেষ দান', 'Last gift') }], rows.map(({ d, total, n, last }) => `<tr><td><div class="who">${avatar(d)}<div><b>${esc(nm(d))}</b><small>${esc(d.area)} · ${N(d.phone)}</small></div></div></td><td><span class="badge ${type[d.type][1]}">${type[d.type][0]}</span>${d.monthly ? `<div class="small muted">${tk(d.monthly)}/${T('মাস', 'mo')}</div>` : ''}</td><td class="r num"><b>${tk(total)}</b><div class="small muted">${N(n)} ${T('বার', 'gifts')}</div></td><td class="nowrap small">${last ? fmtDate(last) : '—'}</td></tr>`))}</div></div>
          ${M.card(T('মাসভিত্তিক দান', 'Donations by month'), M.chart.bars({ labels: ms.map((k) => monName(+k.slice(5) - 1, true).slice(0, M.lang === 'bn' ? 10 : 3)), series: [{ name: incName('donation'), color: 'var(--s3)', values: ms.map((k) => M.sum(don.filter((x) => x.src === 'donation' && x.date.startsWith(k)))) }, { name: incName('zakat'), color: 'var(--s4)', values: ms.map((k) => M.sum(don.filter((x) => x.src === 'zakat' && x.date.startsWith(k)))) }], stacked: true, h: 260 }), { icon: 'chart' })}</div>
        ${M.card(T('সাম্প্রতিক দানের রশিদ', 'Recent donation receipts'), M.table([{ h: T('রশিদ', 'Receipt') }, { h: T('তারিখ', 'Date') }, { h: T('দাতা', 'Donor') }, { h: T('ধরন', 'Type') }, { h: T('পরিমাণ', 'Amount'), a: 'r' }, { h: '' }], don.slice(-10).reverse().map((x) => `<tr><td><b>${x.rcpt}</b></td><td class="nowrap">${fmtDate(x.date)}</td><td>${esc(M.lang === 'bn' ? x.from : x.fromEn)}</td><td>${incName(x.src)}</td><td class="r num"><b>${tk(x.amount)}</b></td><td class="r"><button class="btn ghost xs" data-rc="${x.id}">${ic('printer')}</button></td></tr>`)), { icon: 'receipt', flush: true })}`;
    },
    bind() {
      $$('[data-rc]').forEach((b) => (b.onclick = () => M.receipt(M.db.income.find((x) => x.id === b.dataset.rc))));
      const a = $('#addDon'); if (a) a.onclick = () => { M.incomeForm(); const f = $('#incF'); f.src.value = 'donation'; f.src.onchange(); };
    },
  };
})();
