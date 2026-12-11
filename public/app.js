(function(){
'use strict';

/* ---------- helpers ---------- */
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LANGS=['uz','ru','en'], LI={uz:0,ru:1,en:2};
let L='uz';
try{const s=localStorage.getItem('urdu-lang');if(LANGS.includes(s))L=s;}catch(e){}

const I={
nav_home:['Bosh sahifa','Главная','Home'],
nav_events:['Tadbirlar','Мероприятия','Events'],
nav_community:['Hamjamiyat','Сообщество','Community'],
nav_news:['Yangiliklar','Новости','News'],
nav_school:['Volontyorlar maktabi','Школа волонтёров','Volunteer School'],
nav_market:['Market','Магазин','Market'],
nav_about:['Biz haqimizda','О нас','About'],
login:['Kirish','Войти','Sign in'],
profile:['Profil','Профиль','Profile'],
admin:['Boshqaruv','Управление','Admin'],
brand_sub:['Urganch davlat universiteti','Ургенчский государственный университет','Urgench State University'],
hero_kicker:['Abu Rayhon Beruniy nomidagi Urganch davlat universiteti volontyorlik markazi','Центр волонтёрства Ургенчского государственного университета имени Абу Райхана Беруни','Volunteer Center of Abu Rayhan Beruni Urgench State University'],
hero_a:['Ezgu ishga ','Подарите ','Give '],
hero_b:['bir soat','один час','one hour'],
hero_c:[' ajrating',' доброму делу',' to a good cause'],
hero_sub:['Tadbirni tanlang, ariza yuboring, ezgu soat toʻplang va sertifikat oling. Universitetimiz volontyorlarining yagona platformasi.','Выберите мероприятие, подайте заявку, копите добрые часы и получайте сертификаты. Единая платформа волонтёров нашего университета.','Pick an event, apply, collect volunteer hours and earn certificates. One platform for our university’s volunteers.'],
cta_events:['Tadbirlarni koʻrish','Смотреть мероприятия','Browse events'],
cta_profile:['Profilni toʻldirish','Заполнить профиль','Complete your profile'],
cta_school:['Maktabga oʻtish','В школу','Go to the school'],
st_hours:['jami ezgu soat','добрых часов всего','volunteer hours in total'],
st_vol:['Volontyorlar','Волонтёры','Volunteers'],
st_events:['Tadbirlar','Мероприятия','Events'],
st_certs:['Sertifikatlar','Сертификаты','Certificates'],
sec_upcoming:['Yaqin tadbirlar','Ближайшие мероприятия','Upcoming events'],
all:['Barchasi','Все','See all'],
sec_how:['Qanday ishlaydi','Как это работает','How it works'],
s1t:['Profil yarating','Создайте профиль','Create a profile'],
s1p:['Ism, fakultet va guruhingizni kiriting.','Укажите имя, факультет и группу.','Add your name, faculty and group.'],
s2t:['Maktabdan oʻting','Пройдите школу','Take the school course'],
s2p:['Asosiy kursni tugatish ariza berish uchun shart.','Основной курс обязателен для подачи заявок.','The main course is required before you can apply.'],
s3t:['Ariza bering','Подайте заявку','Apply'],
s3p:['Tadbirni tanlab, “Qatnashish” tugmasini bosing.','Выберите мероприятие и нажмите «Участвовать».','Choose an event and press “Join”.'],
s4t:['Soat va mukofot oling','Получайте часы и награды','Earn hours and rewards'],
s4p:['Tashkilotchi tasdiqlagach soat, daraja, sertifikat va coin olasiz.','После подтверждения организатором вы получите часы, уровень, сертификат и коины.','After the organizer confirms, you get hours, a level, a certificate and coins.'],
sec_top:['Eng faol volontyorlar','Самые активные волонтёры','Top volunteers'],
sec_school:['Volontyorlar maktabi','Школа волонтёров','Volunteer School'],
school_p:['Qisqa darslar va kurslar. Asosiy kurs barcha volontyorlar uchun majburiy, qolganlari malakangizni oshiradi va coin beradi.','Короткие уроки и курсы. Основной курс обязателен для всех, остальные повышают навыки и приносят коины.','Short lessons and courses. The main course is required for everyone; the others build skills and earn coins.'],
sec_rewards:['Daraja, sertifikat va Ezgu coin','Уровни, сертификаты и Ezgu coin','Levels, certificates and Ezgu coin'],
rewards_p:['Har bir tasdiqlangan soat 10 Ezgu coin beradi. Coinlarni Marketda sovgʻalarga almashtiring.','Каждый подтверждённый час приносит 10 Ezgu coin. Обменивайте коины на подарки в магазине.','Every confirmed hour earns 10 Ezgu coin. Exchange coins for gifts in the Market.'],
lv_bronze:['Bronza','Бронза','Bronze'],lv_silver:['Kumush','Серебро','Silver'],lv_gold:['Oltin','Золото','Gold'],lv_plat:['Platina','Платина','Platinum'],
from_h:['{n} soatdan','от {n} ч','from {n} h'],
sec_news:['Soʻnggi yangiliklar','Последние новости','Latest news'],
sec_faq:['Koʻp beriladigan savollar','Частые вопросы','FAQ'],
hour:['soat','ч','h'],coin:['coin','коин.','coins'],
ev_title:['Tadbirlar va loyihalar','Мероприятия и проекты','Events and projects'],
ev_sub:['Oʻzingizga mos tadbirni tanlang va ariza yuboring.','Выберите подходящее мероприятие и подайте заявку.','Choose an event that suits you and apply.'],
search:['Qidirish…','Поиск…','Search…'],
cat_all:['Barcha turlar','Все типы','All types'],
cat_campus:['Universitet ichida','В университете','On campus'],
cat_city:['Shahar va viloyat','Город и область','City and region'],
cat_mahalla:['Mahalla tadbirlari','Махаллинские','Neighborhood'],
cat_online:['Onlayn','Онлайн','Online'],
w_up:['Yaqinlashayotgan','Предстоящие','Upcoming'],w_past:['Yakunlangan','Прошедшие','Past'],
no_ev:['Tadbir topilmadi.','Мероприятий не найдено.','No events found.'],
no_ev_hint:['Tashkilotchi tadbir qoʻshgach, bu yerda koʻrinadi.','Они появятся здесь, когда организатор добавит мероприятия.','They will appear here once an organizer adds events.'],
loading:['Yuklanmoqda…','Загрузка…','Loading…'],
slow:['Maʼlumotlarga ulanish uzoq davom etmoqda. Internetni tekshiring.','Подключение к данным занимает много времени. Проверьте интернет.','Connecting to the data is taking long. Check your connection.'],
nodb:['Maʼlumotlar bazasiga ulanib boʻlmadi. Sahifani Claude orqali oching va tizimga kiring.','Не удалось подключиться к базе данных. Откройте страницу через Claude и войдите.','Could not connect to the database. Open the page through Claude and sign in.'],
join:['Qatnashish','Участвовать','Join'],
st_pending:['Koʻrib chiqilmoqda','На рассмотрении','Under review'],
st_approved:['Tasdiqlangan','Подтверждено','Approved'],
st_rejected:['Rad etilgan','Отклонено','Rejected'],
st_done:['Qatnashgan','Участвовал','Attended'],
st_past:['Yakunlangan','Завершено','Ended'],
cancel_app:['Arizani bekor qilish','Отменить заявку','Cancel application'],
cert:['Sertifikat','Сертификат','Certificate'],
seats:['{n} oʻrin','{n} мест','{n} seats'],
applied_ok:['Ariza yuborildi. Tashkilotchi tasdiqlashini kuting.','Заявка отправлена. Дождитесь подтверждения организатора.','Application sent. Wait for the organizer to confirm.'],
cancelled_ok:['Ariza bekor qilindi.','Заявка отменена.','Application cancelled.'],
need_login:['Ariza berish uchun tizimga kiring.','Войдите, чтобы подать заявку.','Sign in to apply.'],
need_profile:['Avval profilni toʻldiring.','Сначала заполните профиль.','Complete your profile first.'],
need_course:['Avval majburiy asosiy kursni tugating.','Сначала завершите обязательный основной курс.','Finish the required main course first.'],
no_write:['Sizda yozish huquqi yoʻq. Tashkilotchidan taklif soʻrang.','У вас нет прав на запись. Попросите приглашение у организатора.','You don’t have write access. Ask the organizer for an invitation.'],
err:['Xatolik yuz berdi. Qayta urinib koʻring.','Произошла ошибка. Попробуйте ещё раз.','Something went wrong. Please try again.'],
login_t:['Tizimga kirish','Вход','Sign in'],
login_p:['Volontyor sifatida qatnashish uchun tizimga kiring. Agar kirgan boʻlsangiz-u, ariza bera olmasangiz, volontyorlik markazi sizni platformaga taklif qilishi kerak.','Чтобы участвовать как волонтёр, войдите в систему. Если вы вошли, но не можете подать заявку, центр волонтёрства должен пригласить вас на платформу.','Sign in to take part as a volunteer. If you are signed in but cannot apply, the volunteer center needs to invite you to the platform.'],
close:['Yopish','Закрыть','Close'],
about_when:['Sana','Дата','Date'],
com_t:['Hamjamiyat','Сообщество','Community'],
com_p:['Eng faol volontyorlar va tadbirlar tashkilotchilari.','Самые активные волонтёры и организаторы мероприятий.','The most active volunteers and event organizers.'],
lb_all:['Barcha vaqt','За всё время','All time'],lb_month:['Shu oy','Этот месяц','This month'],
lb_none:['Hali tasdiqlangan soat yoʻq. Birinchi boʻling!','Подтверждённых часов пока нет. Станьте первым!','No confirmed hours yet. Be the first!'],
orgs:['Tashkilotlar','Организации','Organizations'],
events_n:['{n} ta tadbir','{n} мероприятий','{n} events'],
news_t:['Yangiliklar','Новости','News'],
news_p:['Volontyorlik markazi yangiliklari va eʼlonlar.','Новости и объявления центра волонтёрства.','News and announcements from the volunteer center.'],
no_news:['Yangiliklar hali yoʻq.','Новостей пока нет.','No news yet.'],
sch_t:['Volontyorlar maktabi','Школа волонтёров','Volunteer School'],
required:['Majburiy','Обязательно','Required'],
lessons_n:['{a}/{b} dars','{a}/{b} уроков','{a}/{b} lessons'],
open:['Ochish','Открыть','Open'],
mark_done:['Tugatdim','Готово','Mark done'],
mark_undo:['Bekor qilish','Отменить','Undo'],
course_done:['Kurs tugatildi','Курс завершён','Course completed'],
reward_c:['+{n} coin kurs uchun','+{n} коинов за курс','+{n} coins for the course'],
no_course:['Kurslar hali qoʻshilmagan.','Курсы ещё не добавлены.','No courses yet.'],
mk_t:['Market','Магазин','Market'],
mk_p:['Ezgu coinlarni sovgʻalarga almashtiring.','Обменивайте Ezgu coin на подарки.','Exchange Ezgu coin for gifts.'],
balance:['Balans','Баланс','Balance'],
redeem:['Almashtirish','Обменять','Redeem'],
too_poor:['Coin yetarli emas','Недостаточно коинов','Not enough coins'],
ordered:['Buyurtma qabul qilindi. Markazdan olib ketasiz.','Заказ принят. Заберите его в центре.','Order placed. Pick it up at the center.'],
no_item:['Sovgʻalar hali qoʻshilmagan.','Подарков пока нет.','No gifts yet.'],
pf_name:['Ism va familiya','Имя и фамилия','Full name'],
pf_fac:['Fakultet','Факультет','Faculty'],
pf_grp:['Guruh','Группа','Group'],
pf_phone:['Telefon (faqat tashkilotchilar koʻradi)','Телефон (видят только организаторы)','Phone (visible to organizers only)'],
save:['Saqlash','Сохранить','Save'],saved:['Saqlandi.','Сохранено.','Saved.'],
level:['Daraja','Уровень','Level'],
to_next:['Keyingi darajagacha {n} soat','До следующего уровня {n} ч','{n} h to the next level'],
max_lv:['Eng yuqori daraja','Максимальный уровень','Top level'],
my_apps:['Mening arizalarim','Мои заявки','My applications'],
my_orders:['Mening buyurtmalarim','Мои заказы','My orders'],
none_yet:['Hozircha yoʻq.','Пока нет.','Nothing yet.'],
given:['Topshirilgan','Выдано','Handed over'],
about_t:['Biz haqimizda','О нас','About us'],
about_p1:['UrDU Volontyor Abu Rayhon Beruniy nomidagi Urganch davlat universitetining volontyorlik faoliyatini bir joyga jamlaydi: tadbirlar eʼloni, arizalar, soatlar hisobi, sertifikatlar va mukofotlar.','UrDU Volontyor объединяет волонтёрскую деятельность Ургенчского государственного университета имени Абу Райхана Беруни: анонсы мероприятий, заявки, учёт часов, сертификаты и награды.','UrDU Volontyor brings the volunteering of Abu Rayhan Beruni Urgench State University into one place: event announcements, applications, hour tracking, certificates and rewards.'],
about_p2:['Platforma talabalar, xodimlar va hamkor tashkilotlar uchun ochiq. Tashkilotchi boʻlish yoki hamkorlik qilish uchun universitetning Yoshlar ishlari boʻlimiga murojaat qiling.','Платформа открыта для студентов, сотрудников и организаций-партнёров. Чтобы стать организатором или партнёром, обратитесь в отдел по делам молодёжи университета.','The platform is open to students, staff and partner organizations. To become an organizer or partner, contact the university’s Youth Affairs office.'],
faq1q:['Kimlar volontyor boʻla oladi?','Кто может стать волонтёром?','Who can volunteer?'],
faq1a:['UrDU talabalari, oʻqituvchilari va xodimlari. Profilni toʻldirib, asosiy kursni tugatganingizdan soʻng ariza berishingiz mumkin.','Студенты, преподаватели и сотрудники УрГУ. После заполнения профиля и прохождения основного курса можно подавать заявки.','UrDU students, teachers and staff. Once your profile is filled and the main course is finished, you can apply.'],
faq2q:['Ezgu soat nima?','Что такое добрые часы?','What are volunteer hours?'],
faq2a:['Tashkilotchi tasdiqlagan ishtirok vaqti. Soatlar reytingni va darajangizni belgilaydi.','Время участия, подтверждённое организатором. Часы определяют рейтинг и уровень.','Participation time confirmed by the organizer. Hours set your ranking and level.'],
faq3q:['Ezgu coin qanday ishlaydi?','Как работает Ezgu coin?','How does Ezgu coin work?'],
faq3a:['Har soat uchun 10 coin va kurslar uchun qoʻshimcha coin beriladi. Coinlar Marketda sovgʻalarga almashtiriladi.','За каждый час начисляется 10 коинов, за курсы — дополнительно. Коины обмениваются на подарки в магазине.','You get 10 coins per hour plus bonus coins for courses. Coins can be exchanged for gifts in the Market.'],
faq4q:['Sertifikatni qayerdan olaman?','Где получить сертификат?','Where do I get my certificate?'],
faq4a:['Tashkilotchi qatnashganingizni tasdiqlagach, Profil boʻlimida sertifikat paydo boʻladi va uni yuklab olishingiz mumkin.','Когда организатор подтвердит ваше участие, сертификат появится в профиле, его можно скачать.','When the organizer confirms your attendance, the certificate appears in your profile and you can download it.'],
dl:['Yuklab olish','Скачать','Download'],
cert_t:['SERTIFIKAT','СЕРТИФИКАТ','CERTIFICATE'],
cert_g:['Ushbu sertifikat quyidagi shaxsga topshiriladi','Настоящий сертификат вручается','This certificate is awarded to'],
cert_f:['ezgu ishdagi faol ishtiroki uchun','за активное участие в добром деле','for active participation in'],
cert_h:['ezgu soat','добрых часов','volunteer hours'],
cert_c:['Tekshirish kodi','Код проверки','Verification code'],
cert_s:['UrDU Volontyorlar markazi','Центр волонтёрства УрГУ','UrDU Volunteer Center'],
cert_u:['Abu Rayhon Beruniy nomidagi Urganch davlat universiteti','Ургенчский государственный университет имени Абу Райхана Беруни','Abu Rayhan Beruni Urgench State University'],
rights:['Barcha huquqlar himoyalangan.','Все права защищены.','All rights reserved.'],
denied:['Bu boʻlim faqat tashkilotchilar uchun.','Этот раздел только для организаторов.','This section is for organizers only.'],
};
const t=(k,p)=>{let s=(I[k]||[k,k,k])[LI[L]];if(p)for(const x in p)s=s.replace('{'+x+'}',p[x]);return s;};
const tx=o=>{if(o==null)return'';if(typeof o==='string')return o;return o[L]||o.uz||'';};
const MON={uz:['yan','fev','mar','apr','may','iyn','iyl','avg','sen','okt','noy','dek'],ru:['янв','фев','мар','апр','мая','июн','июл','авг','сен','окт','ноя','дек'],en:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']};

/* ---------- icons ---------- */
const IC={
cal:'<path d="M7 3v3M17 3v3M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z"/>',
pin:'<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
users:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.6 3.2-5.5 6.5-5.5s5.9 1.9 6.5 5.5M16 4.8a3.5 3.5 0 0 1 0 6.4M18 14.8c2 .6 3.3 2.3 3.5 5.2"/>',
coin:'<circle cx="12" cy="12" r="9"/><path d="M9 9.5c.5-1 1.6-1.5 3-1.5 1.7 0 3 .8 3 2s-1.3 1.7-3 2-3 .8-3 2 1.3 2 3 2c1.4 0 2.5-.5 3-1.5M12 5.5V8M12 16v2.5"/>',
award:'<circle cx="12" cy="9" r="6"/><path d="M8.5 14L7 21l5-3 5 3-1.5-7"/>',
arrow:'<path d="M5 12h14M13 6l6 6-6 6"/>',
x:'<path d="M6 6l12 12M18 6L6 18"/>',
plus:'<path d="M12 5v14M5 12h14"/>',
dl:'<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5zM4 19a2 2 0 0 1 2-2h13"/>',
check:'<path d="M5 12.5l4.5 4.5L19 7.5"/>'
};
const ic=(n,s=18)=>`<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n]}</svg>`;
const star=(c,s=22)=>`<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true"><g fill="${c}"><rect x="4.5" y="4.5" width="15" height="15"/><rect x="4.5" y="4.5" width="15" height="15" transform="rotate(45 12 12)"/></g><circle cx="12" cy="12" r="3" fill="#fff" fill-opacity=".85"/></svg>`;

/* ---------- levels ---------- */
const LV=[{k:'lv_bronze',min:0,c:'#B5692F'},{k:'lv_silver',min:50,c:'#9CA7B5'},{k:'lv_gold',min:150,c:'#E8A317'},{k:'lv_plat',min:300,c:'#5C7CE0'}];
const lvOf=h=>{let r=LV[0],i=0;LV.forEach((l,j)=>{if(h>=l.min){r=l;i=j;}});return{...r,i,next:LV[i+1]||null};};
const COIN_PER_H=10;

/* ---------- server uchun qo'shimcha matnlar ---------- */
Object.assign(I,{
 login_p:['Volontyor sifatida qatnashish uchun tizimga kiring yoki roʻyxatdan oʻting.','Чтобы участвовать как волонтёр, войдите в систему или зарегистрируйтесь.','Sign in or register to take part as a volunteer.'],
 nodb:['Serverga ulanib boʻlmadi. Sahifani yangilang yoki keyinroq urinib koʻring.','Не удалось подключиться к серверу. Обновите страницу или повторите позже.','Could not reach the server. Refresh the page or try again later.'],
 login_field:['Login (talaba ID yoki email)','Логин (студенческий ID или email)','Login (student ID or email)'],
 password:['Parol','Пароль','Password'],
 register:['Roʻyxatdan oʻtish','Регистрация','Register'],
 logout:['Chiqish','Выйти','Sign out'],
 pw_hint:['Kamida 8 belgi','Не менее 8 символов','At least 8 characters'],
 bad_creds:['Login yoki parol notoʻgʻri.','Неверный логин или пароль.','Wrong login or password.'],
 taken:['Bu login band. Boshqasini tanlang.','Этот логин занят. Выберите другой.','This login is taken. Choose another one.'],
 invalid:['Maʼlumotlar notoʻgʻri toʻldirilgan.','Данные заполнены неверно.','Some fields are invalid.'],
 full:['Joylar tugagan.','Мест не осталось.','No seats left.'],
 exists:['Siz allaqachon ariza bergansiz.','Вы уже подали заявку.','You have already applied.'],
 past_ev:['Tadbir yakunlangan.','Мероприятие завершено.','The event has ended.'],
 forbidden:['Ruxsat yoʻq.','Нет доступа.','Not allowed.'],
 too_many:['Juda koʻp urinish. Birozdan keyin qayta urinib koʻring.','Слишком много попыток. Повторите позже.','Too many attempts. Try again later.'],
 change_pw:['Parolni oʻzgartirish','Сменить пароль','Change password'],
 old_pw:['Joriy parol','Текущий пароль','Current password'],
 new_pw:['Yangi parol','Новый пароль','New password'],
 pw_changed:['Parol oʻzgartirildi.','Пароль изменён.','Password changed.'],
 welcome:['Xush kelibsiz!','Добро пожаловать!','Welcome!'],
 bye:['Tizimdan chiqdingiz.','Вы вышли из системы.','You signed out.']
});

/* ---------- state ---------- */
const S={route:'bosh',me:null,uid:null,admin:false,staff:false,nodb:false,slow:false,f:{q:'',cat:'all',when:'up'},lb:'all',tab:'apps',loaded:{}};
const EMPTY_MY=()=>({apps:{},progress:{},orders:[],certs:{}});
const D={events:[],news:[],courses:[],market:[],stats:{volunteers:0,events:0,hours:0,certs:0},board:{all:[],month:[]},my:EMPTY_MY(),manage:{apps:[],orders:[],users:[]}};
let dirty=false;

const today=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
const evById=id=>D.events.find(e=>e.id===String(id));
const byDate=(a,b)=>String(a.date).localeCompare(String(b.date));
const upcoming=()=>D.events.filter(e=>e.date>=today()).sort(byDate);
const catName=c=>t('cat_'+(['campus','city','mahalla','online'].includes(c)?c:'campus'));
const fmtDate=d=>{const p=String(d||'').split('-');return p.length<3?'':`${+p[2]} ${MON[L][+p[1]-1]} ${p[0]}`;};
const initials=n=>String(n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase()||'?';
const lt=v=>tx(v);

const totalHours=()=>D.stats.hours;
const totalCerts=()=>D.stats.certs;
const lessonsOf=c=>Array.isArray(c.lessons)?c.lessons:[];
const doneLessons=c=>((D.my.progress||{})[c.id]||[]).length;
const courseDone=c=>lessonsOf(c).length>0&&doneLessons(c)>=lessonsOf(c).length;
const balance=()=>S.me?S.me.balance:0;
function myStatus(eid){const a=(D.my.apps||{})[eid];return a&&a.status!=='cancelled'?a.status:'none';}
function board(month){return (D.board[month?'month':'all']||[]).map(r=>({uid:r.uid,p:{name:r.name,faculty:r.faculty,group:r.group},h:r.h}));}

/* ---------- feedback ---------- */
let toastT;
function toast(msg){const el=document.getElementById('toast');el.innerHTML=`<div class="toast">${esc(msg)}</div>`;clearTimeout(toastT);toastT=setTimeout(()=>{el.innerHTML='';},4200);}
async function api(method,path,body){
  const opt={method,headers:{'X-Requested-With':'urdu'},credentials:'same-origin'};
  if(body!==undefined){opt.headers['Content-Type']='application/json';opt.body=JSON.stringify(body);}
  let r;
  try{r=await fetch('/api'+path,opt);}catch(e){throw{status:0,code:'network'};}
  let j={};try{j=await r.json();}catch(e){}
  if(!r.ok)throw{status:r.status,code:j.code||'server'};
  return j;
}
const errKey=e=>e&&I[e.code]&&e.code!=='login'?e.code:(e&&e.status===429?'too_many':'err');
function fail(e){
  if(e&&e.status===401&&e.code==='login'){S.me=null;showLogin('login');return;}
  toast(t(errKey(e)));
}

/* ---------- view pieces ---------- */
const empty=(a,b)=>`<div class="empty"><p><b>${esc(a)}</b></p>${b?`<p style="margin-top:6px">${esc(b)}</p>`:''}</div>`;
const stBadge=(st,past)=>{
  if(st&&st!=='none')return `<span class="chip b-${st}">${esc(t('st_'+st))}</span>`;
  return past?`<span class="chip b-past">${esc(t('st_past'))}</span>`:'';
};
const metaLi=(i,txt)=>txt?`<li>${ic(i,16)}<span>${esc(txt)}</span></li>`:'';

function evCard(e){
  if(!e||!e.date)return'';
  const st=myStatus(e.id), past=e.date<today(), p=e.date.split('-');
  const h=Number(e.hours)||0;
  const canJoin=!past&&st==='none';
  return `<article class="ev ${past?'past':''}" data-act="ev" data-id="${esc(e.id)}" tabindex="0" role="button" aria-label="${esc(tx(e.title))}">
    <div class="ev-date"><b>${+p[2]}</b><span>${esc(MON[L][+p[1]-1])}</span></div>
    <div class="ev-body">
      <div class="ev-top"><span class="chip c-${esc(e.cat||'campus')}">${esc(catName(e.cat))}</span>${stBadge(st,past)}</div>
      <h3>${esc(tx(e.title))}</h3>
      ${e.org?`<p class="muted org">${esc(e.org)}</p>`:''}
      <ul class="meta">${metaLi('clock',e.time)}${metaLi('pin',e.place)}${e.cap?metaLi('users',t('seats',{n:e.cap})):''}</ul>
      <div class="rew"><span class="r">+${h} ${esc(t('hour'))}</span><span class="r">+${h*COIN_PER_H} ${esc(t('coin'))}</span>${canJoin?`<button class="btn sm" data-act="join" data-id="${esc(e.id)}">${esc(t('join'))}</button>`:''}</div>
    </div></article>`;
}
function lbRows(rows,limit){
  return rows.slice(0,limit).map((r,i)=>{
    const lv=lvOf(r.h);
    return `<div class="lb-row ${r.uid===S.uid?'me':''}"><div class="lb-rank">${i+1}</div><div class="av" aria-hidden="true">${esc(initials(r.p.name))}</div>
      <div class="lb-main"><div class="lb-name">${esc(r.p.name||'—')}</div><div class="lb-sub">${esc([r.p.faculty,r.p.group].filter(Boolean).join(' · '))}</div></div>
      <span title="${esc(t(lv.k))}">${star(lv.c,24)}</span><div class="lb-h">${r.h}<small>${esc(t('hour'))}</small></div></div>`;
  }).join('');
}
const loadingOr=(key,html)=>S.loaded[key]?html:`<div class="empty">${esc(S.slow?t('slow'):t('loading'))}</div>`;
const newsCard=n=>`<article class="news" data-act="news" data-id="${esc(n.id)}" tabindex="0" role="button"><time>${esc(fmtDate(n.date))}</time><h3>${esc(tx(n.title))}</h3><p>${esc(tx(n.body))}</p></article>`;

/* ---------- views ---------- */
const V={};

V.bosh=()=>{
  const up=upcoming();const top=board(false);
  const lines=up.slice(0,3).map(evCard).join('');
  const hasProfile=S.me&&S.me.name&&S.me.faculty;
  const main=D.courses.filter(c=>c.required)[0];
  return `
  <section class="hero"><div class="wrap">
    <div>
      <p class="kicker rise">${esc(t('hero_kicker'))}</p>
      <h1 class="rise">${esc(t('hero_a'))}<em>${esc(t('hero_b'))}</em>${esc(t('hero_c'))}</h1>
      <p class="lead rise">${esc(t('hero_sub'))}</p>
      <div class="cta rise"><a class="btn gold" href="#tadbirlar">${esc(t('cta_events'))} ${ic('arrow',18)}</a>
      ${hasProfile?`<a class="btn line-w" href="#maktab">${esc(t('cta_school'))}</a>`:`<a class="btn line-w" href="#profil">${esc(t('cta_profile'))}</a>`}</div>
    </div>
    <div class="pass rise" aria-label="${esc(t('st_hours'))}">
      <div class="big">${totalHours()}</div>
      <div class="big-l">${star('#F0A21A',18)} ${esc(t('st_hours'))}</div>
      <div class="mini"><div><b>${D.stats.volunteers}</b><span>${esc(t('st_vol'))}</span></div><div><b>${D.events.length}</b><span>${esc(t('st_events'))}</span></div><div><b>${totalCerts()}</b><span>${esc(t('st_certs'))}</span></div></div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>${esc(t('sec_upcoming'))}</h2><a class="more" href="#tadbirlar">${esc(t('all'))} ${ic('arrow',16)}</a></div>
    ${loadingOr('events',up.length?`<div class="grid">${lines}</div>`:empty(t('no_ev'),t('no_ev_hint')))}
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>${esc(t('sec_how'))}</h2></div>
    <div class="steps">
      ${[1,2,3,4].map(i=>`<div class="step"><div class="n">${i}</div><h3>${esc(t('s'+i+'t'))}</h3><p>${esc(t('s'+i+'p'))}</p></div>`).join('')}
    </div>
  </div></section>

  <section class="sec"><div class="wrap two">
    <div>
      <div class="sec-h"><h2>${esc(t('sec_top'))}</h2><a class="more" href="#hamjamiyat">${esc(t('all'))} ${ic('arrow',16)}</a></div>
      ${loadingOr('records',top.length?`<div class="lb">${lbRows(top,5)}</div>`:empty(t('lb_none')))}
    </div>
    <div>
      <div class="sec-h"><h2>${esc(t('sec_school'))}</h2></div>
      <div class="card stack">
        <div style="display:flex;gap:12px;align-items:center">${ic('book',28)}<p>${esc(t('school_p'))}</p></div>
        ${main?`<div><b>${esc(tx(main.title))}</b> <span class="chip b-pending">${esc(t('required'))}</span></div><div class="prog" aria-hidden="true"><i style="width:${S.uid&&lessonsOf(main).length?Math.round(100*doneLessons(main)/lessonsOf(main).length):0}%"></i></div>`:''}
        <a class="btn" href="#maktab">${esc(t('cta_school'))}</a>
      </div>
    </div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>${esc(t('sec_rewards'))}</h2></div>
    <p class="muted" style="margin:-8px 0 18px;max-width:62ch">${esc(t('rewards_p'))}</p>
    <div class="levels">${LV.map(l=>`<div class="lv">${star(l.c,44)}<div><b>${esc(t(l.k))}</b><span>${esc(t('from_h',{n:l.min}))}</span></div></div>`).join('')}</div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-h"><h2>${esc(t('sec_news'))}</h2><a class="more" href="#yangiliklar">${esc(t('all'))} ${ic('arrow',16)}</a></div>
    ${loadingOr('news',D.news.length?`<div class="grid">${[...D.news].sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,3).map(newsCard).join('')}</div>`:empty(t('no_news')))}
  </div></section>

  <section class="sec"><div class="wrap" style="max-width:820px">
    <div class="sec-h"><h2>${esc(t('sec_faq'))}</h2></div>
    ${faq()}
  </div></section>`;
};
const faq=()=>[1,2,3,4].map(i=>`<details class="faq"><summary>${esc(t('faq'+i+'q'))}</summary><p>${esc(t('faq'+i+'a'))}</p></details>`).join('');

function evList(){
  const f=S.f,q=f.q.trim().toLowerCase(),td=today();
  let list=D.events.filter(e=>e&&e.date);
  list=list.filter(e=>f.when==='up'?e.date>=td:e.date<td);
  if(f.cat!=='all')list=list.filter(e=>e.cat===f.cat);
  if(q)list=list.filter(e=>(tx(e.title)+' '+tx(e.desc)+' '+(e.org||'')+' '+(e.place||'')).toLowerCase().includes(q));
  list.sort((a,b)=>f.when==='up'?byDate(a,b):byDate(b,a));
  if(!S.loaded.events)return `<div class="empty">${esc(S.slow?t('slow'):t('loading'))}</div>`;
  return list.length?`<div class="grid">${list.map(evCard).join('')}</div>`:empty(t('no_ev'),D.events.length?'':t('no_ev_hint'));
}
V.tadbirlar=()=>`<div class="wrap"><div class="page-h"><h1>${esc(t('ev_title'))}</h1><p>${esc(t('ev_sub'))}</p></div>
  <div class="filters">
    <input class="inp" id="q" data-f="q" type="search" placeholder="${esc(t('search'))}" value="${esc(S.f.q)}" aria-label="${esc(t('search'))}">
    <select class="sel" data-f="cat" aria-label="${esc(t('cat_all'))}"><option value="all">${esc(t('cat_all'))}</option>${['campus','city','mahalla','online'].map(c=>`<option value="${c}" ${S.f.cat===c?'selected':''}>${esc(catName(c))}</option>`).join('')}</select>
    <div class="seg"><button data-act="when" data-w="up" aria-pressed="${S.f.when==='up'}">${esc(t('w_up'))}</button><button data-act="when" data-w="past" aria-pressed="${S.f.when==='past'}">${esc(t('w_past'))}</button></div>
  </div>
  <div id="evlist">${evList()}</div></div>`;

V.hamjamiyat=()=>{
  const rows=board(S.lb==='month');
  const orgs={};D.events.forEach(e=>{if(e.org)orgs[e.org]=(orgs[e.org]||0)+1;});
  const ol=Object.entries(orgs).sort((a,b)=>b[1]-a[1]);
  return `<div class="wrap"><div class="page-h"><h1>${esc(t('com_t'))}</h1><p>${esc(t('com_p'))}</p></div>
  <div class="two" style="margin-top:20px">
    <div><div class="sec-h"><h2 style="font-size:20px">${esc(t('sec_top'))}</h2>
      <div class="seg"><button data-act="lb" data-w="all" aria-pressed="${S.lb==='all'}">${esc(t('lb_all'))}</button><button data-act="lb" data-w="month" aria-pressed="${S.lb==='month'}">${esc(t('lb_month'))}</button></div></div>
      ${loadingOr('records',rows.length?`<div class="lb">${lbRows(rows,50)}</div>`:empty(t('lb_none')))}</div>
    <div><div class="sec-h"><h2 style="font-size:20px">${esc(t('orgs'))}</h2></div>
      ${ol.length?`<div class="stack">${ol.map(([n,c])=>`<div class="card" style="padding:14px 18px;display:flex;justify-content:space-between;gap:12px;align-items:center"><b>${esc(n)}</b><span class="muted" style="white-space:nowrap">${esc(t('events_n',{n:c}))}</span></div>`).join('')}</div>`:empty(t('no_ev'))}</div>
  </div></div>`;
};

V.yangiliklar=()=>`<div class="wrap"><div class="page-h"><h1>${esc(t('news_t'))}</h1><p>${esc(t('news_p'))}</p></div><div style="margin-top:20px">
  ${loadingOr('news',D.news.length?`<div class="grid">${[...D.news].sort((a,b)=>String(b.date).localeCompare(String(a.date))).map(newsCard).join('')}</div>`:empty(t('no_news')))}</div></div>`;

V.maktab=()=>`<div class="wrap"><div class="page-h"><h1>${esc(t('sch_t'))}</h1><p>${esc(t('school_p'))}</p></div><div style="margin-top:20px">
  ${loadingOr('courses',D.courses.length?`<div class="grid">${D.courses.map(c=>{
    const n=lessonsOf(c).length,d=S.uid?doneLessons(c):0,pc=n?Math.round(100*Math.min(d,n)/n):0;
    return `<article class="card stack">
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">${c.required?`<span class="chip b-pending">${esc(t('required'))}</span>`:''}${courseDone(c)&&S.uid?`<span class="chip b-approved">${esc(t('course_done'))}</span>`:''}${Number(c.coins)?`<span class="chip c-mahalla">${esc(t('reward_c',{n:c.coins}))}</span>`:''}</div>
      <h3 style="font:600 18px/1.3 var(--fb)">${esc(tx(c.title))}</h3><p class="muted">${esc(tx(c.desc))}</p>
      <div class="prog" aria-hidden="true"><i style="width:${pc}%"></i></div>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span class="muted" style="font-size:14px">${esc(t('lessons_n',{a:Math.min(d,n),b:n}))}</span><button class="btn sm" data-act="course" data-id="${esc(c.id)}">${esc(t('open'))}</button></div>
    </article>`;}).join('')}</div>`:empty(t('no_course')))}</div></div>`;

V.market=()=>`<div class="wrap"><div class="page-h"><h1>${esc(t('mk_t'))}</h1><p>${esc(t('mk_p'))}</p>
  ${S.uid?`<p style="margin-top:14px"><span class="coinchip">${ic('coin',18)} ${esc(t('balance'))}: ${balance()}</span></p>`:''}</div><div style="margin-top:20px">
  ${loadingOr('market',D.market.length?`<div class="grid">${D.market.map(m=>`<article class="card stack">
    <div style="display:flex;justify-content:space-between;gap:10px;align-items:flex-start"><h3 style="font:600 17px/1.3 var(--fb)">${esc(tx(m.title))}</h3><span class="coinchip" style="white-space:nowrap">${ic('coin',16)} ${Number(m.cost)||0}</span></div>
    ${m.desc?`<p class="muted">${esc(tx(m.desc))}</p>`:''}
    <button class="btn" data-act="redeem" data-id="${esc(m.id)}" ${S.uid&&balance()<(Number(m.cost)||0)?'disabled':''}>${esc(S.uid&&balance()<(Number(m.cost)||0)?t('too_poor'):t('redeem'))}</button></article>`).join('')}</div>`:empty(t('no_item')))}</div></div>`;

V.haqida=()=>`<div class="wrap" style="max-width:820px"><div class="page-h"><h1>${esc(t('about_t'))}</h1></div>
  <div class="stack" style="margin-top:14px;font-size:17px"><p>${esc(t('about_p1'))}</p><p>${esc(t('about_p2'))}</p></div>
  <div class="sec-h" style="margin-top:40px"><h2>${esc(t('sec_how'))}</h2></div>
  <div class="steps">${[1,2,3,4].map(i=>`<div class="step"><div class="n">${i}</div><h3>${esc(t('s'+i+'t'))}</h3><p>${esc(t('s'+i+'p'))}</p></div>`).join('')}</div>
  <div class="sec-h" style="margin-top:40px"><h2>${esc(t('sec_faq'))}</h2></div>${faq()}</div>`;

V.profil=()=>{
  if(!S.me)return `<div class="wrap" style="max-width:640px"><div class="page-h"><h1>${esc(t('profile'))}</h1></div><div class="card stack" style="margin-top:16px"><p>${esc(t('login_p'))}</p><div><button class="btn" data-act="login">${esc(t('login'))}</button></div></div></div>`;
  const p=S.me,h=p.hours,lv=lvOf(h);
  const pct=lv.next?Math.round(100*(h-lv.min)/(lv.next.min-lv.min)):100;
  const apps=Object.entries(D.my.apps||{}).map(([id,a])=>({e:evById(id),st:a.status})).filter(x=>x.e&&x.st!=='cancelled').sort((a,b)=>byDate(b.e,a.e));
  const orders=D.my.orders||[];
  return `<div class="wrap"><div class="page-h"><h1>${esc(t('profile'))}</h1></div>
  <div class="two" style="margin-top:20px;align-items:start">
   <div class="stack">
    <div class="card stack">
      <div class="prof-h"><div class="av">${esc(initials(p.name))}</div><div><div style="font:600 20px var(--fb)">${esc(p.name||'—')}</div><div class="muted">${esc([p.faculty,p.group].filter(Boolean).join(' · '))}</div></div></div>
      <div style="display:flex;align-items:center;gap:12px;flex-wrap:wrap">${star(lv.c,34)}<div><b>${esc(t('level'))}: ${esc(t(lv.k))}</b><div class="muted" style="font-size:14px">${h} ${esc(t('hour'))}</div></div><span class="coinchip" style="margin-left:auto">${ic('coin',18)} ${balance()}</span></div>
      <div class="prog" aria-hidden="true"><i style="width:${pct}%"></i></div>
      <p class="muted" style="font-size:14px">${lv.next?esc(t('to_next',{n:lv.next.min-h})):esc(t('max_lv'))}</p>
    </div>
    <div class="card"><h3 style="font:600 17px var(--fb);margin-bottom:12px">${esc(t('my_apps'))}</h3>
      ${apps.length?`<div class="stack">${apps.map(a=>`<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:space-between;border-top:1px solid var(--line);padding-top:12px">
        <div style="min-width:0"><b>${esc(tx(a.e.title))}</b><div class="muted" style="font-size:13.5px">${esc(fmtDate(a.e.date))}</div></div>
        <div style="display:flex;gap:8px;align-items:center">${stBadge(a.st)}${a.st==='done'?`<button class="btn sm ghost" data-act="cert" data-id="${esc(a.e.id)}">${ic('award',16)} ${esc(t('cert'))}</button>`:''}${a.st==='pending'?`<button class="btn sm ghost" data-act="unjoin" data-id="${esc(a.e.id)}">${esc(t('cancel_app'))}</button>`:''}</div></div>`).join('')}</div>`:`<p class="muted">${esc(t('none_yet'))}</p>`}</div>
    <div class="card"><h3 style="font:600 17px var(--fb);margin-bottom:12px">${esc(t('my_orders'))}</h3>
      ${orders.length?`<div class="stack">${orders.map(o=>`<div style="display:flex;justify-content:space-between;gap:10px;border-top:1px solid var(--line);padding-top:10px"><span>${esc(o.title)}</span><span class="muted">${o.given?esc(t('given'))+' · ':''}−${Number(o.cost)||0}</span></div>`).join('')}</div>`:`<p class="muted">${esc(t('none_yet'))}</p>`}</div>
   </div>
   <div class="stack">
    <form class="card form" id="pform" autocomplete="off">
     <div class="fld"><label for="pf-name">${esc(t('pf_name'))}</label><input class="inp" id="pf-name" value="${esc(p.name||'')}" required maxlength="80"></div>
     <div class="fld"><label for="pf-fac">${esc(t('pf_fac'))}</label><input class="inp" id="pf-fac" value="${esc(p.faculty||'')}" required maxlength="80"></div>
     <div class="fld"><label for="pf-grp">${esc(t('pf_grp'))}</label><input class="inp" id="pf-grp" value="${esc(p.group||'')}" maxlength="30"></div>
     <div class="fld"><label for="pf-phone">${esc(t('pf_phone'))}</label><input class="inp" id="pf-phone" type="tel" value="${esc(p.phone||'')}" maxlength="24" placeholder="+998 __ ___ __ __"></div>
     <button class="btn" type="submit">${esc(t('save'))}</button>
    </form>
    <form class="card form" id="pwform" autocomplete="off">
     <h3 style="font:600 17px var(--fb)">${esc(t('change_pw'))}</h3>
     <div class="fld"><label for="pw-old">${esc(t('old_pw'))}</label><input class="inp" id="pw-old" type="password" autocomplete="current-password" required maxlength="100"></div>
     <div class="fld"><label for="pw-new">${esc(t('new_pw'))}</label><input class="inp" id="pw-new" type="password" autocomplete="new-password" required minlength="8" maxlength="100"><span class="hint">${esc(t('pw_hint'))}</span></div>
     <button class="btn ghost" type="submit">${esc(t('save'))}</button>
    </form>
   </div>
  </div></div>`;
};

/* ---------- admin (Uzbek only) ---------- */
const SCHEMA={
  events:[{k:'title',l:'Sarlavha',t:'i18n',req:1},{k:'desc',l:'Tavsif',t:'i18n',area:1},{k:'cat',l:'Turi',t:'select',opts:['campus','city','mahalla','online']},{k:'date',l:'Sana',t:'date',req:1},{k:'time',l:'Vaqt (masalan 09:00–13:00)',t:'text'},{k:'place',l:'Manzil',t:'text'},{k:'org',l:'Tashkilot',t:'text'},{k:'cap',l:'Oʻrinlar soni',t:'num'},{k:'hours',l:'Ezgu soat',t:'num',req:1},{k:'featured',l:'Asosiy tadbir sifatida koʻrsatish',t:'check'}],
  news:[{k:'title',l:'Sarlavha',t:'i18n',req:1},{k:'body',l:'Matn',t:'i18n',area:1,req:1},{k:'date',l:'Sana',t:'date',req:1}],
  courses:[{k:'title',l:'Kurs nomi',t:'i18n',req:1},{k:'desc',l:'Tavsif',t:'i18n',area:1},{k:'required',l:'Barcha uchun majburiy (ariza berishdan oldin)',t:'check'},{k:'coins',l:'Tugatgani uchun coin',t:'num'},{k:'lessons',l:'Darslar (har qatorda: Sarlavha | Matn)',t:'lessons',req:1}],
  market:[{k:'title',l:'Nomi',t:'i18n',req:1},{k:'desc',l:'Qisqa tavsif',t:'i18n'},{k:'cost',l:'Narxi (coin)',t:'num',req:1}]
};
const CNAME={events:'Tadbir',news:'Yangilik',courses:'Kurs',market:'Sovgʻa'};
const CATU={campus:'Universitet ichida',city:'Shahar va viloyat',mahalla:'Mahalla',online:'Onlayn'};

function formHTML(coll,doc){
  const sc=SCHEMA[coll],d=doc||{};
  return sc.map(f=>{
    const id='f-'+f.k;
    if(f.t==='i18n')return `<div class="fld"><label>${esc(f.l)}${f.req?' *':''}</label>${LANGS.map(l=>{const v=(d[f.k]||{})[l]||'';return f.area?`<textarea class="txt" id="${id}-${l}" placeholder="${l.toUpperCase()}${l==='uz'?'':' (ixtiyoriy)'}">${esc(v)}</textarea>`:`<input class="inp" id="${id}-${l}" value="${esc(v)}" placeholder="${l.toUpperCase()}${l==='uz'?'':' (ixtiyoriy)'}">`;}).join('')}</div>`;
    if(f.t==='select')return `<div class="fld"><label for="${id}">${esc(f.l)}</label><select class="sel" id="${id}">${f.opts.map(o=>`<option value="${o}" ${d[f.k]===o?'selected':''}>${esc(CATU[o])}</option>`).join('')}</select></div>`;
    if(f.t==='check')return `<label class="chk"><input type="checkbox" id="${id}" ${d[f.k]?'checked':''}> ${esc(f.l)}</label>`;
    if(f.t==='lessons'){const txt=lessonsOf(d).map(x=>lt(x.title)+' | '+lt(x.body)).join('\n');return `<div class="fld"><label for="${id}">${esc(f.l)}${f.req?' *':''}</label><textarea class="txt" id="${id}" style="min-height:140px">${esc(txt)}</textarea></div>`;}
    const type=f.t==='num'?'number':f.t==='date'?'date':'text';
    return `<div class="fld"><label for="${id}">${esc(f.l)}${f.req?' *':''}</label><input class="inp" id="${id}" type="${type}" ${f.t==='num'?'min="0"':''} value="${esc(d[f.k]==null?'':d[f.k])}"></div>`;
  }).join('');
}
function collect(coll){
  const o={};
  for(const f of SCHEMA[coll]){
    const id='#f-'+f.k;
    if(f.t==='i18n'){const v={};for(const l of LANGS){const x=$(id+'-'+l).value.trim();if(x)v[l]=x;}if(f.req&&!v.uz)return{err:f.l+' (UZ) kiritilmagan'};o[f.k]=v;}
    else if(f.t==='check')o[f.k]=$(id).checked;
    else if(f.t==='num'){o[f.k]=Number($(id).value)||0;if(f.req&&!o[f.k])return{err:f.l+' kiritilmagan'};}
    else if(f.t==='lessons'){
      o[f.k]=$(id).value.split('\n').map(s=>s.trim()).filter(Boolean).map(s=>{const i=s.indexOf('|');return i<0?{title:s,body:''}:{title:s.slice(0,i).trim(),body:s.slice(i+1).trim()};});
      if(f.req&&!o[f.k].length)return{err:'Kamida bitta dars kiriting'};
    } else {o[f.k]=$(id).value.trim();if(f.req&&!o[f.k])return{err:f.l+' kiritilmagan'};}
  }
  return{o};
}
function adminList(coll){
  let items=[...D[coll]];
  if(coll==='events'&&!S.admin)items=items.filter(x=>x.owner===S.me.id);
  if(coll==='events')items.sort((a,b)=>byDate(b,a));
  if(coll==='news')items.sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const sub=x=>coll==='events'?`${fmtDate(x.date)} · ${x.hours||0} soat`:coll==='news'?fmtDate(x.date):coll==='courses'?`${lessonsOf(x).length} dars${x.required?' · majburiy':''}`:`${x.cost||0} coin`;
  return `<div class="sec-h"><h2 style="font-size:19px">${CNAME[coll]}lar</h2><button class="btn sm" data-act="aform" data-c="${coll}">${ic('plus',16)} Qoʻshish</button></div>
  ${items.length?`<div class="tbl-w"><table><thead><tr><th>Nomi</th><th>Maʼlumot</th><th></th></tr></thead><tbody>${items.map(x=>`<tr><td><b>${esc(tx(x.title))}</b></td><td class="muted">${esc(sub(x))}</td><td><div class="acts"><button class="btn sm ghost" data-act="aform" data-c="${coll}" data-id="${esc(x.id)}">Tahrirlash</button><button class="btn sm danger ghost" data-act="adel" data-c="${coll}" data-id="${esc(x.id)}">Oʻchirish</button></div></td></tr>`).join('')}</tbody></table></div>`:empty('Hozircha yoʻq')}`;
}
function adminApps(){
  const by={};
  D.manage.apps.forEach(a=>{(by[a.event_id]=by[a.event_id]||[]).push(a);});
  const ids=Object.keys(by).filter(id=>evById(id)).sort((x,y)=>byDate(evById(y),evById(x)));
  if(!ids.length)return empty('Hozircha arizalar yoʻq');
  return ids.map(eid=>{
    const e=evById(eid),rows=by[eid];
    return `<div style="margin-bottom:26px"><div class="sec-h" style="margin-bottom:10px"><h3 style="font:600 17px var(--fb)">${esc(tx(e.title))} <span class="muted" style="font-weight:500">· ${esc(fmtDate(e.date))}</span></h3><span class="muted">${rows.length}${e.cap?' / '+e.cap:''} ariza</span></div>
    <div class="tbl-w"><table><thead><tr><th>Volontyor</th><th>Fakultet / guruh</th><th>Telefon</th><th>Holat</th><th>Amal</th></tr></thead><tbody>${rows.map(r=>{
      const st=r.status,hid='h-'+r.id;
      const btn=(s,l,c)=>`<button class="btn sm ${c||''}" data-act="setst" data-id="${r.id}" data-st="${s}">${l}</button>`;
      let acts='';
      if(st==='pending')acts=btn('approved','Tasdiqlash')+btn('rejected','Rad etish','ghost');
      else if(st==='approved')acts=`<input class="hrs" id="${hid}" type="number" min="0" max="200" step="0.5" value="${Number(e.hours)||0}" aria-label="Soat"> ${btn('done','Qatnashdi','gold')}${btn('rejected','Rad etish','ghost')}`;
      else if(st==='done')acts=`<span class="muted">${Number(r.hours)||0} soat</span> ${btn('approved','Bekor','ghost')}`;
      else acts=btn('approved','Tasdiqlash','ghost');
      return `<tr><td><b>${esc(r.name||'—')}</b></td><td class="muted">${esc([r.faculty,r.group].filter(Boolean).join(' · '))}</td><td>${esc(r.phone||'—')}</td><td>${stBadge(st)}</td><td><div class="acts">${acts}</div></td></tr>`;
    }).join('')}</tbody></table></div></div>`;
  }).join('');
}
function adminOrders(){
  const rows=D.manage.orders;
  if(!rows.length)return empty('Hozircha buyurtmalar yoʻq');
  return `<div class="tbl-w"><table><thead><tr><th>Volontyor</th><th>Sovgʻa</th><th>Coin</th><th>Holat</th></tr></thead><tbody>${rows.map(r=>`<tr><td><b>${esc(r.user_name)}</b></td><td>${esc(r.title)}</td><td>${Number(r.cost)||0}</td><td>${r.given?'<span class="chip b-approved">Topshirilgan</span>':`<button class="btn sm" data-act="give" data-id="${esc(r.id)}">Topshirildi</button>`}</td></tr>`).join('')}</tbody></table></div>`;
}
function adminUsers(){
  const rl={volunteer:'Volontyor',organizer:'Tashkilotchi',admin:'Administrator'};
  return `<p class="muted" style="margin-bottom:14px">Tashkilotchi oʻz tadbirlari va arizalarini boshqaradi. Administrator hamma narsani boshqaradi.</p>
  <div class="tbl-w"><table><thead><tr><th>Ism</th><th>Login</th><th>Fakultet / guruh</th><th>Soat</th><th>Rol</th><th></th></tr></thead><tbody>${D.manage.users.map(u=>{const me=u.id===S.me.id;return `<tr><td><b>${esc(u.name||'—')}</b></td><td class="muted">${esc(u.login)}</td><td class="muted">${esc([u.faculty,u.group].filter(Boolean).join(' · '))}</td><td>${u.hours}</td>
    <td><select class="sel" style="width:auto" data-role="${u.id}" aria-label="Rol" ${me?'disabled':''}>${Object.keys(rl).map(k=>`<option value="${k}" ${u.role===k?'selected':''}>${rl[k]}</option>`).join('')}</select></td>
    <td>${me?'':`<div class="acts"><button class="btn sm ghost" data-act="pw" data-id="${u.id}">Parol</button><button class="btn sm danger ghost" data-act="udel" data-id="${u.id}">Oʻchirish</button></div>`}</td></tr>`;}).join('')}</tbody></table></div>`;
}
function adminReport(){
  const rows=D.board.all;
  return `<div class="grid" style="margin-bottom:20px"><div class="card"><div class="muted">Roʻyxatdan oʻtganlar</div><div style="font:700 32px var(--fd)">${D.stats.volunteers}</div></div><div class="card"><div class="muted">Jami ezgu soat</div><div style="font:700 32px var(--fd)">${D.stats.hours}</div></div><div class="card"><div class="muted">Berilgan sertifikatlar</div><div style="font:700 32px var(--fd)">${D.stats.certs}</div></div></div>
  <a class="btn" href="/api/export/volunteers.csv" download>${ic('dl',18)} Volontyorlar hisobotini yuklash (CSV)</a>
  <p class="muted" style="margin-top:12px;font-size:14px">Hisobotda login, ism, fakultet, guruh, telefon, soat va daraja boʻladi. Faqat universitet ichida foydalaning.</p>
  <div class="tbl-w" style="margin-top:20px"><table><thead><tr><th>#</th><th>Volontyor</th><th>Fakultet / guruh</th><th>Soat</th><th>Daraja</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td><b>${esc(r.name)}</b></td><td class="muted">${esc([r.faculty,r.group].filter(Boolean).join(' · '))}</td><td>${r.h}</td><td>${esc(t(lvOf(r.h).k))}</td></tr>`).join('')}</tbody></table></div>`;
}
V.admin=()=>{
  if(!S.staff)return `<div class="wrap" style="max-width:640px"><div class="page-h"><h1>${esc(t('admin'))}</h1></div><div class="card" style="margin-top:16px">${esc(t('denied'))}</div></div>`;
  const tabs=S.admin?[['apps','Arizalar'],['events','Tadbirlar'],['news','Yangiliklar'],['courses','Maktab'],['market','Market'],['orders','Buyurtmalar'],['users','Foydalanuvchilar'],['report','Hisobot']]:[['apps','Arizalar'],['events','Tadbirlar']];
  if(!tabs.some(x=>x[0]===S.tab))S.tab='apps';
  let body='';
  if(S.tab==='apps')body=adminApps();else if(S.tab==='orders')body=adminOrders();else if(S.tab==='users')body=adminUsers();else if(S.tab==='report')body=adminReport();else body=adminList(S.tab);
  return `<div class="wrap"><div class="page-h"><h1>${esc(t('admin'))}</h1><p>${S.admin?'Tadbirlar, arizalar, soatlar, kontent va foydalanuvchilarni shu yerdan boshqaring.':'Oʻz tadbirlaringiz va ularga kelgan arizalarni shu yerdan boshqaring.'}</p></div>
  <div class="tabs" role="group" aria-label="Boʻlimlar">${tabs.map(([k,l])=>`<button data-act="tab" data-t="${k}" aria-pressed="${S.tab===k}">${l}</button>`).join('')}</div>${body}</div>`;
};

/* ---------- certificate ---------- */
function wrapText(s,n){const w=String(s).split(/\s+/),out=[];let cur='';for(const x of w){if((cur+' '+x).trim().length>n&&cur){out.push(cur);cur=x;}else cur=(cur+' '+x).trim();}if(cur)out.push(cur);return out;}
function certSVG(c){
  const lines=wrapText(c.title,40).slice(0,3),nm=c.name,nfs=nm.length>32?36:nm.length>22?46:58;
  const sy=lines.length*0;const ty=520;
  const corner=(x,y)=>`<g transform="translate(${x} ${y})" fill="#E8A317"><rect x="-14" y="-14" width="28" height="28"/><rect x="-14" y="-14" width="28" height="28" transform="rotate(45)"/></g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 850" width="1200" height="850" role="img" aria-label="${esc(t('cert_t'))}">
  <rect width="1200" height="850" fill="#FFFFFF"/>
  <rect x="30" y="30" width="1140" height="790" fill="none" stroke="#123E9B" stroke-width="10"/>
  <rect x="52" y="52" width="1096" height="746" fill="none" stroke="#E8A317" stroke-width="2"/>
  ${corner(52,52)}${corner(1148,52)}${corner(52,798)}${corner(1148,798)}
  <g transform="translate(600 120)" fill="#123E9B"><rect x="-26" y="-26" width="52" height="52"/><rect x="-26" y="-26" width="52" height="52" transform="rotate(45)"/><circle r="10" fill="#fff"/></g>
  <text x="600" y="200" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="20" fill="#586884">${esc(t('cert_u'))}</text>
  <text x="600" y="275" text-anchor="middle" font-family="Unbounded,Arial,sans-serif" font-weight="700" font-size="52" letter-spacing="4" fill="#123E9B">${esc(t('cert_t'))}</text>
  <text x="600" y="335" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="22" fill="#0D1B33">${esc(t('cert_g'))}</text>
  <text x="600" y="425" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-weight="700" font-size="${nfs}" fill="#0D1B33">${esc(nm)}</text>
  <line x1="300" y1="450" x2="900" y2="450" stroke="#E8A317" stroke-width="2"/>
  <text x="600" y="495" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="22" fill="#0D1B33">${esc(t('cert_f'))}</text>
  ${lines.map((l,i)=>`<text x="600" y="${ty+i*40+10}" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-weight="600" font-size="32" fill="#123E9B">${esc(l)}</text>`).join('')}
  <text x="600" y="${ty+lines.length*40+40}" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="24" fill="#0D1B33">${esc(c.hours)} ${esc(t('cert_h'))}</text>
  <text x="140" y="740" font-family="Onest,Arial,sans-serif" font-size="18" fill="#586884">${esc(c.date)}</text>
  <text x="140" y="766" font-family="Onest,Arial,sans-serif" font-size="16" fill="#586884">${esc(t('cert_c'))}: ${esc(c.code)}</text>
  <text x="140" y="788" font-family="Onest,Arial,sans-serif" font-size="14" fill="#586884">${esc(location.origin+'/verify/'+c.code)}</text>
  <line x1="800" y1="745" x2="1060" y2="745" stroke="#0D1B33" stroke-width="1.5"/>
  <text x="930" y="772" text-anchor="middle" font-family="Onest,Arial,sans-serif" font-size="17" fill="#586884">${esc(t('cert_s'))}</text>
  </svg>`;
}
function certData(eid){
  const e=evById(eid),c=(D.my.certs||{})[eid]||{},p=S.me||{};
  const p2=String(c.date||e.date).split('-');
  return {name:p.name||'—',title:tx(e.title),hours:Number(c.hours)||Number(e.hours)||0,date:`${p2[2]}.${p2[1]}.${p2[0]}`,code:c.code||''};
}

/* ---------- modal ---------- */
function openModal(html,cls){
  document.getElementById('modal').innerHTML=`<div class="mback" data-act="mclose"><div class="mbox ${cls||''}" role="dialog" aria-modal="true"><button class="mx" data-act="mclose" aria-label="${esc(t('close'))}">${ic('x',18)}</button>${html}</div></div>`;
  const b=document.querySelector('#modal .mbox');if(b){b.setAttribute('tabindex','-1');b.focus({preventScroll:true});}
}
function closeModal(){document.getElementById('modal').innerHTML='';openM=null;}
let openM=null;
function showEvent(id){
  const e=evById(id);if(!e)return;openM={k:'ev',id};
  const st=myStatus(id),past=e.date<today(),h=Number(e.hours)||0;
  let act='';
  if(st==='none'&&!past)act=`<button class="btn" data-act="join" data-id="${esc(id)}">${esc(t('join'))}</button>`;
  else if(st==='pending')act=`<button class="btn ghost" data-act="unjoin" data-id="${esc(id)}">${esc(t('cancel_app'))}</button>`;
  else if(st==='done')act=`<button class="btn" data-act="cert" data-id="${esc(id)}">${ic('award',18)} ${esc(t('cert'))}</button>`;
  openModal(`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><span class="chip c-${esc(e.cat||'campus')}">${esc(catName(e.cat))}</span>${stBadge(st,past)}</div>
   <h2>${esc(tx(e.title))}</h2>${e.org?`<p class="muted">${esc(e.org)}</p>`:''}
   <ul class="meta" style="margin:16px 0;font-size:15px">${metaLi('cal',fmtDate(e.date))}${metaLi('clock',e.time)}${metaLi('pin',e.place)}${e.cap?metaLi('users',t('seats',{n:e.cap})):''}</ul>
   <p style="white-space:pre-line">${esc(tx(e.desc))}</p>
   <div class="rew" style="margin-top:16px"><span class="r">+${h} ${esc(t('hour'))}</span><span class="r">+${h*COIN_PER_H} ${esc(t('coin'))}</span></div>
   <div class="mact">${act}</div>`);
}
function showNews(id){
  const n=D.news.find(x=>x.id===id);if(!n)return;openM={k:'news',id};
  openModal(`<time class="muted" style="font-weight:600;font-size:14px">${esc(fmtDate(n.date))}</time><h2 style="margin-top:6px">${esc(tx(n.title))}</h2><p style="margin-top:14px;white-space:pre-line">${esc(tx(n.body))}</p>`);
}
function showCourse(id){
  const c=D.courses.find(x=>x.id===id);if(!c)return;openM={k:'course',id};
  const done=(D.my.progress||{})[id]||[],ls=lessonsOf(c);
  openModal(`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px">${c.required?`<span class="chip b-pending">${esc(t('required'))}</span>`:''}${Number(c.coins)?`<span class="chip c-mahalla">${esc(t('reward_c',{n:c.coins}))}</span>`:''}${courseDone(c)&&S.uid?`<span class="chip b-approved">${esc(t('course_done'))}</span>`:''}</div>
   <h2>${esc(tx(c.title))}</h2><p class="muted">${esc(tx(c.desc))}</p>
   ${ls.map((l,i)=>{const d=done.includes(i);return `<div class="lesson ${d?'done':''}"><div><h4>${i+1}. ${esc(lt(l.title))}</h4><p style="white-space:pre-line">${esc(lt(l.body))}</p></div>${S.uid?`<button class="btn sm ${d?'ghost':''}" data-act="lesson" data-id="${esc(id)}" data-i="${i}">${d?ic('check',16)+' '+esc(t('mark_undo')):esc(t('mark_done'))}</button>`:''}</div>`;}).join('')}
   ${S.uid?'':`<div class="note">${esc(t('need_login'))}</div>`}`);
}
function showCert(eid){
  if(!S.me||!evById(eid)||!(D.my.certs||{})[eid])return;openM=null;
  const c=certData(eid);
  openModal(`<h2>${esc(t('cert'))}</h2><div style="margin-top:14px">${certSVG(c).replace('<svg ','<svg class="cert-svg" ')}</div>
   <div class="mact"><button class="btn" data-act="certdl" data-id="${esc(eid)}">${ic('dl',18)} ${esc(t('dl'))} (SVG)</button></div>`,'wide');
}
function showLogin(mode){
  mode=mode==='register'?'register':'login';openM=null;
  const reg=mode==='register';
  openModal(`<h2>${esc(t(reg?'register':'login_t'))}</h2>
   <div class="seg" style="margin:14px 0"><button data-act="authtab" data-m="login" aria-pressed="${!reg}">${esc(t('login_t'))}</button><button data-act="authtab" data-m="register" aria-pressed="${reg}">${esc(t('register'))}</button></div>
   <form class="form" id="authform" data-mode="${mode}">
    <div class="fld"><label for="al-login">${esc(t('login_field'))}</label><input class="inp" id="al-login" autocomplete="username" autocapitalize="none" required maxlength="40"></div>
    <div class="fld"><label for="al-pass">${esc(t('password'))}</label><input class="inp" id="al-pass" type="password" autocomplete="${reg?'new-password':'current-password'}" required minlength="${reg?8:1}" maxlength="100">${reg?`<span class="hint">${esc(t('pw_hint'))}</span>`:''}</div>
    ${reg?`<div class="fld"><label for="al-name">${esc(t('pf_name'))}</label><input class="inp" id="al-name" autocomplete="name" required maxlength="80"></div>
    <div class="row2"><div class="fld"><label for="al-fac">${esc(t('pf_fac'))}</label><input class="inp" id="al-fac" required maxlength="80"></div><div class="fld"><label for="al-grp">${esc(t('pf_grp'))}</label><input class="inp" id="al-grp" maxlength="30"></div></div>`:''}
    <p class="note" id="autherr" style="display:none"></p>
    <button class="btn" type="submit">${esc(t(reg?'register':'login_t'))}</button>
   </form>`);
  setTimeout(()=>{const f=document.getElementById('al-login');if(f)f.focus();},30);
}
function showPw(uid){
  const u=D.manage.users.find(x=>String(x.id)===String(uid));if(!u)return;openM=null;
  openModal(`<h2>Parolni yangilash</h2><p class="muted">${esc(u.name||u.login)} uchun yangi parol kiriting va unga yetkazing.</p>
   <form class="form" id="pwreset" data-id="${esc(uid)}" style="margin-top:14px"><div class="fld"><label for="pr-new">Yangi parol</label><input class="inp" id="pr-new" type="password" autocomplete="new-password" required minlength="8" maxlength="100"><span class="hint">${esc(t('pw_hint'))}</span></div>
   <p class="note" id="prerr" style="display:none"></p><div class="mact"><button class="btn" type="submit">Saqlash</button><button class="btn ghost" type="button" data-act="mclose">Bekor qilish</button></div></form>`);
}
function showForm(coll,id){
  const doc=id?D[coll].find(x=>x.id===id):null;openM=null;
  openModal(`<h2>${esc(CNAME[coll])} ${id?'tahrirlash':'qoʻshish'}</h2><form class="form" id="aform" data-c="${coll}" data-id="${esc(id||'')}" style="margin-top:14px">${formHTML(coll,doc)}<p class="note" id="aerr" style="display:none"></p><div class="mact"><button class="btn" type="submit">Saqlash</button><button class="btn ghost" type="button" data-act="mclose">Bekor qilish</button></div></form>`,'wide');
}

/* ---------- server bilan ishlash ---------- */
function applyBoot(j){
  S.me=j.me;S.uid=j.me?j.me.id:null;
  S.admin=!!(j.me&&j.me.role==='admin');S.staff=!!(j.me&&(j.me.role==='admin'||j.me.role==='organizer'));
  D.events=j.events;D.news=j.news;D.courses=j.courses;D.market=j.market;D.stats=j.stats;D.board=j.board;
  D.my=j.my||EMPTY_MY();
  ['events','news','courses','market','records'].forEach(k=>{S.loaded[k]=true;});
}
async function loadManage(){D.manage=await api('GET','/manage');}
async function reload(){
  try{applyBoot(await api('GET','/bootstrap'));S.nodb=false;}
  catch(e){if(!S.loaded.events)S.nodb=true;}
  if(S.staff){try{await loadManage();}catch(e){}}
  rerender();
}

/* ---------- actions ---------- */
async function join(eid){
  if(!S.me){showLogin('login');return;}
  if(!S.me.name||!S.me.faculty){toast(t('need_profile'));closeModal();location.hash='#profil';return;}
  if(D.courses.some(c=>c.required&&!courseDone(c))){toast(t('need_course'));closeModal();location.hash='#maktab';return;}
  try{await api('POST','/events/'+eid+'/apply');toast(t('applied_ok'));closeModal();await reload();}
  catch(e){fail(e);if(e&&e.code==='need_course'){closeModal();location.hash='#maktab';}}
}
async function unjoin(eid){
  try{await api('DELETE','/events/'+eid+'/apply');toast(t('cancelled_ok'));closeModal();await reload();}catch(e){fail(e);}
}
async function lesson(cid,i){
  try{await api('POST','/courses/'+cid+'/lessons/'+i+'/toggle');await reload();}catch(e){fail(e);}
}
async function redeem(mid){
  if(!S.me){showLogin('login');return;}
  try{await api('POST','/market/'+mid+'/redeem');toast(t('ordered'));await reload();}catch(e){fail(e);}
}
async function setStatus(id,st){
  let body={status:st};
  if(st==='done'){const inp=document.getElementById('h-'+id);if(inp)body.hours=Number(inp.value)||0;}
  try{await api('PATCH','/applications/'+id,body);toast('Saqlandi.');await reload();}catch(e){fail(e);}
}
function downloadCert(eid){
  const c=certData(eid);
  const blob=new Blob([certSVG(c)],{type:'image/svg+xml'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='sertifikat-'+c.code+'.svg';
  document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1500);
}

/* ---------- render ---------- */
const NAV=[['bosh','nav_home'],['tadbirlar','nav_events'],['hamjamiyat','nav_community'],['yangiliklar','nav_news'],['maktab','nav_school'],['market','nav_market'],['haqida','nav_about']];
function render(){
  const mb0=document.querySelector('#modal .mback'),sc=mb0?mb0.scrollTop:0;
  document.documentElement.lang=L;
  document.getElementById('brand').innerHTML=`<svg width="40" height="40" viewBox="0 0 24 24" aria-hidden="true"><g fill="var(--accent)"><rect x="3.5" y="3.5" width="17" height="17"/><rect x="3.5" y="3.5" width="17" height="17" transform="rotate(45 12 12)"/></g><circle cx="12" cy="12" r="4.2" fill="var(--gold)"/></svg><span><b>UrDU Volontyor</b><small>${esc(t('brand_sub'))}</small></span>`;
  const nav=NAV.map(([r,k])=>`<a href="#${r}" ${S.route===r?'aria-current="page"':''}>${esc(t(k))}</a>`);
  if(S.staff)nav.push(`<a href="#admin" ${S.route==='admin'?'aria-current="page"':''}>${esc(t('admin'))}</a>`);
  document.getElementById('nav').innerHTML=nav.join('');
  document.getElementById('tools').innerHTML=`<div class="lang" role="group" aria-label="Language">${LANGS.map(l=>`<button data-act="lang" data-l="${l}" aria-pressed="${L===l}">${l.toUpperCase()}</button>`).join('')}</div>${S.me?`<a class="btn sm ghost" href="#profil">${esc(t('profile'))}</a><button class="btn sm ghost" data-act="logout">${esc(t('logout'))}</button>`:`<button class="btn sm" data-act="login">${esc(t('login'))}</button>`}`;
  const v=V[S.route]||V.bosh;
  const banner=S.nodb?`<div class="wrap"><div class="note">${esc(t('nodb'))}</div></div>`:'';
  document.getElementById('app').innerHTML=banner+v();
  document.getElementById('foot').innerHTML=`<div class="wrap"><div><b style="color:var(--ink)">UrDU Volontyor</b><br>${esc(t('cert_u'))}<br>© ${new Date().getFullYear()} · ${esc(t('rights'))}</div><nav>${NAV.map(([r,k])=>`<a href="#${r}">${esc(t(k))}</a>`).join('')}</nav></div>`;
  document.title='UrDU Volontyor';
  dirty=false;
  if(openM){if(openM.k==='ev')showEvent(openM.id);else if(openM.k==='course')showCourse(openM.id);}
  const mb1=document.querySelector('#modal .mback');if(mb1&&sc)mb1.scrollTop=sc;
}
/** Maʼlumot yangilanganda sahifani qayta chizadi, lekin foydalanuvchi yozayotgan maydonni buzmaydi */
function rerender(){
  const a=document.activeElement;
  if(a&&a.closest&&a.closest('#app')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)){
    if(a.dataset&&a.dataset.f){const el=document.getElementById('evlist');if(el)el.innerHTML=evList();}
    dirty=true;return;
  }
  render();
}
function routeNow(){
  const h=(location.hash||'#bosh').slice(1);
  S.route=V[h]?h:'bosh';
  window.scrollTo(0,0);render();
  if(S.route==='admin'&&S.staff)loadManage().then(rerender).catch(()=>{});
}

/* ---------- events ---------- */
document.addEventListener('click',ev=>{
  const el=ev.target.closest('[data-act]');if(!el)return;
  const a=el.dataset.act;
  if(a==='mclose'){if(ev.target!==el&&!el.classList.contains('mx')&&!el.matches('button'))return;closeModal();return;}
  const d=el.dataset;
  const armed=(label,fn)=>{
    if(!el.dataset.armed){el.dataset.armed='1';const old=el.textContent;el.textContent='Ishonchingiz komilmi?';el.classList.remove('ghost');setTimeout(()=>{if(el.isConnected){delete el.dataset.armed;el.textContent=old;el.classList.add('ghost');}},4000);}
    else fn();
  };
  switch(a){
    case 'ev':showEvent(d.id);break;
    case 'news':showNews(d.id);break;
    case 'course':showCourse(d.id);break;
    case 'join':ev.stopPropagation();join(d.id);break;
    case 'unjoin':unjoin(d.id);break;
    case 'cert':showCert(d.id);break;
    case 'certdl':downloadCert(d.id);break;
    case 'lesson':lesson(d.id,Number(d.i));break;
    case 'redeem':redeem(d.id);break;
    case 'login':showLogin('login');break;
    case 'authtab':showLogin(d.m);break;
    case 'logout':api('POST','/auth/logout').catch(()=>{}).then(()=>{S.me=null;S.uid=null;S.admin=false;S.staff=false;D.my=EMPTY_MY();if(location.hash!=='#bosh')location.hash='#bosh';toast(t('bye'));return reload();});break;
    case 'lang':L=d.l;try{localStorage.setItem('urdu-lang',L);}catch(e){}render();break;
    case 'when':S.f.when=d.w;render();break;
    case 'lb':S.lb=d.w;render();break;
    case 'tab':S.tab=d.t;render();break;
    case 'aform':showForm(d.c,d.id||null);break;
    case 'adel':armed('',()=>api('DELETE','/'+d.c+'/'+d.id).then(()=>{toast('Oʻchirildi.');return reload();}).catch(fail));break;
    case 'udel':armed('',()=>api('DELETE','/users/'+d.id).then(()=>{toast('Oʻchirildi.');return reload();}).catch(fail));break;
    case 'pw':showPw(d.id);break;
    case 'setst':setStatus(d.id,d.st);break;
    case 'give':api('PATCH','/orders/'+d.id+'/give').then(()=>{toast('Saqlandi.');return reload();}).catch(fail);break;
  }
});
document.addEventListener('keydown',ev=>{
  if(ev.key==='Escape'&&document.querySelector('#modal .mback')){closeModal();return;}
  if((ev.key==='Enter'||ev.key===' ')&&ev.target.matches&&ev.target.matches('[role="button"][data-act]')){ev.preventDefault();ev.target.click();}
});
document.addEventListener('input',ev=>{
  const f=ev.target.dataset&&ev.target.dataset.f;if(!f)return;
  S.f[f]=ev.target.value;const el=document.getElementById('evlist');if(el)el.innerHTML=evList();
});
document.addEventListener('change',ev=>{
  const tg=ev.target;
  if(tg.dataset&&tg.dataset.role){
    api('PATCH','/users/'+tg.dataset.role+'/role',{role:tg.value}).then(()=>{toast('Saqlandi.');return reload();}).catch(e=>{fail(e);return reload();});
    return;
  }
  const f=tg.dataset&&tg.dataset.f;if(!f)return;
  S.f[f]=tg.value;const el=document.getElementById('evlist');if(el)el.innerHTML=evList();
});
document.addEventListener('focusout',()=>{setTimeout(()=>{if(dirty){const a=document.activeElement;if(!(a&&a.closest&&a.closest('#app')&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)))render();}},50);});
const showErr=(id,e)=>{const el=document.getElementById(id);if(el){el.textContent=id==='autherr'?t(errKey(e)):'Saqlab boʻlmadi. Maʼlumotlarni tekshiring.';el.style.display='block';}else fail(e);};
document.addEventListener('submit',async ev=>{
  const f=ev.target;ev.preventDefault();
  const v=id=>{const x=document.getElementById(id);return x?x.value:'';};
  try{
    if(f.id==='authform'){
      const reg=f.dataset.mode==='register';
      const body={login:v('al-login').trim(),password:v('al-pass')};
      if(reg){body.name=v('al-name').trim();body.faculty=v('al-fac').trim();body.group=v('al-grp').trim();}
      try{await api('POST',reg?'/auth/register':'/auth/login',body);}catch(e){showErr('autherr',e);return;}
      closeModal();toast(t('welcome'));await reload();
    }else if(f.id==='pform'){
      await api('PUT','/me',{name:v('pf-name').trim(),faculty:v('pf-fac').trim(),group:v('pf-grp').trim(),phone:v('pf-phone').trim()});
      toast(t('saved'));await reload();
    }else if(f.id==='pwform'){
      await api('PUT','/me/password',{old:v('pw-old'),password:v('pw-new')});
      toast(t('pw_changed'));f.reset();
    }else if(f.id==='pwreset'){
      try{await api('PATCH','/users/'+f.dataset.id+'/password',{password:v('pr-new')});}catch(e){showErr('prerr',e);return;}
      closeModal();toast('Parol yangilandi.');
    }else if(f.id==='aform'){
      const coll=f.dataset.c,id=f.dataset.id;const r=collect(coll);const er=document.getElementById('aerr');
      if(r.err){er.textContent=r.err;er.style.display='block';return;}
      try{await api(id?'PUT':'POST','/'+coll+(id?'/'+id:''),r.o);}catch(e){er.textContent='Saqlab boʻlmadi. Maʼlumotlarni va huquqingizni tekshiring.';er.style.display='block';return;}
      closeModal();toast('Saqlandi.');await reload();
    }
  }catch(e){fail(e);}
});

/* ---------- boot ---------- */
async function boot(){
  window.addEventListener('hashchange',routeNow);
  routeNow();
  setTimeout(()=>{if(!S.loaded.events){S.slow=true;rerender();}},8000);
  await reload();
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')reload();});
  setInterval(()=>{if(document.visibilityState==='visible')reload();},60000);
}
boot();
})();
