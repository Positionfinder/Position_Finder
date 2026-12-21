// Interface language: Farsi (default) and English. Job data (titles, institutions, summaries) stays in English.
// Every text is stored as key: [Farsi, English]. Static HTML carries data-i18n* attributes; app.js uses PF_I18N.t(key).
(() => {
  const D = {
    // page
    title: ["اپلای‌موندو · فرصت‌های پژوهشی و برنامه‌ریزی در اسپانیا و آلمان", "ApplyMundo · Research and planning jobs in Spain and Germany"],
    desc: ["فرصت‌های شغلی پژوهشی و حرفه‌ای در شهرسازی، معماری و جغرافیا در اسپانیا و آلمان، با پیوند به درخواست رسمی.", "Research and professional jobs in urbanism, architecture and geography in Spain and Germany, with links to the official applications."],
    og_desc: ["دکتری، پسادکتری، پژوهشگر و شغل‌های برنامه‌ریزی در اسپانیا و آلمان، هر صبح بررسی می‌شود.", "PhD, postdoc, researcher and planning jobs in Spain and Germany, checked every morning."],
    switch_label: ["English", "فارسی"],
    switch_aria: ["Switch the website to English", "تغییر زبان وب‌سایت به فارسی"],
    // header and hero
    nav_aria: ["بخش‌های صفحه", "Page sections"],
    nav_positions: ["موقعیت‌ها", "Positions"],
    nav_method: ["تطبیق با رزومه", "CV matching"],
    h1: ["فرصت پژوهشی بعدی خود را در اسپانیا و آلمان پیدا کنید.", "Find your next research post in Spain and Germany."],
    search_label: ["جستجوی موقعیت‌ها", "Search positions"],
    search_ph: ["جستجو کنید، مثلاً: سیل، GIS، بارسلونا یا مسکن", "Try “flood”, “GIS”, “Barcelona” or “housing”"],
    search_btn: ["جستجو", "Search"],
    cv_cta: ["تطبیق موقعیت‌ها با رزومهٔ من", "Match positions to my CV"],
    cv_cta_update: ["به‌روزرسانی رزومهٔ من", "Update my CV"],
    cv_note: ["PDF، ورد یا متن. فقط در مرورگر شما خوانده می‌شود و هرگز آپلود نمی‌شود.", "PDF, Word or text. Read in your browser only, never uploaded."],
    stat_open: ["موقعیت باز", "open positions"],
    stat_new: ["جدید در این هفته", "new this week"],
    stat_strong: ["تطبیق قوی با رزومهٔ شما", "strong matches for your CV"],
    map_aria: ["نقشهٔ موقعیت‌های باز بر اساس کشور", "Map of open positions by country"],
    map_cap: ["موقعیت‌های باز در اسپانیا و آلمان. برای فیلتر کردن، روی یک کشور بزنید.", "Open positions in Spain and Germany. Click a country to filter."],
    // sidebar
    filters_aria: ["فیلترها", "Filters"],
    cvbox_aria: ["نمایهٔ رزومهٔ شما", "Your CV profile"],
    cv_profile: ["نمایهٔ رزومهٔ شما", "Your CV profile"],
    cv_paste: ["یا متن رزومه را جای‌گذاری کنید", "Or paste your CV text"],
    cv_paste_ph: ["متن رزومه یا فهرستی از موضوع‌های پژوهشی خود را اینجا جای‌گذاری کنید", "Paste the text of your CV or a list of your research topics"],
    cv_analyse: ["تحلیل متن", "Analyse text"],
    filters: ["فیلترها", "Filters"],
    show: ["نمایش", "Show"],
    hide: ["پنهان کردن", "Hide"],
    f_field: ["حوزه", "Field"],
    f_country: ["کشور", "Country"],
    f_stage: ["مرحلهٔ شغلی پژوهشگر", "Career stage"],
    f_source: ["منبع", "Source"],
    f_match: ["تطبیق با رزومه", "Match with your CV"],
    f_region: ["منطقه", "Region"],
    f_topics: ["موضوع‌ها", "Topics"],
    all: ["همه", "All"],
    stage_btn_R1: ["دکتری و کارشناسی‌ارشد", "PhD & master's"],
    stage_btn_R2: ["پسادکتری", "Postdoc"],
    stage_btn_R3: ["پژوهشگر مستقر", "Established"],
    stage_btn_R4: ["پژوهشگر ارشد", "Leading"],
    stage_btn_pro: ["حرفه‌ای", "Professional"],
    stage_tip_R1: ["پژوهشگر مرحلهٔ اول: دانشجویان دکتری و پست‌های پژوهشی در سطح کارشناسی‌ارشد", "First-stage researcher: PhD candidates and master's-level research posts"],
    stage_tip_R2: ["پژوهشگر شناخته‌شده: دارندگان دکتری و پسادکترها", "Recognised researcher: PhD holders, postdocs"],
    stage_tip_R3: ["پژوهشگر مستقر: پژوهشگران مستقل، سرگروه‌های جوان، مسیر استادیاری (tenure track)", "Established researcher: independent researchers, junior group leaders, tenure track"],
    stage_tip_R4: ["پژوهشگر برجسته: استادان، سرپرستان گروه و مدیران", "Leading researcher: professors, group leaders, directors"],
    stage_tip_pro: ["نقش‌های برنامه‌ریز، مشاور، سیاست‌گذاری و GIS خارج از دانشگاه", "Planner, consultant, policy and GIS roles outside academia"],
    src_web: ["سایت کارفرما", "Employer sites"],
    src_li: ["لینکدین", "LinkedIn"],
    calls: ["شامل فراخوان‌های ملی بورسیه که برای همهٔ رشته‌ها باز است (Juan de la Cierva، Ramón y Cajal و…)", "Include national fellowship calls open to all fields (Juan de la Cierva, Ramón y Cajal…)"],
    // countries
    c_ES: ["اسپانیا", "Spain"], c_DE: ["آلمان", "Germany"], c_PL: ["لهستان", "Poland"],
    c_CZ: ["چک", "Czech Republic"], c_RO: ["رومانی", "Romania"], c_TR: ["ترکیه", "Turkey"],
    // results
    loading: ["در حال بارگذاری موقعیت‌ها…", "Loading positions…"],
    sort_label: ["مرتب‌سازی", "Sort"],
    sort_match: ["بهترین تطبیق با رزومهٔ من", "Best match for my CV"],
    sort_new: ["جدیدترین", "Newest first"],
    sort_deadline: ["نزدیک‌ترین مهلت", "Deadline soonest"],
    match_all: ["هر میزان تطبیق", "Any match"],
    match_40: ["40% یا بیشتر", "40% or more"],
    match_60: ["تطبیق قوی (60% و بیشتر)", "Strong match (60%+)"],
    match_first: ["ابتدا رزومهٔ خود را اضافه کنید", "Add your CV first"],
    all_regions: ["همهٔ منطقه‌ها", "All regions"],
    summary: ["نمایش <b>{n}</b> از {total} موقعیت باز{rank}", "Showing <b>{n}</b> of {total} open positions{rank}"],
    summary_rank: [" · رتبه‌بندی بر اساس رزومهٔ شما", " · ranked by your CV"],
    empty_t: ["هیچ موقعیتی با این فیلترها نمی‌خواند", "No positions match these filters"],
    empty_b: ["حوزهٔ دیگری انتخاب کنید، یک موضوع را بردارید، «تطبیق با رزومه» را روی «هر میزان تطبیق» بگذارید یا فردا دوباره سر بزنید.", "Choose another field, clear a topic, set “Match with your CV” to “Any match”, or check back tomorrow."],
    load_err: ["موقعیت‌ها بارگذاری نشد. لطفاً بعداً دوباره تلاش کنید.", "Couldn't load positions. Please try again later."],
    disclaimer: ["فهرست‌ها به‌صورت خودکار جمع‌آوری و ترجمه می‌شوند. عنوان آگهی‌ها، نام مؤسسه‌ها و خلاصهٔ وظایف و شرایط به انگلیسی نمایش داده می‌شود. پیش از درخواست، شرایط و مهلت‌ها را در آگهی رسمی بررسی کنید.", "Listings are collected and translated automatically. Check requirements and deadlines in the official announcement before you apply."],
    // cards
    new: ["جدید", "New"],
    view: ["مشاهدهٔ آگهی", "View posting"],
    dl: ["مهلت", "Deadline"],
    dl_none: ["ذکر نشده", "Not stated"],
    dl_est: ["از متن فراخوان برآورد شده است. آگهی را بررسی کنید.", "Estimated from the call text. Check the announcement."],
    d_today: ["امروز بسته می‌شود", "Closes today"],
    d_1: ["1 روز مانده", "1 day left"],
    d_n: ["{n} روز مانده", "{n} days left"],
    fit_label: ["تطبیق شما", "Your match"],
    fit_all: ["باز برای همهٔ رشته‌ها", "Open to all fields"],
    fit_add: ["رزومهٔ خود را اضافه کنید<br>تا تطبیق را ببینید", "Add your CV<br>to see your match"],
    fit_hit: ["هم‌خوان با رزومهٔ شما: {list}", "Matches your CV: {list}"],
    fit_few: ["موضوع‌های کمی از رزومهٔ شما", "Few topics from your CV"],
    lvl_call: ["فراخوان بورسیه، همهٔ رشته‌ها", "Fellowship call, all fields"],
    lvl_pro: ["حرفه‌ای", "Professional"],
    lvl_res: ["پژوهشگر", "Researcher"],
    stage_R1: ["دانشجوی دکتری و کارشناسی‌ارشد", "PhD & master's"],
    stage_R2: ["پسادکتری / پژوهشگر شناخته‌شده", "Postdoc / recognised researcher"],
    stage_R3: ["پژوهشگر مستقر", "Established researcher"],
    stage_R4: ["پژوهشگر ارشد", "Leading researcher"],
    pin_aria: ["{country}: {n} موقعیت", "{country}: {n} positions"],
    pin_title: ["{country}: {n} موقعیت باز", "{country}: {n} open positions"],
    // detail panel
    d_close: ["بستن", "Close"],
    d_kind: ["{level} · صفحهٔ رسمی کارفرما", "{level} · official employer page"],
    d_inst: ["مؤسسه", "Institution"],
    d_city: ["شهر", "City"],
    d_loc: ["مکان", "Location"],
    d_deadline: ["مهلت", "Deadline"],
    d_contact: ["تماس", "Contact"],
    d_match: ["تطبیق شما", "Your match"],
    d_dl_none: ["در آگهی ذکر نشده است", "Not stated in the listing"],
    d_see: ["به آگهی مراجعه کنید", "See the announcement"],
    d_add_cv: ["برای دیدن تطبیق، رزومهٔ خود را اضافه کنید", "Add your CV to see it"],
    d_hit: ["هم‌خوان با: {list}", "matches your {list}"],
    d_tasks: ["وظایف اصلی", "Main tasks"],
    d_reqs: ["شرایط اصلی", "Main requirements"],
    d_nosum: ["هنوز خلاصه‌ای از وظایف و شرایط نیست. برای جزئیات کامل، آگهی را باز کنید.", "No summary of the tasks and requirements yet. Open the announcement for the full details."],
    d_apply: ["درخواست در صفحهٔ رسمی", "Apply on the official page"],
    d_auto: ["خلاصه از روی آگهی تهیه شده است. پیش از درخواست، متن رسمی را بررسی کنید.", "Summary made from the announcement. Check the official text before applying."],
    d_closes_today: ["امروز بسته می‌شود", "closes today"],
    // CV box
    cv_upload: ["بارگذاری رزومه", "Upload CV"],
    cv_small: ["PDF، ورد (.docx) یا متن. فقط در مرورگر خوانده می‌شود و هرگز آپلود نمی‌شود.", "PDF, Word (.docx) or text. Read in your browser only; never uploaded."],
    cv_empty: ["رزومهٔ خود را اضافه کنید تا ببینید هر موقعیت تا چه اندازه با پژوهش شما می‌خواند. فهرست سپس بر اساس تطبیق شما رتبه‌بندی می‌شود.", "Add your CV to see how well each position fits your research. The list is then ranked by your match."],
    cv_yours: ["رزومهٔ شما", "Your CV"],
    cv_help: ["موضوع‌های یافته‌شده در رزومهٔ شما. برای تغییر وزن، روی موضوع بزنید؛ «جزئی» ← حذف.", "Topics found in your CV. Click a topic to change its weight; “Minor” → removed."],
    w3: ["اصلی", "Main"], w2: ["وابسته", "Related"], w1: ["جزئی", "Minor"],
    w_title: ["وزن: {w}. برای تغییر بزنید.", "Weight: {w}. Click to change."],
    cv_replace: ["جایگزینی رزومه", "Replace CV"],
    cv_remove: ["حذف رزومه", "Remove CV"],
    cv_reading: ["در حال خواندن {name}…", "Reading {name}…"],
    cv_pasted: ["متن جای‌گذاری‌شده", "Pasted text"],
    cv_err_text: ["در این فایل متن کافی پیدا نشد. فرمت دیگری را امتحان کنید یا متن را جای‌گذاری کنید.", "Couldn't find enough text in that file. Try another format or paste the text."],
    cv_err_topics: ["رزومهٔ شما به تعداد کمی از موضوع‌های پژوهشی ما اشاره دارد (برنامه‌ریزی شهری، جغرافیا، GIS، منظر، سازگاری با اقلیم، مسکن و حوزه‌های وابسته)، پس تطبیق معنادار نخواهد بود.", "Your CV mentions very few of the research topics we track (urban planning, geography, GIS, landscape, climate adaptation, housing and related fields), so matching wouldn't be meaningful."],
    cv_err_doc: ["فایل‌های قدیمی .doc خوانده نمی‌شوند. آن را به‌صورت PDF یا .docx ذخیره کنید یا متن را جای‌گذاری کنید.", "Old .doc files can't be read. Save it as PDF or .docx, or paste the text."],
    cv_err_read: ["این فایل خوانده نشد. PDF، .docx یا متن ساده را امتحان کنید یا متن را جای‌گذاری کنید.", "Couldn't read that file. Try PDF, .docx or plain text, or paste the text."],
    // method section
    m_h: ["تطبیق با رزومه چگونه کار می‌کند؟", "How CV matching works"],
    m_1: ["وقتی رزومهٔ خود را اضافه می‌کنید، وب‌سایت آن را درون مرورگر شما می‌خواند و موضوع‌های پژوهشی‌ای را که پوشش می‌دهد پیدا می‌کند؛ مثلاً ریسک سیل، GIS مشارکتی، مسکن یا برنامه‌ریزی منظر. موضوع‌هایی که رزومهٔ شما بیشتر به آن‌ها پرداخته، خطوط اصلی شما می‌شوند (3 امتیاز)؛ موضوع‌های بعدی حوزه‌های وابسته‌اند (2 امتیاز) و بقیه روش‌ها و زمینه به حساب می‌آیند (1 امتیاز). می‌توانید وزن هر موضوع را در «نمایهٔ رزومهٔ شما» تغییر دهید یا آن را حذف کنید.", "When you add your CV, the website reads it inside your browser and finds the research topics it covers, such as flood risk, participatory GIS, housing or landscape planning. The topics your CV mentions most become your main lines (3 points); the next ones are related areas (2 points); the rest count as methods and context (1 point). You can change any topic’s weight, or remove it, in “Your CV profile”."],
    m_2: ["هر موقعیت هم برای همین موضوع‌ها بررسی می‌شود: اگر موضوعی در عنوان باشد یا دست‌کم دو بار در آگهی بیاید، کامل حساب می‌شود و اگر فقط یک بار بیاید، نیم‌امتیاز دارد. درصد تطبیق شما، سهمی از «تطبیق کامل» (حدود دو خط اصلی به‌علاوهٔ یک حوزهٔ وابسته) است که موقعیت پوشش می‌دهد، با سقف 100%. موقعیتی که هیچ‌یک از خطوط اصلی شما را نداشته باشد از 55% بالاتر نمی‌رود. 60% یا بیشتر تطبیق قوی به حساب می‌آید.", "Each position is checked for the same topics: a topic counts fully when it is in the title or appears at least twice in the announcement, and half when it appears once. Your match is the share of a full match (about two main lines plus one related area) that the position covers, capped at 100%. A position that touches none of your main lines stays at 55% or below. 60% or more counts as a strong match."],
    m_3: ["<strong>حریم خصوصی:</strong> رزومهٔ شما هرگز آپلود یا ذخیره نمی‌شود. فقط فهرست موضوع‌ها و وزن‌ها در همین مرورگر نگه داشته می‌شود تا دفعهٔ بعد هم رتبه‌بندی آماده باشد. «حذف رزومه» آن را پاک می‌کند.", "<strong>Privacy:</strong> your CV is never uploaded or stored. Only the list of topics and weights is kept, in this browser, so the ranking is still there next time. “Remove CV” deletes it."],
    m_4: ["موقعیت‌های حرفه‌ای (برنامه‌ریز، مشاور، مدیر پروژه، سیاست‌گذاری و تحلیلگر GIS) از نهادهای دولتی، سازمان‌ها، شرکت‌های مشاوره و NGOها در اسپانیا می‌آیند. شغل‌های تکنسین، IT و پشتیبانی کنار گذاشته می‌شوند. موقعیت‌های لینکدین پس از گذشتن مهلت، یا اگر مهلتی نباشد 30 روز پس از یافته‌شدن، از فهرست حذف می‌شوند.", "Professional jobs (planner, consultant, project manager, policy and GIS-analyst roles) come from public bodies, agencies, consultancies and NGOs in Spain. Technician, IT and support jobs are left out. LinkedIn positions disappear once the deadline passes, or 30 days after they were found when no deadline is given."],
  };

  const TOPIC_FA = {
    ppgis: "GIS مشارکتی (PPGIS)", participation: "مشارکت شهروندی و طراحی مشارکتی", risk_perception: "ادراک ریسک",
    tech_risk: "ریسک صنعتی و فناورانه", flood: "ریسک سیل و آب شهری", ecosystem_services: "خدمات اکوسیستمی و راه‌حل‌های مبتنی بر طبیعت",
    green_health: "فضای سبز شهری، سلامت و رفاه", landscape: "منظر و برنامه‌ریزی منظر", resilience: "سازگاری با اقلیم و تاب‌آوری",
    spatial_justice: "عدالت فضایی و زیست‌محیطی", urban_growth: "شهرنشینی و تغییر کاربری زمین", gis_rs: "GIS، سنجش از دور و تحلیل فضایی",
    urban_planning: "برنامه‌ریزی شهری و فضایی", informal: "سکونتگاه‌های غیررسمی، جابه‌جایی اجباری و ساماندهی",
    housing: "مسکن و سیاست مسکن", governance: "حکمرانی و سیاست‌گذاری شهری", digital_ai: "ابزارهای دیجیتال برنامه‌ریزی و هوش مصنوعی",
    sdg: "توسعهٔ پایدار (SDGs)", mcda: "تحلیل تصمیم چندمعیاره", survey_methods: "پیمایش و روش‌های ترکیبی",
    mobility: "تحرک پایدار و دسترسی", geography: "جغرافیا", tourism: "گردشگری و میراث فرهنگی", urban_design: "طراحی شهری و فضای عمومی",
    architecture: "معماری و طراحی معماری", sustainable_building: "ساختمان و ساخت‌وساز پایدار", heritage: "میراث معماری و حفاظت",
    physical_geo: "جغرافیای طبیعی، اقلیم و نقشه‌نگاری", population: "جمعیت، مهاجرت و جغرافیای انسانی", global_south: "جنوب جهانی و مطالعات تطبیقی",
  };
  const FIELD_FA = { urbanism: "شهرسازی", architecture: "معماری", geography: "جغرافیا" };

  // Farsi search words -> the English words used in the job data (the listings are in English).
  const norm = (s) => String(s).replace(/[\u200c\u200d\u200e\u200f]/g, "").replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/[\u064b-\u0652]/g, "").toLowerCase();
  const SYN = Object.entries({
    "سیل": "flood", "آب": "water", "مسکن": "housing", "شهرسازی": "urban", "شهری": "urban", "برنامه‌ریزی": "planning", "معماری": "architecture",
    "جغرافیا": "geograph", "منظر": "landscape", "سنجش از دور": "remote sensing", "مشارکتی": "participatory", "مشارکت": "participa",
    "ریسک": "risk", "خطر": "risk", "اقلیم": "climate", "تاب‌آوری": "resilience", "حمل‌ونقل": "mobility", "تحرک": "mobility", "گردشگری": "tourism",
    "میراث": "heritage", "پسادکتری": "postdoc", "پست‌داک": "postdoc", "دکتری": "phd", "پژوهشگر": "researcher", "محقق": "researcher", "استاد": "professor",
    "پایدار": "sustainab", "عدالت": "justice", "جمعیت": "population", "مهاجرت": "migration", "فضایی": "spatial", "نقشه": "map",
    "دانشگاه": "universit", "اسپانیا": "spain", "آلمان": "german", "بارسلونا": "barcelona", "مادرید": "madrid", "برلین": "berlin",
    "کاتالونیا": "catalonia", "والنسیا": "valencia", "سویل": "sevilla", "بیلبائو": "bilbao", "مونیخ": "munich", "هامبورگ": "hamburg",
    "دورتموند": "dortmund", "دوسلدورف": "düsseldorf", "کلن": "cologne", "اشتوتگارت": "stuttgart", "فرانکفورت": "frankfurt", "تاراگونا": "tarragona",
    "بوخوم": "bochum", "درسدن": "dresden", "لایپزیگ": "leipzig", "گرانادا": "granada", "ساراگوسا": "zaragoza", "مالاگا": "málaga",
  }).map(([k, v]) => [norm(k), v]).sort((a, b) => b[0].length - a[0].length);
  const SUFFIX = new Set(["ها", "های", "ای", "ی", "هایی", "ان", "ا"]);

  const KEY = "pf_lang";
  let lang = "fa";
  try {
    const q = new URLSearchParams(location.search).get("lang");
    const s = localStorage.getItem(KEY);
    lang = q === "en" || q === "fa" ? q : s === "en" || s === "fa" ? s : "fa";
  } catch (e) { /* storage blocked: keep Farsi */ }

  const L = () => (lang === "en" ? 1 : 0);
  const t = (k, v) => {
    const e = D[k];
    let s = e ? e[L()] : k;
    if (v) s = s.replace(/\{(\w+)\}/g, (m, n) => (v[n] !== undefined ? v[n] : m));
    return s;
  };
  const listeners = [];

  function apply() {
    const r = document.documentElement;
    r.lang = lang; r.dir = lang === "fa" ? "rtl" : "ltr";
    r.style.setProperty("--t-show", JSON.stringify(t("show")));
    r.style.setProperty("--t-hide", JSON.stringify(t("hide")));
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-ph]").forEach((el) => { el.placeholder = t(el.dataset.i18nPh); });
    document.querySelectorAll("[data-i18n-aria]").forEach((el) => { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => { el.title = t(el.dataset.i18nTitle); });
    document.title = t("title");
    const meta = (sel, key) => { const m = document.querySelector(sel); if (m) m.setAttribute("content", t(key)); };
    meta('meta[name="description"]', "desc");
    meta('meta[property="og:title"]', "title");
    meta('meta[property="og:description"]', "og_desc");
    const b = document.getElementById("langSwitch");
    if (b) { b.textContent = t("switch_label"); b.lang = lang === "fa" ? "en" : "fa"; b.setAttribute("aria-label", t("switch_aria")); }
  }

  function setLang(l) {
    if (l !== "fa" && l !== "en" || l === lang) return;
    lang = l;
    try { localStorage.setItem(KEY, l); } catch (e) { /* ignore */ }
    apply();
    listeners.forEach((fn) => fn(l));
  }

  window.PF_I18N = {
    t, setLang, apply,
    get lang() { return lang; },
    onChange: (fn) => listeners.push(fn),
    country: (c) => t("c_" + c),
    topicName: (id, en) => (lang === "fa" && TOPIC_FA[id]) || en || id,
    fieldName: (id, en) => (lang === "fa" && FIELD_FA[id]) || en || id,
    fmtDate: (iso) => new Date(iso + "T00:00:00").toLocaleDateString(lang === "fa" ? "fa-IR-u-ca-gregory-nu-latn" : "en-GB", { day: "numeric", month: lang === "fa" ? "long" : "short", year: "numeric" }),
    // Turns Farsi search words into the English words of the listings; English words pass through unchanged.
    expandQuery: (q) => {
      let s = norm(q);
      if (/[\u0600-\u06ff]/.test(s)) {
        for (const [k, v] of SYN) s = s.split(k).join(" " + v + " ");
        s = s.split(/\s+/).filter((w) => w && !SUFFIX.has(w)).join(" ");
      }
      return s.trim();
    },
  };

  const sw = document.getElementById("langSwitch");
  if (sw) sw.addEventListener("click", () => setLang(lang === "fa" ? "en" : "fa"));
  apply();
})();
