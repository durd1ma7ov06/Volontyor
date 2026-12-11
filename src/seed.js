'use strict';
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const db = require('./db');
const U = require('./util');

const j = JSON.stringify;
const cnt = t => db.prepare(`SELECT COUNT(*) n FROM ${t}`).get().n;

/** Birinchi ishga tushishda administrator yaratadi */
function ensureAdmin() {
  if (db.prepare("SELECT 1 FROM users WHERE role='admin'").get()) return;
  const login = process.env.ADMIN_LOGIN || 'admin';
  let pass = process.env.ADMIN_PASSWORD;
  let generated = false;
  if (!pass || pass.length < 8) { pass = crypto.randomBytes(9).toString('base64url'); generated = true; }
  db.prepare("INSERT OR IGNORE INTO users (login, pass, role, name, faculty, created_at) VALUES (?,?,?,?,?,?)")
    .run(login, bcrypt.hashSync(pass, 10), 'admin', 'Administrator', 'Volontyorlar markazi', Date.now());
  console.log('\n=== Administrator yaratildi ===');
  console.log('Login :', login);
  if (generated) console.log('Parol :', pass, '(buni saqlang, boshqa ko‘rsatilmaydi; kirgach o‘zgartiring)');
  else console.log('Parol : .env dagi ADMIN_PASSWORD');
  console.log('===============================\n');
}

/** Namunaviy kontent (faqat bo'sh bazada va SEED_DEMO=0 bo'lmasa). Sanalar bugunga nisbatan olinadi. */
function seedDemo() {
  if (process.env.SEED_DEMO === '0') return;
  const now = Date.now();
  if (cnt('events') === 0) {
    const ev = db.prepare('INSERT INTO events (title, descr, cat, date, time, place, org, cap, hours, featured, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?)');
    const rows = [
      [{ uz: 'Universitet hovlisini obodonlashtirish hashari', ru: 'Субботник по благоустройству двора университета', en: 'Campus courtyard clean-up day' },
       { uz: 'Bosh bino hovlisida daraxt tagini yumshatish, chiqindi yig‘ish va gulzorlarni tartibga keltirish. Qo‘lqop va asboblar markaz tomonidan beriladi.', ru: 'Рыхление приствольных кругов, уборка мусора и уход за клумбами во дворе главного корпуса. Перчатки и инструменты выдаёт центр.', en: 'Loosening soil around trees, collecting litter and tidying flower beds in the main building courtyard. Gloves and tools are provided.' },
       'campus', 4, '09:00–13:00', 'Bosh bino hovlisi', 'UrDU Yoshlar ittifoqi', 60, 4, 1],
      [{ uz: 'Qishki kiyim yig‘ish aksiyasi', ru: 'Акция по сбору зимней одежды', en: 'Winter clothes drive' },
       { uz: 'Ehtiyojmand oilalar va bolalar uyi tarbiyalanuvchilari uchun issiq kiyim yig‘ish, saralash va qadoqlash.', ru: 'Сбор, сортировка и упаковка тёплой одежды для нуждающихся семей и воспитанников детского дома.', en: 'Collecting, sorting and packing warm clothes for families in need and children’s home residents.' },
       'city', 8, '10:00–14:00', 'Urganch shahri, Volontyorlar markazi', 'UrDU Volontyorlar markazi', 30, 3, 0],
      [{ uz: 'Xiva Ichan-Qal’asida mehmonlarga yordam', ru: 'Помощь гостям в Ичан-Кале (Хива)', en: 'Guest assistance at Itchan Kala, Khiva' },
       { uz: 'Xorijiy sayyohlarga yo‘nalish ko‘rsatish va ma’lumot berish. Chet tilini biladigan talabalar uchun qulay.', ru: 'Помощь иностранным туристам с маршрутами и информацией. Подойдёт студентам со знанием иностранных языков.', en: 'Helping foreign tourists with directions and information. A good fit for students who speak foreign languages.' },
       'city', 11, '09:00–15:00', 'Xiva, Ichan-Qal’a', 'Xorazm turizm boshqarmasi hamkorligida', 15, 6, 0],
      [{ uz: 'Birinchi tibbiy yordam asoslari treningi', ru: 'Тренинг по основам первой помощи', en: 'First aid basics training' },
       { uz: 'Amaliy mashg‘ulot: yurak-o‘pka reanimatsiyasi, qon ketishini to‘xtatish va jarohatlarda yordam.', ru: 'Практика: сердечно-лёгочная реанимация, остановка кровотечения, помощь при травмах.', en: 'Hands-on practice: CPR, stopping bleeding and helping with injuries.' },
       'campus', 15, '14:00–16:00', 'O‘quv binosi, konferensiya zali', 'Qizil Yarim Oy jamiyati Xorazm bo‘limi', 40, 2, 0],
      [{ uz: 'Mahalla: yolg‘iz keksalarga yordam', ru: 'Махалля: помощь одиноким пожилым людям', en: 'Neighborhood: helping elderly neighbors' },
       { uz: 'Yolg‘iz keksalarning uylarida tozalik, oziq-ovqat yetkazish va suhbat. Mahalla faollari bilan birga.', ru: 'Уборка, доставка продуктов и общение с одинокими пожилыми людьми вместе с активом махалли.', en: 'Cleaning, delivering groceries and company for elderly people living alone, together with the neighborhood committee.' },
       'mahalla', 18, '10:00–15:00', 'Urganch shahri, mahalla fuqarolar yig‘ini', 'Mahalla fuqarolar yig‘ini', 25, 5, 0],
      [{ uz: 'Imtihon haftasida yordam markazi', ru: 'Центр помощи в сессионную неделю', en: 'Exam week help desk' },
       { uz: 'Birinchi kurs talabalariga auditoriyalarni topishda va hujjatlar masalalarida yordam berish.', ru: 'Помощь первокурсникам с поиском аудиторий и документами.', en: 'Helping first-year students find rooms and sort out documents.' },
       'campus', 21, '08:30–12:30', 'Bosh bino, 1-qavat', 'UrDU Volontyorlar markazi', 20, 4, 0],
      [{ uz: 'Kuzgi daraxt ekish kuni', ru: 'Осенний день посадки деревьев', en: 'Autumn tree planting day' },
       { uz: 'Universitet atrofida 300 tup ko‘chat ekildi.', ru: 'Вокруг университета высажено 300 саженцев.', en: '300 saplings were planted around the university.' },
       'campus', -17, '09:00–13:00', 'Universitet hududi', 'UrDU Yoshlar ittifoqi', 80, 4, 0]
    ];
    for (const r of rows) ev.run(j(r[0]), j(r[1]), r[2], U.addDays(r[3]), r[4], r[5], r[6], r[7], r[8], r[9], now);
  }
  if (cnt('news') === 0) {
    const n = db.prepare('INSERT INTO news (title, body, date) VALUES (?,?,?)');
    n.run(j({ uz: 'UrDU volontyorlik platformasi ishga tushdi', ru: 'Запущена волонтёрская платформа УрГУ', en: 'The UrDU volunteer platform is live' }),
      j({ uz: 'Endi tadbirlarga ariza berish, ezgu soatlarni hisobga olish va sertifikat olish bir joyda. Profilingizni to‘ldiring va asosiy kursdan o‘ting.', ru: 'Теперь подача заявок, учёт добрых часов и получение сертификатов — в одном месте. Заполните профиль и пройдите основной курс.', en: 'Applying to events, tracking volunteer hours and getting certificates now happen in one place. Fill in your profile and take the main course.' }), U.addDays(-1));
    n.run(j({ uz: 'Kuzgi daraxt ekish aksiyasi yakunlandi', ru: 'Завершилась осенняя акция посадки деревьев', en: 'Autumn tree planting finished' }),
      j({ uz: 'Volontyorlarimiz universitet atrofiga 300 tup ko‘chat ekdi. Barcha ishtirokchilarga sertifikat beriladi.', ru: 'Наши волонтёры посадили вокруг университета 300 саженцев. Всем участникам выдадут сертификаты.', en: 'Our volunteers planted 300 saplings around the university. All participants will receive certificates.' }), U.addDays(-16));
  }
  if (cnt('courses') === 0) {
    const c = db.prepare('INSERT INTO courses (title, descr, required, coins, lessons) VALUES (?,?,?,?,?)');
    c.run(j({ uz: 'Volontyorlar maktabi: asosiy kurs', ru: 'Школа волонтёров: основной курс', en: 'Volunteer School: main course' }),
      j({ uz: 'Har bir volontyor uchun majburiy qisqa kirish kursi.', ru: 'Короткий вводный курс, обязательный для каждого волонтёра.', en: 'A short introductory course required for every volunteer.' }), 1, 50,
      j([
        { title: { uz: 'Volontyorlik nima?', ru: 'Что такое волонтёрство?', en: 'What is volunteering?' }, body: { uz: 'Volontyorlik: haq olmasdan, ixtiyoriy ravishda jamiyat foydasiga qilingan ish. U bilim, tajriba va yangi do‘stlar beradi.', ru: 'Волонтёрство — добровольный безвозмездный труд на благо общества. Оно даёт знания, опыт и новых друзей.', en: 'Volunteering is unpaid, voluntary work for the benefit of others. It brings skills, experience and new friends.' } },
        { title: { uz: 'Mas’uliyat va intizom', ru: 'Ответственность и дисциплина', en: 'Responsibility and discipline' }, body: { uz: 'Ariza bergan bo‘lsangiz, vaqtida keling. Kela olmasangiz, tashkilotchini oldindan ogohlantiring.', ru: 'Если вы подали заявку, приходите вовремя. Если не можете, заранее предупредите организатора.', en: 'If you applied, arrive on time. If you can’t come, warn the organizer in advance.' } },
        { title: { uz: 'Xavfsizlik qoidalari', ru: 'Правила безопасности', en: 'Safety rules' }, body: { uz: 'Tadbirda ko‘rsatmalarga amal qiling, yolg‘iz ketmang va shaxsiy ma’lumotlarni begonalarga bermang.', ru: 'Следуйте указаниям на мероприятии, не уходите в одиночку и не передавайте личные данные посторонним.', en: 'Follow instructions at events, don’t leave alone and don’t share personal data with strangers.' } },
        { title: { uz: 'Ezgu soat, daraja va mukofotlar', ru: 'Добрые часы, уровни и награды', en: 'Hours, levels and rewards' }, body: { uz: 'Tasdiqlangan soatlar darajangizni oshiradi: Bronza, Kumush, Oltin, Platina. Har soat uchun 10 Ezgu coin olasiz.', ru: 'Подтверждённые часы повышают уровень: Бронза, Серебро, Золото, Платина. За каждый час — 10 Ezgu coin.', en: 'Confirmed hours raise your level: Bronze, Silver, Gold, Platinum. You earn 10 Ezgu coins for every hour.' } }
      ]));
    c.run(j({ uz: 'Muloqot va jamoada ishlash', ru: 'Общение и работа в команде', en: 'Communication and teamwork' }),
      j({ uz: 'Odamlar bilan hurmat bilan gaplashish va jamoada kelishib ishlash.', ru: 'Уважительное общение и согласованная работа в команде.', en: 'Talking to people with respect and working well in a team.' }), 0, 30,
      j([
        { title: { uz: 'Tinglash va savol berish', ru: 'Слушать и задавать вопросы', en: 'Listening and asking questions' }, body: { uz: 'Avval tinglang, keyin aniqlashtiruvchi savol bering. Bu ishonchni oshiradi.', ru: 'Сначала слушайте, затем задавайте уточняющие вопросы. Это повышает доверие.', en: 'Listen first, then ask clarifying questions. It builds trust.' } },
        { title: { uz: 'Rollarni taqsimlash', ru: 'Распределение ролей', en: 'Sharing roles' }, body: { uz: 'Tadbir boshida kim nima qilishini aniqlab oling.', ru: 'В начале мероприятия договоритесь, кто за что отвечает.', en: 'Agree at the start who does what.' } },
        { title: { uz: 'Nizolarni hal qilish', ru: 'Решение конфликтов', en: 'Handling conflicts' }, body: { uz: 'Xotirjam bo‘ling, shaxsga emas, muammoga e’tibor qarating va tashkilotchidan yordam so‘rang.', ru: 'Сохраняйте спокойствие, говорите о проблеме, а не о человеке, и обращайтесь к организатору.', en: 'Stay calm, focus on the problem rather than the person, and ask the organizer for help.' } }
      ]));
    c.run(j({ uz: 'Birinchi tibbiy yordam', ru: 'Первая помощь', en: 'First aid' }),
      j({ uz: 'Oddiy jarohatlarda va favqulodda holatlarda birinchi yordam ko‘rsatish.', ru: 'Первая помощь при простых травмах и в экстренных ситуациях.', en: 'First aid for simple injuries and emergencies.' }), 0, 40,
      j([
        { title: { uz: 'Vaziyatni baholash', ru: 'Оценка ситуации', en: 'Assessing the scene' }, body: { uz: 'Avval o‘z xavfsizligingizga ishonch hosil qiling, so‘ng jabrlanuvchining ahvolini baholang va 103 ga qo‘ng‘iroq qiling.', ru: 'Сначала убедитесь в собственной безопасности, затем оцените состояние пострадавшего и позвоните по номеру 103.', en: 'Make sure you are safe first, then assess the person and call 103.' } },
        { title: { uz: 'Qon ketishini to‘xtatish', ru: 'Остановка кровотечения', en: 'Stopping bleeding' }, body: { uz: 'Jarohat ustiga toza mato bosing va ushlab turing. Kuchli qon ketsa, tez yordam kelguncha bosimni saqlang.', ru: 'Прижмите к ране чистую ткань и удерживайте. При сильном кровотечении сохраняйте давление до приезда скорой.', en: 'Press a clean cloth on the wound and hold. For heavy bleeding, keep the pressure until help arrives.' } },
        { title: { uz: 'O‘pka-yurak reanimatsiyasi', ru: 'Сердечно-лёгочная реанимация', en: 'CPR' }, body: { uz: 'Treningda amaliy mashq qiling. Bu darsni mutaxassis rahbarligida takrorlash tavsiya etiladi.', ru: 'Отработайте на тренинге. Этот урок рекомендуется повторить под руководством специалиста.', en: 'Practice at the training. It is recommended to repeat this lesson under a specialist’s guidance.' } }
      ]));
  }
  if (cnt('market') === 0) {
    const m = db.prepare('INSERT INTO market (title, descr, cost) VALUES (?,?,?)');
    m.run(j({ uz: 'UrDU volontyor futbolkasi', ru: 'Футболка волонтёра УрГУ', en: 'UrDU volunteer T-shirt' }), j({ uz: 'Tadbirlarda kiyish uchun.', ru: 'Для мероприятий.', en: 'To wear at events.' }), 150);
    m.run(j({ uz: 'Daftar va qalam to‘plami', ru: 'Набор: блокнот и ручка', en: 'Notebook and pen set' }), '{}', 80);
    m.run(j({ uz: 'Universitet kafesi kuponi', ru: 'Купон в кафе университета', en: 'University cafe coupon' }), j({ uz: 'Bir martalik ichimlik yoki yengil taom.', ru: 'Один напиток или лёгкий перекус.', en: 'One drink or a light snack.' }), 100);
    m.run(j({ uz: 'Rahmatnoma', ru: 'Благодарственное письмо', en: 'Letter of thanks' }), j({ uz: 'Volontyorlar markazi rahbariyati imzosi bilan.', ru: 'С подписью руководства центра волонтёрства.', en: 'Signed by the volunteer center’s leadership.' }), 300);
  }
}

module.exports = { ensureAdmin, seedDemo };
