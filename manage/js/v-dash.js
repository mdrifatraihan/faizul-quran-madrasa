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
              <div>${ic('pie')}${T('মাসিক হিসাব রিপোর্ট', 'Monthly accounts report')}</div>
              <div>${ic('gradcap')}${T('পরীক্ষা, প্রবেশপত্র, ফলাফল', 'Exams, admit cards, results')}</div>
              <div>${ic('bell')}${T('নোটিশ বোর্ড', 'Notice board')}</div>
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

  M.attStats = (date, list) => { const a = M.db.attendance[date] || {}; let P = 0, A = 0, L = 0, n = 0; for (const s of list) { const v = a[s.id]; if (!v) continue; n++; if (v === 'P') P++; else if (v === 'A') A++; else L++; } return { P, A, L, n, total: list.length, rate: n ? ((P + L) / n) * 100 : 0 }; };
})();
