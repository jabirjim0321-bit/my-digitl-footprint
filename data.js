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
MDF.destinations = [
  {id:'cox', img:'img/cox2.jpg', cat:3, name:["Cox's Bazar",'কক্সবাজার'], d:"Cox'SBazar",
   desc:['The world\'s longest unbroken natural sea beach — 120 km of sand meeting the Bay of Bengal.','বিশ্বের দীর্ঘতম প্রাকৃতিক সমুদ্রসৈকত — ১২০ কিমি বালুকাবেলা মিশেছে বঙ্গোপসাগরে।'],
   best:'Nov – Mar', reach:'Flight or overnight bus from Dhaka', stay:'3–4 days'},
  {id:'sajek', img:'img/sajek2.jpg', cat:1, name:['Sajek Valley','সাজেক ভ্যালি'], d:'Rangamati',
   desc:['The “Kingdom of Clouds” — a ridge-top village where mornings begin above a sea of mist.','“মেঘের রাজ্য” — পাহাড়চূড়ার গ্রাম, যেখানে সকাল শুরু হয় কুয়াশার সমুদ্রের ওপরে।'],
   best:'Jun – Nov', reach:'Via Khagrachhari by jeep (chander gari)', stay:'2 days'},
  {id:'sylhet', img:'img/sylhet-tea.jpg', cat:8, name:['Sylhet','সিলেট'], d:'Sylhet',
   desc:['Rolling tea estates, sacred shrines and emerald hills along the Meghalaya border.','ঢেউখেলানো চা বাগান, পবিত্র মাজার আর মেঘালয় সীমান্তের সবুজ পাহাড়।'],
   best:'Jun – Oct', reach:'Train (Parabat Express) or flight', stay:'3 days'},
  {id:'bandarban', img:'img/bandarban.jpg', cat:1, name:['Bandarban','বান্দরবান'], d:'Bandarban',
   desc:['The country\'s highest peaks, Nilgiri\'s cloud viewpoints and the Sangu river\'s quiet bends.','দেশের সর্বোচ্চ শৃঙ্গ, নীলগিরির মেঘ আর সাঙ্গু নদীর নিরব বাঁক।'],
   best:'Oct – Feb', reach:'Bus from Dhaka / Chattogram', stay:'3–4 days'},
  {id:'sundarbans', img:'img/sundarbans.jpg', cat:4, name:['Sundarbans','সুন্দরবন'], d:'Khulna',
   desc:['The largest mangrove forest on Earth — tidal creeks, breathing roots and the Royal Bengal tiger.','পৃথিবীর বৃহত্তম ম্যানগ্রোভ বন — জোয়ার-ভাটার খাল, শ্বাসমূল আর রয়েল বেঙ্গল টাইগার।'],
   best:'Nov – Feb', reach:'Launch from Khulna or Mongla', stay:'3 days on a boat'},
  {id:'rangamati', img:'img/rangamati.jpg', cat:2, name:['Rangamati','রাঙ্গামাটি'], d:'Rangamati',
   desc:['Kaptai Lake\'s turquoise arms wind between hills, floating markets and the iconic hanging bridge.','পাহাড়ের ফাঁকে কাপ্তাই লেকের ফিরোজা জলরাশি, ভাসমান বাজার আর ঝুলন্ত সেতু।'],
   best:'Jul – Dec', reach:'Bus from Chattogram (2.5 h)', stay:'2 days'},
  {id:'kuakata', img:'img/kuakata.jpg', cat:3, name:['Kuakata','কুয়াকাটা'], d:'Patuakhali',
   desc:['“Daughter of the Sea” — one of the rare beaches where you watch both sunrise and sunset.','“সাগরকন্যা” — বিরল সৈকত যেখানে সূর্যোদয় ও সূর্যাস্ত দুটোই দেখা যায়।'],
   best:'Oct – Mar', reach:'Via Padma Bridge by bus (6 h)', stay:'2 days'},
  {id:'jaflong', img:'img/jaflong2.jpg', cat:2, name:['Jaflong','জাফলং'], d:'Sylhet',
   desc:['The clear Piyain river tumbling over stones beneath the Dawki bridge and Khasi hills.','ডাউকি সেতু আর খাসিয়া পাহাড়ের নিচে পাথরের ওপর দিয়ে বয়ে চলা স্বচ্ছ পিয়াইন নদী।'],
   best:'Jun – Sep', reach:'60 km from Sylhet city by car', stay:'1 day'},
  {id:'bisnakandi', img:'img/bisnakandi.jpg', cat:5, name:['Bisnakandi','বিছনাকান্দি'], d:'Sylhet',
   desc:['Layered stone beds and cascading streams where Meghalaya\'s waterfalls spill into Bangladesh.','স্তরে স্তরে পাথর আর ঝরনাধারা — যেখানে মেঘালয়ের জলপ্রপাত নেমে আসে বাংলাদেশে।'],
   best:'Jun – Oct', reach:'Boat from Hadarpar, Sylhet', stay:'1 day'},
  {id:'stmartin', img:'img/stmartin.jpg', cat:3, name:["Saint Martin's Island",'সেন্টমার্টিন দ্বীপ'], d:"Cox'SBazar",
   desc:['Bangladesh\'s only coral island — coconut palms, turquoise shallows and starlit nights.','বাংলাদেশের একমাত্র প্রবাল দ্বীপ — নারকেল গাছ, ফিরোজা জল আর তারাভরা রাত।'],
   best:'Dec – Feb (permit rules apply)', reach:'Ship from Teknaf / Cox\'s Bazar', stay:'1–2 days'},
  {id:'ratargul', img:'img/ratargul.jpg', cat:4, name:['Ratargul Swamp Forest','রাতারগুল জলাবন'], d:'Sylhet',
   desc:['A freshwater swamp forest where boats drift between half-submerged trees in monsoon.','মিঠা পানির জলাবন — বর্ষায় অর্ধনিমজ্জিত গাছের ফাঁকে ভেসে চলে নৌকা।'],
   best:'Jul – Oct', reach:'26 km from Sylhet city', stay:'Half day'},
  {id:'tanguar', img:'img/tanguar.jpg', cat:7, name:['Tanguar Haor','টাঙ্গুয়ার হাওর'], d:'Sunamganj',
   desc:['A vast Ramsar wetland — houseboats, migratory birds and the Meghalaya hills on the horizon.','বিশাল রামসার জলাভূমি — হাউসবোট, পরিযায়ী পাখি আর দিগন্তে মেঘালয়ের পাহাড়।'],
   best:'Jun – Sep', reach:'Houseboat from Tahirpur', stay:'2 days'}
];

/* ---- journey timeline ---- */
MDF.trips = [
  {yr:'2025', img:'img/sajek.jpg', date:['Aug 14 – 17, 2025','১৪–১৭ আগস্ট, ২০২৫'], t:['Above the Clouds','মেঘের ওপরে'], loc:'Sajek Valley · Khagrachhari · Rangamati',
   p:['Four friends, one rattling chander gari and a 4:30 AM alarm. We watched the valley fill with cloud like a bowl of milk — and then the sun broke through.','চার বন্ধু, একটা ঝাঁকুনি খাওয়া চাঁদের গাড়ি আর ভোর ৪:৩০-এর অ্যালার্ম। মেঘে ভরে উঠল উপত্যকা — তারপর সূর্য উঠল।'],
   days:4, dists:3, with:'Rafi, Nabila, Tanvir',
   plan:[['Day 1','Dhaka → Khagrachhari overnight bus'],['Day 2','Army escort convoy to Sajek, Konglak hike at sunset'],['Day 3','Sunrise at Helipad, Ruilui Para village walk'],['Day 4','Alutila cave & Richhang waterfall on the way back']]},
  {yr:'2024', img:'img/sundarbans-boat.jpg', date:['Dec 20 – 23, 2024','২০–২৩ ডিসেম্বর, ২০২৪'], t:['Into the Mangroves','ম্যানগ্রোভের গভীরে'], loc:'Sundarbans · Khulna · Bagerhat',
   p:['Three nights on a wooden launch, no signal, the forest breathing on both sides. We saw tiger pugmarks at Kotka — fresh, the forest guard said.','তিন রাত কাঠের লঞ্চে, নেটওয়ার্ক নেই, দুই পাশে শ্বাস নিচ্ছে বন। কটকায় দেখলাম বাঘের পায়ের ছাপ — একদম তাজা।'],
   days:4, dists:3, with:'Family',
   plan:[['Day 1','Khulna jetty, cruise via Pasur river'],['Day 2','Harbaria trail, Kochikhali beach'],['Day 3','Kotka watchtower, Jamtola sea beach'],['Day 4','Karamjal wildlife centre, Sixty Dome Mosque']]},
  {yr:'2024', img:'img/tanguar.jpg', date:['Jul 5 – 7, 2024','৫–৭ জুলাই, ২০২৪'], t:['The Floating Horizon','ভাসমান দিগন্ত'], loc:'Tanguar Haor · Sunamganj',
   p:['Monsoon turns the haor into an inland sea. We slept on a houseboat roof, swam at Watchtower and woke to rain drumming on tin.','বর্ষায় হাওর হয়ে যায় অন্তর্দেশীয় সমুদ্র। হাউসবোটের ছাদে ঘুম, ওয়াচটাওয়ারে সাঁতার আর টিনের চালে বৃষ্টির শব্দে ঘুম ভাঙা।'],
   days:3, dists:2, with:'University friends',
   plan:[['Day 1','Sunamganj → Tahirpur, board houseboat'],['Day 2','Watchtower swim, Niladri Lake, Barikka Tila'],['Day 3','Jadukata river, back to Sylhet']]},
  {yr:'2023', img:'img/bandarban.jpg', date:['Jan 10 – 14, 2023','১০–১৪ জানুয়ারি, ২০২৩'], t:['Highest Roads','সর্বোচ্চ পথ'], loc:'Bandarban · Chattogram',
   p:['The road to Nilgiri switchbacks through cloud. My first solo trip — and the one that made me buy a proper camera.','নীলগিরির পথ মেঘ ভেদ করে এঁকেবেঁকে চলে। আমার প্রথম একা ভ্রমণ — যার পরেই কিনলাম একটা ভালো ক্যামেরা।'],
   days:5, dists:2, with:'Solo',
   plan:[['Day 1','Chattogram → Bandarban, Golden Temple'],['Day 2','Nilgiri & Chimbuk'],['Day 3','Boat up the Sangu to Thanchi'],['Day 4','Boga Lake trek'],['Day 5','Nilachal sunset, return']]},
  {yr:'2022', img:'img/cox.jpg', date:['Nov 2 – 5, 2022','২–৫ নভেম্বর, ২০২২'], t:['Where the Sea Begins','যেখানে সমুদ্র শুরু'], loc:"Cox's Bazar · Inani · Himchari",
   p:['The marine drive at golden hour is the most beautiful road in the country. I said that then and I still say it.','গোল্ডেন আওয়ারে মেরিন ড্রাইভ দেশের সবচেয়ে সুন্দর রাস্তা। তখনও বলেছি, এখনও বলি।'],
   days:4, dists:1, with:'Family',
   plan:[['Day 1','Arrive, Laboni beach sunset'],['Day 2','Marine drive, Himchari waterfall, Inani'],['Day 3','Day trip to Saint Martin\'s'],['Day 4','Burmese market, fly home']]}
];

/* ---- photos ---- */
MDF.photos = [
  {src:'img/river-aerial.jpg', c:1, t:'Turquoise Channels', l:'Sylhet'},
  {src:'img/sajek2.jpg', c:2, t:'Sea of Clouds', l:'Sajek Valley'},
  {src:'img/cox.jpg', c:3, t:'Last Light', l:"Cox's Bazar"},
  {src:'img/sundarbans3.jpg', c:4, t:'Mangrove Hours', l:'Sundarbans'},
  {src:'img/boat-aerial.jpg', c:1, t:'Two on a Boat', l:'Ratargul'},
  {src:'img/bandarban2.jpg', c:2, t:'Ridge Lines', l:'Bandarban'},
  {src:'img/cox-man.jpg', c:5, t:'Golden Silhouette', l:"Cox's Bazar"},
  {src:'img/meghna.jpg', c:1, t:'Meghna Crossing', l:'Chandpur'},
  {src:'img/sundarbans-deer.jpg', c:4, t:'Spotted Deer', l:'Sundarbans'},
  {src:'img/kuakata2.jpg', c:3, t:'Morning Haul', l:'Kuakata'},
  {src:'img/rangamati.jpg', c:2, t:'Kaptai Blues', l:'Rangamati'},
  {src:'img/train2.jpg', c:5, t:'Window Seat', l:'Dhaka – Sylhet line'},
  {src:'img/jaflong.jpg', c:1, t:'Piyain Stones', l:'Jaflong'},
  {src:'img/patuakhali.jpg', c:3, t:'Bay of Bengal', l:'Patuakhali'},
  {src:'img/sylhet-tea.jpg', c:4, t:'Tea Rows', l:'Sreemangal'},
  {src:'img/boat-bank.jpg', c:5, t:'Resting Boat', l:'Barishal'},
  {src:'img/kaptai-fish.jpg', c:1, t:'Lake Fishermen', l:'Kaptai'},
  {src:'img/ratargul.jpg', c:4, t:'Swamp Forest', l:'Ratargul'}
];

/* ---- videos ---- */
MDF.videos = [
  {img:'img/sajek.jpg', c:5, dur:'08:42', t:['Chasing Clouds in Sajek','সাজেকে মেঘের পেছনে'], d:['A 4 AM drive, a sea of clouds, and the sunrise that made the whole trip worth it.','ভোর ৪টার যাত্রা, মেঘের সমুদ্র আর সূর্যোদয় — যার জন্য পুরো ভ্রমণ সার্থক।']},
  {img:'img/meghna.jpg', c:3, dur:'12:15', t:['Overnight Launch to Barishal','বরিশালগামী রাতের লঞ্চ'], d:['Twelve hours on the Meghna and Kirtankhola — cabins, chai and the river at dawn.','মেঘনা আর কীর্তনখোলায় বারো ঘণ্টা — কেবিন, চা আর ভোরের নদী।']},
  {img:'img/train.jpg', c:4, dur:'06:30', t:['Parabat Express: Window Seat','পারাবত এক্সপ্রেস: জানালার পাশে'], d:['Dhaka to Sylhet through tea gardens and paddy fields, filmed from one window.','চা বাগান আর ধানক্ষেত পেরিয়ে ঢাকা থেকে সিলেট — এক জানালা থেকে ধারণ করা।']},
  {img:'img/sundarbans3.jpg', c:2, dur:'15:04', t:['Three Days in the Sundarbans','সুন্দরবনে তিন দিন'], d:['Tidal creeks, deer at dusk and the silence of the largest mangrove forest on Earth.','জোয়ারের খাল, সন্ধ্যার হরিণ আর পৃথিবীর বৃহত্তম ম্যানগ্রোভের নীরবতা।']},
  {img:'img/cox2.jpg', c:1, dur:'05:18', t:["Cox's Bazar Marine Drive",'কক্সবাজার মেরিন ড্রাইভ'], d:['80 km of coastal road between hills and sea, at golden hour.','পাহাড় আর সমুদ্রের মাঝে ৮০ কিমি উপকূলীয় সড়ক, গোল্ডেন আওয়ারে।']},
  {img:'img/bisnakandi.jpg', c:2, dur:'04:47', t:['Bisnakandi in the Rains','বর্ষার বিছনাকান্দি'], d:['Stone beds and rushing streams at the foot of Meghalaya.','মেঘালয়ের পাদদেশে পাথর আর খরস্রোতা ঝরনা।']},
  {img:'img/cox-man.jpg', c:6, dur:'03:12', t:['A Letter to My Younger Self','তরুণ আমার কাছে চিঠি'], d:['Five years of travel in three minutes — a personal reel.','তিন মিনিটে পাঁচ বছরের ভ্রমণ — একটি ব্যক্তিগত রিল।']}
];

/* ---- diary ---- */
MDF.diary = [
  {id:1, img:['img/tanguar.jpg','img/boat-aerial.jpg'], date:'July 6, 2024', loc:'Tanguar Haor, Sunamganj',
   t:['The Night the Haor Turned to Stars','যে রাতে হাওর তারায় ভরে গেল'],
   body:['The rain stopped a little after nine. Our boatman, Kalam bhai, killed the engine and the silence arrived all at once — a silence so complete I could hear water lapping against the hull and, somewhere far off, a dog barking on a village that looked like an island.',
         'Then the clouds pulled apart. The haor is so wide and so still in July that the stars weren\'t just above us, they were below us too. We lay on the roof of the houseboat and nobody said anything for a long time. I didn\'t take a single photo. Some nights you only get to keep in your head.',
         'At dawn the Meghalaya hills appeared on the horizon, blue on blue, and the fishermen were already out. Kalam bhai made tea on a clay stove. It was the best cup of tea I have ever had and I suspect it was mostly sugar.']},
  {id:2, img:['img/bandarban.jpg','img/bandarban2.jpg'], date:'January 11, 2023', loc:'Nilgiri, Bandarban',
   t:['Alone at 2,200 Feet','২,২০০ ফুট উচ্চতায় একা'],
   body:['I had told everyone I wanted to travel alone and then spent the whole bus ride wondering why. Bandarban arrived in the dark — a smell of woodsmoke, a cold that surprised me, a hotel owner who insisted I eat before anything else.',
         'The jeep to Nilgiri left at five. The road climbs through cloud so thick the driver navigated by memory. And then, suddenly, we were above it: the whole valley under a white ocean, ridge after ridge poking through like the backs of whales.',
         'I understood then why people climb things. It isn\'t the view. It\'s the moment the world rearranges itself and you realise how small your worries are against all that sky.']},
  {id:3, img:['img/sundarbans-boat.jpg','img/sundarbans-deer.jpg'], date:'December 22, 2024', loc:'Kotka, Sundarbans',
   t:['Pugmarks in the Mud','কাদায় বাঘের পায়ের ছাপ'],
   body:['The forest guard crouched, pointed his rifle barrel at the mud and said, very quietly, "Ajker" — today\'s. Four toes, a wide pad, each print the size of my palm. The tiger had walked this path a few hours before us.',
         'Nobody talks loudly in the Sundarbans after that. You start hearing everything — the pop of the mud crabs, the rustle of a monitor lizard, the alarm call of a spotted deer that makes everyone freeze.',
         'We didn\'t see the tiger. Almost nobody does. But I have never felt so clearly that I was a guest somewhere.']},
  {id:4, img:['img/train2.jpg','img/sylhet-tea.jpg'], date:'March 3, 2024', loc:'Parabat Express, Dhaka → Sylhet',
   t:['Seven Hours, One Window','সাত ঘণ্টা, এক জানালা'],
   body:['I booked a window seat on purpose and refused to give it up even when an uncle asked nicely. Forgive me, uncle. The light at Bhairab bridge was worth it.',
         'Trains are the most honest way to see Bangladesh. Paddy fields, then a bazaar, then children waving, then tea — suddenly, endlessly, tea — rolling up the hills of Sreemangal.',
         'A jhalmuri seller got on at Akhaura and off at Shaistaganj. I bought three. I regret nothing.']},
  {id:5, img:['img/kuakata.jpg','img/kuakata2.jpg'], date:'February 14, 2025', loc:'Kuakata, Patuakhali',
   t:['Sunrise and Sunset, Same Sand','একই বালুতে সূর্যোদয় ও সূর্যাস্ত'],
   body:['Kuakata promises both a sunrise and a sunset from the same beach and somehow I had never believed it until I stood there at 6 AM watching the sun lift out of the sea to the east.',
         'By evening we walked west to Lebur Char, and there it was again, sinking into the Bay of Bengal, orange then red then gone.',
         'Twelve hours, one beach, two suns. Some places are generous like that.']}
];

/* ---- memories ---- */
MDF.memories = [
  {img:'img/cox-man.jpg', t:['First Sea','প্রথম সমুদ্র'], d:['The first time I saw the sea, I was nine. This time I brought my father back.','প্রথম সমুদ্র দেখেছিলাম নয় বছর বয়সে। এবার বাবাকে নিয়ে ফিরলাম।'], date:'Nov 2022', loc:"Cox's Bazar", fav:true},
  {img:'img/sajek2.jpg', t:['4:30 AM Club','ভোর ৪:৩০ ক্লাব'], d:['Four friends, two blankets, one thermos — waiting for the clouds to roll in.','চার বন্ধু, দুটো কম্বল, একটা ফ্লাস্ক — মেঘের অপেক্ষায়।'], date:'Aug 2025', loc:'Sajek', fav:true},
  {img:'img/kaptai-fish.jpg', t:['The Fisherman\'s Song','জেলের গান'], d:['He sang a Chakma folk song while rowing us across Kaptai. I still hum it.','কাপ্তাই পার হতে হতে তিনি চাকমা লোকগান গাইছিলেন। এখনও গুনগুন করি।'], date:'Oct 2023', loc:'Rangamati', fav:false},
  {img:'img/train.jpg', t:['Missed Train, Found Friends','ট্রেন মিস, বন্ধু পেলাম'], d:['We missed the 6:40 and spent the day with a tea-stall family in Sreemangal.','৬:৪০-এর ট্রেন মিস করে সারা দিন কাটালাম শ্রীমঙ্গলের এক চায়ের দোকানির পরিবারের সাথে।'], date:'Mar 2024', loc:'Sreemangal', fav:false},
  {img:'img/patuakhali.jpg', t:['Mother\'s Village','মায়ের গ্রাম'], d:['Walking the river path where my mother grew up, hearing her stories in place.','মায়ের বেড়ে ওঠার নদীপথ ধরে হাঁটা, জায়গায় দাঁড়িয়ে তাঁর গল্প শোনা।'], date:'Apr 2024', loc:'Patuakhali', fav:true},
  {img:'img/jaflong2.jpg', t:['Cold Water, Warm Hearts','ঠান্ডা জল, উষ্ণ হৃদয়'], d:['The river was freezing. We stayed in for an hour anyway.','নদীর পানি ছিল বরফঠান্ডা। তবুও এক ঘণ্টা ছিলাম।'], date:'Jun 2023', loc:'Jaflong', fav:false}
];

/* ---- social ---- */
MDF.social = [
  {k:'facebook', n:'Facebook', h:'/mydigitalfootprint', c:'#1877F2', s:'12.4K'},
  {k:'instagram', n:'Instagram', h:'@my.digital.footprint', c:'#E1306C', s:'28.9K'},
  {k:'youtube', n:'YouTube', h:'@MDFtravels', c:'#FF0000', s:'9.1K'},
  {k:'tiktok', n:'TikTok', h:'@mdf.bd', c:'#25F4EE', s:'41.2K'},
  {k:'linkedin', n:'LinkedIn', h:'in/mydigitalfootprint', c:'#0A66C2', s:'3.2K'}
];
