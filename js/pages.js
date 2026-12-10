/* Public pages */
(function () {
  const { t, c, n, esc } = App;
  const D = () => DB.data;
  const S = () => DB.data.settings;
  const head = (title, sub) => `<div class="section-head"><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}<div class="ornament"><span></span></div></div>`;
  const banner = (title, crumb) => `<section class="page-banner" style="--pb:url('${Art.hero(0)}')"><div class="container"><h1>${title}</h1><div class="crumbs"><a href="#/">${t('home')}</a> / ${crumb || title}</div></div></section>`;
  const deptName = id => { const d = D().departments.find(x => x.id === id); return d ? c(d.name) : id; };
  App.deptName = deptName;
  const dayMon = d => { const dt = new Date(d); return { d: n(dt.getDate()), m: dt.toLocaleDateString(I18N.lang === 'bn' ? 'bn-BD' : 'en-GB', { month: 'short' }) }; };
  const sortedNotices = () => [...D().notices].sort((a, b) => (b.pinned - a.pinned) || b.date.localeCompare(a.date));

  function noticeList(list) {
    return list.map(x => { const dm = dayMon(x.date); return `<div class="notice-item" data-notice="${x.id}"><div class="notice-date"><b>${dm.d}</b><small>${dm.m}</small></div><div><h4>${esc(c(x.title))}${x.pinned ? `<span class="pin">${ic('bell')} ${t('pinned')}</span>` : ''}</h4><p>${esc(c(x.body))}</p></div></div>`; }).join('') || `<p class="empty">${t('noData')}</p>`;
  }
  function bindNotices() {
    document.querySelectorAll('[data-notice]').forEach(el => el.onclick = () => {
      const x = D().notices.find(z => z.id === el.dataset.notice);
      App.modal(`<div class="modal-head"><small>${I18N.date(x.date)}</small><h3>${esc(c(x.title))}</h3></div><div class="modal-body"><p style="white-space:pre-line">${esc(c(x.body))}</p></div>`);
    });
  }

  function admissionStrip() {
    if (!S().admissionOpen) return '';
    return `<section class="adm-strip"><div class="container">
      <div><h3><span class="pulse"></span>${n(c(S().admissionYear))} ${t('admissionStrip')}</h3><p>${t('boysSec')} · ${t('girlsSec')} · ${t('seatsLimited')}</p></div>
      <a href="#/apply" class="btn">${t('applyNow')} ${ic('arrowRight')}</a></div></section>`;
  }

  /* ---------------- HOME ---------------- */
  App.pages[''] = () => {
    const d = D(), s = S();
    const slides = d.slides.map((sl, i) => `<div class="slide ${i === 0 ? 'on' : ''}"><div class="slide-bg" style="background-image:url('${App.heroImg(sl, i)}')"></div>
      <div class="container slide-content"><span class="kicker">${ic('star')} ${t('since')} ${n(c(s.established))} · ${esc(c(s.tagline))}</span>
        <h1>${esc(c(sl.title))}</h1><p>${esc(c(sl.sub))}</p>
        <div class="cta"><a href="#/apply" class="btn btn-gold">${t('applyNow')} ${ic('arrowRight')}</a><a href="#/about" class="btn btn-outline" style="color:#fff">${t('learnMore')}</a></div></div></div>`).join('');
    App.onReady(() => { heroSlider(); bindNotices(); bindConnect(); });
    return `
    <section class="hero has-connect" id="hero">${slides}
      <div class="hero-dots">${d.slides.map((_, i) => `<button class="${i === 0 ? 'on' : ''}" data-i="${i}" aria-label="slide ${i + 1}"></button>`).join('')}</div>
      <div class="hero-arrows"><button data-dir="-1" aria-label="prev">${ic('chevLeft')}</button><button data-dir="1" aria-label="next">${ic('chevRight')}</button></div>
    </section>
    ${connectBox()}

    <section class="section">
      <div class="container">${head(t('whyUs'), c(s.ribbon))}
        <div class="grid g4">${[['gradcap', 'why1'], ['users', 'why2'], ['shield', 'why3'], ['monitor', 'why4']].map(([i, k]) => `<div class="feature"><div class="ico">${ic(i)}</div><h3>${t(k)}</h3><p>${t(k + 'd')}</p></div>`).join('')}</div>
      </div>
    </section>

    <section class="section alt">
      <div class="container split">
        <div class="media"><img src="${s.banner}" alt="${esc(c(s.name))}"><div class="badge"><b>${n(c(s.established))}</b>${t('since')}</div></div>
        <div><div class="eyebrow">${ic('star')} ${t('aboutUs')}</div><h2>${esc(c(s.name))}</h2>
          <p>${I18N.lang === 'bn' ? 'রাজশাহীর কাশিয়াডাঙ্গায় অবস্থিত ফাইযুল কুরআন হিফয মাদরাসা একটি হিফয ও জেনারেল শিক্ষা সমন্বিত প্রতিষ্ঠান। আমরা বিশ্বাস করি, একজন শিশু কুরআনের হাফেয হওয়ার পাশাপাশি আধুনিক শিক্ষাতেও সমান দক্ষ হতে পারে।' : 'Located in Kashiadanga, Rajshahi, Faizul Quran Hifz Madrasa combines Hifz with general education. We believe a child can become a Hafiz of the Quran while excelling in modern education too.'}</p>
          <ul class="ticks">${[t('boysSec'), t('girlsSec'), (I18N.lang === 'bn' ? 'আবাসিক, অনাবাসিক ও ডে-কেয়ার সুবিধা' : 'Residential, non-residential and day-care'), c(d.achievements[0].title)].map(x => `<li>${ic('check')}<span>${esc(x)}</span></li>`).join('')}</ul>
          <a href="#/about" class="btn btn-green">${t('learnMore')} ${ic('arrowRight')}</a></div>
      </div>
    </section>

    <section class="section"><div class="container">${head(t('ourDepts'), t('deptSub'))}
      <div class="grid g5">${d.departments.map(x => `<a href="#/departments#${x.id}" class="card dept-card"><div class="ico">${ic(x.icon)}</div><h3>${esc(c(x.name))}</h3><span class="note">${esc(c(x.note))}</span><p>${esc(c(x.desc))}</p></a>`).join('')}</div>
      <div class="grid g3" style="margin-top:28px">${d.facilities.map(x => `<div class="card facility"><div class="ico">${ic(x.icon)}</div><div><h4>${esc(c(x.name))}</h4><p>${esc(c(x.desc))}</p></div></div>`).join('')}</div>
    </div></section>

    <section class="section stats"><div class="container grid g4">${d.stats.map(x => `<div class="stat"><b data-count="${x.n}" data-suffix="${x.suffix}">${n(x.n)}${x.suffix}</b><span>${esc(c(x.label))}</span></div>`).join('')}</div></section>

    <section class="section"><div class="container">
      <div class="grid g2" style="gap:40px;align-items:start">
        <div><div class="eyebrow">${ic('bell')} ${t('notices')}</div><h2 style="font-family:var(--head);color:var(--green-dark);font-size:1.9rem;margin-bottom:10px">${t('latestNotices')}</h2>
          <div>${noticeList(sortedNotices().slice(0, 4))}</div><a href="#/notices" class="btn btn-ghost" style="margin-top:14px">${t('viewAll')} ${ic('arrowRight')}</a></div>
        <div><div class="eyebrow">${ic('trophy')} ${t('achievements')}</div><h2 style="font-family:var(--head);color:var(--green-dark);font-size:1.9rem;margin-bottom:16px">${t('huffaz')}</h2>
          <div class="stack">${d.achievements.map(a => `<div class="card ach">${ic('trophy')}<div><b>${esc(c(a.title))}</b><div class="small muted">${n(a.year)}</div></div></div>`).join('')}</div>
          <div class="grid g2" style="margin-top:16px;gap:14px">${d.huffaz.slice(0, 4).map(h => `<div class="card hafiz" style="padding:14px"><div class="medal">${ic('star')}</div><div><h4 style="font-size:1rem">${esc(c(h.name))}</h4><small>${esc(c(h.note))}</small></div></div>`).join('')}</div>
          <a href="#/huffaz" class="btn btn-ghost" style="margin-top:14px">${t('viewAll')} ${ic('arrowRight')}</a></div>
      </div></div></section>

    <section class="section alt"><div class="container">${head(t('parentsSay'))}
      <div class="grid g3">${d.testimonials.map(x => `<div class="card testi"><span class="q">${ic('quote')}</span><div class="stars">${ic('star')}${ic('star')}${ic('star')}${ic('star')}${ic('star')}</div><p>${esc(c(x.text))}</p><div class="who"><div class="av">${esc(c(x.name)).replace(/^(মোঃ |মোসাঃ |Md\. |Mst\. )/, '').charAt(0)}</div><div><b>${esc(c(x.name))}</b><small>${esc(c(x.rel))}</small></div></div></div>`).join('')}</div>
    </div></section>

    <section class="section"><div class="container">${head(t('gallery'))}
      <div class="gallery">${d.gallery.slice(0, 6).map((g, i) => `<figure><img src="${App.img(g, i + 2, g.art)}" alt="${esc(c(g.cap))}"><figcaption>${esc(c(g.cap))}</figcaption></figure>`).join('')}</div>
      <div class="center" style="margin-top:24px"><a href="#/gallery" class="btn btn-ghost">${t('viewAll')} ${ic('arrowRight')}</a></div>
    </div></section>

    ${fbSection()}

    <section class="section" style="padding-top:0"><div class="container"><div class="cta-band">
      <div><h2>${n(c(s.admissionYear))} ${t('admissionStrip')}</h2><p>${t('regSub')}</p></div>
      <div class="row"><a href="#/apply" class="btn btn-gold">${t('applyNow')}</a><a href="tel:${s.phones[0]}" class="btn btn-outline" style="color:#fff">${ic('phone')} ${App.phoneFmt(s.phones[0])}</a></div>
    </div></div></section>`;
  };


  /* Gold "Connect with us" box overlapping the bottom of the hero (collects numbers for follow-up) */
  function connectBox() {
    const s = S(), bn = I18N.lang === 'bn';
    return `<section class="connect-wrap"><div class="container"><form class="connect-box" id="connectForm" novalidate>
      ${s.admissionOpen ? `<a href="#/apply" class="cx-pill"><span class="pulse"></span>${n(c(s.admissionYear))} ${t('admissionStrip')} · ${t('applyNow')} ${ic('arrowRight')}</a>` : ''}
      <h2>${bn ? 'আমাদের সাথে যুক্ত হোন' : 'Connect With Us'}</h2>
      <p class="cx-sub">${bn ? 'আপনার নাম ও মোবাইল নম্বর দিন, মাদরাসার অফিস থেকে কল করে ভর্তি ও অন্যান্য তথ্য জানানো হবে।' : 'Leave your name and mobile number and the madrasa office will call you with admission and other details.'}</p>
      <div class="cx-grid">
        <div class="field"><label>${t('name')} <span class="req">*</span></label><input name="name" required placeholder="${bn ? 'আপনার নাম লিখুন' : 'Your name'}"></div>
        <div class="field"><label>${t('mobile')} <span class="req">*</span></label><input name="phone" required inputmode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX"></div>
        <div class="field"><label>${t('purpose')}</label><select name="purpose"><option value="admission">${t('pAdmission')}</option><option value="info">${t('pInfo')}</option><option value="donation">${t('pDonation')}</option></select></div>
        <div class="field"><label class="hide-sm">&nbsp;</label><button class="btn btn-green btn-block">${ic('phone')} ${bn ? 'যুক্ত হোন' : 'Connect'}</button></div>
      </div>
      <p class="cx-msg" id="cxMsg"></p>
      <p class="cx-foot">${bn ? 'সরাসরি কথা বলতে কল করুন' : 'To talk directly, call'} <a href="tel:${s.phones[0]}">${App.phoneFmt(s.phones[0])}</a> ${bn ? 'অথবা' : 'or'} <a href="tel:${s.phones[1] || s.phones[0]}">${App.phoneFmt(s.phones[1] || s.phones[0])}</a></p>
    </form></div></section>`;
  }
  function bindConnect() {
    const f = document.getElementById('connectForm'); if (!f) return;
    f.onsubmit = e => {
      e.preventDefault();
      const msg = document.getElementById('cxMsg'), bn = I18N.lang === 'bn';
      const phone = f.phone.value.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d)).replace(/\D/g, '').replace(/^88/, '');
      if (!f.name.value.trim()) { msg.className = 'cx-msg err'; msg.textContent = bn ? 'অনুগ্রহ করে নাম লিখুন।' : 'Please enter your name.'; return f.name.focus(); }
      if (!/^01[3-9]\d{8}$/.test(phone)) { msg.className = 'cx-msg err'; msg.textContent = bn ? 'সঠিক ১১ সংখ্যার মোবাইল নম্বর দিন (01XXXXXXXXX)।' : 'Enter a valid 11-digit mobile number (01XXXXXXXXX).'; return f.phone.focus(); }
      D().leads.unshift({ id: DB.uid('L'), name: f.name.value.trim(), phone, purpose: f.purpose.value, note: bn ? 'হোমপেজ ফর্ম' : 'Homepage form', date: DB.today(), status: 'new' }); DB.save();
      f.reset(); msg.className = 'cx-msg ok'; msg.innerHTML = ic('check') + ' ' + t('regDone');
    };
  }

  function fbSection() {
    const s = S();
    const posts = [
      { txt: { bn: 'বার্ষিক পরীক্ষা ২০২৬ সম্পন্ন হয়েছে। সকল শিক্ষার্থী ও অভিভাবকদের জাযাকাল্লাহু খাইরান।', en: 'Annual Exam 2026 is complete. JazakAllahu khairan to all students and guardians.' }, ago: { bn: '৪ দিন আগে', en: '4 days ago' }, art: 'book' },
      { txt: { bn: '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে! নার্সারি থেকে ৮ম শ্রেণি (বালক) ও প্রি-প্লে থেকে ৮ম শ্রেণি (বালিকা)।', en: 'Admission open for 2027! Nursery to Class 8 (boys) and Pre-play to Class 8 (girls).' }, ago: { bn: '৬ দিন আগে', en: '6 days ago' }, art: 'students' }
    ];
    return `<section class="section alt"><div class="container">${head(t('fromFacebook'), t('fbSub'))}
      <div class="fb-wrap">
        <div class="fb-page"><div class="fb-cover"></div><div class="fb-body"><img src="${App.logo()}" alt=""><h4>${esc(c(s.name))}</h4><small>${n('10K')} ${t('followers')} · ${esc(c(s.tagline))}</small>
          <a href="${s.facebook}" target="_blank" rel="noopener" class="btn fb-btn btn-block">${ic('facebook')} ${t('followFb')}</a></div></div>
        <div><div class="fb-posts">${posts.map((p, i) => `<a class="card fb-post" href="${s.facebook}" target="_blank" rel="noopener"><div class="head"><img src="${App.logo()}" alt=""><div><b>${esc(c(s.name))}</b><small>${c(p.ago)} · ${ic('globe')}</small></div></div><p>${esc(c(p.txt))}</p><img class="ph" src="${Art.make(i + 1, p.art)}" alt=""></a>`).join('')}</div>
          <p class="small muted" style="margin-top:12px">${ic('help')} ${t('fbFeedNote')}</p></div>
      </div></div></section>`;
  }

  function heroSlider() {
    const hero = document.getElementById('hero'); if (!hero) return;
    const sl = hero.querySelectorAll('.slide'), dots = hero.querySelectorAll('.hero-dots button'); let i = 0;
    const go = k => { i = (k + sl.length) % sl.length; sl.forEach((x, j) => x.classList.toggle('on', j === i)); dots.forEach((x, j) => x.classList.toggle('on', j === i)); };
    dots.forEach(d => d.onclick = () => { go(+d.dataset.i); reset(); });
    hero.querySelectorAll('.hero-arrows button').forEach(b => b.onclick = () => { go(i + +b.dataset.dir); reset(); });
    let tm; const reset = () => { clearInterval(tm); tm = setInterval(() => { if (!document.body.contains(hero)) return clearInterval(tm); go(i + 1); }, 6000); };
    reset();
    let x0 = null; hero.addEventListener('touchstart', e => x0 = e.touches[0].clientX, { passive: true });
    hero.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { go(i + (dx < 0 ? 1 : -1)); reset(); } x0 = null; });
  }

  /* ---------------- ABOUT ---------------- */
  App.pages.about = () => {
    const s = S(), bn = I18N.lang === 'bn';
    const principal = D().teachers[0];
    return banner(t('aboutUs')) + `
    <section class="section"><div class="container split">
      <div class="media"><img src="${s.banner}" alt=""><div class="badge"><b>${n(c(s.established))}</b>${t('established')}</div></div>
      <div><div class="eyebrow">${ic('star')} ${t('aboutUs')}</div><h2>${esc(c(s.name))}</h2>
        <p>${bn ? 'ফাইযুল কুরআন হিফয মাদরাসা রাজশাহী শহরের কাশিয়াডাঙ্গা এলাকার মোল্লাপাড়ায় (পুরাতন বোর্ড ঘর) অবস্থিত। প্রতিষ্ঠার পর থেকে আমরা কুরআনের হিফয ও আধুনিক জেনারেল শিক্ষাকে একসাথে করে শিক্ষার্থীদের পূর্ণাঙ্গ মানুষ হিসেবে গড়ে তোলার চেষ্টা করছি।' : 'Faizul Quran Hifz Madrasa is located at Mollapara (Old Board Ghor), Kashiadanga, Rajshahi. Since its founding we have combined Quran memorisation with modern general education to raise well-rounded students.'}</p>
        <p>${bn ? 'বালক ও বালিকাদের জন্য আলাদা শাখা, অভিজ্ঞ হাফেয ও শিক্ষকমণ্ডলী, আবাসিক-অনাবাসিক-ডে-কেয়ার সুবিধা এবং ডিজিটাল অগ্রগতি রিপোর্ট আমাদের বিশেষত্ব।' : 'Separate boys and girls sections, experienced Huffaz and teachers, residential/non-residential/day-care options and digital progress reports set us apart.'}</p>
        <ul class="ticks">${D().achievements.map(a => `<li>${ic('check')}<span>${esc(c(a.title))}</span></li>`).join('')}</ul></div>
    </div></section>
    <section class="section alt"><div class="container grid g2">
      <div class="card"><div class="feature" style="border:0;padding:0;text-align:left"><div class="ico" style="margin:0 0 12px">${ic('star')}</div><h3>${t('mission')}</h3><p>${bn ? 'প্রতিটি শিক্ষার্থীকে সহীহ তাজবীদসহ পূর্ণ কুরআনের হাফেয বানানো, পাশাপাশি জেনারেল শিক্ষায় এমন দক্ষ করে তোলা যাতে হিফয শেষে মূলধারার শিক্ষায় সহজে এগিয়ে যেতে পারে।' : 'To make every student a Hafiz with correct Tajweed while keeping them strong in general education so they move on smoothly after Hifz.'}</p></div></div>
      <div class="card"><div class="feature" style="border:0;padding:0;text-align:left"><div class="ico" style="margin:0 0 12px">${ic('heart')}</div><h3>${t('vision')}</h3><p>${bn ? 'কুরআনের আলোয় আলোকিত, চরিত্রবান ও দক্ষ একটি প্রজন্ম গড়ে তোলা, যারা দ্বীন ও দুনিয়া উভয় ক্ষেত্রে নেতৃত্ব দেবে।' : 'To raise a generation enlightened by the Quran, of good character and skill, who lead in both faith and worldly life.'}</p></div></div>
    </div></section>
    <section class="section" id="principal"><div class="container split">
      <div><div class="eyebrow">${ic('quote')} ${t('principalMsg')}</div><h2>${esc(c(principal.name))}</h2><p class="muted" style="color:var(--gold);font-weight:600">${esc(c(principal.role))}</p>
        <p>${bn ? 'আলহামদুলিল্লাহ। আল্লাহর অশেষ রহমতে আমাদের প্রতিষ্ঠান থেকে প্রতি বছর অনেক শিক্ষার্থী হিফয সম্পন্ন করছে এবং বিভিন্ন প্রতিযোগিতায় সাফল্য অর্জন করছে। আমরা চাই প্রতিটি শিশু কুরআনকে হৃদয়ে ধারণ করুক এবং আদর্শ মানুষ হয়ে উঠুক। অভিভাবকদের আন্তরিক সহযোগিতা কামনা করছি।' : 'Alhamdulillah. By Allah\'s mercy many students complete Hifz with us every year and win competitions. We want every child to hold the Quran in their heart and grow into an exemplary person. We seek the sincere cooperation of guardians.'}</p></div>
      <div class="media"><img src="${App.img(principal, 0, 'teacher')}" alt=""></div>
    </div></section>`;
  };

  /* ---------------- TEACHERS ---------------- */
  App.pages.teachers = () => banner(t('teachers')) + `<section class="section"><div class="container">${head(t('teachers'))}
    <div class="grid g3">${D().teachers.map((x, i) => `<div class="card teacher"><img src="${App.img(x, i, 'teacher')}" alt=""><div class="info"><h4>${esc(c(x.name))}</h4><div class="role">${esc(c(x.role))}</div><div class="qual">${esc(c(x.qual))}</div></div></div>`).join('')}</div></div></section>`;

  /* ---------------- HUFFAZ ---------------- */
  App.pages.huffaz = () => banner(t('huffaz')) + `<section class="section"><div class="container">${head(t('achievements'))}
    <div class="grid g3">${D().achievements.map(a => `<div class="card ach">${ic('trophy')}<div><b>${esc(c(a.title))}</b><div class="small muted">${n(a.year)}</div></div></div>`).join('')}</div></div></section>
    <section class="section alt"><div class="container">${head(t('huffaz'), I18N.lang === 'bn' ? 'আমাদের প্রতিষ্ঠান থেকে যারা পূর্ণ কুরআন হিফয সম্পন্ন করেছেন' : 'Students who completed memorising the whole Quran with us')}
    <div class="grid g3">${D().huffaz.map(h => `<div class="card hafiz"><div class="medal">${ic('star')}</div><div><h4>${esc(c(h.name))}</h4><small>${n(h.year)} · ${esc(c(h.note))}</small></div></div>`).join('')}</div></div></section>`;

  /* ---------------- DEPARTMENTS ---------------- */
  App.pages.departments = () => banner(t('departments')) + `<section class="section"><div class="container">${head(t('ourDepts'), t('deptSub'))}
    <div class="stack" style="gap:22px">${D().departments.map((x, i) => `<div class="card split dept-row" id="${x.id}" style="grid-template-columns:${i % 2 ? '1fr 260px' : '260px 1fr'};gap:28px;padding:22px">
      <img src="${Art.make(i, ['book', 'book', 'mosque', 'lantern', 'trophy'][i], c(x.name))}" alt="" style="border-radius:14px;${i % 2 ? 'order:2' : ''}">
      <div><span class="note tag gold">${esc(c(x.note))}</span><h2 style="margin-top:6px">${esc(c(x.name))}</h2><p>${esc(c(x.desc))}</p><a href="#/apply?dept=${x.id}" class="btn btn-green btn-sm">${t('applyNow')}</a></div></div>`).join('')}</div>
    </div></section>
    <section class="section alt" id="facilities"><div class="container">${head(t('facilities'))}
      <div class="grid g3">${D().facilities.map(x => `<div class="card facility"><div class="ico">${ic(x.icon)}</div><div><h4>${esc(c(x.name))}</h4><p>${esc(c(x.desc))}</p></div></div>`).join('')}</div>
      <div class="grid g2" style="margin-top:24px"><div class="card"><h4 style="font-family:var(--head);color:var(--green-dark)">${ic('users')} ${I18N.lang === 'bn' ? 'বালক শাখা' : 'Boys section'}</h4><p class="muted">${t('boysSec')}</p></div><div class="card"><h4 style="font-family:var(--head);color:var(--green-dark)">${ic('users')} ${I18N.lang === 'bn' ? 'বালিকা শাখা' : 'Girls section'}</h4><p class="muted">${t('girlsSec')}</p></div></div>
    </div></section>`;

  /* ---------------- ADMISSION INFO ---------------- */
  App.pages.admission = () => {
    const s = S();
    return banner(t('admissionInfo')) + admissionStrip() + `
    <section class="section"><div class="container">${head(t('steps'))}
      <div class="steps">${['s1', 's2', 's3', 's4'].map(k => `<div class="step"><h4>${t(k)}</h4></div>`).join('')}</div></div></section>
    <section class="section alt"><div class="container grid g2" style="align-items:start">
      <div class="card"><h3 style="font-family:var(--head);color:var(--green-dark);margin-bottom:12px">${ic('file')} ${t('docs')}</h3><ul class="ticks">${['d1', 'd2', 'd3', 'd4'].map(k => `<li>${ic('check')}<span>${t(k)}</span></li>`).join('')}</ul></div>
      <div class="card"><h3 style="font-family:var(--head);color:var(--green-dark);margin-bottom:12px">${ic('gradcap')} ${t('departments')}</h3><ul class="ticks">${D().departments.map(x => `<li>${ic('check')}<span><b>${esc(c(x.name))}</b> · ${esc(c(x.note))}</span></li>`).join('')}</ul></div>
    </div></section>
    <section class="section"><div class="container"><div class="cta-band"><div><h2>${t('applyOnline')}</h2><p>${t('appNext')}</p></div><div class="row"><a href="#/apply" class="btn btn-gold">${t('applyNow')}</a><a href="#/fees" class="btn btn-outline" style="color:#fff">${t('fees')}</a></div></div></div></section>`;
  };

  /* ---------------- APPLY FORM ---------------- */
  App.pages.apply = () => {
    const pre = (location.hash.match(/dept=(\w+)/) || [])[1];
    App.onReady(() => {
      document.getElementById('applyForm').onsubmit = e => {
        e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
        const id = 'A-' + (1000 + D().applications.length + 1);
        D().applications.unshift({ id, date: DB.today(), status: 'pending', ...f });
        D().leads.unshift({ id: DB.uid('L'), name: f.guardian, phone: f.phone, purpose: 'admission', note: (I18N.lang === 'bn' ? 'অনলাইন আবেদন ' : 'Online application ') + id, date: DB.today(), status: 'new' });
        DB.save();
        const fee = D().fees[0][f.residence] || D().fees[0].res; const paid = !!f.payNow; const trx = paid ? 'TRX' + Date.now().toString(36).toUpperCase() : '';
        App.sendToOffice && App.sendToOffice({ id: 'W' + Date.now().toString(36), type: 'admission', ts: Date.now(), webId: id, name: f.student, guardian: f.guardian, phone: f.phone, dept: f.dept, residence: f.residence, amount: paid ? fee : 0, method: paid ? f.method : '', trx });
        e.target.outerHTML = `<div class="success">${ic('check')}<h3>${t('appDone')} ${n(id)}</h3>${paid ? `<p class="muted">${I18N.lang === 'bn' ? 'ভর্তি ফি' : 'Admission fee'} ৳${n(fee)} · ${esc(f.method)} · TrxID <b>${trx}</b></p>` : ''}<p class="muted">${t('appNext')}</p><a href="#/" class="btn btn-green" style="margin-top:16px">${t('home')}</a></div>`;
        window.scrollTo({ top: 200, behavior: 'smooth' });
      };
    });
    const r = (name, opts) => `<div class="radio-row">${opts.map(([v, l], i) => `<label><input type="radio" name="${name}" value="${v}" ${i === 0 ? 'checked' : ''} required> ${l}</label>`).join('')}</div>`;
    return banner(t('applyOnline'), `<a href="#/admission">${t('admission')}</a> / ${t('applyOnline')}`) + `
    <section class="section alt"><div class="container" style="max-width:880px"><div class="form-card">
      <form id="applyForm" class="form-grid">
        <div class="form-section-title">${t('studentInfo')}</div>
        <div class="field full"><label>${t('name')} <span class="req">*</span></label><input name="student" required></div>
        <div class="field"><label>${t('dob')} <span class="req">*</span></label><input type="date" name="dob" required></div>
        <div class="field"><label>${t('gender')}</label>${r('gender', [['male', t('male')], ['female', t('female')]])}</div>
        <div class="field"><label>${t('dept')} <span class="req">*</span></label><select name="dept" required>${D().departments.map(x => `<option value="${x.id}" ${pre === x.id ? 'selected' : ''}>${esc(c(x.name))}</option>`).join('')}</select></div>
        <div class="field"><label>${t('residence')}</label><select name="residence"><option value="res">${t('residential')}</option><option value="non">${t('nonResidential')}</option><option value="day">${t('dayCare')}</option></select></div>
        <div class="field full"><label>${t('prevEdu')}</label><input name="prev" placeholder="${I18N.lang === 'bn' ? 'যেমন: নাযেরা সম্পন্ন, ৫ পারা হিফয' : 'e.g. Nazera completed, 5 paras memorised'}"></div>
        <div class="form-section-title">${t('guardianInfo')}</div>
        <div class="field"><label>${t('guardian')} <span class="req">*</span></label><input name="guardian" required></div>
        <div class="field"><label>${t('mobile')} <span class="req">*</span></label><input name="phone" required inputmode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX"></div>
        <div class="field full"><label>${t('address')}</label><textarea name="address"></textarea></div>
        <div class="form-section-title">${I18N.lang === 'bn' ? 'ভর্তি ফি (অনলাইনে)' : 'Admission fee (online)'}</div>
        <div class="field full"><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" name="payNow" value="1" checked style="width:auto"> ${I18N.lang === 'bn' ? 'এখনই bKash/Nagad/Rocket এ ভর্তি ফি দিন' : 'Pay the admission fee now with bKash/Nagad/Rocket'} <span class="muted">(৳${n(D().fees[0].res)} / ৳${n(D().fees[0].non)} / ৳${n(D().fees[0].day)})</span></label>
          ${r('method', [['bKash', 'bKash'], ['Nagad', 'Nagad'], ['Rocket', 'Rocket']])}<small class="muted">${I18N.lang === 'bn' ? 'ডেমো: পেমেন্ট সফল ধরে নেওয়া হবে। মাদরাসা অফিস যাচাই করে ভর্তি নিশ্চিত করবে।' : 'Demo: payment is assumed successful. The madrasa office verifies it and confirms the admission.'}</small></div>
        <div class="full"><button class="btn btn-green btn-block">${ic('check')} ${t('submit')}</button></div>
      </form></div></div></section>`;
  };

  /* ---------------- FEES ---------------- */
  App.pages.fees = () => banner(t('fees')) + `<section class="section"><div class="container" style="max-width:960px">${head(t('fees'))}
    <div class="table-wrap"><table><thead><tr><th>${I18N.lang === 'bn' ? 'খাত' : 'Item'}</th><th>${t('residential')}</th><th>${t('nonResidential')}</th><th>${t('dayCare')}</th></tr></thead>
    <tbody>${D().fees.map(f => `<tr><td><b>${esc(c(f.item))}</b></td>${['res', 'non', 'day'].map(k => `<td>${f[k] ? '৳ ' + n(f[k].toLocaleString('en-IN')) : '—'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
    <p class="small muted" style="margin-top:12px">${t('feeNote')}</p>
    <div class="cta-band" style="margin-top:36px"><div><h2>${t('faq')}</h2><p>${c(D().faq[2].q)}</p></div><div class="row"><a href="#/faq" class="btn btn-gold">${t('faq')}</a></div></div></div></section>`;

  /* ---------------- FAQ ---------------- */
  App.pages.faq = () => banner(t('faq')) + `<section class="section"><div class="container faq" style="max-width:860px">${head(t('faq'))}
    ${D().faq.map((x, i) => `<details ${i === 0 ? 'open' : ''}><summary>${esc(c(x.q))} ${ic('chevDown')}</summary><p>${esc(c(x.a))}</p></details>`).join('')}
    <div class="card center" style="margin-top:26px"><p>${I18N.lang === 'bn' ? 'আর কোনো প্রশ্ন আছে?' : 'Have another question?'}</p><div class="toolbar" style="justify-content:center;margin-top:10px"><a href="tel:${S().phones[0]}" class="btn btn-green">${ic('phone')} ${t('callNow')}</a><a href="https://wa.me/${S().whatsapp}" target="_blank" rel="noopener" class="btn btn-ghost">${ic('whatsapp')} ${t('whatsapp')}</a></div></div>
  </div></section>`;

  /* ---------------- NOTICES ---------------- */
  App.pages.notices = () => { App.onReady(bindNotices); return banner(t('notices')) + `<section class="section"><div class="container" style="max-width:860px"><div class="card">${noticeList(sortedNotices())}</div></div></section>`; };

  /* ---------------- GALLERY ---------------- */
  App.pages.gallery = () => {
    App.onReady(() => {
      const tabs = document.querySelectorAll('.tabs button');
      tabs.forEach(b => b.onclick = () => { tabs.forEach(x => x.classList.toggle('on', x === b)); document.getElementById('gPhotos').style.display = b.dataset.t === 'p' ? '' : 'none'; document.getElementById('gVideos').style.display = b.dataset.t === 'v' ? '' : 'none'; });
      document.querySelectorAll('#gPhotos figure').forEach(f => f.onclick = () => App.modal(`<img src="${f.querySelector('img').src}" style="width:100%;border-radius:20px 20px 0 0"><div class="modal-body"><b>${f.querySelector('figcaption').textContent}</b></div>`, true));
    });
    return banner(t('gallery')) + `<section class="section"><div class="container">
      <div class="tabs"><button class="on" data-t="p">${ic('image')} ${t('photos')}</button><button data-t="v">${ic('play')} ${t('videos')}</button></div>
      <div class="gallery" id="gPhotos">${D().gallery.map((g, i) => `<figure><img src="${App.img(g, i + 2, g.art)}" alt=""><figcaption>${esc(c(g.cap))}</figcaption></figure>`).join('')}</div>
      <div class="grid g3" id="gVideos" style="display:none">${D().videos.map((v, i) => `<a class="video-card" href="${S().facebook}/videos" target="_blank" rel="noopener"><img src="${Art.make(i + 3, 'mosque')}" alt=""><div class="play"><span>${ic('play')}</span></div><figcaption>${esc(c(v.cap))}</figcaption></a>`).join('')}</div>
    </div></section>`;
  };

  /* ---------------- DONATE ---------------- */
  App.pages.donate = () => {
    const s = S();
    App.onReady(() => document.querySelectorAll('[data-copy]').forEach(b => b.onclick = () => { navigator.clipboard && navigator.clipboard.writeText(b.dataset.copy); App.toast(t('copied')); }));
    return banner(t('donate')) + `<section class="section"><div class="container" style="max-width:900px">${head(t('donateTitle'), t('donateSub'))}
      <div class="grid g2">
        <div class="pay-card bkash"><h3>bKash</h3><small>${t('personal')}</small><div class="num">${n(s.bkash)}</div><button class="btn btn-sm" data-copy="${s.bkash}">${ic('copy')} ${t('copy')}</button></div>
        <div class="pay-card nagad"><h3>Nagad</h3><small>${t('personal')}</small><div class="num">${n(s.nagad)}</div><button class="btn btn-sm" data-copy="${s.nagad}">${ic('copy')} ${t('copy')}</button></div>
      </div>
      <p class="center muted" style="margin-top:20px">${ic('help')} ${t('donateNote')}</p>
      <div class="grid g3" style="margin-top:36px">${[['book', I18N.lang === 'bn' ? 'এতিম শিক্ষার্থীর পড়াশোনা' : 'Orphan student education'], ['home', I18N.lang === 'bn' ? 'ভবন নির্মাণ' : 'Building construction'], ['heart', I18N.lang === 'bn' ? 'শিক্ষার্থীদের খাবার' : 'Students\' meals']].map(([i, l]) => `<div class="feature card"><div class="ico">${ic(i)}</div><h3>${l}</h3></div>`).join('')}</div>
    </div></section>`;
  };

  /* ---------------- CONTACT ---------------- */
  App.pages.contact = () => {
    const s = S();
    App.onReady(() => document.getElementById('contactForm').onsubmit = e => {
      e.preventDefault(); const f = Object.fromEntries(new FormData(e.target));
      D().leads.unshift({ id: DB.uid('L'), name: f.name, phone: f.phone, purpose: 'info', note: f.msg, date: DB.today(), status: 'new' }); DB.save();
      e.target.reset(); App.toast(t('msgDone'));
    });
    return banner(t('contact')) + `<section class="section"><div class="container">
      <div class="grid g2" style="gap:36px;align-items:start">
        <div class="contact-cards">
          <div class="card c-card"><div class="ico">${ic('pin')}</div><div><small>${t('address')}</small><b>${esc(c(s.address))}</b></div></div>
          ${s.phones.map(p => `<a class="card c-card" href="tel:${p}"><div class="ico">${ic('phone')}</div><div><small>${t('phone')}</small><b>${App.phoneFmt(p)}</b></div></a>`).join('')}
          <a class="card c-card" href="mailto:${s.email}"><div class="ico">${ic('mail')}</div><div><small>${t('email')}</small><b>${s.email}</b></div></a>
          <a class="card c-card" href="${s.facebook}" target="_blank" rel="noopener"><div class="ico">${ic('facebook')}</div><div><small>Facebook</small><b>/FaizulQuranHifzMadrasa</b></div></a>
        </div>
        <div class="form-card"><h3 style="font-family:var(--head);color:var(--green-dark);margin-bottom:14px">${t('sendMsg')}</h3>
          <form id="contactForm" class="stack"><div class="field"><label>${t('name')}</label><input name="name" required></div><div class="field"><label>${t('mobile')}</label><input name="phone" required inputmode="numeric" pattern="01[3-9][0-9]{8}" placeholder="01XXXXXXXXX"></div><div class="field"><label>${t('message')}</label><textarea name="msg" required></textarea></div><button class="btn btn-green">${ic('arrowRight')} ${t('send')}</button></form></div>
      </div>
      <iframe class="map" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${encodeURIComponent(s.mapQuery)}&output=embed" title="map"></iframe>
    </div></section>`;
  };

  App.pages['404'] = () => banner('404') + `<section class="section center"><div class="container"><p>${I18N.lang === 'bn' ? 'পেজটি পাওয়া যায়নি।' : 'Page not found.'}</p><a href="#/" class="btn btn-green" style="margin-top:16px">${t('home')}</a></div></section>`;
  App.bindNotices = bindNotices;
})();
