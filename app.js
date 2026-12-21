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
  posts: 'mavuno.v1.posts',
  harvests: 'mavuno.v1.harvests',
  region: 'mavuno.v1.region',
  market: 'mavuno.v1.market',
  queue: 'mavuno.v1.queue',
  installTipDismissed: 'mavuno.v1.installTipDismissed',
  draftNoticePrefix: 'mavuno.v1.draftNotice.'
};

var LANGUAGES = [
  { code: 'en', native: 'English' },
  { code: 'sw', native: 'Kiswahili' },
  { code: 'ki', native: 'Gĩkũyũ', draft: true },
  { code: 'luo', native: 'Dholuo', draft: true },
  { code: 'kam', native: 'Kikamba', draft: true },
  { code: 'bxk', native: 'Lubukusu', draft: true },
  { code: 'so', native: 'Soomaali', draft: true }
];
var LANG_CODES = LANGUAGES.map(function (l) { return l.code; });
var EXTRA_PACKS = {};




var CROPS = ['maize', 'tomato'];
var UNITS = ['kg', 'bag90', 'bag50', 'bag100', 'crate', 'bucket'];
var FORM_UNITS = ['kg', 'bag90', 'bag50', 'bag100'];
var DEFAULT_UNIT = { maize: 'bag90', tomato: 'kg' };
var UNIT_KG = { kg: 1, bag50: 50, bag90: 90, bag100: 100 };
var MAX_PRICE = 1000000;
var MAX_SHARED_POSTS = 50;
var SHARE_PREFIX = '#list=';
var PUBLIC_APP_URL = 'https://mavuno-phi.vercel.app/';
var MAX_HARVEST = 500;
var MAX_QTY = 100000;
var WFP_DATASET_PAGE = 'https://data.humdata.org/dataset/wfp-food-prices-for-kenya';

var COUNTRY_NAMES = {"en":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Mozambique","gh":"Ghana","ng":"Nigeria","in":"India"},"sw":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Msumbiji","gh":"Ghana","ng":"Nigeria","in":"India"},"ki":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Msumbiji","gh":"Ghana","ng":"Nigeria","in":"India"},"luo":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Mozambique","gh":"Ghana","ng":"Nigeria","in":"India"},"kam":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Mozambique","gh":"Ghana","ng":"Nigeria","in":"India"},"bxk":{"ke":"Kenya","ug":"Uganda","tz":"Tanzania","et":"Ethiopia","rw":"Rwanda","zm":"Zambia","mw":"Malawi","mz":"Mozambique","gh":"Ghana","ng":"Nigeria","in":"India"},"so":{"ke":"Kenya","ug":"Uganda","tz":"Tansaaniya","et":"Itoobiya","rw":"Ruwanda","zm":"Saambiya","mw":"Malawi","mz":"Musanbiig","gh":"Gaana","ng":"Nayjeeriya","in":"Hindiya"}};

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

/* Country settings. Only Kenya, Ethiopia and Malawi have verified local data.
   Other countries show a plain no-data state and never show Kenyan data. */
var REGIONS = {
  ke: {
    code: 'ke', name: 'Kenya', verified: true, currency: 'KES', symbol: 'KSh',
    units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'bag90', tomato: 'kg' },
    markets: MARKET_SUGGESTIONS, sources: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    metName: 'Kenya Meteorological Department',
    calendar: { items: ['calendar.long', 'calendar.short', 'calendar.other'], source: 'calendar.source', link: 'calendar.sourceLink', url: 'https://meteo.go.ke/documents/105/SoC_Kenya_2023_final.pdf' },
    seasonMap: ['dry', 'dry', 'long', 'long', 'long', 'cool', 'cool', 'cool', 'cool', 'short', 'short', 'short'],
    contacts: [
      { name: 'Ministry of Agriculture and Livestock Development', detailKey: 'about.helpMinistry', phones: [{ label: '0800 724 891', tel: '0800724891' }], email: 'info@kilimo.go.ke', source: 'https://kilimo.go.ke/contact-us' },
      { name: 'KALRO Contact Centre', detailKey: 'about.helpKalro', phones: [{ label: '0800 721 741', tel: '0800721741' }, { label: '0111010100', tel: '0111010100' }], email: 'info@kalro.org', source: 'https://kalro.org/contact-us' }
    ]
  },
  et: {
    code: 'et', name: 'Ethiopia', verified: true, currency: 'ETB', symbol: 'Br',
    units: ['kg', 'bag100', 'bag50'], defaultUnit: { maize: 'bag100', tomato: 'kg' },
    markets: ['Abaala', 'Asayta', 'Awash arba'], sources: [4, 5, 6, 10],
    metName: 'Ethiopian Meteorology Institute',
    calendar: { items: ['calendar.et1', 'calendar.et2', 'calendar.et3'], source: 'calendar.etSource', link: 'calendar.etLink', url: 'https://www.ethiomet.gov.et/documents/705/State_of_climate_2023.pdf' },
    seasonMap: ['etBega', 'etBelg', 'etBelg', 'etBelg', 'etBelg', 'etKiremt', 'etKiremt', 'etKiremt', 'etKiremt', 'etBega', 'etBega', 'etBega'],
    contacts: [
      { name: 'Ministry of Agriculture', phones: [{ label: '+251 11 646 21 99', tel: '+251116462199' }], email: 'info@moa.gov.et', source: 'https://www.moa.gov.et/contact-us' }
    ]
  },
  mw: {
    code: 'mw', name: 'Malawi', verified: true, currency: 'MWK', symbol: 'MK',
    units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' },
    markets: ['Chimbiya', 'Chinakanaka', 'Dzaleka (inside Camp)'], sources: [4, 5, 6, 10],
    metName: 'Malawi Department of Climate Change and Meteorological Services',
    calendar: { items: ['calendar.mw1', 'calendar.mw2', 'calendar.mw3'], source: 'calendar.mwSource', link: 'calendar.mwLink', url: 'https://www.metmalawi.gov.mw/documents/1144/The_State_of_Malawi_Climate_in_2025__FINAL_DOC_02072026_PRINT.pdf' },
    seasonMap: ['mwWet', 'mwWet', 'mwWet', 'mwWet', 'mwDry', 'mwDry', 'mwDry', 'mwDry', 'mwDry', 'mwWet', 'mwWet', 'mwWet'],
    contacts: [
      { name: 'Ministry of Agriculture', phones: [{ label: '+265 (0) 1 789 033', tel: '+2651789033' }, { label: '+265 (0) 988 558 115', tel: '+265988558115' }], email: 'agriculture@agriculture.gov.mw', source: 'https://www.agriculture.gov.mw/contacts' }
    ]
  },
  ug: { code: 'ug', name: 'Uganda', verified: false, currency: 'UGX', symbol: 'USh', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  tz: { code: 'tz', name: 'Tanzania', verified: false, currency: 'TZS', symbol: 'TSh', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  rw: { code: 'rw', name: 'Rwanda', verified: false, currency: 'RWF', symbol: 'FRw', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  zm: { code: 'zm', name: 'Zambia', verified: false, currency: 'ZMW', symbol: 'ZK', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  mz: { code: 'mz', name: 'Mozambique', verified: false, currency: 'MZN', symbol: 'MT', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  gh: { code: 'gh', name: 'Ghana', verified: false, currency: 'GHS', symbol: 'GH₵', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  ng: { code: 'ng', name: 'Nigeria', verified: false, currency: 'NGN', symbol: '₦', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] },
  in: { code: 'in', name: 'India', verified: false, currency: 'INR', symbol: '₹', units: ['kg', 'bag50', 'bag90'], defaultUnit: { maize: 'kg', tomato: 'kg' }, markets: [], sources: [4, 5, 6, 10] }
};
var REGION_CODES = ['ke', 'ug', 'tz', 'et', 'rw', 'zm', 'mw', 'mz', 'gh', 'ng', 'in'];

var MONTHS = {"en":["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"],"sw":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"ki":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"luo":["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"kam":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"bxk":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"so":["Jan","Feb","Mar","Abr","May","Jun","Jul","Ago","Seb","Okt","Nof","Dis"]};

var SOURCES = [{"n":1,"title":"Harvesting and Post-harvest Management in Maize (Maize TIMPs)","pub":"Kenya Agricultural and Livestock Research Organisation (KALRO).","url":"https://kalrotimps.com/timps/11","use":{"en":"Safe storage moisture 13%; dry cobs in one layer on a tarpaulin and turn every hour; store on pallets; hermetic bags include PICS; raise granaries 1 m with rodent guards.","sw":"Kiwango cha unyevu kwa kuhifadhi 13%; kausha mahindi kwenye tabaka moja juu ya turubai na upindue kila saa; weka kwenye pallets; mifuko ya hermetic ni pamoja na PICS; pandisha ghala mita 1 na weka vizuizi vya panya.","ki":"Kiwango cha maaĩ 13%; uma cobs tabaka-inĩ ĩmwe igũrũ ya turubai na ũhĩndũre o ithaa; iga igũrũ ya pallets; magunia ma hermetic nĩma PICS; matĩra ghala mita 1 na vizuizi vya mbĩa.","luo":"Kiwango mar pi ne kano en 13%; yar oduma e tabaka achiel e turubai kendo lok saa achiel achiel; ket e pallets; mifuko mar hermetic oyalo PICS; ting’ ute mar kano mita 1 kendo ket geng’ mar chuma mar nyot.","kam":"Kiwango cha kiwũ 13%; uma mbemba tabaka-inĩ ĩmwe igũlũ ya tulubai na ũhĩndũle o ĩthaa; ĩka igũlũ ya pallets; magunia ma hermetic nĩmo PICS; tĩla ĩtao mita 1 na mbambĩo sya nyũngũ.","bxk":"Kameechi 13% mu khurinda; andala kamayindi mu tabaka ndala khu turubai khandi kalukha buli saa; khura khu pallets; magunia ma hermetic kamo PICS; tusa inzu ya khurinda mita 1 nende ebikembe bia chuma bia makani.","so":"Qoyaanka kaydinta 13%; qabooska hal lakab ku shiraac oo saacad kasta rog; pallets ku kaydi; kiishash hermetic waxaa ka mid ah PICS; bakhaarka 1 m sare u qaad oo bir celisa jiirka ku xir."}},{"n":2,"title":"Management of Aflatoxins in Maize and Groundnuts in Kenya: A Farmers’ Training Manual","pub":"International Institute of Tropical Agriculture (IITA) and Aflasafe, 2018.","url":"https://aflasafe.com/wp-content/uploads/pdf/Aflasafe_farmer_training_manual_Kenya.pdf","use":{"en":"Aflatoxin is a poison made by moulds (Aspergillus flavus). It cannot be seen or smelled. Dry maize to under 13%; never dry on bare ground; sort out damaged and mouldy cobs; store on pallets.","sw":"Aflatoxin ni sumu inayotengenezwa na ukungu (Aspergillus flavus). Haiwezi kuonekana wala kunukia. Kausha mahindi hadi chini ya 13%; usikaushe juu ya udongo tupu; chambua mahindi yaliyoharibika na yenye ukungu; weka kwenye pallets.","ki":"Aflatoxin nĩ sumu ĩrutĩtwo nĩ ukungu (Aspergillus flavus). Ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbembe nginya thĩ ya 13%; ndũume thĩ ya gĩthaka; chambua mbembe ihĩtĩtĩre na ĩrĩ na ukungu; iga igũrũ ya pallets.","luo":"Aflatoxin en yath ma ukungu (Aspergillus flavus) nyolo. Ok nyal neno kata nungo. Chod oduma nyaka chini ya 13%; kik ichod e lowo nono; yier oduma mahinyore gi ma nigi ukungu; ket e pallets.","kam":"Aflatoxin nĩ sumu ĩtũmĩtwo nĩ ukungu (Aspergillus flavus). Ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbemba nginya thĩ ya 13%; ndũume thĩ ya gĩthaka; chambua mbemba ĩhaĩtwe na ĩlĩ na ukungu; ĩka igũlũ ya pallets.","bxk":"Aflatoxin ni sumu ikholwa nende ukungu (Aspergillus flavus). Shingalolekha no shinganunka tawe. Koma kamayindi okhula chini ya 13%; shikakoma khu lowo butswa no lami tawe; rura kamayindi kakabeele nende ukungu; khura khu pallets.","so":"Aflatoxin waa sun ay soo saaraan caaryada (Aspergillus flavus). Lama arki karo lamana urin karo. Galley ilaa 13% ka hooseeya qallaji; ciidda qaawan ha ku qallajin; qabooska dhaawacan iyo caaryaysan ka saar; pallets ku kaydi."}},{"n":3,"title":"Affordable grain drying and storage technologies cut down aflatoxins","pub":"International Maize and Wheat Improvement Center (CIMMYT), 9 November 2018. Kenya trial at Kiboko, 2017–2018, with KALRO and Purdue.","url":"https://www.cimmyt.org/news/affordable-grain-drying-and-storage-technologies-cut-down-aflatoxins","use":{"en":"In a Kenya trial at Kiboko (2017–2018), sealed hermetic bags were highly effective in averting grain loss for up to one year. Hermetic bags do not make wet grain safe: dry maize first.","sw":"Katika jaribio la Kenya huko Kiboko (2017–2018), mifuko ya hermetic iliyofungwa vizuri ilizuia upotevu wa nafaka hadi mwaka mmoja. Mifuko ya hermetic haifanyi nafaka yenye unyevu kuwa salama: kausha mahindi kwanza.","ki":"Kũrĩ jaribio rĩa Kenya Kiboko (2017–2018), magunia ma hermetic mafungĩtĩre wega nĩmatigĩtĩre mbembe kũũrũmĩra nginya mwaka ũmwe. Magunia ma hermetic matingĩtũmĩra mbembe ĩrĩ na maaĩ: uma mbere.","luo":"E temo mar Kenya e Kiboko (2017–2018), mifuko mar hermetic mofung maber nogeng’o ayu mar cham nyaka higa achiel. Mifuko mar hermetic ok miy oduma ma nigi pi bedo malong’o: chod mokwongo.","kam":"Kũrĩ jalibio lĩa Kenya Kiboko (2017–2018), magunia ma hermetic mafungĩtwe nzeo nĩmalindĩtwe mbemba kũtũmĩka nginya mwaka ũmwe. Magunia ma hermetic matũmĩkĩtye mbemba ĩlĩ na kiwũ: uma mbeli.","bxk":"Mu Kenya, mu tijaabo ya Kiboko (2017–2018), magunia ma hermetic amafungwe bulayi kalinda kamayindi okhula omwaka ndala. Magunia ma hermetic shikakhola kamayindi kali nende kameechi kaba amaan tawe: koma kwanza.","so":"Tijaabo Kenya ah oo Kiboko (2017–2018), kiishash hermetic oo si fiican loo xiray waxay ka hortageen lumista galley ilaa sannad. Kiishash hermetic kama dhigaan galley qoyan mid ammaan ah: marka hore qallaji."}},{"n":4,"title":"Farm structures. Chapter 9: Grain drying","pub":"Food and Agriculture Organization of the United Nations (FAO).","url":"https://www.fao.org/4/s1250e/S1250E0v.htm","use":{"en":"If it takes more than 10 to 15 days to bring maize below 18% moisture, mould may develop.","sw":"Ikiwa inachukua zaidi ya siku 10 hadi 15 kupunguza unyevu wa mahindi hadi chini ya 18%, ukungu unaweza kuota.","ki":"Mbembe ĩkĩtĩkĩra mĩthenya mĩngĩ kũrĩtũkĩria 10 nginya 15 nĩguĩ maaĩ ĩtũkĩre thĩ ya 18%, ukungu nĩũngĩota.","luo":"Ka otimo ndalo mokalo 10 nyaka 15 mondo oduma oket chini ya 18% pi, ukungu nyalo pudo.","kam":"Mbemba ĩkĩtĩkĩla mĩthenya mĩngĩ kũlĩtũkĩla 10 nginya 15 nĩguo kiwũ kĩtũke thĩ ya 18%, ukungu nĩũngĩota.","bxk":"Kaba kikhalanga enyiinga shingi khukhila 10 okhula 15 khu kamayindi okhutsa kameechi chini ya 18%, ukungu kungamera.","so":"Haddii in ka badan 10 ilaa 15 maalmood u qaato si qoyaanka galley 18% ka hooseeyo, caaryo ayaa ka soo bixin karta."}},{"n":5,"title":"Handling of fresh fruits, vegetables and root crops – A Training Manual for Grenada","pub":"Food and Agriculture Organization of the United Nations (FAO), 2002 (G. Paltrinieri); uploaded 2014.","url":"https://openknowledge.fao.org/server/api/core/bitstreams/5f5bc1cd-d5cc-4fc8-8dbd-4e759e5a0649/content","use":{"en":"Firm-ripe tomatoes keep 4 to 7 days at 13–15°C. Mature-green tomatoes keep up to 2 weeks at 18–20°C, but for less time in hot tropical heat. Field crates hold no more than 20 to 25 kg; for city markets use boxes or trays of 10 kg or less.","sw":"Nyanya zilizoiva hudumu siku 4 hadi 7 kwa 13–15°C. Nyanya za kijani zilizokomaa hudumu hadi wiki 2 kwa 18–20°C, lakini kwa muda mfupi kwenye joto la kitropiki. Kreti ya shambani haichukui zaidi ya kilo 20 hadi 25; kwa soko la mji tumia masanduku au trei za kilo 10 au chini.","ki":"Nyanya ciĩrĩtĩre nĩĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Nyanya cia kĩrũ ciĩrĩtĩre nĩĩkaa nginya wiki 2 kũrĩ 18–20°C, ĩndĩ kahinda karĩa karũhi kũrĩ ũrugarĩ. Kreti ya shamba haikĩrĩtũkĩria kilo 20 nginya 25; kũrĩ ndunyu ya mũji tumia masanduku kana trei cia kilo 10 kana thĩ.","luo":"Nyanya mosek mategno kaa ndalo 4 nyaka 7 e 13–15°C. Nyanya girini motho kaa nyaka juma 2 e 18–20°C, to kuom kinde matin e oro mar piny. Kreti mar puodho ok kaw moloyo kilo 20 nyaka 25; kuom chiro mar taon tiy gi sanduku kata tray mar kilo 10 kata tin.","kam":"Inyaanya isaĩlĩtwe nĩsĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Inyaanya isa kĩlũ isaĩlĩtwe nĩsĩkaa nginya wiki 2 kũrĩ 18–20°C, ĩndĩ ĩvinda ĩmĩnĩ kũrĩ ũkye. Kreti ya mũnda haikĩlĩtũkĩla kilo 20 nginya 25; kũrĩ ndunyu ya mũji tũmĩa masanduku kana tlei sya kilo 10 kana thĩ.","bxk":"Enyanya eshikhulile ngumu shingakhala enyiinga 4 okhula 7 khu 13–15°C. Enyanya eshili girini eshikhulile shingakhala okhula wiki 2 khu 18–20°C, nokuba ebise bitoto mu bwoki bwa tropical. Kreti ya shamba shikali nende kilo shingi khukhila 20 okhula 25 tawe; khu esoko eshi tauni kholesa masanduku no tlei sha kilo 10 no chini.","so":"Yaanyada bisil ee adag waxay sii jiraan 4 ilaa 7 maalmood heerkulka 13–15°C. Yaanyada cagaaran ee bislaatay waxay sii jiraan ilaa 2 toddobaad heerkulka 18–20°C, laakiin waqti gaaban kulaylka kulul. Sanduuqa beerta in ka badan 20 ilaa 25 kg ma qaato; suuqyada magaalada isticmaal sanduuqyo ama tray 10 kg ama ka yar."}},{"n":6,"title":"Post-harvest management of tomato for quality and safety assurance","pub":"Food and Agriculture Organization of the United Nations (FAO), 2018.","url":"https://openknowledge.fao.org/server/api/core/bitstreams/bf0662e4-1469-4336-b93a-1d9aaf84c1bf/content","use":{"en":"Use rigid plastic crates. Plastic sacks and red mesh bags do not protect tomatoes enough. Harvest at the right stage, shade at once, sort on a clean table, keep cool.","sw":"Tumia kreti ngumu za plastiki. Magunia ya plastiki na neti nyekundu hazilindi nyanya vya kutosha. Chuma katika hatua sahihi, hifadhi kivulini mara moja, chambua kwenye meza safi, hifadhi mahali pa baridi.","ki":"Tumia kreti ngumu cia plastiki. Magunia ma plastiki na neti nyekundu itirĩgĩrĩria nyanya biũ. Chuma ĩthaa rĩrĩĩ, iga kĩvuli mara ĩmwe, chambua kũrĩ meza theru, iga handũ ha baridi.","luo":"Tiy gi kreti mar plastiki mategno. Gunia mar plastiki gi net nyek ok giritu nyanya maber. Kay e kinde maber, ket kivuli apiyo, yier e mesa maler, kan e kar baridi.","kam":"Tũmĩa kreti ngumu sya plastiki. Magunia ma plastiki na neti nyekundu itĩsĩlĩĩla inyaanya nzeo. Chuma ĩvinda ĩlĩ nzeo, ĩka kĩvuli ĩvinda ĩmwe, chambua kũrĩ mesa thelu, ĩke handũ ha balidi.","bxk":"Kholesa kreti tsa plastiki eshingumu. Magunia ma plastiki nende neti nyekundu shikabindiila enyanya bulayi tawe. Yana mu bise bili bulayi, khura mu kivuli haraka, rura khu mesa ili bulayi, rinda handu ha baridi.","so":"Sanduuqyo plastic adag isticmaal. Kiishash plastic iyo shabaag cas ma ilaaliyaan yaanyada si ku filan. Marxaladda saxda ah ka goosta, isla markiiba hadh ku hay, miis nadiif ah ku kala sooc, meel qabow ku hay."}},{"n":7,"title":"Climate Smart Agricultural Technologies, Innovations and Management Practices for Tomato. Module 11","pub":"Kenya Agricultural and Livestock Research Organisation (KALRO) and NAVCDP, 2020.","url":"https://keep.kalro.org/appfiles/media/vc_files/tomato-training-manual-8-12-20.pdf","use":{"en":"Harvest early in the morning; keep fruit cool, shaded and ventilated; charcoal coolers and zero-energy coolers can help; package in plastic crates.","sw":"Chuma asubuhi mapema; hifadhi matunda mahali pa baridi, kivulini na penye hewa; vifaa vya baridi vya makaa na visivyotumia umeme vinaweza kusaidia; pakia kwenye kreti za plastiki.","ki":"Chuma rũciinĩ; iga matunda handũ ha baridi, kĩvuli na hewa; kĩthagi kĩa makaa na kĩtarĩ na stima no iteithie; pakia kũrĩ kreti cia plastiki.","luo":"Kay mapok okinyi; kan olemb e kar baridi, kivuli kendo man gi yamo; kar kano mar makaa gi maonge stima nyalo konyo; pak e kreti mar plastiki.","kam":"Chuma tene; ĩka matunda handũ ha balidi, kĩvuli na hewa; kĩthagi kĩa makaa na kĩtaĩ na stima nĩkĩngĩteithia; pakia kũrĩ kreti sya plastiki.","bxk":"Yana kare; rinda matunda handu ha baridi, khu kivuli khandi hali nende hewa; eshindu shia baridi shia makaa nende eshilibulaho stima shingakhala shia musaada; khura mu kreti tsa plastiki.","so":"Subax hore goosta; midhaha meel qabow, hadh leh oo hawo leh ku hay; qaboojiyaha dhuxusha iyo kan tamar-la'aan ayaa caawin kara; sanduuqyo plastic ku xir."}},{"n":8,"title":"Tomato Production Training Materials","pub":"Ministry of Agriculture, Livestock and Fisheries (Kenya) and SHEP PLUS (JICA), 2019.","url":"https://www.jica.go.jp/Resource/project/english/kenya/015/materials/c8h0vm0000f7o8cj-att/materials_15.pdf","use":{"en":"Harvest stage depends on the market and distance; harvest early in the morning; keep in a cool, shaded, ventilated place; pack in clean ventilated crates.","sw":"Hatua ya kuchuma inategemea soko na umbali; chuma asubuhi mapema; hifadhi mahali pa baridi, kivulini na penye hewa; pakia kwenye kreti safi zenye hewa.","ki":"Gĩthomo kĩa kũchuma kĩĩkĩrĩtĩre ndunyu na ũraihu; chuma rũciinĩ; iga handũ ha baridi, kĩvuli na hewa; pakia kũrĩ kreti theru cia hewa.","luo":"Kinde mar kay kuom chiro gi bor; kay mapok okinyi; kan e kar baridi, kivuli kendo man gi yamo; pak e kreti maler man gi yamo.","kam":"Ĩvinda ya kũchuma syĩtũmĩtwe ndunyu na ũlaihu; chuma tene; ĩka handũ ha balidi, kĩvuli na hewa; pakia kũrĩ kreti thelu syĩ na hewa.","bxk":"Ebise bia khuyana bili kaliirwe nende esoko nende sibala; yana kare; rinda handu ha baridi, khu kivuli khandi hali nende hewa; khura mu kreti eshili bulayi khandi eshili nende hewa.","so":"Marxaladda goosashada waxay ku xidhan tahay suuqa iyo masaafada; subax hore goosta; meel qabow, hadh leh oo hawo leh ku hay; sanduuqyo nadiif ah oo hawo leh ku xir."}},{"n":9,"title":"Baseline Survey on Postharvest Handling Practices by Maize (Zea mays L.) Grain Growers and Traders in Lower Eastern Kenya","pub":"Muasya, R. et al. Research Square preprint, 25 March 2026. Not peer reviewed.","url":"https://doi.org/10.21203/rs.3.rs-8730225/v1","use":{"en":"Preprint survey of 319 farmers in lower eastern Kenya: 80.8% dried maize for more than 6 days; 39.5% sold maize in the field before harvest. Not peer reviewed.","sw":"Utafiti wa awali wa wakulima 319 wa mashariki ya chini ya Kenya: 80.8% walikausha mahindi kwa zaidi ya siku 6; 39.5% waliuza mahindi shambani kabla ya kuvuna. Haujapitiwa na wataalamu.","ki":"Ũthomi wa mbere wa wakulima 319 kũrĩ Kenya ya mashariki: 80.8% nĩmaciuma mbembe kũrĩtũkĩria mĩthenya 6; 39.5% nĩmaciuza mbembe shambani mbere ya kũvuna. Ndũthomiũ.","luo":"Nonro mokwongo mar jopur 319 e Kenya masawa: 80.8% nochodo oduma kuom ndalo mokalo 6; 39.5% nongato oduma e puodho kapok okayo. Ok onon maber.","kam":"Ũthomi wa mbeli wa amĩmi 319 kũrĩ Kenya ya mashaliki: 80.8% nĩmauma mbemba kũlĩtũkĩla mĩthenya 6; 39.5% nĩmatũlũmbua mbemba mũnda-inĩ mbeli ya kũuma. Ndũthomiũ nzeo.","bxk":"Eshiloma shia kwanza shia abalimi 319 mu Kenya ya mashariki: 80.8% bakoma kamayindi enyiinga shingi khukhila 6; 39.5% bakusa kamayindi mu shamba nibuli bakhweya. Shilalolwa bulayi tawe.","so":"Daraasad hordhac ah oo 319 beeraley ah bariga hoose ee Kenya: 80.8% waxay galley qallajiyeen in ka badan 6 maalmood; 39.5% waxay galley ku iibiyeen beerta ka hor goosashada. Lama hubin."}},{"n":10,"title":"Farm structures. Chapter 9: Grain storage","pub":"Food and Agriculture Organization of the United Nations (FAO).","url":"https://www.fao.org/4/s1250e/S1250E0w.htm","use":{"en":"Keep grain stores clean and repaired. Raise stores or pallets off the floor and use metal rat guards. Keep a cat if you can. Close gaps and holes where rats enter.","sw":"Weka maghala safi na yaliyorekebishwa. Pandisha maghala au pallets juu ya sakafu na tumia vizuizi vya chuma dhidi ya panya. Weka paka ukiweza. Funga nyufa na matundu ambayo panya huingia.","ki":"Iga mahifadhi matheru na marekebishĩtwe. Matĩra mahifadhi kana pallets igũrũ ya thĩ na tumia vizuizi vya chuma vya mbĩa. Iga paka ũngĩkorwo ũrĩ nakĩo. Funga mĩromo na mathũngũ arĩa mbĩa ciingĩraga.","luo":"Kan ot maler kendo oyudore. Ting’ ute mar kano kata pallets ewi lowo kendo tiy gi geng’ mar chuma mar nyot. Ket paka ka inyalo. Lor ng’ok gi bur ma nyot donyoe.","kam":"Ĩka ĩtao thelu na lĩalũkĩtwe. Tĩla ĩtao kana pallets igũlũ ya thĩ na tũmĩa mbambĩo sya chuma sya nyũngũ. Ĩka ngiti ũngĩkorwo ũlĩ nakĩo. Funga myalo na mathũngũ mala nyũngũ syĩngĩlaga.","bxk":"Rinda inzu ya khurinda shili bulayi khandi shialongosibwe. Tusa inzu no pallets juu ya lowo khandi kholesa ebikembe bia chuma bia makani. Rinda paka wa khurinda kaba unakho. Funga bibenge nende ebikoli biakamwa bakani.","so":"Bakhaarka had iyo jeer nadiif oo dayactiran. Bakhaarka ama pallets sagxadda ka sare u qaad oo bir celisa jiirka isticmaal. Haddii aad kartid bisad ku hay. Xir nusqadaha iyo daloollada ay jiirku ka galaan."}}];

var GUIDE = {"en":{"maize":{"eyebrow":"Maize","title":"Maize: dry it well, then store it","lead":"Moulds can grow on wet or damaged maize and make a poison called aflatoxin. You cannot see or smell aflatoxin. Dry maize to 13% moisture or less before you store it.","quickLabel":"How long to dry maize?","quickAnswer":"In a 2026 survey of Kenyan farmers, 80.8% dried maize for more than 6 days. [9]","quick":"Drying time changes with the weather and how wet the maize is. There is no fixed number of days. Maize is ready for storage at 13% moisture or less. [1] No meter? Bite a grain: dry maize is hard and breaks with a sharp sound; wet maize is soft and sticks to your teeth. [2]","steps":[{"title":"Harvest when it is mature","text":"Harvest when the maize is mature. Do not leave it lying in the field. [2]"},{"title":"Dry on a clean sheet","text":"Put maize on a clean tarpaulin, mat or cement floor. Never dry it on bare ground or tarmac. Soil and dirt hold mould that gets onto the grain. [1][2]"},{"title":"Spread it thin and turn it","text":"Spread cobs in one layer. Turn cobs about every hour in the sun. For shelled grain, turn it several times a day. [1]"},{"title":"Keep rain, animals and dew away","text":"Cover maize if it rains. Cover it or bring it in at night so dew does not wet it. Keep chickens, goats and birds away. [1][2]"},{"title":"Test if it is dry","text":"Use a moisture meter if you have one. With clean hands, bite a grain. Dry maize is hard and breaks with a sharp sound. Wet maize is soft and sticks to your teeth. [2]"},{"title":"Do not let it stay wet","text":"If it takes more than 10 to 15 days to bring maize below 18% moisture, mould may grow. [4] Dry it more or ask for help."},{"title":"Store it dry, sealed and off the floor","text":"Store only fully dry maize (13% or less) in clean airtight (hermetic) bags, such as PICS bags, or metal silos. Seal bags well. In a Kenya trial, hermetic bags prevented grain loss for up to one year. [1][3] Hermetic bags do not make wet grain safe. [3] Put bags on wooden pallets, not on the floor. Keep the store clean, dry, ventilated and repaired. Raise granaries at least 1 m and fit metal rat guards. [1][10] Sort out broken, insect-damaged or mouldy cobs before storage. [2]"}],"tip":"Aflatoxin cannot be seen or smelled. [2] Do not eat or sell mouldy or musty grain. Dry maize to 13% or less, then seal it in an airtight bag. [1][2]"},"tomato":{"eyebrow":"Tomatoes","title":"Tomatoes: keep them cool and shaded","lead":"Tomatoes spoil fast. Handle them gently. Keep them cool, shaded and out of the sun.","quickLabel":"How long can tomatoes keep?","quickAnswer":"Firm-ripe tomatoes keep for 4 to 7 days at 13 to 15°C. [5]","quick":"FAO gives this for 13 to 15°C. Mature-green tomatoes can keep for up to 2 weeks at 18 to 20°C, but for less time in hot tropical heat. [5] Most farms do not have a cool store. Sell or share ripe tomatoes fast.","steps":[{"title":"Pick early in the morning","text":"Pick tomatoes early in the morning or in the cool part of the day. Put them in the shade at once. [6][7][8]"},{"title":"Pick at the right stage","text":"For a far market, pick mature-green tomatoes or ones just turning red. For a near market, pick pink or firm-ripe ones. Do not pick fruit that is not mature. [6][8]"},{"title":"Sort on a clean table","text":"Sort tomatoes on a clean table, not on the ground. Remove fruit that is cut, bruised, cracked or rotten. Keep damaged fruit away from good fruit. [6]"},{"title":"Pack in strong crates","text":"Use clean, rigid plastic crates. Do not use sacks or red mesh bags; they do not protect tomatoes enough. For a local or city market, put no more than 20 to 25 kg in a field crate. For city markets, use boxes or trays of 10 kg or less. [5][6]"},{"title":"Keep them cool","text":"Keep crates in a cool, shaded place with moving air. A charcoal cooler can help. A zero-energy cooler uses air and water, not electricity. [7]"},{"title":"Check every day","text":"Check the crates every day. Sell or share ripe tomatoes first. Remove rotten fruit at once so it does not spoil the rest. [6]"}],"tip":"Handle crates gently. Do not sit on them or drop them. [6]"}},"sw":{"maize":{"eyebrow":"Mahindi","title":"Mahindi: kausha vizuri, kisha hifadhi","lead":"Ukungu unaweza kuota kwenye mahindi yenye unyevu au yaliyoharibika na kutoa sumu inayoitwa aflatoxin. Aflatoxin haiwezi kuonekana wala kunukia. Kausha mahindi hadi unyevu wa 13% au chini kabla ya kuhifadhi.","quickLabel":"Siku ngapi kukausha mahindi?","quickAnswer":"Katika utafiti wa 2026 wa wakulima wa Kenya, 80.8% walikausha mahindi kwa zaidi ya siku 6. [9]","quick":"Muda wa kukausha hubadilika kulingana na hali ya hewa na unyevu wa mahindi. Hakuna idadi maalum ya siku. Mahindi yako tayari kuhifadhiwa yakiwa na unyevu wa 13% au chini. [1] Huna kipimo cha unyevu? Ng’ata punje: mahindi makavu ni magumu na hupasuka kwa sauti kali; yenye unyevu ni laini na hushikilia meno. [2]","steps":[{"title":"Vuna yakiwa yamekomaa","text":"Vuna mahindi yakiwa yamekomaa. Usiyaache yamelala shambani. [2]"},{"title":"Kausha kwenye turubai safi","text":"Weka mahindi kwenye turubai safi, mkeka au sakafu ya saruji. Usiyakaushe kamwe juu ya udongo au lami. Udongo na uchafu una ukungu unaoingia kwenye nafaka. [1][2]"},{"title":"Yatandaze nyembamba na uyapindue","text":"Tandaza mahindi kwenye tabaka moja. Pindua mahindi takriban kila saa moja jua. Kwa mahindi yaliyokobolewa, yapindue mara kadhaa kwa siku. [1]"},{"title":"Zuia mvua, wanyama na umande","text":"Funika mahindi mvua ikinyesha. Yafunike au yingize ndani usiku ili umande usiyanyooshe. Wazuie kuku, mbuzi na ndege. [1][2]"},{"title":"Pima kama yamekauka","text":"Tumia kipimo cha unyevu ukiwa nacho. Kwa mikono safi, ng’ata punje moja. Mahindi makavu ni magumu na hupasuka kwa sauti kali. Yenye unyevu ni laini na hushikilia meno. [2]"},{"title":"Usiyaache na unyevu muda mrefu","text":"Ikiwa inachukua zaidi ya siku 10 hadi 15 kupunguza unyevu wa mahindi hadi chini ya 18%, ukungu unaweza kuota. [4] Yakaushe zaidi au omba msaada."},{"title":"Hifadhi yakiwa makavu, yamefungwa na juu ya sakafu","text":"Hifadhi mahindi makavu kabisa (13% au chini) tu kwenye mifuko safi isiyopitisha hewa (hermetic), kama vile mifuko ya PICS, au silo za chuma. Funga mifuko vizuri. Katika jaribio la Kenya, mifuko ya hermetic ilizuia upotevu wa nafaka hadi mwaka mmoja. [1][3] Mifuko ya hermetic haifanyi nafaka yenye unyevu kuwa salama. [3] Weka mifuko juu ya moja (pallets) ya mbao, si sakafuni. Hifadhi iwe safi, kavu, yenye hewa na imerekebishwa. Pandisha ghala angalau mita 1 na weka vizuizi vya chuma dhidi ya panya. [1][10] Chambua mahindi yaliyovunjika, yaliyoharibiwa na wadudu au yenye ukungu kabla ya kuhifadhi. [2]"}],"tip":"Aflatoxin haiwezi kuonekana wala kunukia. [2] Usile wala usiuze nafaka yenye ukungu au yenye harufu mbaya. Kausha mahindi hadi 13% au chini, kisha yafunge kwenye mfuko usiopitisha hewa. [1][2]"},"tomato":{"eyebrow":"Nyanya","title":"Nyanya: zihifadhi mahali pa baridi na kivuli","lead":"Nyanya huharibika haraka. Zishughulikie kwa upole. Zihifadhi mahali pa baridi, kivuli na mbali na jua.","quickLabel":"Nyanya hudumu siku ngapi?","quickAnswer":"Nyanya zilizoiva hudumu siku 4 hadi 7 kwa 13 hadi 15°C. [5]","quick":"FAO inasema hii ni kwa 13 hadi 15°C. Nyanya za kijani zilizokomaa hudumu hadi wiki 2 kwa 18 hadi 20°C, lakini kwa muda mfupi zaidi kwenye joto la kitropiki. [5] Mashamba mengi hayana sehemu ya baridi. Uza au shiriki nyanya zilizoiva haraka.","steps":[{"title":"Chuma asubuhi mapema","text":"Chuma nyanya asubuhi mapema au wakati wa baridi ya siku. Zihifadhi kivulini mara moja. [6][7][8]"},{"title":"Chuma zikiwa katika hatua sahihi","text":"Kwa soko la mbali, chuma nyanya za kijani zilizokomaa au zinazoanza kuwa nyekundu. Kwa soko la karibu, chuma za rangi ya pinki au nyekundu ngumu. Usichume matunda ambayo hayajakomaa. [6][8]"},{"title":"Chambua kwenye meza safi","text":"Chambua nyanya kwenye meza safi, si juu ya udongo. Ondoa zilizokatika, zilizopondwa, zilizopasuka au zilizooza. Weka zilizoharibika mbali na nyanya nzuri. [6]"},{"title":"Pakia kwenye kreti imara","text":"Tumia kreti safi za plastiki ngumu. Usitumie magunia au neti nyekundu; hazilindi nyanya vya kutosha. Kwa soko la karibu au la mji, usiweke zaidi ya kilo 20 hadi 25 kwenye kreti ya shambani. Kwa soko la mji, tumia masanduku au trei za kilo 10 au chini. [5][6]"},{"title":"Zihifadhi mahali pa baridi","text":"Weka kreti mahali pa baridi, kivulini na penye hewa inayosogea. Chombo cha baridi cha makaa kinaweza kusaidia. Chombo cha baridi kisichotumia umeme kinatumia hewa na maji, si stima. [7]"},{"title":"Kagua kila siku","text":"Kagua kreti kila siku. Uza au shiriki nyanya zilizoiva kwanza. Ondoa haraka zilizooza ili zisiharibu nyingine. [6]"}],"tip":"Shughulikia kreti kwa upole. Usikae juu yake na usiiangushe. [6]"}}};

var STRINGS = {"en":{"meta":{"title":"Mavuno — dry, store and share food","desc":"Free offline guide for drying and storing maize and tomatoes, a local price board, and a surplus food board. For maize and tomato farmers. Verified local data for Kenya, Ethiopia and Malawi."},"skip":"Skip to content","brandTagline":"Maize & tomatoes · {country}","offlineReady":"Offline ready","offline":"Offline","offlineBanner":"You are offline. Mavuno still works.","langGroup":"Choose language","navGroup":"Sections","nav":{"guide":"Guide","prices":"Prices","surplus":"Surplus","sources":"Sources","home":"Home","about":"About","harvest":"Harvest"},"install":{"title":"Install Mavuno on your phone","hint":"In your browser menu, tap Add to Home screen.","button":"Install app","help":"Save this app","installedTitle":"Mavuno is ready on your phone","installedHint":"Open Mavuno from your home screen. It works without internet."},"guide":{"title":"Dry and store food","lead":"Simple steps for maize and tomatoes. Every number comes from a listed source.","note":"Simple steps for maize and tomatoes. Every number comes from a listed source. Mavuno is a guide, not a replacement for advice from your extension officer. Free. No login. No tracking. Prices and posts stay on this phone.","tipLabel":"Remember","weather":"Mavuno does not know this week's weather. Check the sky, listen to the radio forecast or ask your extension officer. Dry and harvest only when rain is not expected.","where":"Where this advice comes from: KALRO, IITA/Aflasafe, CIMMYT and FAO. Tap a number to see the source.","sourcesBtn":"See sources","whereGlobal":"Where this advice comes from: FAO. See About."},"textSize":{"label":"Text size","tap":"Tap to change","changed":"Text size: {size}","normal":"Normal","large":"Large","xlarge":"Largest"},"sources":{"title":"Sources","lead":"Every number in Mavuno comes from these sources. Links open the original documents, mostly in English.","note":"Titles stay in their original language. Figures marked “about” are rounded or approximate.","open":"Open source","cite":"See source {n}"},"crops":{"maize":"Maize","tomato":"Tomatoes"},"units":{"kg":"1 kg","bag90":"90 kg bag","crate":"1 crate","bucket":"1 bucket","bag50":"50 kg bag","bag100":"100 kg bag"},"unitPrice":{"kg":"per 1 kg","bag90":"per 90 kg bag","crate":"per crate","bucket":"per bucket","bag50":"per 50 kg bag","bag100":"per 100 kg bag"},"prices":{"title":"Prices","lead":"Save a price you were offered. See WFP market prices. Share with one tap.","disclaimer":"Mavuno does not know today's price at your market. Ask traders. Then save what you were offered or paid. Your entries are not official prices.","formTitle":"Save a price you were offered","cropLabel":"Choose food","unitLabel":"Price for what amount?","marketLabel":"Market name","marketPh":"For example: Nakuru","priceLabel":"Price in {currency}","pricePh":"For example: 4500","unitHelp":"Use the same unit each time. A 50 kg bag and a 90 kg bag are not the same.","sizeLabel":"Crate or bucket size (optional)","sizePh":"For example: one crate about 20 kg","sizeHelp":"Use your own words. No need to weigh it.","sizeShown":"Size: {size}","dateToggle":"Change date (optional)","dateLabel":"Date","save":"Save price","saved":"Price saved on this phone.","updatedToday":"Price for this market was updated.","listTitle":"My saved prices","emptyTitle":"No prices yet.","emptyBody":"Add the first price above. It stays on this phone.","first":"Only price so far for this market. Add a price on another day to see the change.","up":"Up {amount} since {date}","down":"Down {amount} since {date}","same":"No change since {date}","earlier":"Earlier: {price} on {date}","updated":"You recorded this: {date}","history":"Past prices ({n})","hideHistory":"Hide past prices","delete":"Delete","confirmDelete":"Delete this price?","deleted":"Price deleted.","errMarket":"Enter the market name.","errPrice":"Enter the price in {currency}.","errPriceNumber":"Enter a price using numbers only, like 4500.","errPriceHigh":"Enter a price below 1,000,000 {currency}.","errDate":"Enter a valid date. It cannot be in the future.","savedFail":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","listNote":"Only prices you saved on this phone. They are not official prices.","mine":"My price","perKg":"About {price} per kg (estimate)","refTitle":"WFP market prices","refBadge":"Not today's price","refNote":"Wholesale prices from WFP. Dated, not today's price at your market.","refUpdated":"WFP data date: {date}","refLine":"{market}: {kg} per kg (WFP: {orig} per {origUnit})","refMaize":"Maize (white, dry), wholesale","refTomato":"Tomatoes, wholesale","refSource":"Source: WFP via HDX (CC BY-IGO). Wholesale reference only, not local or farmgate.","refLink":"Open WFP dataset on HDX","refLatest":"{price} per {unit}","refSeriesMeta":"{n} monthly prices, {from} to {to}","refShowSeries":"Show monthly prices ({n})","refHideSeries":"Hide monthly prices","trend3":"3 months: {change}","trend12":"12 months: {change}","trendUp":"up","trendDown":"down","trendSame":"no change","trendNone":"not enough data","trendFrom":"from {price} on {date}","typeWholesale":"Wholesale","typeRetail":"Retail","typeAggregate":"Retail average","refNoteAny":"WFP market prices. Dated, not today's price at your market.","unitHelpGeneric":"Use the same unit each time. Different bag sizes are not the same.","refSourceAny":"Source: WFP via HDX (CC BY-IGO). Market reference only, not local or farmgate.","shareWhatsApp":"WhatsApp","shareSms":"SMS","shareWfp":"{crop}: {price} for {unit} at {market}. WFP price from {date}. Not today's local price. Sent from Mavuno.","shareOwn":"My price: {crop}, {price} {unit} at {market} ({date}). Sent from Mavuno.","shareWfpAria":"Share this WFP price on WhatsApp","shareOwnAria":"Share this price on WhatsApp","shareSmsWfpAria":"Share this WFP price by SMS","shareSmsOwnAria":"Share this price by SMS"},"surplus":{"title":"Surplus food board","lead":"Post spare food so a school, charity or neighbour can call you.","note":"No account needed. Mavuno does not find buyers or check posts. A post stays on this phone until you send it. Nothing is sent automatically.","formTitle":"Post spare food","foodLabel":"What food?","foodPh":"For example: tomatoes","qtyLabel":"How much?","qtyPh":"For example: 3 crates","placeLabel":"Where?","placePh":"For example: Kawangware","phoneLabel":"Phone number","phonePh":"For example: 0712 345 678","phoneHelp":"People will see this number and call or send SMS.","contactLabel":"Contact name (optional)","contactPh":"For example: Mary","pickupLabel":"Pickup time (optional)","pickupPh":"For example: today before 6 pm","post":"Post food","postedStatus":"Food posted on this phone.","listTitle":"Food to share","emptyTitle":"No food posted yet.","emptyBody":"When you post food, it shows here until you mark it collected or remove it.","emptyAvailableTitle":"No food available now.","emptyAvailableBody":"Collected food is hidden. Tap “Show collected” to see it.","call":"Call","sms":"SMS","callAria":"Call {phone}","smsAria":"Send SMS to {phone}","remove":"Remove","confirmRemove":"Remove this post?","removed":"Post removed.","postedOn":"Posted {date}","contactLine":"Ask for: {name}","pickupLine":"Pickup: {time}","stillAvailable":"Still available","collectedBadge":"Collected","markCollected":"Mark as collected","markAvailable":"Mark as still available","markedCollected":"Marked as collected. It is hidden now.","markedAvailable":"Marked as still available.","showCollected":"Show collected ({n})","hideCollected":"Hide collected ({n})","sharedTag":"Shared with you","sharedBanner":"Shared with you. Posts with a blue label came from someone else.","showForm":"Post your own spare food","shareList":"Share whole list","smsList":"Send whole list by SMS","shareHelp":"Share available food only, not collected food. A post stays on this phone until you send it. Nothing is sent automatically. Anyone with the link or QR code can see the phone numbers.","shareCopied":"List link copied. Send it to someone you trust.","listTextCopied":"Food list copied. Send it to someone you trust.","shareFailed":"Could not share. Try again.","nothingToShare":"Post food first.","nothingAvailable":"No available food to share.","imported":"Food posts added from a shared list: {n}","importInvalid":"This shared list link is not valid.","shareTitle":"Mavuno — food to share","shareText":"Food to share on Mavuno:","smsIntro":"Food to share on Mavuno ({country}):","smsPostPrefix":"Hello, I saw your post on Mavuno:","errFood":"Enter the food.","errQty":"Enter the amount.","errPlace":"Enter the place.","errPhone":"Enter a phone number with 7 to 15 digits.","savedFail":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","copyList":"Copy list message","whatsappList":"Send whole list on WhatsApp","copyPost":"Copy message","whatsappPost":"Send on WhatsApp"},"save":{"title":"Save this app","lead":"Two ways to keep Mavuno on your phone. Both work without internet after the first load.","installTitle":"1. Put Mavuno on your home screen","step1":"Open Mavuno in Chrome on your phone.","step2":"Tap the three dots at the top right.","step3":"Tap “Add to Home screen” or “Install app”.","step4":"Tap “Install” or “Add”. The Mavuno icon will show on your home screen.","step5":"Open it from the home screen. It works without internet.","iphone":"On an iPhone: tap Share, then “Add to Home Screen”.","fileTitle":"2. Keep Mavuno as a file on your phone","fileStep1":"Tap the first download button below for the one-file version. It is one file with the whole app inside.","fileStep2":"Save it in Files or Downloads. Do not delete it.","fileStep3":"Open the file. If your phone asks, choose Chrome or another browser.","fileStep4":"Mavuno opens with no internet. To share it, send the file to someone else by Bluetooth or WhatsApp.","downloadHtml":"Download Mavuno offline (one file)","downloadApk":"Download the Android app (APK)","apkHelp":"The APK is for Android phones. If your phone asks, allow “Install unknown apps” for your browser. The one-file version above works on more phones.","fileNote":"You are using the one-file copy of Mavuno. Keep this file in Files. Send this same file to share it with someone else.","back":"Back to Mavuno","open":"How to save this app"},"common":{"storageError":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","close":"Close"},"welcome":{"title":"Welcome to Mavuno","point1":"Dry and store maize and tomatoes well.","point2":"Write down market prices and see changes.","point3":"Share spare food with people near you.","choose":"Choose your language","start":"Start using Mavuno","note":"Free. Works offline. No login."},"langPicker":{"current":"Language: {lang}. Tap to change.","draft":"Draft","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are draft translations. A local speaker has not checked them yet."},"home":{"title":"Today","lead":"Check your price, harvest and spare food.","harvestTitle":"Store or sell?","harvestMaize":"Dry maize to 13% moisture or less. Store it dry and sealed in an airtight bag. If you cannot, sell now.","harvestTomato":"Ripe tomatoes keep 4 to 7 days at 13–15°C. If you cannot keep them cool, sell or share them fast.","openMaize":"Maize guide","openTomato":"Tomato guide","harvestSource":"Advice from KALRO, IITA/Aflasafe, CIMMYT and FAO. See About.","priceTitle":"Your saved prices","priceUnknown":"Mavuno does not know today's price at your market. Ask traders, then save what you were offered or paid.","recordPrice":"Record a price","priceHistory":"My price history","priceEmpty":"No price saved on this phone yet.","priceLine":"{crop}: {price} {unit} at {market} ({date})","shareTitle":"Spare food","shareBody":"Post spare food so a school, charity or neighbour can call you.","postFood":"Post spare food","shareEmpty":"No spare food posted on this phone yet.","shareCount":"Food to share now: {n}","openHarvest":"My harvest record","monthTitle":"This month in {country}","monthSource":"Rain seasons: {met}. Prices: WFP via HDX.","monthLink":"See all prices","monthData":"Latest WFP data: {date}. Not today's local price.","harvestSourceGlobal":"Advice from FAO. See About.","heroEyebrow":"Start here","heroTitle":"Today's price","heroText":"Ask two traders what they offer. Then save it here.","heroNote":"Saved only on this phone. Works offline.","recordToday":"Record today's price","openGuide":"Open growing guide","pricesLink":"See prices and share"},"about":{"title":"About Mavuno","lead":"Mavuno is a free offline guide for maize and tomato farmers. It is a guide, not a replacement for advice from your extension officer.","draftTitle":"Language status","draftNotice":"This language is a draft translation. A local speaker has not checked it yet. Some words may be wrong. If something is not clear, use English or Kiswahili.","draftNoticeStd":"English and Kiswahili are complete. Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are draft translations awaiting review by a local speaker.","limitsTitle":"What Mavuno cannot know","limitPrice":"Today's price at your market. Ask traders, then record the price you were offered or paid.","limitWeather":"This week's weather. Check the sky, listen to the radio forecast or ask your extension officer before you dry or harvest.","limitAflatoxin":"Aflatoxin in grain. Aflatoxin cannot be seen or smelled. Do not eat or sell mouldy grain. Ask your extension officer.","limitPests":"Pests and crop diseases. Ask your extension officer for the right treatment and the safe use of chemicals.","trustTitle":"Your phone and your privacy","trustBody":"Mavuno is free. No login. No ads. No tracking. No internet permission in the Android app. Prices, posts, harvests and settings stay on this phone.","pricesTitle":"About prices","pricesBody":"The WFP card shows real monthly market prices with the source, date and price type shown. They are not farmgate prices or today's local price. Your own prices are notes you made on this phone.","noFeed":"Mavuno has no live official price feed. Enter the price you were offered or paid.","sourcesTitle":"Where this advice comes from","helpTitle":"Get help from the government","helpLead":"These are official contacts from government pages. Mavuno does not run these lines. If a number does not work, open the source page.","helpMinistry":"Farmer call centre, toll free: 0800 724 891. Monday to Friday, 8 am to 5 pm. Email: info@kilimo.go.ke","helpKalro":"Contact Centre, toll free: 0800 721 741. Call: 0111010100. Email: info@kalro.org","helpCall":"Call {number}","helpSource":"Open official page"},"month":{"dry":"January and February are dry. Check stored grain for mould and pests. Dry grain in the sun only when rain is not expected.","long":"March to May is the long rains. Rain makes drying hard. Cover crops and check the sky. Store only dry grain.","cool":"June to September is mostly cooler and drier. Some areas still get rain. Check the sky before you dry or harvest.","short":"October to December is the short rains. Rain can come at any time. Check the sky before you harvest or dry. Store only dry grain.","etBega":"October to January is the Bega dry season. Check stored grain for mould and pests. Some lowlands can still get rain.","etBelg":"February to May is the Belg short rains. Check the sky before harvest or drying. Store only dry grain.","etKiremt":"June to September is the Kiremt main rains. Rain makes drying hard. Cover crops and check the sky.","mwWet":"October to April is the main rains. Rain can come at any time. Check the sky before harvest or drying.","mwDry":"May to September is mostly dry. Check stored grain for mould and pests. Dry grain in the sun when rain is not expected."},"share":{"postTitle":"Send this food to people","staysOnPhone":"Your post stays on this phone until you send it. Mavuno does not send anything for you.","numbersPublic":"Anyone with the link or QR code can see the phone numbers.","whatsapp":"Send on WhatsApp","sms":"Send by SMS","copy":"Copy message","copied":"Message copied.","copyFailed":"Could not copy. Select the text and copy it.","qrTitle":"Scan to open this list in Mavuno","qrNote":"On another phone, open the camera or a QR scanner. It opens Mavuno with this food list.","qrAria":"QR code to open this Mavuno food list","qrTooLong":"This list is too long for one QR code. Use the link or share the list.","postMessage":"Spare food on Mavuno ({country}): {food}, {qty}. Place: {place}. Phone: {phone}. Open the list: {url}","openList":"Open the list:"},"harvest":{"title":"My harvest","lead":"Record what you harvested and how you stored it. It stays on this phone.","formTitle":"Add a harvest","qtyLabel":"Amount","qtyPh":"For example: 3","unitLabel":"How is the amount counted?","conditionLabel":"Dry or fresh?","dry":"Dry","fresh":"Fresh","dryHint":"For maize, dry means 13% moisture or less. For tomatoes, fresh is normal.","save":"Save harvest","saved":"Harvest saved on this phone.","listTitle":"My harvest records","emptyTitle":"No harvest records yet.","emptyBody":"Add your harvest above. Mavuno will make a storage checklist with dates.","recorded":"Recorded: {date} · {condition}","kgTotal":"about {kg} kg","checklistTitle":"Storage checklist","due":"Due: {date}","doneCount":"{done} of {total} done","sellTitle":"Sell now or store?","ownPrice":"Your latest {crop} price: {price} {unit} at {market} ({date}).","noOwn":"You have not recorded a {crop} price on this phone.","wfpLine":"WFP wholesale at {market}: {price} per {unit} ({date}).","noWfp":"No WFP reference price is available for this crop.","sellMaize":"Mavuno cannot predict future prices or your profit. If the maize is dry (13% or less) and you can store it sealed and off the floor, you can wait and watch prices. If it is wet, mouldy or you cannot store it safely, sell now.","sellMaizeWet":"You recorded this maize as fresh or wet. Dry it to 13% or less before storage, or sell now.","sellTomato":"Mavuno cannot predict future prices or your profit. If you can keep tomatoes cool, they keep about 4 to 7 days. If you cannot keep them cool or they are ripe, sell or share them now.","delete":"Delete","confirmDelete":"Delete this harvest record?","deleted":"Harvest record deleted.","errQty":"Enter the amount.","errQtyNumber":"Enter the amount using numbers only, like 3.","errQtyHigh":"Enter an amount below 100,000."},"check":{"maizeTarp":"Put maize on a clean tarpaulin or mat, not bare ground. Keep rain, dew and animals away.","maizeTurn":"Spread cobs in one layer. Turn them about every hour in the sun. Turn shelled grain several times a day.","maizeTest":"Test dryness: bite a clean grain. Dry maize is hard and breaks sharply. Wet maize is soft and sticks to your teeth. Repeat every day until dry.","maizeLimit":"If maize is still wet after 10 to 15 days, mould may grow. Dry it more or ask for help.","maizeStore":"When maize is dry (13% or less), store it sealed in clean airtight (hermetic) bags such as PICS, off the floor on pallets. Keep rats out.","tomatoHarvest":"Harvest in the cool morning. Keep fruit in shade and away from direct sun.","tomatoSort":"Remove damaged fruit. Pack in clean rigid plastic crates. Do not use sacks or red mesh bags.","tomatoStore":"Keep fruit cool (13–15°C if you can) and check it every day.","tomatoSell":"Ripe tomatoes keep about 4 to 7 days at 13–15°C. Sell or share ripe fruit fast if you cannot keep them cool."},"backup":{"title":"Back up all my data","lead":"Copy this text to keep your prices, posts, harvests and settings. Use it to move them to a new phone.","privacy":"The backup text contains your phone numbers and records. Keep it private.","export":"Create backup text","copy":"Copy backup text","copied":"Backup text copied.","import":"Import backup text","importPh":"Paste your backup text here","exportPh":"Tap Create backup text to see your backup here.","exportLabel":"Your backup text","importLabel":"Paste backup text","importOk":"Backup imported. Prices, posts, harvests and settings are restored.","importErr":"This is not a valid Mavuno backup text. Nothing was changed.","storageErr":"Could not save the backup on this phone. Phone storage may be full, so free some space and try again.","confirm":"Import this backup? It will replace the prices, posts, harvests and settings on this phone."},"calendar":{"title":"Rain seasons in {country} (for drying and harvest)","long":"Long rains: March to May. Rain makes drying hard. Check the sky before harvest or drying.","short":"Short rains: October to December. Check the sky before harvest or drying. Store only dry grain.","other":"Some coastal, Lake Victoria and western highland areas also get rain from June to August.","source":"Source: Kenya Meteorological Department, State of the Climate in Kenya 2023. Normal seasons, not this week's forecast.","sourceLink":"Open KMD report","et1":"Belg (short rains): February to May. Check the sky before harvest or drying.","et2":"Kiremt (main rains): June to September. Rain makes drying hard. Cover crops and store only dry grain.","et3":"Bega (dry season): October to January. Some southern and south-eastern lowlands still get rain.","etSource":"Source: Ethiopian Meteorology Institute, State of Climate 2023. Normal seasons, not this week's forecast.","etLink":"Open EMI report","mw1":"Main rains: October to April. Most rain falls from November to April, with a peak in January and February.","mw2":"Dry season: May to September. Check stored grain for mould and pests.","mw3":"Rain can start late. Check the sky before harvest or drying. Store only dry grain.","mwSource":"Source: Malawi Department of Climate Change and Meteorological Services, State of Malawi Climate in 2025. Normal seasons, not this week's forecast.","mwLink":"Open DCCMS report"},"region":{"country":"Country","selectLabel":"Choose your country","title":"Your country and market","lead":"Choose your country. Prices, rain seasons and government contacts follow this choice.","market":"Your market (optional)","marketPh":"For example: your local market","marketHelp":"Mavuno uses this to suggest markets. You can change it later in About.","verified":"Verified local data","noData":"No verified local data yet","noDataBody":"No verified local data yet. Record your own prices.","noDataSeason":"No verified local data yet for rain seasons in {country}.","noDataContacts":"No verified local data yet for government contacts in {country}.","aboutTitle":"Country and market","aboutLead":"Prices, rain seasons, contacts, currency and units follow your country. Verified local data is shown only where we checked an official source.","saved":"Country changed to {country}.","guideNote":"This general storage guide uses FAO sources. It is not specific to {country}.","guideWhere":"Where this advice comes from: FAO. See About.","checked":"Source checked: {date}."},"read":{"listen":"Listen","stop":"Stop","easyTitle":"Easy text","noVoice":"No {lang} voice was found on this phone. Read the easy text below.","unsupported":"This phone cannot read aloud. Read the easy text below.","close":"Close","home":"Welcome to Mavuno.\nToday, check three things.\nOne: price.\nAsk two traders what they offer.\nTap Record today's price to save it.\nTwo: harvest.\nDry maize to thirteen percent moisture or less.\nKeep ripe tomatoes cool.\nThree: spare food.\nTell a school, a charity or a neighbour.","monthIntro":"This month in {country}.\n{month}.","monthLine":"{crop}: {price} for {unit}.\nMarket: {market}.\nWFP date: {date}.","monthUp":"Up {pct} percent in {months} months.","monthDown":"Down {pct} percent in {months} months.","monthSame":"No change in {months} months.","monthNone":"Not enough data for {months} months.","monthNote":"These are wholesale prices.\nThey are not today's price at your market.","pricesIntro":"WFP market prices.\nThese are wholesale prices.\nThey are not today's price at your market.","guideMaize":"Maize guide.\nHarvest maize when it is mature.\nDry it on a clean tarpaulin, mat or cement floor.\nNever dry it on bare ground.\nSpread the cobs in one layer.\nTurn them about every hour.\nCover them if it rains or at night.\nDry maize to thirteen percent moisture or less.\nStore dry maize in clean, sealed, airtight bags.\nPut the bags on wooden pallets.\nDo not eat or sell mouldy grain.","guideTomato":"Tomato guide.\nPick tomatoes early in the morning or in the cool part of the day.\nPut them in the shade at once.\nSort them on a clean table, not on the ground.\nRemove fruit that is cut, bruised or rotten.\nPack them in clean, strong plastic crates.\nKeep the crates in a cool, shaded place.\nCheck the crates every day.\nSell or share ripe tomatoes first.\nRipe tomatoes keep for four to seven days at thirteen to fifteen degrees."},"draft":{"title":"Draft language","notice":"This language is a draft. It may contain mistakes. English and Kiswahili are the checked languages.","dismiss":"OK, I understand","reopen":"Read the draft notice","bar":"Draft language: it may contain mistakes.","gapTitle":"Some text here is not translated yet.","gapBody":"Untranslated text is shown in English."},"installTip":{"title":"Add Mavuno to your home screen","body":"Keep Mavuno on your phone. It opens like an app and works offline.","dismiss":"Not now"},"offlineQueue":{"label":"Saved on this phone, not sent yet","savedPrice":"Saved on this phone, not sent yet. It will sync later.","savedPost":"Saved on this phone, not sent yet. It will sync later.","synced":"Back online. Your saved items are ready."},"lang":{"loadError":"Could not load this language. Check your connection and try again."}},"sw":{"meta":{"title":"Mavuno — kausha, hifadhi na shiriki chakula","desc":"Mwongozo wa bure bila mtandao wa kukausha na kuhifadhi mahindi na nyanya, ubao wa bei za soko, na ubao wa chakula cha ziada. Kwa wakulima wa mahindi na nyanya. Data ya ndani iliyothibitishwa kwa Kenya, Ethiopia na Malawi."},"skip":"Nenda kwenye maudhui","brandTagline":"Mahindi na nyanya · {country}","offlineReady":"Tayari bila mtandao","offline":"Hakuna mtandao","offlineBanner":"Huna mtandao. Mavuno inaendelea kufanya kazi.","langGroup":"Chagua lugha","navGroup":"Sehemu","nav":{"guide":"Mwongozo","prices":"Bei","surplus":"Ziada","sources":"Vyanzo","home":"Nyumbani","about":"Kuhusu","harvest":"Mavuno"},"install":{"title":"Sakinisha Mavuno kwenye simu yako","hint":"Kwenye menyu ya kivinjari, gusa Ongeza kwenye skrini ya kwanza.","button":"Sakinisha programu","help":"Hifadhi programu hii","installedTitle":"Mavuno iko tayari kwenye simu yako","installedHint":"Ifungue Mavuno kutoka skrini ya kwanza. Inafanya kazi bila mtandao."},"guide":{"title":"Kausha na kuhifadhi chakula","lead":"Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha.","note":"Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha. Mavuno ni mwongozo tu, si badala ya ushauri wa afisa wa ugani. Ni bure. Hakuna kuingia. Hakuna ufuatiliaji. Bei na machapisho yanabaki kwenye simu hii.","tipLabel":"Kumbuka","weather":"Mavuno haijui hali ya hewa ya wiki hii. Angalia mbingu, sikiliza utabiri wa redio au muulize afisa wa ugani. Kausha na vuna tu wakati mvua haitarajiwi.","where":"Ushauri huu unatoka: KALRO, IITA/Aflasafe, CIMMYT na FAO. Gusa namba kuona chanzo.","sourcesBtn":"Ona vyanzo","whereGlobal":"Ushauri huu unatoka: FAO. Ona Kuhusu."},"textSize":{"label":"Ukubwa wa maandishi","tap":"Gusa kubadilisha","changed":"Ukubwa wa maandishi: {size}","normal":"Kawaida","large":"Kubwa","xlarge":"Kubwa zaidi"},"sources":{"title":"Vyanzo","lead":"Kila namba ndani ya Mavuno inatoka kwenye vyanzo hivi. Viungo vinafungua nyaraka asili, nyingi kwa Kiingereza.","note":"Majina ya nyaraka yako kama yalivyoandikwa awali. Namba zilizoandikwa “takriban” zimekadiriwa.","open":"Fungua chanzo","cite":"Tazama chanzo {n}"},"crops":{"maize":"Mahindi","tomato":"Nyanya"},"units":{"kg":"Kilo 1","bag90":"Gunia la kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Gunia la kilo 50","bag100":"Gunia la kilo 100"},"unitPrice":{"kg":"kwa kilo 1","bag90":"kwa gunia la kilo 90","crate":"kwa kreti","bucket":"kwa ndoo","bag50":"kwa gunia la kilo 50","bag100":"kwa gunia la kilo 100"},"prices":{"title":"Bei","lead":"Hifadhi bei uliyopewa. Ona bei za soko za WFP. Shiriki kwa mguso mmoja.","disclaimer":"Mavuno haijui bei ya leo sokoni kwako. Uliza wafanyabiashara. Kisha hifadhi uliyopewa au uliolipa. Bei zako si bei rasmi.","formTitle":"Hifadhi bei uliyopewa","cropLabel":"Chagua chakula","unitLabel":"Bei ya kiasi gani?","marketLabel":"Jina la soko","marketPh":"Kwa mfano: Nakuru","priceLabel":"Bei kwa {currency}","pricePh":"Kwa mfano: 4500","unitHelp":"Tumia kipimo kile kile kila mara. Gunia la kilo 50 na gunia la kilo 90 si kitu kimoja.","sizeLabel":"Ukubwa wa kreti au ndoo (si lazima)","sizePh":"Kwa mfano: kreti moja takriban kilo 20","sizeHelp":"Tumia maneno yako mwenyewe. Hakuna haja ya kupima.","sizeShown":"Ukubwa: {size}","dateToggle":"Badilisha tarehe (si lazima)","dateLabel":"Tarehe","save":"Hifadhi bei","saved":"Bei imehifadhiwa kwenye simu hii.","updatedToday":"Bei ya soko hili imesasishwa.","listTitle":"Bei zangu zilizohifadhiwa","emptyTitle":"Hakuna bei bado.","emptyBody":"Ongeza bei ya kwanza hapo juu. Inabaki kwenye simu hii.","first":"Bei pekee kwa soko hili hadi sasa. Ongeza bei ya siku nyingine kuona mabadiliko.","up":"Imepanda {amount} tangu {date}","down":"Imeshuka {amount} tangu {date}","same":"Hakuna mabadiliko tangu {date}","earlier":"Awali: {price} tarehe {date}","updated":"Uliandika hii: {date}","history":"Bei za awali ({n})","hideHistory":"Ficha bei za awali","delete":"Futa","confirmDelete":"Futa bei hii?","deleted":"Bei imefutwa.","errMarket":"Weka jina la soko.","errPrice":"Weka bei kwa {currency}.","errPriceNumber":"Weka bei kwa namba tu, kwa mfano 4500.","errPriceHigh":"Weka bei iliyo chini ya 1,000,000 {currency}.","errDate":"Weka tarehe sahihi. Haiwezi kuwa baadaye.","savedFail":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","listNote":"Bei ulizohifadhi kwenye simu hii tu. Si bei rasmi.","mine":"Bei yangu","perKg":"Takriban {price} kwa kilo (kadirio)","refTitle":"Bei za soko za WFP","refBadge":"Si bei ya leo","refNote":"Bei za jumla kutoka WFP. Zina tarehe, si bei ya leo sokoni kwako.","refUpdated":"Tarehe ya data ya WFP: {date}","refLine":"{market}: {kg} kwa kilo (WFP: {orig} kwa {origUnit})","refMaize":"Mahindi (meege, makavu), jumla","refTomato":"Nyanya, jumla","refSource":"Chanzo: WFP kupitia HDX (CC BY-IGO). Ni bei rejea za jumla, si bei za soko lako.","refLink":"Fungua data ya WFP kwenye HDX","refLatest":"{price} kwa {unit}","refSeriesMeta":"Bei {n} za kila mwezi, {from} hadi {to}","refShowSeries":"Onyesha bei za kila mwezi ({n})","refHideSeries":"Ficha bei za kila mwezi","trend3":"Miezi 3: {change}","trend12":"Miezi 12: {change}","trendUp":"juu","trendDown":"chini","trendSame":"hakuna mabadiliko","trendNone":"data haitoshi","trendFrom":"kutoka {price} tarehe {date}","typeWholesale":"Jumla","typeRetail":"Rejareja","typeAggregate":"Wastani wa rejareja","refNoteAny":"Bei za soko za WFP. Zina tarehe, si bei ya leo sokoni kwako.","unitHelpGeneric":"Tumia kipimo kile kile kila mara. Ukubwa tofauti wa gunia si kitu kimoja.","refSourceAny":"Chanzo: WFP kupitia HDX (CC BY-IGO). Marejeleo ya soko tu, si bei ya eneo lako.","shareWhatsApp":"WhatsApp","shareSms":"SMS","shareWfp":"{crop}: {price} kwa {unit} huko {market}. Bei ya WFP ya {date}. Si bei ya leo sokoni. Imetumwa kutoka Mavuno.","shareOwn":"Bei yangu: {crop}, {price} {unit} huko {market} ({date}). Imetumwa kutoka Mavuno.","shareWfpAria":"Tuma bei hii ya WFP kwa WhatsApp","shareOwnAria":"Tuma bei hii kwa WhatsApp","shareSmsWfpAria":"Tuma bei hii ya WFP kwa SMS","shareSmsOwnAria":"Tuma bei hii kwa SMS"},"surplus":{"title":"Ubao wa chakula cha ziada","lead":"Tangaza chakula cha ziada ili shule, shirika au jirani akuite.","note":"Hakuna akaunti inayohitajika. Mavuno haitafuti wanunuzi wala kukagua machapisho. Chapisho hubaki kwenye simu hii hadi wewe ulitume. Hakuna kinachotumwa kiotomatiki.","formTitle":"Tangaza chakula cha ziada","foodLabel":"Chakula gani?","foodPh":"Kwa mfano: nyanya","qtyLabel":"Kiasi gani?","qtyPh":"Kwa mfano: kreti 3","placeLabel":"Wapi?","placePh":"Kwa mfano: Kawangware","phoneLabel":"Namba ya simu","phonePh":"Kwa mfano: 0712 345 678","phoneHelp":"Watu wataona namba hii na kupiga simu au kutuma SMS.","contactLabel":"Jina la mtu (si lazima)","contactPh":"Kwa mfano: Mary","pickupLabel":"Muda wa kuchukua (si lazima)","pickupPh":"Kwa mfano: leo kabla ya saa 12 jioni","post":"Tangaza chakula","postedStatus":"Chakula kimetangazwa kwenye simu hii.","listTitle":"Chakula cha kushiriki","emptyTitle":"Hakuna chakula kilichotangazwa bado.","emptyBody":"Ukitangaza chakula, kitaonekana hapa hadi ukiweka kama imechukuliwa au ukiondoe.","emptyAvailableTitle":"Hakuna chakula kinachopatikana sasa.","emptyAvailableBody":"Chakula kilichochukuliwa kimefichwa. Gusa “Onyesha zilizochukuliwa” ili kukiona.","call":"Piga simu","sms":"SMS","callAria":"Piga simu kwa {phone}","smsAria":"Tuma SMS kwa {phone}","remove":"Ondoa","confirmRemove":"Ondoa chapisho hili?","removed":"Chapisho limeondolewa.","postedOn":"Imetangazwa {date}","contactLine":"Muulize: {name}","pickupLine":"Kuchukua: {time}","stillAvailable":"Bado inapatikana","collectedBadge":"Imechukuliwa","markCollected":"Weka kama imechukuliwa","markAvailable":"Weka kama bado inapatikana","markedCollected":"Imewekwa kama imechukuliwa. Imefichwa sasa.","markedAvailable":"Imewekwa kama bado inapatikana.","showCollected":"Onyesha zilizochukuliwa ({n})","hideCollected":"Ficha zilizochukuliwa ({n})","sharedTag":"Imelekezwa kwako","sharedBanner":"Imelekezwa kwako. Yenye lebo ya bluu ni ya mtu mwingine.","showForm":"Tangaza chakula chako cha ziada","shareList":"Shiriki orodha yote","smsList":"Tuma orodha yote kwa SMS","shareHelp":"Vitendea kazi hivi vinashiriki chakula kinachopatikana tu, si kilichochukuliwa. Chapisho hubaki kwenye simu hii hadi ulitume. Hakuna kinachotumwa kiotomatiki. Yeyote mwenye kiungo au msimbo wa QR anaweza kuona namba za simu.","shareCopied":"Kiungo cha orodha kimenakiliwa. Kitumie mtu unayemwamini.","listTextCopied":"Orodha ya chakula imenakiliwa. Itumie kwa mtu unayemwamini.","shareFailed":"Imeshindikana kushiriki. Jaribu tena.","nothingToShare":"Tangaza chakula kwanza.","nothingAvailable":"Hakuna chakula kinachopatikana kushiriki.","imported":"Machapisho ya chakula yaliyoongezwa kutoka orodha iliyoshirikiwa: {n}","importInvalid":"Kiungo hiki cha orodha si sahihi.","shareTitle":"Mavuno — chakula cha kushiriki","shareText":"Chakula cha kushiriki kwenye Mavuno:","smsIntro":"Chakula cha kushiriki kwenye Mavuno ({country}):","smsPostPrefix":"Habari, nimeona chapisho lako kwenye Mavuno:","errFood":"Weka jina la chakula.","errQty":"Weka kiasi.","errPlace":"Weka mahali.","errPhone":"Weka namba ya simu yenye tarakimu 7 hadi 15.","savedFail":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","copyList":"Nakili ujumbe wa orodha","whatsappList":"Tuma orodha yote kwa WhatsApp","copyPost":"Nakili ujumbe","whatsappPost":"Tuma kwa WhatsApp"},"save":{"title":"Hifadhi programu hii","lead":"Njia mbili za kuweka Mavuno kwenye simu yako. Zote zinafanya kazi bila mtandao baada ya kufunguliwa mara ya kwanza.","installTitle":"1. Weka Mavuno kwenye skrini ya kwanza","step1":"Fungua Mavuno kwenye Chrome kwenye simu yako.","step2":"Gusa nukta tatu juu kulia.","step3":"Gusa “Ongeza kwenye skrini ya kwanza” au “Sakinisha programu”.","step4":"Gusa “Sakinisha” au “Ongeza”. Alama ya Mavuno itaonekana kwenye skrini ya kwanza.","step5":"Ifungue kutoka skrini ya kwanza. Inafanya kazi bila mtandao.","iphone":"Kwenye iPhone: gusa Shiriki, kisha “Ongeza kwenye skrini ya kwanza”.","fileTitle":"2. Hifadhi Mavuno kama faili kwenye simu yako","fileStep1":"Gusa kitufe cha kwanza cha kupakua hapa chini kwa faili moja. Ni faili moja yenye programu yote ndani yake.","fileStep2":"Ihifadhi kwenye Faili au Vipakuliwa (Downloads). Usiifute.","fileStep3":"Fungua faili. Simu ikiuliza, chagua Chrome au kivinjari kingine.","fileStep4":"Mavuno hufunguka bila mtandao. Ili kushiriki, tuma faili kwa mtu mwingine kwa Bluetooth au WhatsApp.","downloadHtml":"Pakua Mavuno bila mtandao (faili moja)","downloadApk":"Pakua programu ya Android (APK)","apkHelp":"APK ni kwa simu za Android. Simu ikiuliza, ruhusu “Sakinisha programu zisizojulikana” kwa kivinjari chako. Faili moja hufanya kazi kwenye simu nyingi zaidi.","fileNote":"Unatumia nakala ya faili moja ya Mavuno. Ihifadhi kwenye Faili. Tuma faili hii hii kushiriki na mtu mwingine.","back":"Rudi nyumbani","open":"Jinsi ya kuhifadhi programu hii"},"common":{"storageError":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","close":"Funga"},"welcome":{"title":"Karibu Mavuno","point1":"Kausha na kuhifadhi mahindi na nyanya vizuri.","point2":"Andika bei za soko na uone mabadiliko.","point3":"Shiriki chakula cha ziada na watu karibu nawe.","choose":"Chagua lugha yako","start":"Anza kutumia Mavuno","note":"Ni bure. Inafanya kazi bila mtandao. Hakuna kuingia."},"langPicker":{"current":"Lugha: {lang}. Gusa kubadilisha.","draft":"Rasimu","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali ni tafsiri za rasimu. Mzungumzaji wa asili hajazikagua bado."},"home":{"title":"Leo","lead":"Angalia bei, mavuno na chakula cha ziada.","harvestTitle":"Hifadhi au uza?","harvestMaize":"Kausha mahindi hadi unyevu wa 13% au chini. Hifadhi yakiwa makavu na yamefungwa kwenye mfuko usiopitisha hewa. Usipoweza, uza sasa.","harvestTomato":"Nyanya zilizoiva hudumu siku 4 hadi 7 kwa 13–15°C. Usipoweza kuzihifadhi mahali pa baridi, uza au shiriki haraka.","openMaize":"Mwongozo wa mahindi","openTomato":"Mwongozo wa nyanya","harvestSource":"Ushauri unatoka KALRO, IITA/Aflasafe, CIMMYT na FAO. Ona Kuhusu.","priceTitle":"Bei zako ulizohifadhi","priceUnknown":"Mavuno haijui bei ya leo sokoni kwako. Uliza wafanyabiashara, kisha hifadhi uliyopewa au uliolipa.","recordPrice":"Andika bei","priceHistory":"Historia ya bei zangu","priceEmpty":"Bado hakuna bei iliyohifadhiwa kwenye simu hii.","priceLine":"{crop}: {price} {unit} huko {market} ({date})","shareTitle":"Chakula cha ziada","shareBody":"Tangaza chakula cha ziada ili shule, shirika au jirani akuite.","postFood":"Tangaza chakula cha ziada","shareEmpty":"Bado hakuna chakula cha ziada kilichotangazwa kwenye simu hii.","shareCount":"Chakula cha kushiriki sasa: {n}","openHarvest":"Rekodi ya mavuno yangu","monthTitle":"Mwezi huu nchini {country}","monthSource":"Misimu ya mvua: {met}. Bei: WFP kupitia HDX.","monthLink":"Ona bei zote","monthData":"Data ya hivi karibuni ya WFP: {date}. Si bei ya leo sokoni.","harvestSourceGlobal":"Ushauri unatoka FAO. Ona Kuhusu.","heroEyebrow":"Anza hapa","heroTitle":"Bei ya leo","heroText":"Uliza wafanyabiashara wawili wanatoa bei gani. Kisha ihifadhi hapa.","heroNote":"Huhifadhiwa kwenye simu hii tu. Inafanya kazi bila mtandao.","recordToday":"Andika bei ya leo","openGuide":"Fungua mwongozo","pricesLink":"Ona bei na ushiriki"},"about":{"title":"Kuhusu Mavuno","lead":"Mavuno ni mwongozo wa bure bila mtandao kwa wakulima wa mahindi na nyanya. Ni mwongozo tu, si badala ya ushauri wa afisa wa ugani.","draftTitle":"Hali ya lugha","draftNotice":"Lugha hii ni tafsiri ya rasimu. Mzungumzaji wa asili hajaikagua bado. Maneno kadhaa yanaweza kuwa si sahihi. Kitu kisipoeleweka, tumia Kiingereza au Kiswahili.","draftNoticeStd":"Kiingereza na Kiswahili vimekamilika. Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali ni tafsiri za rasimu zinazosubiri ukaguzi wa mzungumzaji wa asili.","limitsTitle":"Mavuno haiwezi kujua nini","limitPrice":"Bei ya leo sokoni kwako. Muulize wafanyabiashara, kisha andika bei uliyopewa au uliolipa.","limitWeather":"Hali ya hewa ya wiki hii. Angalia mbingu, sikiliza utabiri wa redio au muulize afisa wa ugani kabla ya kukausha au kuvuna.","limitAflatoxin":"Aflatoxin kwenye nafaka. Aflatoxin haiwezi kuonekana wala kunukia. Usile wala usiuze nafaka yenye ukungu. Muulize afisa wa ugani.","limitPests":"Wadudu na magonjwa ya mimea. Muulize afisa wa ugani kuhusu tiba sahihi na matumizi salama ya dawa.","trustTitle":"Simu yako na faragha yako","trustBody":"Mavuno ni bure. Hakuna kuingia. Hakuna matangazo. Hakuna ufuatiliaji. Hakuna ruhusa ya intaneti kwenye app ya Android. Bei, machapisho, mavuno na mipangilio hubaki kwenye simu hii.","pricesTitle":"Kuhusu bei","pricesBody":"Kadi ya WFP inaonyesha bei halisi za soko za kila mwezi pamoja na chanzo, tarehe na aina ya bei iliyoonyeshwa. Hizi si bei za shambani wala bei ya leo sokoni kwako. Bei zako mwenyewe ni kumbukumbu zako kwenye simu hii.","noFeed":"Mavuno haina mfumo rasmi wa bei za moja kwa moja. Andika bei uliyopewa au uliolipa.","sourcesTitle":"Ushauri huu unatoka wapi","helpTitle":"Pata msaada kutoka serikalini","helpLead":"Hizi ni anwani rasmi kutoka kurasa za serikali. Mavuno haiendeshi laini hizi. Namba ikishindwa, fungua ukurasa wa chanzo.","helpMinistry":"Kituo cha simu cha wakulima, bila malipo: 0800 724 891. Jumatatu hadi Ijumaa, 8 asubuhi hadi 5 jioni. Barua pepe: info@kilimo.go.ke","helpKalro":"Kituo cha mawasiliano, bila malipo: 0800 721 741. Piga: 0111010100. Barua pepe: info@kalro.org","helpCall":"Piga {number}","helpSource":"Fungua ukurasa rasmi"},"month":{"dry":"Januari na Februari ni kavu. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Kausha nafaka jua tu wakati mvua haitarajiwi.","long":"Machi hadi Mei ni mvua kubwa. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uangalie anga. Hifadhi nafaka iliyokauka tu.","cool":"Juni hadi Septemba kwa kawaida ni baridi kidogo na kavu. Sehemu zingine bado hupata mvua. Angalia anga kabla ya kukausha au kuvuna.","short":"Oktoba hadi Desemba ni mvua fupi. Mvua inaweza kuja wakati wowote. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","etBega":"Oktoba hadi Januari ni msimu wa ukame wa Bega. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Baadhi ya nyanda za chini zinaweza kupata mvua.","etBelg":"Februari hadi Mei ni mvua fupi wa Belg. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","etKiremt":"Juni hadi Septemba ni mvua kubwa wa Kiremt. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uangalie anga.","mwWet":"Oktoba hadi Aprili ni mvua kubwa. Mvua inaweza kuja wakati wowote. Angalia anga kabla ya kuvuna au kukausha.","mwDry":"Mei hadi Septemba kwa kawaida ni kavu. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Kausha nafaka jua wakati mvua haitarajiwi."},"share":{"postTitle":"Tuma chakula hiki kwa watu","staysOnPhone":"Chapisho lako hubaki kwenye simu hii hadi ulitume. Mavuno haitumi kitu kwa niaba yako.","numbersPublic":"Yeyote mwenye kiungo au msimbo wa QR anaweza kuona namba za simu.","whatsapp":"Tuma kwa WhatsApp","sms":"Tuma kwa SMS","copy":"Nakili ujumbe","copied":"Ujumbe umenakiliwa.","copyFailed":"Imeshindikana kunakili. Chagua maandishi na unakili.","qrTitle":"Skani ili kufungua orodha hii kwenye Mavuno","qrNote":"Kwenye simu nyingine, fungua kamera au kiskana cha QR. Itafungua Mavuno na orodha hii ya chakula.","qrAria":"Msimbo wa QR wa kufungua orodha hii ya chakula ya Mavuno","qrTooLong":"Orodha hii ni ndefu mno kwa msimbo mmoja wa QR. Tumia kiungo au shiriki orodha.","postMessage":"Chakula cha ziada kwenye Mavuno ({country}): {food}, {qty}. Mahali: {place}. Simu: {phone}. Fungua orodha: {url}","openList":"Fungua orodha:"},"harvest":{"title":"Mavuno yangu","lead":"Andika ulichovuna na ulichofanya kuhifadhi. Hubaki kwenye simu hii.","formTitle":"Ongeza mavuno","qtyLabel":"Kiasi","qtyPh":"Kwa mfano: 3","unitLabel":"Kiasi kimehesabiwa vipi?","conditionLabel":"Kavu au mbichi?","dry":"Kavu","fresh":"Mbichi","dryHint":"Kwa mahindi, kavu ni unyevu wa 13% au chini. Kwa nyanya, mbichi ni kawaida.","save":"Hifadhi mavuno","saved":"Mavuno yamehifadhiwa kwenye simu hii.","listTitle":"Rekodi za mavuno yangu","emptyTitle":"Bado hakuna rekodi za mavuno.","emptyBody":"Ongeza mavuno yako juu. Mavuno itatengeneza orodha ya kuhifadhi yenye tarehe.","recorded":"Imeandikwa: {date} · {condition}","kgTotal":"takriban kilo {kg}","checklistTitle":"Orodha ya kuhifadhi","due":"Tarehe: {date}","doneCount":"{done} kati ya {total} zimekamilika","sellTitle":"Uza sasa au hifadhi?","ownPrice":"Bei yako ya hivi karibuni ya {crop}: {price} {unit} huko {market} ({date}).","noOwn":"Bado hujaandika bei ya {crop} kwenye simu hii.","wfpLine":"WFP jumla huko {market}: {price} kwa {unit} ({date}).","noWfp":"Hakuna bei rejea ya WFP kwa zao hili.","sellMaize":"Mavuno haiwezi kutabiri bei za baadaye wala faida yako. Mahindi yakiwa makavu (13% au chini) na unaweza kuyahifadhi yamefungwa na juu ya sakafu, unaweza kusubiri na kufuatilia bei. Yakiwa mbichi, na ukungu au huwezi kuhifadhi vizuri, uza sasa.","sellMaizeWet":"Umeandika mahindi haya kama mbichi. Yakaushe hadi 13% au chini kabla ya kuhifadhi, au uza sasa.","sellTomato":"Mavuno haiwezi kutabiri bei za baadaye wala faida yako. Ukiweza kuhifadhi nyanya mahali pa baridi, hudumu takriban siku 4 hadi 7. Usipoweza kuzihifadhi mahali pa baridi au zikiwa zimeiva, ziuze au uzishiriki sasa.","delete":"Futa","confirmDelete":"Futa rekodi hii ya mavuno?","deleted":"Rekodi ya mavuno imefutwa.","errQty":"Weka kiasi.","errQtyNumber":"Weka kiasi kwa namba tu, kama 3.","errQtyHigh":"Weka kiasi chini ya 100,000."},"check":{"maizeTarp":"Weka mahindi kwenye turubai au mkeka safi, si ardhini. Zuia mvua, umande na wanyama.","maizeTurn":"Tandaza mahindi kwenye tabaka moja. Yapindue kila saa jua. Punje zilizokobolewa zipindue mara kadhaa kwa siku.","maizeTest":"Jaribu ukavu: uma punje safi. Mahindi makavu ni magumu na hupasuka kwa sauti kali. Mbichi ni laini na hushikilia meno. Rudia kila siku hadi yakauke.","maizeLimit":"Mahindi yakiwa bado mbichi baada ya siku 10 hadi 15, ukungu unaweza kumea. Yakaushe zaidi au omba msaada.","maizeStore":"Yakiwa makavu (13% au chini), yahifadhi yamefungwa kwenye mifuko safi isiyopitisha hewa (hermetic) kama PICS, juu ya pallets. Zuia panya.","tomatoHarvest":"Vuna asubuhi baridi. Weka matunda kivulini na mbali na jua kali.","tomatoSort":"Ondoa matunda yaliyoharibika. Panga kwenye kreti ngumu safi za plastiki. Usitumie magunia au neti nyekundu.","tomatoStore":"Weka matunda mahali pa baridi (13–15°C ukiweza) na uangalie kila siku.","tomatoSell":"Nyanya zilizoiva hudumu takriban siku 4 hadi 7 kwa 13–15°C. Uza au shiriki zilizoiva haraka usipoweza kuzihifadhi mahali pa baridi."},"backup":{"title":"Hifadhi nakala ya data yangu yote","lead":"Nakili maandishi haya ili kuhifadhi bei, machapisho, mavuno na mipangilio yako. Yatumie kuyahamishia kwenye simu mpya.","privacy":"Maandishi ya nakala yana namba zako za simu na rekodi. Yafiche.","export":"Tengeneza maandishi ya nakala","copy":"Nakili maandishi ya nakala","copied":"Maandishi ya nakala yamenakiliwa.","import":"Leta maandishi ya nakala","importPh":"Bandika maandishi yako ya nakala hapa","exportPh":"Gusa Tengeneza maandishi ya nakala kuona nakala yako hapa.","exportLabel":"Maandishi yako ya nakala","importLabel":"Bandika maandishi ya nakala","importOk":"Nakala imeletwa. Bei, machapisho, mavuno na mipangilio vimerejeshwa.","importErr":"Haya si maandishi halali ya nakala ya Mavuno. Hakuna kilichobadilishwa.","storageErr":"Imeshindikana kuhifadhi nakala kwenye simu hii. Huenda kumbukumbu imejaa; fanya nafasi na ujaribu tena.","confirm":"Leta nakala hii? Itabadilisha bei, machapisho, mavuno na mipangilio kwenye simu hii."},"calendar":{"title":"Misimu ya mvua nchini {country} (kwa kukausha na kuvuna)","long":"Mvua kubwa: Machi hadi Mei. Mvua hufanya kukausha kuwa kugumu. Angalia anga kabla ya kuvuna au kukausha.","short":"Mvua fupi: Oktoba hadi Desemba. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","other":"Baadhi ya maeneo ya pwani, Ziwa Victoria na nyanda za juu magharibi pia hupata mvua kati ya Juni na Agosti.","source":"Chanzo: Idara ya Hali ya Hewa ya Kenya, Hali ya Tabianchi nchini Kenya 2023. Ni misimu ya kawaida, si utabiri wa wiki hii.","sourceLink":"Fungua ripoti ya KMD","et1":"Belg (mvua fupi): Februari hadi Mei. Angalia anga kabla ya kuvuna au kukausha.","et2":"Kiremt (mvua kubwa): Juni hadi Septemba. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uhifadhi nafaka iliyokauka tu.","et3":"Bega (msimu wa ukame): Oktoba hadi Januari. Baadhi ya nyanda za chini za kusini na kusini-mashariki bado hupata mvua.","etSource":"Chanzo: Taasisi ya Hali ya Hewa ya Ethiopia, Hali ya Tabianchi 2023. Ni misimu ya kawaida, si utabiri wa wiki hii.","etLink":"Fungua ripoti ya EMI","mw1":"Mvua kubwa: Oktoba hadi Aprili. Mvua nyingi hunyesha Novemba hadi Aprili, na kilele ni Januari na Februari.","mw2":"Msimu wa ukame: Mei hadi Septemba. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu.","mw3":"Mvua inaweza kuanza kwa kuchelewa. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","mwSource":"Chanzo: Idara ya Mabadiliko ya Tabianchi na Huduma za Hali ya Hewa ya Malawi, Hali ya Tabianchi Malawi 2025. Ni misimu ya kawaida, si utabiri wa wiki hii.","mwLink":"Fungua ripoti ya DCCMS"},"region":{"country":"Nchi","selectLabel":"Chagua nchi yako","title":"Nchi yako na soko lako","lead":"Chagua nchi yako. Bei, misimu ya mvua na anwani za serikali hufuata uchaguzi huu.","market":"Soko lako (hiari)","marketPh":"Kwa mfano: soko lako la karibu","marketHelp":"Mavuno hutumia hii kupendekeza masoko. Unaweza kuibadilisha baadaye katika Kuhusu.","verified":"Data ya ndani iliyothibitishwa","noData":"Hakuna data ya ndani iliyothibitishwa bado","noDataBody":"Hakuna data ya ndani iliyothibitishwa bado. Andika bei zako mwenyewe.","noDataSeason":"Hakuna data ya ndani iliyothibitishwa bado kuhusu misimu ya mvua nchini {country}.","noDataContacts":"Hakuna data ya ndani iliyothibitishwa bado kuhusu anwani za serikali nchini {country}.","aboutTitle":"Nchi na soko","aboutLead":"Bei, misimu ya mvua, anwani, sarafu na vipimo hufuata nchi yako. Data ya ndani iliyothibitishwa huonyeshwa tu pale tulipothibitisha chanzo rasmi.","saved":"Nchi imebadilishwa kuwa {country}.","guideNote":"Mwongozo huu wa jumla wa kuhifadhi unatumia vyanzo vya FAO. Si maalum kwa {country}.","guideWhere":"Ushauri huu unatoka: FAO. Ona Kuhusu.","checked":"Chanzo kimehakikiwa: {date}."},"read":{"listen":"Sikiliza","stop":"Simamisha","easyTitle":"Maandishi rahisi","noVoice":"Sauti ya {lang} haipatikani kwenye simu hii. Soma maandishi rahisi hapa chini.","unsupported":"Simu hii haiwezi kusoma kwa sauti. Soma maandishi rahisi hapa chini.","close":"Funga","home":"Karibu Mavuno.\nLeo, angalia mambo matatu.\nMoja: bei.\nUliza wafanyabiashara wawili wanatoa bei gani.\nGusa Andika bei ya leo kuhifadhi.\nMbili: mavuno.\nKausha mahindi hadi unyevu wa asilimia kumi na tatu au chini.\nWeka nyanya zilizoiva mahali pa baridi.\nTatu: chakula cha ziada.\nMwambie shule, shirika au jirani.","monthIntro":"Mwezi huu nchini {country}.\n{month}.","monthLine":"{crop}: {price} kwa {unit}.\nSoko: {market}.\nTarehe ya WFP: {date}.","monthUp":"Imepanda asilimia {pct} katika miezi {months}.","monthDown":"Imeshuka asilimia {pct} katika miezi {months}.","monthSame":"Hakuna mabadiliko katika miezi {months}.","monthNone":"Data haitoshi kwa miezi {months}.","monthNote":"Hizi ni bei za jumla.\nSi bei ya leo sokoni kwako.","pricesIntro":"Bei za soko za WFP.\nHizi ni bei za jumla.\nSi bei ya leo sokoni kwako.","guideMaize":"Mwongozo wa mahindi.\nVuna mahindi yakiwa yamekomaa.\nKausha kwenye turubai safi, mkeka au sakafu ya saruji.\nUsiyakaushe kamwe juu ya udongo.\nTandaza mahindi kwenye tabaka moja.\nYapindue takriban kila saa moja.\nYafunike mvua ikinyesha au usiku.\nKausha mahindi hadi unyevu wa asilimia kumi na tatu au chini.\nHifadhi mahindi makavu kwenye mifuko safi isiyopitisha hewa.\nWeka mifuko juu ya moja ya mbao.\nUsile wala usiuze nafaka yenye ukungu.","guideTomato":"Mwongozo wa nyanya.\nChuma nyanya asubuhi mapema au wakati wa baridi ya siku.\nZihifadhi kivulini mara moja.\nChambua kwenye meza safi, si juu ya udongo.\nOndoa zilizokatika, zilizopondwa au zilizooza.\nPakia kwenye kreti safi za plastiki ngumu.\nWeka kreti mahali pa baridi na kivulini.\nKagua kreti kila siku.\nUza au shiriki nyanya zilizoiva kwanza.\nNyanya zilizoiva hudumu siku nne hadi saba kwa digrii kumi na tatu hadi kumi na tano."},"draft":{"title":"Lugha ya rasimu","notice":"Lugha hii ni rasimu. Inaweza kuwa na makosa. Kiingereza na Kiswahili ni lugha zilizokaguliwa.","dismiss":"Sawa, nimeelewa","reopen":"Soma taarifa ya rasimu","bar":"Lugha ya rasimu: inaweza kuwa na makosa.","gapTitle":"Baadhi ya maandishi hapa hayajatafsiriwa bado.","gapBody":"Maandishi yasiyotafsiriwa yanaonyeshwa kwa Kiingereza."},"installTip":{"title":"Ongeza Mavuno kwenye skrini kuu ya simu yako","body":"Weka Mavuno kwenye simu yako. Inafunguka kama programu na inafanya kazi bila mtandao.","dismiss":"Si sasa"},"offlineQueue":{"label":"Imehifadhiwa kwenye simu hii, bado haijatumwa","savedPrice":"Imehifadhiwa kwenye simu hii, bado haijatumwa. Itasawazishwa baadaye.","savedPost":"Imehifadhiwa kwenye simu hii, bado haijatumwa. Itasawazishwa baadaye.","synced":"Umerudi mtandaoni. Vitu vyako vilivyohifadhiwa viko tayari."},"lang":{"loadError":"Imeshindikana kupakia lugha hii. Angalia mtandao wako na ujaribu tena."}}};

/* Draft-language packs (Gĩkũyũ, Dholuo, Kikamba, Lubukusu, Soomaali) live in
   lang-packs.js. That file is loaded only when a draft language is chosen, so the
   first load stays small for English and Kiswahili users. The single-file offline
   build inlines lang-packs.js, so the packs are already present there. */
var LANG_PACKS_FILE = './lang-packs.js';
var DRAFT_PACK_CODES = ['ki', 'luo', 'kam', 'bxk', 'so'];
var appliedPackCodes = {};
var langPacksLoading = false;
var langPacksCallbacks = [];

function applyExtraPacks() {
  Object.keys(EXTRA_PACKS).forEach(function (code) {
    if (appliedPackCodes[code]) return;
    var pack = EXTRA_PACKS[code];
    if (!pack) return;
    if (pack.months) MONTHS[code] = pack.months;
    if (pack.guide) GUIDE[code] = pack.guide;
    if (pack.strings) STRINGS[code] = pack.strings;
    if (pack.sources) {
      SOURCES.forEach(function (src, i) {
        src.use[code] = pack.sources[i];
      });
    }
    appliedPackCodes[code] = true;
  });
}

function langPacksReady() {
  return DRAFT_PACK_CODES.every(function (code) {
    return !!(EXTRA_PACKS[code] && EXTRA_PACKS[code].strings);
  });
}

function finishLangPacks(ok) {
  langPacksLoading = false;
  applyExtraPacks();
  var ready = langPacksReady();
  var waiting = langPacksCallbacks.slice();
  langPacksCallbacks = [];
  waiting.forEach(function (cb) { cb(ready); });
}

function whenLangPacks(cb) {
  applyExtraPacks();
  if (langPacksReady()) {
    cb(true);
    return;
  }
  langPacksCallbacks.push(cb);
  if (langPacksLoading) return;
  langPacksLoading = true;
  var script = document.createElement('script');
  script.src = LANG_PACKS_FILE;
  script.async = true;
  script.onload = function () { finishLangPacks(true); };
  script.onerror = function () { finishLangPacks(false); };
  var parent = document.head || document.body || document.documentElement;
  if (parent && typeof parent.appendChild === 'function') parent.appendChild(script);
  else finishLangPacks(false);
}

/* Round 10 draft-language review manifest (machine-drafted text awaiting a native speaker).
   Every key listed here is NEW or EDITED draft text. All other draft strings were
   carried over from earlier rounds. English and Kiswahili are the checked languages. */
var DRAFT_REVIEW_ROUND10 = {
  added: {"ki":["home.heroEyebrow","home.heroTitle","home.heroText","home.heroNote","home.recordToday","home.openGuide","home.pricesLink","prices.shareWhatsApp","prices.shareSms","prices.shareWfp","prices.shareOwn","prices.shareWfpAria","prices.shareOwnAria","prices.shareSmsWfpAria","prices.shareSmsOwnAria","draft.title","draft.notice","draft.dismiss","draft.reopen","draft.bar","draft.gapTitle","draft.gapBody"],"luo":["home.heroEyebrow","home.heroTitle","home.heroText","home.heroNote","home.recordToday","home.openGuide","home.pricesLink","prices.shareWhatsApp","prices.shareSms","prices.shareWfp","prices.shareOwn","prices.shareWfpAria","prices.shareOwnAria","prices.shareSmsWfpAria","prices.shareSmsOwnAria","draft.title","draft.notice","draft.dismiss","draft.reopen","draft.bar","draft.gapTitle","draft.gapBody"],"kam":["home.heroEyebrow","home.heroTitle","home.heroText","home.heroNote","home.recordToday","home.openGuide","home.pricesLink","prices.shareWhatsApp","prices.shareSms","prices.shareWfp","prices.shareOwn","prices.shareWfpAria","prices.shareOwnAria","prices.shareSmsWfpAria","prices.shareSmsOwnAria","draft.title","draft.notice","draft.dismiss","draft.reopen","draft.bar","draft.gapTitle","draft.gapBody"],"bxk":["home.heroEyebrow","home.heroTitle","home.heroText","home.heroNote","home.recordToday","home.openGuide","home.pricesLink","prices.shareWhatsApp","prices.shareSms","prices.shareWfp","prices.shareOwn","prices.shareWfpAria","prices.shareOwnAria","prices.shareSmsWfpAria","prices.shareSmsOwnAria","draft.title","draft.notice","draft.dismiss","draft.reopen","draft.bar","draft.gapTitle","draft.gapBody"],"so":["home.heroEyebrow","home.heroTitle","home.heroText","home.heroNote","home.recordToday","home.openGuide","home.pricesLink","prices.shareWhatsApp","prices.shareSms","prices.shareWfp","prices.shareOwn","prices.shareWfpAria","prices.shareOwnAria","prices.shareSmsWfpAria","prices.shareSmsOwnAria","draft.title","draft.notice","draft.dismiss","draft.reopen","draft.bar","draft.gapTitle","draft.gapBody"]},
  edited: {"ki":["meta.desc","home.lead","home.harvestTitle","home.priceTitle","home.shareTitle","home.monthLink","home.monthData","prices.title","prices.lead","prices.disclaimer","prices.listTitle","prices.listNote","prices.refTitle","prices.refBadge","prices.refNote","prices.refNoteAny","region.selectLabel","region.lead","region.marketHelp","about.lead","about.trustBody","langPicker.draftNote"],"luo":["home.lead","home.harvestTitle","home.priceTitle","home.shareTitle","home.monthLink","home.monthData","prices.title","prices.lead","prices.disclaimer","prices.listTitle","prices.listNote","prices.refTitle","prices.refBadge","prices.refNote","prices.refNoteAny"],"kam":["meta.desc","home.lead","home.harvestTitle","home.priceTitle","home.shareTitle","home.monthLink","home.monthData","prices.title","prices.lead","prices.disclaimer","prices.listTitle","prices.listNote","prices.emptyTitle","prices.refTitle","prices.refBadge","prices.refNote","prices.refNoteAny","region.selectLabel","region.lead","about.lead","about.trustBody","langPicker.draftNote"],"bxk":["home.lead","home.harvestTitle","home.priceTitle","home.shareTitle","home.monthLink","home.monthData","prices.title","prices.lead","prices.disclaimer","prices.listTitle","prices.refTitle","prices.refBadge","prices.refNote","prices.refNoteAny"],"so":["home.lead","home.harvestTitle","home.priceTitle","home.shareTitle","home.monthLink","home.monthData","prices.title","prices.lead","prices.disclaimer","prices.listTitle","prices.listNote","prices.refTitle","prices.refBadge","prices.refNote","prices.refNoteAny"]},
  draftGroup: ["title","notice","dismiss","reopen","bar","gapTitle","gapBody"]
};

var UI_ICONS = {
  phone: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.5 2.1L8.1 9.9a16 16 0 0 0 6 6l1.2-1.2a2 2 0 0 1 2.1-.5c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.7 2z"></path></svg>',
  sms: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
  trash: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16"></path><path d="M9 7V4h6v3"></path><path d="M6 7l1 13h10l1-13"></path><path d="M10 11v5M14 11v5"></path></svg>',
  clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
  check: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5 10 17.5 19.5 7"></path></svg>',
  undo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10h10a5 5 0 0 1 0 10h-4"></path><path d="M8 6l-4 4 4 4"></path></svg>',
  speaker: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 9v6h4l5 4V5L8 9H4z"></path><path d="M16 9.5a4 4 0 0 1 0 5"></path><path d="M18.5 7a7.5 7.5 0 0 1 0 10"></path></svg>',
  stop: '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="6" y="6" width="12" height="12" rx="2" fill="currentColor"></rect></svg>',
  whatsapp: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 11.5a8.5 8.5 0 0 1-12.5 7.4L3 21l2.1-5.4A8.5 8.5 0 1 1 21 11.5z"></path><path d="M9.2 8.2c.2 2.8 3.3 5.9 6.1 6.1l1-1.5-1.9-1-1 .9a6.5 6.5 0 0 1-2.6-2.6l.9-1-1-1.9z"></path></svg>'
};

var CROP_ICONS = {
  maize: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><path d="M20 5c5 4 7 9 7 15s-2 11-7 15c-5-4-7-9-7-15s2-11 7-15z" fill="#e0a52e"></path><path d="M20 9v20M15 13c2 2 2 5 0 7M25 13c-2 2-2 5 0 7M15 22c2 2 2 4 0 6M25 22c-2 2-2 4 0 6" fill="none" stroke="#7a4b00" stroke-width="1.8" stroke-linecap="round"></path><path d="M13 30c-3-2-5-6-5-10 3 1 5 4 6 7M27 30c3-2 5-6 5-10-3 1-5 4-6 7" fill="#2c7a4b"></path></svg>',
  tomato: '<svg viewBox="0 0 40 40" width="38" height="38" aria-hidden="true" focusable="false"><circle cx="20" cy="23" r="12" fill="#d94a32"></circle><path d="M20 12c0-4 2-6 5-7M20 12c-2-4-5-5-8-5M20 12c3-1 6-1 9 1M20 12c-3-1-6 0-8 2" fill="none" stroke="#1f7a4a" stroke-width="2.4" stroke-linecap="round"></path><path d="M14 22c1-3 3-5 6-6" fill="none" stroke="#f59a8a" stroke-width="2" stroke-linecap="round"></path></svg>'
};

var state = {
  lang: 'en',
  region: 'ke',
  market: '',
  tab: 'home',
  welcomeOpen: false,
  langModalOpen: false,
  draftModalOpen: false,
  draftModalReturnFocus: null,
  textSize: 'normal',
  prices: [],
  posts: [],
  harvests: [],
  queue: [],
  priceCrop: 'maize',
  priceUnit: 'bag90',
  priceUnitTouched: false,
  harvestCrop: 'maize',
  harvestUnit: 'kg',
  harvestCondition: 'dry',
  harvestConditionTouched: false,
  hideSurplusForm: false,
  showCollected: false,
  openHistory: new Set(),
  lastPostedId: null,
  postShareText: '',
  listShareText: '',
  toastTimer: null
};
var installTipDismissedThisVisit = false;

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

function activeRegion() {
  return REGIONS[state.region] || REGIONS.ke;
}

function countryName(code) {
  code = code || state.region;
  var names = COUNTRY_NAMES[state.lang] || COUNTRY_NAMES.en;
  return (names && names[code]) || (REGIONS[code] && REGIONS[code].name) || REGIONS.ke.name;
}

function regionSnapshot() {
  if (typeof PRICE_SNAPSHOTS !== 'undefined' && PRICE_SNAPSHOTS && PRICE_SNAPSHOTS[state.region]) return PRICE_SNAPSHOTS[state.region];
  if (state.region === 'ke' && typeof PRICE_SNAPSHOT !== 'undefined') return PRICE_SNAPSHOT;
  return null;
}

function money(value) {
  return activeRegion().symbol + ' ' + fmtNum(value);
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
  var suggestions = activeRegion().markets || [];
  for (var i = 0; i < suggestions.length; i++) {
    var suggestion = suggestions[i];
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

function activeSourceNumbers() {
  var region = activeRegion();
  return Array.isArray(region.sources) ? region.sources.slice() : [];
}

function activeSources() {
  var allowed = activeSourceNumbers();
  return SOURCES.filter(function (src) { return allowed.indexOf(src.n) !== -1; });
}

function citeText(text) {
  var allowed = activeSourceNumbers();
  return esc(text).replace(/\[(\d+)\]/g, function (match, n) {
    if (allowed.indexOf(Number(n)) === -1) return '';
    return '<button type="button" class="cite" data-source="' + n + '" aria-label="' + esc(t('sources.cite', { n: n })) + '">[' + n + ']</button>';
  });
}

/* ---------------------------- Storage and data ---------------------------- */

function sanitizePrices(raw) {
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (p) {
    if (!p || typeof p !== 'object') return;
    if (CROPS.indexOf(p.crop) === -1 || UNITS.indexOf(p.unit) === -1) return;
    var market = cleanText(p.market, 60);
    var price = Number(p.price);
    var date = typeof p.date === 'string' && parseISODate(p.date) ? p.date : '';
    if (!market || !isFinite(price) || price <= 0 || price > MAX_PRICE || !date) return;
    var id = (typeof p.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(p.id)) ? p.id : makeId('pr');
    var regionCode = REGION_CODES.indexOf(p.region) !== -1 ? p.region : 'ke';
    var currency = (typeof p.currency === 'string' && /^[A-Z]{3}$/.test(p.currency)) ? p.currency : REGIONS[regionCode].currency;
    var entry = {
      id: id,
      crop: p.crop,
      unit: p.unit,
      market: market,
      price: Math.round(price * 100) / 100,
      size: cleanText(p.size, 40),
      date: date,
      enteredAt: Number(p.enteredAt) || 0,
      region: regionCode,
      currency: currency
    };
    if (p.pending === true) entry.pending = true;
    out.push(entry);
  });
  return out.slice(-3000);
}

function loadPrices() {
  return sanitizePrices(loadJSON(STORE_KEYS.prices, []));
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
  var post = {
    id: id, food: food, qty: qty, place: place, phone: phone,
    contact: contact, pickup: pickup, postedAt: ts, shared: !!isShared, collected: collected
  };
  if (o.pg === true || o.pending === true) post.pending = true;
  return post;
}

function sanitizePosts(raw) {
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (p) {
    if (!p || typeof p !== 'object') return;
    var post = postFromShared({ i: p.id, f: p.food, q: p.qty, p: p.place, n: p.phone, t: p.postedAt, a: p.contact, w: p.pickup, c: p.collected, pg: p.pending === true }, p.shared === true);
    if (post) out.push(post);
  });
  return out.slice(-500);
}

function loadPosts() {
  return sanitizePosts(loadJSON(STORE_KEYS.posts, []));
}

/* ---------------------------- Offline queue ---------------------------- */

function isOffline() {
  return navigator.onLine === false;
}

function sanitizeQueue(raw) {
  if (!Array.isArray(raw)) return [];
  var out = [];
  var seen = {};
  raw.forEach(function (q) {
    if (!q || typeof q !== 'object') return;
    if (q.kind !== 'price' && q.kind !== 'post') return;
    if (typeof q.refId !== 'string' || !/^[a-zA-Z0-9_-]{1,48}$/.test(q.refId)) return;
    var key = q.kind + '|' + q.refId;
    if (seen[key]) return;
    seen[key] = true;
    out.push({
      id: (typeof q.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(q.id)) ? q.id : makeId('q'),
      kind: q.kind,
      refId: q.refId,
      at: Number(q.at) || 0,
      region: REGION_CODES.indexOf(q.region) !== -1 ? q.region : 'ke'
    });
  });
  return out.slice(-500);
}

function loadQueue() {
  return sanitizeQueue(loadJSON(STORE_KEYS.queue, []));
}

function enqueuePending(kind, refId, regionCode) {
  if (kind !== 'price' && kind !== 'post') return;
  var exists = state.queue.some(function (q) { return q.kind === kind && q.refId === refId; });
  if (exists) return;
  var item = { id: makeId('q'), kind: kind, refId: refId, at: Date.now(), region: regionCode || state.region };
  state.queue = state.queue.concat([item]).slice(-500);
  saveJSON(STORE_KEYS.queue, state.queue);
}

function countPending() {
  var n = 0;
  state.prices.forEach(function (p) { if (p.pending === true) n++; });
  state.posts.forEach(function (p) { if (p.pending === true) n++; });
  return n;
}

function withoutPending(list) {
  return list.map(function (item) {
    if (item.pending !== true) return item;
    var copy = {};
    Object.keys(item).forEach(function (k) {
      if (k !== 'pending') copy[k] = item[k];
    });
    return copy;
  });
}

/* There is no server. "Sync" means the queue is released once the phone is back
   online: the "not sent yet" labels are cleared and the items are ready to share. */
function syncQueue() {
  if (isOffline()) return false;
  if (!state.queue.length && countPending() === 0) return false;
  var prices = withoutPending(state.prices);
  var posts = withoutPending(state.posts);
  saveJSON(STORE_KEYS.prices, prices);
  saveJSON(STORE_KEYS.posts, posts);
  state.prices = prices;
  state.posts = posts;
  state.queue = [];
  saveJSON(STORE_KEYS.queue, state.queue);
  renderPriceList();
  renderSurplusList();
  renderHome();
  showToast(t('offlineQueue.synced'), 'ok');
  return true;
}

function pendingPillHtml(isPending, extraClass) {
  if (!isPending) return '';
  return '<span class="offline-pill' + (extraClass ? ' ' + extraClass : '') + '" data-offline-label="true">' + esc(t('offlineQueue.label')) + '</span>';
}

function addDaysISO(iso, days) {
  var d = parseISODate(iso);
  if (!d) return iso;
  d.setDate(d.getDate() + days);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

function monthsBeforeISO(iso, months) {
  var d = parseISODate(iso);
  if (!d) return '';
  var y = d.getFullYear();
  var m = d.getMonth() - months;
  while (m < 0) { m += 12; y -= 1; }
  var lastDay = new Date(y, m + 1, 0).getDate();
  var day = Math.min(d.getDate(), lastDay);
  return y + '-' + String(m + 1).padStart(2, '0') + '-' + String(day).padStart(2, '0');
}

function checklistFor(harvest) {
  if (harvest.crop === 'maize') {
    return [
      { key: 'maizeTarp', due: 0, src: [1, 2] },
      { key: 'maizeTurn', due: 0, src: [1] },
      { key: 'maizeTest', due: 1, src: [2] },
      { key: 'maizeLimit', due: 10, src: [4] },
      { key: 'maizeStore', due: 14, src: [1, 3, 10] }
    ];
  }
  return [
    { key: 'tomatoHarvest', due: 0, src: [5, 6] },
    { key: 'tomatoSort', due: 0, src: [6, 7, 8] },
    { key: 'tomatoStore', due: 1, src: [5] },
    { key: 'tomatoSell', due: 4, src: [5, 6] }
  ];
}

function sanitizeHarvest(o) {
  if (!o || typeof o !== 'object') return null;
  if (CROPS.indexOf(o.crop) === -1 || FORM_UNITS.indexOf(o.unit) === -1) return null;
  var qty = Number(o.qty);
  if (!isFinite(qty) || qty <= 0 || qty > MAX_QTY) return null;
  var date = (typeof o.date === 'string' && parseISODate(o.date)) ? o.date : '';
  if (!date || date > todayISO()) return null;
  var id = (typeof o.id === 'string' && /^[a-zA-Z0-9_-]{1,48}$/.test(o.id)) ? o.id : makeId('h');
  var checks = {};
  if (o.checks && typeof o.checks === 'object') {
    checklistFor({ crop: o.crop }).forEach(function (item) {
      if (o.checks[item.key] === true) checks[item.key] = true;
    });
  }
  return {
    id: id,
    crop: o.crop,
    qty: Math.round(qty * 100) / 100,
    unit: o.unit,
    date: date,
    condition: o.condition === 'fresh' ? 'fresh' : 'dry',
    checks: checks,
    createdAt: Number(o.createdAt) || Date.now()
  };
}

function loadHarvests() {
  var raw = loadJSON(STORE_KEYS.harvests, []);
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (o) {
    var h = sanitizeHarvest(o);
    if (h) out.push(h);
  });
  return out.slice(-MAX_HARVEST);
}

function groupsForPrices() {
  var map = new Map();
  state.prices.filter(function (p) { return p.region === state.region; }).forEach(function (p) {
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

/* ---------------------------- WFP series, trends and month card ---------------------------- */

function snapshotSeries() {
  var snap = regionSnapshot();
  if (!snap || !Array.isArray(snap.series)) return [];
  return snap.series;
}

function seriesFor(crop) {
  var list = snapshotSeries();
  for (var i = 0; i < list.length; i++) if (list[i].crop === crop) return list[i];
  return null;
}

function trendForPoints(points, months) {
  if (!Array.isArray(points) || !points.length) return null;
  var latest = points[points.length - 1];
  var target = monthsBeforeISO(latest[0], months);
  var old = null;
  for (var i = 0; i < points.length; i++) {
    if (points[i][0] === target) { old = points[i]; break; }
  }
  if (!old || !(Number(old[1]) > 0) || !(Number(latest[1]) > 0)) return null;
  return {
    months: months,
    from: Number(old[1]),
    date: old[0],
    latest: Number(latest[1]),
    latestDate: latest[0],
    pct: ((Number(latest[1]) - Number(old[1])) / Number(old[1])) * 100
  };
}

function trendChangeText(tr) {
  if (!tr) return t('prices.trendNone');
  if (Math.abs(tr.pct) < 0.05) return t('prices.trendSame');
  return t(tr.pct > 0 ? 'prices.trendUp' : 'prices.trendDown') + ' ' + fmtPct(Math.abs(tr.pct)) + '%';
}

function bestWfpMarket(series) {
  if (!series || !Array.isArray(series.markets)) return null;
  var best = null;
  var bestScore = -1;
  series.markets.forEach(function (m) {
    if (!m || !Array.isArray(m.points) || !m.points.length) return;
    var tr3 = trendForPoints(m.points, 3);
    var tr12 = trendForPoints(m.points, 12);
    var score = (tr12 ? 4 : 0) + (tr3 ? 2 : 0) + m.points.length / 1000;
    if (score > bestScore) {
      bestScore = score;
      best = { market: m.market, region: m.region, points: m.points, latest: m.points[m.points.length - 1], tr3: tr3, tr12: tr12 };
    }
  });
  return best;
}

function monthSeasonKey(monthIndex) {
  if (monthIndex <= 1) return 'dry';
  if (monthIndex <= 4) return 'long';
  if (monthIndex <= 8) return 'cool';
  return 'short';
}

function monthSeasonValue(monthIndex) {
  var map = activeRegion().seasonMap;
  if (Array.isArray(map) && map[monthIndex]) return map[monthIndex];
  return monthSeasonKey(monthIndex);
}

function renderMonthCard() {
  if (!els.monthCard) return;
  var now = new Date();
  var months = MONTHS[state.lang] || MONTHS.en;
  var monthLabel = months[now.getMonth()] + ' ' + now.getFullYear();
  var region = activeRegion();
  var country = countryName(state.region);
  var snap = regionSnapshot();
  var rows = [];
  var noData = !region.verified || !snap || !Array.isArray(snap.series) || !snap.series.length;
  if (!noData) {
    CROPS.forEach(function (crop) {
      var series = seriesFor(crop);
      var info = series ? bestWfpMarket(series) : null;
      if (!info) return;
      var t3 = t('prices.trend3', { change: trendChangeText(info.tr3) });
      var t12 = t('prices.trend12', { change: trendChangeText(info.tr12) });
      var waText = buildWfpShareText(crop, series, info.market, info.latest);
      rows.push(
        '<li class="month-price-row">' +
          '<div class="month-price-head">' +
            '<strong class="month-crop">' + esc(t('crops.' + crop)) + '</strong>' +
            '<span class="month-price-main">' + esc(t('prices.refLatest', { price: money(info.latest[1]), unit: readUnit(series) })) + '</span>' +
          '</div>' +
          '<p class="month-perkg">' + esc(t('prices.perKg', { price: money(info.latest[1] / series.unitKg) })) + '</p>' +
          '<p class="month-market">' + esc(info.market) + ' · ' + esc(fmtDate(info.latest[0])) + '</p>' +
          '<p class="month-trends">' + esc(t3) + ' · ' + esc(t12) + '</p>' +
          shareLinksHtml(waText, 'prices.shareWfpAria', 'prices.shareSmsWfpAria') +
        '</li>'
      );
    });
  }
  var note = '', footer = '';
  if (noData) {
    note = '<p class="month-note region-empty">' + esc(t('region.noDataBody')) + '</p>';
  } else {
    note = '<p class="month-note">' + esc(t('month.' + monthSeasonValue(now.getMonth()))) + '</p>';
    footer = '<p class="month-source">' + esc(t('home.monthData', { date: fmtDate(snap.dataDate) })) + ' ' + esc(t('home.monthSource', { met: region.metName })) + '</p>';
  }
  els.monthCard.innerHTML =
    '<div class="month-head">' +
      '<span class="month-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M7 3v4M17 3v4M3 10h18"></path><path d="M8 14h2M14 14h2M8 17h2"></path></svg></span>' +
      '<div class="month-head-text"><p class="eyebrow">' + esc(t('home.monthTitle', { country: country })) + '</p><h2 id="monthTitle">' + esc(monthLabel) + '</h2></div>' +
    '</div>' +
    note +
    (rows.length ? '<ul class="month-prices">' + rows.join('') + '</ul>' : '') +
    footer +
    '<div class="month-foot">' +
      '<button type="button" class="btn btn-secondary btn-small" data-goto="prices">' +
        '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M9 8h6M9 12h6M12 8v8"></path></svg>' +
        '<span>' + esc(t('home.monthLink')) + '</span>' +
      '</button>' +
      readButtonHtml('month') +
    '</div>';
}

/* ---------------------------- Read aloud and easy text ---------------------------- */

var READ_LANGS = ['en', 'sw'];
var readState = { kind: null, speaking: false, token: 0, easyOpen: false, lastFocus: null };

function readButtonInner(active) {
  return (active ? UI_ICONS.stop : UI_ICONS.speaker) + '<span>' + esc(t(active ? 'read.stop' : 'read.listen')) + '</span>';
}

function readButtonHtml(kind, extraClass) {
  if (READ_LANGS.indexOf(state.lang) === -1) return '';
  var active = readState.speaking && readState.kind === kind;
  return '<button type="button" class="btn btn-secondary btn-listen' + (extraClass ? ' ' + extraClass : '') + (active ? ' is-reading' : '') + '" data-read="' + esc(kind) + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
    readButtonInner(active) + '</button>';
}

function updateReadButtons() {
  document.querySelectorAll('[data-read]').forEach(function (btn) {
    var active = readState.speaking && readState.kind === btn.getAttribute('data-read');
    btn.classList.toggle('is-reading', active);
    btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    btn.innerHTML = readButtonInner(active);
  });
}

function speechAvailable() {
  return typeof window !== 'undefined' && window.speechSynthesis && typeof window.SpeechSynthesisUtterance === 'function';
}

function getVoicesList() {
  if (!speechAvailable()) return [];
  try {
    var list = window.speechSynthesis.getVoices();
    return Array.isArray(list) ? list : [];
  } catch (e) {
    return [];
  }
}

/* Pick a matching voice for English or Kiswahili. Return null when none matches. */
function pickVoice(code) {
  var voices = getVoicesList();
  if (!voices.length) return null;
  var prefs = code === 'sw'
    ? ['sw-ke', 'sw-tz', 'sw']
    : ['en-ke', 'en-gb', 'en-us', 'en'];
  function norm(v) {
    return String((v && v.lang) || '').toLowerCase().replace(/_/g, '-');
  }
  for (var p = 0; p < prefs.length; p++) {
    var pref = prefs[p];
    var found = [];
    for (var i = 0; i < voices.length; i++) {
      var lang = norm(voices[i]);
      var match = pref.indexOf('-') !== -1 ? lang === pref : (lang === pref || lang.indexOf(pref + '-') === 0);
      if (match) found.push(voices[i]);
    }
    if (found.length) {
      for (var j = 0; j < found.length; j++) {
        if (found[j].localService === true) return found[j];
      }
      return found[0];
    }
  }
  return null;
}

/* Prices written the way a person says them aloud. */
function speechMoney(value) {
  var region = activeRegion();
  var n = fmtNum(value);
  if (region.currency === 'KES') return state.lang === 'sw' ? n + ' shilingi' : n + ' shillings';
  if (region.currency === 'ETB') return n + ' birr';
  if (region.currency === 'MWK') return n + ' kwacha';
  return (region.symbol || '') + ' ' + n;
}

function readUnit(series) {
  var map = { '1 kg': 'kg', '50 kg bag': 'bag50', '90 kg bag': 'bag90', '100 kg bag': 'bag100', '1 crate': 'crate', '1 bucket': 'bucket' };
  var key = series && map[series.unit];
  if (key) {
    var label = t('units.' + key);
    return state.lang === 'sw' ? label.charAt(0).toLowerCase() + label.slice(1) : label;
  }
  var crate = series && /^(\d+)\s*kg crate$/.exec(series.unit || '');
  if (crate) return state.lang === 'sw' ? 'kreti ya kilo ' + crate[1] : crate[1] + ' kg crate';
  return String((series && series.unit) || '');
}

function buildReadTrend(tr, months) {
  if (!tr) return t('read.monthNone', { months: months });
  if (Math.abs(tr.pct) < 0.05) return t('read.monthSame', { months: months });
  return t(tr.pct > 0 ? 'read.monthUp' : 'read.monthDown', { pct: fmtPct(Math.abs(tr.pct)), months: months });
}

function buildReadScript(kind) {
  if (kind === 'home') return t('read.home');
  if (kind === 'guide-maize') return t('read.guideMaize');
  if (kind === 'guide-tomato') return t('read.guideTomato');
  if (kind !== 'month' && kind !== 'prices') return '';
  var parts = [];
  var region = activeRegion();
  var snap = regionSnapshot();
  var noData = !region.verified || !snap || !Array.isArray(snap.series) || !snap.series.length;
  if (kind === 'month') {
    var now = new Date();
    var months = MONTHS[state.lang] || MONTHS.en;
    var season = String(t('month.' + monthSeasonValue(now.getMonth())));
    parts.push(t('read.monthIntro', {
      country: countryName(state.region),
      month: months[now.getMonth()] + ' ' + now.getFullYear()
    }));
    var seasonLines = season.match(/[^.!?]+[.!?]+/g) || [season];
    seasonLines.forEach(function (line) {
      if (line.trim()) parts.push(line.trim());
    });
  } else {
    parts.push(t('read.pricesIntro'));
  }
  if (noData) {
    parts.push(t('region.noDataBody'));
    return parts.join('\n');
  }
  CROPS.forEach(function (crop) {
    var series = seriesFor(crop);
    var info = series ? bestWfpMarket(series) : null;
    if (!info) return;
    parts.push(t('read.monthLine', {
      crop: t('crops.' + crop),
      price: speechMoney(info.latest[1]),
      unit: readUnit(series),
      market: info.market,
      date: fmtDate(info.latest[0])
    }));
    parts.push(buildReadTrend(info.tr3, 3));
    parts.push(buildReadTrend(info.tr12, 12));
  });
  if (kind === 'month') parts.push(t('read.monthNote'));
  parts.push(t('home.monthData', { date: fmtDate(snap.dataDate) }));
  return parts.join('\n');
}

function openEasyRead(script, noteKey, vars) {
  if (!els.easyRead) return;
  var lines = String(script || '').split('\n').map(function (line) { return line.trim(); }).filter(function (line) { return line.length > 0; });
  if (!readState.easyOpen) readState.lastFocus = document.activeElement;
  if (els.easyReadNote) {
    var note = noteKey ? t(noteKey, vars) : '';
    els.easyReadNote.textContent = note;
    els.easyReadNote.hidden = !note;
  }
  if (els.easyReadList) {
    els.easyReadList.innerHTML = lines.map(function (line) { return '<li>' + esc(line) + '</li>'; }).join('');
  }
  els.easyRead.hidden = false;
  readState.easyOpen = true;
  if (els.easyReadClose) {
    try { els.easyReadClose.focus({ preventScroll: true }); } catch (e) { els.easyReadClose.focus(); }
  }
}

function closeEasyRead(restoreFocus) {
  if (!els.easyRead) return;
  els.easyRead.hidden = true;
  readState.easyOpen = false;
  var target = readState.lastFocus;
  readState.lastFocus = null;
  if (restoreFocus !== false && target && typeof target.focus === 'function' && document.body && document.body.contains(target)) {
    try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); }
  }
}

function stopReading(update) {
  readState.token += 1;
  readState.speaking = false;
  readState.kind = null;
  if (speechAvailable()) {
    try { window.speechSynthesis.cancel(); } catch (e) { /* Nothing is playing. */ }
  }
  if (update !== false) updateReadButtons();
}

function speakRead(kind) {
  stopReading(false);
  var script = buildReadScript(kind);
  if (!script) return;
  var token = readState.token;
  var nativeName = languageMeta(state.lang).native;
  function fallback() {
    if (token !== readState.token) return;
    readState.speaking = false;
    readState.kind = null;
    updateReadButtons();
    openEasyRead(script, 'read.noVoice', { lang: nativeName });
  }
  if (!speechAvailable()) {
    openEasyRead(script, 'read.unsupported');
    return;
  }
  var voice = pickVoice(state.lang);
  if (!voice) {
    openEasyRead(script, 'read.noVoice', { lang: nativeName });
    return;
  }
  var lines = script.split('\n').map(function (line) { return line.trim(); }).filter(function (line) { return line.length > 0; });
  readState.kind = kind;
  readState.speaking = true;
  updateReadButtons();
  var index = 0;
  function next() {
    if (token !== readState.token) return;
    if (index >= lines.length) {
      readState.speaking = false;
      readState.kind = null;
      updateReadButtons();
      return;
    }
    var u = new window.SpeechSynthesisUtterance(lines[index]);
    index += 1;
    u.lang = voice.lang || (state.lang === 'sw' ? 'sw-KE' : 'en-KE');
    u.voice = voice;
    u.rate = 0.9;
    u.pitch = 1;
    u.onend = next;
    u.onerror = function (event) {
      if (event && (event.error === 'interrupted' || event.error === 'canceled')) return;
      if (token === readState.token) fallback();
    };
    try {
      window.speechSynthesis.speak(u);
    } catch (e) {
      if (token === readState.token) fallback();
    }
  }
  next();
}

function handleReadClick(selectorHost, event) {
  var btn = event.target.closest ? event.target.closest(selectorHost) : null;
  if (!btn) return false;
  event.preventDefault();
  var kind = btn.getAttribute('data-read');
  if (readState.speaking && readState.kind === kind) stopReading();
  else speakRead(kind);
  return true;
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
    var pill = l.draft ? '<span class="lang-draft">' + esc(t('langPicker.draft')) + '</span>' : '';
    return '<button type="button" class="lang-choice" data-lang="' + l.code + '" lang="' + l.code + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      '<span class="lang-name">' + esc(l.native) + '</span>' + pill +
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
  document.querySelectorAll('.lang-draft').forEach(function (pill) {
    pill.textContent = t('langPicker.draft');
  });
}

function regionChoicesHtml() {
  return REGION_CODES.map(function (code) {
    var r = REGIONS[code];
    var active = code === state.region;
    var pill = '<span class="region-pill' + (r.verified ? ' is-verified' : '') + '">' + esc(t(r.verified ? 'region.verified' : 'region.noData')) + '</span>';
    return '<button type="button" class="lang-choice region-choice" data-region="' + code + '" aria-pressed="' + (active ? 'true' : 'false') + '">' +
      '<span class="lang-name">' + esc(countryName(code)) + '</span>' + pill +
      '<span class="lang-check" aria-hidden="true">✓</span>' +
    '</button>';
  }).join('');
}

function fillMarketList(id) {
  var list = $(id);
  if (!list) return;
  list.innerHTML = '';
  (activeRegion().markets || []).forEach(function (name) {
    var option = document.createElement('option');
    option.value = name;
    list.appendChild(option);
  });
}

function renderPriceUnitChoices() {
  var units = activeRegion().units || ['kg', 'bag50', 'bag90'];
  document.querySelectorAll('[data-unit]').forEach(function (btn) {
    var unit = btn.getAttribute('data-unit');
    btn.hidden = units.indexOf(unit) === -1;
  });
  if (units.indexOf(state.priceUnit) === -1) {
    var defaults = activeRegion().defaultUnit || DEFAULT_UNIT;
    state.priceUnit = defaults[state.priceCrop] || 'kg';
    if (units.indexOf(state.priceUnit) === -1) state.priceUnit = units[0];
  }
  if (els.priceLabel) els.priceLabel.textContent = t('prices.priceLabel', { currency: activeRegion().symbol });
  if (els.priceUnitHelp) els.priceUnitHelp.textContent = t('prices.unitHelpGeneric');
  updatePriceChoiceButtons();
}

function populateRegionSelect() {
  if (!els.regionSelect) return;
  if (!els.regionSelect.options.length) {
    REGION_CODES.forEach(function (code) {
      var option = document.createElement('option');
      option.value = code;
      option.textContent = countryName(code);
      els.regionSelect.appendChild(option);
    });
  } else {
    Array.prototype.forEach.call(els.regionSelect.options, function (option) {
      option.textContent = countryName(option.value);
    });
  }
  els.regionSelect.value = state.region;
}

function renderRegionUI() {
  var region = activeRegion();
  var country = countryName(state.region);
  var tag = $('brandTagline');
  if (tag) tag.textContent = t('brandTagline', { country: country });
  if (els.welcomeRegions) els.welcomeRegions.innerHTML = regionChoicesHtml();
  if (els.welcomeRegionNote) els.welcomeRegionNote.textContent = region.verified ? t('region.verified') : t('region.noData');
  populateRegionSelect();
  fillMarketList('welcomeMarketList');
  fillMarketList('regionMarketList');
  if (els.welcomeMarket) els.welcomeMarket.value = state.market;
  if (els.regionMarket) els.regionMarket.value = state.market;
  renderPriceUnitChoices();
}

function renderCalendar() {
  if (!els.seasonCalendar) return;
  var region = activeRegion();
  var country = countryName(state.region);
  var head = '<div class="calendar-head"><span class="h2-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="3" y="5" width="18" height="16" rx="2"></rect><path d="M7 3v4M17 3v4M3 10h18"></path><path d="M8 14h2M14 14h2M8 17h2"></path></svg></span><h2 id="calendarTitle">' + esc(t('calendar.title', { country: country })) + '</h2></div>';
  if (!region.verified || !region.calendar) {
    els.seasonCalendar.innerHTML = head + '<p class="calendar-source region-empty">' + esc(t('region.noDataSeason', { country: country })) + '</p>';
    return;
  }
  var items = region.calendar.items.map(function (key) {
    return '<li><span>' + esc(t(key)) + '</span></li>';
  }).join('');
  els.seasonCalendar.innerHTML = head +
    '<ul class="calendar-list">' + items + '</ul>' +
    '<p class="calendar-source">' + esc(t(region.calendar.source)) + '</p>' +
    '<a class="source-link" href="' + esc(region.calendar.url) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(t(region.calendar.link)) + '</span> <span aria-hidden="true">↗</span></a>';
}

function renderHelp() {
  if (!els.helpContacts) return;
  var region = activeRegion();
  var country = countryName(state.region);
  if (!region.verified || !Array.isArray(region.contacts) || !region.contacts.length) {
    els.helpContacts.innerHTML = '<p class="about-text region-empty">' + esc(t('region.noDataContacts', { country: country })) + '</p>';
    return;
  }
  els.helpContacts.innerHTML = region.contacts.map(function (c) {
    var detail = c.detailKey ? '<p>' + esc(t(c.detailKey)) + '</p>' : '';
    var calls = (c.phones || []).map(function (p, i) {
      return '<a class="btn ' + (i === 0 ? 'btn-call' : 'btn-secondary') + ' btn-small" href="tel:' + esc(p.tel) + '">' + UI_ICONS.phone + '<span>' + esc(c.phones.length > 1 || c.detailKey ? t('surplus.call') : p.label) + '</span>' + (c.phones.length > 1 || c.detailKey ? '<span>' + esc(p.label) + '</span>' : '') + '</a>';
    }).join('');
    var email = c.email ? '<div class="help-actions"><a class="source-link" href="mailto:' + esc(c.email) + '">' + esc(c.email) + '</a></div>' : '';
    return '<div class="help-contact" data-contact="' + esc(c.source) + '">' +
      '<h3>' + esc(c.name) + '</h3>' + detail +
      '<div class="help-actions">' + calls + '</div>' + email +
      '<div class="help-actions"><a class="source-link" href="' + esc(c.source) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(t('about.helpSource')) + '</span> <span aria-hidden="true">↗</span></a></div>' +
    '</div>';
  }).join('');
}

/* ---------------------------- Draft language notice ---------------------------- */

function isDraftLanguage(code) {
  return languageMeta(code || state.lang).draft === true;
}

function hasAckedDraft(lang) {
  try { return window.localStorage.getItem(STORE_KEYS.draftNoticePrefix + lang) === '1'; } catch (e) { return false; }
}

function markDraftAcked(lang) {
  try { window.localStorage.setItem(STORE_KEYS.draftNoticePrefix + lang, '1'); } catch (e) { /* Notice still closes for this visit. */ }
}

function draftEnglishNotice() {
  return lookupIn(STRINGS.en, 'draft.notice') || '';
}

/* Keys a draft language still needs (human-readable labels plus the growing guide).
   read.* is excluded on purpose: read-aloud is hidden in draft languages. */
function draftMissingLabels(lang) {
  if (!isDraftLanguage(lang)) return [];
  var dict = STRINGS[lang] || {};
  var missing = [];
  function walk(enNode, prefix) {
    if (typeof enNode === 'string') {
      var val = lookupIn(dict, prefix);
      if (typeof val !== 'string' || !val.trim()) missing.push(prefix);
      return;
    }
    if (!enNode || typeof enNode !== 'object') return;
    Object.keys(enNode).forEach(function (key) {
      if (!prefix && key === 'read') return;
      walk(enNode[key], prefix ? prefix + '.' + key : key);
    });
  }
  walk(STRINGS.en, '');
  var gEn = GUIDE.en;
  var g = GUIDE[lang];
  if (!g || !g.maize || !g.tomato) {
    missing.push('guide');
    return missing;
  }
  ['maize', 'tomato'].forEach(function (crop) {
    var want = gEn[crop];
    var got = g[crop];
    if (!got || !Array.isArray(got.steps) || got.steps.length !== want.steps.length) {
      missing.push('guide.' + crop + '.steps');
    }
    Object.keys(want).forEach(function (k) {
      if (k === 'steps') return;
      if (typeof want[k] === 'string' && (typeof got[k] !== 'string' || !got[k].trim())) missing.push('guide.' + crop + '.' + k);
    });
    if (Array.isArray(got.steps)) {
      got.steps.forEach(function (step, i) {
        if (!step || typeof step.title !== 'string' || !step.title.trim() || typeof step.text !== 'string' || !step.text.trim()) {
          missing.push('guide.' + crop + '.steps[' + i + ']');
        }
      });
    }
  });
  return missing;
}

function applyDraftModalText() {
  if (!els.draftModal) return;
  var title = $('draftModalTitle');
  var nativeEl = $('draftModalNative');
  var enEl = $('draftModalEn');
  var ok = $('draftModalOk');
  if (title) title.textContent = t('draft.title');
  if (nativeEl) {
    nativeEl.textContent = t('draft.notice');
    nativeEl.setAttribute('lang', state.lang);
  }
  if (enEl) enEl.textContent = draftEnglishNotice();
  if (ok) ok.textContent = t('draft.dismiss');
}

function renderDraftUI() {
  var isDraft = isDraftLanguage(state.lang);
  var bar = els.draftBar || $('draftBar');
  var barText = els.draftBarText || $('draftBarText');
  var barBtn = els.draftBarBtn || $('draftBarBtn');
  if (bar) bar.hidden = !isDraft || state.welcomeOpen;
  if (isDraft) {
    if (barText) {
      barText.textContent = t('draft.bar');
      barText.setAttribute('lang', state.lang);
    }
    if (barBtn) {
      var label = t('draft.reopen') + ' / ' + (lookupIn(STRINGS.en, 'draft.reopen') || '');
      barBtn.textContent = label;
      barBtn.setAttribute('lang', state.lang);
    }
  }
  var gaps = isDraft ? draftMissingLabels(state.lang) : [];
  var gap = els.draftGap || $('draftGap');
  if (gap) gap.hidden = !isDraft || state.welcomeOpen || gaps.length === 0;
  var gapNative = $('draftGapNative');
  var gapTitle = $('draftGapTitle');
  var gapBody = $('draftGapBody');
  if (isDraft && gapTitle) gapTitle.textContent = t('draft.gapTitle');
  if (isDraft && gapBody) gapBody.textContent = t('draft.gapBody');
  if (gapNative) gapNative.setAttribute('lang', state.lang);
  applyDraftModalText();
}

function openDraftModal() {
  if (!isDraftLanguage(state.lang) || !els.draftModal || state.draftModalOpen || state.welcomeOpen) {
    if (state.welcomeOpen && isDraftLanguage(state.lang) && els.draftModal && !state.draftModalOpen) {
      state.draftModalOpen = true;
      applyDraftModalText();
      els.draftModal.hidden = false;
      var okW = $('draftModalOk');
      if (okW) { try { okW.focus({ preventScroll: true }); } catch (e) { okW.focus(); } }
      return;
    }
    return;
  }
  state.draftModalOpen = true;
  state.draftModalReturnFocus = document.activeElement || null;
  applyDraftModalText();
  els.draftModal.hidden = false;
  var ok = $('draftModalOk');
  if (ok) {
    try { ok.focus({ preventScroll: true }); } catch (e) { ok.focus(); }
  }
}

function closeDraftModal(fromAck) {
  if (!els.draftModal || !state.draftModalOpen) return;
  state.draftModalOpen = false;
  els.draftModal.hidden = true;
  if (fromAck && isDraftLanguage(state.lang)) markDraftAcked(state.lang);
  var back = state.draftModalReturnFocus;
  state.draftModalReturnFocus = null;
  if (back && typeof back.focus === 'function' && document.body && document.body.contains && document.body.contains(back)) {
    try { back.focus({ preventScroll: true }); } catch (e) { back.focus(); }
  }
  renderDraftUI();
}

function maybeShowDraftNotice(force) {
  if (!isDraftLanguage(state.lang)) {
    if (state.draftModalOpen) closeDraftModal(false);
    return false;
  }
  if (!force && hasAckedDraft(state.lang)) return false;
  openDraftModal();
  return true;
}

function applyLanguage() {
  document.documentElement.lang = state.lang;
  document.title = t('meta.title');
  var desc = document.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', t('meta.desc'));
  applyStaticTranslations();
  updateLangButtons();
  renderRegionUI();
  renderCalendar();
  renderHome();
  renderGuide();
  updatePriceChoiceButtons();
  renderPriceReference();
  renderPriceList();
  renderHarvest();
  renderSurplusList();
  renderAbout();
  renderDraftUI();
  renderHelp();
  renderSources();
  updateNetUI();
  applyInstalledCopy();
  renderInstallTip();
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

function installTipDismissed() {
  if (installTipDismissedThisVisit) return true;
  try { return window.localStorage.getItem(STORE_KEYS.installTipDismissed) === '1'; } catch (e) { return false; }
}

function renderInstallTip() {
  var show = !installTipDismissed() && !isStandalone();
  ['homeInstallTip', 'aboutInstallTip'].forEach(function (id) {
    var el = $(id);
    if (el) el.hidden = !show;
  });
}

function dismissInstallTip() {
  installTipDismissedThisVisit = true;
  try { window.localStorage.setItem(STORE_KEYS.installTipDismissed, '1'); } catch (e) { /* Tip stays hidden for this visit. */ }
  renderInstallTip();
}

function setLanguage(lang, options) {
  if (LANG_CODES.indexOf(lang) === -1) return;
  options = options || {};
  var persist = options.persist !== false;
  if (lang === state.lang && !options.force) return;
  if (isDraftLanguage(lang) && !langPacksReady()) {
    whenLangPacks(function (ok) {
      if (ok) setLanguage(lang, options);
      else showToast(t('lang.loadError'), 'error');
    });
    return;
  }
  stopReading(false);
  closeEasyRead(false);
  applyExtraPacks();
  state.lang = lang;
  if (persist) {
    try { window.localStorage.setItem(STORE_KEYS.lang, lang); } catch (e) { /* Language still changes for this visit. */ }
  }
  if (!state.welcomeOpen) {
    hidePermanentMessages();
    hideToast();
  }
  applyLanguage();
  if (options.notice === false) return;
  maybeShowDraftNotice(false);
}

/* ---------------------------- Welcome and language picker ---------------------------- */

function renderLangChoices() {
  if (els.welcomeLangs) els.welcomeLangs.innerHTML = langChoicesHtml();
  if (els.langList) els.langList.innerHTML = langChoicesHtml();
}

function setWelcomeError(message) {
  var el = $('welcomeError');
  if (!el) return;
  el.textContent = message || '';
  el.hidden = !message;
}

function pickWelcomeLanguage(lang) {
  if (LANG_CODES.indexOf(lang) === -1) return;
  if (lang === state.lang) return;
  if (isDraftLanguage(lang) && !langPacksReady()) {
    whenLangPacks(function (ok) {
      if (ok) {
        pickWelcomeLanguage(lang);
      } else {
        setWelcomeError(t('lang.loadError'));
      }
    });
    return;
  }
  setWelcomeError('');
  applyExtraPacks();
  state.lang = lang;
  applyLanguage();
  maybeShowDraftNotice(false);
}

function pickWelcomeRegion(code) {
  if (!REGIONS[code] || code === state.region) return;
  state.region = code;
  state.market = '';
  if (els.welcomeMarket) els.welcomeMarket.value = '';
  applyLanguage();
}

function setRegion(code, options) {
  options = options || {};
  if (!REGIONS[code] || code === state.region) return;
  stopReading(false);
  closeEasyRead(false);
  state.region = code;
  state.market = '';
  state.priceUnitTouched = false;
  var defaults = activeRegion().defaultUnit || DEFAULT_UNIT;
  state.priceUnit = defaults[state.priceCrop] || 'kg';
  try { window.localStorage.setItem(STORE_KEYS.region, code); } catch (e) { /* Region still changes for this visit. */ }
  try { window.localStorage.removeItem(STORE_KEYS.market); } catch (e) { /* Ignore. */ }
  hidePermanentMessages();
  hideToast();
  applyLanguage();
  if (options.toast !== false) showToast(t('region.saved', { country: countryName(code) }), 'ok');
}

function saveRegionMarket(value, input) {
  var market = cleanText(value, 60);
  state.market = market;
  try {
    if (market) window.localStorage.setItem(STORE_KEYS.market, market);
    else window.localStorage.removeItem(STORE_KEYS.market);
  } catch (e) { /* Market still works for this visit. */ }
  if (els.welcomeMarket) els.welcomeMarket.value = market;
  if (els.regionMarket) els.regionMarket.value = market;
  if (els.regionSaved) els.regionSaved.hidden = true;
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
  saveRegionMarket(els.welcomeMarket ? els.welcomeMarket.value : state.market, 'welcome');
  try { window.localStorage.setItem(STORE_KEYS.welcome, '1'); } catch (e) { /* Welcome stays skipped for this visit. */ }
  try { window.localStorage.setItem(STORE_KEYS.lang, state.lang); } catch (e) { /* Language still works for this visit. */ }
  try { window.localStorage.setItem(STORE_KEYS.region, state.region); } catch (e) { /* Region still works for this visit. */ }
  state.welcomeOpen = false;
  setWelcomeError('');
  if (els.welcome) els.welcome.hidden = true;
  ['topbar', 'main', 'tabbar'].forEach(function (id) {
    var el = $(id);
    if (el) el.hidden = false;
  });
  applyLanguage();
  setTab('home', { focus: false, scroll: false });
  handleShareHash();
  maybeShowDraftNotice(false);
  var heading = $('homeHeading');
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
  ['priceStatus', 'priceFormError', 'priceMarketError', 'priceAmountError', 'priceDateError', 'surplusStatus', 'surplusFormError', 'surplusFoodError', 'surplusQtyError', 'surplusPlaceError', 'surplusPhoneError', 'harvestStatus', 'harvestFormError', 'harvestQtyError', 'harvestDateError', 'backupInError', 'backupInStatus', 'backupOutStatus'].forEach(function (id) {
    var el = $(id);
    if (el) {
      el.hidden = true;
      el.textContent = '';
    }
  });
  ['priceMarket', 'priceAmount', 'priceDate', 'priceSize', 'surplusFood', 'surplusQty', 'surplusPlace', 'surplusContact', 'surplusPickup', 'surplusPhone', 'harvestQty', 'harvestDate'].forEach(function (id) {
    var el = $(id);
    if (el) el.removeAttribute('aria-invalid');
  });
}

/* ---------------------------- Guide view ---------------------------- */

function renderGuide() {
  if (!els.guideCards) return;
  var isKenya = state.region === 'ke';
  var country = countryName(state.region);
  if (els.guideRegionNote) {
    els.guideRegionNote.hidden = isKenya;
    els.guideRegionNote.innerHTML = isKenya ? '' : '<p>' + esc(t('region.guideNote', { country: country })) + '</p>';
  }
  var langData = GUIDE[state.lang];
  els.guideCards.innerHTML = ['maize', 'tomato'].map(function (key) {
    var g = langData[key];
    var useSteps = g.steps.filter(function (step, index) {
      /* Step 7 of the maize guide reports a Kenya trial; keep it only for Kenya. */
      return isKenya || !(key === 'maize' && index === 6);
    });
    var steps = useSteps.map(function (step, index) {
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
        (isKenya ? '<p class="quick-answer">' + citeText(g.quickAnswer) + '</p>' : '') +
        '<p class="quick-text">' + citeText(g.quick) + '</p>' +
      '</div>' +
      '<p class="guide-lead">' + esc(g.lead) + '</p>' +
      '<div class="read-row">' + readButtonHtml('guide-' + key) + '</div>' +
      '<ol class="steps">' + steps + '</ol>' +
      '<p class="tip"><strong>' + esc(t('guide.tipLabel')) + '</strong>' + citeText(g.tip) + '</p>' +
      '<div class="guide-source-row">' +
        '<p class="guide-source">' + esc(t(isKenya ? 'guide.where' : 'guide.whereGlobal')) + '</p>' +
        '<button type="button" class="btn btn-secondary btn-small" data-open-about>' +
          '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5"></path><path d="M12 8h.01"></path></svg>' +
          '<span>' + esc(t('guide.sourcesBtn')) + '</span>' +
        '</button>' +
      '</div>' +
    '</article>';
  }).join('');
}

function goToSource(n) {
  if (activeSourceNumbers().indexOf(Number(n)) === -1) return;
  setTab('about', { focus: false, scroll: false });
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

function priceTypeLabel(series) {
  if (series && series.priceFlag === 'aggregate') return t('prices.typeAggregate');
  if (series && series.priceType === 'Wholesale') return t('prices.typeWholesale');
  return t('prices.typeRetail');
}

function renderPriceReference() {
  if (!els.priceReference) return;
  var region = activeRegion();
  var snap = regionSnapshot();
  var noData = !region.verified || !snap || !Array.isArray(snap.series) || !snap.series.length;
  els.priceReference.setAttribute('data-ref-country', state.region);
  if (noData) {
    els.priceReference.innerHTML =
      '<div class="ref-head"><h2 id="refTitle">' + esc(t('prices.refTitle')) + '</h2><span class="ref-badge">' + esc(t('prices.refBadge')) + '</span></div>' +
      '<p class="ref-note region-empty">' + esc(t('region.noDataBody')) + '</p>';
    els.priceReference.hidden = false;
    return;
  }
  function trendLine(labelKey, tr) {
    var change = tr ? trendChangeText(tr) : t('prices.trendNone');
    var text = t(labelKey, { change: change });
    if (tr) text += ' ' + t('prices.trendFrom', { price: money(tr.from), date: fmtDate(tr.date) });
    var cls = !tr ? ' is-none' : (Math.abs(tr.pct) < 0.05 ? ' is-same' : (tr.pct > 0 ? ' is-up' : ' is-down'));
    return '<p class="ref-trend' + cls + '">' + esc(text) + '</p>';
  }
  function marketBlock(crop, series, m) {
    if (!m || !Array.isArray(m.points) || !m.points.length) return '';
    var pts = m.points;
    var latest = pts[pts.length - 1];
    var tr3 = trendForPoints(pts, 3);
    var tr12 = trendForPoints(pts, 12);
    var meta = t('prices.refSeriesMeta', { n: pts.length, from: fmtDate(pts[0][0]), to: fmtDate(latest[0]) });
    var rows = pts.slice().reverse().map(function (p) {
      return '<li><span>' + esc(fmtDate(p[0])) + '</span><span class="history-price">' + esc(money(p[1])) + '</span></li>';
    }).join('');
    return '<div class="ref-market" data-ref-crop="' + crop + '" data-ref-market="' + esc(m.market) + '">' +
      '<div class="ref-market-head"><h4>' + esc(m.market) + '</h4><span class="ref-region">' + esc(m.region) + '</span></div>' +
      '<p class="ref-price">' + esc(t('prices.refLatest', { price: money(latest[1]), unit: readUnit(series) })) + '</p>' +
      '<p class="ref-perkg">' + esc(t('prices.perKg', { price: money(latest[1] / series.unitKg) })) + '</p>' +
      '<p class="meta-line">' + esc(fmtDate(latest[0])) + '</p>' +
      trendLine('prices.trend3', tr3) +
      trendLine('prices.trend12', tr12) +
      shareLinksHtml(buildWfpShareText(crop, series, m.market, latest), 'prices.shareWfpAria', 'prices.shareSmsWfpAria') +
      '<details class="ref-series"><summary>' + esc(t('prices.refShowSeries', { n: pts.length })) + '</summary>' +
        '<p class="meta-line ref-series-meta">' + esc(meta) + '</p>' +
        '<ul class="history-list ref-history">' + rows + '</ul>' +
      '</details>' +
    '</div>';
  }
  function cropBlock(crop) {
    var series = seriesFor(crop);
    if (!series || !Array.isArray(series.markets)) return '';
    return '<div class="ref-group" data-ref-group="' + crop + '">' +
      '<h3>' + esc(t('crops.' + crop)) + ' · ' + esc(series.unit) + ' · ' + esc(priceTypeLabel(series)) + '</h3>' +
      series.markets.map(function (m) { return marketBlock(crop, series, m); }).join('') +
    '</div>';
  }
  var datasetUrl = snap.datasetPage || WFP_DATASET_PAGE;
  els.priceReference.setAttribute('data-ref-country', state.region);
  els.priceReference.innerHTML =
    '<div class="ref-head">' +
      '<h2 id="refTitle">' + esc(t('prices.refTitle')) + '</h2>' +
      '<div class="ref-head-side">' +
        '<span class="ref-badge">' + esc(t('prices.refBadge')) + '</span>' +
        readButtonHtml('prices') +
      '</div>' +
    '</div>' +
    '<p class="ref-date">' + esc(t('prices.refUpdated', { date: fmtDate(snap.dataDate) })) + '</p>' +
    '<p class="ref-note">' + esc(t('prices.refNoteAny')) + '</p>' +
    cropBlock('maize') +
    cropBlock('tomato') +
    '<p class="ref-source">' + esc(t('prices.refSourceAny')) +
      ' <a class="source-link" href="' + esc(datasetUrl) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(t('prices.refLink')) + '</span> <span aria-hidden="true">↗</span></a>' +
    '</p>';
  els.priceReference.hidden = false;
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

    var perKgHtml = '';
    if (UNIT_KG[g.unit]) {
      perKgHtml = '<p class="price-perkg">' + esc(t('prices.perKg', { price: money(latest.price / UNIT_KG[g.unit]) })) + '</p>';
    }

    var open = state.openHistory.has(g.key);
    var historyHtml = '';
    if (g.entries.length > 1) {
      historyHtml = '<button type="button" class="btn btn-secondary btn-small" data-history="' + esc(g.key) + '" aria-expanded="' + (open ? 'true' : 'false') + '">' +
        UI_ICONS.clock + '<span>' + esc(open ? t('prices.hideHistory') : t('prices.history', { n: g.entries.length })) + '</span>' +
      '</button>';
    }

    var historyList = '';
    if (open) {
      historyList = '<ul class="history-list">' + g.entries.map(function (entry) {
        return '<li><span>' + esc(fmtDate(entry.date)) + '</span><span class="history-price">' + esc(money(entry.price)) + '</span>' + pendingPillHtml(entry.pending === true, 'offline-pill-small') + '</li>';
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
        '<span class="my-pill">' + esc(t('prices.mine')) + '</span>' +
      '</div>' +
      '<p class="price-big">' + esc(money(latest.price)) + '</p>' +
      pendingPillHtml(latest.pending === true) +
      perKgHtml +
      changeHtml +
      '<p class="meta-line">' + esc(t('prices.updated', { date: fmtDate(latest.date) })) + '</p>' +
      shareLinksHtml(buildOwnPriceShareText(latest), 'prices.shareOwnAria', 'prices.shareSmsOwnAria') +
      '<div class="price-foot">' +
        historyHtml +
        '<button type="button" class="btn btn-ghost btn-small" data-delete-price="' + esc(latest.id) + '">' + UI_ICONS.trash + '<span>' + esc(t('prices.delete')) + '</span></button>' +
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
  var currencyLabel = activeRegion().symbol;
  if (!rawAmount) {
    fail(els.priceAmount, els.priceAmountError, t('prices.errPrice', { currency: currencyLabel }));
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawAmount)) {
    fail(els.priceAmount, els.priceAmountError, t('prices.errPriceNumber'));
  } else {
    amount = Number(rawAmount);
    if (!isFinite(amount) || amount <= 0) {
      fail(els.priceAmount, els.priceAmountError, t('prices.errPriceNumber'));
    } else if (amount > MAX_PRICE) {
      fail(els.priceAmount, els.priceAmountError, t('prices.errPriceHigh', { currency: currencyLabel }));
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

  var allowedUnits = activeRegion().units || FORM_UNITS;
  if (allowedUnits.indexOf(state.priceUnit) === -1) state.priceUnit = (activeRegion().defaultUnit || DEFAULT_UNIT)[state.priceCrop] || allowedUnits[0];
  var unit = state.priceUnit;
  var marketKey = normMarket(market);
  var existing = null;
  for (var i = 0; i < state.prices.length; i++) {
    var p = state.prices[i];
    if (p.region === state.region && p.date === date && p.crop === state.priceCrop && p.unit === state.priceUnit && normMarket(p.market) === marketKey) {
      existing = p;
      break;
    }
  }
  var size = (existing && existing.size) ? existing.size : '';
  var offline = isOffline();

  var entry = {
    id: existing ? existing.id : makeId('pr'),
    crop: state.priceCrop,
    unit: unit,
    market: market,
    price: Math.round(amount * 100) / 100,
    size: size,
    date: date,
    enteredAt: Date.now(),
    region: state.region,
    currency: activeRegion().currency
  };
  if (offline) entry.pending = true;

  var next;
  if (existing) {
    next = state.prices.map(function (item) {
      return item.id === existing.id ? entry : item;
    });
  } else {
    next = state.prices.concat([entry]);
  }
  if (next.length > 3000) next = next.slice(-3000);

  if (!saveJSON(STORE_KEYS.prices, next)) {
    els.priceFormError.textContent = t('prices.savedFail');
    els.priceFormError.hidden = false;
    return;
  }

  state.prices = next;
  if (offline) enqueuePending('price', entry.id, state.region);
  els.priceAmount.value = '';
  els.priceDate.value = todayISO();
  if (els.priceDateDetails) els.priceDateDetails.open = false;
  els.priceStatus.textContent = offline ? t('offlineQueue.savedPrice') : (existing ? t('prices.updatedToday') : t('prices.saved'));
  els.priceStatus.hidden = false;
  renderPriceList();
  renderHome();
  revealCard(els.priceList, 'data-price-group', state.priceCrop + '|' + marketKey + '|' + unit);
}

/* ---------------------------- Surplus board ---------------------------- */

function buildListText(posts) {
  var lines = [t('surplus.smsIntro', { country: countryName(state.region) })];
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
  if (p.pending === true) tags += pendingPillHtml(true, 'offline-pill-small');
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
      '<button type="button" class="btn btn-secondary btn-small btn-toggle" data-toggle-collected="' + esc(p.id) + '" aria-pressed="' + (isCollected ? 'true' : 'false') + '">' + (isCollected ? UI_ICONS.undo : UI_ICONS.check) + '<span>' + esc(isCollected ? t('surplus.markAvailable') : t('surplus.markCollected')) + '</span></button>' +
      '<button type="button" class="btn btn-ghost btn-small" data-remove-post="' + esc(p.id) + '">' + UI_ICONS.trash + '<span>' + esc(t('surplus.remove')) + '</span></button>' +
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
    updateShareLinks();
    if (els.postShare) els.postShare.hidden = true;
    if (els.collectedWrap) els.collectedWrap.hidden = true;
    els.surplusList.innerHTML = '<div class="card empty"><p class="empty-title">' + esc(t('surplus.emptyTitle')) + '</p><p>' + esc(t('surplus.emptyBody')) + '</p></div>';
    renderHome();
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
    els.collectedToggle.innerHTML = (showCollected ? UI_ICONS.undo : UI_ICONS.clock) + '<span>' + esc(t(showCollected ? 'surplus.hideCollected' : 'surplus.showCollected', { n: collected.length })) + '</span>';
    els.collectedToggle.setAttribute('aria-expanded', showCollected ? 'true' : 'false');
    els.collectedList.hidden = !showCollected;
    els.collectedList.innerHTML = showCollected ? collected.map(surplusCardHtml).join('') : '';
    if (!collected.length) state.showCollected = false;
  }

  els.surplusActions.hidden = available.length === 0;
  updateShareLinks();
  renderPostShare();
  renderHome();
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

  var offline = isOffline();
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
  if (offline) post.pending = true;
  var next = [post].concat(state.posts);
  if (!saveJSON(STORE_KEYS.posts, next)) {
    els.surplusFormError.textContent = t('surplus.savedFail');
    els.surplusFormError.hidden = false;
    return;
  }

  state.posts = next;
  if (offline) enqueuePending('post', post.id, state.region);
  state.lastPostedId = post.id;
  state.hideSurplusForm = false;
  els.surplusForm.reset();
  els.surplusStatus.textContent = offline ? t('offlineQueue.savedPost') : t('surplus.postedStatus');
  els.surplusStatus.hidden = false;
  renderSurplusList();
  if (els.postShare && !els.postShare.hidden) {
    els.postShare.scrollIntoView({ block: 'center' });
    var heading = els.postShare.querySelector('h2');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
    }
  } else {
    revealCard(els.surplusList, 'data-post-id', post.id);
  }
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

/* Minimal QR Code encoder (byte mode, ECC level M, versions 1-40, fixed mask 0). */
var QR_ECC_M = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28];
var QR_BLOCKS_M = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49];

function qrRawModules(ver) {
  var result = (16 * ver + 128) * ver + 64;
  if (ver >= 2) {
    var numAlign = Math.floor(ver / 7) + 2;
    result -= (25 * numAlign - 10) * numAlign - 55;
    if (ver >= 7) result -= 36;
  }
  return result;
}

function qrAlignPositions(ver) {
  if (ver === 1) return [];
  var numAlign = Math.floor(ver / 7) + 2;
  var step = (ver === 32) ? 26 : Math.ceil((ver * 4 + 4) / (numAlign * 2 - 2)) * 2;
  var result = [6];
  for (var pos = ver * 4 + 10; result.length < numAlign; pos -= step) result.splice(1, 0, pos);
  return result;
}

function qrRsMul(x, y) {
  var z = 0;
  for (var i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11D);
    z ^= ((y >>> i) & 1) * x;
  }
  return z & 0xFF;
}

function qrDivisor(degree) {
  var result = [];
  for (var i = 0; i < degree - 1; i++) result.push(0);
  result.push(1);
  var root = 1;
  for (var k = 0; k < degree; k++) {
    for (var j = 0; j < result.length; j++) {
      result[j] = qrRsMul(result[j], root);
      if (j + 1 < result.length) result[j] ^= result[j + 1];
    }
    root = qrRsMul(root, 0x02);
  }
  return result;
}

function qrRemainder(data, divisor) {
  var result = divisor.map(function () { return 0; });
  for (var k = 0; k < data.length; k++) {
    var factor = data[k] ^ result.shift();
    result.push(0);
    for (var j = 0; j < divisor.length; j++) result[j] ^= qrRsMul(divisor[j], factor);
  }
  return result;
}

function qrMatrix(text) {
  var bytes = new TextEncoder().encode(String(text));
  var ver = 0, dataCodewords = 0, eccLen = 0, numBlocks = 0, rawCodewords = 0;
  for (var v = 1; v <= 40; v++) {
    rawCodewords = Math.floor(qrRawModules(v) / 8);
    eccLen = QR_ECC_M[v];
    numBlocks = QR_BLOCKS_M[v];
    dataCodewords = rawCodewords - eccLen * numBlocks;
    var ccBits = v <= 9 ? 8 : 16;
    if (bytes.length < (1 << ccBits) && 4 + ccBits + bytes.length * 8 <= dataCodewords * 8) { ver = v; break; }
  }
  if (!ver) return null;
  var capBits = dataCodewords * 8;
  var bits = [];
  function append(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
  append(4, 4);
  append(bytes.length, ver <= 9 ? 8 : 16);
  for (var b = 0; b < bytes.length; b++) append(bytes[b], 8);
  append(0, Math.min(4, capBits - bits.length));
  while (bits.length % 8 !== 0) bits.push(0);
  var data = [];
  for (var i = 0; i < bits.length; i += 8) {
    var byteVal = 0;
    for (var j = 0; j < 8; j++) byteVal = (byteVal << 1) | bits[i + j];
    data.push(byteVal);
  }
  var pad = 0;
  while (data.length < dataCodewords) { data.push(pad % 2 === 0 ? 0xEC : 0x11); pad++; }
  var numShortBlocks = numBlocks - (rawCodewords % numBlocks);
  var shortBlockLen = Math.floor(rawCodewords / numBlocks);
  var divisor = qrDivisor(eccLen);
  var blocks = [];
  var offset = 0;
  for (var bi = 0; bi < numBlocks; bi++) {
    var blockTotal = shortBlockLen + (bi < numShortBlocks ? 0 : 1);
    var dlen = blockTotal - eccLen;
    var blockData = data.slice(offset, offset + dlen);
    offset += dlen;
    blocks.push({ data: blockData, ecc: qrRemainder(blockData, divisor) });
  }
  var codewords = [];
  var maxDataLen = Math.max.apply(null, blocks.map(function (blk) { return blk.data.length; }));
  for (var di = 0; di < maxDataLen; di++) {
    for (var bj = 0; bj < blocks.length; bj++) if (di < blocks[bj].data.length) codewords.push(blocks[bj].data[di]);
  }
  for (var ei = 0; ei < eccLen; ei++) {
    for (var bk = 0; bk < blocks.length; bk++) codewords.push(blocks[bk].ecc[ei]);
  }
  var size = ver * 4 + 17;
  var modules = [];
  var isFunc = [];
  for (var y = 0; y < size; y++) {
    modules.push(new Array(size).fill(false));
    isFunc.push(new Array(size).fill(false));
  }
  function setFunc(x, y, dark) {
    if (x < 0 || y < 0 || x >= size || y >= size) return;
    modules[y][x] = !!dark;
    isFunc[y][x] = true;
  }
  for (var t = 0; t < size; t++) {
    setFunc(6, t, t % 2 === 0);
    setFunc(t, 6, t % 2 === 0);
  }
  function drawFinder(cx, cy) {
    for (var dy = -4; dy <= 4; dy++) {
      for (var dx = -4; dx <= 4; dx++) {
        var dist = Math.max(Math.abs(dx), Math.abs(dy));
        setFunc(cx + dx, cy + dy, dist !== 2 && dist !== 4);
      }
    }
  }
  drawFinder(3, 3);
  drawFinder(size - 4, 3);
  drawFinder(3, size - 4);
  var pos = qrAlignPositions(ver);
  for (var ai = 0; ai < pos.length; ai++) {
    for (var aj = 0; aj < pos.length; aj++) {
      if ((ai === 0 && aj === 0) || (ai === 0 && aj === pos.length - 1) || (ai === pos.length - 1 && aj === 0)) continue;
      for (var ay = -2; ay <= 2; ay++) {
        for (var ax = -2; ax <= 2; ax++) {
          setFunc(pos[ai] + ax, pos[aj] + ay, Math.max(Math.abs(ax), Math.abs(ay)) !== 1);
        }
      }
    }
  }
  var dataFmt = 0;
  var rem = dataFmt;
  for (var fi = 0; fi < 10; fi++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
  var fmtBits = ((dataFmt << 10) | rem) ^ 0x5412;
  for (var fk = 0; fk <= 5; fk++) setFunc(8, fk, ((fmtBits >>> fk) & 1) !== 0);
  setFunc(8, 7, ((fmtBits >>> 6) & 1) !== 0);
  setFunc(8, 8, ((fmtBits >>> 7) & 1) !== 0);
  setFunc(7, 8, ((fmtBits >>> 8) & 1) !== 0);
  for (var fm = 9; fm < 15; fm++) setFunc(14 - fm, 8, ((fmtBits >>> fm) & 1) !== 0);
  for (var fn = 0; fn < 8; fn++) setFunc(size - 1 - fn, 8, ((fmtBits >>> fn) & 1) !== 0);
  for (var fp = 8; fp < 15; fp++) setFunc(8, size - 15 + fp, ((fmtBits >>> fp) & 1) !== 0);
  setFunc(8, size - 8, true);
  if (ver >= 7) {
    var vrem = ver;
    for (var vi = 0; vi < 12; vi++) vrem = (vrem << 1) ^ ((vrem >>> 11) * 0x1F25);
    var vbits = (ver << 12) | vrem;
    for (var vk = 0; vk < 18; vk++) {
      var dark = ((vbits >>> vk) & 1) !== 0;
      var a = size - 11 + vk % 3;
      var bq = Math.floor(vk / 3);
      setFunc(a, bq, dark);
      setFunc(bq, a, dark);
    }
  }
  var bitIndex = 0;
  var totalBits = codewords.length * 8;
  for (var right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (var vert = 0; vert < size; vert++) {
      for (var jj = 0; jj < 2; jj++) {
        var x = right - jj;
        var upward = ((right + 1) & 2) === 0;
        var yy = upward ? size - 1 - vert : vert;
        if (!isFunc[yy][x] && bitIndex < totalBits) {
          modules[yy][x] = ((codewords[bitIndex >>> 3] >>> (7 - (bitIndex & 7))) & 1) !== 0;
          bitIndex++;
        }
      }
    }
  }
  for (var my = 0; my < size; my++) {
    for (var mx = 0; mx < size; mx++) {
      if (!isFunc[my][mx] && ((mx + my) % 2 === 0)) modules[my][mx] = !modules[my][mx];
    }
  }
  return { size: size, version: ver, mask: 0, modules: modules };
}

function shareBaseUrl() {
  if (window.location.protocol === 'file:') return PUBLIC_APP_URL;
  return window.location.origin + window.location.pathname;
}

function shareUrlFor(posts) {
  var payload = posts.slice(0, MAX_SHARED_POSTS).map(function (p) {
    var item = { i: p.id, f: p.food, q: p.qty, p: p.place, n: p.phone, t: p.postedAt };
    if (p.contact) item.a = p.contact;
    if (p.pickup) item.w = p.pickup;
    return item;
  });
  return shareBaseUrl() + SHARE_PREFIX + b64urlEncode(JSON.stringify(payload));
}

function buildShareUrl() {
  return shareUrlFor(shareablePosts());
}

function buildPostShareText(post, url) {
  return t('share.postMessage', {
    country: countryName(state.region), food: post.food, qty: post.qty, place: post.place, phone: post.phone, url: url
  });
}

function buildListShareText(posts) {
  var url = shareUrlFor(posts);
  return buildListText(posts) + '\n\n' + t('share.openList') + ' ' + url;
}

function whatsAppHref(text) {
  return 'https://wa.me/?text=' + encodeURIComponent(text);
}

function buildWfpShareText(crop, series, market, point) {
  return t('prices.shareWfp', {
    crop: t('crops.' + crop),
    price: money(point[1]),
    unit: readUnit(series),
    market: market,
    date: fmtDate(point[0])
  });
}

function buildOwnPriceShareText(entry) {
  return t('prices.shareOwn', {
    crop: t('crops.' + entry.crop),
    price: money(entry.price),
    unit: t('unitPrice.' + entry.unit),
    market: entry.market,
    date: fmtDate(entry.date)
  });
}

/* One-tap WhatsApp and SMS links with short, clear messages. */
function shareLinksHtml(text, ariaWaKey, ariaSmsKey, extraClass) {
  return '<div class="share-row' + (extraClass ? ' ' + extraClass : '') + '">' +
    '<a class="btn btn-wa btn-small" href="' + esc(whatsAppHref(text)) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(t(ariaWaKey)) + '">' +
      UI_ICONS.whatsapp + '<span>' + esc(t('prices.shareWhatsApp')) + '</span>' +
    '</a>' +
    '<a class="btn btn-secondary btn-small" href="' + esc(smsHref('', text)) + '" aria-label="' + esc(t(ariaSmsKey)) + '">' +
      UI_ICONS.sms + '<span>' + esc(t('prices.shareSms')) + '</span>' +
    '</a>' +
  '</div>';
}

function qrSvgMarkup(qr, label) {
  var quiet = 4, total = qr.size + quiet * 2, parts = [];
  for (var y = 0; y < qr.size; y++) {
    for (var x = 0; x < qr.size; x++) {
      if (qr.modules[y][x]) parts.push('M' + (x + quiet) + ' ' + (y + quiet) + 'h1v1h-1z');
    }
  }
  return '<svg class="qr-svg" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + total + ' ' + total + '" role="img" aria-label="' + esc(label) + '" shape-rendering="crispEdges" focusable="false"><rect width="' + total + '" height="' + total + '" fill="#fff"></rect><path d="' + parts.join('') + '" fill="#000"></path></svg>';
}

function renderQrInto(container, url) {
  if (!container) return;
  var head = '<div class="qr-head"><span class="qr-icon" aria-hidden="true"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false"><rect x="4" y="4" width="6" height="6"></rect><rect x="14" y="4" width="6" height="6"></rect><rect x="4" y="14" width="6" height="6"></rect><path d="M14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2z"></path></svg></span><div><p class="qr-title">' + esc(t('share.qrTitle')) + '</p><p class="qr-note">' + esc(t('share.qrNote')) + '</p></div></div>';
  var qr = null;
  try { qr = qrMatrix(url); } catch (e) { qr = null; }
  if (!qr) {
    container.innerHTML = head + '<p class="share-warning qr-too-long">' + esc(t('share.qrTooLong')) + '</p>';
    return;
  }
  container.innerHTML = head + '<div class="qr-code">' + qrSvgMarkup(qr, t('share.qrAria')) + '</div>';
}

function renderPostShare() {
  if (!els.postShare) return;
  var post = null;
  if (state.lastPostedId) {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === state.lastPostedId) { post = state.posts[i]; break; }
    }
  }
  var available = shareablePosts();
  if (!post || post.collected === true || !available.length) {
    state.postShareText = '';
    els.postShare.hidden = true;
    return;
  }
  var url = shareUrlFor(available);
  state.postShareText = buildPostShareText(post, url);
  if (els.postWhatsApp) els.postWhatsApp.setAttribute('href', whatsAppHref(state.postShareText));
  if (els.postSms) els.postSms.setAttribute('href', smsHref('', state.postShareText));
  renderQrInto(els.postQr, url);
  els.postShare.hidden = false;
}

function updateShareLinks() {
  var available = shareablePosts();
  if (!available.length) {
    state.listShareText = '';
    if (els.waListLink) els.waListLink.setAttribute('href', '#');
    if (els.smsListLink) els.smsListLink.setAttribute('href', '#');
    if (els.listQr) els.listQr.innerHTML = '';
    return;
  }
  var url = shareUrlFor(available);
  state.listShareText = buildListShareText(available);
  if (els.waListLink) els.waListLink.setAttribute('href', whatsAppHref(state.listShareText));
  if (els.smsListLink) els.smsListLink.setAttribute('href', smsHref('', state.listShareText));
  renderQrInto(els.listQr, url);
}

function copyShareMessage(text, okKey) {
  if (!text) return;
  copyText(text).then(function (ok) {
    showToast(ok ? t(okKey) : t('share.copyFailed'), ok ? 'ok' : 'error');
  });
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
    var listText = buildListShareText(shareablePosts());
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

/* ---------------------------- My Harvest and backup ---------------------------- */

function updateHarvestChoices() {
  document.querySelectorAll('[data-harvest-crop]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-harvest-crop') === state.harvestCrop ? 'true' : 'false');
  });
  document.querySelectorAll('[data-harvest-unit]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-harvest-unit') === state.harvestUnit ? 'true' : 'false');
  });
  document.querySelectorAll('[data-harvest-condition]').forEach(function (btn) {
    btn.setAttribute('aria-pressed', btn.getAttribute('data-harvest-condition') === state.harvestCondition ? 'true' : 'false');
  });
}

function harvestKg(h) {
  return Math.round(h.qty * (UNIT_KG[h.unit] || 1) * 100) / 100;
}

function harvestAmountLabel(h) {
  if (h.unit === 'kg') return fmtNum(h.qty) + ' kg';
  return fmtNum(h.qty) + ' × ' + t('units.' + h.unit);
}

function harvestPriceHtml(h) {
  var parts = [];
  var mine = state.prices.filter(function (p) { return p.crop === h.crop && p.region === state.region; }).sort(function (a, b) {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.enteredAt || 0) - (a.enteredAt || 0);
  })[0];
  if (mine) {
    parts.push('<p class="harvest-price">' + esc(t('harvest.ownPrice', {
      crop: t('crops.' + h.crop), price: money(mine.price), unit: t('unitPrice.' + mine.unit),
      market: mine.market, date: fmtDate(mine.date)
    })) + '</p>');
    if (UNIT_KG[mine.unit]) parts.push('<p class="meta-line">' + esc(t('prices.perKg', { price: money(mine.price / UNIT_KG[mine.unit]) })) + '</p>');
  } else {
    parts.push('<p class="harvest-price is-empty">' + esc(t('harvest.noOwn', { crop: t('crops.' + h.crop) })) + '</p>');
  }
  var series = seriesFor(h.crop);
  var info = series ? bestWfpMarket(series) : null;
  if (info) {
    parts.push('<p class="harvest-price">' + esc(t('harvest.wfpLine', {
      market: info.market, price: money(info.latest[1]), unit: series.unit, date: fmtDate(info.latest[0])
    })) + '</p>');
    parts.push('<p class="meta-line">' + esc(t('prices.trend3', { change: trendChangeText(info.tr3) })) + ' · ' + esc(t('prices.trend12', { change: trendChangeText(info.tr12) })) + '</p>');
  } else {
    parts.push('<p class="harvest-price is-empty">' + esc(t('harvest.noWfp')) + '</p>');
  }
  return parts.join('');
}

function harvestCardHtml(h) {
  var items = checklistFor(h);
  var done = 0;
  items.forEach(function (it) { if (h.checks[it.key] === true) done++; });
  var checksHtml = items.map(function (it) {
    var checked = h.checks[it.key] === true;
    var due = fmtDate(addDaysISO(h.date, it.due));
    var allowedSrc = activeSourceNumbers();
    var srcButtons = it.src.filter(function (n) { return allowedSrc.indexOf(Number(n)) !== -1; }).map(function (n) {
      return '<button type="button" class="cite" data-source="' + n + '" aria-label="' + esc(t('sources.cite', { n: n })) + '">[' + n + ']</button>';
    }).join('');
    return '<li class="check-item' + (checked ? ' is-done' : '') + '">' +
      '<div class="check-row">' +
        '<label class="check-label">' +
          '<input type="checkbox" class="check-input" data-check-harvest="' + esc(h.id) + '" data-check-key="' + esc(it.key) + '"' + (checked ? ' checked' : '') + '>' +
          '<span class="check-box" aria-hidden="true">' + UI_ICONS.check + '</span>' +
          '<span class="check-main">' +
            '<span class="check-text">' + esc(t('check.' + it.key)) + '</span>' +
            '<span class="check-due">' + esc(t('harvest.due', { date: due })) + '</span>' +
          '</span>' +
        '</label>' +
        '<span class="check-cites">' + srcButtons + '</span>' +
      '</div>' +
    '</li>';
  }).join('');
  var sellKey = h.crop === 'maize' ? (h.condition === 'fresh' ? 'harvest.sellMaizeWet' : 'harvest.sellMaize') : 'harvest.sellTomato';
  var sellHtml = '<p class="sell-note">' + esc(t(sellKey)) + '</p>' +
    (h.crop === 'maize' && h.condition === 'fresh' ? '<p class="sell-note">' + esc(t('harvest.sellMaize')) + '</p>' : '') +
    harvestPriceHtml(h) +
    '<button type="button" class="btn btn-secondary btn-small" data-goto="prices">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v10M9.5 9.5h5M9.5 14.5h5"></path></svg>' +
      '<span>' + esc(t('home.recordPrice')) + '</span>' +
    '</button>';
  return '<article class="card harvest-card" data-harvest-id="' + esc(h.id) + '">' +
    '<div class="harvest-head">' +
      '<div><p class="eyebrow">' + esc(t('crops.' + h.crop)) + '</p><h3>' + esc(harvestAmountLabel(h)) + '</h3>' +
      (h.unit !== 'kg' ? '<p class="harvest-total">' + esc(t('harvest.kgTotal', { kg: fmtNum(harvestKg(h)) })) + '</p>' : '') +
      '</div>' +
      '<span class="qty-badge">' + esc(t('harvest.' + h.condition)) + '</span>' +
    '</div>' +
    '<p class="meta-line">' + esc(t('harvest.recorded', { date: fmtDate(h.date), condition: t('harvest.' + h.condition) })) + '</p>' +
    '<section class="harvest-section">' +
      '<div class="check-head"><h4>' + esc(t('harvest.checklistTitle')) + '</h4><span class="check-count">' + esc(t('harvest.doneCount', { done: done, total: items.length })) + '</span></div>' +
      '<ul class="check-list">' + checksHtml + '</ul>' +
    '</section>' +
    '<section class="harvest-section sell-box">' +
      '<h4>' + esc(t('harvest.sellTitle')) + '</h4>' +
      sellHtml +
    '</section>' +
    '<div class="harvest-foot">' +
      '<button type="button" class="btn btn-ghost btn-small" data-delete-harvest="' + esc(h.id) + '">' + UI_ICONS.trash + '<span>' + esc(t('harvest.delete')) + '</span></button>' +
    '</div>' +
  '</article>';
}

function renderHarvest() {
  if (!els.harvestList) return;
  var list = state.harvests.slice().sort(function (a, b) {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return (b.createdAt || 0) - (a.createdAt || 0);
  });
  if (!list.length) {
    els.harvestList.innerHTML = '<div class="card empty"><p class="empty-title">' + esc(t('harvest.emptyTitle')) + '</p><p>' + esc(t('harvest.emptyBody')) + '</p></div>';
  } else {
    els.harvestList.innerHTML = list.map(harvestCardHtml).join('');
  }
  updateHarvestChoices();
}

function handleHarvestSubmit(event) {
  event.preventDefault();
  clearFieldError(els.harvestQty, els.harvestQtyError);
  clearFieldError(els.harvestDate, els.harvestDateError);
  els.harvestFormError.hidden = true;
  els.harvestFormError.textContent = '';
  els.harvestStatus.hidden = true;
  els.harvestStatus.textContent = '';
  var firstInvalid = null;
  function fail(input, errorEl, message) {
    showFieldError(input, errorEl, message);
    if (!firstInvalid) firstInvalid = input;
  }
  var rawQty = String(els.harvestQty.value || '').replace(/[,\s]/g, '');
  var qty = null;
  if (!rawQty) {
    fail(els.harvestQty, els.harvestQtyError, t('harvest.errQty'));
  } else if (!/^\d+(\.\d{1,2})?$/.test(rawQty)) {
    fail(els.harvestQty, els.harvestQtyError, t('harvest.errQtyNumber'));
  } else {
    qty = Number(rawQty);
    if (!isFinite(qty) || qty <= 0) fail(els.harvestQty, els.harvestQtyError, t('harvest.errQtyNumber'));
    else if (qty > MAX_QTY) fail(els.harvestQty, els.harvestQtyError, t('harvest.errQtyHigh'));
  }
  var date = todayISO();
  var rawDate = String(els.harvestDate.value || '').trim();
  if (rawDate) {
    if (!parseISODate(rawDate) || rawDate > todayISO()) fail(els.harvestDate, els.harvestDateError, t('prices.errDate'));
    else date = rawDate;
  }
  if (firstInvalid) { firstInvalid.focus(); return; }
  if (FORM_UNITS.indexOf(state.harvestUnit) === -1) state.harvestUnit = 'kg';
  var entry = {
    id: makeId('h'), crop: state.harvestCrop, qty: Math.round(qty * 100) / 100, unit: state.harvestUnit,
    date: date, condition: state.harvestCondition, checks: {}, createdAt: Date.now()
  };
  var next = [entry].concat(state.harvests).slice(0, MAX_HARVEST);
  if (!saveJSON(STORE_KEYS.harvests, next)) {
    els.harvestFormError.textContent = t('common.storageError');
    els.harvestFormError.hidden = false;
    return;
  }
  state.harvests = next;
  els.harvestQty.value = '';
  els.harvestDate.value = todayISO();
  els.harvestStatus.textContent = t('harvest.saved');
  els.harvestStatus.hidden = false;
  renderHarvest();
  revealCard(els.harvestList, 'data-harvest-id', entry.id);
}

function handleHarvestListClick(event) {
  var del = event.target.closest('[data-delete-harvest]');
  if (del) {
    if (!window.confirm(t('harvest.confirmDelete'))) return;
    var id = del.getAttribute('data-delete-harvest');
    var next = state.harvests.filter(function (h) { return h.id !== id; });
    if (!saveJSON(STORE_KEYS.harvests, next)) {
      showToast(t('common.storageError'), 'error');
      return;
    }
    state.harvests = next;
    renderHarvest();
    showToast(t('harvest.deleted'), 'ok');
    return;
  }
  var cite = event.target.closest('.cite');
  if (cite) { goToSource(cite.getAttribute('data-source')); return; }
  var goto = event.target.closest('[data-goto]');
  if (goto && goto.getAttribute('data-goto') === 'prices') {
    setTab('prices');
    var field = $('priceAmount');
    if (field) {
      field.scrollIntoView({ block: 'center' });
      try { field.focus({ preventScroll: true }); } catch (e) { field.focus(); }
    }
  }
}

function handleHarvestListChange(event) {
  var cb = event.target.closest('input[data-check-harvest]');
  if (!cb) return;
  var id = cb.getAttribute('data-check-harvest');
  var key = cb.getAttribute('data-check-key');
  var next = state.harvests.map(function (h) {
    if (h.id !== id) return h;
    var copy = {};
    Object.keys(h).forEach(function (k) { copy[k] = h[k]; });
    copy.checks = {};
    Object.keys(h.checks || {}).forEach(function (k) { copy.checks[k] = h.checks[k]; });
    if (cb.checked) copy.checks[key] = true; else delete copy.checks[key];
    return copy;
  });
  if (!saveJSON(STORE_KEYS.harvests, next)) {
    cb.checked = !cb.checked;
    showToast(t('common.storageError'), 'error');
    return;
  }
  state.harvests = next;
  var item = cb.closest('.check-item');
  if (item) item.classList.toggle('is-done', cb.checked);
  var card = cb.closest('[data-harvest-id]');
  if (card) {
    var done = card.querySelectorAll('input[data-check-harvest]:checked').length;
    var total = card.querySelectorAll('input[data-check-harvest]').length;
    var countEl = card.querySelector('.check-count');
    if (countEl) countEl.textContent = t('harvest.doneCount', { done: done, total: total });
  }
}

function buildBackupText() {
  var welcome = '1';
  try { welcome = window.localStorage.getItem(STORE_KEYS.welcome) === '1' ? '1' : ''; } catch (e) { welcome = ''; }
  var obj = {
    app: 'Mavuno',
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      prices: state.prices,
      posts: state.posts,
      harvests: state.harvests,
      settings: { lang: state.lang, textSize: state.textSize, welcome: welcome, region: state.region, market: state.market }
    }
  };
  return JSON.stringify(obj, null, 2);
}

function restoreBackup(text) {
  var parsed = null;
  try { parsed = JSON.parse(String(text || '').trim()); } catch (e) { return 'invalid'; }
  if (!parsed || parsed.app !== 'Mavuno' || parsed.version !== 1 || !parsed.data || typeof parsed.data !== 'object') return 'invalid';
  var d = parsed.data;
  if (!Array.isArray(d.prices) || !Array.isArray(d.posts) || !Array.isArray(d.harvests) || !d.settings || typeof d.settings !== 'object') return 'invalid';
  var prices = sanitizePrices(d.prices);
  var posts = sanitizePosts(d.posts).map(function (p) { return p; });
  var harvests = [];
  d.harvests.forEach(function (o) {
    var h = sanitizeHarvest(o);
    if (h) harvests.push(h);
  });
  harvests = harvests.slice(-MAX_HARVEST);
  var lang = LANG_CODES.indexOf(d.settings.lang) !== -1 ? d.settings.lang : state.lang;
  var textSize = (d.settings.textSize === 'large' || d.settings.textSize === 'xlarge') ? d.settings.textSize : 'normal';
  var welcome = d.settings.welcome === '1' ? '1' : '';
  var region = REGION_CODES.indexOf(d.settings.region) !== -1 ? d.settings.region : state.region;
  var market = cleanText(d.settings.market, 60);
  var backupKeys = [STORE_KEYS.prices, STORE_KEYS.posts, STORE_KEYS.harvests, STORE_KEYS.lang, STORE_KEYS.textSize, STORE_KEYS.welcome, STORE_KEYS.region, STORE_KEYS.market];
  var previous = {};
  try {
    backupKeys.forEach(function (k) { previous[k] = window.localStorage.getItem(k); });
  } catch (e0) {
    return 'storage';
  }
  try {
    window.localStorage.setItem(STORE_KEYS.prices, JSON.stringify(prices));
    window.localStorage.setItem(STORE_KEYS.posts, JSON.stringify(posts));
    window.localStorage.setItem(STORE_KEYS.harvests, JSON.stringify(harvests));
    window.localStorage.setItem(STORE_KEYS.lang, lang);
    window.localStorage.setItem(STORE_KEYS.textSize, textSize);
    window.localStorage.setItem(STORE_KEYS.region, region);
    if (market) window.localStorage.setItem(STORE_KEYS.market, market);
    else window.localStorage.removeItem(STORE_KEYS.market);
    if (welcome === '1') window.localStorage.setItem(STORE_KEYS.welcome, '1');
    else window.localStorage.removeItem(STORE_KEYS.welcome);
  } catch (e) {
    try {
      backupKeys.forEach(function (k) {
        if (previous[k] === null) window.localStorage.removeItem(k);
        else window.localStorage.setItem(k, previous[k]);
      });
    } catch (e2) { /* Nothing else can be done if storage is blocked. */ }
    return 'storage';
  }
  state.prices = prices;
  state.posts = posts;
  state.harvests = harvests;
  state.lang = lang;
  state.region = region;
  state.market = market;
  state.textSize = textSize;
  state.lastPostedId = null;
  state.postShareText = '';
  state.listShareText = '';
  applyLanguage();
  applyTextSize();
  setTab(state.tab, { focus: false, scroll: false });
  return 'ok';
}

function handleBackupCreate() {
  if (!els.backupOut) return '';
  var text = buildBackupText();
  els.backupOut.value = text;
  if (els.backupOutStatus) els.backupOutStatus.hidden = true;
  return text;
}

function handleBackupCopy() {
  var text = els.backupOut ? els.backupOut.value : '';
  if (!text) text = handleBackupCreate();
  copyText(text).then(function (ok) {
    if (ok) {
      if (els.backupOutStatus) {
        els.backupOutStatus.textContent = t('backup.copied');
        els.backupOutStatus.hidden = false;
      }
    } else {
      showToast(t('share.copyFailed'), 'error');
    }
  });
}

function handleBackupImport() {
  if (!els.backupIn) return;
  if (els.backupInError) { els.backupInError.hidden = true; els.backupInError.textContent = ''; }
  if (els.backupInStatus) { els.backupInStatus.hidden = true; els.backupInStatus.textContent = ''; }
  var text = String(els.backupIn.value || '').trim();
  if (!text) {
    if (els.backupInError) { els.backupInError.textContent = t('backup.importErr'); els.backupInError.hidden = false; }
    return;
  }
  if (!window.confirm(t('backup.confirm'))) return;
  var result = restoreBackup(text);
  if (result === 'invalid') {
    if (els.backupInError) { els.backupInError.textContent = t('backup.importErr'); els.backupInError.hidden = false; }
    return;
  }
  if (result === 'storage') {
    if (els.backupInError) { els.backupInError.textContent = t('backup.storageErr'); els.backupInError.hidden = false; }
    return;
  }
  if (els.backupInStatus) {
    els.backupInStatus.textContent = t('backup.importOk');
    els.backupInStatus.hidden = false;
  }
}

/* ---------------------------- Home and About views ---------------------------- */

function renderHome() {
  renderMonthCard();
  if (els.homeHarvestSource) {
    els.homeHarvestSource.textContent = t(state.region === 'ke' ? 'home.harvestSource' : 'home.harvestSourceGlobal');
  }
  if (els.homePriceSummary) {
    var lines = [];
    CROPS.forEach(function (crop) {
      var mine = state.prices.filter(function (p) { return p.crop === crop && p.region === state.region; }).sort(function (a, b) {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return (b.enteredAt || 0) - (a.enteredAt || 0);
      })[0];
      if (mine) {
        lines.push('<span class="home-line">' + esc(t('home.priceLine', {
          crop: t('crops.' + crop),
          price: money(mine.price),
          unit: t('unitPrice.' + mine.unit),
          market: mine.market,
          date: fmtDate(mine.date)
        })) + '</span>');
      }
    });
    els.homePriceSummary.innerHTML = lines.length
      ? lines.join('')
      : '<span class="home-line is-empty">' + esc(t('home.priceEmpty')) + '</span>';
  }
  if (els.homeShareSummary) {
    var openPosts = state.posts.filter(function (p) { return p.collected !== true; }).length;
    els.homeShareSummary.innerHTML = '<span class="home-line' + (openPosts ? '' : ' is-empty') + '">' +
      esc(openPosts ? t('home.shareCount', { n: openPosts }) : t('home.shareEmpty')) +
    '</span>';
  }
  if (els.homeListen) {
    els.homeListen.innerHTML = readButtonHtml('home', 'btn-block');
  }
}

function renderAboutPriceSource() {
  if (!els.aboutPriceSource) return;
  var region = activeRegion();
  var snap = regionSnapshot();
  if (!region.verified || !snap || !snap.datasetPage) {
    els.aboutPriceSource.innerHTML = '<p class="about-text region-empty">' + esc(t('region.noDataBody')) + '</p>';
    return;
  }
  els.aboutPriceSource.innerHTML =
    '<a class="source-link" href="' + esc(snap.datasetPage) + '" target="_blank" rel="noopener noreferrer"><span>' + esc(t('prices.refLink')) + '</span> <span aria-hidden="true">↗</span></a>' +
    '<p class="help">' + esc(t('prices.refUpdated', { date: fmtDate(snap.dataDate) })) + ' ' + esc(t('region.checked', { date: fmtDate(snap.retrieved) })) + '</p>' +
    '<p class="help">' + esc(t('prices.refSourceAny')) + '</p>';
}

function renderAbout() {
  renderAboutPriceSource();
  var notice = $('draftNotice');
  var text = $('draftNoticeText');
  var en = $('draftNoticeEn');
  var open = $('draftNoticeOpen');
  if (!notice || !text) return;
  var isDraft = languageMeta(state.lang).draft === true;
  notice.classList.toggle('is-draft', isDraft);
  text.textContent = isDraft ? t('draft.notice') : t('about.draftNoticeStd');
  text.setAttribute('lang', state.lang);
  if (en) {
    en.hidden = !isDraft;
    en.textContent = draftEnglishNotice();
  }
  if (open) open.hidden = !isDraft;
}

/* ---------------------------- Sources view ---------------------------- */

function renderSources() {
  if (!els.sourcesList) return;
  els.sourcesList.innerHTML = activeSources().map(function (src) {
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
  var tabs = ['home', 'guide', 'harvest', 'prices', 'surplus', 'about', 'save'];
  if (tabs.indexOf(tab) === -1) tab = 'home';
  options = options || {};
  if (state.tab !== tab) {
    hideToast();
    stopReading(false);
    closeEasyRead(false);
  }
  state.tab = tab;
  tabs.forEach(function (name) {
    var view = $('view-' + name);
    if (view) view.hidden = name !== tab;
  });
  document.querySelectorAll('.tab').forEach(function (btn) {
    if (btn.getAttribute('data-tab') === tab) btn.setAttribute('aria-current', 'page');
    else btn.removeAttribute('aria-current');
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
  renderInstallTip();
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

  window.addEventListener('appinstalled', function () {
    applyInstalledCopy();
    renderInstallTip();
  });
}

function populateMarkets() {
  var list = $('marketList');
  if (!list) return;
  list.innerHTML = '';
  (activeRegion().markets || []).forEach(function (name) {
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
  if (els.harvestDate) {
    els.harvestDate.max = todayISO();
    els.harvestDate.value = todayISO();
  }
}

function bindEvents() {
  if (els.draftBarBtn) els.draftBarBtn.addEventListener('click', function () { openDraftModal(); });
  if (els.draftGapBtn) els.draftGapBtn.addEventListener('click', openLangModal);
  if (els.draftModalClose) els.draftModalClose.addEventListener('click', function () { closeDraftModal(true); });
  if (els.draftModalOk) els.draftModalOk.addEventListener('click', function () { closeDraftModal(true); });
  if (els.draftNoticeOpen) els.draftNoticeOpen.addEventListener('click', function () { openDraftModal(); });
  if (els.draftModal) {
    els.draftModal.addEventListener('click', function (event) {
      if (event.target === els.draftModal) closeDraftModal(false);
    });
  }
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
  if (els.welcomeRegions) {
    els.welcomeRegions.addEventListener('click', function (event) {
      var choice = event.target.closest('.region-choice');
      if (!choice) return;
      pickWelcomeRegion(choice.getAttribute('data-region'));
    });
  }
  if (els.welcomeMarket) {
    els.welcomeMarket.addEventListener('change', function () { saveRegionMarket(els.welcomeMarket.value, 'welcome'); });
    els.welcomeMarket.addEventListener('input', function () { state.market = cleanText(els.welcomeMarket.value, 60); });
  }
  if (els.regionSelect) {
    els.regionSelect.addEventListener('change', function () { setRegion(els.regionSelect.value); });
  }
  if (els.regionMarket) {
    els.regionMarket.addEventListener('change', function () { saveRegionMarket(els.regionMarket.value, 'about'); });
    els.regionMarket.addEventListener('input', function () { if (els.regionSaved) els.regionSaved.hidden = true; });
  }
  if (els.welcomeStart) els.welcomeStart.addEventListener('click', finishWelcome);
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (readState.easyOpen) {
      event.preventDefault();
      closeEasyRead();
      return;
    }
    if (state.draftModalOpen) {
      event.preventDefault();
      closeDraftModal(false);
      return;
    }
    if (state.langModalOpen) {
      event.preventDefault();
      closeLangModal();
    }
  });

  document.addEventListener('click', function (event) {
    if (handleReadClick('[data-read]', event)) return;
    if (event.target.closest && event.target.closest('[data-dismiss-install-tip]')) {
      event.preventDefault();
      dismissInstallTip();
      return;
    }
    if (event.target.closest && event.target.closest('#easyReadClose')) {
      event.preventDefault();
      closeEasyRead();
      return;
    }
    if (els.easyRead && !els.easyRead.hidden && event.target === els.easyRead) closeEasyRead();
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
    var aboutBtn = event.target.closest('[data-open-about]');
    if (aboutBtn) setTab('about');
  });

  if (els.monthCard) {
    els.monthCard.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-goto]');
      if (btn && btn.getAttribute('data-goto') === 'prices') setTab('prices');
    });
  }

  document.querySelectorAll('[data-open-guide-crop]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var crop = btn.getAttribute('data-open-guide-crop');
      if (CROPS.indexOf(crop) === -1) return;
      setTab('guide');
      var card = document.querySelector('#guideCards [data-guide="' + crop + '"]');
      if (card) card.scrollIntoView({ block: 'start' });
    });
  });

  document.querySelectorAll('[data-goto]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = btn.getAttribute('data-goto');
      if (['home', 'guide', 'harvest', 'prices', 'surplus', 'about'].indexOf(target) === -1) return;
      var formId = btn.getAttribute('data-goto-form');
      if (target === 'surplus' && formId === 'surplusFood' && state.hideSurplusForm) {
        state.hideSurplusForm = false;
        updateSurplusMode();
      }
      setTab(target);
      if (formId) {
        var field = $(formId);
        if (field) {
          field.scrollIntoView({ block: 'center' });
          try { field.focus({ preventScroll: true }); } catch (e) { field.focus(); }
        }
      } else if (btn.getAttribute('data-goto-list') === 'true') {
        var listTitle = document.querySelector('#view-prices .list-title');
        if (listTitle) listTitle.scrollIntoView({ block: 'start' });
      }
    });
  });

  document.querySelectorAll('[data-open-about]').forEach(function (btn) {
    if (btn.closest('#guideCards')) return;
    btn.addEventListener('click', function () {
      setTab('about');
    });
  });

  document.querySelectorAll('[data-open-home]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setTab('home');
    });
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
      if (!state.priceUnitTouched) state.priceUnit = (activeRegion().defaultUnit || DEFAULT_UNIT)[crop] || 'kg';
      updatePriceChoiceButtons();
      clearFieldError(els.priceAmount, els.priceAmountError);
    });
  });

  document.querySelectorAll('[data-unit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var unit = btn.getAttribute('data-unit');
      if (FORM_UNITS.indexOf(unit) === -1) return;
      state.priceUnit = unit;
      state.priceUnitTouched = true;
      updatePriceChoiceButtons();
      clearFieldError(els.priceAmount, els.priceAmountError);
    });
  });

  document.querySelectorAll('[data-harvest-crop]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var crop = btn.getAttribute('data-harvest-crop');
      if (CROPS.indexOf(crop) === -1) return;
      state.harvestCrop = crop;
      if (!state.harvestConditionTouched) state.harvestCondition = crop === 'tomato' ? 'fresh' : 'dry';
      updateHarvestChoices();
    });
  });

  document.querySelectorAll('[data-harvest-unit]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var unit = btn.getAttribute('data-harvest-unit');
      if (FORM_UNITS.indexOf(unit) === -1) return;
      state.harvestUnit = unit;
      updateHarvestChoices();
    });
  });

  document.querySelectorAll('[data-harvest-condition]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var condition = btn.getAttribute('data-harvest-condition');
      if (condition !== 'dry' && condition !== 'fresh') return;
      state.harvestCondition = condition;
      state.harvestConditionTouched = true;
      updateHarvestChoices();
    });
  });

  if (els.harvestForm) els.harvestForm.addEventListener('submit', handleHarvestSubmit);
  if (els.harvestList) {
    els.harvestList.addEventListener('click', handleHarvestListClick);
    els.harvestList.addEventListener('change', handleHarvestListChange);
  }
  if (els.backupCreate) els.backupCreate.addEventListener('click', handleBackupCreate);
  if (els.backupCopy) els.backupCopy.addEventListener('click', handleBackupCopy);
  if (els.backupImport) els.backupImport.addEventListener('click', handleBackupImport);

  els.priceForm.addEventListener('submit', handlePriceSubmit);
  els.surplusForm.addEventListener('submit', handleSurplusSubmit);

  [
    [els.priceMarket, els.priceMarketError],
    [els.priceAmount, els.priceAmountError],
    [els.priceDate, els.priceDateError],
    [els.surplusFood, els.surplusFoodError],
    [els.surplusQty, els.surplusQtyError],
    [els.surplusPlace, els.surplusPlaceError],
    [els.surplusPhone, els.surplusPhoneError],
    [els.harvestQty, els.harvestQtyError],
    [els.harvestDate, els.harvestDateError]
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
      renderHome();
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
  if (els.postCopy) els.postCopy.addEventListener('click', function () { copyShareMessage(state.postShareText, 'share.copied'); });
  if (els.copyListBtn) els.copyListBtn.addEventListener('click', function () { copyShareMessage(state.listShareText, 'surplus.listTextCopied'); });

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

  window.addEventListener('online', function () {
    updateNetUI();
    syncQueue();
  });
  window.addEventListener('offline', updateNetUI);
  window.addEventListener('hashchange', handleShareHash);
  window.addEventListener('pagehide', function () { stopReading(false); });
  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stopReading(false);
  });
}

/* ---------------------------- Start ---------------------------- */

function cacheElements() {
  els.guideCards = $('guideCards');
  els.guideRegionNote = $('guideRegionNote');
  els.seasonCalendar = $('seasonCalendar');
  els.monthCard = $('monthCard');
  els.brandTagline = $('brandTagline');
  els.homeHarvestSource = $('homeHarvestSource');
  els.priceLabel = $('priceLabel');
  els.priceUnitHelp = $('priceUnitHelp');
  els.welcomeRegions = $('welcomeRegions');
  els.welcomeRegionNote = $('welcomeRegionNote');
  els.welcomeMarket = $('welcomeMarket');
  els.welcomeMarketList = $('welcomeMarketList');
  els.regionSelect = $('regionSelect');
  els.regionMarket = $('regionMarket');
  els.regionMarketList = $('regionMarketList');
  els.regionSaved = $('regionSaved');
  els.aboutPriceSource = $('aboutPriceSource');
  els.helpContacts = $('helpContacts');
  els.harvestForm = $('harvestForm');
  els.harvestQty = $('harvestQty');
  els.harvestQtyError = $('harvestQtyError');
  els.harvestDate = $('harvestDate');
  els.harvestDateError = $('harvestDateError');
  els.harvestFormError = $('harvestFormError');
  els.harvestStatus = $('harvestStatus');
  els.harvestList = $('harvestList');
  els.backupCreate = $('backupCreate');
  els.backupCopy = $('backupCopy');
  els.backupImport = $('backupImport');
  els.backupOut = $('backupOut');
  els.backupOutStatus = $('backupOutStatus');
  els.backupIn = $('backupIn');
  els.backupInStatus = $('backupInStatus');
  els.backupInError = $('backupInError');
  els.priceForm = $('priceForm');
  els.priceMarket = $('priceMarket');
  els.priceMarketError = $('priceMarketError');
  els.priceAmount = $('priceAmount');
  els.priceAmountError = $('priceAmountError');
  els.priceDate = $('priceDate');
  els.priceDateError = $('priceDateError');
  els.priceDateDetails = $('priceDateDetails');
  els.priceFormError = $('priceFormError');
  els.priceStatus = $('priceStatus');
  els.priceReference = $('priceReference');
  els.priceList = $('priceList');
  els.homePriceSummary = $('homePriceSummary');
  els.homeShareSummary = $('homeShareSummary');
  els.homeListen = $('homeListen');
  els.easyRead = $('easyRead');
  els.easyReadNote = $('easyReadNote');
  els.easyReadList = $('easyReadList');
  els.easyReadClose = $('easyReadClose');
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
  els.waListLink = $('waListLink');
  els.copyListBtn = $('copyListBtn');
  els.listQr = $('listQr');
  els.shareListBtn = $('shareListBtn');
  els.postShare = $('postShare');
  els.postWhatsApp = $('postWhatsApp');
  els.postSms = $('postSms');
  els.postCopy = $('postCopy');
  els.postQr = $('postQr');
  els.sourcesList = $('sourcesList');
  els.toast = $('toast');
  els.welcome = $('welcome');
  els.welcomeLangs = $('welcomeLangs');
  els.welcomeStart = $('welcomeStart');
  els.welcomeError = $('welcomeError');
  els.homeInstallTip = $('homeInstallTip');
  els.aboutInstallTip = $('aboutInstallTip');
  els.langToggle = $('langToggle');
  els.langModal = $('langModal');
  els.langList = $('langList');
  els.langClose = $('langClose');
  els.draftBar = $('draftBar');
  els.draftBarText = $('draftBarText');
  els.draftBarBtn = $('draftBarBtn');
  els.draftGap = $('draftGap');
  els.draftGapBtn = $('draftGapBtn');
  els.draftModal = $('draftModal');
  els.draftModalClose = $('draftModalClose');
  els.draftModalOk = $('draftModalOk');
  els.draftNoticeOpen = $('draftNoticeOpen');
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
  var savedRegion = null;
  var savedMarket = null;
  var onboarded = false;
  try {
    savedLang = window.localStorage.getItem(STORE_KEYS.lang);
    savedRegion = window.localStorage.getItem(STORE_KEYS.region);
    savedMarket = window.localStorage.getItem(STORE_KEYS.market);
    onboarded = window.localStorage.getItem(STORE_KEYS.welcome) === '1';
  } catch (e) {
    savedLang = null;
    savedRegion = null;
    savedMarket = null;
    onboarded = false;
  }
  var validSaved = LANG_CODES.indexOf(savedLang) !== -1;
  /* Round 4 users already picked a language, so they do not see the welcome screen again. */
  state.lang = validSaved ? savedLang : detectLanguage();
  if (validSaved) onboarded = true;
  state.region = REGION_CODES.indexOf(savedRegion) !== -1 ? savedRegion : 'ke';
  state.market = cleanText(savedMarket, 60);
  state.textSize = loadTextSize();
  state.prices = loadPrices();
  state.posts = loadPosts();
  state.harvests = loadHarvests();
  state.queue = loadQueue();

  if (isDraftLanguage(state.lang) && !langPacksReady()) {
    whenLangPacks(function (ok) {
      if (!ok) state.lang = 'en';
      startApp(onboarded);
      if (!ok) showToast(t('lang.loadError'), 'error');
    });
    return;
  }
  startApp(onboarded);
}

function startApp(onboarded) {
  cacheElements();
  setPriceDefaults();
  populateMarkets();
  initSavePage();
  bindEvents();
  renderLangChoices();
  applyTextSize();
  initInstall();
  if (onboarded) {
    applyLanguage();
    setTab('home', { focus: false, scroll: false });
    handleShareHash();
    maybeShowDraftNotice(false);
    if (!isOffline()) syncQueue();
  } else {
    showWelcome();
  }
  if (document.readyState === 'complete') {
    registerServiceWorker();
  } else {
    window.addEventListener('load', registerServiceWorker, { once: true });
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
