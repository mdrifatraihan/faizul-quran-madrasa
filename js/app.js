/* Core: layout (header, nav, footer, floating buttons), hash router, modal, toast, auth session. */
(function () {
  const t = k => I18N.t(k), c = o => I18N.c(o), n = x => I18N.num(x);
  const esc = s => String(s ?? '').replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));

  const App = {
    t, c, n, esc,
    pages: {}, // filled by pages.js / portal.js: route -> render function
    get S() { return DB.data.settings; },
    logo() { return this.S.logo || 'assets/img/logo.svg'; },
    img(item, i, icon, label) { return (item && item.img) || Art.make(i, icon || (item && item.art) || 'mosque', label); },
    heroImg(s, i) { return s.img || Art.hero(typeof s.art === 'number' ? s.art : i); },
    session() { try { return JSON.parse(sessionStorage.getItem('fqhm_session')); } catch (e) { return null; } },
    setSession(s) { s ? sessionStorage.setItem('fqhm_session', JSON.stringify(s)) : sessionStorage.removeItem('fqhm_session'); },
    phoneFmt(p) { return n(p.replace(/^(\d{5})(\d{6})$/, '$1-$2')); },

    nav() {
      const L = (bn, en) => I18N.lang === 'bn' ? bn : en;
      return [
        { to: '#/', home: true, label: L('হোম', 'Home') },
        { label: L('পরিচিতি', 'About'), kids: [['#/about', L('আমাদের সম্পর্কে', 'About Us')], ['#/about#principal', L('প্রিন্সিপালের বাণী', 'Principal\'s Message')], ['#/huffaz', L('আমাদের হাফেযগণ', 'Our Huffaz')], ['#/gallery', L('গ্যালারি', 'Gallery')]] },
        { label: L('প্রশাসন', 'Administration'), kids: [['#/administration', L('পরিচালনা কমিটি', 'Governing Body')], ['#/teachers', L('শিক্ষকমণ্ডলী', 'Teachers')], ['#/administration#staff', L('কর্মকর্তা ও কর্মচারী', 'Staff')]] },
        { label: L('একাডেমিক', 'Academic'), kids: [['#/departments', L('বিভাগসমূহ', 'Departments')], ['#/academic#routine', L('ক্লাস রুটিন', 'Class Routine')], ['#/academic#calendar', L('একাডেমিক ক্যালেন্ডার', 'Academic Calendar')], ['#/academic#syllabus', L('সিলেবাস', 'Syllabus')], ['#/departments#facilities', L('সুবিধাসমূহ', 'Facilities')]] },
        { label: L('সহশিক্ষা', 'Co-Curriculum'), kids: [['#/co-curriculum#musabaqah', L('হিফয প্রতিযোগিতা', 'Hifz Competition')], ['#/co-curriculum#sports', L('খেলাধুলা ও শরীরচর্চা', 'Sports & Fitness')], ['#/co-curriculum#events', L('মাহফিল ও অনুষ্ঠান', 'Events & Programmes')], ['#/co-curriculum#debate', L('বক্তৃতা ও হামদ-নাত', 'Speech & Nasheed')]] },
        { label: L('ল্যাবরেটরি', 'Laboratory'), kids: [['#/laboratory#computer', L('কম্পিউটার ল্যাব', 'Computer Lab')], ['#/laboratory#science', L('বিজ্ঞান ল্যাব', 'Science Lab')], ['#/laboratory#library', L('লাইব্রেরি', 'Library')]] },
        { label: L('ভর্তি', 'Admission'), hl: true, kids: [['#/admission', L('ভর্তি তথ্য', 'Admission Info')], ['#/apply', L('অনলাইন আবেদন', 'Apply Online')], ['#/fees', L('বেতন ও ফি তালিকা', 'Fee Structure')], ['#/faq', L('সাধারণ জিজ্ঞাসা', 'FAQ')]] },
        { to: '#/result', label: L('ফলাফল', 'Result') },
        { to: '#/fee-payment', label: L('ফি পরিশোধ', 'Fees Payment') },
        { label: L('লগইন', 'Login'), kids: [['#/login', L('ছাত্র লগইন', 'Student Login')], ['#/login/admin', L('অ্যাডমিন লগইন', 'Admin Login')]] },
        { to: '#/notices', label: L('নোটিশ', 'Notices') },
        { label: L('যোগাযোগ', 'Contact'), kids: [['#/contact', L('যোগাযোগ ও ঠিকানা', 'Contact & Address')], ['#/donate', L('দান করুন', 'Donate')]] }
      ];
    },

    langSwitch(id) {
      return `<div class="lang-switch" ${id ? `id="${id}"` : ''} role="group" aria-label="Language"><button data-lang="bn" class="${I18N.lang === 'bn' ? 'on' : ''}">বাংলা</button><button data-lang="en" class="${I18N.lang === 'en' ? 'on' : ''}">English</button></div>`;
    },
    bindLang(root) {
      (root || document).querySelectorAll('.lang-switch button').forEach(b => b.onclick = () => { if (I18N.lang === b.dataset.lang) return; I18N.set(b.dataset.lang); this.rerender(); });
    },

    ticker() {
      const list = [...DB.data.notices].sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date)).slice(0, 6);
      const items = list.map(x => `<a href="#/notices">${ic('star')} ${esc(c(x.title))} <small>(${I18N.date(x.date)})</small></a>`).join('');
      return `<div class="ticker"><b>${ic('bell')} ${t('notices')}</b><div class="track"><div class="move">${items}${items}</div></div></div>`;
    },

    header(route) {
      const S = this.S;
      const cur = '#/' + route;
      const items = this.nav().map(it => {
        const active = it.home ? route === '' : it.to ? cur === it.to : it.kids.some(k => k[0].split('#').slice(0, 2).join('#') === cur);
        const cls = [active ? 'active' : '', it.hl ? 'hl' : ''].join(' ');
        if (it.home) return `<li><a href="#/" class="${cls} home-link" aria-label="${it.label}">${ic('home')}<img src="${this.logo()}" alt="" class="nav-logo"><span class="home-txt">${it.label}</span></a></li>`;
        if (!it.kids) return `<li><a href="${it.to}" class="${cls}">${it.label}</a></li>`;
        return `<li class="has-dd"><a href="#" class="${cls}" data-dd>${it.label} ${ic('chevDown')}</a><ul class="dropdown">${it.kids.map(k => `<li><a href="${k[0]}">${k[1]}</a></li>`).join('')}</ul></li>`;
      }).join('');
      return `
      <header class="site-header">
        <div class="container brand-row">
          <a href="#/" class="brand"><img src="${this.logo()}" alt="logo"><div><div class="brand-name">${esc(c(S.name))}</div><div class="brand-tag">${esc(c(S.tagline))}</div></div></a>
          <div class="brand-actions">
            <div class="social-top">
              <a href="${S.facebook}" target="_blank" rel="noopener" class="soc fb" aria-label="Facebook" title="Facebook">${ic('facebook')}</a>
              <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener" class="soc wa" aria-label="WhatsApp" title="WhatsApp">${ic('whatsapp')}</a>
            </div>
            ${this.langSwitch()}
            <button class="icon-btn nav-toggle" id="navOpen" aria-label="${t('menu')}">${ic('menu')}</button>
          </div>
        </div>
        <nav class="main-nav" id="mainNav">
          <button class="nav-close" id="navClose" aria-label="close">${ic('x')}</button>
          <div class="container"><ul>${items}<li class="nav-social"><a href="${S.facebook}" target="_blank" rel="noopener">${ic('facebook')} Facebook</a><a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener">${ic('whatsapp')} WhatsApp</a></li></ul></div>
        </nav>
        <div class="nav-backdrop" id="navBackdrop"></div>
      </header>
      ${this.ticker()}`;
    },

    footer() {
      const S = this.S;
      return `
      <footer class="site-footer">
        <div class="container foot-grid">
          <div>
            <div class="foot-brand"><img src="${this.logo()}" alt=""><b>${esc(c(S.name))}</b></div>
            <p>${esc(c(S.tagline))}। ${esc(c(S.ribbon))}।</p>
            <div class="socials">
              <a href="${S.facebook}" target="_blank" rel="noopener" aria-label="Facebook">${ic('facebook')}</a>
              <a href="https://wa.me/${S.whatsapp}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic('whatsapp')}</a>
              <a href="tel:${S.phones[0]}" aria-label="Call">${ic('phone')}</a>
              <a href="mailto:${S.email}" aria-label="Email">${ic('mail')}</a>
            </div>
          </div>
          <div><h4>${t('quickLinks')}</h4><ul>
            <li><a href="#/about">${t('aboutUs')}</a></li><li><a href="#/departments">${t('departments')}</a></li>
            <li><a href="#/teachers">${t('teachers')}</a></li><li><a href="#/huffaz">${t('huffaz')}</a></li><li><a href="#/gallery">${t('gallery')}</a></li>
          </ul></div>
          <div><h4>${t('admission')}</h4><ul>
            <li><a href="#/admission">${t('admissionInfo')}</a></li><li><a href="#/apply">${t('applyOnline')}</a></li>
            <li><a href="#/fees">${t('fees')}</a></li><li><a href="#/faq">${t('faq')}</a></li><li><a href="#/donate">${t('donate')}</a></li>
          </ul></div>
          <div><h4>${t('contact')}</h4><ul class="foot-contact">
            <li>${ic('pin')}<span>${esc(c(S.address))}</span></li>
            ${S.phones.map(p => `<li>${ic('phone')}<a href="tel:${p}">${this.phoneFmt(p)}</a></li>`).join('')}
            <li>${ic('mail')}<a href="mailto:${S.email}">${S.email}</a></li>
          </ul></div>
        </div>
        <div class="container foot-bottom">
          <span>© ${n(new Date().getFullYear())} ${esc(c(S.name))}। ${t('rights')}।</span>
          <span><a href="#/login/admin">${ic('lock')} ${t('adminLogin')}</a></span>
        </div>
      </footer>`;
    },

    floats() { return App.chatbot(); },

    /* ---------- router ---------- */
    route() {
      const raw = location.hash.replace(/^#\/?/, '');
      let [path, anchor] = raw.split('#'); path = path.split('?')[0];
      const parts = path.split('/').filter(Boolean);
      const key = parts[0] || '';
      const site = document.getElementById('site');
      const isPanel = ['student', 'admin'].includes(key);
      const fn = this.pages[key] || this.pages['404'];
      document.documentElement.lang = I18N.lang;
      if (isPanel) {
        site.innerHTML = fn(parts.slice(1));
      } else {
        site.innerHTML = this.header(path) + `<main id="main">${fn(parts.slice(1))}</main>` + this.footer() + this.floats();
        this.bindChrome();
      }
      (this.after || []).forEach(f => f()); this.after = [];
      if (anchor) { const el = document.getElementById(anchor); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60); }
      else if (!this._keepScroll) window.scrollTo(0, 0);
      this._keepScroll = false;
      this.reveal();
    },
    onReady(f) { (this.after = this.after || []).push(f); },
    rerender() { this._keepScroll = true; this.route(); },

    bindChrome() {
      const nav = document.getElementById('mainNav'), bd = document.getElementById('navBackdrop');
      const close = () => { nav.classList.remove('open'); bd.classList.remove('show'); };
      document.getElementById('navOpen').onclick = () => { nav.classList.add('open'); bd.classList.add('show'); };
      document.getElementById('navClose').onclick = close; bd.onclick = close;
      nav.querySelectorAll('a[data-dd]').forEach(a => a.addEventListener('click', e => {
        e.preventDefault(); if (window.innerWidth <= 900) a.parentElement.classList.toggle('open');
      }));
      nav.querySelectorAll('.dropdown a, li:not(.has-dd)>a').forEach(a => a.addEventListener('click', close));
      this.bindLang();
      App.bindChatbot();
      const hdr = document.querySelector('.site-header');
      const onScroll = () => { const y = window.scrollY; if (y > 140) hdr.classList.add('scrolled'); else if (y < 40) hdr.classList.remove('scrolled'); };
      window.onscroll = onScroll; onScroll();
    },

    reveal() {
      const els = document.querySelectorAll('[data-count]');
      const io = new IntersectionObserver(es => es.forEach(e => {
        if (!e.isIntersecting) return; io.unobserve(e.target);
        const el = e.target, end = +el.dataset.count, suf = el.dataset.suffix || ''; let v = 0; const step = Math.max(1, Math.round(end / 40));
        const tm = setInterval(() => { v = Math.min(end, v + step); el.textContent = n(v) + suf; if (v >= end) clearInterval(tm); }, 30);
      }), { threshold: .4 });
      els.forEach(e => io.observe(e));
    },

    /* ---------- modal & toast ---------- */
    modal(html, wide) {
      const m = document.getElementById('modal'), b = document.getElementById('modalBox');
      b.className = 'modal-box' + (wide ? ' wide' : '');
      b.innerHTML = `<button class="modal-close" aria-label="${t('close')}">${ic('x')}</button>` + html;
      m.classList.add('open');
      b.querySelector('.modal-close').onclick = () => this.closeModal();
      m.onclick = e => { if (e.target === m) this.closeModal(); };
      return b;
    },
    closeModal() { document.getElementById('modal').classList.remove('open'); },
    toast(msg) {
      const el = document.getElementById('toast'); el.innerHTML = ic('check') + ' ' + esc(msg); el.classList.add('show');
      clearTimeout(this._tt); this._tt = setTimeout(() => el.classList.remove('show'), 2600);
    },

    /* Floating button: quick registration (name + phone) or student login */
    openAuth(tab = 'reg') {
      const b = this.modal(`
        <div class="modal-head"><h3>${t('welcome')}</h3><p>${t('regSub')}</p></div>
        <div class="modal-body">
          <div class="seg"><button data-tab="reg" class="${tab === 'reg' ? 'on' : ''}">${t('register')}</button><button data-tab="login" class="${tab === 'login' ? 'on' : ''}">${t('studentLogin')}</button></div>
          <div id="authBody"></div>
        </div>`);
      const draw = tb => {
        b.querySelectorAll('.seg button').forEach(x => x.classList.toggle('on', x.dataset.tab === tb));
        const body = b.querySelector('#authBody');
        if (tb === 'reg') {
          body.innerHTML = `<form class="stack" id="regForm">
            <div class="field"><label>${t('name')} <span class="req">*</span></label><input name="name" required></div>
            <div class="field"><label>${t('mobile')} <span class="req">*</span></label><input name="phone" required inputmode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX"></div>
            <div class="field"><label>${t('purpose')}</label><select name="purpose"><option value="admission">${t('pAdmission')}</option><option value="info">${t('pInfo')}</option><option value="donation">${t('pDonation')}</option></select></div>
            <button class="btn btn-green btn-block">${t('submit')}</button>
          </form>`;
          body.querySelector('#regForm').onsubmit = e => {
            e.preventDefault(); const f = new FormData(e.target);
            DB.data.leads.unshift({ id: DB.uid('L'), name: f.get('name'), phone: f.get('phone'), purpose: f.get('purpose'), note: '', date: DB.today(), status: 'new' }); DB.save();
            body.innerHTML = `<div class="success">${ic('check')}<h3>${t('regDone')}</h3><p class="muted small" style="margin-top:8px">${t('newHere')} <a href="#/apply" style="color:var(--green);font-weight:600">${t('applyOnline')} →</a></p></div>`;
            body.querySelector('a').onclick = () => this.closeModal();
          };
        } else {
          body.innerHTML = this.loginForm('student', true);
          this.bindLogin(body, 'student');
        }
      };
      b.querySelectorAll('.seg button').forEach(x => x.onclick = () => draw(x.dataset.tab));
      draw(tab);
    },

    loginForm(role, compact) {
      const demo = { student: ['S-2026-001', '1234'], admin: ['admin', 'admin123'] }[role];
      return `<form class="stack" id="loginForm">
        <div class="field"><label>${t('userId')}</label><input name="id" required autocomplete="username" placeholder="${role === 'student' ? 'S-2026-001' : 'admin'}"></div>
        <div class="field"><label>${t('password')}</label><input name="pass" type="password" required autocomplete="current-password"></div>
        <div class="err" id="loginErr"></div>
        <button class="btn btn-green btn-block">${ic('lock')} ${t('loginBtn')}</button>
        <div class="demo-box"><b>${t('demoCreds')}:</b> ${t('userId')} <code>${demo[0]}</code> · ${t('password')} <code>${demo[1]}</code> <button type="button" class="btn btn-sm btn-ghost" id="fillDemo" style="margin-left:6px">${I18N.lang === 'bn' ? 'বসাও' : 'Fill'}</button></div>
        <p class="small muted center">${t('forgot')}</p>
      </form>`;
    },
    bindLogin(root, role) {
      const f = root.querySelector('#loginForm');
      const demo = { student: ['S-2026-001', '1234'], teacher: ['T-02', '1234'], admin: ['admin', 'admin123'] }[role];
      root.querySelector('#fillDemo').onclick = () => { f.id.value = demo[0]; f.pass.value = demo[1]; };
      root.querySelectorAll('a[href^="#/login"]').forEach(a => a.onclick = () => this.closeModal());
      f.onsubmit = e => {
        e.preventDefault();
        const u = DB.data.users[role].find(x => x.id.toLowerCase() === f.id.value.trim().toLowerCase() && x.pass === f.pass.value);
        if (!u) { root.querySelector('#loginErr').textContent = t('wrongLogin'); return; }
        this.setSession({ role, id: u.id }); this.closeModal(); location.hash = '#/' + role;
      };
    }
  };

  window.App = App;
  App.start = function () {
    I18N.set(I18N.lang);
    window.addEventListener('hashchange', () => this.route());
    document.addEventListener('keydown', e => { if (e.key === 'Escape') this.closeModal(); });
    this.route();
  };
})();
