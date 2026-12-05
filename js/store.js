/* Demo data layer. Everything lives in the browser's localStorage so the demo works without a server.
   Later this file is the only place that needs to change to talk to a real backend/API. */
(function () {
  const KEY = 'fqhm_db_v1';
  const today = new Date();
  const iso = d => d.toISOString().slice(0, 10);
  const daysAgo = n => { const d = new Date(today); d.setDate(d.getDate() - n); return iso(d); };

  const STUDENTS = [
    ['S-2026-001', 'আব্দুল্লাহ আল মামুন', 'Abdullah Al Mamun', 'hifz', 'হিফয - ক', 'Hifz - A', 1, 'আবাসিক', 'Residential', 'মোঃ আব্দুর রহিম', 'Md. Abdur Rahim', '01711000001', 18],
    ['S-2026-002', 'মুহাম্মাদ ইউসুফ', 'Muhammad Yusuf', 'hifz', 'হিফয - ক', 'Hifz - A', 2, 'আবাসিক', 'Residential', 'মোঃ সাইফুল ইসলাম', 'Md. Saiful Islam', '01711000002', 12],
    ['S-2026-003', 'আব্দুর রহমান', 'Abdur Rahman', 'nazera', 'নাযেরা', 'Nazera', 1, 'অনাবাসিক', 'Non-residential', 'মোঃ কামরুল হাসান', 'Md. Kamrul Hasan', '01711000003', 0],
    ['S-2026-004', 'হাফসা খাতুন', 'Hafsa Khatun', 'hifz', 'হিফয - বালিকা', 'Hifz - Girls', 1, 'ডে-কেয়ার', 'Day-care', 'মোঃ জাহিদুল ইসলাম', 'Md. Jahidul Islam', '01711000004', 9],
    ['S-2026-005', 'উমার ফারুক', 'Umar Faruk', 'tasmi', 'তাসমি', 'Tasmi', 1, 'আবাসিক', 'Residential', 'মোঃ শফিকুল আলম', 'Md. Shafiqul Alam', '01711000005', 30],
    ['S-2026-006', 'মারইয়াম আক্তার', 'Maryam Akter', 'prehifz', 'প্রি-হিফয', 'Pre-Hifz', 1, 'অনাবাসিক', 'Non-residential', 'মোঃ নূরুল আমিন', 'Md. Nurul Amin', '01711000006', 0]
  ];

  function attendanceFor(seed) {
    const a = {};
    for (let i = 0; i < 30; i++) {
      const d = new Date(today); d.setDate(d.getDate() - i);
      if (d.getDay() === 5) continue; // Friday off
      a[iso(d)] = ((i * 7 + seed * 3) % 11 === 0) ? 'A' : ((i + seed) % 17 === 0 ? 'L' : 'P');
    }
    return a;
  }

  const SUBJECTS = [
    ['কুরআন (হিফয)', 'Quran (Hifz)'], ['তাজবীদ', 'Tajweed'], ['আরবি', 'Arabic'],
    ['বাংলা', 'Bangla'], ['ইংরেজি', 'English'], ['গণিত', 'Mathematics']
  ];

  function resultsFor(seed) {
    const exams = [['প্রথম সাময়িক ২০২৬', 'First Term 2026'], ['দ্বিতীয় সাময়িক ২০২৬', 'Second Term 2026'], ['বার্ষিক পরীক্ষা ২০২৬', 'Annual Exam 2026']];
    return exams.map((e, ei) => ({
      exam: { bn: e[0], en: e[1] },
      published: ei < 2,
      subjects: SUBJECTS.map((s, si) => ({ name: { bn: s[0], en: s[1] }, full: 100, marks: 62 + ((seed * 13 + si * 7 + ei * 5) % 36) }))
    }));
  }

  function feesFor(seed) {
    const months = [['জুলাই', 'July'], ['আগস্ট', 'August'], ['সেপ্টেম্বর', 'September'], ['অক্টোবর', 'October'], ['নভেম্বর', 'November'], ['ডিসেম্বর', 'December']];
    return months.map((m, i) => ({ month: { bn: m[0] + ' ২০২৬', en: m[1] + ' 2026' }, amount: seed % 2 ? 3500 : 1500, status: i < 5 - (seed % 3 === 0 ? 1 : 0) ? 'paid' : 'due', date: i < 4 ? daysAgo(150 - i * 30) : '' }));
  }

  const seed = () => ({
    version: 1,
    settings: {
      name: { bn: 'ফাইযুল কুরআন হিফয মাদরাসা', en: 'Faizul Quran Hifz Madrasa' },
      tagline: { bn: 'হিফয ও জেনারেল শিক্ষা সমন্বিত প্রতিষ্ঠান', en: 'An institution combining Hifz and general education' },
      ribbon: { bn: 'হিফযুল কুরআন প্রতিযোগিতায় স্বর্ণপদক অর্জন ও রাজশাহী বিভাগীয় কিন্ডারগার্টেন অ্যান্ড স্কুল অ্যাসোসিয়েশন বৃত্তি পরীক্ষায় ১ম স্থান অর্জনকারী প্রতিষ্ঠান', en: 'Gold medal winner in Hifzul Quran competition and 1st place in the Rajshahi Divisional Kindergarten & School Association scholarship exam' },
      address: { bn: '১৩৪/৩, মোল্লাপাড়া (পুরাতন বোর্ড ঘর), কাশিয়াডাঙ্গা, রাজশাহী', en: '134/3, Mollapara (Old Board Ghor), Kashiadanga, Rajshahi' },
      phones: ['01713796353', '01714187070'],
      whatsapp: '8801714187070',
      email: 'faizulquran2020@gmail.com',
      facebook: 'https://www.facebook.com/FaizulQuranHifzMadrasa',
      mapQuery: '9HJ6+46R Rajshahi',
      admissionYear: { bn: '২০২৭', en: '2027' },
      admissionOpen: true,
      bkash: '01714187070', nagad: '01714187070',
      logo: '', // data URL when uploaded from admin
      banner: 'assets/img/admission-banner.jpg',
      established: { bn: '২০২০', en: '2020' }
    },
    slides: [
      { img: '', art: 0, title: { bn: 'ফাইযুল কুরআন হিফয মাদরাসা', en: 'Faizul Quran Hifz Madrasa' }, sub: { bn: 'হিফয ও জেনারেল শিক্ষা সমন্বিত প্রতিষ্ঠান। কুরআনের আলোয় আগামী প্রজন্ম গড়ার প্রত্যয়ে।', en: 'Where Hifz meets general education. Building the next generation in the light of the Quran.' } },
      { img: '', art: 3, title: { bn: 'হিফযুল কুরআন প্রতিযোগিতায় স্বর্ণপদক', en: 'Gold Medal in Hifzul Quran Competition' }, sub: { bn: 'আমাদের শিক্ষার্থীরা জাতীয় ও বিভাগীয় পর্যায়ে ধারাবাহিক সাফল্য অর্জন করছে।', en: 'Our students keep winning at divisional and national levels.' } },
      { img: '', art: 1, title: { bn: 'বালক ও বালিকা আলাদা শাখা', en: 'Separate Boys and Girls Sections' }, sub: { bn: 'নার্সারি থেকে ৮ম শ্রেণি (বালক) ও প্রি-প্লে থেকে ৮ম শ্রেণি (বালিকা)। আবাসিক, অনাবাসিক ও ডে-কেয়ার সুবিধা।', en: 'Nursery to Class 8 (boys) and Pre-play to Class 8 (girls). Residential, non-residential and day-care.' } }
    ],
    stats: [
      { n: 120, suffix: '+', label: { bn: 'হাফেয তৈরি', en: 'Huffaz graduated' } },
      { n: 350, suffix: '+', label: { bn: 'বর্তমান শিক্ষার্থী', en: 'Current students' } },
      { n: 25, suffix: '', label: { bn: 'অভিজ্ঞ শিক্ষক', en: 'Experienced teachers' } },
      { n: 15, suffix: '+', label: { bn: 'পুরস্কার ও সম্মাননা', en: 'Awards & honours' } }
    ],
    departments: [
      { id: 'prehifz', icon: 'seedling', name: { bn: 'প্রি-হিফয', en: 'Pre-Hifz' }, note: { bn: 'কায়দা, আমপারা', en: 'Qaida, Amma Para' }, desc: { bn: 'নূরানী কায়দা, সহীহ উচ্চারণ ও আমপারা দিয়ে কুরআন শিক্ষার মজবুত ভিত্তি তৈরি করা হয়।', en: 'A strong foundation with Noorani Qaida, correct pronunciation and Amma Para.' } },
      { id: 'nazera', icon: 'book-open', name: { bn: 'নাযেরা', en: 'Nazera' }, note: { bn: 'দেখে দেখে তিলাওয়াত', en: 'Reading by sight' }, desc: { bn: 'তাজবীদসহ শুদ্ধভাবে দেখে দেখে সম্পূর্ণ কুরআন তিলাওয়াত শিক্ষা।', en: 'Reading the whole Quran fluently by sight with Tajweed.' } },
      { id: 'hifz', icon: 'quran', name: { bn: 'হিফয', en: 'Hifz' }, note: { bn: 'পূর্ণ কুরআন মুখস্থ', en: 'Full memorisation' }, desc: { bn: 'অভিজ্ঞ হাফেয উস্তাযদের তত্ত্বাবধানে সবক, সাতসবক ও আমুখতা পদ্ধতিতে পূর্ণ কুরআন হিফয।', en: 'Full memorisation under expert Huffaz using Sabak, Sabaki and Amukhta revision.' } },
      { id: 'tasmi', icon: 'microphone', name: { bn: 'তাসমি', en: 'Tasmi' }, note: { bn: 'শুনানি', en: 'Recitation review' }, desc: { bn: 'হিফয সম্পন্নকারীদের পূর্ণ কুরআন শুনানি ও মজবুতকরণ।', en: 'Complete recitation review to strengthen the memorisation of new Huffaz.' } },
      { id: 'musabaqah', icon: 'trophy', name: { bn: 'মুসাবাকাহ', en: 'Musabaqah' }, note: { bn: 'প্রতিযোগিতা প্রস্তুতি', en: 'Competition prep' }, desc: { bn: 'জাতীয় ও আন্তর্জাতিক হিফয প্রতিযোগিতার জন্য বিশেষ প্রস্তুতি।', en: 'Special preparation for national and international Hifz competitions.' } }
    ],
    facilities: [
      { icon: 'home', name: { bn: 'আবাসিক', en: 'Residential' }, desc: { bn: 'নিরাপদ ও পরিচ্ছন্ন হোস্টেল, স্বাস্থ্যকর খাবার ও ২৪ ঘণ্টা তত্ত্বাবধান।', en: 'Safe, clean hostel with healthy meals and 24-hour supervision.' } },
      { icon: 'sun', name: { bn: 'অনাবাসিক', en: 'Non-residential' }, desc: { bn: 'সকাল থেকে বিকাল পর্যন্ত ক্লাস, বাসা থেকে যাতায়াত।', en: 'Classes from morning to afternoon, commuting from home.' } },
      { icon: 'child', name: { bn: 'ডে-কেয়ার', en: 'Day-care' }, desc: { bn: 'কর্মজীবী অভিভাবকদের জন্য দিনব্যাপী যত্ন ও পড়াশোনা।', en: 'All-day care and study for working parents.' } }
    ],
    notices: [
      { id: 'n1', date: daysAgo(4), pinned: true, title: { bn: 'বার্ষিক পরীক্ষা ২০২৬ এর ফলাফল প্রকাশ', en: 'Annual Exam 2026 results published' }, body: { bn: 'বার্ষিক পরীক্ষা ২০২৬ এর ফলাফল প্রকাশিত হয়েছে। শিক্ষার্থীরা স্টুডেন্ট প্যানেলে লগইন করে ফলাফল দেখতে পারবে।', en: 'Annual Exam 2026 results are out. Students can log in to the student panel to view them.' } },
      { id: 'n2', date: daysAgo(6), pinned: true, title: { bn: '২০২৭ শিক্ষাবর্ষে ভর্তি চলছে', en: 'Admission open for 2027 session' }, body: { bn: 'নার্সারি থেকে ৮ম শ্রেণি (বালক শাখা) এবং প্রি-প্লে থেকে ৮ম শ্রেণি (বালিকা শাখা) পর্যন্ত ভর্তি চলছে। আসন সংখ্যা সীমিত।', en: 'Admission is open from Nursery to Class 8 (boys) and Pre-play to Class 8 (girls). Seats are limited.' } },
      { id: 'n3', date: daysAgo(12), pinned: false, title: { bn: 'শীতকালীন ছুটির নোটিশ', en: 'Winter vacation notice' }, body: { bn: 'আগামী ২০ ডিসেম্বর থেকে ৩১ ডিসেম্বর পর্যন্ত অনাবাসিক শাখার শীতকালীন ছুটি থাকবে। আবাসিক শাখার হিফয ক্লাস চলবে।', en: 'Non-residential section will be on winter break from 20 to 31 December. Residential Hifz classes continue.' } },
      { id: 'n4', date: daysAgo(20), pinned: false, title: { bn: 'অভিভাবক সমাবেশ', en: 'Guardians meeting' }, body: { bn: 'আগামী শুক্রবার সকাল ১০টায় মাদরাসা প্রাঙ্গণে অভিভাবক সমাবেশ অনুষ্ঠিত হবে।', en: 'A guardians meeting will be held on Friday at 10 AM on the madrasa premises.' } },
      { id: 'n5', date: daysAgo(35), pinned: false, title: { bn: 'হিফয প্রতিযোগিতায় অংশগ্রহণের নিবন্ধন', en: 'Registration for Hifz competition' }, body: { bn: 'বিভাগীয় হিফয প্রতিযোগিতায় অংশগ্রহণে ইচ্ছুক শিক্ষার্থীদের নাম অফিসে জমা দিতে হবে।', en: 'Students wishing to join the divisional Hifz competition should submit their names at the office.' } }
    ],
    teachers: [
      { id: 'T-01', name: { bn: 'হাফেয মাওলানা মুহাম্মাদ আব্দুল্লাহ', en: 'Hafez Mawlana Muhammad Abdullah' }, role: { bn: 'প্রতিষ্ঠাতা ও প্রিন্সিপাল', en: 'Founder & Principal' }, qual: { bn: 'দাওরায়ে হাদীস, হিফযুল কুরআন', en: 'Dawra-e-Hadith, Hifzul Quran' }, img: '' },
      { id: 'T-02', name: { bn: 'হাফেয কারী মুহাম্মাদ ইউনুস', en: 'Hafez Qari Muhammad Yunus' }, role: { bn: 'প্রধান হিফয শিক্ষক', en: 'Head of Hifz' }, qual: { bn: 'হিফযুল কুরআন, ইলমুল কিরাআত', en: 'Hifzul Quran, Ilmul Qiraat' }, img: '' },
      { id: 'T-03', name: { bn: 'হাফেয মুহাম্মাদ সালমান', en: 'Hafez Muhammad Salman' }, role: { bn: 'হিফয শিক্ষক', en: 'Hifz Teacher' }, qual: { bn: 'হিফযুল কুরআন, ফাযিল', en: 'Hifzul Quran, Fazil' }, img: '' },
      { id: 'T-04', name: { bn: 'মুহাম্মাদ রাশেদুল ইসলাম', en: 'Muhammad Rashedul Islam' }, role: { bn: 'জেনারেল শিক্ষক (গণিত ও ইংরেজি)', en: 'General Teacher (Maths & English)' }, qual: { bn: 'বি.এসসি (অনার্স)', en: 'B.Sc (Hons)' }, img: '' },
      { id: 'T-05', name: { bn: 'হাফেযা উম্মে কুলসুম', en: 'Hafeza Umme Kulsum' }, role: { bn: 'বালিকা শাখা প্রধান', en: 'Head, Girls Section' }, qual: { bn: 'হিফযুল কুরআন, আলিম', en: 'Hifzul Quran, Alim' }, img: '' },
      { id: 'T-06', name: { bn: 'মুহাম্মাদ আরিফুল হক', en: 'Muhammad Ariful Haque' }, role: { bn: 'জেনারেল শিক্ষক (বাংলা)', en: 'General Teacher (Bangla)' }, qual: { bn: 'এম.এ (বাংলা)', en: 'M.A (Bangla)' }, img: '' }
    ],
    huffaz: [
      { name: { bn: 'হাফেয আব্দুল্লাহ আল নোমান', en: 'Hafez Abdullah Al Noman' }, year: 2026, note: { bn: '১৪ মাসে হিফয সম্পন্ন', en: 'Completed in 14 months' } },
      { name: { bn: 'হাফেয মুহাম্মাদ তামিম', en: 'Hafez Muhammad Tamim' }, year: 2026, note: { bn: 'বিভাগীয় প্রতিযোগিতায় ১ম', en: '1st in divisional competition' } },
      { name: { bn: 'হাফেয আবু বকর সিদ্দিক', en: 'Hafez Abu Bakr Siddik' }, year: 2025, note: { bn: 'স্বর্ণপদক প্রাপ্ত', en: 'Gold medalist' } },
      { name: { bn: 'হাফেযা ফাতিমা যাহরা', en: 'Hafeza Fatima Zahra' }, year: 2025, note: { bn: 'বালিকা শাখার প্রথম হাফেযা', en: 'First Hafeza of girls section' } },
      { name: { bn: 'হাফেয উসামা বিন যায়েদ', en: 'Hafez Usama bin Zayed' }, year: 2025, note: { bn: '১৮ মাসে হিফয সম্পন্ন', en: 'Completed in 18 months' } },
      { name: { bn: 'হাফেয ইবরাহীম খলিল', en: 'Hafez Ibrahim Khalil' }, year: 2024, note: { bn: 'জেলা পর্যায়ে ২য়', en: '2nd at district level' } }
    ],
    achievements: [
      { title: { bn: 'হিফযুল কুরআন প্রতিযোগিতায় স্বর্ণপদক', en: 'Gold medal, Hifzul Quran competition' }, year: '2025' },
      { title: { bn: 'রাজশাহী বিভাগীয় কিন্ডারগার্টেন অ্যান্ড স্কুল অ্যাসোসিয়েশন বৃত্তি পরীক্ষায় ১ম স্থান', en: '1st place, Rajshahi Divisional KG & School Association scholarship' }, year: '2025' },
      { title: { bn: 'জেলা পর্যায়ে হিফয প্রতিযোগিতায় ২য় স্থান', en: '2nd place, district Hifz competition' }, year: '2024' }
    ],
    testimonials: [
      { name: { bn: 'মোঃ আব্দুর রহিম', en: 'Md. Abdur Rahim' }, rel: { bn: 'অভিভাবক, হিফয বিভাগ', en: 'Guardian, Hifz dept.' }, text: { bn: 'আলহামদুলিল্লাহ, আমার ছেলে দেড় বছরে ১৮ পারা মুখস্থ করেছে, পাশাপাশি স্কুলের পড়াও চালিয়ে যাচ্ছে। উস্তাযদের যত্ন সত্যিই প্রশংসনীয়।', en: 'Alhamdulillah, my son memorised 18 paras in a year and a half while keeping up with school subjects. The teachers\' care is truly commendable.' } },
      { name: { bn: 'মোসাঃ রাবেয়া বেগম', en: 'Mst. Rabeya Begum' }, rel: { bn: 'অভিভাবক, বালিকা শাখা', en: 'Guardian, Girls section' }, text: { bn: 'মেয়েদের জন্য আলাদা পরিবেশ ও মহিলা শিক্ষিকা থাকায় আমরা নিশ্চিন্ত। ডে-কেয়ার সুবিধাটা কর্মজীবী মায়েদের জন্য খুব উপকারী।', en: 'The separate environment and female teachers for girls give us peace of mind. Day-care is a big help for working mothers.' } },
      { name: { bn: 'মোঃ শফিকুল আলম', en: 'Md. Shafiqul Alam' }, rel: { bn: 'অভিভাবক, আবাসিক', en: 'Guardian, Residential' }, text: { bn: 'হোস্টেলের খাবার, পরিচ্ছন্নতা আর নিয়মানুবর্তিতা দেখে আমি সন্তুষ্ট। প্রতি মাসে ছেলের অগ্রগতি জানানো হয়।', en: 'I am satisfied with the hostel food, cleanliness and discipline. We get monthly progress updates.' } }
    ],
    faq: [
      { q: { bn: 'ভর্তির জন্য বয়সসীমা কত?', en: 'What is the age limit for admission?' }, a: { bn: 'প্রি-হিফয ও নাযেরার জন্য সাধারণত ৫-৮ বছর, হিফয বিভাগের জন্য ৭-১২ বছর। বিশেষ ক্ষেত্রে মৌখিক পরীক্ষার মাধ্যমে বিবেচনা করা হয়।', en: 'Usually 5-8 years for Pre-Hifz and Nazera, 7-12 for Hifz. Special cases are considered after an oral test.' } },
      { q: { bn: 'হিফযের পাশাপাশি জেনারেল পড়াশোনা হয় কি?', en: 'Is general education taught alongside Hifz?' }, a: { bn: 'হ্যাঁ। বাংলা, ইংরেজি, গণিতসহ জেনারেল বিষয়গুলো নিয়মিত পড়ানো হয়, যাতে হিফয শেষে শিক্ষার্থী সহজে মূলধারায় যেতে পারে।', en: 'Yes. Bangla, English, Maths and other general subjects are taught regularly so students can easily join mainstream education after Hifz.' } },
      { q: { bn: 'আবাসিক খরচ কত?', en: 'What does residential cost?' }, a: { bn: 'বেতন ও ফি পেজে বিস্তারিত তালিকা আছে। আবাসিক মাসিক খরচ (খাবারসহ) ৩,৫০০ টাকা থেকে শুরু।', en: 'See the Fees page for details. Residential monthly cost (with meals) starts from 3,500 Taka.' } },
      { q: { bn: 'অভিভাবক কি সন্তানের অগ্রগতি দেখতে পারবেন?', en: 'Can guardians see their child\'s progress?' }, a: { bn: 'হ্যাঁ। স্টুডেন্ট প্যানেলে লগইন করে হাজিরা, ফলাফল, হিফযের অগ্রগতি ও ফি এর তথ্য দেখা যায়।', en: 'Yes. Log in to the student panel to see attendance, results, Hifz progress and fees.' } },
      { q: { bn: 'ভর্তির সময় কী কী কাগজ লাগবে?', en: 'Which documents are needed for admission?' }, a: { bn: 'জন্ম নিবন্ধনের কপি, ২ কপি পাসপোর্ট সাইজ ছবি, অভিভাবকের NID কপি এবং পূর্বের প্রতিষ্ঠানের প্রত্যয়নপত্র (যদি থাকে)।', en: 'Birth certificate copy, 2 passport photos, guardian\'s NID copy and previous institution certificate (if any).' } }
    ],
    fees: [
      { item: { bn: 'ভর্তি ফি (এককালীন)', en: 'Admission fee (one-time)' }, res: 3000, non: 2000, day: 2500 },
      { item: { bn: 'মাসিক বেতন', en: 'Monthly tuition' }, res: 1500, non: 1500, day: 1500 },
      { item: { bn: 'খাবার ও আবাসন (মাসিক)', en: 'Food & lodging (monthly)' }, res: 2000, non: 0, day: 800 },
      { item: { bn: 'বই ও খাতা (বার্ষিক)', en: 'Books & stationery (yearly)' }, res: 1200, non: 1200, day: 1200 },
      { item: { bn: 'পরীক্ষা ফি (প্রতি পরীক্ষা)', en: 'Exam fee (per exam)' }, res: 300, non: 300, day: 300 }
    ],
    gallery: [
      { img: '', art: 'students', cap: { bn: 'হিফয ক্লাস', en: 'Hifz class' } },
      { img: '', art: 'trophy', cap: { bn: 'পুরস্কার বিতরণী', en: 'Award ceremony' } },
      { img: '', art: 'book', cap: { bn: 'সবক শোনানো', en: 'Lesson recitation' } },
      { img: '', art: 'mosque', cap: { bn: 'মাদরাসা ভবন', en: 'Madrasa building' } },
      { img: '', art: 'lantern', cap: { bn: 'বার্ষিক মাহফিল', en: 'Annual gathering' } },
      { img: '', art: 'students', cap: { bn: 'বালিকা শাখা', en: 'Girls section' } },
      { img: '', art: 'book', cap: { bn: 'নাযেরা ক্লাস', en: 'Nazera class' } },
      { img: '', art: 'trophy', cap: { bn: 'হিফয সমাপনী', en: 'Hifz completion' } }
    ],
    videos: [
      { cap: { bn: 'শিক্ষার্থীদের তিলাওয়াত', en: 'Students\' recitation' } },
      { cap: { bn: 'বার্ষিক পুরস্কার বিতরণী', en: 'Annual prize giving' } },
      { cap: { bn: 'হিফয সমাপনী অনুষ্ঠান', en: 'Hifz completion ceremony' } }
    ],
    users: {
      admin: [{ id: 'admin', pass: 'admin123', name: { bn: 'অ্যাডমিন', en: 'Admin' } }],
      teacher: [
        { id: 'T-02', pass: '1234' }, { id: 'T-03', pass: '1234' }, { id: 'T-04', pass: '1234' }, { id: 'T-05', pass: '1234' }
      ],
      student: STUDENTS.map((s, i) => ({ id: s[0], pass: '1234', name: { bn: s[1], en: s[2] }, dept: s[3], cls: { bn: s[4], en: s[5] }, roll: s[6], residence: { bn: s[7], en: s[8] }, guardian: { bn: s[9], en: s[10] }, phone: s[11], dob: '2016-0' + (i + 1) + '-1' + i, joined: '2025-01-1' + i }))
    },
    attendance: Object.fromEntries(STUDENTS.map((s, i) => [s[0], attendanceFor(i + 1)])),
    results: Object.fromEntries(STUDENTS.map((s, i) => [s[0], resultsFor(i + 1)])),
    payments: Object.fromEntries(STUDENTS.map((s, i) => [s[0], feesFor(i + 1)])),
    hifz: Object.fromEntries(STUDENTS.map((s, i) => [s[0], {
      paras: s[12], sabak: s[12] ? { bn: 'পারা ' + (s[12] + 1) + ', পৃষ্ঠা ৪', en: 'Para ' + (s[12] + 1) + ', page 4' } : { bn: '-', en: '-' },
      log: s[12] ? [
        { date: daysAgo(1), sabak: '১ পৃষ্ঠা', sabaki: '১ পারা', amukhta: '৫ পারা', grade: 'A', note: { bn: 'মাশাআল্লাহ, ভালো হয়েছে', en: 'MashaAllah, well done' } },
        { date: daysAgo(2), sabak: '১ পৃষ্ঠা', sabaki: '১ পারা', amukhta: '৫ পারা', grade: 'B', note: { bn: 'দুই জায়গায় আটকেছে', en: 'Stuck in two places' } },
        { date: daysAgo(3), sabak: '½ পৃষ্ঠা', sabaki: '১ পারা', amukhta: '৪ পারা', grade: 'A', note: { bn: 'তাজবীদ ভালো', en: 'Good Tajweed' } }
      ] : []
    }])),
    classNotices: [
      { id: 'c1', by: 'T-02', cls: 'hifz', date: daysAgo(1), text: { bn: 'আগামীকাল থেকে আমুখতা ৫ পারা করে শোনাতে হবে।', en: 'From tomorrow Amukhta will be 5 paras each.' } },
      { id: 'c2', by: 'T-04', cls: 'all', date: daysAgo(3), text: { bn: 'গণিত বাড়ির কাজ: অনুশীলনী ৪.২ সম্পূর্ণ করে আনবে।', en: 'Maths homework: complete exercise 4.2.' } }
    ],
    leads: [
      { id: 'L1', name: 'মোঃ হাসান আলী', phone: '01812345678', purpose: 'admission', note: 'ছেলের হিফয ভর্তি', date: daysAgo(1), status: 'new' },
      { id: 'L2', name: 'সাবিনা ইয়াসমিন', phone: '01912345678', purpose: 'admission', note: 'মেয়ের জন্য ডে-কেয়ার', date: daysAgo(2), status: 'called' },
      { id: 'L3', name: 'আবু তাহের', phone: '01712340000', purpose: 'donation', note: '', date: daysAgo(5), status: 'new' }
    ],
    chats: {
      'C-DEMO1': { id: 'C-DEMO1', updated: new Date(today.getTime() - 3600e3).toISOString(), msgs: [
        { from: 'bot', text: 'আসসালামু আলাইকুম! আমি ফাইযুল কুরআন মাদরাসার সহকারী। ভর্তি, ফি, হিফয বা যোগাযোগ নিয়ে যেকোনো প্রশ্ন করুন।', at: 0 },
        { from: 'user', text: 'মেয়েদের জন্য হিফয আছে?', at: 0 },
        { from: 'bot', text: 'জি, বালিকাদের জন্য আলাদা শাখা আর মহিলা শিক্ষিকা আছেন (প্রি-প্লে থেকে ৮ম শ্রেণি)।', at: 0 },
        { from: 'user', text: '01733445566', at: 0 },
        { from: 'bot', text: 'জাযাকাল্লাহ! আপনার নম্বর (০১৭৩৩৪৪৫৫৬৬) পেয়েছি। আমাদের অফিস থেকে শীঘ্রই কল করা হবে ইনশাআল্লাহ।', at: 0 }] }
    },
    applications: [
      { id: 'A-1001', date: daysAgo(2), student: 'মুহাম্মাদ আরাফাত', dob: '2018-04-12', gender: 'male', dept: 'hifz', residence: 'res', guardian: 'মোঃ জামাল উদ্দিন', phone: '01755112233', address: 'উপশহর, রাজশাহী', prev: 'নাযেরা সম্পন্ন', status: 'pending' },
      { id: 'A-1002', date: daysAgo(3), student: 'আয়েশা সিদ্দিকা', dob: '2019-09-02', gender: 'female', dept: 'prehifz', residence: 'day', guardian: 'মোঃ রফিকুল ইসলাম', phone: '01866554433', address: 'কাশিয়াডাঙ্গা, রাজশাহী', prev: '', status: 'approved' }
    ]
  });

  function load() {
    try { const d = JSON.parse(localStorage.getItem(KEY)); if (d && d.version === 1) return d; } catch (e) {}
    const d = seed(); save(d); return d;
  }
  function save(d) {
    try { localStorage.setItem(KEY, JSON.stringify(d)); return true; }
    catch (e) { alert('Storage full: please use smaller images.'); return false; }
  }

  window.DB = {
    data: load(),
    save() { return save(this.data); },
    reset() { localStorage.removeItem(KEY); this.data = load(); },
    uid(p) { return p + Date.now().toString(36).slice(-5).toUpperCase(); },
    today: () => iso(new Date())
  };
})();
