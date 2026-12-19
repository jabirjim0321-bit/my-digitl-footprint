/* MY DIGITAL FOOTPRINT — content data (EN / BN) */
window.MDF = {};

/* ---- divisions ---- */
MDF.divisions = {
  Barisal:    { en:'Barishal',   bn:'বরিশাল' },
  Chittagong: { en:'Chattogram', bn:'চট্টগ্রাম' },
  Dhaka:      { en:'Dhaka',      bn:'ঢাকা' },
  Khulna:     { en:'Khulna',     bn:'খুলনা' },
  Mymensingh: { en:'Mymensingh', bn:'ময়মনসিংহ' },
  Rajshahi:   { en:'Rajshahi',   bn:'রাজশাহী' },
  Rangpur:    { en:'Rangpur',    bn:'রংপুর' },
  Sylhet:     { en:'Sylhet',     bn:'সিলেট' }
};

/* ---- districts: GADM key -> [English, Bengali] ---- */
MDF.districts = {
  Barguna:['Barguna','বরগুনা'], Barisal:['Barishal','বরিশাল'], Bhola:['Bhola','ভোলা'], Jhalokati:['Jhalokati','ঝালকাঠি'], Patuakhali:['Patuakhali','পটুয়াখালী'], Pirojpur:['Pirojpur','পিরোজপুর'],
  Bandarban:['Bandarban','বান্দরবান'], Brahamanbaria:['Brahmanbaria','ব্রাহ্মণবাড়িয়া'], Chandpur:['Chandpur','চাঁদপুর'], Chittagong:['Chattogram','চট্টগ্রাম'], Comilla:['Cumilla','কুমিল্লা'], "Cox'SBazar":["Cox's Bazar",'কক্সবাজার'], Feni:['Feni','ফেনী'], Khagrachhari:['Khagrachhari','খাগড়াছড়ি'], Lakshmipur:['Lakshmipur','লক্ষ্মীপুর'], Noakhali:['Noakhali','নোয়াখালী'], Rangamati:['Rangamati','রাঙ্গামাটি'],
  Dhaka:['Dhaka','ঢাকা'], Faridpur:['Faridpur','ফরিদপুর'], Gazipur:['Gazipur','গাজীপুর'], Gopalganj:['Gopalganj','গোপালগঞ্জ'], Kishoreganj:['Kishoreganj','কিশোরগঞ্জ'], Madaripur:['Madaripur','মাদারীপুর'], Manikganj:['Manikganj','মানিকগঞ্জ'], Munshiganj:['Munshiganj','মুন্সিগঞ্জ'], Narayanganj:['Narayanganj','নারায়ণগঞ্জ'], Narsingdi:['Narsingdi','নরসিংদী'], Rajbari:['Rajbari','রাজবাড়ী'], Shariatpur:['Shariatpur','শরীয়তপুর'], Tangail:['Tangail','টাঙ্গাইল'],
  Bagerhat:['Bagerhat','বাগেরহাট'], Chuadanga:['Chuadanga','চুয়াডাঙ্গা'], Jessore:['Jashore','যশোর'], Jhenaidah:['Jhenaidah','ঝিনাইদহ'], Khulna:['Khulna','খুলনা'], Kushtia:['Kushtia','কুষ্টিয়া'], Magura:['Magura','মাগুরা'], Meherpur:['Meherpur','মেহেরপুর'], Narail:['Narail','নড়াইল'], Satkhira:['Satkhira','সাতক্ষীরা'],
  Jamalpur:['Jamalpur','জামালপুর'], Mymensingh:['Mymensingh','ময়মনসিংহ'], Netrakona:['Netrokona','নেত্রকোণা'], Sherpur:['Sherpur','শেরপুর'],
  Bogra:['Bogura','বগুড়া'], Joypurhat:['Joypurhat','জয়পুরহাট'], Naogaon:['Naogaon','নওগাঁ'], Natore:['Natore','নাটোর'], Nawabganj:['Chapai Nawabganj','চাঁপাইনবাবগঞ্জ'], Pabna:['Pabna','পাবনা'], Rajshahi:['Rajshahi','রাজশাহী'], Sirajganj:['Sirajganj','সিরাজগঞ্জ'],
  Dinajpur:['Dinajpur','দিনাজপুর'], Gaibandha:['Gaibandha','গাইবান্ধা'], Kurigram:['Kurigram','কুড়িগ্রাম'], Lalmonirhat:['Lalmonirhat','লালমনিরহাট'], Nilphamari:['Nilphamari','নীলফামারী'], Panchagarh:['Panchagarh','পঞ্চগড়'], Rangpur:['Rangpur','রংপুর'], Thakurgaon:['Thakurgaon','ঠাকুরগাঁও'],
  Habiganj:['Habiganj','হবিগঞ্জ'], Maulvibazar:['Moulvibazar','মৌলভীবাজার'], Sunamganj:['Sunamganj','সুনামগঞ্জ'], Sylhet:['Sylhet','সিলেট']
};

/* ---- visited districts (GADM keys) with a short note ---- */
MDF.visited = {
  Dhaka:'Home base — where every journey begins.',
  "Cox'SBazar":'Three trips. Longest sunsets of my life.',
  Bandarban:'Nilgiri at sunrise, Boga Lake by night.',
  Rangamati:'Kaptai Lake by wooden boat.',
  Khagrachhari:'Gateway to Sajek Valley.',
  Chittagong:'Patenga, Foy\'s Lake and the hill roads.',
  Sylhet:'Jaflong, Bisnakandi and Ratargul.',
  Maulvibazar:'Sreemangal tea estates and seven-layer tea.',
  Sunamganj:'Tanguar Haor houseboat, monsoon 2023.',
  Habiganj:'Satchari forest walk.',
  Khulna:'Launch to the Sundarbans.',
  Bagerhat:'Sixty Dome Mosque at golden hour.',
  Satkhira:'Mangrove edges at Munshiganj.',
  Patuakhali:'Kuakata — sunrise and sunset from one beach.',
  Barisal:'Overnight launch on the Kirtankhola.',
  Bhola:'Char lands and endless sky.',
  Gazipur:'Bhawal forest weekends.',
  Narayanganj:'Panam Nagar, Sonargaon.',
  Munshiganj:'Padma riverbanks.',
  Tangail:'Mohera Zamindar Bari.',
  Mymensingh:'Brahmaputra evenings.',
  Netrakona:'Birishiri\'s blue lake.',
  Comilla:'Mainamati ruins.',
  Rajshahi:'Padma riverfront and mango season.',
  Bogra:'Mahasthangarh, oldest city of Bengal.',
  Dinajpur:'Kantajew Temple terracotta.',
  Panchagarh:'Kanchenjunga from Tetulia.',
  Kushtia:'Lalon\'s shrine at dusk.',
  Chandpur:'Where three rivers meet.',
  Feni:'Muhuri project dam.',
  Sirajganj:'Jamuna bridge crossing at dawn.'
};

/* ---- bilingual UI strings ---- */
MDF.i18n = {
  en:{
    nav:['Home','Bangladesh Map','Travel Explorer','My Journey','Photo Gallery','Video Gallery','Travel Diary','My Memories','Social Media','About Me','Contact'],
    heroH:'Every Journey <em>Leaves</em> a Footprint.',
    heroSub:'Discover my world, explore Bangladesh, capture beautiful moments and preserve unforgettable memories.',
    cta1:'Explore My Journey', cta2:'Discover Bangladesh',
    st:['Districts','Divisions','Photos','Trips'],
    introEy:'Hello, I\'m', introRole:'Traveller · Photographer · Storyteller',
    introBio:'I collect places the way some people collect books — slowly, carefully, and with a few dog-eared pages. This is my digital footprint: every river crossed, every hill climbed, every frame worth keeping, mapped across the country I call home.',
    tInt:'Travel interests', pInt:'Photography interests', more:'Explore More',
    intT:['Hill tracks','River launches','Coastal towns','Heritage sites','Train routes','Tea country'],
    phT:['Landscape','Aerial','Street','Golden hour','Portraits','Monsoon'],
    fc1:'Currently in', fc1b:'Sylhet', fc2:'Latest frame', fc2b:'Sajek, 5:42 AM',
    mapEy:'Bangladesh Map', mapH:'64 districts. <em>One</em> country.',
    mapL:'An accurate district-level map of Bangladesh. Every district I\'ve set foot in glows emerald. Tap a district to see what I found there.',
    search:'Search a district — English or বাংলা', all:'All', visited:'Visited', unvisited:'Not yet', selected:'Selected',
    visitedOf:'of 64 visited', remaining:'Remaining', divisionsTouched:'Divisions', coverage:'Coverage', progress:'Division-wise progress',
    pickD:'Select a district on the map or search above to see its details.',
    division:'Division', status:'Status', markV:'Mark visited', markU:'Mark unvisited', viewTrips:'View journey',
    expEy:'Travel Explorer', expH:'Where to <em>next?</em>', expL:'Ten places that shaped how I see Bangladesh — from cloud-wrapped ridges to the world\'s longest sea beach.',
    cats:['All','Mountains','Rivers','Beaches','Forests','Waterfalls','Historical Places','Parks','Natural Attractions'],
    details:'Explore Details', bucket:'Bucket list', added:'Added to bucket list', removed:'Removed from bucket list',
    best:'Best time', reach:'Getting there', stay:'Ideal stay',
    jEy:'My Journey', jH:'A timeline of <em>roads</em> taken.', jL:'Every trip, in order. Open one to see the day-by-day.',
    days:'Days', dists:'Districts', with:'With', showDays:'Show the days', hideDays:'Hide the days',
    gEy:'Photo Gallery', gH:'Frames worth <em>keeping.</em>', gL:'Rivers, ridges, coastlines and the people in between. Tap any photo for full-screen.',
    gcats:['All','Rivers','Mountains','Beaches','Nature','Memories'],
    vEy:'Video Gallery', vH:'Moving <em>pictures.</em>', vL:'Short films from the road — launch decks, train windows and misty ridgelines.',
    vcats:['All','Travel Videos','Nature Videos','River Journeys','Train Journeys','Adventure Videos','Personal Memories'],
    nowPlaying:'Now playing',
    dEy:'Travel Diary', dH:'Pages from the <em>road.</em>', dL:'Longer stories, written by lantern light, train window and hotel balcony.',
    dSearch:'Search stories…', noRes:'No stories match that search.',
    mEy:'My Memories', mH:'Moments I\'ll <em>carry.</em>', mL:'Not the places — the moments. Star the ones that matter most.',
    mAll:'All memories', mFav:'Favourites',
    sEy:'Social Media', sH:'Follow the <em>footprint.</em>', sL:'Daily frames, long-form films and behind-the-scenes from every trip.',
    follow:'Follow',
    aEy:'About Me', aH:'The person behind the <em>lens.</em>',
    quote:'“I don\'t travel to escape life. I travel so that life doesn\'t <em>escape me.</em>”',
    bio:'Biography', inter:'Interests & hobbies', phil:'Travel philosophy', pass:'Photography passion', kitT:'In my bag',
    cEy:'Contact', cH:'Let\'s plan the <em>next</em> one.', cL:'Collaborations, photo licensing, travel tips or just a hello — my inbox is always open.',
    fName:'Name', fEmail:'Email', fSub:'Subject', fMsg:'Message', fSend:'Send Message', fNote:'I usually reply within two days.', fOk:'Thank you — your message has been sent.',
    quick:'Explore', more2:'Stories', connect:'Connect', rights:'All rights reserved.', made:'Crafted with love in Bangladesh.'
  },
  bn:{
    nav:['হোম','বাংলাদেশ মানচিত্র','ভ্রমণ এক্সপ্লোরার','আমার যাত্রা','ফটো গ্যালারি','ভিডিও গ্যালারি','ভ্রমণ ডায়েরি','আমার স্মৃতি','সোশ্যাল মিডিয়া','আমার সম্পর্কে','যোগাযোগ'],
    heroH:'প্রতিটি যাত্রা <em>রেখে যায়</em> একটি পদচিহ্ন।',
    heroSub:'আমার জগৎ আবিষ্কার করুন, বাংলাদেশ ঘুরে দেখুন, সুন্দর মুহূর্ত ধরে রাখুন এবং অবিস্মরণীয় স্মৃতি সংরক্ষণ করুন।',
    cta1:'আমার যাত্রা দেখুন', cta2:'বাংলাদেশ আবিষ্কার করুন',
    st:['জেলা','বিভাগ','ছবি','ভ্রমণ'],
    introEy:'হ্যালো, আমি', introRole:'ভ্রমণকারী · ফটোগ্রাফার · গল্পকার',
    introBio:'কেউ কেউ বই জমায়, আমি জমাই জায়গা — ধীরে, যত্নে। এটাই আমার ডিজিটাল পদচিহ্ন: প্রতিটি নদী পার হওয়া, প্রতিটি পাহাড়ে ওঠা, প্রতিটি রাখার মতো ফ্রেম — আমার প্রিয় দেশের মানচিত্রে আঁকা।',
    tInt:'ভ্রমণ আগ্রহ', pInt:'ফটোগ্রাফি আগ্রহ', more:'আরও দেখুন',
    intT:['পাহাড়ি ট্রেক','লঞ্চ ভ্রমণ','উপকূলীয় শহর','ঐতিহাসিক স্থান','ট্রেন রুট','চা বাগান'],
    phT:['ল্যান্ডস্কেপ','এরিয়াল','স্ট্রিট','গোল্ডেন আওয়ার','পোর্ট্রেট','বর্ষা'],
    fc1:'এখন আছি', fc1b:'সিলেট', fc2:'সর্বশেষ ফ্রেম', fc2b:'সাজেক, ভোর ৫:৪২',
    mapEy:'বাংলাদেশ মানচিত্র', mapH:'৬৪ জেলা। <em>এক</em> দেশ।',
    mapL:'বাংলাদেশের নির্ভুল জেলাভিত্তিক মানচিত্র। যে জেলায় পা রেখেছি তা সবুজ। বিস্তারিত দেখতে জেলায় ট্যাপ করুন।',
    search:'জেলা খুঁজুন — বাংলা বা English', all:'সব', visited:'ভ্রমণকৃত', unvisited:'এখনো নয়', selected:'নির্বাচিত',
    visitedOf:'/ ৬৪ ভ্রমণকৃত', remaining:'বাকি', divisionsTouched:'বিভাগ', coverage:'কভারেজ', progress:'বিভাগভিত্তিক অগ্রগতি',
    pickD:'বিস্তারিত দেখতে মানচিত্রে একটি জেলা নির্বাচন করুন বা খুঁজুন।',
    division:'বিভাগ', status:'অবস্থা', markV:'ভ্রমণকৃত চিহ্নিত করুন', markU:'চিহ্ন সরান', viewTrips:'যাত্রা দেখুন',
    expEy:'ভ্রমণ এক্সপ্লোরার', expH:'এরপর <em>কোথায়?</em>', expL:'মেঘে ঢাকা পাহাড় থেকে বিশ্বের দীর্ঘতম সমুদ্রসৈকত — দশটি জায়গা যা বাংলাদেশকে দেখার চোখ বদলে দিয়েছে।',
    cats:['সব','পাহাড়','নদী','সমুদ্রসৈকত','বন','জলপ্রপাত','ঐতিহাসিক স্থান','পার্ক','প্রাকৃতিক আকর্ষণ'],
    details:'বিস্তারিত দেখুন', bucket:'বাকেট লিস্ট', added:'বাকেট লিস্টে যোগ হয়েছে', removed:'বাকেট লিস্ট থেকে সরানো হয়েছে',
    best:'উপযুক্ত সময়', reach:'যাতায়াত', stay:'আদর্শ সময়কাল',
    jEy:'আমার যাত্রা', jH:'পেরিয়ে আসা <em>পথের</em> সময়রেখা।', jL:'প্রতিটি ভ্রমণ, ক্রমানুসারে। দিনভিত্তিক বিবরণ দেখতে খুলুন।',
    days:'দিন', dists:'জেলা', with:'সঙ্গী', showDays:'দিনগুলো দেখুন', hideDays:'লুকান',
    gEy:'ফটো গ্যালারি', gH:'রেখে দেওয়ার মতো <em>ফ্রেম।</em>', gL:'নদী, পাহাড়, উপকূল আর মাঝের মানুষগুলো। পূর্ণ পর্দায় দেখতে ছবিতে ট্যাপ করুন।',
    gcats:['সব','নদী','পাহাড়','সমুদ্রসৈকত','প্রকৃতি','স্মৃতি'],
    vEy:'ভিডিও গ্যালারি', vH:'চলমান <em>ছবি।</em>', vL:'পথের ছোট ছবি — লঞ্চের ডেক, ট্রেনের জানালা আর কুয়াশাঢাকা পাহাড়।',
    vcats:['সব','ভ্রমণ ভিডিও','প্রকৃতি ভিডিও','নদী যাত্রা','ট্রেন যাত্রা','অ্যাডভেঞ্চার','ব্যক্তিগত স্মৃতি'],
    nowPlaying:'এখন চলছে',
    dEy:'ভ্রমণ ডায়েরি', dH:'পথের <em>পাতা</em> থেকে।', dL:'হারিকেনের আলো, ট্রেনের জানালা আর হোটেলের বারান্দায় লেখা দীর্ঘ গল্প।',
    dSearch:'গল্প খুঁজুন…', noRes:'কোনো গল্প মেলেনি।',
    mEy:'আমার স্মৃতি', mH:'যে মুহূর্তগুলো <em>বয়ে বেড়াব।</em>', mL:'জায়গা নয় — মুহূর্ত। সবচেয়ে প্রিয়গুলোতে তারা দিন।',
    mAll:'সব স্মৃতি', mFav:'প্রিয়',
    sEy:'সোশ্যাল মিডিয়া', sH:'পদচিহ্ন <em>অনুসরণ</em> করুন।', sL:'প্রতিদিনের ছবি, দীর্ঘ ভিডিও আর প্রতিটি ভ্রমণের পেছনের গল্প।',
    follow:'ফলো করুন',
    aEy:'আমার সম্পর্কে', aH:'লেন্সের পেছনের <em>মানুষটি।</em>',
    quote:'“জীবন থেকে পালাতে আমি ভ্রমণ করি না। ভ্রমণ করি যেন জীবন <em>আমাকে ফাঁকি না দেয়।</em>”',
    bio:'জীবনী', inter:'আগ্রহ ও শখ', phil:'ভ্রমণ দর্শন', pass:'ফটোগ্রাফির প্রতি ভালোবাসা', kitT:'আমার ব্যাগে',
    cEy:'যোগাযোগ', cH:'চলুন <em>পরেরটা</em> পরিকল্পনা করি।', cL:'কোলাবরেশন, ছবির লাইসেন্স, ভ্রমণ পরামর্শ বা শুধু একটা হ্যালো — সবসময় স্বাগতম।',
    fName:'নাম', fEmail:'ইমেইল', fSub:'বিষয়', fMsg:'বার্তা', fSend:'বার্তা পাঠান', fNote:'সাধারণত দুই দিনের মধ্যে উত্তর দিই।', fOk:'ধন্যবাদ — আপনার বার্তা পাঠানো হয়েছে।',
    quick:'এক্সপ্লোর', more2:'গল্প', connect:'যুক্ত হোন', rights:'সর্বস্বত্ব সংরক্ষিত।', made:'বাংলাদেশে ভালোবাসা দিয়ে তৈরি।'
  }
};

/* ---- destinations ---- */
MDF.destinations = [];

/* ---- journey timeline ---- */
MDF.trips = [];

/* ---- photos ---- */
MDF.photos = [];

/* ---- videos ---- */
MDF.videos = [];

/* ---- diary ---- */
MDF.diary = [];

/* ---- memories ---- */
MDF.memories = [];

/* ---- social ---- */
MDF.social = [
  {k:'facebook', n:'Facebook', h:'/mydigitalfootprint', c:'#1877F2', s:'12.4K'},
  {k:'instagram', n:'Instagram', h:'@my.digital.footprint', c:'#E1306C', s:'28.9K'},
  {k:'youtube', n:'YouTube', h:'@MDFtravels', c:'#FF0000', s:'9.1K'},
  {k:'tiktok', n:'TikTok', h:'@mdf.bd', c:'#25F4EE', s:'41.2K'},
  {k:'linkedin', n:'LinkedIn', h:'in/mydigitalfootprint', c:'#0A66C2', s:'3.2K'}
];
