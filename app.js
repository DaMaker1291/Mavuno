'use strict';

/* ------------------------------------------------------------------
   Mavuno: offline storage guide, local price board, surplus board.
   No accounts, no tracking, no external requests. Data stays on device.
   ------------------------------------------------------------------ */

var STORE_KEYS = {
  lang: 'mavuno.v1.lang',
  textSize: 'mavuno.v1.textSize',
  welcome: 'mavuno.v1.welcome',
  prices: 'mavuno.v1.prices',
  posts: 'mavuno.v1.posts'
};

var LANGUAGES = [
  { code: 'en', native: 'English' },
  { code: 'sw', native: 'Kiswahili' },
  { code: 'ki', native: 'Gĩkũyũ' },
  { code: 'luo', native: 'Dholuo' },
  { code: 'kam', native: 'Kikamba' },
  { code: 'bxk', native: 'Lubukusu' },
  { code: 'so', native: 'Soomaali' }
];
var LANG_CODES = LANGUAGES.map(function (l) { return l.code; });
var EXTRA_PACKS = {};
/*__EXTRA_LANG_PACKS__*/
EXTRA_PACKS.ki = {
  months: null,
  sources: [
    "Kiwango cha maaĩ 13%; uma kũrĩ turubai; tandaza mbembe tabaka-inĩ ĩmwe; hĩndũra o ithaa; gĩtĩria mbura na umande.",
    "Vuna mbembe ĩrĩ tayari; uma nginya thĩ ya 13%; ndũume thĩ ya gĩthaka kana lami; ngatia punje kũpima ũmĩte.",
    "Kũrĩ jaribio rĩa Kenya, magunia ma hermetic mafungĩtĩre wega nĩmalindĩtĩre mbembe nginya mwaka ũmwe.",
    "Mbembe ĩkĩtĩkĩra mĩthenya 10 nginya 15 ĩrĩ na maaĩ kũrĩtũkĩria 18%, ukungu nĩũngĩota.",
    "Muda nyanya nĩĩkaaga handũ ha baridi; kilo 20 nginya 25 kreti-inĩ kũrĩ ndunyu ya haũ kana ya mũji.",
    "Hatua na ĩthaa rĩa kũchuma; kĩvuli mara ĩmwe; chambua kũrĩ meza; tumia kreti ngumu cia plastiki; ndũikare igũrũ ya kreti.",
    "Chuma rũciinĩ; iga handũ ha baridi, kĩvuli na hewa; kĩthagi kĩa baridi kĩa makaa na kĩtarĩ na stima.",
    "Chuma rũciinĩ; iga matunda handũ ha baridi, kĩvuli na hewa.",
    "Ũthomi wa mbere: 80.8% ya wakulima kũrĩ Kenya ya mashariki maciumaga mbembe rĩũa-inĩ kũrĩtũkĩria mĩthenya 6."
  ],
  guide: {
    maize: {
      eyebrow: "Mbembe",
      title: "Mbembe: uma wega, kisha ige",
      lead: "Mbembe ĩrĩ na maaĩ nĩĩngĩota sumu ĩĩtagwo aflatoxin. Uma mbembe wega mbere ya kũiga.",
      quickLabel: "Mĩthenya ĩĩngĩ kũuma mbembe?",
      quickAnswer: "Wakulima aingĩ kũrĩ ũthomi nĩ maciumaga mbembe rĩũa-inĩ kũrĩtũkĩria mĩthenya 6. [9]",
      quick: "Muda wa kũuma nĩũhĩndũkaga na hali ya hewa na maaĩ ma mbembe. Gũtirĩ namba ya mĩthenya ĩmwe. Mbembe nĩĩtayarĩire ĩrĩ na maaĩ 13% kana thĩ. [1] Gũtirĩ kĩpimo? Ngatia punje. Mbembe ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩrĩũku. [2]",
      steps: [
        { title: "Vuna mbembe ĩrĩ tayari", text: "Vuna mbembe rĩrĩa ĩrĩ tayari. Ndũĩtigare shambani. [2]" },
        { title: "Uma kũrĩ turubai theru", text: "Weka mbembe kũrĩ turubai theru, mkeka kana sakafu ya saruji. Ndũĩume thĩ ya gĩthaka kana lami. Kũrĩ ũru na ukungu. [1][2]" },
        { title: "Tandaza na ũhĩndũre", text: "Tandaza mbembe tabaka-inĩ ĩmwe. Hĩndũra mbembe takriban o ithaa rĩmwe rĩũa-inĩ. Hĩndũra mara nyingi mũthenya-inĩ. [1]" },
        { title: "Funika mbembe", text: "Funika mbembe mbura ĩkĩgũa. Funika kana ĩingĩre thĩinĩ ũtukũ nĩguĩ umande ndũĩnyũrĩre. Tiga kuku, mbũri na ndege. [1]" },
        { title: "Pima kana ĩmĩte", text: "Tumia kĩpimo kĩa maaĩ ũrĩ nakĩo. Na moko matheru, ngatia punje. Mbembe ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩrĩũku. Mbembe ĩrĩ na maaĩ nĩ nyoroku na nĩĩshikaga meno. [2]" },
        { title: "Ndũĩtigare na maaĩ", text: "Maaĩ makĩrĩtũkĩria 18% kũrĩtũkĩria mĩthenya 10 nginya 15, ukungu nĩũngĩota. [4] Ĩume ĩmĩte mũno kana ũũrie ũteithio." },
        { title: "Iga mbembe ĩmĩte na ĩfunĩtĩre", text: "Weka mbembe ĩmĩte biũ kũrĩ magunia matheru ma hermetic (matatũrĩtie hewa) kana silo cia chuma. Mafunge wega. Kũrĩ jaribio rĩa Kenya, magunia ma hermetic mafungĩtĩre wega nĩmalindĩtĩre mbembe nginya mwaka ũmwe. [3] Iga mbembe handũ theru, hamĩte na he na hewa." }
      ],
      tip: "Ukungu nĩũngĩtoa sumu ĩĩtagwo aflatoxin. [2] Uma mbembe wega mbere ya kũifunga kĩondo-inĩ."
    },
    tomato: {
      eyebrow: "Nyanya",
      title: "Nyanya: iga handũ ha baridi na hatarĩ rĩũa",
      lead: "Nyanya nĩĩharĩkaga haraka. Iga handũ ha baridi na hatarĩ rĩũa.",
      quickLabel: "Nyanya nĩĩkaa mĩthenya ĩĩngĩ?",
      quickAnswer: "Nyanya iria ciĩrĩtĩre nĩĩkaa mĩthenya 4 nginya 7 handũ ha baridi. [5]",
      quick: "FAO nĩĩtigana atĩ ĩĩ nĩ kũrĩ 13 nginya 15°C. Nyanya cia kĩrũ iria ciĩrĩtĩre nĩĩkaa nginya wiki 2 kũrĩ 18 nginya 20°C. [5] Shamba nyingĩ gũtirĩ handũ ha baridi. Ũndie kana ũgawane nyanya iria ciĩrĩtĩre haraka.",
      steps: [
        { title: "Chuma rũciinĩ", text: "Chuma nyanya rũciinĩ kana ĩthaa rĩa baridi rĩa mũthenya. Iga kĩvuli mara ĩmwe. [6][7][8]" },
        { title: "Chuma iria ciĩrĩtĩre", text: "Kũrĩ ndunyu ĩrĩ kũraya, chuma nyanya cia kĩrũ iria ciĩrĩtĩre kana iria ciambĩrĩria kũrĩa. Kũrĩ ndunyu ĩrĩ hakuhĩ, chuma iria ciĩ na rangi ya pinki kana nyekundu ngumu. Ndũchume matunda matarĩ tayari. [6]" },
        { title: "Chambua kũrĩ meza theru", text: "Chambua nyanya kũrĩ meza theru, ti thĩ. Ondoa iria ciĩkatĩtĩre, cihĩtĩtĩre, cipasũkĩtĩre kana ciotĩtĩre. Iga iria cihĩtĩtĩre kũraya na nyanya njega. [6]" },
        { title: "Pakia kũrĩ kreti ngumu", text: "Tumia kreti cia plastiki theru na ngumu. Ndũtũmicie magunia kana neti. Kũrĩ ndunyu ya haũ kana ya mũji, ndũikire kũrĩtũkĩria kilo 20 nginya 25 kreti-inĩ ĩmwe. [5][6]" },
        { title: "Iga handũ ha baridi", text: "Iga kreti handũ ha baridi, ha kĩvuli na he na hewa ĩhĩndũkaga. Kĩthagi kĩa baridi kĩa makaa no kĩteithie. Kĩthagi kĩa baridi kĩtarĩ na stima gĩtũmaga hewa na maaĩ. [7]" },
        { title: "Rora o mũthenya", text: "Rora kreti o mũthenya. Ũndie kana ũgawane nyanya iria ciĩrĩtĩre mbere. Ondoa haraka iria ciotĩtĩre nĩguĩ ndũharĩkia iria ingĩ. [6]" }
      ],
      tip: "Tũma kreti na upole. Ndũikare igũrũ wayo na ndũiyangũre. [6]"
    }
  },
  strings: {
    meta: {
      title: "Mavuno — kũuma, kũiga na kũgawana irio",
      desc: "Ũtaaro wa bũrũri bila intaneti wa kũuma na kũiga mbembe na nyanya, ubao wa thogora wa ndunyu, na ubao wa irio kĩrĩũ. Kũrĩ wakulima a mbembe na nyanya Kenya."
    },
    skip: "Thiĩ kũrĩ maũndũ",
    brandTagline: "Mbembe na nyanya · Kenya",
    offlineReady: "Ĩĩ tayari bila intaneti",
    offline: "Gũtirĩ intaneti",
    offlineBanner: "Gũtirĩ intaneti. Mavuno nĩ ĩho.",
    langGroup: "Thuura rũthiomi",
    navGroup: "Ihĩndĩ",
    nav: { guide: "Ũtaaro", prices: "Thogora", surplus: "Kĩrĩũ", sources: "Mĩthomo" },
    install: {
      title: "Weka Mavuno kũrĩ thimũ yaku",
      hint: "Menyu-inĩ ya kivinjari, gusa Ongeza kũrĩ skrini ya mbere.",
      button: "Weka programu",
      help: "Iga programu ĩĩ",
      installedTitle: "Mavuno nĩ ĩtayarĩire thimũ-inĩ yaku",
      installedHint: "Ĩfungũre Mavuno kũrĩ skrini ya mbere. Nĩĩrutĩra bila intaneti."
    },
    guide: {
      title: "Uma na ige irio",
      lead: "Hatua cia mbembe na nyanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtĩre.",
      note: "Hatua cia mbembe na nyanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtĩre. Mavuno gũtirĩ mbeeca. Gũtirĩ kũingĩra. Gũtirĩ kũũmĩrĩra. Thogora na maandĩko nĩ ikaga thimũ-inĩ ĩĩ.",
      tipLabel: "Kĩririkania"
    },
    textSize: {
      label: "Ũnene wa maandĩko",
      tap: "Gusa kũhĩndũra",
      changed: "Ũnene wa maandĩko: {size}",
      normal: "Wa kawaida",
      large: "Mũnene",
      xlarge: "Mũnene mũno"
    },
    sources: {
      title: "Mĩthomo",
      lead: "Kila namba ndani ya Mavuno ĩtoka kũrĩ mĩthomo ĩĩ. Ithangĩ ithurũrĩka nyaraka cia mbere, nyingĩ cia Gĩthungũ.",
      note: "Mĩtwe ya nyaraka ĩbaki rũthiomi rwayo. Namba cia “takriban” nĩ cia kũgayania.",
      open: "Fungura chanzo",
      cite: "Rora chanzo {n}"
    },
    crops: { maize: "Mbembe", tomato: "Nyanya" },
    units: { kg: "Kilo 1", bag90: "Kĩondo kĩa kilo 90", crate: "Kreti 1", bucket: "Ndoo 1" },
    unitPrice: { kg: "kwa kilo 1", bag90: "kwa kĩondo kĩa kilo 90", crate: "kwa kreti", bucket: "kwa ndoo" },
    prices: {
      title: "Ubao wa thogora wa ndunyu",
      lead: "Andĩka thogora wa ũmũthĩ. Rora ũrĩa thogora ihĩndũkaga mĩthenya-inĩ.",
      disclaimer: "Thogora ici ciandĩkĩtĩre nĩ andũ thimũ-inĩ ĩĩ. Ti thogora cia mbere kana cia ndunyu ĩyo.",
      formTitle: "Ongerera thogora wa ũmũthĩ",
      cropLabel: "Thuura irio",
      unitLabel: "Thogora wa kĩigana gĩkĩ?",
      marketLabel: "Rĩĩtwa rĩa ndunyu",
      marketPh: "Kwa ngerekano: Nakuru",
      priceLabel: "Thogora kwa KSh",
      pricePh: "Kwa ngerekano: 4500",
      unitHelp: "Kreti kana ndoo no ithiĩ ũnene ũngĩ. Ũmanya ũnene, andĩka haha thĩ. Tumia ũnene ũmwe o rĩrĩa ũlinganĩthia thogora.",
      sizeLabel: "Ũnene wa kreti kana ndoo (si lazima)",
      sizePh: "Kwa ngerekano: kreti ĩmwe kilo 20",
      sizeHelp: "Tumia ciugo ciaku. Gũtirĩ bata gũpima.",
      sizeShown: "Ũnene: {size}",
      dateToggle: "Hĩndũra tarĩki (si lazima)",
      dateLabel: "Tarĩki",
      save: "Iga thogora",
      saved: "Thogora nĩ ũigĩtĩre thimũ-inĩ ĩĩ.",
      updatedToday: "Thogora wa ũmũthĩ wa ndunyu ĩĩ nĩ ũhĩndũrĩtĩre.",
      listTitle: "Thogora iria ciigĩtĩre thimũ-inĩ ĩĩ",
      emptyTitle: "Gũtirĩ thogora rĩu.",
      emptyBody: "Ongerera thogora wa mbere haha igũrũ. Nĩũkaga thimũ-inĩ ĩĩ.",
      first: "Thogora ũmwe tu wa ndunyu ĩĩ. Ongerera wa mũthenya ũngĩ kũona hĩndũka.",
      up: "Ĩrĩ ĩgũrũku na {amount} kuuma {date}",
      down: "Ĩrĩ thĩ na {amount} kuuma {date}",
      same: "Gũtirĩ hĩndũka kuuma {date}",
      earlier: "Mbere: {price} tarĩki {date}",
      updated: "Ĩhĩndũrĩtĩre: {date}",
      history: "Thogora cia mbere ({n})",
      hideHistory: "Hitha thogora cia mbere",
      delete: "Thĩnia",
      confirmDelete: "Thĩnia thogora ũyũ?",
      deleted: "Thogora nĩ ũthinĩtĩre.",
      errMarket: "Andĩka rĩĩtwa rĩa ndunyu.",
      errPrice: "Andĩka thogora kwa KSh.",
      errPriceNumber: "Andĩka thogora na namba tu, ta 4500.",
      errPriceHigh: "Andĩka thogora ũrĩ thĩ ya KSh 1,000,000.",
      errDate: "Andĩka tarĩki ĩrĩĩ wega. Ti ya mahĩndĩ ma mbere.",
      savedFail: "Gũtirĩ kũiga thimũ-inĩ ĩĩ. Rora mĩhĩnga ya kũiga ya kivinjari."
    },
    surplus: {
      title: "Ubao wa irio kĩrĩũ",
      lead: "Andĩka irio iria ciigĩrĩire nĩguĩ shule, kĩũngũ kana jirani akũhũrĩre.",
      note: "Gũtirĩ akaunti ĩbatarĩka. Maandĩko nĩ ikaga thimũ-inĩ ĩĩ. Gawana mũtaratara nĩguĩ andũ angĩ maone.",
      formTitle: "Andĩka irio iria ciigĩrĩire",
      foodLabel: "Irio ĩrĩkĩ?",
      foodPh: "Kwa ngerekano: nyanya",
      qtyLabel: "Kĩigana gĩkĩ?",
      qtyPh: "Kwa ngerekano: kreti 3",
      placeLabel: "Kũ?",
      placePh: "Kwa ngerekano: Kawangware",
      phoneLabel: "Namba ya thimũ",
      phonePh: "Kwa ngerekano: 0712 345 678",
      phoneHelp: "Andũ nĩ makona namba ĩĩ na makũhũrĩra kana matangĩre SMS.",
      contactLabel: "Rĩĩtwa rĩa mũndũ (si lazima)",
      contactPh: "Kwa ngerekano: Mary",
      pickupLabel: "Ĩthaa rĩa gũtora (si lazima)",
      pickupPh: "Kwa ngerekano: ũmũthĩ mbere ya saa 12 hwaĩ-inĩ",
      post: "Andĩka irio",
      postedStatus: "Irio ciandĩkĩtĩre thimũ-inĩ ĩĩ.",
      listTitle: "Irio cia kũgawana",
      emptyTitle: "Gũtirĩ irio ciandĩkĩtĩre.",
      emptyBody: "Ũandĩka irio, nĩcionekanaga haha nginya ũciikĩre atĩ ciatoretwo kana ũcithĩnie.",
      emptyAvailableTitle: "Gũtirĩ irio ciĩho rĩu.",
      emptyAvailableBody: "Irio iria ciatoretwo nĩ cihithĩtĩre. Gusa “Onyesha iria ciatoretwo” kũciona.",
      call: "Hũrĩra",
      sms: "SMS",
      callAria: "Hũrĩra {phone}",
      smsAria: "Tũma SMS kũrĩ {phone}",
      remove: "Ondoa",
      confirmRemove: "Ondoa maandĩko maya?",
      removed: "Maandĩko nĩ maondorĩtĩre.",
      postedOn: "Ciandĩkĩtĩre {date}",
      contactLine: "Rĩĩtwa: {name}",
      pickupLine: "Gũtora: {time}",
      stillAvailable: "Nĩ ĩho",
      collectedBadge: "Nĩ ĩtoretwo",
      markCollected: "Ĩka ta ĩtoretwo",
      markAvailable: "Ĩka ta ĩrĩho",
      markedCollected: "Nĩ ĩkĩrĩtĩre ta ĩtoretwo. Nĩ ĩhithĩtĩre rĩu.",
      markedAvailable: "Nĩ ĩkĩrĩtĩre ta ĩrĩho.",
      showCollected: "Onyesha iria ciatoretwo ({n})",
      hideCollected: "Hitha iria ciatoretwo ({n})",
      sharedTag: "Ĩtũmĩĩre kũrĩ we",
      sharedBanner: "Ĩtũmĩĩre kũrĩ we. Iria ciĩ na rangi ya bluu nĩ cia mũndũ ũngĩ.",
      showForm: "Andĩka irio ciaku iria ciigĩrĩire",
      shareList: "Gawana mũtaratara wothe",
      smsList: "Tũma mũtaratara wothe na SMS",
      shareHelp: "Ibutũni ici nĩ igawana irio iria ciĩho tu, ti iria ciatoretwo kana maandĩko ĩmwe. Mũndũ wothe ũrĩ na kiungo no aone namba cia thimũ.",
      shareCopied: "Kiungo kĩa mũtaratara nĩ kĩnakĩrĩtĩre. Kĩtũme kũrĩ mũndũ ũrĩ na ũrũmĩrĩri.",
      listTextCopied: "Mũtaratara wa irio nĩ ũnakĩrĩtĩre. Ũtũme kũrĩ mũndũ ũrĩ na ũrũmĩrĩri.",
      shareFailed: "Gũtirĩ kũgawana. Gerera rĩngĩ.",
      nothingToShare: "Andĩka irio mbere.",
      nothingAvailable: "Gũtirĩ irio ciĩho cia kũgawana.",
      imported: "Irio ciongerĩtĩre kuuma kũrĩ mũtaratara ũgawainĩtĩre: {n}",
      importInvalid: "Kiungo kĩĩ kĩa mũtaratara ti kĩrĩĩ wega.",
      shareTitle: "Mavuno — irio cia kũgawana",
      shareText: "Irio cia kũgawana kũrĩ Mavuno:",
      smsIntro: "Irio cia kũgawana (Mavuno):",
      smsPostPrefix: "Ũhoro, ndona maandĩko maku kũrĩ Mavuno:",
      errFood: "Andĩka irio.",
      errQty: "Andĩka kĩigana.",
      errPlace: "Andĩka kũ.",
      errPhone: "Andĩka namba ya thimũ ĩrĩ na namba 7 nginya 15.",
      savedFail: "Gũtirĩ kũiga thimũ-inĩ ĩĩ. Rora mĩhĩnga ya kũiga ya kivinjari."
    },
    save: {
      title: "Iga programu ĩĩ",
      lead: "Njĩra igĩrĩ cia kũiga Mavuno thimũ-inĩ yaku. Ici ikoragwo bila intaneti thutha wa kũfungurwo mbere.",
      installTitle: "1. Weka Mavuno kũrĩ skrini ya mbere",
      step1: "Fungura Mavuno kũrĩ Chrome thimũ-inĩ yaku.",
      step2: "Gusa nukta ithatũ igũrũ kũrĩ gũthĩ.",
      step3: "Gusa “Ongeza kũrĩ skrini ya mbere” kana “Weka programu”.",
      step4: "Gusa “Weka” kana “Ongeza”. Alama ya Mavuno nĩĩonekanaga kũrĩ skrini ya mbere.",
      step5: "Ĩfungũre kuuma kũrĩ skrini ya mbere. Nĩĩrutĩra bila intaneti.",
      iphone: "Kũrĩ iPhone: gusa Shiriki, kisha “Ongeza kũrĩ skrini ya mbere”.",
      fileTitle: "2. Iga Mavuno ta faili thimũ-inĩ yaku",
      fileStep1: "Gusa ibutũ rĩa mbere rĩa kũpakua haha thĩ kũrĩ faili ĩmwe. Nĩ faili ĩmwe ĩrĩ na programu yothe.",
      fileStep2: "Ĩige kũrĩ Faili kana Vipakuliwa. Ndũĩthĩnie.",
      fileStep3: "Fungura faili. Thimũ ĩkĩũria, thuura Chrome kana kivinjari kĩngĩ.",
      fileStep4: "Mavuno nĩĩfungũkaga bila intaneti. Kũgawana, tũma faili kũrĩ mũndũ ũngĩ na Bluetooth kana WhatsApp.",
      downloadHtml: "Pakua Mavuno bila intaneti (faili ĩmwe)",
      downloadApk: "Pakua programu ya Android (APK)",
      apkHelp: "APK nĩ ya thimũ cia Android. Thimũ ĩkĩũria, ruhusia “Weka programu isiyojulikana” kũrĩ kivinjari chaku. Faili ĩmwe ĩrĩ igũrũ nĩĩrutĩra kũrĩ thimũ nyingĩ.",
      fileNote: "Ũrutĩra nakala ya faili ĩmwe ya Mavuno. Ĩige kũrĩ Faili. Tũma faili ĩĩ kũgawana na mũndũ ũngĩ.",
      back: "Rudi kũrĩ ũtaaro",
      open: "Ũrĩa wa kũiga programu ĩĩ"
    },
    common: {
      storageError: "Gũtirĩ kũiga thimũ-inĩ ĩĩ. Rora mĩhĩnga ya kũiga ya kivinjari.",
      close: "Funga"
    },
    welcome: {
      title: "Karibu Mavuno",
      point1: "Uma na ige mbembe na nyanya wega.",
      point2: "Andĩka thogora cia ndunyu na ũrone hĩndũka.",
      point3: "Gawana irio iria ciigĩrĩire na andũ arĩa barĩ haũ.",
      choose: "Thuura rũthiomi rwaku",
      start: "Ambĩrĩria kũrũtĩra Mavuno",
      note: "Gũtirĩ mbeeca. Ĩrutĩra bila intaneti. Gũtirĩ kũingĩra."
    },
    langPicker: { current: "Rũthiomi: {lang}. Gusa kũhĩndũra." }
  }
};

EXTRA_PACKS.luo = {
  months: null,
  sources: [
    "Kiwango mar pi 13%; chod e turubai; yar oduma e tabaka achiel; lok saa achiel achiel; geng’ koth gi umande.",
    "Kay ka osetie; chod nyaka chini ya 13%; kik ichod e lowo kata lami; ng’ud cham mondo ipe ka oseke.",
    "E temo mar Kenya, mifuko mar hermetic mofung maber norito oduma nyaka higa achiel.",
    "Ka oduma ok chod nyaka ndalo mokalo 10 nyaka 15 mondo pi oket chini ya 18%, ukungu nyalo pudo.",
    "Kinde nyanya nyalo kaa e kar baridi; kilo 20 nyaka 25 e kreti mar chiro machiegni kata mar taon.",
    "Kinde kay gi saa mar kay; kivuli apiyo; yier e mesa; tiy gi kreti mar plastik mategno; kik ibed ewi kreti.",
    "Kay mapok okinyi; kan e kar baridi, kivuli kendo man gi yamo; kar kano mabaro mar makaa gi mar baridi maonge stima.",
    "Kay mapok okinyi; kan olemb e kar baridi, kivuli kendo man gi yamo.",
    "Nonro mokwongo: 80.8% jopur e Kenya masawa nochodo oduma e chieng’ kuom ndalo mokalo 6."
  ],
  guide: {
    maize: {
      eyebrow: "Oduma",
      title: "Oduma: chod maber, kae to kan",
      lead: "Oduma ma nigi pi nyalo kido yath miluongo aflatoxin. Chod oduma maber kapok ikano.",
      quickLabel: "Oduma chodi e ndalo adi?",
      quickAnswer: "Jopur mang’eny e nonro nochodo oduma e chieng’ kuom ndalo mokalo 6. [9]",
      quick: "Chode chieng’ lokore kuom kor tieng’ gi pi manie oduma. Onge namba achiel mar ndalo. Oduma oikore ka nigi pi 13% kata tin. [1] Onge pim? Ng’ud cham. Oduma moseke en ngumu kendo ng’ado gi tieng’ matek. [2]",
      steps: [
        { title: "Kay oduma ka osetie", text: "Kay oduma ka osetie. Kik iwe e puodho. [2]" },
        { title: "Chod e turubai maler", text: "Chod oduma e turubai maler, mkeka kata ot saruji. Kik ichode e lowo kata lami. Nitie lowo gi ukungu. [1][2]" },
        { title: "Yar mang’eny kendo ilok", text: "Yar oduma e tabaka achiel. Lok oduma saa achiel achiel e chieng’. Kuom oduma mosek, lok nyadi mang’eny e odiechieng. [1]" },
        { title: "Geng’ koth gi le", text: "Um oduma ka koth chwe. Um kata kel e ot gotieno mondo umande kik onyool. Geng’ gwen, diel gi winy. [1]" },
        { title: "Pim ka oseke", text: "Tiy gi pim mar pi ka initie. Gi lwet maler, ng’ud cham. Oduma moseke en ngumu kendo ng’ado gi tieng’ matek. Oduma ma nigi pi en ng’ol kendo mak e dak. [2]" },
        { title: "Kik iwe sare gi pi", text: "Ka pi odong’ malo 18% kuom ndalo mokalo 10 nyaka 15, ukungu nyalo pudo. [4] Chode moloyo kata penj konyruok." },
        { title: "Kan oduma moseke e mifuko mofung", text: "Ket oduma moseke e mifuko maler mar hermetic (mifuko ma ok ogweyo yamo) kata silo mar chuma. Fung maber. E temo mar Kenya, mifuko mar hermetic mofung maber norito oduma nyaka higa achiel. [3] Kan ot maler, motwo kendo man gi yamo." }
      ],
      tip: "Ukungu nyalo miyo yath miluongo aflatoxin. [2] Chod oduma maber kapok ifungo e mfuko."
    },
    tomato: {
      eyebrow: "Nyanya",
      title: "Nyanya: kan e kuonde mabaro kendo man gi kivuli",
      lead: "Nyanya kethore apiyo. Kik iyware matek. Kan e kuonde mabaro kendo yor chieng’.",
      quickLabel: "Nyanya nyalo kaa ndalo adi?",
      quickAnswer: "Nyanya mosek nyalo kaa ndalo 4 nyaka 7 e kuonde mabaro. [5]",
      quick: "FAO wacho ni ma en e 13 nyaka 15°C. Nyanya mag rangi girini motho nyalo kaa nyaka juma 2 e 18 nyaka 20°C. [5] Puodho mang’eny onge kar kano mabaro. Ngato nyanya mosek apiyo.",
      steps: [
        { title: "Kay mapok okinyi", text: "Kay nyanya mapok okinyi kata kinde mabor. Ket e kivuli apiyo. [6][7][8]" },
        { title: "Kay e kinde maber", text: "Kuom chiro mabor, kay nyanya mag girini motho kata mochako nyek. Kuom chiro machiegni, kay mag rangi pink kata nyek mategno. Kik ikay olemb ma pok otho. [6]" },
        { title: "Yier e mesa maler", text: "Yier nyanya e mesa maler, ok e lowo. Gol olemb moket, mopwodhi, mopasore kata mool. We mag osetop e mabor gi nyanya mabeyo. [6]" },
        { title: "Ket e kreti mategno", text: "Tiy gi kreti mar plastik maler kendo mategno. Kik itiy gi gunia kata net. Kuom chiro machiegni kata mar taon, kik iket moloyo kilo 20 nyaka 25 e kreti. [5][6]" },
        { title: "Kan e kuonde mabaro", text: "Ket kreti e kuonde mabaro, man gi kivuli kendo man gi yamo. Kar kano mabaro mar makaa nyalo konyo. Kar kano mabaro maonge stima tiyo gi yamo gi pi. [7]" },
        { title: "Ne ndiechieng’ duto", text: "Ne kreti ndiechieng’ duto. Ngato kata pog nyanya mosek mokwongo. Gol apiyo olemb mool mondo kik oketh nyanya mokalo. [6]" }
      ],
      tip: "Tiy gi kreti amol. Kik ibed ewi kreti kendo kik iwite piny. [6]"
    }
  },
  strings: {
    meta: {
      title: "Mavuno — chodo, kano kendo pogo chiemo",
      desc: "Muma maonge intaneti mar chodo kendo kano oduma gi nyanya, bao mar nengo mag chiro, kod bao mar chiemo mokalo. Kuom jopur mag oduma gi nyanya e Kenya."
    },
    skip: "Dhi e weche",
    brandTagline: "Oduma gi nyanya · Kenya",
    offlineReady: "Oikore maonge intaneti",
    offline: "Onge intaneti",
    offlineBanner: "Onge intaneti. Mavuno pod tiyo.",
    langGroup: "Yier dhok",
    navGroup: "Kuonde",
    nav: { guide: "Pwonjo", prices: "Nengo", surplus: "Chiemo", sources: "Kuma" },
    install: {
      title: "Ket Mavuno e simu mari",
      hint: "E menu mar kivinjari, go “Med e screen mokwongo”.",
      button: "Ket program",
      help: "Kan program ma",
      installedTitle: "Mavuno oikore e simu mari",
      installedHint: "Fung Mavuno koa e screen mokwongo. Tiyo maonge intaneti."
    },
    guide: {
      title: "Chod kendo kan chiemo",
      lead: "Kuonde matin kuom oduma gi nyanya. Namba moro amora oa kuom kuma mondiki.",
      note: "Kuonde matin kuom oduma gi nyanya. Namba moro amora oa kuom kuma mondiki. Mavuno en nono. Onge donjo. Onge luwo. Nengo gi weche odong’ e simu ma.",
      tipLabel: "Par"
    },
    textSize: {
      label: "Kido mar ndiko",
      tap: "Molo mondo ilok",
      changed: "Kido mar ndiko: {size}",
      normal: "Kawaida",
      large: "Duong’",
      xlarge: "Duong’ moloyo"
    },
    sources: {
      title: "Kuma",
      lead: "Namba moro amora e Mavuno oa kuom kuma ma. Links yawongo dokumente mokwongo, mathothi kuom Kiingereza.",
      note: "Tik mag dokumente odong’ e dhok mokwongo. Namba mokwondiki “takriban” ok ng’adi ler.",
      open: "Fungu kuma",
      cite: "Ne kuma {n}"
    },
    crops: { maize: "Oduma", tomato: "Nyanya" },
    units: { kg: "Kilo 1", bag90: "Gunia mar kilo 90", crate: "Kreti 1", bucket: "Ndoo 1" },
    unitPrice: { kg: "kuom kilo 1", bag90: "kuom gunia mar kilo 90", crate: "kuom kreti", bucket: "kuom ndoo" },
    prices: {
      title: "Bao mar nengo mag chiro",
      lead: "Ndik nengo mar kawuono. Ne kaka nengo lokore kuom ndalo.",
      disclaimer: "Nengo ma jondiki gi ji e simu ma. Ok gin nengo mar sirkal kata nengo manyiso chiro sani.",
      formTitle: "Med nengo mar kawuono",
      cropLabel: "Yier chiemo",
      unitLabel: "Nengo kuom adi?",
      marketLabel: "Nying chiro",
      marketPh: "Kuom ranyisi: Nakuru",
      priceLabel: "Nengo e KSh",
      pricePh: "Kuom ranyisi: 4500",
      unitHelp: "Kreti kata ndoo nyalo bedo gi kido mopogore. Ango kido, ndike piny kae. Tiy gi kido achiel seche duto ma ilingon nengo.",
      sizeLabel: "Kido mar kreti kata ndoo (ok ochun)",
      sizePh: "Kuom ranyisi: kreti achiel kilo 20",
      sizeHelp: "Tiy gi weche mari. Onge ketho pimo.",
      sizeShown: "Kido: {size}",
      dateToggle: "Lok odiechieng (kata ok)",
      dateLabel: "Odiechieng",
      save: "Kan nengo",
      saved: "Nengo okane e simu ma.",
      updatedToday: "Nengo mar kawuono kuom chiro ma olokore.",
      listTitle: "Nengo mokane e simu ma",
      emptyTitle: "Pod onge nengo.",
      emptyBody: "Med nengo mokwongo ewi. Odong’ e simu ma.",
      first: "Nengo achiel kende kuom chiro ma. Med nengo mar odiechieng machielo mondo ine lokruok.",
      up: "Okalo malo {amount} chakre {date}",
      down: "Olor piny {amount} chakre {date}",
      same: "Onge lokruok chakre {date}",
      earlier: "Mokwongo: {price} e {date}",
      updated: "Ookan e: {date}",
      history: "Nengo mokwongo ({n})",
      hideHistory: "Pando nengo mokwongo",
      delete: "Golo",
      confirmDelete: "Golo nengo ma?",
      deleted: "Nengo ogol e.",
      errMarket: "Ndik nying chiro.",
      errPrice: "Ndik nengo e KSh.",
      errPriceNumber: "Ndik nengo gi namba kende, mana 4500.",
      errPriceHigh: "Ndik nengo matin ni KSh 1,000,000.",
      errDate: "Ndik odiechieng maber. Ok nyal bedo mar bangi.",
      savedFail: "Ok onyal kano e simu ma. Ne seting mar kano mar kivinjari."
    },
    surplus: {
      title: "Bao mar chiemo mokalo",
      lead: "Ndik chiemo mokalo mondo skul, charity kata jirani oluong.",
      note: "Onge akaunti. Weche odong’ e simu ma. Pog list mondo jomoko one.",
      formTitle: "Ndik chiemo mokalo",
      foodLabel: "Chiemo mane?",
      foodPh: "Kuom ranyisi: nyanya",
      qtyLabel: "Adi?",
      qtyPh: "Kuom ranyisi: kreti 3",
      placeLabel: "Kure?",
      placePh: "Kuom ranyisi: Kawangware",
      phoneLabel: "Namba mar simu",
      phonePh: "Kuom ranyisi: 0712 345 678",
      phoneHelp: "Ji nobi ne namba ma kendo oluong kata otim SMS.",
      contactLabel: "Nying ng’at (kata ok)",
      contactPh: "Kuom ranyisi: Mary",
      pickupLabel: "Saa mar kawo (kata ok)",
      pickupPh: "Kuom ranyisi: kawuono kapok saa 12 mar odhiambo",
      post: "Ndik chiemo",
      postedStatus: "Chiemo ondiki e simu ma.",
      listTitle: "Chiemo mar pogo",
      emptyTitle: "Pod onge chiemo mondiki.",
      emptyBody: "Ka indiko chiemo, ninywol e kae nyaka inyis ni osekaw kata igolo.",
      emptyAvailableTitle: "Sani onge chiemo.",
      emptyAvailableBody: "Chiemo mokaw opandi. Go “Nyis mokaw” mondo ine.",
      call: "Luong",
      sms: "SMS",
      callAria: "Luong {phone}",
      smsAria: "Or SMS ne {phone}",
      remove: "Golo",
      confirmRemove: "Golo weche ma?",
      removed: "Weche ogol e.",
      postedOn: "Ondiki {date}",
      contactLine: "Nying: {name}",
      pickupLine: "Kawo: {time}",
      stillAvailable: "Pod inyalo nwang’e",
      collectedBadge: "Osekaw",
      markCollected: "Nyis ni osekaw",
      markAvailable: "Nyis ni pod inyalo nwang’e",
      markedCollected: "Oonyis ni osekaw. Opandi sani.",
      markedAvailable: "Oonyis ni pod inyalo nwang’e.",
      showCollected: "Nyis mokaw ({n})",
      hideCollected: "Pand mokaw ({n})",
      sharedTag: "Oor ni in",
      sharedBanner: "Oor ni in. Mag gi rangi bluu oa kuom ng’ato machielo.",
      showForm: "Ndik chiemo mari mokalo",
      shareList: "Pog list duto",
      smsList: "Or list duto gi SMS",
      shareHelp: "Buton ma pogo chiemo manie kende, ok chiemo mokaw kata post achiel. Ng’ato amora man gi link nyalo neno namba mag simu.",
      shareCopied: "Link mar list onak. Ore ne ng’ato ma igen.",
      listTextCopied: "List mar chiemo onak. Ore ne ng’ato ma igen.",
      shareFailed: "Ok onyal pogo. Tem kendo.",
      nothingToShare: "Dik chiemo mokwongo.",
      nothingAvailable: "Onge chiemo mar pogo.",
      imported: "Chiemo momed kuom list mopog: {n}",
      importInvalid: "Link mar list ma ok kare.",
      shareTitle: "Mavuno — chiemo mar pogo",
      shareText: "Chiemo mar pogo e Mavuno:",
      smsIntro: "Chiemo mar pogo (Mavuno):",
      smsPostPrefix: "Misawa, aneno post mari e Mavuno:",
      errFood: "Ndik chiemo.",
      errQty: "Ndik adi.",
      errPlace: "Ndik kure.",
      errPhone: "Ndik namba mar simu ma nigi namba 7 nyaka 15.",
      savedFail: "Ok onyal kano e simu ma. Ne seting mar kano mar kivinjari."
    },
    save: {
      title: "Kan program ma",
      lead: "Yore ariyo mar kano Mavuno e simu mari. Giduto tiyo maonge intaneti bang’ fungruok mokwongo.",
      installTitle: "1. Ket Mavuno e screen mokwongo",
      step1: "Fung Mavuno e Chrome e simu mari.",
      step2: "Go doto adek ewi korachwich.",
      step3: "Go “Med e screen mokwongo” kata “Ket program”.",
      step4: "Go “Ket” kata “Med”. Ranyisi mar Mavuno ninywol e screen mokwongo.",
      step5: "Fung koa e screen mokwongo. Tiyo maonge intaneti.",
      iphone: "E iPhone: go Share, kae to “Med e screen mokwongo”.",
      fileTitle: "2. Kan Mavuno kaka fail e simu mari",
      fileStep1: "Go buton mokwongo mar download piny kae kuom fail achiel. En fail achiel ma nigi program duto.",
      fileStep2: "Kane e Files kata Downloads. Kik golo.",
      fileStep3: "Fung fail. Ka simu penji, yier Chrome kata browser machielo.",
      fileStep4: "Mavuno yawore maonge intaneti. Mondo ipog, or fail ne ng’ato machielo gi Bluetooth kata WhatsApp.",
      downloadHtml: "Download Mavuno maonge intaneti (fail achiel)",
      downloadApk: "Download program mar Android (APK)",
      apkHelp: "APK en mar simu Android. Ka simu penji, yie “Ket program ma ok ing’eyo” ne browser mari. Fail achiel man malo tiyo gi simu mang’eny.",
      fileNote: "Itiyo gi nakala mar fail achiel mar Mavuno. Kane fail ma e Files. Or fail ma achiel ma mondo ipog.",
      back: "Dog e pwonjo",
      open: "Kaka ikano program ma"
    },
    common: {
      storageError: "Ok onyal kano e simu ma. Ne seting mar kano mar kivinjari.",
      close: "Lor"
    },
    welcome: {
      title: "Misawa, in e Mavuno",
      point1: "Chod kendo kan oduma gi nyanya maber.",
      point2: "Ndik nengo mag chiro kendo ine lokruok.",
      point3: "Pog chiemo mokalo gi ji machiegni in.",
      choose: "Yier dhok mari",
      start: "Chak tiyo gi Mavuno",
      note: "En nono. Tiyo maonge intaneti. Onge donjo."
    },
    langPicker: { current: "Dhok: {lang}. Go mondo ilok." }
  }
};

EXTRA_PACKS.kam = {
  months: null,
  sources: [
    "Kiwango cha kiwũ 13%; uma kũrĩ tulubai; tandaza mbemba tabaka-inĩ ĩmwe; hĩndũla o ĩthaa; gĩtĩlia mbua na umande.",
    "Uma mbemba ĩlĩ tayali; uma nginya thĩ ya 13%; ndũume thĩ ya gĩthaka kana lami; ngatia punje kũpima ũmĩte.",
    "Kũrĩ jaribio lĩa Kenya, magunia ma hermetic mafungĩtwe nzeo nĩmalindĩtwe mbemba nginya mwaka ũmwe.",
    "Mbemba ĩkĩtĩkĩla mĩthenya 10 nginya 15 ĩlĩ na kiwũ kũlĩtũkĩla 18%, ukungu nĩũngĩota.",
    "Ĩvinda inyaanya nĩsĩkaaga handũ ha balidi; kilo 20 nginya 25 kreti-inĩ kũrĩ ndunyu ya haũ kana ya mũji.",
    "Hatua na ĩthaa ya kũchuma; kĩvuli ĩvinda ĩmwe; chambua kũrĩ mesa; tũmĩa kreti ngumu sya plastiki; ndũĩkale igũlũ ya kreti.",
    "Chuma tene; ĩka handũ ha balidi, kĩvuli na hewa; kĩthagi kĩa balidi kĩa makaa na kĩtaĩ na stima.",
    "Chuma tene; ĩka matunda handũ ha balidi, kĩvuli na hewa.",
    "Ũthomi wa mbeli: 80.8% ya amĩmi kũrĩ Kenya ya mashaliki nĩmaumaga mbemba rĩũa-inĩ kũlĩtũkĩla mĩthenya 6."
  ],
  guide: {
    maize: {
      eyebrow: "Mbemba",
      title: "Mbemba: uma nzeo, kisha ĩke",
      lead: "Mbemba ĩlĩ na kiwũ nĩĩngĩota sumu ĩĩtawa aflatoxin. Uma mbemba nzeo mbeli ya kũĩka.",
      quickLabel: "Mĩthenya ĩĩngĩ kũuma mbemba?",
      quickAnswer: "Amĩmi alingĩ kũrĩ ũthomi nĩmaumaga mbemba rĩũa-inĩ kũlĩtũkĩla mĩthenya 6. [9]",
      quick: "Ĩvinda ya kũuma nĩĩhĩndũkaga na hali ya hewa na kiwũ kĩa mbemba. Gũtirĩ namba ya mĩthenya ĩmwe. Mbemba nĩĩtayalĩle ĩlĩ na kiwũ 13% kana thĩ. [1] Gũtirĩ kĩpimo? Ngatia punje. Mbemba ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩlĩũku. [2]",
      steps: [
        { title: "Uma mbemba ĩlĩ tayali", text: "Uma mbemba rĩrĩa ĩlĩ tayali. Ndũĩtigale mũnda-inĩ. [2]" },
        { title: "Uma kũrĩ tulubai thelu", text: "Weka mbemba kũrĩ tulubai thelu, mkeka kana sakafu ya saruji. Ndũĩume thĩ ya gĩthaka kana lami. Kũrĩ ũru na ukungu. [1][2]" },
        { title: "Tandaza na ũhĩndũle", text: "Tandaza mbemba tabaka-inĩ ĩmwe. Hĩndũla mbemba takliban o ĩthaa ĩmwe rĩũa-inĩ. Hĩndũla mbemba mĩthenya-inĩ yothe. [1]" },
        { title: "Funika mbemba", text: "Funika mbemba mbua ĩkĩgũa. Funika kana ĩingĩle thĩinĩ ũtukũ nĩguo umande ndũĩnyũlĩle. Tiga nguku, mbũi na ndege. [1]" },
        { title: "Pima kana ĩmĩte", text: "Tũmĩa kĩpimo kĩa kiwũ ũlĩ nakĩo. Na moko mathelu, ngatia punje. Mbemba ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩlĩũku. Mbemba ĩlĩ na kiwũ nĩ nyoloku na nĩĩshikaga meno. [2]" },
        { title: "Ndũĩtigale na kiwũ", text: "Kiwũ kĩkĩlĩtũkĩla 18% kũlĩtũkĩla mĩthenya 10 nginya 15, ukungu nĩũngĩota. [4] Ĩume ĩmĩte mũno kana ũũlie ũteithio." },
        { title: "Ĩka mbemba ĩmĩte na ĩfunĩtwe", text: "Weka mbemba ĩmĩte biũ kũrĩ magunia mathelu ma hermetic (matatũlĩtie hewa) kana silo sya chuma. Mafunge nzeo. Kũrĩ jaribio lĩa Kenya, magunia ma hermetic mafungĩtwe nzeo nĩmalindĩtwe mbemba nginya mwaka ũmwe. [3] Ĩka mbemba handũ thelu, hamĩte na halĩ na hewa." }
      ],
      tip: "Ukungu nĩũngĩtoa sumu ĩĩtawa aflatoxin. [2] Uma mbemba nzeo mbeli ya kũifunga kyondo-inĩ."
    },
    tomato: {
      eyebrow: "Inyaanya",
      title: "Inyaanya: ĩke handũ ha balidi na halĩ na riũa",
      lead: "Inyaanya nĩsĩhalĩkaga halaka. Ĩke handũ ha balidi na halĩ na riũa.",
      quickLabel: "Inyaanya nĩsĩkaa mĩthenya ĩĩngĩ?",
      quickAnswer: "Inyaanya isaĩlĩtwe nĩsĩkaa mĩthenya 4 nginya 7 handũ ha balidi. [5]",
      quick: "FAO nĩĩtigana atĩ ĩĩ nĩ kũrĩ 13 nginya 15°C. Inyaanya isa kĩlũ isaĩlĩtwe nĩsĩkaa nginya wiki 2 kũrĩ 18 nginya 20°C. [5] Mũnda mwingĩ gũtirĩ handũ ha balidi. Ndĩa kana ũgawane inyaanya isaĩlĩtwe halaka.",
      steps: [
        { title: "Chuma tene", text: "Chuma inyaanya tene kana ĩthaa ya balidi ya mũthenya. Ĩke kĩvuli ĩvinda ĩmwe. [6][7][8]" },
        { title: "Chuma inyaanya isaĩlĩtwe", text: "Kũrĩ ndunyu ĩlĩ kũlaya, chuma inyaanya isa kĩlũ isaĩlĩtwe. Kũrĩ ndunyu ĩlĩ vakuvĩ, chuma isa syĩ na rangi ya pinki kana nyekundu ngumu. Ndũchume matunda mataĩ tayali. [6]" },
        { title: "Chambua kũrĩ mesa thelu", text: "Chambua inyaanya kũrĩ mesa thelu, ti thĩ. Ondoa isa syakatĩtwe, syahĩtĩtwe, syapasũkĩtwe kana syoola. Ĩka isa syahĩtĩtwe kũlaya na inyaanya nzeo. [6]" },
        { title: "Pakia kũrĩ kreti ngumu", text: "Tũmĩa kreti sya plastiki thelu na ngumu. Ndũtũmĩe magunia kana neti. Kũrĩ ndunyu ya haũ kana ya mũji, ndũĩke kũlĩtũkĩla kilo 20 nginya 25 kreti-inĩ ĩmwe. [5][6]" },
        { title: "Ĩke handũ ha balidi", text: "Ĩka kreti handũ ha balidi, ha kĩvuli na halĩ na hewa ĩhĩndũkaga. Kĩthagi kĩa balidi kĩa makaa nĩkĩngĩteithia. Kĩthagi kĩa balidi kĩtaĩ na stima kĩtũmaga hewa na kiwũ. [7]" },
        { title: "Tala o mũthenya", text: "Tala kreti o mũthenya. Ndĩa kana ũgawane inyaanya isaĩlĩtwe mbeli. Ondoa halaka isa syoola nĩguo ndũsyahalĩkie isa ingĩ. [6]" }
      ],
      tip: "Tũma kreti na upole. Ndũĩkale igũlũ yayo na ndũĩangũle. [6]"
    }
  },
  strings: {
    meta: {
      title: "Mavuno — kũuma, kũĩka na kũgawana lĩu",
      desc: "Ũtangi wa bũrũri bila intaneti wa kũuma na kũĩka mbemba na inyaanya, ubao wa bei wa ndunyu, na ubao wa lĩu sya kũgawana. Kwa amĩmi a mbemba na inyaanya Kenya."
    },
    skip: "Thiĩ kũrĩ maũndũ",
    brandTagline: "Mbemba na inyaanya · Kenya",
    offlineReady: "Ĩĩ tayari bila intaneti",
    offline: "Gũtirĩ intaneti",
    offlineBanner: "Gũtirĩ intaneti. Mavuno nĩĩtũmĩka.",
    langGroup: "Thuura ndeto",
    navGroup: "Mbiti",
    nav: { guide: "Ũtaaro", prices: "Bei", surplus: "Lĩu", sources: "Mĩthangĩ" },
    install: {
      title: "Weka Mavuno kũrĩ simu yaku",
      hint: "Kũrĩ menyu ya kivinjari, nyeta Ongeza kũrĩ skrini ya mbere.",
      button: "Weka programu",
      help: "Ĩka programu ĩĩ",
      installedTitle: "Mavuno nĩ ĩtayarĩire kũrĩ simu yaku",
      installedHint: "Ĩfungũre Mavuno kuuma kũrĩ skrini ya mbere. Nĩĩtũmĩka bila intaneti."
    },
    guide: {
      title: "Uma na ĩka lĩu",
      lead: "Hatua sya mbemba na inyaanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtwe.",
      note: "Hatua sya mbemba na inyaanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtwe. Mavuno gũtirĩ mbesa. Gũtirĩ kũingĩa. Gũtirĩ kũũmĩlĩla. Bei na maandĩko nĩmakala simu-inĩ ĩĩ.",
      tipLabel: "Kĩkalĩlĩlo"
    },
    textSize: {
      label: "Ũnene wa maandĩko",
      tap: "Nyeta kũhĩndũla",
      changed: "Ũnene wa maandĩko: {size}",
      normal: "Wa kawaida",
      large: "Mũnene",
      xlarge: "Mũnene mũno"
    },
    sources: {
      title: "Mĩthangĩ",
      lead: "Kila namba ĩlĩ Mavuno ĩtoka kũrĩ mĩthangĩ ĩĩ. Ithangĩ nĩsyaũlũla nyaraka sya mbeli, nyingĩ sya Gĩthungũ.",
      note: "Mĩtwe ya nyaraka ĩbaki ĩndeto yayo. Namba sya “takliban” nĩsya kũgayania.",
      open: "Ũlũla chanzo",
      cite: "Tala chanzo {n}"
    },
    crops: { maize: "Mbemba", tomato: "Inyaanya" },
    units: { kg: "Kilo 1", bag90: "Kyondo kĩa kilo 90", crate: "Kreti 1", bucket: "Ndoo 1" },
    unitPrice: { kg: "kwa kilo 1", bag90: "kwa kyondo kĩa kilo 90", crate: "kwa kreti", bucket: "kwa ndoo" },
    prices: {
      title: "Ubao wa bei wa ndunyu",
      lead: "Andĩka bei ya ũmũnthĩ. Tala ũndũ bei syahĩndũka mĩthenya-inĩ.",
      disclaimer: "Bei isu syandĩkĩtwe nĩ andũ simu-inĩ ĩĩ. Ti bei sya mbeli kana sya ndunyu ĩyo.",
      formTitle: "Ongela bei ya ũmũnthĩ",
      cropLabel: "Thuura lĩu",
      unitLabel: "Bei ya kĩigana kĩkĩ?",
      marketLabel: "Ĩtawa ya ndunyu",
      marketPh: "Kwa ngelekanyo: Nakuru",
      priceLabel: "Bei kwa KSh",
      pricePh: "Kwa ngelekanyo: 4500",
      unitHelp: "Kreti kana ndoo nĩĩngĩtũmĩka na ũnene ũngĩ. Ũmanya ũnene, andĩka haha thĩ. Tũmĩa ũnene ũmwe o ĩvinda yothe ya kũlinganĩthia bei.",
      sizeLabel: "Ũnene wa kreti kana ndoo (si lazima)",
      sizePh: "Kwa ngelekanyo: kreti ĩmwe kilo 20",
      sizeHelp: "Tũmĩa nthimo syaku. Gũtirĩ bata wa kũpima.",
      sizeShown: "Ũnene: {size}",
      dateToggle: "Hĩndũla tarĩki (si lazima)",
      dateLabel: "Tarĩki",
      save: "Ĩka bei",
      saved: "Bei nĩĩĩkĩtwe simu-inĩ ĩĩ.",
      updatedToday: "Bei ya ũmũnthĩ ya ndunyu ĩĩ nĩyahĩndũlĩtwe.",
      listTitle: "Bei syaĩkĩtwe simu-inĩ ĩĩ",
      emptyTitle: "Gũtirĩ bei ĩngĩ.",
      emptyBody: "Ongela bei ya mbeli haha igũlũ. Nĩĩkala simu-inĩ ĩĩ.",
      first: "Bei ĩmwe tu ya ndunyu ĩĩ. Ongela bei ya mũthenya ũngĩ kũtala hĩndũko.",
      up: "Ĩlĩ igũlũ na {amount} kuuma {date}",
      down: "Ĩlĩ thĩ na {amount} kuuma {date}",
      same: "Gũtirĩ hĩndũko kuuma {date}",
      earlier: "Mbeli: {price} tarĩki {date}",
      updated: "Ĩhĩndũlĩtwe: {date}",
      history: "Bei sya mbeli ({n})",
      hideHistory: "Hitha bei sya mbeli",
      delete: "Thĩnia",
      confirmDelete: "Thĩnia bei ĩĩ?",
      deleted: "Bei nĩĩthĩnĩtwe.",
      errMarket: "Andĩka ĩtawa ya ndunyu.",
      errPrice: "Andĩka bei kwa KSh.",
      errPriceNumber: "Andĩka bei na namba tu, ta 4500.",
      errPriceHigh: "Andĩka bei ĩlĩ thĩ ya KSh 1,000,000.",
      errDate: "Andĩka tarĩki ĩlĩ nzeo. Ti ya mahĩndĩ ma mbeli.",
      savedFail: "Gũtirĩ kũĩka simu-inĩ ĩĩ. Tala mĩhĩnga ya kũĩka ya kivinjari."
    },
    surplus: {
      title: "Ubao wa lĩu sya kũgawana",
      lead: "Andĩka lĩu ila syĩtheu nĩguo shule, kĩũngũ kana jirani akũĩte.",
      note: "Gũtirĩ akaunti ĩbatarĩka. Maandĩko nĩmakala simu-inĩ ĩĩ. Gawana orodha nĩguo angĩ maone.",
      formTitle: "Andĩka lĩu ila syĩtheu",
      foodLabel: "Lĩu kĩkĩ?",
      foodPh: "Kwa ngelekanyo: inyaanya",
      qtyLabel: "Kĩigana kĩkĩ?",
      qtyPh: "Kwa ngelekanyo: kreti 3",
      placeLabel: "Kũ?",
      placePh: "Kwa ngelekanyo: Kawangware",
      phoneLabel: "Namba ya simu",
      phonePh: "Kwa ngelekanyo: 0712 345 678",
      phoneHelp: "Andũ nĩmakona namba ĩĩ na makũĩta kana matũme SMS.",
      contactLabel: "Ĩtawa ya mũndũ (si lazima)",
      contactPh: "Kwa ngelekanyo: Mary",
      pickupLabel: "Ĩvinda ya kũtoa (si lazima)",
      pickupPh: "Kwa ngelekanyo: ũmũnthĩ mbeli ya 6 jioni",
      post: "Andĩka lĩu",
      postedStatus: "Lĩu nĩsyandĩkĩtwe simu-inĩ ĩĩ.",
      listTitle: "Lĩu sya kũgawana",
      emptyTitle: "Gũtirĩ lĩu syandĩkĩtwe.",
      emptyBody: "Ũandĩka lĩu, nĩsyonekana haha nginya ũsyĩke atĩ syatolewe kana ũsyathĩnie.",
      emptyAvailableTitle: "Gũtirĩ lĩu syĩho ĩndĩ.",
      emptyAvailableBody: "Lĩu syatolewe nĩsihithĩtwe. Nyeta “Onyesha syatolewe” kũsiona.",
      call: "Ĩta",
      sms: "SMS",
      callAria: "Ĩta {phone}",
      smsAria: "Tũma SMS kwa {phone}",
      remove: "Ondoa",
      confirmRemove: "Ondoa maandĩko aya?",
      removed: "Maandĩko nĩmaondorĩtwe.",
      postedOn: "Syandĩkĩtwe {date}",
      contactLine: "Ĩtawa: {name}",
      pickupLine: "Kũtoa: {time}",
      stillAvailable: "Nĩsyĩho",
      collectedBadge: "Nĩsyatolewe",
      markCollected: "Ĩka ta syatolewe",
      markAvailable: "Ĩka ta syĩho",
      markedCollected: "Nĩsyĩkĩtwe ta syatolewe. Nĩsihithĩtwe ĩndĩ.",
      markedAvailable: "Nĩsyĩkĩtwe ta syĩho.",
      showCollected: "Onyesha syatolewe ({n})",
      hideCollected: "Hitha syatolewe ({n})",
      sharedTag: "Syatũmĩĩtwe kũrĩ ũ",
      sharedBanner: "Syatũmĩĩtwe kũrĩ ũ. Isu syĩ na rangi ya bluu nĩsya mũndũ ũngĩ.",
      showForm: "Andĩka lĩu syaku sya kĩtheu",
      shareList: "Gawana orodha yothe",
      smsList: "Tũma orodha yothe kwa SMS",
      shareHelp: "Ibutoni isu nĩsigawana lĩu syĩho tu, ti syatolewe kana maandĩko ĩmwe. Mũndũ wothe ũlĩ na kiungo nĩangĩona namba sya simu.",
      shareCopied: "Kiungo kĩa orodha nĩkĩnakĩlĩtwe. Kĩtũme kũrĩ mũndũ ũlĩ na ũlũmĩlĩli.",
      listTextCopied: "Orodha ya lĩu nĩĩnakĩlĩtwe. Ĩtũme kũrĩ mũndũ ũlĩ na ũlũmĩlĩli.",
      shareFailed: "Gũtirĩ kũgawana. Linga ĩngĩ.",
      nothingToShare: "Andĩka lĩu mbeli.",
      nothingAvailable: "Gũtirĩ lĩu syĩho sya kũgawana.",
      imported: "Lĩu syongelĩtwe kuuma kũrĩ orodha ĩgawainĩtwe: {n}",
      importInvalid: "Kiungo kĩkĩ kĩa orodha ti kĩlĩ nzeo.",
      shareTitle: "Mavuno — lĩu sya kũgawana",
      shareText: "Lĩu sya kũgawana kũrĩ Mavuno:",
      smsIntro: "Lĩu sya kũgawana (Mavuno):",
      smsPostPrefix: "Wĩmwega, nĩmbona maandĩko maku kũrĩ Mavuno:",
      errFood: "Andĩka lĩu.",
      errQty: "Andĩka kĩigana.",
      errPlace: "Andĩka kũ.",
      errPhone: "Andĩka namba ya simu ĩlĩ na namba 7 nginya 15.",
      savedFail: "Gũtirĩ kũĩka simu-inĩ ĩĩ. Tala mĩhĩnga ya kũĩka ya kivinjari."
    },
    save: {
      title: "Ĩka programu ĩĩ",
      lead: "Njĩra igĩlĩ sya kũĩka Mavuno simu-inĩ yaku. Isu nĩsyatũmĩka bila intaneti ĩtina wa kũfungũlwa mbeli.",
      installTitle: "1. Weka Mavuno kũrĩ skrini ya mbere",
      step1: "Fungũla Mavuno kũrĩ Chrome simu-inĩ yaku.",
      step2: "Nyeta nukta ithatũ igũlũ kũrĩ gũthĩ.",
      step3: "Nyeta “Ongeza kũrĩ skrini ya mbere” kana “Weka programu”.",
      step4: "Nyeta “Weka” kana “Ongeza”. Alama ya Mavuno nĩĩonekana kũrĩ skrini ya mbere.",
      step5: "Ĩfungũle kuuma kũrĩ skrini ya mbere. Nĩĩtũmĩka bila intaneti.",
      iphone: "Kũrĩ iPhone: nyeta Shiriki, kisha “Ongeza kũrĩ skrini ya mbere”.",
      fileTitle: "2. Ĩka Mavuno ta faili simu-inĩ yaku",
      fileStep1: "Nyeta ibutoni ya mbeli ya kũpakua haha thĩ kũrĩ faili ĩmwe. Nĩ faili ĩmwe ĩlĩ na programu yothe.",
      fileStep2: "Ĩĩke kũrĩ Faili kana Vipakuliwa. Ndũĩthĩnie.",
      fileStep3: "Fungũla faili. Simu ĩkĩũlĩa, thuura Chrome kana kivinjari kĩngĩ.",
      fileStep4: "Mavuno nĩĩfungũka bila intaneti. Kũgawana, tũma faili kũrĩ mũndũ ũngĩ na Bluetooth kana WhatsApp.",
      downloadHtml: "Pakua Mavuno bila intaneti (faili ĩmwe)",
      downloadApk: "Pakua programu ya Android (APK)",
      apkHelp: "APK nĩ ya simu sya Android. Simu ĩkĩũlĩa, yĩtĩkĩla “Weka programu isiyojulikana” kũrĩ kivinjari chaku. Faili ĩmwe ĩlĩ igũlũ nĩĩtũmĩka kũrĩ simu nyingĩ.",
      fileNote: "Ũtũmĩa nakala ya faili ĩmwe ya Mavuno. Ĩĩke kũrĩ Faili. Tũma faili ĩĩ kũgawana na mũndũ ũngĩ.",
      back: "Rudi kũrĩ ũtaaro",
      open: "Ũndũ wa kũĩka programu ĩĩ"
    },
    common: {
      storageError: "Gũtirĩ kũĩka simu-inĩ ĩĩ. Tala mĩhĩnga ya kũĩka ya kivinjari.",
      close: "Funga"
    },
    welcome: {
      title: "Karibu Mavuno",
      point1: "Uma na ĩke mbemba na inyaanya nzeo.",
      point2: "Andĩka bei sya ndunyu na ũtale hĩndũko.",
      point3: "Gawana lĩu sya kĩtheu na andũ arĩa me vakuvĩ nawe.",
      choose: "Thuura ndeto yaku",
      start: "Ambĩlĩlia kũtũmĩa Mavuno",
      note: "Gũtirĩ mbesa. Nĩĩtũmĩka bila intaneti. Gũtirĩ kũingĩa."
    },
    langPicker: { current: "Ndeto: {lang}. Nyeta kũhĩndũla." }
  }
};

EXTRA_PACKS.bxk = {
  months: null,
  sources: [
    "Kameechi 13%; koma khu turubai; andala kamayindi mu tabaka ndala; kalukha buli saa ndala; kalinda efula nende umande.",
    "Yana nga kali tayari; koma okhula chini ya 13%; shikakoma khu lowo butswa no lami tawe; khuluma kamayindi kamwe wamanye kaba kakomwe.",
    "Mu Kenya, magunia ma hermetic amafungwe bulayi kalinda kamayindi okhula omwaka ndala.",
    "Kamayindi kaba kali nende kameechi juu ya 18% khukhila enyiinga 10 okhula 15, ukungu kungamera.",
    "Ebise enyanya shingakhala mu handu ha baridi; kilo 20 okhula 25 mu kreti khu esoko eshi pakhurwe no eshi tauni.",
    "Ebishe bia khuyana nende saa; kivuli haraka; rura khu mesa; kholesa kreti shingumu sha plastiki; shikakale khu kreti tawe.",
    "Yana kare; shirinde mu handu ha baridi, kivuli nende hewa; eshindu shia baridi shia makaa nende eshilibulaho stima.",
    "Yana kare; shirinde matunda mu handu ha baridi, kivuli nende hewa.",
    "Eshiloma shia kwanza: 80.8% ya abalimi mu Kenya ya mashariki bakoma kamayindi mu enjuba enyiinga shingi khukhila 6."
  ],
  guide: {
    maize: {
      eyebrow: "Kamayindi",
      title: "Kamayindi: koma bulayi, khandi urinde",
      lead: "Kamayindi kali nende kameechi kingakhala nende sumu ibita aflatoxin. Koma kamayindi bulayi nibuli urinde.",
      quickLabel: "Kamayindi kakomwa enyiinga shinga?",
      quickAnswer: "Abalimi bangi bakoma kamayindi mu enjuba enyiinga shingi khukhila 6. [9]",
      quick: "Ebise bia khukoma biikalukhana nende obwiire nende kameechi kari mu kamayindi. Shilibulaho namba ndala ya enyiinga. Kamayindi kali tayari kaba kali nende kameechi 13% no chini. [1] Shilibulaho kipimo? Khuluma kamayindi kamwe. Kamayindi kakomwe kali ngumu khandi kakhatula. [2]",
      steps: [
        { title: "Yana kamayindi nga kali tayari", text: "Yana kamayindi nga kali tayari. Shilikala mu shamba tawe. [2]" },
        { title: "Koma khu turubai ili bulayi", text: "Khura kamayindi khu turubai ili bulayi, mkeka no sakafu ya saruji. Shikakoma khu lowo butswa no lami tawe. Kuli obuafu nende ukungu. [1][2]" },
        { title: "Andala khandi kalukha", text: "Andala kamayindi mu tabaka ndala. Kalukha kamayindi buli saa ndala mu enjuba. Khu kamayindi kakobolwe, kalukha khandi khandi mu enyiinga. [1]" },
        { title: "Kalinda efula nende ebisolo", text: "Funikha kamayindi efula ningakhuba. Funikha no khingishe mu inzu mu eshiro nuku umande kulakama. Kalinda tsingokho, mbuli nende ndege. [1]" },
        { title: "Pima kaba kakomwe", text: "Kholesa kipimo kia kameechi kaba unakho. Nende amakhono amasafi, khuluma kamayindi kamwe. Kamayindi kakomwe kali ngumu khandi kakhatula. Kamayindi kali nende kameechi kali nyorofu khandi kakamata ameno. [2]" },
        { title: "Shikakale nende kameechi ebise bingi", text: "Kameechi kaba kali juu ya 18% khukhila enyiinga 10 okhula 15, ukungu kungamera. [4] Koma khandi no saba musaada." },
        { title: "Rinda kamayindi kakomwe nga kafungwe", text: "Khura kamayindi kakomwe muno mu magunia amasafi ma hermetic (magunia kakalekha yamo tawe) no mu silo sha chuma. Kafunge bulayi. Mu Kenya, magunia ma hermetic amafungwe bulayi kalinda kamayindi okhula omwaka ndala. [3] Khola handu ha khurinda hasafi, hakomwe khandi hali nende hewa." }
      ],
      tip: "Ukungu kungamela sumu ibita aflatoxin. [2] Koma kamayindi bulayi nibuli ukafunga mu gunia."
    },
    tomato: {
      eyebrow: "Enyanya",
      title: "Enyanya: shirinde handu ha baridi nende mu kivuli",
      lead: "Enyanya shiangabola haraka. Kholesa nende upole. Shirinde handu ha baridi khandi khu kivuli.",
      quickLabel: "Enyanya shingakhala enyiinga shinga?",
      quickAnswer: "Enyanya eshikhulile shingakhala enyiinga 4 okhula 7 handu ha baridi. [5]",
      quick: "FAO iboola nuku shino ni khu 13 okhula 15°C. Enyanya eshili girini eshikhulile shingakhala okhula wiki 2 khu 18 okhula 20°C. [5] Amashamba amangi shilibulaho handu ha baridi. Khukusa no khukabana enyanya eshikhulile haraka.",
      steps: [
        { title: "Yana enyanya kare", text: "Yana enyanya kare. Shikure mu kivuli haraka. [6][7][8]" },
        { title: "Rura enyanya eshikhulile", text: "Khu esoko eshi kure, yana enyanya eshili girini eshikhulile no eshi khwambila khukhala nyekundu. Khu esoko eshi pakhurwe, yana eshili pinki no nyekundu ngumu. Shikayane matunda kakali tayari. [6]" },
        { title: "Rura khu mesa ili bulayi", text: "Rura enyanya khu mesa ili bulayi, shitili khu lowo. Futa enyanya eshihinyitwe, eshipondiwe, eshipasuule no eshibole. Khura eshihinyitwe kure nende eshindi eshilayi. [6]" },
        { title: "Khura mu kreti shingumu", text: "Kholesa kreti tsa plastiki eshili bulayi khandi shingumu. Shikholese magunia no neti tawe. Khu esoko eshi pakhurwe no eshi tauni, shikure shingi khukhila kilo 20 okhula 25 mu kreti ndala. [5][6]" },
        { title: "Shirinde handu ha baridi", text: "Khura kreti handu ha baridi, ha kivuli khandi hali nende hewa bulayi. Eshindu shia baridi shia makaa shingakhala shia musaada. Eshindu shia baridi eshilibulaho stima shikholesa hewa nende kameechi. [7]" },
        { title: "Lola buli enyiinga", text: "Lola kreti buli enyiinga. Khukusa no khukabana enyanya eshikhulile kwanza. Futa haraka enyanya eshibole nuku shilakone eshindi. [6]" }
      ],
      tip: "Kholesa kreti nende upole. Shikakale khu kreti tawe khandi shikayiwise. [6]"
    }
  },
  strings: {
    meta: {
      title: "Mavuno — khukoma, khurinda nende khukabana khulia",
      desc: "Eshitabu shia bwiishila shilibulaho internet shia khukoma nende khurinda kamayindi nende enyanya, ebao ya pei shia esoko, nende ebao ya khukabana khulia. Khulwa abalimi ba kamayindi nende enyanya Kenya."
    },
    skip: "Shiila ku biandikwe",
    brandTagline: "Kamayindi nende enyanya · Kenya",
    offlineReady: "Shiikho tayari shilibulaho internet",
    offline: "Shilibulaho internet",
    offlineBanner: "Shilibulaho internet. Mavuno ikali khukhola.",
    langGroup: "Rura lulimi",
    navGroup: "Ebikondo",
    nav: { guide: "Khumanya", prices: "Pei", surplus: "Khulia", sources: "Ekhurulwa" },
    install: {
      title: "Khura Mavuno khu simu yao",
      hint: "Mu menu ya kivinjari, nyeta “Kongera khu skrini ya kwanza”.",
      button: "Khura program",
      help: "Rinda program ino",
      installedTitle: "Mavuno shiikho tayari khu simu yao",
      installedHint: "Shifungule Mavuno khu skrini ya kwanza. Shikhola shilibulaho internet."
    },
    guide: {
      title: "Khukoma nende khurinda khulia",
      lead: "Amakhuwa amatoto khu kamayindi nende enyanya. Bulai buli namba yirura khu chanzo shiandikwe.",
      note: "Amakhuwa amatoto khu kamayindi nende enyanya. Bulai buli namba yirura khu chanzo shiandikwe. Mavuno shilibulaho shilinji. Shilibulaho kuingia. Shilibulaho khufwatilia. Pei nende amaposti bikhalanga khu simu ino.",
      tipLabel: "Yitsukha"
    },
    textSize: {
      label: "Bunene bwa biandikwe",
      tap: "Nyeta khukalukha",
      changed: "Bunene bwa biandikwe: {size}",
      normal: "Kawaida",
      large: "Bikhongo",
      xlarge: "Bikhongo muno"
    },
    sources: {
      title: "Ebikhurulwa",
      lead: "Buli namba shiili mu Mavuno yirura khu ebikhurulwa bino. Linki shiingulanga dokumente shia kwanza, shingi mu Kizungu.",
      note: "Amadiira ka dokumente kali mu lulimi lwa kwanza. Namba shiandikwe “takriban” shili shia khukana buulamu.",
      open: "Ingula chanzo",
      cite: "Lola chanzo {n}"
    },
    crops: { maize: "Kamayindi", tomato: "Enyanya" },
    units: { kg: "Kilo 1", bag90: "Gunia ya kilo 90", crate: "Kreti 1", bucket: "Ndoo 1" },
    unitPrice: { kg: "khu kilo 1", bag90: "khu gunia ya kilo 90", crate: "khu kreti", bucket: "khu ndoo" },
    prices: {
      title: "Ebao ya pei shia esoko",
      lead: "Andika pei ya lelo. Lola kanga pei shikalukhana.",
      disclaimer: "Pei shiili kuno shiandikwe khu andu khu simu ino. Shitili shia serikali no shia esoko ya lelo.",
      formTitle: "Kongera pei ya lelo",
      cropLabel: "Rura khulia",
      unitLabel: "Pei ya shinga?",
      marketLabel: "Esina lya esoko",
      marketPh: "Khu ngero: Nakuru",
      priceLabel: "Pei mu KSh",
      pricePh: "Khu ngero: 4500",
      unitHelp: "Kreti no ndoo shingakhala nende bunene bwakhala. Wa manya bunene, andika khasi. Kholesa bunene bubosi buli shindu wa linganisa pei.",
      sizeLabel: "Bunene bwa kreti no ndoo (si lazima)",
      sizePh: "Khu ngero: kreti ndala kilo 20",
      sizeHelp: "Kholesa amakhuwa kakhwe. Shilibulaho khupima.",
      sizeShown: "Bunene: {size}",
      dateToggle: "Kalukha tariki (si lazima)",
      dateLabel: "Tariki",
      save: "Rinda pei",
      saved: "Pei shiirindwe khu simu ino.",
      updatedToday: "Pei ya lelo ya esoko ino shikalukhiwe.",
      listTitle: "Pei shiili khu simu ino",
      emptyTitle: "Shilibulaho pei.",
      emptyBody: "Kongera pei ya kwanza khasi. Shikhalanga khu simu ino.",
      first: "Ne pei ndala tu ya esoko ino. Kongera pei ya enyiinga yindi walola kukalukhana.",
      up: "Ili juu {amount} khukhwama {date}",
      down: "Ili chini {amount} khukhwama {date}",
      same: "Shilibulaho kukalukhana khukhwama {date}",
      earlier: "Kwanza: {price} khu {date}",
      updated: "Shikalukhiwe: {date}",
      history: "Pei shia kwanza ({n})",
      hideHistory: "Fisa pei shia kwanza",
      delete: "Futa",
      confirmDelete: "Futa pei ino?",
      deleted: "Pei ifutwe.",
      errMarket: "Andika esina lya esoko.",
      errPrice: "Andika pei mu KSh.",
      errPriceNumber: "Andika pei nende namba tu, nga 4500.",
      errPriceHigh: "Andika pei ili chini ya KSh 1,000,000.",
      errDate: "Andika tariki ili bulayi. Shingakhala ya mahinda ka kwiitsa.",
      savedFail: "Shilikhwelele khurinda khu simu ino. Lola mipangilio ya kivinjari."
    },
    surplus: {
      title: "Ebao ya khukabana khulia",
      lead: "Andika khulia khuli khubakana nende shule, charity no jirani akhuyete.",
      note: "Shilikhulwa akaunti. Amaposti kakhalanga khu simu ino. Kabana orodha nuku andu bandi balole.",
      formTitle: "Andika khulia khuli khubakana",
      foodLabel: "Khulia shishi?",
      foodPh: "Khu ngero: enyanya",
      qtyLabel: "Shinga?",
      qtyPh: "Khu ngero: kreti 3",
      placeLabel: "Hena?",
      placePh: "Khu ngero: Kawangware",
      phoneLabel: "Namba ya simu",
      phonePh: "Khu ngero: 0712 345 678",
      phoneHelp: "Andu bakhalola namba ino nende okhuyeta no okhuruma SMS.",
      contactLabel: "Esina lya mundu (si lazima)",
      contactPh: "Khu ngero: Mary",
      pickupLabel: "Umwanya wa khutoola (si lazima)",
      pickupPh: "Khu ngero: lelo kabla ya 6 jioni",
      post: "Andika khulia",
      postedStatus: "Khulia khwiandikwe khu simu ino.",
      listTitle: "Khulia khwa khukabana",
      emptyTitle: "Shilikhala khulia khwiandikwe.",
      emptyBody: "Wa andika khulia, shikhalolekha khasi okhula wa shimanya nga shichukuliwe no wa shifuta.",
      emptyAvailableTitle: "Shilibulaho khulia rero.",
      emptyAvailableBody: "Khulia shichukuliwe shifiswe. Nyeta “Lola shichukuliwe” walole.",
      call: "Yeta",
      sms: "SMS",
      callAria: "Yeta {phone}",
      smsAria: "Ruma SMS khu {phone}",
      remove: "Futa",
      confirmRemove: "Futa posti ino?",
      removed: "Posti ifutwe.",
      postedOn: "Khandikwe {date}",
      contactLine: "Esina: {name}",
      pickupLine: "Khutoola: {time}",
      stillAvailable: "Ikali khuo",
      collectedBadge: "Shichukuliwe",
      markCollected: "Khola nga shichukuliwe",
      markAvailable: "Khola nga shikali khuo",
      markedCollected: "Shikholwe nga shichukuliwe. Shifiswe rero.",
      markedAvailable: "Shikholwe nga shikali khuo.",
      showCollected: "Lola shichukuliwe ({n})",
      hideCollected: "Fisa shichukuliwe ({n})",
      sharedTag: "Shikarumirwe khuwe",
      sharedBanner: "Shikarumirwe khuwe. Shili nende rangi ya bluu shirumirwe nende mundu yandi.",
      showForm: "Andika khulia khakho khuli khubakana",
      shareList: "Kabana orodha yosi",
      smsList: "Ruma orodha yosi nende SMS",
      shareHelp: "Butoni shino shikabana khulia khili khuo butswa, shiti shichukuliwe no posti ndala. Mundu yosi uli nende linki anyala walola namba tsa simu.",
      shareCopied: "Linki ya orodha inakilwe. Irume khu mundu ukhwirikhira.",
      listTextCopied: "Orodha ya khulia inakilwe. Irume khu mundu ukhwirikhira.",
      shareFailed: "Shilikhwelele khukabana. Leka khandi.",
      nothingToShare: "Andika khulia kwanza.",
      nothingAvailable: "Shilibulaho khulia khwa khukabana.",
      imported: "Khulia shiongekwe khukhwaama khu orodha eyi kabirwe: {n}",
      importInvalid: "Linki ino ya orodha shili bulayi.",
      shareTitle: "Mavuno — khulia khwa khukabana",
      shareText: "Khulia khwa khukabana khu Mavuno:",
      smsIntro: "Khulia khwa khukabana (Mavuno):",
      smsPostPrefix: "Mulembe, nabona posti yao khu Mavuno:",
      errFood: "Andika khulia.",
      errQty: "Andika shinga.",
      errPlace: "Andika hena.",
      errPhone: "Andika namba ya simu ili nende namba 7 okhula 15.",
      savedFail: "Shilikhwelele khurinda khu simu ino. Lola mipangilio ya kivinjari."
    },
    save: {
      title: "Rinda program ino",
      lead: "Injira shibili shia khurinda Mavuno khu simu yao. Shiosi shikhola shilibulaho internet nibwa shifungulwe kwanza.",
      installTitle: "1. Khura Mavuno khu skrini ya kwanza",
      step1: "Ingula Mavuno mu Chrome khu simu yao.",
      step2: "Nyeta doti ndatu khu juu kwa munyekele.",
      step3: "Nyeta “Kongera khu skrini ya kwanza” no “Khura program”.",
      step4: "Nyeta “Khura” no “Kongera”. Alama ya Mavuno shikhalolekha khu skrini ya kwanza.",
      step5: "Shifungule khukhwaama khu skrini ya kwanza. Shikhola shilibulaho internet.",
      iphone: "Khu iPhone: nyeta Shiriki, khandi “Kongera khu skrini ya kwanza”.",
      fileTitle: "2. Rinda Mavuno nga faili khu simu yao",
      fileStep1: "Nyeta butoni ya kwanza ya download khasi khu faili ndala. Ni faili ndala ili nende program yosi.",
      fileStep2: "Shirinde mu Faili no Vipakuliwa. Shifuta tawe.",
      fileStep3: "Ingula faili. Simu ningakhureba, rura Chrome no kivinjari kindi.",
      fileStep4: "Mavuno shingulakha shilibulaho internet. Khukabana, ruma faili khu mundu yandi nende Bluetooth no WhatsApp.",
      downloadHtml: "Download Mavuno shilibulaho internet (faili ndala)",
      downloadApk: "Download program ya Android (APK)",
      apkHelp: "APK ni ya simu sha Android. Simu ningakhureba, ruhusa “Khura program shilia manyekhana” khu kivinjari chao. Faili ndala ili juu shikhola khu simu shingi.",
      fileNote: "Okholesa nakala ya faili ndala ya Mavuno. Shirinde mu Faili. Ruma faili ino khu mundu yandi.",
      back: "Doka khu khumanya",
      open: "Kanga urinda program ino"
    },
    common: {
      storageError: "Shilikhwelele khurinda khu simu ino. Lola mipangilio ya kivinjari.",
      close: "Funga"
    },
    welcome: {
      title: "Mulembe khu Mavuno",
      point1: "Koma nende urinde kamayindi nende enyanya bulayi.",
      point2: "Andika pei sha esoko walole kukalukhana.",
      point3: "Kabana khulia khuli khubakana nende andu bali karibu nawe.",
      choose: "Rura lulimi lwao",
      start: "Chaka khukholesa Mavuno",
      note: "Shilibulaho shilinji. Shikhola shilibulaho internet. Shilibulaho kuingia."
    },
    langPicker: { current: "Lulimi: {lang}. Nyeta khukalukha." }
  }
};

EXTRA_PACKS.so = {
  months: ["Jan", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Seb", "Okt", "Nof", "Dis"],
  sources: [
    "Qoyaanka 13%; shiraac ku qallaji; qabooska hal lakab ku fidi; saacad kasta rog; roobka iyo sayaxa ka ilaali.",
    "Marka uu bislaado goosta; ilaa 13% ka hooseeya qallaji; ciidda qaawan ama laamiga ha ku qallajin; midho qaniinyo si aad u hubiso qallaylka.",
    "Tijaabo Kenya ah, kiishash hermetic oo si fiican loo xiray ayaa galley ilaaliyay ilaa sannad.",
    "Haddii galley in ka badan 10 ilaa 15 maalmood u qaato si qoyaanku 18% ka hooseeyo, caaryo ayaa ka soo bixin karta.",
    "Cimriga yaanyada heerkulka qabow; sanduuq beereed 20 ilaa 25 kg suuqa deegaanka ama magaalada.",
    "Marxaladda goosashada iyo waqtiga maalinta; isla markiiba hadh; miis ku kala sooc; sanduuqyo plastic adag isticmaal; sanduuqyada ha kor fadhiisan.",
    "Subax hore goosta; meel qabow, hadh leh oo hawo leh ku hay; qaboojiyaha dhuxusha iyo qaboojiyaha tamar-la'aan.",
    "Subax hore goosta; midhaha meel qabow, hadh leh oo hawo leh ku hay.",
    "Daraasad hordhac ah: 80.8% beeraleyda bariga hoose ee Kenya ayaa galley qorrax ku qallajiyay in ka badan 6 maalmood."
  ],
  guide: {
    maize: {
      eyebrow: "Galley",
      title: "Galley: si fiican u qallaji, ka dibna kaydi",
      lead: "Galka qoyan wuxuu ka soo bixin karaa sun la yiraahdo aflatoxin. Galley si fiican u qallaji ka hor inta aadan kaydin.",
      quickLabel: "Immisa maalmood ayaa galley lagu qallajiyaa?",
      quickAnswer: "Beeraleyda badankood ee daraasadda waxay galley qorrax ku qallajiyeen in ka badan 6 maalmood. [9]",
      quick: "Waqtiga qallajinta wuxuu ku beddelmaa cimilada iyo qoyaanka galley. Ma jiro maalmo go'an. Galley wuu diyaar yahay marka qoyaanku 13% ama ka yar yahay. [1] Miisaan ma hayso? Midho qaniinyo. Galley qallalan waa adag yahay oo wuxuu ku jabaa dhawaaq fiiqan. [2]",
      steps: [
        { title: "Goosta marka uu bislaado", text: "Goosta galley marka uu bislaado. Ha uga tagin beerta. [2]" },
        { title: "Shiraac nadiif ah ku qallaji", text: "Galley saar shiraac nadiif ah, katiinad ama sagxad siminti ah. Waligaa ha ku qallajin ciidda qaawan ama laamiga. Waxay leeyihiin wasakh iyo caaryo. [1][2]" },
        { title: "Si khafiif ah u fidi oo u rog", text: "Qabooska hal lakab oo khafiif ah ku fidi. Qorraxda qabooska u rog qiyaastii saacad kasta. Hadhuudhka la jebiyay, maalintii dhowr jeer u rog. [1]" },
        { title: "Roobka iyo xayawaanka ka ilaali", text: "Haddii roob da'o, galley dabool. Habeenkii dabool ama gudaha u keen si sayaxu uusan u qoyin. Digaag, riyo iyo shimbiro ka fogee. [1]" },
        { title: "Hubi haddii uu qallalan yahay", text: "Haddii aad haysato miisaan qoyaanka isticmaal. Gacmo nadiif ah, midho qaniinyo. Galley qallalan waa adag yahay oo wuxuu ku jabaa dhawaaq fiiqan. Galley qoyan waa jilicsan yahay oo ilkaha ku dheggan. [2]" },
        { title: "Ha u oggolayn inuu qoyan sii jiito", text: "Haddii qoyaanku ka sarreeyo 18% in ka badan 10 ilaa 15 maalmood, caaryo ayaa ka soo bixin karta. [4] Si dheeraad ah u qallaji ama caawimaad weydiiso." },
        { title: "Si qallalan oo xiran u kaydi", text: "Galley si buuxda u qallalan ku rid kiishash nadiif ah oo hermetic ah (kiishash aan hawo u gudbin) ama silo bir ah. Si fiican u xir. Tijaabo Kenya ah, kiishash hermetic oo si fiican loo xiray ayaa galley ilaaliyay ilaa sannad. [3] Bakhaarka ha noqdo mid nadiif ah, qallalan oo hawadu gudaha u gasho." }
      ],
      tip: "Caaryadu waxay soo saari kartaa sun la yiraahdo aflatoxin. [2] Galley si fiican u qallaji ka hor inta aadan kiish ku xirin."
    },
    tomato: {
      eyebrow: "Yaanyo",
      title: "Yaanyo: qabow oo hadh ku hay",
      lead: "Yaanyadu si dhakhso ah ayay u xumaadaan. Si tartiib ah u qabta. Meel qabow oo qorraxdu gaadhi karin ku hay.",
      quickLabel: "Yaanyadu immisa maalmood ayay sii jiraan?",
      quickAnswer: "Yaanyada bisil waxay 4 ilaa 7 maalmood ku sii jiraan meel qabow. [5]",
      quick: "FAO waxay sheegtay in tani ay tahay 13 ilaa 15°C. Yaanyada cagaaran ee si buuxda u koray waxay ilaa 2 toddobaad ku sii jiri karaan 18 ilaa 20°C. [5] Beero badan ma laha bakhaar qabow. Yaanyada bisil si dhakhso ah u iibi ama u wadaag.",
      steps: [
        { title: "Subax hore goosta", text: "Subax hore ama waqtiga qabow ee maalinta yaanyada goosta. Isla markiiba hadh ku hay. [6][7][8]" },
        { title: "Marxaladda saxda ah ka goosta", text: "Suuqa fog, yaanyo cagaaran oo si buuxda u koray ama kuwa casaan noqonaya goosta. Suuqa dhow, kuwa casaan khafiif ah ama casaan adag goosta. Midho aan bislaan ha goosin. [6]" },
        { title: "Miis nadiif ah ku kala sooc", text: "Yaanyada miis nadiif ah ku kala sooc, kuma kala sooc ciidda. Midhaha la jaray, la burbursaday, dillaacsan ama qudhun ah ka saar. Midhaha xun midhaha wanaagsan ka fogee. [6]" },
        { title: "Sanduuq adag ku pack garee", text: "Sanduuqyo plastic nadiif ah oo adag isticmaal. Kiishash ama shabaag ha isticmaalin. Suuqa deegaanka ama magaalada, sanduuqa beerta hal sanduuq ha ka buuxin in ka badan 20 ilaa 25 kg. [5][6]" },
        { title: "Qabow ku hay", text: "Sanduuqyada meel qabow, hadh leh oo hawo dhaqaaqdo ku hay. Qaboojiyaha dhuxusha ayaa caawin kara. Qaboojiyaha tamar-la'aan wuxuu isticmaalaa hawo iyo biyo, ma isticmaalo koronto. [7]" },
        { title: "Maalin kasta hubi", text: "Sanduuqyada maalin kasta hubi. Yaanyada bisil marka hore iibi ama wadaag. Midhaha qudhun ah isla markiiba ka saar si aysan kuwa kale u kharribin. [6]" }
      ],
      tip: "Sanduuqyada si tartiib ah u qabta. Ha kor fadhiisan ama ha tuurin. [6]"
    }
  },
  strings: {
    meta: {
      title: "Mavuno — qallaji, kaydi oo wadaag cunto",
      desc: "Hanuunin bila internet oo lacag la'aan ah oo ku saabsan qallajinta iyo kaydinta galley iyo yaanyo, loox qiimaha suuqa, iyo loox cunto dheeraad ah. Beeraleyda galley iyo yaanyo ee Kenya."
    },
    skip: "U gudub nuxurka",
    brandTagline: "Galley iyo yaanyo · Kenya",
    offlineReady: "Diyaar u ah internet la'aan",
    offline: "Internet ma jiro",
    offlineBanner: "Internet ma jiro. Mavuno way sii shaqeynaysaa.",
    langGroup: "Dooro luuqadda",
    navGroup: "Qeybaha",
    nav: { guide: "Hanuunin", prices: "Qiimaha", surplus: "Dheeraad", sources: "Tixraacyo" },
    install: {
      title: "Ku rakib Mavuno taleefankaaga",
      hint: "Menu-ga biraawsarka, taabo “Ku dar bogga hore”.",
      button: "Rakib abka",
      help: "Kaydi abkan",
      installedTitle: "Mavuno diyaar ayuu ku yahay taleefankaaga",
      installedHint: "Ka fur Mavuno bogga hore. Wuxuu shaqeeyaa internet la'aan."
    },
    guide: {
      title: "Qallaji oo kaydi cunto",
      lead: "Tallaabooyin fudud oo galley iyo yaanyo ah. Nambar kastaa wuxuu ka yimid il la diiwaangeliyay.",
      note: "Tallaabooyin fudud oo galley iyo yaanyo ah. Nambar kastaa wuxuu ka yimid il la diiwaangeliyay. Mavuno waa bilaash. Galitaan ma jiro. Raadraac ma jiro. Qiimaha iyo qoraalladu waxay ku sii jiraan taleefankan.",
      tipLabel: "Xusuuso"
    },
    textSize: {
      label: "Cabbirka qoraalka",
      tap: "Taabo si aad u beddesho",
      changed: "Cabbirka qoraalka: {size}",
      normal: "Caadi",
      large: "Weyn",
      xlarge: "Aad u weyn"
    },
    sources: {
      title: "Tixraacyo",
      lead: "Nambar kasta oo Mavuno ku jira wuxuu ka yimid tixraacyadan. Xiriiriyeyaashu waxay furan dukumentiyada asalka ah, oo badankood Ingiriisi ku qoran.",
      note: "Cinwaannada waxay ku sii jiraan luuqaddooda asalka ah. Tirooyinka lagu calaamadeeyay “qiyaas” waa la soo koobay.",
      open: "Fur tixraaca",
      cite: "Arag tixraaca {n}"
    },
    crops: { maize: "Galley", tomato: "Yaanyo" },
    units: { kg: "1 kg", bag90: "Kiish 90 kg", crate: "1 sanduuq", bucket: "1 baaldi" },
    unitPrice: { kg: "1 kg", bag90: "kiish 90 kg", crate: "sanduuq", bucket: "baaldi" },
    prices: {
      title: "Loox qiimaha suuqa",
      lead: "Qor qiimaha maanta. Arag sida qiimuhu u beddelmo maalmaha.",
      disclaimer: "Qiimaha halkan waxaa geliyay dad taleefankan ku haysta. Ma aha qiimo rasmi ah ama qiimo suuqa oo toos ah.",
      formTitle: "Ku dar qiimaha maanta",
      cropLabel: "Dooro cunto",
      unitLabel: "Qiimaha xaddiga intee le'eg?",
      marketLabel: "Magaca suuqa",
      marketPh: "Tusaale: Nakuru",
      priceLabel: "Qiimaha KSh",
      pricePh: "Tusaale: 4500",
      unitHelp: "Sanduuqa ama baaldigu wuu kala cabbirro karaa. Haddii aad taqaan cabbirka, hoos ku qor. Isticmaal cabbir isku mid ah marka aad barbardhigayso qiimaha.",
      sizeLabel: "Cabbirka sanduuqa ama baaldiga (ikhtiyaari)",
      sizePh: "Tusaale: hal sanduuq oo qiyaastii 20 kg ah",
      sizeHelp: "Isticmaal erayadaada. Miisaamin ma loo baahna.",
      sizeShown: "Cabbir: {size}",
      dateToggle: "Beddel taariikhda (ikhtiyaari)",
      dateLabel: "Taariikhda",
      save: "Kaydi qiimaha",
      saved: "Qiimaha waa la kaydiyay taleefankan.",
      updatedToday: "Qiimaha maanta ee suuqan waa la cusboonaysiiyay.",
      listTitle: "Qiimaha taleefankan ku jira",
      emptyTitle: "Weli qiimo ma jiro.",
      emptyBody: "Ku dar qiimaha ugu horreeya kor. Wuxuu ku sii jiraa taleefankan.",
      first: "Kani waa qiimaha kaliya ee suuqan ilaa hadda. Ku dar qiimo maalin kale si aad u aragto isbeddelka.",
      up: "Kor {amount} tan iyo {date}",
      down: "Hoos {amount} tan iyo {date}",
      same: "Isbeddel ma jiro tan iyo {date}",
      earlier: "Hore: {price} {date}",
      updated: "Markii ugu dambeysay la cusboonaysiiyay: {date}",
      history: "Qiimihii hore ({n})",
      hideHistory: "Qari qiimihii hore",
      delete: "Tirtir",
      confirmDelete: "Tirtir qiimahan?",
      deleted: "Qiimaha waa la tirtiray.",
      errMarket: "Qor magaca suuqa.",
      errPrice: "Qor qiimaha KSh.",
      errPriceNumber: "Qor qiimo tirooyin oo keliya, sida 4500.",
      errPriceHigh: "Qor qiimo ka hooseeya 1,000,000 KSh.",
      errDate: "Qor taariikh sax ah. Ma noqon karto mustaqbalka.",
      savedFail: "Lama kaydin karin taleefankan. Hubi dejinta kaydka biraawsarkaaga."
    },
    surplus: {
      title: "Loox cunto dheeraad ah",
      lead: "Ku dheji cunto dheeraad ah si dugsi, hay'ad ama deris uu ku soo waco.",
      note: "Akoon ma loo baahna. Qoraalladu waxay ku sii jiraan taleefankan. Wadaag liiska si dadkal kale ay u arkaan.",
      formTitle: "Ku dheji cunto dheeraad ah",
      foodLabel: "Cunto noocee ah?",
      foodPh: "Tusaale: yaanyo",
      qtyLabel: "Intee le'eg?",
      qtyPh: "Tusaale: 3 sanduuq",
      placeLabel: "Xaggee?",
      placePh: "Tusaale: Kawangware",
      phoneLabel: "Lambarka taleefanka",
      phonePh: "Tusaale: 0712 345 678",
      phoneHelp: "Dadku waxay arki doonaan lambarkan waxayna ku soo wacaan ama SMS u diraan.",
      contactLabel: "Magaca qofka (ikhtiyaari)",
      contactPh: "Tusaale: Mary",
      pickupLabel: "Waqtiga qaadista (ikhtiyaari)",
      pickupPh: "Tusaale: maanta 6 galabnimo ka hor",
      post: "Dheji cuntada",
      postedStatus: "Cuntada waa la dhejiyay taleefankan.",
      listTitle: "Cunto la wadaago",
      emptyTitle: "Weli cunto lama dhejin.",
      emptyBody: "Marka aad dhejiso cunto, waxay halkan ka muuqanaysaa ilaa aad calaamadeyso qaadasho ama aad tirtirto.",
      emptyAvailableTitle: "Hadda cunto ma jirto.",
      emptyAvailableBody: "Cuntada la qaaday waa qarsoon tahay. Taabo “Muuji la qaaday” si aad u aragto.",
      call: "Wac",
      sms: "SMS",
      callAria: "Wac {phone}",
      smsAria: "U dir SMS {phone}",
      remove: "Ka saar",
      confirmRemove: "Ka saar qoraalkan?",
      removed: "Qoraalka waa la saaray.",
      postedOn: "La dhejiyay {date}",
      contactLine: "Magaca: {name}",
      pickupLine: "Qaadista: {time}",
      stillAvailable: "Weli waa la heli karaa",
      collectedBadge: "La qaaday",
      markCollected: "Calaamadee la qaaday",
      markAvailable: "Calaamadee weli la heli karaa",
      markedCollected: "Waxaa loo calaamadeeyay la qaaday. Hadda waa qarsoon tahay.",
      markedAvailable: "Waxaa loo calaamadeeyay weli la heli karaa.",
      showCollected: "Muuji la qaaday ({n})",
      hideCollected: "Qari la qaaday ({n})",
      sharedTag: "Waa laguula wadaagay",
      sharedBanner: "Waa laguula wadaagay. Qoraallada sumadda buluugga leh waxaa ka yimid qof kale.",
      showForm: "Dheji cuntadaada dheeraadka ah",
      shareList: "Wadaag liiska oo dhan",
      smsList: "Liiska oo dhan SMS ku dir",
      shareHelp: "Badhannadan waxay wadaagaan oo keliya cunto la heli karo, ma wadaagaan cunto la qaaday ama qoraal keli ah. Qof kasta oo xiriiriyaha haysta wuu arki karaa lambarada taleefanka.",
      shareCopied: "Xiriiriyaha liiska waa la koobiyeeyay. U dir qof aad aaminsan tahay.",
      listTextCopied: "Liiska cuntada waa la koobiyeeyay. U dir qof aad aaminsan tahay.",
      shareFailed: "Lama wadaagi karin. Isku day mar kale.",
      nothingToShare: "Marka hore dheji cunto.",
      nothingAvailable: "Ma jirto cunto la heli karo oo la wadaago.",
      imported: "Qoraallo cunto ah oo laga soo daray liis la wadaagay: {n}",
      importInvalid: "Xiriiriyahan liiska ma saxna.",
      shareTitle: "Mavuno — cunto la wadaago",
      shareText: "Cunto la wadaago Mavuno:",
      smsIntro: "Cunto la wadaago (Mavuno):",
      smsPostPrefix: "Salaan, waxaan arkay qoraalkaaga Mavuno:",
      errFood: "Qor cuntada.",
      errQty: "Qor xaddiga.",
      errPlace: "Qor goobta.",
      errPhone: "Qor lambar taleefan oo leh 7 ilaa 15 tiro.",
      savedFail: "Lama kaydin karin taleefankan. Hubi dejinta kaydka biraawsarkaaga."
    },
    save: {
      title: "Kaydi abkan",
      lead: "Laba siyaabood oo Mavuno taleefankaaga ku hayso. Labaduba waxay shaqeeyaan internet la'aan marka hore la furay.",
      installTitle: "1. Ku dar Mavuno bogga hore",
      step1: "Ka fur Mavuno Chrome taleefankaaga.",
      step2: "Taabo saddexda dhibcood ee karaanka sare ee midig.",
      step3: "Taabo “Ku dar bogga hore” ama “Rakib abka”.",
      step4: "Taabo “Rakib” ama “Ku dar”. Calaamada Mavuno waxay ka muuqan doontaa bogga hore.",
      step5: "Ka fur bogga hore. Wuxuu shaqeeyaa internet la'aan.",
      iphone: "iPhone: taabo Share, ka dibna “Ku dar bogga hore”.",
      fileTitle: "2. Mavuno u hayso fayl ahaan taleefankaaga",
      fileStep1: "Taabo badhanka ugu horreeya ee hoos ku yaal si aad u hesho nooca fayl keli ah. Waa fayl keli ah oo abka oo dhan ku jiro.",
      fileStep2: "Ku kaydi Faylasha ama Downloads. Ha tirtirin.",
      fileStep3: "Fur faylka. Haddii taleefanku ku weydiiyo, dooro Chrome ama biraawsar kale.",
      fileStep4: "Mavuno wuxuu u furmaa internet la'aan. Si aad u wadaagto, faylka u dir qof kale Bluetooth ama WhatsApp.",
      downloadHtml: "Soo dejiso Mavuno offline (fayl keli ah)",
      downloadApk: "Soo dejiso abka Android (APK)",
      apkHelp: "APK waa taleefannada Android. Haddii taleefanku ku weydiiyo, u oggolow “Rakib ab aan la aqoon” biraawsarkaaga. Nooca fayl keli ah ee kor ku yaal wuxuu ka shaqeeyaa taleefanno badan.",
      fileNote: "Waxaad isticmaalaysaa nuqul fayl keli ah oo Mavuno ah. Faylkan ku hayso Faylasha. Faylkan la mid ah u dir qof kale.",
      back: "Ku noqo hanuuninta",
      open: "Sida abkan loo kaydiyo"
    },
    common: {
      storageError: "Lama kaydin karin taleefankan. Hubi in daawashada gaarka ah ay dammaan tahay oo kaydku uusan buuxin.",
      close: "Xir"
    },
    welcome: {
      title: "Ku soo dhawoow Mavuno",
      point1: "Galley iyo yaanyo si fiican u qallaji oo u kaydi.",
      point2: "Qor qiimaha suuqa oo arag isbeddelka.",
      point3: "Cunto dheeraad ah la wadaag dadka ku dhow.",
      choose: "Dooro luuqaddaada",
      start: "Ka bilow Mavuno",
      note: "Bilaash. Wuxuu shaqeeyaa offline. Galitaan ma jiro."
    },
    langPicker: { current: "Luuqad: {lang}. Taabo si aad u beddesho." }
  }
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
      quick: 'Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready when it has 13% moisture or less. [1] No meter? Bite a grain. Dry maize is hard and breaks with a sharp sound. [2]',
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
          text: 'If moisture stays above 18% for more than 10 to 15 days, mould may grow. [4] Dry it more or ask for help.'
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
          text: 'Keep crates in a cool, shaded place with moving air. A charcoal cooler can help. A zero-energy cooler uses air and water, not electricity. [7]'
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
      quick: 'Muda wa kukausha jua hubadilika kulingana na hali ya hewa na unyevu wa mahindi. Hakuna idadi maalum ya siku. Mahindi yako tayari yakiwa na unyevu wa 13% au chini. [1] Huna kipimo cha unyevu? Ng’ata punje. Mahindi makavu ni magumu na hupasuka kwa sauti kali. [2]',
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
          text: 'Ikiwa unyevu unabaki juu ya 18% kwa zaidi ya siku 10 hadi 15, ukungu unaweza kuota. [4] Yakaushe zaidi au omba msaada.'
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
          text: 'Weka kreti mahali pa baridi, kivulini na penye hewa inayosogea. Chombo cha baridi cha makaa kinaweza kusaidia. Chombo cha baridi kisichotumia umeme kinatumia hewa na maji. [7]'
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
      tipLabel: 'Remember'
    },
    textSize: {
      label: 'Text size',
      tap: 'Tap to change',
      changed: 'Text size: {size}',
      normal: 'Normal',
      large: 'Large',
      xlarge: 'Largest'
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
    common: {
      storageError: 'Could not save on this phone. Check that private browsing is off and storage is not full.',
      close: 'Close'
    },
    welcome: {
      title: 'Welcome to Mavuno',
      point1: 'Dry and store maize and tomatoes well.',
      point2: 'Write down market prices and see changes.',
      point3: 'Share spare food with people near you.',
      choose: 'Choose your language',
      start: 'Start using Mavuno',
      note: 'Free. Works offline. No login.'
    },
    langPicker: { current: 'Language: {lang}. Tap to change.' }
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
      tipLabel: 'Kumbuka'
    },
    textSize: {
      label: 'Ukubwa wa maandishi',
      tap: 'Gusa kubadilisha',
      changed: 'Ukubwa wa maandishi: {size}',
      normal: 'Kawaida',
      large: 'Kubwa',
      xlarge: 'Kubwa zaidi'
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
    common: {
      storageError: 'Imeshindikana kuhifadhi kwenye simu hii. Angalia kuwa kuvinjari kwa faragha hakijawashwa na kumbukumbu haijajaa.',
      close: 'Funga'
    },
    welcome: {
      title: 'Karibu Mavuno',
      point1: 'Kausha na kuhifadhi mahindi na nyanya vizuri.',
      point2: 'Andika bei za soko na uone mabadiliko.',
      point3: 'Shiriki chakula cha ziada na watu karibu nawe.',
      choose: 'Chagua lugha yako',
      start: 'Anza kutumia Mavuno',
      note: 'Ni bure. Inafanya kazi bila mtandao. Hakuna kuingia.'
    },
    langPicker: { current: 'Lugha: {lang}. Gusa kubadilisha.' }
  }
};

Object.keys(EXTRA_PACKS).forEach(function (code) {
  var pack = EXTRA_PACKS[code];
  if (pack.months) MONTHS[code] = pack.months;
  if (pack.guide) GUIDE[code] = pack.guide;
  if (pack.strings) STRINGS[code] = pack.strings;
  if (pack.sources) {
    SOURCES.forEach(function (src, i) {
      src.use[code] = pack.sources[i];
    });
  }
});

var UI_ICONS = {
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"></path></svg>',
  sms: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>'
};

var CROP_ICONS = {
  maize: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><path d="M20 5c5 4 7 9 7 15s-2 11-7 15c-5-4-7-9-7-15s2-11 7-15z" fill="#e0a52e"></path><path d="M20 9v20M15 13c2 2 2 5 0 7M25 13c-2 2-2 5 0 7M15 22c2 2 2 4 0 6M25 22c-2 2-2 4 0 6" fill="none" stroke="#7a4b00" stroke-width="1.8" stroke-linecap="round"></path><path d="M13 30c-3-2-5-6-5-10 3 1 5 4 6 7M27 30c3-2 5-6 5-10-3 1-5 4-6 7" fill="#2c7a4b"></path></svg>',
  tomato: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><circle cx="20" cy="23" r="12" fill="#d94a32"></circle><path d="M20 12c0-4 2-6 5-7M20 12c-2-4-5-5-8-5M20 12c3-1 6-1 9 1M20 12c-3-1-6 0-8 2" fill="none" stroke="#1f7a4a" stroke-width="2.4" stroke-linecap="round"></path><path d="M14 22c1-3 3-5 6-6" fill="none" stroke="#f59a8a" stroke-width="2" stroke-linecap="round"></path></svg>'
};

var state = {
  lang: 'en',
  tab: 'guide',
  welcomeOpen: false,
  langModalOpen: false,
  textSize: 'normal',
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

function lookupIn(dict, key) {
  var parts = key.split('.');
  var node = dict;
  for (var i = 0; i < parts.length; i++) {
    if (node == null) return undefined;
    node = node[parts[i]];
  }
  return typeof node === 'string' ? node : undefined;
}

function lookup(key) {
  var value = lookupIn(STRINGS[state.lang], key);
  if (value === undefined) value = lookupIn(STRINGS.en, key);
  return value;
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
  var months = MONTHS[state.lang];
  if (!months) return date.getDate() + '/' + (date.getMonth() + 1) + '/' + date.getFullYear();
  return date.getDate() + ' ' + months[date.getMonth()] + ' ' + date.getFullYear();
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

function languageMeta(code) {
  for (var i = 0; i < LANGUAGES.length; i++) {
    if (LANGUAGES[i].code === code) return LANGUAGES[i];
  }
  return LANGUAGES[0];
}

function langChoicesHtml() {
  return LANGUAGES.map(function (l) {
    var active = l.code === state.lang;
    return '<button type="button" class="lang-choice" data-lang="' + l.code + '" lang="' + l.code + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      '<span>' + esc(l.native) + '</span>' +
      '<span class="lang-check" aria-hidden="true">✓</span>' +
    '</button>';
  }).join('');
}

function updateLangButtons() {
  var current = $('langCurrent');
  if (current) current.textContent = languageMeta(state.lang).native;
  var toggle = $('langToggle');
  if (toggle) toggle.setAttribute('aria-label', t('langPicker.current', { lang: languageMeta(state.lang).native }));
  document.querySelectorAll('.lang-choice').forEach(function (btn) {
    var active = btn.getAttribute('data-lang') === state.lang;
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
  });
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
  applyTextSize();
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

function setLanguage(lang, options) {
  if (LANG_CODES.indexOf(lang) === -1) return;
  options = options || {};
  var persist = options.persist !== false;
  if (lang === state.lang && !options.force) return;
  state.lang = lang;
  if (persist) {
    try { window.localStorage.setItem(STORE_KEYS.lang, lang); } catch (e) { /* Language still changes for this visit. */ }
  }
  if (!state.welcomeOpen) {
    hidePermanentMessages();
    hideToast();
  }
  applyLanguage();
}

/* ---------------------------- Welcome and language picker ---------------------------- */

function renderLangChoices() {
  if (els.welcomeLangs) els.welcomeLangs.innerHTML = langChoicesHtml();
  if (els.langList) els.langList.innerHTML = langChoicesHtml();
}

function pickWelcomeLanguage(lang) {
  if (LANG_CODES.indexOf(lang) === -1) return;
  if (lang === state.lang) return;
  state.lang = lang;
  applyLanguage();
}

function openLangModal() {
  if (!els.langModal || state.langModalOpen) return;
  state.langModalOpen = true;
  els.langModal.hidden = false;
  if (els.langToggle) els.langToggle.setAttribute('aria-expanded', 'true');
  var active = els.langList ? els.langList.querySelector('[aria-pressed="true"]') : null;
  var first = active || (els.langList ? els.langList.querySelector('.lang-choice') : null);
  if (first) {
    try { first.focus({ preventScroll: true }); } catch (e) { first.focus(); }
  }
}

function closeLangModal() {
  if (!els.langModal || !state.langModalOpen) return;
  state.langModalOpen = false;
  els.langModal.hidden = true;
  if (els.langToggle) {
    els.langToggle.setAttribute('aria-expanded', 'false');
    els.langToggle.focus();
  }
}

function finishWelcome() {
  try { window.localStorage.setItem(STORE_KEYS.welcome, '1'); } catch (e) { /* Welcome stays skipped for this visit. */ }
  try { window.localStorage.setItem(STORE_KEYS.lang, state.lang); } catch (e) { /* Language still works for this visit. */ }
  state.welcomeOpen = false;
  if (els.welcome) els.welcome.hidden = true;
  ['topbar', 'main', 'tabbar'].forEach(function (id) {
    var el = $(id);
    if (el) el.hidden = false;
  });
  applyLanguage();
  setTab('guide', { focus: false, scroll: false });
  handleShareHash();
  var heading = $('guideHeading');
  if (heading) {
    try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
  }
}

function showWelcome() {
  state.welcomeOpen = true;
  renderLangChoices();
  if (els.welcome) els.welcome.hidden = false;
  ['topbar', 'main', 'tabbar'].forEach(function (id) {
    var el = $(id);
    if (el) el.hidden = true;
  });
  applyLanguage();
  var active = els.welcomeLangs ? els.welcomeLangs.querySelector('[aria-pressed="true"]') : null;
  if (active) {
    try { active.focus({ preventScroll: true }); } catch (e) { active.focus(); }
  }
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
      '<ol class="steps">' + steps + '</ol>' +
      '<p class="tip"><strong>' + esc(t('guide.tipLabel')) + '</strong>' + citeText(g.tip) + '</p>' +
    '</article>';
  }).join('');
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
      '<a class="btn btn-call" href="' + esc(telHref(p.phone)) + '" aria-label="' + esc(t('surplus.callAria', { phone: p.phone })) + '">' + UI_ICONS.phone + '<span>' + esc(t('surplus.call')) + '</span></a>' +
      '<a class="btn btn-sms" href="' + esc(smsHref(p.phone, buildPostSmsBody(p))) + '" aria-label="' + esc(t('surplus.smsAria', { phone: p.phone })) + '">' + UI_ICONS.sms + '<span>' + esc(t('surplus.sms')) + '</span></a>' +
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
    banner.hidden = !offline || state.welcomeOpen;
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
  if (els.langToggle) els.langToggle.addEventListener('click', openLangModal);
  if (els.langClose) els.langClose.addEventListener('click', closeLangModal);
  if (els.langModal) {
    els.langModal.addEventListener('click', function (event) {
      if (event.target === els.langModal) closeLangModal();
    });
  }
  if (els.langList) {
    els.langList.addEventListener('click', function (event) {
      var choice = event.target.closest('.lang-choice');
      if (!choice) return;
      setLanguage(choice.getAttribute('data-lang'));
      closeLangModal();
    });
  }
  if (els.welcomeLangs) {
    els.welcomeLangs.addEventListener('click', function (event) {
      var choice = event.target.closest('.lang-choice');
      if (!choice) return;
      pickWelcomeLanguage(choice.getAttribute('data-lang'));
    });
  }
  if (els.welcomeStart) els.welcomeStart.addEventListener('click', finishWelcome);
  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && state.langModalOpen) {
      event.preventDefault();
      closeLangModal();
    }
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
    }
  });

  var sizeToggle = $('textSizeToggle');
  if (sizeToggle) {
    sizeToggle.addEventListener('click', cycleTextSize);
  }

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
  els.welcome = $('welcome');
  els.welcomeLangs = $('welcomeLangs');
  els.welcomeStart = $('welcomeStart');
  els.langToggle = $('langToggle');
  els.langModal = $('langModal');
  els.langList = $('langList');
  els.langClose = $('langClose');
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

function loadTextSize() {
  var saved = null;
  try { saved = window.localStorage.getItem(STORE_KEYS.textSize); } catch (e) { saved = null; }
  return (saved === 'large' || saved === 'xlarge') ? saved : 'normal';
}

function applyTextSize() {
  document.documentElement.setAttribute('data-text-size', state.textSize);
  var btn = $('textSizeToggle');
  if (btn) {
    btn.setAttribute('aria-label', t('textSize.label') + ': ' + t('textSize.' + state.textSize) + '. ' + t('textSize.tap'));
  }
}

function setTextSize(size) {
  if (size !== 'normal' && size !== 'large' && size !== 'xlarge') return;
  if (size === state.textSize) return;
  state.textSize = size;
  try { window.localStorage.setItem(STORE_KEYS.textSize, size); } catch (e) { /* Size still changes for this visit. */ }
  applyTextSize();
}

function cycleTextSize() {
  var order = ['normal', 'large', 'xlarge'];
  var next = order[(order.indexOf(state.textSize) + 1) % order.length];
  setTextSize(next);
  showToast(t('textSize.changed', { size: t('textSize.' + next) }), 'ok');
}

function detectLanguage() {
  var list = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || 'en'];
  for (var i = 0; i < list.length; i++) {
    var code = String(list[i] || '').toLowerCase().split('-')[0];
    if (LANG_CODES.indexOf(code) !== -1) return code;
  }
  return 'en';
}

function init() {
  var savedLang = null;
  var onboarded = false;
  try {
    savedLang = window.localStorage.getItem(STORE_KEYS.lang);
    onboarded = window.localStorage.getItem(STORE_KEYS.welcome) === '1';
  } catch (e) {
    savedLang = null;
    onboarded = false;
  }
  var validSaved = LANG_CODES.indexOf(savedLang) !== -1;
  /* Round 4 users already picked a language, so they do not see the welcome screen again. */
  state.lang = validSaved ? savedLang : detectLanguage();
  if (validSaved) onboarded = true;
  state.textSize = loadTextSize();
  state.prices = loadPrices();
  state.posts = loadPosts();

  cacheElements();
  setPriceDefaults();
  populateMarkets();
  updatePriceSizeField();
  initSavePage();
  bindEvents();
  renderLangChoices();
  applyTextSize();
  initInstall();
  if (onboarded) {
    applyLanguage();
    setTab('guide', { focus: false, scroll: false });
    handleShareHash();
  } else {
    showWelcome();
  }
  registerServiceWorker();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
