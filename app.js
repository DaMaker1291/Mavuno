'use strict';

/* ------------------------------------------------------------------
   Mavuno: offline storage guide, local price board, surplus board.
   No accounts, no tracking, no external requests. Data stays on device.
   ------------------------------------------------------------------ */

var STORE_KEYS = {
  lang: 'mavuno.v1.lang',
  prices: 'mavuno.v1.prices',
  posts: 'mavuno.v1.posts'
};

var CROPS = ['maize', 'tomato'];
var UNITS = ['kg', 'bag90', 'crate', 'bucket'];
var DEFAULT_UNIT = { maize: 'bag90', tomato: 'crate' };
var MAX_PRICE = 1000000;
var MAX_SHARED_POSTS = 50;
var SHARE_PREFIX = '#list=';

var MARKET_SUGGESTIONS = [
  'Wakulima (Nairobi)',
  'Marikiti (Nairobi)',
  'Kawangware (Nairobi)',
  'Nakuru',
  'Eldoret',
  'Kisumu',
  'Mombasa',
  'Kitale',
  'Meru',
  'Embu',
  'Machakos',
  'Wote (Makueni)',
  'Kitui',
  'Nyeri',
  'Thika',
  'Kakamega',
  'Kericho',
  'Naivasha'
];

var MONTHS = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  sw: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ago', 'Sep', 'Okt', 'Nov', 'Des']
};

var SOURCES = [
  {
    n: 1,
    title: 'Harvesting and Post-harvest Management in Maize (Maize TIMPs)',
    pub: 'Kenya Agricultural and Livestock Research Organisation (KALRO).',
    url: 'https://kalrotimps.com/timps/11',
    use: {
      en: 'Moisture target of 13%; dry on a tarpaulin; spread cobs in one layer; turn cobs every hour; protect from rain and dew.',
      sw: 'Kiwango cha unyevu cha 13%; kausha kwenye turubai; tandaza mahindi kwenye tabaka moja; pindua kila saa; zuia mvua na umande.'
    }
  },
  {
    n: 2,
    title: 'Management of Aflatoxins in Maize and Groundnuts in Kenya: A Farmers’ Training Manual',
    pub: 'International Institute of Tropical Agriculture (IITA) and Aflasafe, 2018.',
    url: 'https://aflasafe.com/wp-content/uploads/pdf/Aflasafe_farmer_training_manual_Kenya.pdf',
    use: {
      en: 'Harvest at maturity; dry to under 13%; never dry on bare ground or tarmac; bite test to check dryness.',
      sw: 'Vuna yakiwa yamekomaa; kausha hadi chini ya 13%; usikaushe juu ya udongo au lami; jaribio la kuuma punje kupima ukavu.'
    }
  },
  {
    n: 3,
    title: 'Affordable grain drying and storage technologies cut down aflatoxins',
    pub: 'International Maize and Wheat Improvement Center (CIMMYT), 2018.',
    url: 'https://www.cimmyt.org/news/affordable-grain-drying-and-storage-technologies-cut-down-aflatoxins',
    use: {
      en: 'In a Kenya trial, properly sealed hermetic bags protected maize for up to one year.',
      sw: 'Katika jaribio la Kenya, mifuko ya hermetic iliyofungwa vizuri ililinda mahindi hadi mwaka mmoja.'
    }
  },
  {
    n: 4,
    title: 'Farm structures. Chapter 9: Grain drying',
    pub: 'Food and Agriculture Organization of the United Nations (FAO).',
    url: 'https://www.fao.org/4/s1250e/S1250E0v.htm',
    use: {
      en: 'If maize takes more than 10 to 15 days to get below 18% moisture, mould may grow.',
      sw: 'Ikiwa mahindi yatachukua zaidi ya siku 10 hadi 15 kupunguza unyevu hadi chini ya 18%, ukungu unaweza kuota.'
    }
  },
  {
    n: 5,
    title: 'Postharvest handling of fresh fruits and vegetables',
    pub: 'Food and Agriculture Organization of the United Nations (FAO), 2014.',
    url: 'https://openknowledge.fao.org/server/api/core/bitstreams/5f5bc1cd-d5cc-4fc8-8dbd-4e759e5a0649/content',
    use: {
      en: 'Tomato shelf life at cool temperatures; field crate load of 20 to 25 kg for local or city markets.',
      sw: 'Muda nyanya hudumu katika baridi; kiasi cha kilo 20 hadi 25 kwenye kreti kwa soko la karibu au la mji.'
    }
  },
  {
    n: 6,
    title: 'Post-harvest management of tomato for quality and safety assurance',
    pub: 'Food and Agriculture Organization of the United Nations (FAO), 2018.',
    url: 'https://openknowledge.fao.org/server/api/core/bitstreams/bf0662e4-1469-4336-b93a-1d9aaf84c1bf/content',
    use: {
      en: 'Harvest stage and time of day; shade at once; sort on a table; use rigid plastic crates; do not sit on crates.',
      sw: 'Hatua na muda wa kuchuma; kivuli mara moja; chambua kwenye meza; tumia kreti imara za plastiki; usikae juu ya kreti.'
    }
  },
  {
    n: 7,
    title: 'Climate Smart Agricultural Technologies, Innovations and Management Practices for Tomato. Module 11',
    pub: 'Kenya Agricultural and Livestock Research Organisation (KALRO) and NAVCDP, 2020.',
    url: 'https://keep.kalro.org/appfiles/media/vc_files/tomato-training-manual-8-12-20.pdf',
    use: {
      en: 'Harvest early in the morning; keep cool, shaded and ventilated; charcoal coolers and zero-energy coolers.',
      sw: 'Vuna asubuhi mapema; hifadhi mahali pa baridi, kivulini na penye hewa; vifaa vya baridi vya makaa na vya hewa na maji.'
    }
  },
  {
    n: 8,
    title: 'Tomato Production Training Materials',
    pub: 'Ministry of Agriculture, Livestock and Fisheries (Kenya) and SHEP PLUS (JICA), 2019.',
    url: 'https://www.jica.go.jp/Resource/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_15.pdf',
    use: {
      en: 'Harvest early in the morning; keep fruit cool, shaded and ventilated.',
      sw: 'Vuna asubuhi mapema; hifadhi matunda mahali pa baridi, kivulini na penye hewa.'
    }
  },
  {
    n: 9,
    title: 'Baseline Survey on Postharvest Handling Practices by Maize (Zea mays L.) Grain Growers and Traders in Lower Eastern Kenya',
    pub: 'Muasya, R. et al. Research Square preprint, 2026. Not peer reviewed.',
    url: 'https://doi.org/10.21203/rs.3.rs-8730225/v1',
    use: {
      en: 'Preprint survey: 80.8% of farmers in lower eastern Kenya dried maize in the sun for over 6 days.',
      sw: 'Utafiti wa awali (haujapitiwa na wataalamu): 80.8% ya wakulima wa mashariki ya chini ya Kenya walikausha mahindi jua kwa zaidi ya siku 6.'
    }
  }
];

var GUIDE = {
  en: {
    maize: {
      eyebrow: 'Maize',
      title: 'Maize: dry it well, then store it',
      lead: 'Wet maize can grow a poison called aflatoxin. Dry maize well before you store it.',
      quickLabel: 'How long to dry maize?',
      quickAnswer: 'Most farmers in the study dried maize in the sun for more than 6 days. [9]',
      quick: 'Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound. [2]',
      steps: [
        {
          title: 'Harvest when it is mature',
          text: 'Harvest when the maize is mature. Do not leave it lying in the field. [2]'
        },
        {
          title: 'Dry on a clean sheet',
          text: 'Put maize on a clean tarpaulin, mat or cement floor. Never dry it on bare ground or tarmac. They have dirt and mould. [1][2]'
        },
        {
          title: 'Spread it thin and turn it',
          text: 'Spread cobs in one thin layer. Turn cobs about every hour in the sun. For shelled grain, turn it several times a day. [1]'
        },
        {
          title: 'Keep rain and animals away',
          text: 'Cover maize if it rains. Cover it or bring it in at night so dew does not wet it. Keep chickens, goats and birds away. [1]'
        },
        {
          title: 'Test if it is dry',
          text: 'Use a moisture meter if you have one. With clean hands, bite a grain. Dry maize is hard and breaks with a sharp sound. Wet maize is soft and sticks to your teeth. [2]'
        },
        {
          title: 'Do not let it stay wet',
          text: 'If it takes more than 10 to 15 days to get below 18% moisture, mould may grow. [4] Dry it more or ask for help.'
        },
        {
          title: 'Store it dry and sealed',
          text: 'Put fully dry maize in clean hermetic bags (airtight bags) or metal silos. Seal them well. In a Kenya trial, sealed hermetic bags protected maize for up to one year. [3] Keep the store clean, dry and open to air.'
        }
      ],
      tip: 'Mould can make a poison called aflatoxin. [2] Dry maize well before you seal it in a bag.'
    },
    tomato: {
      eyebrow: 'Tomatoes',
      title: 'Tomatoes: keep them cool and shaded',
      lead: 'Tomatoes spoil fast. Handle them gently. Keep them cool and out of the sun.',
      quickLabel: 'How long can tomatoes keep?',
      quickAnswer: 'Ripe tomatoes keep for 4 to 7 days in cool storage. [5]',
      quick: 'FAO says this is at 13 to 15°C. Fully grown green tomatoes can keep for up to 2 weeks at 18 to 20°C. [5] Most farms do not have a cool store. Sell or share ripe tomatoes fast.',
      steps: [
        {
          title: 'Pick early in the morning',
          text: 'Pick tomatoes early in the morning or in the cool part of the day. Put them in the shade at once. [6][7][8]'
        },
        {
          title: 'Pick at the right stage',
          text: 'For a far market, pick fully grown green tomatoes or ones just turning red. For a near market, pick pink or firm red ones. Do not pick fruit that is not mature. [6]'
        },
        {
          title: 'Sort on a clean table',
          text: 'Sort tomatoes on a clean table, not on the ground. Remove fruit that is cut, bruised, cracked or rotten. Keep damaged fruit away from good fruit. [6]'
        },
        {
          title: 'Pack in strong crates',
          text: 'Use clean, strong plastic crates. Do not use sacks or mesh bags. For a local or city market, put no more than 20 to 25 kg in a field crate. [5][6]'
        },
        {
          title: 'Keep them cool',
          text: 'Keep crates in a cool, shaded place with moving air. A charcoal cooler or a zero-energy cooler (it uses air and water, not electricity) can help. [7]'
        },
        {
          title: 'Check every day',
          text: 'Check the crates every day. Sell or share ripe tomatoes first. Remove rotten fruit at once so it does not spoil the rest. [6]'
        }
      ],
      tip: 'Handle crates gently. Do not sit on them or drop them. [6]'
    }
  },
  sw: {
    maize: {
      eyebrow: 'Mahindi',
      title: 'Mahindi: kausha vizuri, kisha hifadhi',
      lead: 'Mahindi yenye unyevu yanaweza kuota sumu inayoitwa aflatoxin. Kausha mahindi vizuri kabla ya kuhifadhi.',
      quickLabel: 'Siku ngapi kukausha?',
      quickAnswer: 'Wakulima wengi katika utafiti walikausha mahindi jua kwa zaidi ya siku 6. [9]',
      quick: 'Muda wa kukausha jua hubadilika kulingana na hali ya hewa na unyevu wa mahindi. Hakuna idadi maalum ya siku. Mahindi yako tayari yakiwa na unyevu wa 13% au chini. [1] Huna kipimo cha unyevu? Ng’ata punje: mahindi makavu ni magumu na hupasuka kwa sauti kali. [2]',
      steps: [
        {
          title: 'Vuna yakiwa yamekomaa',
          text: 'Vuna mahindi yakiwa yamekomaa. Usiyaache yamelala shambani. [2]'
        },
        {
          title: 'Kausha kwenye turubai safi',
          text: 'Weka mahindi kwenye turubai safi, mkeka au sakafu ya saruji. Usiyakaushe kamwe juu ya udongo au lami. Kuna uchafu na ukungu. [1][2]'
        },
        {
          title: 'Yatandaze nyembamba na uyapindue',
          text: 'Tandaza mahindi kwenye tabaka moja nyembamba. Pindua mahindi takriban kila saa moja jua. Kwa mahindi yaliyokobolewa, yapindue mara kadhaa kwa siku. [1]'
        },
        {
          title: 'Zuia mvua na wanyama',
          text: 'Funika mahindi mvua ikinyesha. Yafunike au yingize ndani usiku ili umande usiyanyooshe. Wazuie kuku, mbuzi na ndege. [1]'
        },
        {
          title: 'Pima kama yamekauka',
          text: 'Tumia kipimo cha unyevu ukiwa nacho. Kwa mikono safi, ng’ata punje moja. Mahindi makavu ni magumu na hupasuka kwa sauti kali. Mahindi yenye unyevu ni laini na hushikilia meno. [2]'
        },
        {
          title: 'Usiyaache na unyevu muda mrefu',
          text: 'Ikichukua zaidi ya siku 10 hadi 15 kupunguza unyevu hadi chini ya 18%, ukungu unaweza kuota. [4] Yakaushe zaidi au omba msaada.'
        },
        {
          title: 'Hifadhi mahindi makavu na yaliyofungwa',
          text: 'Weka mahindi makavu kabisa kwenye mifuko safi ya hermetic (isiyopitisha hewa) au silo za chuma. Zifunge vizuri. Katika jaribio la Kenya, mifuko ya hermetic iliyofungwa vizuri ililinda mahindi hadi mwaka mmoja. [3] Hifadhi iwe safi, kavu na yenye hewa.'
        }
      ],
      tip: 'Ukungu unaweza kutoa sumu inayoitwa aflatoxin. [2] Kausha mahindi vizuri kabla ya kuyafunga kwenye mfuko.'
    },
    tomato: {
      eyebrow: 'Nyanya',
      title: 'Nyanya: zihifadhi mahali pa baridi na kivuli',
      lead: 'Nyanya huharibika haraka. Zishughulikie kwa upole. Zihifadhi mahali pa baridi na mbali na jua.',
      quickLabel: 'Nyanya hudumu siku ngapi?',
      quickAnswer: 'Nyanya zilizoiva hudumu siku 4 hadi 7 mahali pa baridi. [5]',
      quick: 'FAO inasema hii ni kwa 13 hadi 15°C. Nyanya za kijani zilizokomaa hudumu hadi wiki 2 kwa 18 hadi 20°C. [5] Mashamba mengi hayana sehemu ya baridi. Uza au shiriki nyanya zilizoiva haraka.',
      steps: [
        {
          title: 'Chuma asubuhi mapema',
          text: 'Chuma nyanya asubuhi mapema au wakati wa baridi ya siku. Zihifadhi kivulini mara moja. [6][7][8]'
        },
        {
          title: 'Chuma zikiwa katika hatua sahihi',
          text: 'Kwa soko la mbali, chuma nyanya za kijani zilizokomaa au zinazoanza kuwa nyekundu. Kwa soko la karibu, chuma za rangi ya pinki au nyekundu ngumu. Usichume matunda ambayo hayajakomaa. [6]'
        },
        {
          title: 'Chambua kwenye meza safi',
          text: 'Chambua nyanya kwenye meza safi, si juu ya udongo. Ondoa zilizokatika, zilizopondwa, zilizopasuka au zilizooza. Weka zilizoharibika mbali na nyanya nzuri. [6]'
        },
        {
          title: 'Pakia kwenye kreti imara',
          text: 'Tumia kreti za plastiki safi na imara. Usitumie magunia au neti. Kwa soko la karibu au la mji, usiweke zaidi ya kilo 20 hadi 25 kwenye kreti. [5][6]'
        },
        {
          title: 'Zihifadhi mahali pa baridi',
          text: 'Weka kreti mahali pa baridi, kivulini na penye hewa inayosogea. Chombo cha baridi cha makaa au cha upepo na maji (bila umeme) kinaweza kusaidia. [7]'
        },
        {
          title: 'Kagua kila siku',
          text: 'Kagua kreti kila siku. Uza au shiriki nyanya zilizoiva kwanza. Ondoa haraka zilizooza ili zisiharibu nyingine. [6]'
        }
      ],
      tip: 'Shughulikia kreti kwa upole. Usikae juu yake na usiiangushe. [6]'
    }
  }
};

var STRINGS = {
  en: {
    meta: {
      title: 'Mavuno — dry, store and share food',
      desc: 'Free offline guide for drying and storing maize and tomatoes, a local price board, and a surplus food board. For maize and tomato farmers in Kenya.'
    },
    skip: 'Skip to content',
    brandTagline: 'Maize & tomatoes · Kenya',
    offlineReady: 'Offline ready',
    offline: 'Offline',
    offlineBanner: 'You are offline. Mavuno still works.',
    langGroup: 'Choose language',
    navGroup: 'Sections',
    nav: { guide: 'Guide', prices: 'Prices', surplus: 'Surplus', sources: 'Sources' },
    install: {
      title: 'Install Mavuno on your phone',
      hint: 'In your browser menu, tap Add to Home screen.',
      button: 'Install app',
      help: 'Save this app',
      installedTitle: 'Mavuno is ready on your phone',
      installedHint: 'Open Mavuno from your home screen. It works without internet.'
    },
    guide: {
      title: 'Dry and store food',
      lead: 'Simple steps for maize and tomatoes. Every number comes from a listed source.',
      note: 'Simple steps for maize and tomatoes. Every number comes from a listed source. Mavuno is free. No login. No tracking. Prices and posts stay on this phone.',
      readAloud: 'Read aloud',
      stopReading: 'Stop reading',
      noVoice: 'No reading voice found on this phone.',
      noSwVoice: 'No Kiswahili voice found on this phone. Switch to English to listen.',
      tipLabel: 'Remember'
    },
    sources: {
      title: 'Sources',
      lead: 'Every number in Mavuno comes from these sources. Links open the original documents, mostly in English.',
      note: 'Titles stay in their original language. Figures marked “about” are rounded or approximate.',
      open: 'Open source',
      cite: 'See source {n}'
    },
    crops: { maize: 'Maize', tomato: 'Tomatoes' },
    units: { kg: '1 kg', bag90: '90 kg bag', crate: '1 crate', bucket: '1 bucket' },
    unitPrice: { kg: 'per 1 kg', bag90: 'per 90 kg bag', crate: 'per crate', bucket: 'per bucket' },
    prices: {
      title: 'Market price board',
      lead: 'Record today’s price. See how prices change over days.',
      disclaimer: 'Prices here are entered by people on this phone. They are not official or live market prices.',
      formTitle: 'Add today’s price',
      cropLabel: 'Choose food',
      unitLabel: 'Price for what amount?',
      marketLabel: 'Market name',
      marketPh: 'For example: Nakuru',
      priceLabel: 'Price in KSh',
      pricePh: 'For example: 4500',
      unitHelp: 'A crate or bucket can be a different size. If you know the size, write it below. Use the same size each time you compare prices.',
      sizeLabel: 'Crate or bucket size (optional)',
      sizePh: 'For example: one crate about 20 kg',
      sizeHelp: 'Use your own words. No need to weigh it.',
      sizeShown: 'Size: {size}',
      dateToggle: 'Change date (optional)',
      dateLabel: 'Date',
      save: 'Save price',
      saved: 'Price saved on this phone.',
      updatedToday: 'Today’s price for this market was updated.',
      listTitle: 'Prices on this phone',
      emptyTitle: 'No prices yet.',
      emptyBody: 'Add the first price above. It stays on this phone.',
      first: 'Only price so far for this market. Add a price on another day to see the change.',
      up: 'Up {amount} since {date}',
      down: 'Down {amount} since {date}',
      same: 'No change since {date}',
      earlier: 'Earlier: {price} on {date}',
      updated: 'Last updated: {date}',
      history: 'Past prices ({n})',
      hideHistory: 'Hide past prices',
      delete: 'Delete',
      confirmDelete: 'Delete this price?',
      deleted: 'Price deleted.',
      errMarket: 'Enter the market name.',
      errPrice: 'Enter the price in KSh.',
      errPriceNumber: 'Enter a price using numbers only, like 4500.',
      errPriceHigh: 'Enter a price below 1,000,000 KSh.',
      errDate: 'Enter a valid date. It cannot be in the future.',
      savedFail: 'Could not save on this phone. Check your browser storage settings.'
    },
    surplus: {
      title: 'Surplus food board',
      lead: 'Post spare food so a school, charity or neighbour can call you.',
      note: 'No account needed. Posts stay on this phone. Share the list so others can see it.',
      formTitle: 'Post spare food',
      foodLabel: 'What food?',
      foodPh: 'For example: tomatoes',
      qtyLabel: 'How much?',
      qtyPh: 'For example: 3 crates',
      placeLabel: 'Where?',
      placePh: 'For example: Kawangware',
      phoneLabel: 'Phone number',
      phonePh: 'For example: 0712 345 678',
      phoneHelp: 'People will see this number and call or send SMS.',
      contactLabel: 'Contact name (optional)',
      contactPh: 'For example: Mary',
      pickupLabel: 'Pickup time (optional)',
      pickupPh: 'For example: today before 6 pm',
      post: 'Post food',
      postedStatus: 'Food posted on this phone.',
      listTitle: 'Food to share',
      emptyTitle: 'No food posted yet.',
      emptyBody: 'When you post food, it shows here until you mark it collected or remove it.',
      emptyAvailableTitle: 'No food available now.',
      emptyAvailableBody: 'Collected food is hidden. Tap “Show collected” to see it.',
      call: 'Call',
      sms: 'SMS',
      callAria: 'Call {phone}',
      smsAria: 'Send SMS to {phone}',
      remove: 'Remove',
      confirmRemove: 'Remove this post?',
      removed: 'Post removed.',
      postedOn: 'Posted {date}',
      contactLine: 'Ask for: {name}',
      pickupLine: 'Pickup: {time}',
      stillAvailable: 'Still available',
      collectedBadge: 'Collected',
      markCollected: 'Mark as collected',
      markAvailable: 'Mark as still available',
      markedCollected: 'Marked as collected. It is hidden now.',
      markedAvailable: 'Marked as still available.',
      showCollected: 'Show collected ({n})',
      hideCollected: 'Hide collected ({n})',
      sharedTag: 'Shared with you',
      sharedBanner: 'Shared with you. Posts with a blue label came from someone else.',
      showForm: 'Post your own spare food',
      shareList: 'Share whole list',
      smsList: 'Send whole list by SMS',
      shareHelp: 'These buttons share available food only, not collected food or one post. Anyone with the link can see the phone numbers.',
      shareCopied: 'List link copied. Send it to someone you trust.',
      listTextCopied: 'Food list copied. Send it to someone you trust.',
      shareFailed: 'Could not share. Try again.',
      nothingToShare: 'Post food first.',
      nothingAvailable: 'No available food to share.',
      imported: 'Food posts added from a shared list: {n}',
      importInvalid: 'This shared list link is not valid.',
      shareTitle: 'Mavuno — food to share',
      shareText: 'Food to share on Mavuno:',
      smsIntro: 'Food to share (Mavuno):',
      smsPostPrefix: 'Hello, I saw your post on Mavuno:',
      errFood: 'Enter the food.',
      errQty: 'Enter the amount.',
      errPlace: 'Enter the place.',
      errPhone: 'Enter a phone number with 7 to 15 digits.',
      savedFail: 'Could not save on this phone. Check your browser storage settings.'
    },
    save: {
      title: 'Save this app',
      lead: 'Two ways to keep Mavuno on your phone. Both work without internet after the first load.',
      installTitle: '1. Put Mavuno on your home screen',
      step1: 'Open Mavuno in Chrome on your phone.',
      step2: 'Tap the three dots at the top right.',
      step3: 'Tap “Add to Home screen” or “Install app”.',
      step4: 'Tap “Install” or “Add”. The Mavuno icon will show on your home screen.',
      step5: 'Open it from the home screen. It works without internet.',
      iphone: 'On an iPhone: tap Share, then “Add to Home Screen”.',
      fileTitle: '2. Keep Mavuno as a file on your phone',
      fileStep1: 'Tap the first download button below for the one-file version. It is one file with the whole app inside.',
      fileStep2: 'Save it in Files or Downloads. Do not delete it.',
      fileStep3: 'Open the file. If your phone asks, choose Chrome or another browser.',
      fileStep4: 'Mavuno opens with no internet. To share it, send the file to someone else by Bluetooth or WhatsApp.',
      downloadHtml: 'Download Mavuno offline (one file)',
      downloadApk: 'Download the Android app (APK)',
      apkHelp: 'The APK is for Android phones. If your phone asks, allow “Install unknown apps” for your browser. The one-file version above works on more phones.',
      fileNote: 'You are using the one-file copy of Mavuno. Keep this file in Files. Send this same file to share it with someone else.',
      back: 'Back to the guide',
      open: 'How to save this app'
    },
    common: { storageError: 'Could not save on this phone. Check that private browsing is off and storage is not full.' }
  },
  sw: {
    meta: {
      title: 'Mavuno — kausha, hifadhi na shiriki chakula',
      desc: 'Mwongozo wa bure bila mtandao wa kukausha na kuhifadhi mahindi na nyanya, ubao wa bei za soko, na ubao wa chakula cha ziada. Kwa wakulima wa mahindi na nyanya Kenya.'
    },
    skip: 'Nenda kwenye maudhui',
    brandTagline: 'Mahindi na nyanya · Kenya',
    offlineReady: 'Tayari bila mtandao',
    offline: 'Hakuna mtandao',
    offlineBanner: 'Huna mtandao. Mavuno inaendelea kufanya kazi.',
    langGroup: 'Chagua lugha',
    navGroup: 'Sehemu',
    nav: { guide: 'Mwongozo', prices: 'Bei', surplus: 'Ziada', sources: 'Vyanzo' },
    install: {
      title: 'Sakinisha Mavuno kwenye simu yako',
      hint: 'Kwenye menyu ya kivinjari, gusa Ongeza kwenye skrini ya kwanza.',
      button: 'Sakinisha programu',
      help: 'Hifadhi programu hii',
      installedTitle: 'Mavuno iko tayari kwenye simu yako',
      installedHint: 'Ifungue Mavuno kutoka skrini ya kwanza. Inafanya kazi bila mtandao.'
    },
    guide: {
      title: 'Kausha na kuhifadhi chakula',
      lead: 'Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha.',
      note: 'Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha. Mavuno ni bure. Hakuna kuingia. Hakuna ufuatiliaji. Bei na machapisho yanabaki kwenye simu hii.',
      readAloud: 'Soma kwa sauti',
      stopReading: 'Simamisha kusoma',
      noVoice: 'Sauti ya kusoma haikupatikana kwenye simu hii.',
      noSwVoice: 'Sauti ya Kiswahili haikupatikana kwenye simu hii. Badilisha kuwa English ili usikilize.',
      tipLabel: 'Kumbuka'
    },
    sources: {
      title: 'Vyanzo',
      lead: 'Kila namba ndani ya Mavuno inatoka kwenye vyanzo hivi. Viungo vinafungua nyaraka asili, nyingi kwa Kiingereza.',
      note: 'Majina ya nyaraka yako kama yalivyoandikwa awali. Namba zilizoandikwa “takriban” zimekadiriwa.',
      open: 'Fungua chanzo',
      cite: 'Tazama chanzo {n}'
    },
    crops: { maize: 'Mahindi', tomato: 'Nyanya' },
    units: { kg: 'Kilo 1', bag90: 'Gunia la kilo 90', crate: 'Kreti 1', bucket: 'Ndoo 1' },
    unitPrice: { kg: 'kwa kilo 1', bag90: 'kwa gunia la kilo 90', crate: 'kwa kreti', bucket: 'kwa ndoo' },
    prices: {
      title: 'Ubao wa bei za soko',
      lead: 'Andika bei ya leo. Ona jinsi bei zinavyobadilika kwa siku.',
      disclaimer: 'Bei hapa zimeandikwa na watu kwenye simu hii. Si bei rasmi wala hazijasasishwa moja kwa moja kutoka sokoni.',
      formTitle: 'Ongeza bei ya leo',
      cropLabel: 'Chagua chakula',
      unitLabel: 'Bei ya kiasi gani?',
      marketLabel: 'Jina la soko',
      marketPh: 'Kwa mfano: Nakuru',
      priceLabel: 'Bei (KSh)',
      pricePh: 'Kwa mfano: 4500',
      unitHelp: 'Kreti au ndoo inaweza kuwa na ukubwa tofauti. Ukiujua ukubwa, uandike hapa chini. Tumia ukubwa huo huo kila unapolinganisha bei.',
      sizeLabel: 'Ukubwa wa kreti au ndoo (si lazima)',
      sizePh: 'Kwa mfano: kreti moja takriban kilo 20',
      sizeHelp: 'Tumia maneno yako mwenyewe. Hakuna haja ya kupima.',
      sizeShown: 'Ukubwa: {size}',
      dateToggle: 'Badilisha tarehe (si lazima)',
      dateLabel: 'Tarehe',
      save: 'Hifadhi bei',
      saved: 'Bei imehifadhiwa kwenye simu hii.',
      updatedToday: 'Bei ya leo kwa soko hili imesasishwa.',
      listTitle: 'Bei zilizohifadhiwa kwenye simu hii',
      emptyTitle: 'Hakuna bei bado.',
      emptyBody: 'Ongeza bei ya kwanza hapo juu. Inabaki kwenye simu hii.',
      first: 'Bei pekee kwa soko hili hadi sasa. Ongeza bei ya siku nyingine kuona mabadiliko.',
      up: 'Imepanda {amount} tangu {date}',
      down: 'Imeshuka {amount} tangu {date}',
      same: 'Hakuna mabadiliko tangu {date}',
      earlier: 'Awali: {price} tarehe {date}',
      updated: 'Ilisasishwa: {date}',
      history: 'Bei za awali ({n})',
      hideHistory: 'Ficha bei za awali',
      delete: 'Futa',
      confirmDelete: 'Futa bei hii?',
      deleted: 'Bei imefutwa.',
      errMarket: 'Weka jina la soko.',
      errPrice: 'Weka bei kwa KSh.',
      errPriceNumber: 'Weka bei kwa namba tu, kwa mfano 4500.',
      errPriceHigh: 'Weka bei iliyo chini ya KSh 1,000,000.',
      errDate: 'Weka tarehe sahihi. Haiwezi kuwa baadaye.',
      savedFail: 'Imeshindikana kuhifadhi kwenye simu hii. Angalia mipangilio ya kuhifadhi ya kivinjari.'
    },
    surplus: {
      title: 'Ubao wa chakula cha ziada',
      lead: 'Tangaza chakula cha ziada ili shule, shirika au jirani akuite.',
      note: 'Hakuna akaunti. Machapisho yanabaki kwenye simu hii. Shiriki orodha ili wengine waione.',
      formTitle: 'Tangaza chakula cha ziada',
      foodLabel: 'Chakula gani?',
      foodPh: 'Kwa mfano: nyanya',
      qtyLabel: 'Kiasi gani?',
      qtyPh: 'Kwa mfano: kreti 3',
      placeLabel: 'Wapi?',
      placePh: 'Kwa mfano: Kawangware',
      phoneLabel: 'Namba ya simu',
      phonePh: 'Kwa mfano: 0712 345 678',
      phoneHelp: 'Watu wataona namba hii na kupiga simu au kutuma SMS.',
      contactLabel: 'Jina la mtu (si lazima)',
      contactPh: 'Kwa mfano: Mary',
      pickupLabel: 'Muda wa kuchukua (si lazima)',
      pickupPh: 'Kwa mfano: leo kabla ya saa 12 jioni',
      post: 'Tangaza chakula',
      postedStatus: 'Chakula kimetangazwa kwenye simu hii.',
      listTitle: 'Chakula cha kushiriki',
      emptyTitle: 'Hakuna chakula kilichotangazwa bado.',
      emptyBody: 'Ukitangaza chakula, kitaonekana hapa hadi ukiweka kama imechukuliwa au ukiondoe.',
      emptyAvailableTitle: 'Hakuna chakula kinachopatikana sasa.',
      emptyAvailableBody: 'Chakula kilichochukuliwa kimefichwa. Gusa “Onyesha zilizochukuliwa” ili kukiona.',
      call: 'Piga simu',
      sms: 'SMS',
      callAria: 'Piga simu kwa {phone}',
      smsAria: 'Tuma SMS kwa {phone}',
      remove: 'Ondoa',
      confirmRemove: 'Ondoa chapisho hili?',
      removed: 'Chapisho limeondolewa.',
      postedOn: 'Imetangazwa {date}',
      contactLine: 'Muulize: {name}',
      pickupLine: 'Kuchukua: {time}',
      stillAvailable: 'Bado inapatikana',
      collectedBadge: 'Imechukuliwa',
      markCollected: 'Weka kama imechukuliwa',
      markAvailable: 'Weka kama bado inapatikana',
      markedCollected: 'Imewekwa kama imechukuliwa. Imefichwa sasa.',
      markedAvailable: 'Imewekwa kama bado inapatikana.',
      showCollected: 'Onyesha zilizochukuliwa ({n})',
      hideCollected: 'Ficha zilizochukuliwa ({n})',
      sharedTag: 'Imelekezwa kwako',
      sharedBanner: 'Imelekezwa kwako. Yenye lebo ya bluu ni ya mtu mwingine.',
      showForm: 'Tangaza chakula chako cha ziada',
      shareList: 'Shiriki orodha yote',
      smsList: 'Tuma orodha yote kwa SMS',
      shareHelp: 'Vifungo hivi vinashiriki chakula kinachopatikana tu, si kilichochukuliwa au chapisho moja. Yeyote mwenye kiungo anaweza kuona namba za simu.',
      shareCopied: 'Kiungo cha orodha kimenakiliwa. Kitumie mtu unayemwamini.',
      listTextCopied: 'Orodha ya chakula imenakiliwa. Itumie kwa mtu unayemwamini.',
      shareFailed: 'Imeshindikana kushiriki. Jaribu tena.',
      nothingToShare: 'Tangaza chakula kwanza.',
      nothingAvailable: 'Hakuna chakula kinachopatikana kushiriki.',
      imported: 'Machapisho ya chakula yaliyoongezwa kutoka orodha iliyoshirikiwa: {n}',
      importInvalid: 'Kiungo hiki cha orodha si sahihi.',
      shareTitle: 'Mavuno — chakula cha kushiriki',
      shareText: 'Chakula cha kushiriki kwenye Mavuno:',
      smsIntro: 'Chakula cha kushiriki (Mavuno):',
      smsPostPrefix: 'Habari, nimeona chapisho lako kwenye Mavuno:',
      errFood: 'Weka jina la chakula.',
      errQty: 'Weka kiasi.',
      errPlace: 'Weka mahali.',
      errPhone: 'Weka namba ya simu yenye tarakimu 7 hadi 15.',
      savedFail: 'Imeshindikana kuhifadhi kwenye simu hii. Angalia mipangilio ya kuhifadhi ya kivinjari.'
    },
    save: {
      title: 'Hifadhi programu hii',
      lead: 'Njia mbili za kuweka Mavuno kwenye simu yako. Zote zinafanya kazi bila mtandao baada ya kufunguliwa mara ya kwanza.',
      installTitle: '1. Weka Mavuno kwenye skrini ya kwanza',
      step1: 'Fungua Mavuno kwenye Chrome kwenye simu yako.',
      step2: 'Gusa nukta tatu juu kulia.',
      step3: 'Gusa “Ongeza kwenye skrini ya kwanza” au “Sakinisha programu”.',
      step4: 'Gusa “Sakinisha” au “Ongeza”. Alama ya Mavuno itaonekana kwenye skrini ya kwanza.',
      step5: 'Ifungue kutoka skrini ya kwanza. Inafanya kazi bila mtandao.',
      iphone: 'Kwenye iPhone: gusa Shiriki, kisha “Ongeza kwenye skrini ya kwanza”.',
      fileTitle: '2. Hifadhi Mavuno kama faili kwenye simu yako',
      fileStep1: 'Gusa kitufe cha kwanza cha kupakua hapa chini kwa faili moja. Ni faili moja yenye programu yote ndani yake.',
      fileStep2: 'Ihifadhi kwenye Faili au Vipakuliwa (Downloads). Usiifute.',
      fileStep3: 'Fungua faili. Simu ikiuliza, chagua Chrome au kivinjari kingine.',
      fileStep4: 'Mavuno hufunguka bila mtandao. Ili kushiriki, tuma faili kwa mtu mwingine kwa Bluetooth au WhatsApp.',
      downloadHtml: 'Pakua Mavuno bila mtandao (faili moja)',
      downloadApk: 'Pakua programu ya Android (APK)',
      apkHelp: 'APK ni kwa simu za Android. Simu ikiuliza, ruhusu “Sakinisha programu zisizojulikana” kwa kivinjari chako. Faili moja hufanya kazi kwenye simu nyingi zaidi.',
      fileNote: 'Unatumia nakala ya faili moja ya Mavuno. Ihifadhi kwenye Faili. Tuma faili hii hii kushiriki na mtu mwingine.',
      back: 'Rudi kwenye mwongozo',
      open: 'Jinsi ya kuhifadhi programu hii'
    },
    common: { storageError: 'Imeshindikana kuhifadhi kwenye simu hii. Angalia kuwa kuvinjari kwa faragha hakijawashwa na kumbukumbu haijajaa.' }
  }
};

var CROP_ICONS = {
  maize: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><path d="M20 5c5 4 7 9 7 15s-2 11-7 15c-5-4-7-9-7-15s2-11 7-15z" fill="#e0a52e"></path><path d="M20 9v20M15 13c2 2 2 5 0 7M25 13c-2 2-2 5 0 7M15 22c2 2 2 4 0 6M25 22c-2 2-2 4 0 6" fill="none" stroke="#7a4b00" stroke-width="1.8" stroke-linecap="round"></path><path d="M13 30c-3-2-5-6-5-10 3 1 5 4 6 7M27 30c3-2 5-6 5-10-3 1-5 4-6 7" fill="#2c7a4b"></path></svg>',
  tomato: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><circle cx="20" cy="23" r="12" fill="#d94a32"></circle><path d="M20 12c0-4 2-6 5-7M20 12c-2-4-5-5-8-5M20 12c3-1 6-1 9 1M20 12c-3-1-6 0-8 2" fill="none" stroke="#1f7a4a" stroke-width="2.4" stroke-linecap="round"></path><path d="M14 22c1-3 3-5 6-6" fill="none" stroke="#f59a8a" stroke-width="2" stroke-linecap="round"></path></svg>'
};

var SPEAKER_ICON = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M11 5 6 9H2v6h4l5 4z"></path><path d="M15.5 8.5a5 5 0 0 1 0 7"></path><path d="M18.5 5.5a9 9 0 0 1 0 13"></path></svg>';

var state = {
  lang: 'en',
  tab: 'guide',
  prices: [],
  posts: [],
  priceCrop: 'maize',
  priceUnit: 'bag90',
  priceUnitTouched: false,
  hideSurplusForm: false,
  showCollected: false,
  openHistory: new Set(),
  toastTimer: null
};

var els = {};

var speech = {
  supported: false,
  voices: [],
  currentId: null
};

/* ---------------------------- Small helpers ---------------------------- */

function $(id) {
  return document.getElementById(id);
}

function esc(value) {
  return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) {
    if (ch === '&') return '&amp;';
    if (ch === '<') return '&lt;';
    if (ch === '>') return '&gt;';
    if (ch === '"') return '&quot;';
    return '&#39;';
  });
}

function lookup(key) {
  var parts = key.split('.');
  var node = STRINGS[state.lang];
  for (var i = 0; i < parts.length; i++) {
    if (node == null) return undefined;
    node = node[parts[i]];
  }
  return node;
}

function t(key, vars) {
  var value = lookup(key);
  if (typeof value !== 'string') return key;
  if (vars) {
    value = value.replace(/\{(\w+)\}/g, function (match, name) {
      return vars[name] == null ? '' : String(vars[name]);
    });
  }
  return value;
}

function cleanText(value, maxLength) {
  if (value == null) return '';
  return String(value).replace(/\s+/g, ' ').trim().slice(0, maxLength);
}

function makeId(prefix) {
  if (window.crypto && typeof window.crypto.randomUUID === 'function') {
    return prefix + '-' + window.crypto.randomUUID();
  }
  return prefix + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8);
}

function loadJSON(key, fallback) {
  try {
    var raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch (e) {
    return fallback;
  }
}

function saveJSON(key, value) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (e) {
    return false;
  }
}

function todayISO() {
  var d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function parseISODate(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  var parts = iso.split('-');
  var d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  if (d.getFullYear() !== Number(parts[0]) || d.getMonth() !== Number(parts[1]) - 1 || d.getDate() !== Number(parts[2])) {
    return null;
  }
  return d;
}

function fmtDateObj(date) {
  if (!(date instanceof Date) || isNaN(date.getTime())) return '';
  return date.getDate() + ' ' + MONTHS[state.lang][date.getMonth()] + ' ' + date.getFullYear();
}

function fmtDate(iso) {
  var d = parseISODate(iso);
  return d ? fmtDateObj(d) : iso;
}

function fmtNum(value) {
  try {
    return new Intl.NumberFormat('en-KE', { maximumFractionDigits: 2 }).format(value);
  } catch (e) {
    return String(value);
  }
}

function money(value) {
  return 'KSh ' + fmtNum(value);
}

function fmtPct(value) {
  if (value > 0 && value < 1) return '<1';
  var rounded = Math.round(value * 10) / 10;
  return Math.round(rounded) === rounded ? String(rounded) : rounded.toFixed(1);
}

function normMarket(value) {
  return String(value || '')
    .toLowerCase()
    .replace(/[(),.\/\\\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/* Treat “Wakulima, Nairobi”, “Wakulima (Nairobi)” and “Wakulima” as one market. */
function canonicalMarket(value) {
  var cleaned = cleanText(value, 60);
  var key = normMarket(cleaned);
  if (!key) return cleaned;
  for (var i = 0; i < MARKET_SUGGESTIONS.length; i++) {
    var suggestion = MARKET_SUGGESTIONS[i];
    var full = normMarket(suggestion);
    var shortName = normMarket(suggestion.split(/[,(]/)[0]);
    if (key === full || key === shortName) return suggestion;
  }
  return cleaned;
}

function isValidPhone(value) {
  if (!value || !/^\+?[0-9()\-\s]{7,24}$/.test(value)) return false;
  var digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

function phoneForLink(value) {
  return String(value || '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
}

function telHref(phone) {
  return 'tel:' + phoneForLink(phone);
}

function smsHref(phone, body) {
  var isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent || '');
  var sep = isIOS ? '&' : '?';
  return 'sms:' + (phone ? phoneForLink(phone) : '') + sep + 'body=' + encodeURIComponent(body);
}

function isStandalone() {
  return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
}

function citeText(text) {
  return esc(text).replace(/\[(\d+)\]/g, function (match, n) {
    return '<button type="button" class="cite" data-source="' + n + '" aria-label="' + esc(t('sources.cite', { n: n })) + '">[' + n + ']</button>';
  });
}

function stripCites(text) {
  return String(text).replace(/\s*\[\d+\]/g, '').replace(/\s+/g, ' ').trim();
}

/* ---------------------------- Storage and data ---------------------------- */

function loadPrices() {
  var raw = loadJSON(STORE_KEYS.prices, []);
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (p) {
    if (!p || typeof p !== 'object') return;
    if (CROPS.indexOf(p.crop) === -1 || UNITS.indexOf(p.unit) === -1) return;
    var market = cleanText(p.market, 60);
    var price = Number(p.price);
    var date = typeof p.date === 'string' && parseISODate(p.date) ? p.date : '';
    if (!market || !isFinite(price) || price <= 0 || !date) return;
    var id = (typeof p.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(p.id)) ? p.id : makeId('pr');
    out.push({
      id: id,
      crop: p.crop,
      unit: p.unit,
      market: market,
      price: Math.round(price * 100) / 100,
      size: cleanText(p.size, 40),
      date: date,
      enteredAt: Number(p.enteredAt) || 0
    });
  });
  return out.slice(-3000);
}

function postFromShared(o, isShared) {
  if (!o || typeof o !== 'object') return null;
  var food = cleanText(o.f, 60);
  var qty = cleanText(o.q, 40);
  var place = cleanText(o.p, 80);
  var phone = cleanText(o.n, 24);
  if (!food || !qty || !place || !isValidPhone(phone)) return null;
  var id = (typeof o.i === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(o.i)) ? o.i : makeId('s');
  var ts = (typeof o.t === 'number') ? o.t : Date.parse(o.t);
  if (!isFinite(ts) || ts <= 0) ts = Date.now();
  var contact = cleanText(o.a != null ? o.a : o.contact, 40);
  var pickup = cleanText(o.w != null ? o.w : o.pickup, 60);
  var collected = o.c === true || o.collected === true;
  return {
    id: id, food: food, qty: qty, place: place, phone: phone,
    contact: contact, pickup: pickup, postedAt: ts, shared: !!isShared, collected: collected
  };
}

function loadPosts() {
  var raw = loadJSON(STORE_KEYS.posts, []);
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (p) {
    if (!p || typeof p !== 'object') return;
    var post = postFromShared({ i: p.id, f: p.food, q: p.qty, p: p.place, n: p.phone, t: p.postedAt, a: p.contact, w: p.pickup, c: p.collected }, p.shared === true);
    if (post) out.push(post);
  });
  return out.slice(-500);
}

function groupsForPrices() {
  var map = new Map();
  state.prices.forEach(function (p) {
    var key = p.crop + '|' + normMarket(p.market) + '|' + p.unit;
    if (!map.has(key)) {
      map.set(key, { key: key, crop: p.crop, unit: p.unit, entries: [] });
    }
    map.get(key).entries.push(p);
  });
  var groups = Array.from(map.values());
  groups.forEach(function (g) {
    g.entries.sort(function (a, b) {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.enteredAt || 0) - (a.enteredAt || 0);
    });
  });
  groups.sort(function (a, b) {
    var cropDiff = CROPS.indexOf(a.crop) - CROPS.indexOf(b.crop);
    if (cropDiff !== 0) return cropDiff;
    return a.entries[0].market.localeCompare(b.entries[0].market);
  });
  return groups;
}

/* ---------------------------- Translations ---------------------------- */

function applyStaticTranslations() {
  document.querySelectorAll('[data-i18n]').forEach(function (el) {
    el.textContent = t(el.getAttribute('data-i18n'));
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(function (el) {
    el.setAttribute('placeholder', t(el.getAttribute('data-i18n-ph')));
  });
  document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
    el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
  });
}

function updateLangButtons() {
  var en = $('langEn');
  var sw = $('langSw');
  if (!en || !sw) return;
  en.classList.toggle('is-active', state.lang === 'en');
  sw.classList.toggle('is-active', state.lang === 'sw');
  en.setAttribute('aria-pressed', state.lang === 'en' ? 'true' : 'false');
  sw.setAttribute('aria-pressed', state.lang === 'sw' ? 'true' : 'false');
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t('meta.title');
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.desc'));
  applyStaticTranslations();
  updateLangButtons();
  renderGuide();
  updatePriceChoiceButtons();
  renderPriceList();
  renderSurplusList();
  renderSources();
  updateNetUI();
  applyInstalledCopy();
  if (state.tab === 'guide') refreshSpeakButtons();
}

function applyInstalledCopy() {
  if (!isStandalone()) return;
  var card = $('installCard');
  if (!card) return;
  var heading = card.querySelector('h2');
  var hint = $('installHint');
  var btn = $('installBtn');
  if (heading) heading.textContent = t('install.installedTitle');
  if (hint) hint.textContent = t('install.installedHint');
  if (btn) btn.hidden = true;
}

function setLanguage(lang) {
  if (lang !== 'en' && lang !== 'sw') return;
  if (lang === state.lang) return;
  stopSpeech();
  state.lang = lang;
  try { window.localStorage.setItem(STORE_KEYS.lang, lang); } catch (e) { /* Language still changes for this visit. */ }
  hidePermanentMessages();
  hideToast();
  applyLanguage();
}

function hidePermanentMessages() {
  ['priceStatus', 'priceFormError', 'priceMarketError', 'priceAmountError', 'priceDateError', 'surplusStatus', 'surplusFormError', 'surplusFoodError', 'surplusQtyError', 'surplusPlaceError', 'surplusPhoneError'].forEach(function (id) {
    var el = $(id);
    if (el) {
      el.hidden = true;
      el.textContent = '';
    }
  });
  ['priceMarket', 'priceAmount', 'priceDate', 'priceSize', 'surplusFood', 'surplusQty', 'surplusPlace', 'surplusContact', 'surplusPickup', 'surplusPhone'].forEach(function (id) {
    var el = $(id);
    if (el) el.removeAttribute('aria-invalid');
  });
}

/* ---------------------------- Guide view ---------------------------- */

function renderGuide() {
  if (!els.guideCards) return;
  var langData = GUIDE[state.lang];
  els.guideCards.innerHTML = ['maize', 'tomato'].map(function (key) {
    var g = langData[key];
    var steps = g.steps.map(function (step, index) {
      return '<li class="step">' +
        '<span class="step-num" aria-hidden="true">' + (index + 1) + '</span>' +
        '<div class="step-body">' +
          '<strong class="step-title">' + esc(step.title) + '</strong>' +
          '<p class="step-text">' + citeText(step.text) + '</p>' +
        '</div>' +
      '</li>';
    }).join('');
    return '<article class="card guide-card ' + (key === 'maize' ? 'is-maize' : 'is-tomato') + '" data-guide="' + key + '">' +
      '<div class="guide-head">' +
        '<div><p class="eyebrow">' + esc(g.eyebrow) + '</p><h2>' + esc(g.title) + '</h2></div>' +
        '<span class="crop-icon" aria-hidden="true">' + CROP_ICONS[key] + '</span>' +
      '</div>' +
      '<div class="quick">' +
        '<p class="quick-label">' + esc(g.quickLabel) + '</p>' +
        '<p class="quick-answer">' + citeText(g.quickAnswer) + '</p>' +
        '<p class="quick-text">' + citeText(g.quick) + '</p>' +
      '</div>' +
      '<p class="guide-lead">' + esc(g.lead) + '</p>' +
      '<div class="speak-row">' +
        '<button type="button" class="btn btn-secondary btn-speak" data-speak="' + key + '" aria-pressed="false">' + SPEAKER_ICON + '<span data-speak-label>' + esc(t('guide.readAloud')) + '</span></button>' +
        '<p class="speak-note" data-speak-note hidden></p>' +
      '</div>' +
      '<ol class="steps">' + steps + '</ol>' +
      '<p class="tip"><strong>' + esc(t('guide.tipLabel')) + '</strong>' + citeText(g.tip) + '</p>' +
    '</article>';
  }).join('');
  refreshSpeakButtons();
}

function guideReadText(crop) {
  var g = GUIDE[state.lang][crop];
  if (!g) return '';
  var parts = [g.title + '.', g.lead, g.quickLabel + ' ' + stripCites(g.quickAnswer) + ' ' + stripCites(g.quick)];
  g.steps.forEach(function (step, index) {
    parts.push(' ' + (index + 1) + '. ' + step.title + '. ' + stripCites(step.text));
  });
  parts.push(' ' + t('guide.tipLabel') + ': ' + stripCites(g.tip));
  return parts.join(' ');
}

function goToSource(n) {
  setTab('sources', { focus: false, scroll: false });
  var el = $('source-' + n);
  if (!el) return;
  el.scrollIntoView({ block: 'center' });
  el.classList.add('is-flash');
  try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); }
  window.setTimeout(function () {
    el.classList.remove('is-flash');
  }, 1800);
}

/* ---------------------------- Read aloud ---------------------------- */

function initSpeech() {
  speech.supported = ('speechSynthesis' in window) && (typeof window.SpeechSynthesisUtterance === 'function');
  if (!speech.supported) return;

  function loadVoices() {
    var list = [];
    try {
      list = window.speechSynthesis.getVoices() || [];
    } catch (e) {
      list = [];
    }
    if (list.length) speech.voices = Array.prototype.slice.call(list);
    refreshSpeakButtons();
  }

  loadVoices();
  if (typeof window.speechSynthesis.addEventListener === 'function') {
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
  } else {
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }
  [250, 800, 1800, 3500].forEach(function (ms) {
    window.setTimeout(loadVoices, ms);
  });
}

function pickVoice(lang) {
  if (!speech.supported) return null;
  var voices = speech.voices;
  if (!voices.length) {
    try { voices = window.speechSynthesis.getVoices() || []; } catch (e) { voices = []; }
    if (voices.length) speech.voices = Array.prototype.slice.call(voices);
  }
  if (!voices.length) return null;
  var prefix = lang === 'sw' ? 'sw' : 'en';

  function normalLang(v) {
    return String(v.lang || '').toLowerCase().replace(/_/g, '-');
  }

  var exact = null;
  for (var i = 0; i < voices.length; i++) {
    var code = normalLang(voices[i]);
    if (code === prefix || code.indexOf(prefix + '-') === 0) {
      exact = voices[i];
      break;
    }
  }
  if (exact) return exact;
  if (lang === 'en') {
    for (var j = 0; j < voices.length; j++) {
      if (normalLang(voices[j]).indexOf('en') === 0) return voices[j];
    }
  }
  return null;
}

function refreshSpeakButtons() {
  if (!els.guideCards) return;
  var buttons = els.guideCards.querySelectorAll('[data-speak]');
  if (!buttons.length) return;
  var voice = pickVoice(state.lang);
  buttons.forEach(function (btn) {
    var id = btn.getAttribute('data-speak');
    var isActive = speech.currentId === id;
    var label = btn.querySelector('[data-speak-label]');
    btn.disabled = !voice && !isActive;
    btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    if (label) label.textContent = isActive ? t('guide.stopReading') : t('guide.readAloud');

    var row = btn.parentElement;
    var note = row ? row.querySelector('[data-speak-note]') : null;
    if (note) {
      if (voice) {
        note.hidden = true;
        note.textContent = '';
      } else {
        note.hidden = false;
        note.textContent = (speech.supported && speech.voices.length > 0 && state.lang === 'sw') ? t('guide.noSwVoice') : t('guide.noVoice');
      }
    }
  });
}

function stopSpeech() {
  if (speech.supported) {
    try { window.speechSynthesis.cancel(); } catch (e) { /* Nothing to stop. */ }
  }
  speech.currentId = null;
  refreshSpeakButtons();
}

function speakGuide(crop) {
  if (!speech.supported) return;
  if (speech.currentId === crop) {
    stopSpeech();
    return;
  }
  stopSpeech();
  var voice = pickVoice(state.lang);
  if (!voice) {
    refreshSpeakButtons();
    return;
  }
  var text = guideReadText(crop);
  if (!text) return;
  var utterance = new window.SpeechSynthesisUtterance(text);
  utterance.voice = voice;
  utterance.lang = voice.lang || (state.lang === 'sw' ? 'sw-KE' : 'en-KE');
  utterance.rate = 0.95;
  utterance.pitch = 1;
  speech.currentId = crop;
  utterance.onend = function () {
    if (speech.currentId === crop) {
      speech.currentId = null;
      refreshSpeakButtons();
    }
  };
  utterance.onerror = function () {
    if (speech.currentId === crop) {
      speech.currentId = null;
      refreshSpeakButtons();
    }
  };
  try {
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
  } catch (e) {
    speech.currentId = null;
  }
  refreshSpeakButtons();
}

/* ---------------------------- Price board ---------------------------- */

function updatePriceChoiceButtons() {
  document.querySelectorAll('[data-price-crop]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-price-crop') === state.priceCrop ? 'true' : 'false');
  });
  document.querySelectorAll('[data-unit]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-unit') === state.priceUnit ? 'true' : 'false');
  });
}

function updatePriceSizeField() {
  var show = state.priceUnit === 'crate' || state.priceUnit === 'bucket';
  if (els.priceSizeField) els.priceSizeField.hidden = !show;
  if (!show && els.priceSize) els.priceSize.value = '';
}

function renderPriceList() {
  if (!els.priceList) return;
  var groups = groupsForPrices();
  if (!groups.length) {
    els.priceList.innerHTML = '<div class="card empty"><p class="empty-title">' + esc(t('prices.emptyTitle')) + '</p><p>' + esc(t('prices.emptyBody')) + '</p></div>';
    return;
  }
  els.priceList.innerHTML = groups.map(function (g) {
    var latest = g.entries[0];
    var prev = g.entries.length > 1 ? g.entries[1] : null;
    var changeHtml = '';
    if (prev && prev.price > 0) {
      var diff = latest.price - prev.price;
      var absDiff = Math.abs(diff);
      var pct = fmtPct(Math.abs(diff / prev.price) * 100);
      var amount = money(absDiff) + ' (' + pct + '%)';
      var dateText = fmtDate(prev.date);
      if (diff > 0) {
        changeHtml = '<p class="change is-up"><span aria-hidden="true">↑ </span>' + esc(t('prices.up', { amount: amount, date: dateText })) + '</p>';
      } else if (diff < 0) {
        changeHtml = '<p class="change is-down"><span aria-hidden="true">↓ </span>' + esc(t('prices.down', { amount: amount, date: dateText })) + '</p>';
      } else {
        changeHtml = '<p class="change is-first">' + esc(t('prices.same', { date: dateText })) + '</p>';
      }
      changeHtml += '<p class="meta-line">' + esc(t('prices.earlier', { price: money(prev.price), date: dateText })) + '</p>';
    } else {
      changeHtml = '<p class="change is-first">' + esc(t('prices.first')) + '</p>';
    }

    var open = state.openHistory.has(g.key);
    var historyHtml = '';
    if (g.entries.length > 1) {
      historyHtml = '<button type="button" class="btn btn-secondary btn-small" data-history="' + esc(g.key) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' + esc(open ? t('prices.hideHistory') : t('prices.history', { n: g.entries.length })) + '</button>';
    }

    var historyList = '';
    if (open) {
      historyList = '<ul class="history-list">' + g.entries.map(function (entry) {
        return '<li><span>' + esc(fmtDate(entry.date)) + '</span><span class="history-price">' + esc(money(entry.price)) + '</span></li>';
      }).join('') + '</ul>';
    }

    return '<article class="card price-card" data-price-group="' + esc(g.key) + '">' +
      '<div class="price-top">' +
        '<div>' +
          '<p class="eyebrow">' + esc(t('crops.' + g.crop)) + '</p>' +
          '<h3>' + esc(latest.market) + '</h3>' +
          '<p class="price-unit">' + esc(t('unitPrice.' + g.unit)) + '</p>' +
          (latest.size ? '<p class="price-size">' + esc(t('prices.sizeShown', { size: latest.size })) + '</p>' : '') +
        '</div>' +
      '</div>' +
      '<p class="price-big">' + esc(money(latest.price)) + '</p>' +
      changeHtml +
      '<p class="meta-line">' + esc(t('prices.updated', { date: fmtDate(latest.date) })) + '</p>' +
      '<div class="price-foot">' +
        historyHtml +
        '<button type="button" class="btn btn-ghost btn-small" data-delete-price="' + esc(latest.id) + '">' + esc(t('prices.delete')) + '</button>' +
      '</div>' +
      historyList +
    '</article>';
  }).join('');
}

function showFieldError(input, errorEl, message) {
  if (errorEl) {
    errorEl.textContent = message;
    errorEl.hidden = false;
  }
  if (input) input.setAttribute('aria-invalid', 'true');
}

function clearFieldError(input, errorEl) {
  if (errorEl) {
    errorEl.hidden = true;
    errorEl.textContent = '';
  }
  if (input) input.removeAttribute('aria-invalid');
}

function handlePriceSubmit(event) {
  event.preventDefault();
  clearFieldError(els.priceMarket, els.priceMarketError);
  clearFieldError(els.priceAmount, els.priceAmountError);
  clearFieldError(els.priceDate, els.priceDateError);
  els.priceFormError.hidden = true;
  els.priceFormError.textContent = '';
  els.priceStatus.hidden = true;
  els.priceStatus.textContent = '';

  var firstInvalid = null;
  function fail(input, errorEl, message) {
    showFieldError(input, errorEl, message);
    if (!firstInvalid) firstInvalid = input;
  }

  var market = canonicalMarket(els.priceMarket.value);
  if (market.length < 2) {
    fail(els.priceMarket, els.priceMarketError, t('prices.errMarket'));
  }

  var rawAmount = String(els.priceAmount.value || '').replace(/[,\s]/g, '');
  var amount = null;
  if (!rawAmount) {
    fail(els.priceAmount, els.priceAmountError, t('prices.errPrice'));
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawAmount)) {
    fail(els.priceAmount, els.priceAmountError, t('prices.errPriceNumber'));
  } else {
    amount = Number(rawAmount);
    if (!isFinite(amount) || amount <= 0) {
      fail(els.priceAmount, els.priceAmountError, t('prices.errPriceNumber'));
    } else if (amount > MAX_PRICE) {
      fail(els.priceAmount, els.priceAmountError, t('prices.errPriceHigh'));
    }
  }

  var date = todayISO();
  var rawDate = String(els.priceDate.value || '').trim();
  if (rawDate) {
    var parsedDate = parseISODate(rawDate);
    if (!parsedDate || rawDate > todayISO()) {
      if (els.priceDateDetails) els.priceDateDetails.open = true;
      fail(els.priceDate, els.priceDateError, t('prices.errDate'));
    } else {
      date = rawDate;
    }
  }

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  var rawSize = (state.priceUnit === 'crate' || state.priceUnit === 'bucket') && els.priceSize ? cleanText(els.priceSize.value, 40) : '';
  var marketKey = normMarket(market);
  var existing = null;
  for (var i = 0; i < state.prices.length; i++) {
    var p = state.prices[i];
    if (p.date === date && p.crop === state.priceCrop && p.unit === state.priceUnit && normMarket(p.market) === marketKey) {
      existing = p;
      break;
    }
  }
  var size = rawSize || (existing && existing.size ? existing.size : '');

  var entry = {
    id: existing ? existing.id : makeId('pr'),
    crop: state.priceCrop,
    unit: state.priceUnit,
    market: market,
    price: Math.round(amount * 100) / 100,
    size: size,
    date: date,
    enteredAt: Date.now()
  };

  var next;
  if (existing) {
    next = state.prices.map(function (item) {
      return item.id === existing.id ? entry : item;
    });
  } else {
    next = state.prices.concat([entry]);
  }

  if (!saveJSON(STORE_KEYS.prices, next)) {
    els.priceFormError.textContent = t('prices.savedFail');
    els.priceFormError.hidden = false;
    return;
  }

  state.prices = next;
  els.priceAmount.value = '';
  if (els.priceSize) els.priceSize.value = '';
  els.priceDate.value = todayISO();
  if (els.priceDateDetails) els.priceDateDetails.open = false;
  els.priceStatus.textContent = existing ? t('prices.updatedToday') : t('prices.saved');
  els.priceStatus.hidden = false;
  renderPriceList();
  revealCard(els.priceList, 'data-price-group', state.priceCrop + '|' + marketKey + '|' + state.priceUnit);
  refreshSpeakButtons();
}

/* ---------------------------- Surplus board ---------------------------- */

function buildListText(posts) {
  var lines = [t('surplus.smsIntro')];
  posts.forEach(function (p, index) {
    lines.push('');
    lines.push((index + 1) + '. ' + p.food + ' — ' + p.qty);
    lines.push(p.place);
    if (p.contact) lines.push(t('surplus.contactLine', { name: p.contact }));
    if (p.pickup) lines.push(t('surplus.pickupLine', { time: p.pickup }));
    lines.push(p.phone);
  });
  return lines.join('\n');
}

function buildPostSmsBody(post) {
  return t('surplus.smsPostPrefix') + ' ' + post.food + ' — ' + post.qty + ', ' + post.place + '.';
}

function sortedPosts() {
  return state.posts.slice().sort(function (a, b) {
    return b.postedAt - a.postedAt;
  });
}

function shareablePosts() {
  return sortedPosts().filter(function (p) { return p.collected !== true; });
}

function updateSurplusMode() {
  var view = $('view-surplus');
  if (view) view.classList.toggle('is-received', !!state.hideSurplusForm);
}

function revealCard(container, attr, key) {
  if (!container) return;
  var cards = Array.prototype.slice.call(container.querySelectorAll('[' + attr + ']'));
  var card = cards.filter(function (c) { return c.getAttribute(attr) === key; })[0];
  if (!card) return;
  card.scrollIntoView({ block: 'center' });
  var heading = card.querySelector('h3');
  if (heading) {
    heading.setAttribute('tabindex', '-1');
    try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
  }
}

function surplusCardHtml(p) {
  var isCollected = p.collected === true;
  var tags = '';
  if (p.shared) tags += '<span class="shared-pill">' + esc(t('surplus.sharedTag')) + '</span>';
  tags += '<span class="status-pill' + (isCollected ? ' is-collected' : '') + '">' + esc(isCollected ? t('surplus.collectedBadge') : t('surplus.stillAvailable')) + '</span>';
  var details = '';
  if (p.contact) details += '<p class="surplus-detail">' + esc(t('surplus.contactLine', { name: p.contact })) + '</p>';
  if (p.pickup) details += '<p class="surplus-detail">' + esc(t('surplus.pickupLine', { time: p.pickup })) + '</p>';
  var actions = '';
  if (!isCollected) {
    actions = '<div class="surplus-actions">' +
      '<a class="btn btn-call" href="' + esc(telHref(p.phone)) + '" aria-label="' + esc(t('surplus.callAria', { phone: p.phone })) + '">' + esc(t('surplus.call')) + '</a>' +
      '<a class="btn btn-sms" href="' + esc(smsHref(p.phone, buildPostSmsBody(p))) + '" aria-label="' + esc(t('surplus.smsAria', { phone: p.phone })) + '">' + esc(t('surplus.sms')) + '</a>' +
    '</div>';
  }
  return '<article class="card surplus-card' + (isCollected ? ' is-collected' : '') + '" data-post-id="' + esc(p.id) + '">' +
    '<div class="surplus-head">' +
      '<h3>' + esc(p.food) + '</h3>' +
      '<span class="qty-badge">' + esc(p.qty) + '</span>' +
    '</div>' +
    '<div class="surplus-tags">' + tags + '</div>' +
    '<p class="surplus-place">' + esc(p.place) + '</p>' +
    details +
    '<p class="meta-line">' + esc(t('surplus.postedOn', { date: fmtDateObj(new Date(p.postedAt)) })) + '</p>' +
    '<p class="surplus-phone">' + esc(p.phone) + '</p>' +
    actions +
    '<div class="surplus-foot">' +
      '<button type="button" class="btn btn-secondary btn-small btn-toggle" data-toggle-collected="' + esc(p.id) + '" aria-pressed="' + (isCollected ? 'true' : 'false') + '">' + esc(isCollected ? t('surplus.markAvailable') : t('surplus.markCollected')) + '</button>' +
      '<button type="button" class="btn btn-ghost btn-small" data-remove-post="' + esc(p.id) + '">' + esc(t('surplus.remove')) + '</button>' +
    '</div>' +
  '</article>';
}

function renderSurplusList() {
  if (!els.surplusList) return;
  var allPosts = sortedPosts();
  var available = allPosts.filter(function (p) { return p.collected !== true; });
  var collected = allPosts.filter(function (p) { return p.collected === true; });
  var sharedCount = allPosts.filter(function (p) { return p.shared === true; }).length;
  if (els.sharedBanner) els.sharedBanner.hidden = sharedCount === 0;

  if (!allPosts.length) {
    state.hideSurplusForm = false;
    state.showCollected = false;
    updateSurplusMode();
    els.surplusActions.hidden = true;
    els.smsListLink.setAttribute('href', '#');
    if (els.collectedWrap) els.collectedWrap.hidden = true;
    els.surplusList.innerHTML = '<div class="card empty"><p class="empty-title">' + esc(t('surplus.emptyTitle')) + '</p><p>' + esc(t('surplus.emptyBody')) + '</p></div>';
    return;
  }

  updateSurplusMode();

  if (available.length) {
    els.surplusList.innerHTML = available.map(surplusCardHtml).join('');
  } else {
    els.surplusList.innerHTML = '<div class="card empty"><p class="empty-title">' + esc(t('surplus.emptyAvailableTitle')) + '</p><p>' + esc(t('surplus.emptyAvailableBody')) + '</p></div>';
  }

  if (els.collectedWrap && els.collectedToggle && els.collectedList) {
    var showCollected = collected.length > 0 && state.showCollected;
    els.collectedWrap.hidden = collected.length === 0;
    els.collectedToggle.textContent = t(showCollected ? 'surplus.hideCollected' : 'surplus.showCollected', { n: collected.length });
    els.collectedToggle.setAttribute('aria-expanded', showCollected ? 'true' : 'false');
    els.collectedList.hidden = !showCollected;
    els.collectedList.innerHTML = showCollected ? collected.map(surplusCardHtml).join('') : '';
    if (!collected.length) state.showCollected = false;
  }

  els.surplusActions.hidden = available.length === 0;
  if (available.length) {
    els.smsListLink.setAttribute('href', smsHref('', buildListText(available)));
  } else {
    els.smsListLink.setAttribute('href', '#');
  }
}

function handleSurplusCardClick(event) {
  var toggle = event.target.closest('[data-toggle-collected]');
  if (toggle) {
    var toggleId = toggle.getAttribute('data-toggle-collected');
    var target = null;
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === toggleId) { target = state.posts[i]; break; }
    }
    if (!target) return;
    var markCollected = target.collected !== true;
    var updated = state.posts.map(function (p) {
      if (p.id !== toggleId) return p;
      var copy = {};
      Object.keys(p).forEach(function (k) { copy[k] = p[k]; });
      copy.collected = markCollected;
      return copy;
    });
    if (!saveJSON(STORE_KEYS.posts, updated)) {
      showToast(t('common.storageError'), 'error');
      return;
    }
    state.posts = updated;
    renderSurplusList();
    if (!markCollected) revealCard(els.surplusList, 'data-post-id', toggleId);
    showToast(markCollected ? t('surplus.markedCollected') : t('surplus.markedAvailable'), 'ok');
    return;
  }
  var remove = event.target.closest('[data-remove-post]');
  if (!remove) return;
  if (!window.confirm(t('surplus.confirmRemove'))) return;
  var removeId = remove.getAttribute('data-remove-post');
  var next = state.posts.filter(function (p) { return p.id !== removeId; });
  if (!saveJSON(STORE_KEYS.posts, next)) {
    showToast(t('common.storageError'), 'error');
    return;
  }
  state.posts = next;
  renderSurplusList();
  showToast(t('surplus.removed'), 'ok');
}

function handleSurplusSubmit(event) {
  event.preventDefault();
  clearFieldError(els.surplusFood, els.surplusFoodError);
  clearFieldError(els.surplusQty, els.surplusQtyError);
  clearFieldError(els.surplusPlace, els.surplusPlaceError);
  clearFieldError(els.surplusPhone, els.surplusPhoneError);
  els.surplusFormError.hidden = true;
  els.surplusFormError.textContent = '';
  els.surplusStatus.hidden = true;
  els.surplusStatus.textContent = '';

  var firstInvalid = null;
  function fail(input, errorEl, message) {
    showFieldError(input, errorEl, message);
    if (!firstInvalid) firstInvalid = input;
  }

  var food = cleanText(els.surplusFood.value, 60);
  var qty = cleanText(els.surplusQty.value, 40);
  var place = cleanText(els.surplusPlace.value, 80);
  var contact = cleanText(els.surplusContact ? els.surplusContact.value : '', 40);
  var pickup = cleanText(els.surplusPickup ? els.surplusPickup.value : '', 60);
  var phone = cleanText(els.surplusPhone.value, 24);

  if (!food) fail(els.surplusFood, els.surplusFoodError, t('surplus.errFood'));
  if (!qty) fail(els.surplusQty, els.surplusQtyError, t('surplus.errQty'));
  if (!place) fail(els.surplusPlace, els.surplusPlaceError, t('surplus.errPlace'));
  if (!isValidPhone(phone)) fail(els.surplusPhone, els.surplusPhoneError, t('surplus.errPhone'));

  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  var post = {
    id: makeId('s'),
    food: food,
    qty: qty,
    place: place,
    contact: contact,
    pickup: pickup,
    phone: phone,
    postedAt: Date.now(),
    collected: false
  };
  var next = [post].concat(state.posts);
  if (!saveJSON(STORE_KEYS.posts, next)) {
    els.surplusFormError.textContent = t('surplus.savedFail');
    els.surplusFormError.hidden = false;
    return;
  }

  state.posts = next;
  state.hideSurplusForm = false;
  els.surplusForm.reset();
  els.surplusStatus.textContent = t('surplus.postedStatus');
  els.surplusStatus.hidden = false;
  renderSurplusList();
  revealCard(els.surplusList, 'data-post-id', post.id);
}

/* ---------------------------- Sharing ---------------------------- */

function b64urlEncode(text) {
  var bytes = new TextEncoder().encode(text);
  var binary = '';
  for (var i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
  return window.btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64urlDecode(text) {
  var s = text.replace(/-/g, '+').replace(/_/g, '/');
  while (s.length % 4) s += '=';
  var binary = window.atob(s);
  var bytes = new Uint8Array(binary.length);
  for (var i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return new TextDecoder().decode(bytes);
}

function buildShareUrl() {
  var payload = shareablePosts().slice(0, MAX_SHARED_POSTS).map(function (p) {
    var item = { i: p.id, f: p.food, q: p.qty, p: p.place, n: p.phone, t: p.postedAt };
    if (p.contact) item.a = p.contact;
    if (p.pickup) item.w = p.pickup;
    return item;
  });
  return window.location.origin + window.location.pathname + SHARE_PREFIX + b64urlEncode(JSON.stringify(payload));
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).then(function () {
      return true;
    }).catch(function () {
      return copyTextFallback(text);
    });
  }
  return Promise.resolve(copyTextFallback(text));
}

function copyTextFallback(text) {
  var area = document.createElement('textarea');
  area.value = text;
  area.setAttribute('readonly', '');
  area.className = 'copy-helper';
  document.body.appendChild(area);
  var ok = false;
  try {
    area.select();
    ok = document.execCommand('copy');
  } catch (e) {
    ok = false;
  }
  document.body.removeChild(area);
  return ok;
}

function shareList() {
  if (!state.posts.length) {
    showToast(t('surplus.nothingToShare'), 'error');
    return;
  }
  if (!shareablePosts().length) {
    showToast(t('surplus.nothingAvailable'), 'error');
    return;
  }
  if (window.location.protocol === 'file:') {
    var listText = buildListText(shareablePosts());
    if (navigator.share) {
      navigator.share({ title: t('surplus.shareTitle'), text: listText }).catch(function () {});
      return;
    }
    copyText(listText).then(function (ok) {
      showToast(ok ? t('surplus.listTextCopied') : t('surplus.shareFailed'), ok ? 'ok' : 'error');
    });
    return;
  }
  var url;
  try {
    url = buildShareUrl();
  } catch (e) {
    showToast(t('surplus.shareFailed'), 'error');
    return;
  }
  if (navigator.share) {
    navigator.share({ title: t('surplus.shareTitle'), text: t('surplus.shareText'), url: url }).then(function () {
      return null;
    }).catch(function (err) {
      if (err && err.name === 'AbortError') return;
      return copyText(url).then(function (ok) {
        showToast(ok ? t('surplus.shareCopied') : t('surplus.shareFailed'), ok ? 'ok' : 'error');
      });
    });
    return;
  }
  copyText(url).then(function (ok) {
    showToast(ok ? t('surplus.shareCopied') : t('surplus.shareFailed'), ok ? 'ok' : 'error');
  });
}

function handleShareHash() {
  var hash = window.location.hash || '';
  if (hash.indexOf(SHARE_PREFIX) !== 0) return;
  var raw = hash.slice(SHARE_PREFIX.length);
  var imported = null;
  try {
    if (!raw || raw.length > 30000) throw new Error('bad length');
    var decoded = b64urlDecode(raw);
    if (decoded.length > 30000) throw new Error('too long');
    var list = JSON.parse(decoded);
    if (!Array.isArray(list)) throw new Error('not a list');
    imported = [];
    list.slice(0, MAX_SHARED_POSTS).forEach(function (item) {
      var post = postFromShared(item, true);
      if (post) imported.push(post);
    });
    if (!imported.length) throw new Error('empty');
  } catch (e) {
    try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (err) { /* Ignore. */ }
    showToast(t('surplus.importInvalid'), 'error');
    return;
  }

  var added = 0;
  imported.forEach(function (post) {
    var exists = state.posts.some(function (p) { return p.id === post.id; });
    if (!exists) {
      state.posts.push(post);
      added++;
    }
  });
  if (added) {
    saveJSON(STORE_KEYS.posts, state.posts);
  }
  try { window.history.replaceState(null, '', window.location.pathname + window.location.search); } catch (e) { /* Ignore. */ }
  state.hideSurplusForm = true;
  setTab('surplus', { focus: false, scroll: false });
  renderSurplusList();
  window.scrollTo(0, 0);
  showToast(t('surplus.imported', { n: imported.length }), 'ok');
}

/* ---------------------------- Sources view ---------------------------- */

function renderSources() {
  if (!els.sourcesList) return;
  els.sourcesList.innerHTML = SOURCES.map(function (src) {
    return '<li class="card source-card" id="source-' + src.n + '" tabindex="-1">' +
      '<span class="source-num" aria-hidden="true">' + src.n + '</span>' +
      '<div class="source-body">' +
        '<h2>' + esc(src.title) + '</h2>' +
        '<p class="source-pub">' + esc(src.pub) + '</p>' +
        '<p class="source-use">' + esc(src.use[state.lang]) + '</p>' +
        '<a class="source-link" href="' + esc(src.url) + '" target="_blank" rel="noopener noreferrer">' + esc(t('sources.open')) + ' <span aria-hidden="true">↗</span></a>' +
      '</div>' +
    '</li>';
  }).join('');
}

/* ---------------------------- Tabs, toast, network ---------------------------- */

function setTab(tab, options) {
  var tabs = ['guide', 'prices', 'surplus', 'save', 'sources'];
  if (tabs.indexOf(tab) === -1) tab = 'guide';
  options = options || {};
  if (state.tab !== tab) hideToast();
  state.tab = tab;
  tabs.forEach(function (name) {
    var view = $('view-' + name);
    if (view) view.hidden = name !== tab;
    var btn = document.querySelector('.tab[data-tab="' + name + '"]');
    if (btn) {
      if (name === tab) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    }
  });
  if (tab === 'guide') refreshSpeakButtons();
  if (options.scroll !== false) window.scrollTo(0, 0);
  if (options.focus !== false) {
    var heading = document.querySelector('#view-' + tab + ' h1');
    if (heading) {
      try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
    }
  }
}

function showToast(message, kind) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.className = 'toast ' + (kind === 'error' ? 'is-error' : 'is-ok');
  els.toast.hidden = false;
  if (state.toastTimer) window.clearTimeout(state.toastTimer);
  state.toastTimer = window.setTimeout(hideToast, 5500);
}

function hideToast() {
  if (state.toastTimer) {
    window.clearTimeout(state.toastTimer);
    state.toastTimer = null;
  }
  if (els.toast) els.toast.hidden = true;
}

function updateNetUI() {
  var offline = (navigator.onLine === false);
  var pill = $('netPill');
  var banner = $('netBanner');
  if (pill) {
    pill.textContent = offline ? t('offline') : t('offlineReady');
    pill.classList.toggle('is-offline', offline);
  }
  if (banner) {
    banner.textContent = t('offlineBanner');
    banner.hidden = !offline;
  }
}

/* ---------------------------- Install, market list, events ---------------------------- */

function initInstall() {
  var card = $('installCard');
  var button = $('installBtn');
  var hint = $('installHint');
  if (!card || !button || !hint) return;
  if (isStandalone()) {
    applyInstalledCopy();
    return;
  }
  var deferredPrompt = null;

  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    deferredPrompt = event;
    hint.hidden = true;
    button.hidden = false;
  });

  button.addEventListener('click', function () {
    if (!deferredPrompt) return;
    var promptEvent = deferredPrompt;
    deferredPrompt = null;
    try { promptEvent.prompt(); } catch (e) { /* Ignore. */ }
    if (promptEvent.userChoice && typeof promptEvent.userChoice.then === 'function') {
      promptEvent.userChoice.then(function () {
        button.hidden = true;
        hint.hidden = false;
      }).catch(function () {
        button.hidden = true;
        hint.hidden = false;
      });
    }
  });

  window.addEventListener('appinstalled', applyInstalledCopy);
}

function populateMarkets() {
  var list = $('marketList');
  if (!list) return;
  MARKET_SUGGESTIONS.forEach(function (name) {
    var option = document.createElement('option');
    option.value = name;
    list.appendChild(option);
  });
}

function setPriceDefaults() {
  if (els.priceDate) {
    els.priceDate.max = todayISO();
    els.priceDate.value = todayISO();
  }
}

function bindEvents() {
  document.querySelectorAll('.lang-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setLanguage(btn.getAttribute('data-lang'));
    });
  });

  document.querySelectorAll('.tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab(btn.getAttribute('data-tab'));
    });
  });

  els.guideCards.addEventListener('click', function (event) {
    var cite = event.target.closest('.cite');
    if (cite) {
      goToSource(cite.getAttribute('data-source'));
      return;
    }
    var speakBtn = event.target.closest('[data-speak]');
    if (speakBtn) {
      speakGuide(speakBtn.getAttribute('data-speak'));
    }
  });

  document.querySelectorAll('[data-price-crop]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var crop = btn.getAttribute('data-price-crop');
      if (CROPS.indexOf(crop) === -1) return;
      state.priceCrop = crop;
      if (!state.priceUnitTouched) state.priceUnit = DEFAULT_UNIT[crop];
      updatePriceChoiceButtons();
      updatePriceSizeField();
      clearFieldError(els.priceAmount, els.priceAmountError);
    });
  });

  document.querySelectorAll('[data-unit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var unit = btn.getAttribute('data-unit');
      if (UNITS.indexOf(unit) === -1) return;
      state.priceUnit = unit;
      state.priceUnitTouched = true;
      updatePriceChoiceButtons();
      updatePriceSizeField();
      clearFieldError(els.priceAmount, els.priceAmountError);
    });
  });

  els.priceForm.addEventListener('submit', handlePriceSubmit);
  els.surplusForm.addEventListener('submit', handleSurplusSubmit);

  [
    [els.priceMarket, els.priceMarketError],
    [els.priceAmount, els.priceAmountError],
    [els.priceDate, els.priceDateError],
    [els.surplusFood, els.surplusFoodError],
    [els.surplusQty, els.surplusQtyError],
    [els.surplusPlace, els.surplusPlaceError],
    [els.surplusPhone, els.surplusPhoneError]
  ].forEach(function (pair) {
    pair[0].addEventListener('input', function () {
      clearFieldError(pair[0], pair[1]);
    });
  });

  els.priceList.addEventListener('click', function (event) {
    var del = event.target.closest('[data-delete-price]');
    if (del) {
      if (!window.confirm(t('prices.confirmDelete'))) return;
      var deleteId = del.getAttribute('data-delete-price');
      var next = state.prices.filter(function (p) { return p.id !== deleteId; });
      if (!saveJSON(STORE_KEYS.prices, next)) {
        showToast(t('common.storageError'), 'error');
        return;
      }
      state.prices = next;
      renderPriceList();
      showToast(t('prices.deleted'), 'ok');
      return;
    }
    var hist = event.target.closest('[data-history]');
    if (hist) {
      var key = hist.getAttribute('data-history');
      if (state.openHistory.has(key)) state.openHistory.delete(key);
      else state.openHistory.add(key);
      renderPriceList();
      var again = Array.prototype.slice.call(els.priceList.querySelectorAll('[data-history]')).filter(function (b) {
        return b.getAttribute('data-history') === key;
      })[0];
      if (again) again.focus();
    }
  });

  els.surplusList.addEventListener('click', handleSurplusCardClick);
  if (els.collectedList) els.collectedList.addEventListener('click', handleSurplusCardClick);

  if (els.collectedToggle) {
    els.collectedToggle.addEventListener('click', function () {
      state.showCollected = !state.showCollected;
      renderSurplusList();
      if (state.showCollected && els.collectedList) {
        var firstCollected = els.collectedList.querySelector('.surplus-card');
        if (firstCollected) {
          revealCard(els.collectedList, 'data-post-id', firstCollected.getAttribute('data-post-id'));
          return;
        }
      }
      if (els.collectedToggle && els.collectedWrap && !els.collectedWrap.hidden) els.collectedToggle.focus();
    });
  }

  els.shareListBtn.addEventListener('click', shareList);

  if (els.showFormBtn) {
    els.showFormBtn.addEventListener('click', function () {
      state.hideSurplusForm = false;
      updateSurplusMode();
      els.surplusFood.focus();
    });
  }

  document.querySelectorAll('[data-open-save]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab('save');
    });
  });
  document.querySelectorAll('[data-open-guide]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab('guide');
    });
  });

  window.addEventListener('online', updateNetUI);
  window.addEventListener('offline', updateNetUI);
  window.addEventListener('hashchange', handleShareHash);
}

/* ---------------------------- Start ---------------------------- */

function cacheElements() {
  els.guideCards = $('guideCards');
  els.priceForm = $('priceForm');
  els.priceMarket = $('priceMarket');
  els.priceMarketError = $('priceMarketError');
  els.priceAmount = $('priceAmount');
  els.priceAmountError = $('priceAmountError');
  els.priceDate = $('priceDate');
  els.priceDateError = $('priceDateError');
  els.priceDateDetails = $('priceDateDetails');
  els.priceSizeField = $('priceSizeField');
  els.priceSize = $('priceSize');
  els.priceFormError = $('priceFormError');
  els.priceStatus = $('priceStatus');
  els.priceList = $('priceList');
  els.surplusForm = $('surplusForm');
  els.surplusFood = $('surplusFood');
  els.surplusFoodError = $('surplusFoodError');
  els.surplusQty = $('surplusQty');
  els.surplusQtyError = $('surplusQtyError');
  els.surplusPlace = $('surplusPlace');
  els.surplusPlaceError = $('surplusPlaceError');
  els.surplusContact = $('surplusContact');
  els.surplusPickup = $('surplusPickup');
  els.surplusPhone = $('surplusPhone');
  els.surplusPhoneError = $('surplusPhoneError');
  els.surplusFormError = $('surplusFormError');
  els.surplusStatus = $('surplusStatus');
  els.surplusList = $('surplusList');
  els.collectedWrap = $('collectedWrap');
  els.collectedToggle = $('collectedToggle');
  els.collectedList = $('collectedList');
  els.surplusActions = $('surplusActions');
  els.sharedBanner = $('sharedBanner');
  els.showFormBtn = $('showFormBtn');
  els.smsListLink = $('smsListLink');
  els.shareListBtn = $('shareListBtn');
  els.sourcesList = $('sourcesList');
  els.toast = $('toast');
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  if (!(window.location.protocol === 'https:' || window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')) return;
  navigator.serviceWorker.register('./sw.js').catch(function () {
    /* The app still works online if the service worker cannot register. */
  });
}

function initSavePage() {
  if (window.location.protocol === 'file:') {
    document.documentElement.classList.add('is-file');
  }
}

function init() {
  var savedLang = null;
  try { savedLang = window.localStorage.getItem(STORE_KEYS.lang); } catch (e) { savedLang = null; }
  state.lang = savedLang === 'sw' ? 'sw' : 'en';
  state.prices = loadPrices();
  state.posts = loadPosts();

  cacheElements();
  setPriceDefaults();
  populateMarkets();
  updatePriceSizeField();
  initSavePage();
  bindEvents();
  initSpeech();
  initInstall();
  applyLanguage();
  setTab('guide', { focus: false, scroll: false });
  handleShareHash();
  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
