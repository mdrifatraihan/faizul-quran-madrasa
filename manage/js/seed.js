/* Realistic Bangla sample data, generated once (deterministic) and saved to localStorage. */
(function () {
  M.seed = function () {
    let a = 20261207;
    const R = () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const ri = (x, y) => x + Math.floor(R() * (y - x + 1));
    const pick = (arr) => arr[Math.floor(R() * arr.length)];
    const today = M.today(); const Y = +today.slice(0, 4); const CM = +today.slice(5, 7); const TD = +today.slice(8, 10);
    const cmKey = today.slice(0, 7);
    const day = (m, d) => Y + '-' + String(m).padStart(2, '0') + '-' + String(d).padStart(2, '0');
    const notFri = (s) => { while (new Date(s + 'T00:00:00').getDay() === 5) s = M.addDays(s, 1); return s; };
    const BN = (v) => String(v).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);
    const ts = (s, h = 10, mi = 0) => new Date(s + 'T' + String(h).padStart(2, '0') + ':' + String(mi).padStart(2, '0') + ':00').getTime();

    /* ---- staff ---- */
    const staff = [
      ['T-01', 'হাফেয মাওলানা আব্দুর রহীম', 'Hafez Maulana Abdur Rahim', 'প্রধান হিফয শিক্ষক', 'Head Hifz teacher', 'hifz', 22000],
      ['T-02', 'হাফেয মুফতি ইমরান হোসাইন', 'Hafez Mufti Imran Hossain', 'হিফয শিক্ষক', 'Hifz teacher', 'hifz', 18000],
      ['T-03', 'হাফেয কারী সাইফুল ইসলাম', 'Hafez Qari Saiful Islam', 'নাযেরা শিক্ষক', 'Nazera teacher', 'hifz', 16000],
      ['T-04', 'হাফেয তারেক মাহমুদ', 'Hafez Tarek Mahmud', 'নূরানী শিক্ষক', 'Noorani teacher', 'hifz', 14000],
      ['T-05', 'মোঃ রাশেদুল ইসলাম', 'Md. Rashedul Islam', 'গণিত ও বিজ্ঞান শিক্ষক', 'Math & Science teacher', 'general', 16000],
      ['T-06', 'মোছাঃ নাসরিন আক্তার', 'Mst. Nasrin Akter', 'বাংলা ও ইংরেজি শিক্ষিকা', 'Bangla & English teacher', 'general', 14000],
      ['T-07', 'মোঃ শফিকুল ইসলাম', 'Md. Shafiqul Islam', 'সমাজ ও আইসিটি শিক্ষক', 'Social science & ICT teacher', 'general', 13000],
      ['T-08', 'মাওলানা আবু তাহের', 'Maulana Abu Taher', 'আরবি ও ইসলাম শিক্ষা', 'Arabic & Islamic studies', 'general', 15000],
      ['S-01', 'মোঃ আতিকুর রহমান', 'Md. Atikur Rahman', 'হিসাবরক্ষক', 'Accountant', 'office', 15000],
      ['S-02', 'মোঃ জসিম উদ্দিন', 'Md. Jasim Uddin', 'অফিস সহকারী', 'Office assistant', 'office', 11000],
      ['S-03', 'আব্দুল জব্বার', 'Abdul Jabbar', 'বাবুর্চি', 'Cook', 'support', 9000],
      ['S-04', 'রহিমা বেগম', 'Rahima Begum', 'সহকারী বাবুর্চি', 'Assistant cook', 'support', 7000],
      ['S-05', 'মোঃ কাশেম আলী', 'Md. Kashem Ali', 'নৈশপ্রহরী', 'Night guard', 'support', 7500],
      ['S-06', 'মোঃ বাবুল হোসেন', 'Md. Babul Hossain', 'পরিচ্ছন্নতা কর্মী', 'Cleaner', 'support', 6000],
    ].map(([id, name, nameEn, post, postEn, dept, salary]) => ({ id, name, nameEn, post, postEn, dept, salary, phone: '017' + ri(10000000, 99999999), joined: (2015 + ri(0, 9)) + '-0' + ri(1, 9) + '-01' }));

    /* ---- students ---- */
    const boys = [['আব্দুল্লাহ', 'Abdullah'], ['আব্দুর রহমান', 'Abdur Rahman'], ['মুহাম্মাদ ইউসুফ', 'Muhammad Yusuf'], ['আহমাদ আলী', 'Ahmad Ali'], ['উমার ফারুক', 'Umar Faruk'], ['উসমান গনি', 'Usman Goni'], ['আলী হাসান', 'Ali Hasan'], ['হাসান মাহমুদ', 'Hasan Mahmud'], ['হুসাইন আহমাদ', 'Husain Ahmad'], ['ইবরাহীম খলিল', 'Ibrahim Khalil'], ['ইসমাঈল হোসেন', 'Ismail Hossain'], ['মুসা কালিম', 'Musa Kalim'], ['ঈসা মাহদী', 'Isa Mahdi'], ['যাকারিয়া', 'Zakaria'], ['ইয়াহইয়া', 'Yahya'], ['সালমান ফারসি', 'Salman Farsi'], ['বিলাল হোসেন', 'Bilal Hossain'], ['খালিদ সাইফুল্লাহ', 'Khalid Saifullah'], ['তালহা জুবায়ের', 'Talha Zubayer'], ['সাদ আহমাদ', 'Saad Ahmad'], ['আনাস বিন মালিক', 'Anas bin Malik'], ['মুআয', 'Muaz'], ['হামযা', 'Hamza'], ['সুহাইব', 'Suhaib'], ['তাহমীদ', 'Tahmid'], ['রাফি', 'Rafi'], ['আরিফ বিল্লাহ', 'Arif Billah'], ['নাজমুল হাসান', 'Nazmul Hasan'], ['মাহফুজুর রহমান', 'Mahfuzur Rahman'], ['আবু বকর', 'Abu Bakr'], ['আমির হামযা', 'Amir Hamza'], ['ইমরান', 'Imran'], ['জুনায়েদ', 'Junayed'], ['আবরার', 'Abrar'], ['মুস্তাফিজ', 'Mustafiz'], ['সাকিব', 'Sakib'], ['তামিম', 'Tamim'], ['ফাহিম', 'Fahim'], ['রিদওয়ান', 'Ridwan'], ['আয়ান', 'Ayan'], ['নাঈম', 'Naim'], ['শাকিল', 'Shakil'], ['মাহির', 'Mahir'], ['আসিফ', 'Asif'], ['ওয়াসিফ', 'Wasif'], ['রাইয়ান', 'Raiyan'], ['হাসিব', 'Hasib'], ['জুবায়ের', 'Zubayer'], ['ইয়াসির', 'Yasir'], ['আদনান', 'Adnan']];
    const girls = [['ফাতিমা', 'Fatima'], ['আয়েশা সিদ্দিকা', 'Ayesha Siddika'], ['খাদিজা', 'Khadija'], ['মারইয়াম', 'Maryam'], ['যয়নব', 'Zainab'], ['হাফসা', 'Hafsa'], ['সুমাইয়া', 'Sumaiya'], ['রুকাইয়া', 'Rukaiya'], ['উম্মে কুলসুম', 'Umme Kulsum'], ['নুসাইবা', 'Nusaiba'], ['আসমা', 'Asma'], ['তাসনিম', 'Tasnim'], ['সাফিয়া', 'Safiya'], ['জান্নাতুল ফেরদাউস', 'Jannatul Ferdous'], ['মাহজাবিন', 'Mahjabin'], ['লুবাবা', 'Lubaba'], ['রাইসা', 'Raisa']];
    const fathers = [['মোঃ আব্দুল করিম', 'Md. Abdul Karim'], ['মোঃ রফিকুল ইসলাম', 'Md. Rafiqul Islam'], ['মোঃ জাহাঙ্গীর আলম', 'Md. Jahangir Alam'], ['মোঃ সাইফুল ইসলাম', 'Md. Saiful Islam'], ['মোঃ আনোয়ার হোসেন', 'Md. Anwar Hossain'], ['মোঃ শহিদুল ইসলাম', 'Md. Shahidul Islam'], ['মোঃ মিজানুর রহমান', 'Md. Mizanur Rahman'], ['মোঃ কামরুজ্জামান', 'Md. Kamruzzaman'], ['মোঃ আব্দুল মালেক', 'Md. Abdul Malek'], ['মোঃ নুরুল আমিন', 'Md. Nurul Amin'], ['মোঃ হাবিবুর রহমান', 'Md. Habibur Rahman'], ['মোঃ আলমগীর হোসেন', 'Md. Alamgir Hossain'], ['মোঃ মাসুদ রানা', 'Md. Masud Rana'], ['মোঃ তৌহিদুল ইসলাম', 'Md. Touhidul Islam'], ['মোঃ আসাদুজ্জামান', 'Md. Asaduzzaman'], ['মোঃ ফজলুল হক', 'Md. Fazlul Haque'], ['মোঃ গোলাম মোস্তফা', 'Md. Golam Mostafa'], ['মোঃ এনামুল হক', 'Md. Enamul Haque']];
    const areas = [['কাশিয়াডাঙ্গা', 'Kashiadanga'], ['মোল্লাপাড়া', 'Mollapara'], ['কোর্ট', 'Court'], ['লক্ষ্মীপুর', 'Laxmipur'], ['উপশহর', 'Upashahar'], ['শিরোইল', 'Shiroil'], ['বিনোদপুর', 'Binodpur'], ['তালাইমারী', 'Talaimari'], ['কাটাখালী', 'Katakhali'], ['পবা', 'Paba'], ['নওহাটা', 'Nowhata'], ['গোদাগাড়ী', 'Godagari']];
    const students = []; let bi = 0, gi = 0, seq = 0;
    const mk = (dept, extra) => {
      const girl = extra.girl; const nmP = girl ? girls[gi++ % girls.length] : boys[bi++ % boys.length];
      const f = pick(fathers); const ar = pick(areas); seq++;
      const res = extra.res || pick(['res', 'res', 'non', 'day']);
      const baseFee = { hifz: 2200, nazera: 1500, prehifz: 1200 }[dept] || (['nursery', 'kg', '1', '2'].includes(extra.cls) ? 800 : ['3', '4', '5'].includes(extra.cls) ? 1000 : 1200);
      const fee = baseFee + (res === 'res' ? 1800 : res === 'day' ? 500 : 0);
      const s = { id: 'FQ-' + String(Y).slice(2) + '-' + String(seq).padStart(3, '0'), name: (girl ? '' : '') + nmP[0], nameEn: nmP[1], gender: girl ? 'f' : 'm', father: f[0], fatherEn: f[1], phone: '01' + pick(['7', '8', '9', '3', '5']) + ri(10000000, 99999999), addr: ar[0] + ', রাজশাহী', addrEn: ar[1] + ', Rajshahi', dept, cls: extra.cls || dept, halaqa: extra.halaqa || 0, teacher: extra.teacher, res, fee, admitted: day(1, ri(2, 12)), status: 'active', roll: 0, dob: (Y - (extra.age || 10)) + '-' + String(ri(1, 12)).padStart(2, '0') + '-' + String(ri(1, 28)).padStart(2, '0'), ability: ri(45, 95), blood: pick(['A+', 'B+', 'O+', 'AB+', 'B+', 'O+']) };
      if (dept === 'hifz') { s.para = ri(2, 28); s.res = R() < 0.8 ? 'res' : 'non'; s.fee = 2200 + (s.res === 'res' ? 1800 : 0); }
      if (dept === 'nazera') s.para = ri(1, 25);
      students.push(s); return s;
    };
    for (let i = 0; i < 12; i++) mk('hifz', { halaqa: 1, teacher: 'T-01', age: ri(10, 14) });
    for (let i = 0; i < 12; i++) mk('hifz', { halaqa: 2, teacher: 'T-02', age: ri(9, 13) });
    for (let i = 0; i < 10; i++) mk('nazera', { teacher: 'T-03', age: ri(7, 10), girl: i >= 7 });
    for (let i = 0; i < 8; i++) mk('prehifz', { teacher: 'T-04', age: ri(5, 7), girl: i >= 5 });
    M.CLASSES.forEach(([c], ci) => { for (let i = 0; i < 3; i++) mk('general', { cls: c, teacher: ['T-05', 'T-06', 'T-07', 'T-08'][ci % 4], age: 4 + ci, girl: i === 2 || (i === 1 && ci % 3 === 0), res: ci < 2 ? pick(['non', 'day']) : undefined }); });
    // a few later admissions, incl. this month & last month
    const late = [[CM, Math.max(1, TD - 4)], [CM, Math.max(1, TD - 2)], [CM - 1, 10], [CM - 1, 18], [CM - 2, 7]];
    late.forEach(([m, d], i) => { const s = students[[3, 15, 27, 36, 48][i]]; if (m >= 1) s.admitted = notFri(day(m, d)); });
    // TC (left the madrasa)
    const tcs = [];
    [[6, 20, 'অভিভাবকের বদলি (ঢাকায়)', 'Guardian transferred to Dhaka'], [9, 14, 'অন্য মাদরাসায় ভর্তি', 'Admitted to another madrasa'], [CM - 1 >= 1 ? CM - 1 : 1, 25, 'পারিবারিক কারণে', 'Family reasons']].forEach(([m, d, r, rEn], i) => {
      const s = students[[20, 52, 61][i]]; s.status = 'tc'; s.tcDate = day(m, d);
      tcs.push({ no: 'TC-' + Y + '-' + String(i + 1).padStart(3, '0'), sid: s.id, date: s.tcDate, reason: r, reasonEn: rEn, conduct: 'উত্তম', by: 'office' });
    });
    // rolls
    const groups = {}; students.forEach((s) => { const g = s.dept + s.cls + s.halaqa; groups[g] = (groups[g] || 0) + 1; s.roll = groups[g]; });

    /* ---- income ---- */
    const income = []; let rc = 0; const rno = () => 'MR-' + String(++rc).padStart(4, '0');
    const chronic = new Set([5, 9, 30, 38, 44, 57, 64, 70].map((i) => students[i] && students[i].id));
    const monthsTo = (k) => M.monthsOfYear(Y, k);
    for (const s of students) {
      const last = s.status === 'tc' ? s.tcDate.slice(0, 7) : cmKey;
      for (const k of monthsTo(last)) {
        if (k < s.admitted.slice(0, 7)) continue;
        const m = +k.slice(5, 7); const back = CM - m;
        let p = back >= 2 ? 0.985 : back === 1 ? 0.93 : TD > 10 ? 0.6 : 0.4;
        if (chronic.has(s.id)) p = back >= 4 ? 0.9 : 0;
        if (R() > p) continue;
        let d = Math.min(ri(1, 14), m === CM ? TD : 28); if (k === s.admitted.slice(0, 7)) d = Math.max(d, +s.admitted.slice(8, 10));
        income.push({ id: 'I' + income.length, date: notFri(day(m, d)) > today ? today : notFri(day(m, d)), src: 'tuition', amount: s.fee, sid: s.id, month: k, from: s.name, fromEn: s.nameEn, rcpt: rno(), by: 'accountant' });
      }
      const ad = s.admitted; const af = s.dept === 'hifz' ? 5000 : s.dept === 'general' ? 3000 : 2500;
      income.push({ id: 'I' + income.length, date: ad, src: 'admission', amount: af, sid: s.id, from: s.name, fromEn: s.nameEn, rcpt: rno(), by: 'office', note: 'ভর্তি ফি', noteEn: 'Admission fee' });
    }
    const donors = [
      ['D-01', 'আলহাজ্ব মোঃ ইউনুস আলী', 'Alhaj Md. Yunus Ali', 'monthly', 10000, 'সাহেববাজার'], ['D-02', 'ডাঃ মোঃ আমিনুল হক', 'Dr. Md. Aminul Haque', 'monthly', 5000, 'লক্ষ্মীপুর'],
      ['D-03', 'মেসার্স রহমান ট্রেডার্স', 'M/s Rahman Traders', 'monthly', 8000, 'রেলগেট'], ['D-04', 'ইঞ্জিঃ মোঃ শামসুল আলম', 'Eng. Md. Shamsul Alam', 'monthly', 3000, 'উপশহর'],
      ['D-05', 'প্রবাসী ভাইদের সমিতি (সৌদি আরব)', 'Expat brothers group (KSA)', 'monthly', 15000, 'রিয়াদ'], ['D-06', 'মোছাঃ হালিমা খাতুন', 'Mst. Halima Khatun', 'once', 0, 'কাশিয়াডাঙ্গা'],
      ['D-07', 'মোঃ নজরুল ইসলাম (ব্যবসায়ী)', 'Md. Nazrul Islam (Businessman)', 'zakat', 0, 'নিউমার্কেট'], ['D-08', 'আলহাজ্ব আব্দুস সাত্তার', 'Alhaj Abdus Sattar', 'zakat', 0, 'বোয়ালিয়া'],
      ['D-09', 'স্থানীয় মুসল্লিবৃন্দ', 'Local congregation', 'once', 0, 'মোল্লাপাড়া জামে মসজিদ'], ['D-10', 'মোঃ ফারুক হোসেন', 'Md. Faruk Hossain', 'monthly', 2000, 'তালাইমারী'],
    ].map(([id, name, nameEn, type, monthly, area]) => ({ id, name, nameEn, type, monthly, area, phone: '017' + ri(10000000, 99999999) }));
    for (let m = 1; m <= CM; m++) {
      for (const d of donors.filter((x) => x.type === 'monthly')) { if (m === CM && TD < 5 && R() < 0.5) continue; income.push({ id: 'I' + income.length, date: notFri(day(m, Math.min(ri(1, 10), m === CM ? TD : 28))), src: 'donation', amount: d.monthly, donor: d.id, from: d.name, fromEn: d.nameEn, rcpt: rno(), by: 'accountant', note: 'মাসিক অনুদান', noteEn: 'Monthly pledge' }); }
      income.push({ id: 'I' + income.length, date: notFri(day(m, m === CM ? TD : 28)) > today ? today : notFri(day(m, m === CM ? TD : 28)), src: 'donation', amount: ri(50, 90) * 500, from: 'দান বাক্স (জুমা)', fromEn: 'Donation box (Jumu‘ah)', rcpt: rno(), by: 'accountant' });
      if (R() < 0.6) income.push({ id: 'I' + income.length, date: notFri(day(m, Math.min(ri(3, 26), m === CM ? TD : 28))), src: 'donation', amount: ri(4, 30) * 1000, donor: 'D-06', from: donors[5].name, fromEn: donors[5].nameEn, rcpt: rno(), by: 'accountant', note: 'এককালীন দান', noteEn: 'One-time gift' });
      if (m === CM || R() < 0.7) income.push({ id: 'I' + income.length, date: notFri(day(m, Math.min(ri(8, 24), m === CM ? TD : 28))), src: 'other', amount: ri(6, 20) * 250, from: 'বই-খাতা ও ইউনিফর্ম বিক্রি', fromEn: 'Books & uniform sales', rcpt: rno(), by: 'accountant' });
    }
    // Ramadan 2026 ~ Feb 18 – Mar 19: zakat & fitra
    if (CM >= 3) {
      [['D-07', 150000, 3, 2], ['D-08', 100000, 3, 9], ['D-09', 64000, 3, 17]].forEach(([id, amt, m, d]) => { const dn = donors.find((x) => x.id === id); income.push({ id: 'I' + income.length, date: day(m, d), src: 'zakat', amount: amt, donor: id, from: dn.name, fromEn: dn.nameEn, rcpt: rno(), by: 'accountant', note: id === 'D-09' ? 'সাদাকাতুল ফিতর' : 'যাকাত', noteEn: id === 'D-09' ? 'Sadaqatul Fitr' : 'Zakat' }); });
      income.push({ id: 'I' + income.length, date: day(2, 26), src: 'zakat', amount: 45000, from: 'বিভিন্ন যাকাতদাতা', fromEn: 'Various zakat givers', rcpt: rno(), by: 'accountant' });
      income.push({ id: 'I' + income.length, date: day(5, 28), src: 'donation', amount: 120000, from: 'কুরবানির চামড়া বিক্রি', fromEn: 'Qurbani hide sales', rcpt: rno(), by: 'accountant' });
    }
    // exam fees
    [[4, 8], [7, 1], [12, 3]].forEach(([m, d]) => { if (m < CM || (m === CM && d <= TD)) income.push({ id: 'I' + income.length, date: day(m, d), src: 'exam', amount: students.filter((s) => s.status === 'active' || s.tcDate > day(m, d)).length * 300 - ri(4, 10) * 300, from: 'পরীক্ষা ফি (সকল শ্রেণি)', fromEn: 'Exam fee (all classes)', rcpt: rno(), by: 'office' }); });
    income.sort((x, y) => x.date.localeCompare(y.date));

    /* ---- expense ---- */
    const expense = []; let vc = 0; const vno = () => 'VR-' + String(++vc).padStart(4, '0');
    const E = (date, head, amount, note, noteEn, sub) => { if (date > today) return; expense.push({ id: 'E' + expense.length, date, head, sub: sub || '', amount, note, noteEn, vno: vno(), by: 'accountant' }); };
    const salary = {};
    for (let m = 1; m <= CM; m++) {
      const k = day(m, 1).slice(0, 7); const ram = m === 3 ? 1.25 : m === 2 ? 1.1 : 1;
      for (let w = 0; w < 4; w++) {
        const d = notFri(day(m, 2 + w * 7));
        E(d, 'food', Math.round(ri(8200, 9600) * ram / 10) * 10, 'চাল (মিনিকেট/আটাশ)', 'Rice', 'rice');
        E(d, 'food', Math.round(ri(1700, 2400) * ram / 10) * 10, 'মসুর ও মুগ ডাল', 'Lentils', 'dal');
        E(d, 'food', Math.round(ri(6500, 9800) * ram / 10) * 10, w % 2 ? 'ব্রয়লার মুরগি ও মাছ' : 'গরুর মাংস ও মাছ', 'Meat & fish', 'meat');
        E(d, 'food', Math.round(ri(3000, 4200) * ram / 10) * 10, 'সাপ্তাহিক সবজি বাজার', 'Weekly vegetables', 'veg');
        E(d, 'food', Math.round(ri(1300, 1900) * ram / 10) * 10, 'দুধ ও ডিম', 'Milk & eggs', 'milk');
        if (w % 2 === 0) { E(d, 'food', ri(2000, 2600), 'সয়াবিন তেল', 'Soybean oil', 'oil'); E(d, 'food', ri(800, 1400), 'মসলা ও লবণ', 'Spices & salt', 'spice'); }
      }
      if (m === 3) E(day(3, 10), 'food', 18500, 'রমযানের ইফতার ও সাহরি (অতিরিক্ত)', 'Ramadan iftar & suhoor (extra)', 'meat');
      E(notFri(day(m, 6)), 'food', 2 * 1450, 'এলপি গ্যাস সিলিন্ডার (২টি)', 'LPG cylinders (2)', 'fuel');
      E(notFri(day(m, 12)), 'utility', ri(7200, m >= 4 && m <= 9 ? 11800 : 8600), 'বিদ্যুৎ বিল (নেসকো)', 'Electricity bill (NESCO)');
      E(notFri(day(m, 12)), 'utility', 850, 'পানির বিল (ওয়াসা)', 'Water bill (WASA)');
      E(notFri(day(m, 5)), 'utility', 1000, 'ইন্টারনেট বিল', 'Internet bill');
      E(notFri(day(m, ri(3, 25))), 'stationery', ri(2500, 6500), pick(['খাতা, কলম ও চক', 'কুরআন শরীফ ও রেহাল', 'প্রিন্টার কালি ও কাগজ', 'পাঠ্যবই ক্রয়']), pick(['Notebooks, pens & chalk', 'Quran copies & rehal', 'Printer ink & paper', 'Textbooks']));
      E(notFri(day(m, ri(3, 25))), 'transport', ri(1500, 3800), 'বাজার ও অফিসের যাতায়াত', 'Market & office transport');
      if (R() < 0.75) E(notFri(day(m, ri(3, 26))), 'maintenance', ri(1500, m === 6 ? 24000 : 7000), m === 6 ? 'ছাদ মেরামত (বর্ষা)' : pick(['ফ্যান ও লাইট মেরামত', 'পানির পাম্প সার্ভিসিং', 'টয়লেট মেরামত', 'রঙ ও চুনকাম']), m === 6 ? 'Roof repair (monsoon)' : pick(['Fan & light repair', 'Water pump service', 'Toilet repair', 'Painting']));
      if (R() < 0.55) E(notFri(day(m, ri(3, 26))), 'health', ri(600, 3500), 'ছাত্রদের ওষুধ ও চিকিৎসা', 'Medicine for students');
      E(notFri(day(m, ri(3, 26))), 'other', ri(800, 2600), pick(['আপ্যায়ন (মেহমান)', 'মোবাইল রিচার্জ ও SMS', 'ব্যাংক চার্জ', 'বিবিধ']), pick(['Guest hospitality', 'Mobile recharge & SMS', 'Bank charge', 'Misc.']));
      // salary of month m paid on 5th of m+1
      if (m === 1) for (const s of staff) E(notFri(day(1, 5)), 'salary', s.salary, s.name + ' — ডিসেম্বর (গত বছর) মাসের বেতন', s.nameEn + ' — salary for December (last year)');
      salary[k] = {};
      if (m < CM) {
        const payD = notFri(day(m + 1 > 12 ? 12 : m + 1, 5));
        for (const s of staff) {
          const adv = R() < 0.12 ? ri(2, 5) * 500 : 0; const bonus = m === 3 ? Math.round(s.salary / 2) : m === 5 ? Math.round(s.salary / 2) : 0;
          const paid = payD <= today;
          salary[k][s.id] = { paid, date: paid ? payD : '', advance: adv, bonus };
          if (paid) E(payD, 'salary', s.salary + bonus - adv, s.name + ' — ' + fmtMonthStatic(m) + ' মাসের বেতন' + (bonus ? ' ও উৎসব ভাতা' : ''), s.nameEn + ' — salary for ' + M.MEN[m - 1] + (bonus ? ' + festival bonus' : ''));
        }
      } else for (const s of staff) salary[k][s.id] = { paid: false, date: '', advance: s.id === 'S-03' ? 1000 : 0, bonus: 0 };
    }
    function fmtMonthStatic(m) { return M.MBN[m - 1]; }
    expense.sort((x, y) => x.date.localeCompare(y.date));

    /* ---- budget ---- */
    const salTotal = staff.reduce((x, s) => x + s.salary, 0);
    const budget = { income: { tuition: 150000, admission: 10000, donation: 95000, zakat: 0, exam: 0, other: 3000 }, expense: { food: 110000, salary: salTotal, utility: 11000, maintenance: 6000, stationery: 5000, transport: 3000, health: 2000, other: 2000 } };

    /* ---- attendance (last 30 days) ---- */
    const attendance = {};
    for (let i = 30; i >= 0; i--) {
      const d = M.addDays(today, -i); const dw = new Date(d + 'T00:00:00').getDay(); if (dw === 5) continue;
      const rec = {};
      for (const s of students) {
        if (s.admitted > d || (s.status === 'tc' && s.tcDate <= d)) continue;
        if (i === 0 && s.dept === 'general' && ['6', '7', '8'].includes(s.cls)) continue; // not taken yet today
        const weak = s.ability < 55 ? 0.06 : 0;
        const x = R(); rec[s.id] = x < 0.05 + weak ? 'A' : x < 0.075 + weak ? 'L' : 'P';
      }
      attendance[d] = rec;
    }

    /* ---- hifz log (last 12 working days) ---- */
    const hifzLog = []; const grades = ['mumtaz', 'jj', 'jayyid', 'maqbul'];
    const hifzS = students.filter((s) => s.dept === 'hifz' && s.status === 'active');
    let dd = []; for (let i = 0; dd.length < 12; i++) { const d = M.addDays(today, -i); if (new Date(d + 'T00:00:00').getDay() !== 5) dd.push(d); }
    dd = dd.reverse();
    for (const s of hifzS) {
      let page = ri(2, 15); const cur = s.para + 1;
      dd.forEach((d, j) => {
        if (d === today && s.halaqa === 2) return; // halaqa-2 not entered yet today
        if (attendance[d] && attendance[d][s.id] === 'A') return;
        const pages = s.ability > 80 ? 1 : 0.5; const mist = Math.max(0, Math.round((100 - s.ability) / 18 + ri(-1, 2)));
        hifzLog.push({ id: 'H' + hifzLog.length, date: d, sid: s.id, sabakPara: cur, sabakFrom: page, sabakTo: page + 1, sabakLines: pages === 1 ? 15 : ri(7, 10), sabqiPara: cur, amukhta: ((a1) => a1 + '-' + Math.max(a1, s.para - ri(0, 1)))(Math.max(1, s.para - ri(2, 5))), mistakes: mist, grade: grades[Math.min(3, Math.floor(mist / 2))], by: s.teacher });
        page = Math.min(20, page + (pages === 1 ? 1 : j % 2));
      });
    }

    /* ---- exams & marks ---- */
    const SUB = { general: ['bn', 'en', 'math', 'sci', 'soc', 'arabic', 'islam'], small: ['bn', 'en', 'math', 'arabic', 'islam'], hifz: ['hifz', 'tajweed', 'makhraj', 'adab'], nazera: ['nazera', 'tajweed', 'makhraj', 'adab'], prehifz: ['qaida', 'tajweed', 'dua', 'adab'] };
    const exStart = notFri(M.addDays(today, 7));
    const exams = [
      { id: 'EX1', name: 'প্রথম সাময়িক পরীক্ষা ' + BN(Y), nameEn: 'First Term Exam ' + Y, start: day(4, 12), end: day(4, 21), status: 'done', published: true },
      { id: 'EX2', name: 'অর্ধবার্ষিক পরীক্ষা ' + BN(Y), nameEn: 'Half-Yearly Exam ' + Y, start: day(7, 5), end: day(7, 15), status: 'done', published: true },
      { id: 'EX3', name: 'বার্ষিক পরীক্ষা ' + BN(Y), nameEn: 'Annual Exam ' + Y, start: exStart, end: M.addDays(exStart, 10), status: 'upcoming', published: false },
    ];
    const subOff = {}; students.forEach((s) => { subOff[s.id] = {}; ['bn', 'en', 'math', 'sci', 'soc', 'arabic', 'islam', 'hifz', 'tajweed', 'makhraj', 'adab', 'nazera', 'qaida', 'dua'].forEach((k) => (subOff[s.id][k] = ri(-14, 12))); });
    const marks = { EX1: {}, EX2: {} };
    ['EX1', 'EX2'].forEach((ex, ei) => {
      for (const s of students) {
        if (s.admitted > exams[ei].start) continue; if (s.status === 'tc' && s.tcDate < exams[ei].start) continue;
        marks[ex][s.id] = {};
        for (const sub of M.subjectsFor(s, SUB)) marks[ex][s.id][sub] = Math.max(18, Math.min(99, s.ability + subOff[s.id][sub] + ei * ri(0, 4) + ri(-5, 5)));
      }
    });
    // routine for annual exam
    const routine = []; let d0 = exStart;
    ['bn', 'en', 'math', 'sci', 'arabic', 'soc', 'islam'].forEach((sub) => { routine.push({ date: d0, dept: 'general', sub, time: '10:00 – 1:00' }); d0 = notFri(M.addDays(d0, 1)); });
    let d1 = exStart;
    ['hifz', 'tajweed', 'makhraj', 'adab'].forEach((sub) => { routine.push({ date: d1, dept: 'quran', sub, time: '8:00 – 11:30' }); d1 = notFri(M.addDays(d1, 2)); });
    const admit = { EX3: {} }; const dueSet = new Set();
    students.forEach((s, i) => { if (s.status !== 'active') return; if (!chronic.has(s.id) && R() < 0.62) admit.EX3[s.id] = notFri(M.addDays(today, -ri(0, 3))) > today ? today : notFri(M.addDays(today, -ri(0, 3))); void i; void dueSet; });

    /* ---- syllabus ---- */
    const syllabus = []; let sy = 0;
    const SY = (teacher, cls, sub, total, done) => syllabus.push({ id: 'SY' + ++sy, teacher, cls, sub, total, done, updated: M.addDays(today, -ri(0, 9)) });
    ['6', '7', '8'].forEach((c) => { SY('T-05', c, 'math', 16, ri(12, 15)); SY('T-05', c, 'sci', 14, ri(10, 13)); });
    ['3', '4', '5'].forEach((c) => SY('T-05', c, 'math', 12, ri(9, 12)));
    ['1', '2', '3', '4', '5'].forEach((c) => { SY('T-06', c, 'bn', 14, ri(10, 14)); SY('T-06', c, 'en', 12, ri(8, 11)); });
    ['3', '4', '5', '6', '7', '8'].forEach((c) => SY('T-07', c, 'soc', 12, ri(7, 11)));
    ['nursery', 'kg', '1', '2', '3', '4', '5', '6', '7', '8'].forEach((c) => SY('T-08', c, 'arabic', 10, ri(7, 10)));
    SY('T-01', 'hifz1', 'hifz', 60, 47); SY('T-02', 'hifz2', 'hifz', 60, 41); SY('T-03', 'nazera', 'nazera', 30, 22); SY('T-04', 'prehifz', 'qaida', 29, 21);

    /* ---- remarks ---- */
    const remarks = {};
    const RB = { strong: [['তিলাওয়াত সুন্দর ও সাবলীল', 'Beautiful, fluent recitation'], ['গণিতে দ্রুত বোঝে', 'Quick at math'], ['আদব-আখলাক চমৎকার', 'Excellent manners'], ['নিয়মিত ও মনোযোগী', 'Regular and attentive'], ['মুখস্থ শক্তি ভালো', 'Strong memory']], weak: [['সাবকি দুর্বল, বারবার ভুল হয়', 'Weak sabqi, repeats mistakes'], ['ইংরেজি বানানে দুর্বল', 'Weak English spelling'], ['মাখরাজ আরো অনুশীলন দরকার', 'Needs more makhraj practice'], ['মাঝে মাঝে অনুপস্থিত থাকে', 'Occasionally absent'], ['হাতের লেখা উন্নত করতে হবে', 'Handwriting needs work']] };
    students.forEach((s, i) => { if (i % 2 === 0) { const a1 = pick(RB.strong), b1 = pick(RB.weak); remarks[s.id] = { strong: a1[0], strongEn: a1[1], weak: b1[0], weakEn: b1[1], date: M.addDays(today, -ri(1, 40)) }; } });

    /* ---- store ---- */
    const store = [
      ['rice', 'চাল (মিনিকেট)', 'Rice (Miniket)', 'কেজি', 'kg', 165, 100, 68], ['dal', 'মসুর ডাল', 'Red lentils', 'কেজি', 'kg', 28, 20, 120], ['oil', 'সয়াবিন তেল', 'Soybean oil', 'লিটার', 'L', 11, 15, 185],
      ['potato', 'আলু', 'Potato', 'কেজি', 'kg', 70, 40, 30], ['onion', 'পেঁয়াজ', 'Onion', 'কেজি', 'kg', 12, 15, 85], ['garlic', 'রসুন', 'Garlic', 'কেজি', 'kg', 5, 3, 160],
      ['salt', 'লবণ', 'Salt', 'কেজি', 'kg', 14, 5, 42], ['sugar', 'চিনি', 'Sugar', 'কেজি', 'kg', 9, 5, 130], ['spice', 'মসলা (মিক্স)', 'Mixed spices', 'কেজি', 'kg', 4, 2, 600],
      ['egg', 'ডিম', 'Eggs', 'পিস', 'pcs', 90, 60, 12], ['gas', 'এলপি গ্যাস সিলিন্ডার', 'LPG cylinder', 'টি', 'pcs', 2, 2, 1450], ['atta', 'আটা', 'Flour (atta)', 'কেজি', 'kg', 40, 25, 55],
    ].map(([id, name, nameEn, unit, unitEn, stock, min, price]) => ({ id, name, nameEn, unit, unitEn, stock, min, price }));
    const stockLog = [];
    for (let i = 10; i >= 0; i--) {
      const d = M.addDays(today, -i); if (new Date(d + 'T00:00:00').getDay() === 5) continue;
      stockLog.push({ id: 'SL' + stockLog.length, date: d, item: 'rice', type: 'out', qty: ri(14, 18), note: 'দৈনিক রান্না', noteEn: 'Daily cooking' });
      stockLog.push({ id: 'SL' + stockLog.length, date: d, item: 'dal', type: 'out', qty: ri(2, 4), note: 'দৈনিক রান্না', noteEn: 'Daily cooking' });
      if (i % 4 === 0) stockLog.push({ id: 'SL' + stockLog.length, date: d, item: 'rice', type: 'in', qty: 50 * ri(2, 3), note: 'বাজার থেকে ক্রয়', noteEn: 'Purchased' });
      if (i % 3 === 0) stockLog.push({ id: 'SL' + stockLog.length, date: d, item: 'egg', type: 'out', qty: 60, note: 'সকালের নাস্তা', noteEn: 'Breakfast' });
    }

    /* ---- SMS ---- */
    const sms = []; const ST = [
      ['due', 'সম্মানিত অভিভাবক, আপনার সন্তান {n} এর {m} মাসের বেতন বকেয়া আছে। অনুগ্রহ করে পরিশোধ করুন। -ফাইযুল কুরআন মাদরাসা', 'Dear guardian, tuition for {n} is due for {m}. Please pay. -Faizul Quran Madrasa'],
      ['absent', 'আসসালামু আলাইকুম। আজ আপনার সন্তান {n} মাদরাসায় অনুপস্থিত। -ফাইযুল কুরআন মাদরাসা', 'Assalamu alaikum. {n} is absent today. -Faizul Quran Madrasa'],
      ['result', '{n} অর্ধবার্ষিক পরীক্ষায় GPA {g} পেয়েছে। বিস্তারিত মাদরাসা অফিসে। -ফাইযুল কুরআন', '{n} got GPA {g} in the half-yearly exam. -Faizul Quran'],
      ['notice', 'আগামী {d} থেকে বার্ষিক পরীক্ষা শুরু। প্রবেশপত্র অফিস থেকে সংগ্রহ করুন। -ফাইযুল কুরআন মাদরাসা', 'Annual exam starts {d}. Collect admit card from office. -Faizul Quran Madrasa'],
    ];
    for (let i = 0; i < 34; i++) {
      const s = pick(students); const t = ST[i < 12 ? 3 : i < 20 ? 1 : i < 28 ? 0 : 2]; const d = M.addDays(today, -Math.floor(i / 3));
      const fill = (x) => x.replace('{n}', s.name).replace('{m}', M.MBN[Math.max(0, CM - 2)]).replace('{g}', '4.50').replace('{d}', BN(+exStart.slice(8)) + ' ' + M.MBN[+exStart.slice(5, 7) - 1]);
      sms.push({ id: 'SMS' + i, ts: ts(d, 9 + (i % 8), (i * 7) % 60), type: t[0], to: s.father, toEn: s.fatherEn, phone: s.phone, text: fill(t[1]), status: R() < 0.94 ? 'delivered' : 'failed' });
    }
    sms.sort((x, y) => y.ts - x.ts);

    /* ---- online applications (from website) ---- */
    const apps = [
      ['আব্দুল্লাহ আল মাহমুদ', 'Abdullah Al Mahmud', 'মোঃ আব্দুর রশিদ', 'Md. Abdur Rashid', 'hifz', 0], ['তাসফিয়া জান্নাত', 'Tasfia Jannat', 'মোঃ সোহেল রানা', 'Md. Sohel Rana', 'general', 1],
      ['মুহাম্মাদ সিয়াম', 'Muhammad Siyam', 'মোঃ কবির হোসেন', 'Md. Kabir Hossain', 'nazera', 2], ['উমাইর হাসান', 'Umair Hasan', 'মোঃ মনিরুল ইসলাম', 'Md. Monirul Islam', 'prehifz', 3],
    ].map(([name, nameEn, father, fatherEn, dept, i]) => ({ id: 'APP-' + (101 + i), name, nameEn, father, fatherEn, dept, cls: dept === 'general' ? '3' : dept, phone: '017' + ri(10000000, 99999999), date: M.addDays(today, -i - 1), status: 'pending', source: 'website' }));

    /* ---- activity ---- */
    const activity = [
      [0, 'office', 'বার্ষিক পরীক্ষার প্রবেশপত্র বিতরণ: ৮টি', 'Issued 8 admit cards for the annual exam', 'idcard'],
      [1, 'hifz', 'হালাকা-১ এর আজকের সবক রেকর্ড সংরক্ষণ', "Saved today's sabak record for Halaqa 1", 'quran'],
      [1, 'accountant', 'সাপ্তাহিক বাজার খরচ যোগ: ' + '৳২৬,৪৫০', 'Added weekly bazaar expense: ৳26,450', 'trendDown'],
      [2, 'accountant', '১২ জন ছাত্রের মাসিক বেতন গ্রহণ', 'Received tuition from 12 students', 'trendUp'],
      [3, 'director', 'হিসাবরক্ষকের জন্য "খাদ্য ভাণ্ডার" অনুমতি চালু', 'Enabled "Food store" access for Accountant', 'key'],
      [5, 'general', '৬ষ্ঠ শ্রেণির গণিত সিলেবাস আপডেট (অধ্যায় ১৩/১৬)', 'Updated Class 6 math syllabus (ch. 13/16)', 'book'],
      [7, 'office', 'অভিভাবকদের পরীক্ষার নোটিশ SMS পাঠানো (৭২টি)', 'Sent exam notice SMS to guardians (72)', 'msg'],
      [9, 'director', 'নভেম্বর মাসের বাজেট শিট অনুমোদন', 'Approved November budget sheet', 'file'],
      [20, 'office', 'নতুন ভর্তি: ২ জন', 'New admissions: 2', 'userPlus'],
      [26, 'accountant', 'নভেম্বর মাসের বেতন শিট প্রস্তুত', 'Prepared November salary sheet', 'wallet'],
    ].map(([h, user, bn, en, icon], i) => ({ id: 'L' + i, ts: Date.now() - h * 3600e3 - i * 600e3, user, bn, en, icon }));

    /* ---- users & permissions ---- */
    const users = [
      { u: 'director', p: '1234', role: 'director', name: 'মাওলানা মুহাম্মাদ আব্দুল্লাহ', nameEn: 'Maulana Muhammad Abdullah', id: 'U1' },
      { u: 'accountant', p: '1234', role: 'accountant', name: 'মোঃ আতিকুর রহমান', nameEn: 'Md. Atikur Rahman', staff: 'S-01', id: 'U2' },
      { u: 'hifz', p: '1234', role: 'hifz', name: 'হাফেয মাওলানা আব্দুর রহীম', nameEn: 'Hafez Maulana Abdur Rahim', staff: 'T-01', id: 'U3' },
      { u: 'general', p: '1234', role: 'general', name: 'মোঃ রাশেদুল ইসলাম', nameEn: 'Md. Rashedul Islam', staff: 'T-05', id: 'U4' },
      { u: 'office', p: '1234', role: 'office', name: 'মোঃ জসিম উদ্দিন', nameEn: 'Md. Jasim Uddin', staff: 'S-02', id: 'U5' },
    ];
    const perms = {
      accountant: ['dashboard', 'income', 'expense', 'reports', 'budget', 'dues', 'salary', 'donors', 'store', 'sms'],
      hifz: ['dashboard', 'students', 'attendance', 'hifz', 'academic', 'exams'],
      general: ['dashboard', 'students', 'attendance', 'academic', 'exams'],
      office: ['dashboard', 'students', 'admission', 'attendance', 'exams', 'dues', 'sms'],
    };

    return { v: 1, created: today, opening: 185000, students, staff, income, expense, budget, salary, attendance, hifzLog, exams, marks, routine, admit, syllabus, remarks, store, stockLog, sms, smsBalance: 1240, apps, tcs, donors, activity, users, perms, counters: { MR: rc, VR: vc } };
  };

  M.SUBJ = { bn: ['বাংলা', 'Bangla'], en: ['ইংরেজি', 'English'], math: ['গণিত', 'Mathematics'], sci: ['বিজ্ঞান', 'Science'], soc: ['বাংলাদেশ ও বিশ্বপরিচয়', 'Bangladesh & Global Studies'], arabic: ['আরবি', 'Arabic'], islam: ['ইসলাম শিক্ষা', 'Islamic Studies'], hifz: ['হিফয (মুখস্থ)', 'Hifz (memorisation)'], tajweed: ['তাজবীদ', 'Tajweed'], makhraj: ['মাখরাজ', 'Makhraj'], adab: ['আদব-আখলাক', 'Manners'], nazera: ['নাযেরা তিলাওয়াত', 'Nazera recitation'], qaida: ['নূরানী কায়দা', 'Noorani Qaida'], dua: ['দোয়া-মাসায়েল', 'Duas & basics'] };
  window.subName = (k) => T(M.SUBJ[k][0], M.SUBJ[k][1]);
  M.subjectsFor = (s) => s.dept === 'general' ? (['nursery', 'kg', '1', '2'].includes(s.cls) ? ['bn', 'en', 'math', 'arabic', 'islam'] : ['bn', 'en', 'math', 'sci', 'soc', 'arabic', 'islam']) : s.dept === 'hifz' ? ['hifz', 'tajweed', 'makhraj', 'adab'] : s.dept === 'nazera' ? ['nazera', 'tajweed', 'makhraj', 'adab'] : ['qaida', 'tajweed', 'dua', 'adab'];
  M.grade = (m) => (m >= 80 ? ['A+', 5, 'g-ap'] : m >= 70 ? ['A', 4, 'g-a'] : m >= 60 ? ['A-', 3.5, 'g-a'] : m >= 50 ? ['B', 3, 'g-b'] : m >= 40 ? ['C', 2, 'g-c'] : m >= 33 ? ['D', 1, 'g-c'] : ['F', 0, 'g-f']);
  M.result = (ex, sid) => {
    const mk = M.db.marks[ex] && M.db.marks[ex][sid]; if (!mk) return null;
    const subs = Object.keys(mk); const total = subs.reduce((a, k) => a + mk[k], 0); const fail = subs.some((k) => mk[k] < 33);
    const gpa = fail ? 0 : subs.reduce((a, k) => a + M.grade(mk[k])[1], 0) / subs.length;
    return { mk, subs, total, avg: total / subs.length, gpa, fail, letter: fail ? 'F' : gpa >= 5 ? 'A+' : gpa >= 4 ? 'A' : gpa >= 3.5 ? 'A-' : gpa >= 3 ? 'B' : gpa >= 2 ? 'C' : 'D' };
  };
  M.HG = { mumtaz: ['মুমতায', 'Mumtaz', 'b-green'], jj: ['জায়্যিদ জিদ্দান', 'Jayyid Jiddan', 'b-blue'], jayyid: ['জায়্যিদ', 'Jayyid', 'b-gold'], maqbul: ['মাকবুল', 'Maqbul', 'b-red'] };
  window.hgBadge = (g) => `<span class="badge ${M.HG[g][2]}">${T(M.HG[g][0], M.HG[g][1])}</span>`;
})();
