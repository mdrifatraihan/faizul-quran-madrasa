/* Demo AI assistant: floating bot button + small chat inbox.
   Replies come from a simple keyword knowledge base built from site data.
   Later this can call a real AI API (e.g. Claude) from a backend endpoint. */
(function () {
  const { t, c, n, esc } = App;
  const L = () => I18N.lang;
  const bi = (bn, en) => L() === 'bn' ? bn : en;
  const SKEY = 'fqhm_chat';
  const sid = sessionStorage.getItem('fqhm_chat_id') || ('C' + Date.now().toString(36).toUpperCase());
  sessionStorage.setItem('fqhm_chat_id', sid);

  const msgs = () => { try { return JSON.parse(sessionStorage.getItem(SKEY)) || []; } catch (e) { return []; } };
  const saveMsgs = m => {
    sessionStorage.setItem(SKEY, JSON.stringify(m));
    // keep a copy for the admin "Chat inbox"
    const D = DB.data; D.chats = D.chats || {};
    D.chats[sid] = { id: sid, updated: new Date().toISOString(), msgs: m }; DB.save();
  };

  function answer(q) {
    const S = DB.data.settings, d = DB.data, s = q.toLowerCase();
    const has = (...k) => k.some(x => s.includes(x));
    const phones = S.phones.map(p => App.phoneFmt(p)).join(', ');
    if (has('ভর্তি', 'admission', 'admit', 'apply', 'আবেদন', 'vorti', 'bhorti'))
      return bi(`${n(c(S.admissionYear))} শিক্ষাবর্ষে ভর্তি চলছে। নার্সারি থেকে ৮ম শ্রেণি (বালক) ও প্রি-প্লে থেকে ৮ম শ্রেণি (বালিকা)। অনলাইনে আবেদন করতে <a href="#/apply">এখানে ক্লিক করুন</a>, অথবা আপনার নম্বর দিন, অফিস থেকে ফোন করা হবে।`, `Admission for ${c(S.admissionYear)} is open: Nursery–Class 8 (boys), Pre-play–Class 8 (girls). <a href="#/apply">Apply online here</a>, or leave your number and the office will call you.`);
    if (has('ফি', 'বেতন', 'খরচ', 'টাকা', 'fee', 'cost', 'price', 'salary', 'koto'))
      return bi(`মাসিক বেতন ৳${n(d.fees[1].res)}। আবাসিক হলে খাবার ও থাকা মিলিয়ে আরও ৳${n(d.fees[2].res)}। ভর্তি ফি ৳${n(d.fees[0].non)} থেকে শুরু। পুরো তালিকা দেখুন <a href="#/fees">বেতন ও ফি</a> পেজে।`, `Monthly tuition is ৳${d.fees[1].res}; residential adds ৳${d.fees[2].res} for food and lodging. Admission fee from ৳${d.fees[0].non}. See the <a href="#/fees">Fees page</a>.`);
    if (has('ঠিকানা', 'কোথায়', 'লোকেশন', 'address', 'location', 'where', 'map', 'kothay'))
      return bi(`আমাদের ঠিকানা: ${c(S.address)}। <a href="#/contact">ম্যাপে দেখুন</a>।`, `Our address: ${c(S.address)}. <a href="#/contact">See it on the map</a>.`);
    if (has('ফোন', 'নম্বর', 'যোগাযোগ', 'phone', 'call', 'contact', 'number', 'whatsapp'))
      return bi(`ফোন: ${phones}। ইমেইল: ${S.email}। চাইলে আপনার নম্বর এখানে লিখে দিন, আমরা কল করব।`, `Phone: ${phones}. Email: ${S.email}. You can also type your number here and we will call you.`);
    if (has('হিফয', 'হাফেয', 'পারা', 'hifz', 'hafiz', 'para', 'quran', 'কুরআন'))
      return bi(`হিফয বিভাগে অভিজ্ঞ হাফেয উস্তাযরা সবক, সাতসবক ও আমুখতা পদ্ধতিতে পড়ান। পাশাপাশি বাংলা, ইংরেজি ও গণিতও পড়ানো হয়। অভিভাবক ছাত্র প্যানেলে প্রতিদিনের অগ্রগতি দেখতে পারেন।`, `Expert Huffaz teach with the Sabak, Sabaki and Amukhta method, alongside Bangla, English and Maths. Guardians can follow daily progress in the student panel.`);
    if (has('আবাসিক', 'হোস্টেল', 'থাকা', 'ডে-কেয়ার', 'ডে কেয়ার', 'residential', 'hostel', 'day-care', 'daycare'))
      return bi(`আমাদের আবাসিক, অনাবাসিক ও ডে-কেয়ার তিন ধরনের ব্যবস্থাই আছে। আবাসিকে নিরাপদ হোস্টেল, স্বাস্থ্যকর খাবার আর ২৪ ঘণ্টা তত্ত্বাবধান থাকে।`, `We offer residential, non-residential and day-care. Residential includes a safe hostel, healthy meals and 24-hour supervision.`);
    if (has('মেয়ে', 'বালিকা', 'girl', 'daughter'))
      return bi(`জি, বালিকাদের জন্য আলাদা শাখা আর মহিলা শিক্ষিকা আছেন (প্রি-প্লে থেকে ৮ম শ্রেণি)।`, `Yes, there is a separate girls section with female teachers (Pre-play to Class 8).`);
    if (has('বয়স', 'age'))
      return bi(c(d.faq[0].a), c(d.faq[0].a));
    if (has('দান', 'সাদাকা', 'donat', 'bkash', 'বিকাশ', 'nagad', 'নগদ'))
      return bi(`দান করতে পারেন bKash/Nagad এ: ${n(S.bkash)}। বিস্তারিত দেখুন <a href="#/donate">দান করুন</a> পেজে। জাযাকাল্লাহু খাইরান।`, `You can donate via bKash/Nagad: ${S.bkash}. See the <a href="#/donate">Donate page</a>. JazakAllahu khairan.`);
    if (has('ফলাফল', 'রেজাল্ট', 'result', 'login', 'লগইন', 'হাজিরা', 'attendance'))
      return bi(`ফলাফল, হাজিরা আর হিফযের অগ্রগতি দেখতে <a href="#/login">ছাত্র লগইন</a> করুন।`, `Log in to the <a href="#/login">student panel</a> to see results, attendance and Hifz progress.`);
    if (has('সালাম', 'assalam', 'salam', 'hello', 'hi', 'হ্যালো'))
      return bi('ওয়া আলাইকুমুস সালাম! কীভাবে সাহায্য করতে পারি?', 'Wa alaikumus salam! How can I help?');
    if (/01[3-9]\d{8}/.test(q.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d))))
      return null; // handled as lead
    return bi(`দুঃখিত, এই প্রশ্নের উত্তর এখনই দিতে পারছি না। আপনার মোবাইল নম্বর লিখে দিন, আমাদের অফিস থেকে কল করে বিস্তারিত জানানো হবে ইনশাআল্লাহ।`, `Sorry, I can't answer that right now. Type your mobile number and our office will call you with details, insha'Allah.`);
  }

  const chips = () => [[bi('ভর্তি', 'Admission'), 'ভর্তি'], [bi('বেতন ও ফি', 'Fees'), 'fee'], [bi('হিফয বিভাগ', 'Hifz'), 'hifz'], [bi('ঠিকানা', 'Address'), 'address'], [bi('যোগাযোগ', 'Contact'), 'phone']];

  function ensure() {
    let m = msgs();
    if (!m.length) { m = [{ from: 'bot', text: bi('আসসালামু আলাইকুম! আমি ফাইযুল কুরআন মাদরাসার সহকারী। ভর্তি, ফি, হিফয বা যোগাযোগ নিয়ে যেকোনো প্রশ্ন করুন।', 'Assalamu Alaikum! I am the Faizul Quran Madrasa assistant. Ask me about admission, fees, Hifz or contact.'), at: Date.now() }]; sessionStorage.setItem(SKEY, JSON.stringify(m)); }
    return m;
  }
  function render(panel) {
    const list = ensure();
    const box = panel.querySelector('.cb-msgs');
    box.innerHTML = list.map(m => `<div class="cb-msg ${m.from}">${m.from === 'bot' ? m.text : esc(m.text)}<small>${new Date(m.at).toLocaleTimeString(L() === 'bn' ? 'bn-BD' : 'en-GB', { hour: '2-digit', minute: '2-digit' })}</small></div>`).join('');
    box.scrollTop = box.scrollHeight;
    box.querySelectorAll('a').forEach(a => a.onclick = () => { panel.classList.remove('open'); App._chatOpen = false; });
  }

  function send(panel, text) {
    text = text.trim(); if (!text) return;
    const m = ensure();
    m.push({ from: 'user', text, at: Date.now() });
    saveMsgs(m); render(panel);
    const typing = document.createElement('div'); typing.className = 'cb-msg bot typing'; typing.innerHTML = '<i></i><i></i><i></i>';
    panel.querySelector('.cb-msgs').appendChild(typing); panel.querySelector('.cb-msgs').scrollTop = 1e6;
    setTimeout(() => {
      const ascii = text.replace(/[০-৯]/g, d => '০১২৩৪৫৬৭৮৯'.indexOf(d));
      const phone = (ascii.match(/01[3-9]\d{8}/) || [])[0];
      let reply = answer(text);
      if (phone) {
        DB.data.leads.unshift({ id: DB.uid('L'), name: bi('চ্যাট থেকে', 'From chat'), phone, purpose: 'info', note: 'Chatbot: ' + m.filter(x => x.from === 'user').map(x => x.text).slice(-3).join(' | '), date: DB.today(), status: 'new' });
        DB.save();
        reply = bi(`জাযাকাল্লাহ! আপনার নম্বর (${n(phone)}) পেয়েছি। আমাদের অফিস থেকে শীঘ্রই কল করা হবে ইনশাআল্লাহ।`, `JazakAllah! We got your number (${phone}). Our office will call you soon, insha'Allah.`);
      }
      const m2 = msgs(); m2.push({ from: 'bot', text: reply, at: Date.now() }); saveMsgs(m2); render(panel);
    }, 700);
  }

  App.chatbot = function () {
    return `<div class="chatbot" id="chatbot">
      <div class="cb-panel" role="dialog" aria-label="chat">
        <div class="cb-head"><div class="cb-av">${botIcon()}</div><div><b>${bi('ফাইযুল সহকারী', 'Faizul Assistant')}</b><small><span class="dot"></span> ${bi('অনলাইন · সাধারণত সাথে সাথে উত্তর দেয়', 'Online · replies instantly')}</small></div><button class="cb-x" aria-label="close">${ic('x')}</button></div>
        <div class="cb-msgs"></div>
        <div class="cb-chips">${chips().map(([l, q]) => `<button data-q="${q}">${l}</button>`).join('')}</div>
        <form class="cb-input"><input placeholder="${bi('প্রশ্ন লিখুন বা মোবাইল নম্বর দিন...', 'Type a question or your number...')}" aria-label="message"><button aria-label="send">${ic('arrowRight')}</button></form>
      </div>
      <button class="cb-fab" aria-label="${bi('চ্যাট করুন', 'Chat with us')}">${botIcon()}<span class="cb-badge">১</span></button>
    </div>`;
  };
  function botIcon() {
    return `<svg viewBox="0 0 32 32" class="ic" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="10" width="20" height="15" rx="5"/><path d="M16 5v5"/><circle cx="16" cy="4" r="1.5" fill="currentColor"/><circle cx="12" cy="17" r="1.6" fill="currentColor" stroke="none"/><circle cx="20" cy="17" r="1.6" fill="currentColor" stroke="none"/><path d="M13 21h6M3 15v5M29 15v5"/></svg>`;
  }
  App.bindChatbot = function () {
    const root = document.getElementById('chatbot'); if (!root) return;
    const panel = root.querySelector('.cb-panel'), fab = root.querySelector('.cb-fab');
    const badge = root.querySelector('.cb-badge'); badge.textContent = n(1); if (sessionStorage.getItem('fqhm_chat_seen')) badge.remove();
    fab.onclick = () => { root.classList.toggle('open'); App._chatOpen = root.classList.contains('open'); sessionStorage.setItem('fqhm_chat_seen', 1); badge.remove(); render(root); if (root.classList.contains('open')) root.querySelector('.cb-input input').focus(); };
    root.querySelector('.cb-x').onclick = () => { root.classList.remove('open'); App._chatOpen = false; };
    root.querySelectorAll('.cb-chips button').forEach(b => b.onclick = () => send(root, b.textContent === b.dataset.q ? b.dataset.q : b.textContent));
    root.querySelector('.cb-input').onsubmit = e => { e.preventDefault(); const i = e.target.querySelector('input'); send(root, i.value); i.value = ''; };
    if (App._chatOpen) { root.classList.add('open'); render(root); }
  };
})();
