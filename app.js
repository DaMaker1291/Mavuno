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
  market: 'mavuno.v1.market'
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
/*__EXTRA_LANG_PACKS__*/
EXTRA_PACKS.ki = {"months":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"sources":["Kiwango cha maaĩ 13%; uma cobs tabaka-inĩ ĩmwe igũrũ ya turubai na ũhĩndũre o ithaa; iga igũrũ ya pallets; magunia ma hermetic nĩma PICS; matĩra ghala mita 1 na vizuizi vya mbĩa.","Aflatoxin nĩ sumu ĩrutĩtwo nĩ ukungu (Aspergillus flavus). Ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbembe nginya thĩ ya 13%; ndũume thĩ ya gĩthaka; chambua mbembe ihĩtĩtĩre na ĩrĩ na ukungu; iga igũrũ ya pallets.","Kũrĩ jaribio rĩa Kenya Kiboko (2017–2018), magunia ma hermetic mafungĩtĩre wega nĩmatigĩtĩre mbembe kũũrũmĩra nginya mwaka ũmwe. Magunia ma hermetic matingĩtũmĩra mbembe ĩrĩ na maaĩ: uma mbere.","Mbembe ĩkĩtĩkĩra mĩthenya mĩngĩ kũrĩtũkĩria 10 nginya 15 nĩguĩ maaĩ ĩtũkĩre thĩ ya 18%, ukungu nĩũngĩota.","Nyanya ciĩrĩtĩre nĩĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Nyanya cia kĩrũ ciĩrĩtĩre nĩĩkaa nginya wiki 2 kũrĩ 18–20°C, ĩndĩ kahinda karĩa karũhi kũrĩ ũrugarĩ. Kreti ya shamba haikĩrĩtũkĩria kilo 20 nginya 25; kũrĩ ndunyu ya mũji tumia masanduku kana trei cia kilo 10 kana thĩ.","Tumia kreti ngumu cia plastiki. Magunia ma plastiki na neti nyekundu itirĩgĩrĩria nyanya biũ. Chuma ĩthaa rĩrĩĩ, iga kĩvuli mara ĩmwe, chambua kũrĩ meza theru, iga handũ ha baridi.","Chuma rũciinĩ; iga matunda handũ ha baridi, kĩvuli na hewa; kĩthagi kĩa makaa na kĩtarĩ na stima no iteithie; pakia kũrĩ kreti cia plastiki.","Gĩthomo kĩa kũchuma kĩĩkĩrĩtĩre ndunyu na ũraihu; chuma rũciinĩ; iga handũ ha baridi, kĩvuli na hewa; pakia kũrĩ kreti theru cia hewa.","Ũthomi wa mbere wa wakulima 319 kũrĩ Kenya ya mashariki: 80.8% nĩmaciuma mbembe kũrĩtũkĩria mĩthenya 6; 39.5% nĩmaciuza mbembe shambani mbere ya kũvuna. Ndũthomiũ.","Iga mahifadhi matheru na marekebishĩtwe. Matĩra mahifadhi kana pallets igũrũ ya thĩ na tumia vizuizi vya chuma vya mbĩa. Iga paka ũngĩkorwo ũrĩ nakĩo. Funga mĩromo na mathũngũ arĩa mbĩa ciingĩraga."],"guide":{"maize":{"eyebrow":"Mbembe","title":"Mbembe: uma wega, kisha ige","lead":"Ukungu nĩũngĩota mbembe ĩrĩ na maaĩ kana ĩhĩtĩtĩre na ũtoe sumu ĩĩtagwo aflatoxin. Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbembe nginya maaĩ 13% kana thĩ mbere ya kũiga.","quickLabel":"Mĩthenya ĩĩngĩ kũuma mbembe?","quickAnswer":"Kũrĩ ũthomi wa 2026 wa wakulima a Kenya, 80.8% nĩmaciuma mbembe kũrĩtũkĩria mĩthenya 6. [9]","quick":"Muda wa kũuma nĩũhĩndũkaga na hali ya hewa na maaĩ ma mbembe. Gũtirĩ namba ya mĩthenya ĩmwe. Mbembe nĩĩtayarĩire kũigwo ĩrĩ na maaĩ 13% kana thĩ. [1] Gũtirĩ kĩpimo? Ngatia punje: mbembe ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩrĩũku; ĩrĩ na maaĩ nĩ nyoroku na nĩĩshikaga meno. [2]","steps":[{"title":"Vuna mbembe ĩrĩ tayari","text":"Vuna mbembe rĩrĩa ĩrĩ tayari. Ndũĩtigare shambani. [2]"},{"title":"Uma kũrĩ turubai theru","text":"Weka mbembe kũrĩ turubai theru, mkeka kana sakafu ya saruji. Ndũĩume thĩ ya gĩthaka kana lami. Thĩ na ũru nĩ bĩĩ na ukungu ũngĩingĩra mbembe-inĩ. [1][2]"},{"title":"Tandaza na ũhĩndũre","text":"Tandaza mbembe tabaka-inĩ ĩmwe. Hĩndũra mbembe takriban o ithaa rĩmwe rĩũa-inĩ. Kũrĩ mbembe ĩhĩndũrĩtĩre, ĩhĩndũre mara nyingi mũthenya-inĩ. [1]"},{"title":"Gĩtĩria mbura, nyamũ na umande","text":"Funika mbembe mbura ĩkĩgũa. Funika kana ĩingĩre thĩinĩ ũtukũ nĩguĩ umande ndũĩnyũrĩre. Tiga kuku, mbũri na ndege. [1][2]"},{"title":"Pima kana ĩmĩte","text":"Tumia kĩpimo kĩa maaĩ ũrĩ nakĩo. Na moko matheru, ngatia punje. Mbembe ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩrĩũku. Ĩrĩ na maaĩ nĩ nyoroku na nĩĩshikaga meno. [2]"},{"title":"Ndũĩtigare na maaĩ","text":"Maaĩ makĩrĩtũkĩria 18% na gũtũkĩria mĩthenya 10 nginya 15, ukungu nĩũngĩota. [4] Ĩume ĩmĩte mũno kana ũũrie ũteithio."},{"title":"Iga ĩmĩte, ĩfunĩtĩre na igũrũ ya thĩ","text":"Iga mbembe ĩmĩte biũ (13% kana thĩ) tu kũrĩ magunia matheru matatũrĩtie hewa (hermetic), ta magunia ma PICS, kana silo cia chuma. Funga magunia wega. Kũrĩ jaribio rĩa Kenya, magunia ma hermetic nĩmatigĩtĩre mbembe kũũrũmĩra nginya mwaka ũmwe. [1][3] Magunia ma hermetic matingĩtũmĩra mbembe ĩrĩ na maaĩ. [3] Iga magunia igũrũ ya pallets cia mbao, ti thĩ. Hifadhi ĩrĩ theru, ĩmĩte, ĩrĩ na hewa na ĩrĩ wega. Matĩra ghala nginya mita 1 na ũke vizuizi vya chuma vya mbĩa. [1][10] Chambua mbembe ithũkĩtĩre, ĩharĩtĩtwe nĩ thũ kana ĩrĩ na ukungu mbere ya kũiga. [2]"}],"tip":"Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. [2] Ndũikarie kana ndũigie mbembe ĩrĩ na ukungu kana ĩrĩ na nũnga mũũru. Uma mbembe nginya 13% kana thĩ, kisha ĩfũngĩre mũtĩkĩ-inĩ ũtarĩ hewa. [1][2]"},"tomato":{"eyebrow":"Nyanya","title":"Nyanya: iga handũ ha baridi na hatarĩ rĩũa","lead":"Nyanya nĩĩharĩkaga haraka. Shughulĩkia na upole. Iga handũ ha baridi, kĩvuli na kũraya na rĩũa.","quickLabel":"Nyanya nĩĩkaa mĩthenya ĩĩngĩ?","quickAnswer":"Nyanya iria ciĩrĩtĩre nĩĩkaa mĩthenya 4 nginya 7 kũrĩ 13 nginya 15°C. [5]","quick":"FAO nĩĩtigana atĩ ĩĩ nĩ kũrĩ 13 nginya 15°C. Nyanya cia kĩrũ ciĩrĩtĩre nĩĩkaa nginya wiki 2 kũrĩ 18 nginya 20°C, ĩndĩ ĩkaa kahinda karĩa karũhi kũrĩ ũrugarĩ wa kũrĩa. [5] Mbũgĩ nyingĩ gũtirĩ handũ ha baridi. Ũndie kana ũgawane nyanya iria ciĩrĩtĩre haraka.","steps":[{"title":"Chuma rũciinĩ","text":"Chuma nyanya rũciinĩ kana ĩthaa rĩa baridi rĩa mũthenya. Iga kĩvuli mara ĩmwe. [6][7][8]"},{"title":"Chuma ciĩrĩ gĩthomo kĩrĩĩ","text":"Kũrĩ ndunyu ĩrĩ kũraya, chuma nyanya cia kĩrũ ciĩrĩtĩre kana iria ciambĩrĩria kũrĩa. Kũrĩ ndunyu ĩrĩ hakuhĩ, chuma iria ciĩ na rangi ya pinki kana nyekundu ngumu. Ndũchume matunda matarĩ tayari. [6][8]"},{"title":"Chambua kũrĩ meza theru","text":"Chambua nyanya kũrĩ meza theru, ti thĩ. Ondoa iria ciĩkatĩtĩre, cihĩtĩtĩre, cipasũkĩtĩre kana ciotĩtĩre. Iga iria cihĩtĩtĩre kũraya na nyanya njega. [6]"},{"title":"Pakia kũrĩ kreti ngumu","text":"Tumia kreti cia plastiki theru na ngumu. Ndũtũmicie magunia kana neti nyekundu; itirĩgĩrĩria nyanya biũ. Kũrĩ ndunyu ya haũ kana ya mũji, ndũikire kũrĩtũkĩria kilo 20 nginya 25 kreti-inĩ ya shamba. Kũrĩ ndunyu ya mũji, tumia masanduku kana trei cia kilo 10 kana thĩ. [5][6]"},{"title":"Iga handũ ha baridi","text":"Iga kreti handũ ha baridi, ha kĩvuli na he na hewa ĩhĩndũkaga. Kĩthagi kĩa baridi kĩa makaa no kĩteithie. Kĩthagi kĩtarĩ na stima gĩtũmaga hewa na maaĩ, ti stima. [7]"},{"title":"Rora o mũthenya","text":"Rora kreti o mũthenya. Ũndie kana ũgawane nyanya iria ciĩrĩtĩre mbere. Ondoa haraka iria ciotĩtĩre nĩguĩ ndũharĩkie iria ingĩ. [6]"}],"tip":"Tũma kreti na upole. Ndũikare igũrũ wayo na ndũiyangũre. [6]"}},"strings":{"meta":{"title":"Mavuno — kũuma, kũiga na kũgawana irio","desc":"Ũtaaro wa bũrũri bila intaneti wa kũuma na kũiga mbembe na nyanya, ubao wa thogora wa ndunyu, na ubao wa irio kĩrĩũ. Kũrĩ wakulima a mbembe na nyanya. Data ya haũ ĩrĩ kũhonoka kũrĩ Kenya, Ethiopia na Malawi."},"skip":"Thiĩ kũrĩ maũndũ","brandTagline":"Mbembe na nyanya · {country}","offlineReady":"Ĩĩ tayari bila intaneti","offline":"Gũtirĩ intaneti","offlineBanner":"Gũtirĩ intaneti. Mavuno nĩ ĩho.","langGroup":"Thuura rũthiomi","navGroup":"Ihĩndĩ","nav":{"guide":"Ũtaaro","prices":"Thogora","surplus":"Kĩrĩũ","sources":"Mĩthomo","home":"Mũcii","about":"Ũhoro","harvest":"Mavuno"},"install":{"title":"Weka Mavuno kũrĩ thimũ yaku","hint":"Menyu-inĩ ya kivinjari, gusa Ongeza kũrĩ skrini ya mbere.","button":"Weka programu","help":"Iga programu ĩĩ","installedTitle":"Mavuno nĩ ĩtayarĩire thimũ-inĩ yaku","installedHint":"Ĩfungũre Mavuno kũrĩ skrini ya mbere. Nĩĩrutĩra bila intaneti."},"guide":{"title":"Uma na ige irio","lead":"Hatua cia mbembe na nyanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtĩre.","note":"Hatua cia mbembe na nyanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtĩre. Mavuno nĩ ũtaaro tu, ti gũcookera ũtaaro wa afisa wa ũrĩmi. Gũtirĩ mbeeca. Gũtirĩ kũingĩra. Gũtirĩ kũũmĩrĩra. Thogora na maandĩko nĩ ikaga thimũ-inĩ ĩĩ.","tipLabel":"Kĩririkania","weather":"Mavuno ndĩĩmenya hali ya hewa ya kiumia gĩkĩ. Rora igũrũ, ũthikĩrĩrie ũtabiri wa redio kana ũũrie afisa wa ũrĩmi. Uma na vuna rĩrĩa ũtigana ta mbura ndĩrĩ gũgũa.","where":"Ũtaaro ũyũ ũtoka: KALRO, IITA/Aflasafe, CIMMYT na FAO. Gusa namba kuona chanzo.","sourcesBtn":"Rora mĩthomo","whereGlobal":"Ũtaaro ũyũ ũtoka: FAO. Rora Ũhoro."},"textSize":{"label":"Ũnene wa maandĩko","tap":"Gusa kũhĩndũra","changed":"Ũnene wa maandĩko: {size}","normal":"Wa kawaida","large":"Mũnene","xlarge":"Mũnene mũno"},"sources":{"title":"Mĩthomo","lead":"Kila namba ndani ya Mavuno ĩtoka kũrĩ mĩthomo ĩĩ. Ithangĩ ithurũrĩka nyaraka cia mbere, nyingĩ cia Gĩthungũ.","note":"Mĩtwe ya nyaraka ĩbaki rũthiomi rwayo. Namba cia “takriban” nĩ cia kũgayania.","open":"Fungura chanzo","cite":"Rora chanzo {n}"},"crops":{"maize":"Mbembe","tomato":"Nyanya"},"units":{"kg":"Kilo 1","bag90":"Kĩondo kĩa kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Kĩondo kĩa kilo 50","bag100":"Kĩondo kĩa kilo 100"},"unitPrice":{"kg":"kwa kilo 1","bag90":"kwa kĩondo kĩa kilo 90","crate":"kwa kreti","bucket":"kwa ndoo","bag50":"kwa kĩondo kĩa kilo 50","bag100":"kwa kĩondo kĩa kilo 100"},"prices":{"title":"Ubao wa thogora wa ndunyu","lead":"Andĩka thogora ũrĩa wakũheire kana ũrĩa walipire. Rora mũtaratara wa thogora ciaku mwene.","disclaimer":"Mavuno ndĩĩmenya thogora wa ũmũthĩ ndunyu-inĩ yaku na ndĩrĩ ũhoro wa thogora wa rĩu rĩrĩa. Kadi ya WFP ĩtonya thogora cia ndunyu nene cia tarĩki, ti thogora wa ndunyu yaku. Ũũrie andũ arĩa kũhũrũra, kisha andĩka ũrĩa wakũheire kana ũrĩa walipire. Thogora ciaku ti cia mbere.","formTitle":"Andĩka thogora ũrĩa wakũheire kana walipire","cropLabel":"Thuura irio","unitLabel":"Thogora wa kĩigana gĩkĩ?","marketLabel":"Rĩĩtwa rĩa ndunyu","marketPh":"Kwa ngerekano: Nakuru","priceLabel":"Thogora kwa {currency}","pricePh":"Kwa ngerekano: 4500","unitHelp":"Tũmĩra ũgimũ ũmwe o rĩrĩa. Kĩondo kĩa kilo 90 na kĩa kilo 50 ti kĩmwe.","sizeLabel":"Ũnene wa kreti kana ndoo (si lazima)","sizePh":"Kwa ngerekano: kreti ĩmwe kilo 20","sizeHelp":"Tumia ciugo ciaku. Gũtirĩ bata gũpima.","sizeShown":"Ũnene: {size}","dateToggle":"Hĩndũra tarĩki (si lazima)","dateLabel":"Tarĩki","save":"Iga thogora","saved":"Thogora nĩ ũigĩtĩre thimũ-inĩ ĩĩ.","updatedToday":"Thogora wa ndunyu ĩĩ nĩ ũhĩndũrĩtĩre.","listTitle":"Mũtaratara wa thogora ciakwa thimũ-inĩ ĩĩ","emptyTitle":"Gũtirĩ thogora rĩu.","emptyBody":"Ongerera thogora wa mbere haha igũrũ. Nĩũkaga thimũ-inĩ ĩĩ.","first":"Thogora ũmwe tu wa ndunyu ĩĩ. Ongerera wa mũthenya ũngĩ kũona hĩndũka.","up":"Ĩrĩ ĩgũrũku na {amount} kuuma {date}","down":"Ĩrĩ thĩ na {amount} kuuma {date}","same":"Gũtirĩ hĩndũka kuuma {date}","earlier":"Mbere: {price} tarĩki {date}","updated":"Wandĩkire ĩĩ: {date}","history":"Thogora cia mbere ({n})","hideHistory":"Hitha thogora cia mbere","delete":"Thĩnia","confirmDelete":"Thĩnia thogora ũyũ?","deleted":"Thogora nĩ ũthinĩtĩre.","errMarket":"Andĩka rĩĩtwa rĩa ndunyu.","errPrice":"Andĩka thogora kwa {currency}.","errPriceNumber":"Andĩka thogora na namba tu, ta 4500.","errPriceHigh":"Andĩka thogora ũrĩ thĩ ya 1,000,000 {currency}.","errDate":"Andĩka tarĩki ĩrĩĩ wega. Ti ya mahĩndĩ ma mbere.","savedFail":"Gũtirĩ kũiga thimũ-inĩ ĩĩ. Mũhĩndĩ wa thimũ nĩ ũngĩkorwo ũiyũrĩte. Thĩnia faili imwe, kisha ũgerere rĩngĩ.","listNote":"Nĩ thogora ciaku mwene tu. Ti thogora cia mbere.","mine":"Thogora wakwa","perKg":"Takriban {price} kwa kilo","refTitle":"Thogora cia WFP cia kũonanĩria (ti cia ndunyu yaku)","refBadge":"WFP","refNote":"Thogora cia ndunyu nene kuuma WFP. Kadi ĩtonya mũtaratara wa thogora ma mweri o mweri kũrĩ ndunyu, na ũhĩndũre wa mĩeri 3 na 12 rĩrĩa data ĩrĩ. Ti thogora wa mũrĩmi, ti wa ũmũthĩ, na ti wa ndunyu yaku.","refUpdated":"Tarĩki ya data ya WFP: {date}","refLine":"{market}: {kg} kwa kilo (WFP: {orig} kwa {origUnit})","refMaize":"Mbembe (njũũki, ĩmĩte), ndunyu nene","refTomato":"Nyanya, ndunyu nene","refSource":"Chanzo: WFP kũrĩ HDX (CC BY-IGO). Nĩ thogora cia kũonanĩria cia ndunyu nene tu, ti cia ndunyu yaku kana mũrĩmi.","refLink":"Fungura data ya WFP kũrĩ HDX","refLatest":"{price} kwa {unit}","refSeriesMeta":"Thogora {n} cia mweri o mweri, kuuma {from} nginya {to}","refShowSeries":"Onyesha thogora cia mweri o mweri ({n})","refHideSeries":"Hitha thogora cia mweri o mweri","trend3":"Mĩeri 3: {change}","trend12":"Mĩeri 12: {change}","trendUp":"igũrũ","trendDown":"thĩ","trendSame":"gũtirĩ ũhĩndũrĩ","trendNone":"data ndĩrĩ ĩngĩ","trendFrom":"kuuma {price} tarĩki {date}","typeWholesale":"Ndunyu nene","typeRetail":"Rejareja","typeAggregate":"Wastani wa rejareja","refNoteAny":"Thogora cia ndunyu cia WFP pamoja na mũthemba wa thogora ũrĩa ũtonyekĩte kũrĩ ndunyu o yothe. Kila ndunyu ĩrĩ na mũtaratara halisi wa thogora ma mweri o mweri na ũhĩndũre wa mĩeri 3 na 12 rĩrĩa data ĩrĩ. Iti thogora wa mũrĩmi, ti wa ũmũthĩ, na ti wa ndunyu yaku.","unitHelpGeneric":"Tũmĩra ũgimũ ũmwe o rĩrĩa. Ũgimũ tofauti wa kĩondo ti kĩmwe.","refSourceAny":"Kĩrĩa gĩrutĩtwo: WFP kũrĩa HDX (CC BY-IGO). Nĩ gĩcunjĩ gĩa ndunyu gĩa kũrũmĩra, ti bei ya gĩthaka kana ya gĩcigo gĩaku."},"surplus":{"title":"Ubao wa irio kĩrĩũ","lead":"Andĩka irio iria ciigĩrĩire nĩguĩ shule, kĩũngũ kana jirani akũhũrĩre.","note":"Gũtirĩ akaunti. Mavuno ndĩĩcaria anunuzi wala ndĩkũrĩra maandĩko. Maandĩko makaga thimũ-inĩ ĩĩ nginya ũrĩa ũgatũma. Gũtirĩ kĩndũ gĩtũmwo.","formTitle":"Andĩka irio iria ciigĩrĩire","foodLabel":"Irio ĩrĩkĩ?","foodPh":"Kwa ngerekano: nyanya","qtyLabel":"Kĩigana gĩkĩ?","qtyPh":"Kwa ngerekano: kreti 3","placeLabel":"Kũ?","placePh":"Kwa ngerekano: Kawangware","phoneLabel":"Namba ya thimũ","phonePh":"Kwa ngerekano: 0712 345 678","phoneHelp":"Andũ nĩ makona namba ĩĩ na makũhũrĩra kana matangĩre SMS.","contactLabel":"Rĩĩtwa rĩa mũndũ (si lazima)","contactPh":"Kwa ngerekano: Mary","pickupLabel":"Ĩthaa rĩa gũtora (si lazima)","pickupPh":"Kwa ngerekano: ũmũthĩ mbere ya saa 12 hwaĩ-inĩ","post":"Andĩka irio","postedStatus":"Irio ciandĩkĩtĩre thimũ-inĩ ĩĩ.","listTitle":"Irio cia kũgawana","emptyTitle":"Gũtirĩ irio ciandĩkĩtĩre.","emptyBody":"Ũandĩka irio, nĩcionekanaga haha nginya ũciikĩre atĩ ciatoretwo kana ũcithĩnie.","emptyAvailableTitle":"Gũtirĩ irio ciĩho rĩu.","emptyAvailableBody":"Irio iria ciatoretwo nĩ cihithĩtĩre. Gusa “Onyesha iria ciatoretwo” kũciona.","call":"Hũrĩra","sms":"SMS","callAria":"Hũrĩra {phone}","smsAria":"Tũma SMS kũrĩ {phone}","remove":"Ondoa","confirmRemove":"Ondoa maandĩko maya?","removed":"Maandĩko nĩ maondorĩtĩre.","postedOn":"Ciandĩkĩtĩre {date}","contactLine":"Rĩĩtwa: {name}","pickupLine":"Gũtora: {time}","stillAvailable":"Nĩ ĩho","collectedBadge":"Nĩ ĩtoretwo","markCollected":"Ĩka ta ĩtoretwo","markAvailable":"Ĩka ta ĩrĩho","markedCollected":"Nĩ ĩkĩrĩtĩre ta ĩtoretwo. Nĩ ĩhithĩtĩre rĩu.","markedAvailable":"Nĩ ĩkĩrĩtĩre ta ĩrĩho.","showCollected":"Onyesha iria ciatoretwo ({n})","hideCollected":"Hitha iria ciatoretwo ({n})","sharedTag":"Ĩtũmĩĩre kũrĩ we","sharedBanner":"Ĩtũmĩĩre kũrĩ we. Iria ciĩ na rangi ya bluu nĩ cia mũndũ ũngĩ.","showForm":"Andĩka irio ciaku iria ciigĩrĩire","shareList":"Gawana mũtaratara wothe","smsList":"Tũma mũtaratara wothe na SMS","shareHelp":"Gawana irio ciĩho tu, ti iria ciagĩtĩre. Maandĩko makaga thimũ-inĩ ĩĩ nginya ũrĩa ũgatũma. Gũtirĩ kĩndũ gĩtũmwo. O mũndũ ũrĩ na kiungo kana kodi ya QR nĩũngĩona namba cia simu.","shareCopied":"Kiungo kĩa mũtaratara nĩ kĩnakĩrĩtĩre. Kĩtũme kũrĩ mũndũ ũrĩ na ũrũmĩrĩri.","listTextCopied":"Mũtaratara wa irio nĩ ũnakĩrĩtĩre. Ũtũme kũrĩ mũndũ ũrĩ na ũrũmĩrĩri.","shareFailed":"Gũtirĩ kũgawana. Gerera rĩngĩ.","nothingToShare":"Andĩka irio mbere.","nothingAvailable":"Gũtirĩ irio ciĩho cia kũgawana.","imported":"Irio ciongerĩtĩre kuuma kũrĩ mũtaratara ũgawainĩtĩre: {n}","importInvalid":"Kiungo kĩĩ kĩa mũtaratara ti kĩrĩĩ wega.","shareTitle":"Mavuno — irio cia kũgawana","shareText":"Irio cia kũgawana kũrĩ Mavuno:","smsIntro":"Irio cia kũgawana kũrĩ Mavuno ({country}):","smsPostPrefix":"Ũhoro, ndona maandĩko maku kũrĩ Mavuno:","errFood":"Andĩka irio.","errQty":"Andĩka kĩigana.","errPlace":"Andĩka kũ.","errPhone":"Andĩka namba ya thimũ ĩrĩ na namba 7 nginya 15.","savedFail":"Gũtirĩ kũiga thimũ-inĩ ĩĩ. Mũhĩndĩ wa thimũ nĩ ũngĩkorwo ũiyũrĩte. Thĩnia faili imwe, kisha ũgerere rĩngĩ.","copyList":"Kopĩa ũrũmĩ wa mũtaratara","whatsappList":"Tũma mũtaratara wothe kũrĩ WhatsApp","copyPost":"Kopĩa ũrũmĩ","whatsappPost":"Tũma kũrĩ WhatsApp"},"save":{"title":"Iga programu ĩĩ","lead":"Njĩra igĩrĩ cia kũiga Mavuno thimũ-inĩ yaku. Ici ikoragwo bila intaneti thutha wa kũfungurwo mbere.","installTitle":"1. Weka Mavuno kũrĩ skrini ya mbere","step1":"Fungura Mavuno kũrĩ Chrome thimũ-inĩ yaku.","step2":"Gusa nukta ithatũ igũrũ kũrĩ gũthĩ.","step3":"Gusa “Ongeza kũrĩ skrini ya mbere” kana “Weka programu”.","step4":"Gusa “Weka” kana “Ongeza”. Alama ya Mavuno nĩĩonekanaga kũrĩ skrini ya mbere.","step5":"Ĩfungũre kuuma kũrĩ skrini ya mbere. Nĩĩrutĩra bila intaneti.","iphone":"Kũrĩ iPhone: gusa Shiriki, kisha “Ongeza kũrĩ skrini ya mbere”.","fileTitle":"2. Iga Mavuno ta faili thimũ-inĩ yaku","fileStep1":"Gusa ibutũ rĩa mbere rĩa kũpakua haha thĩ kũrĩ faili ĩmwe. Nĩ faili ĩmwe ĩrĩ na programu yothe.","fileStep2":"Ĩige kũrĩ Faili kana Vipakuliwa. Ndũĩthĩnie.","fileStep3":"Fungura faili. Thimũ ĩkĩũria, thuura Chrome kana kivinjari kĩngĩ.","fileStep4":"Mavuno nĩĩfungũkaga bila intaneti. Kũgawana, tũma faili kũrĩ mũndũ ũngĩ na Bluetooth kana WhatsApp.","downloadHtml":"Pakua Mavuno bila intaneti (faili ĩmwe)","downloadApk":"Pakua programu ya Android (APK)","apkHelp":"APK nĩ ya thimũ cia Android. Thimũ ĩkĩũria, ruhusia “Weka programu isiyojulikana” kũrĩ kivinjari chaku. Faili ĩmwe ĩrĩ igũrũ nĩĩrutĩra kũrĩ thimũ nyingĩ.","fileNote":"Ũrutĩra nakala ya faili ĩmwe ya Mavuno. Ĩige kũrĩ Faili. Tũma faili ĩĩ kũgawana na mũndũ ũngĩ.","back":"Rudi mũcii-inĩ","open":"Ũrĩa wa kũiga programu ĩĩ"},"common":{"storageError":"Gũtirĩ kũiga thimũ-inĩ ĩĩ. Mũhĩndĩ wa thimũ nĩ ũngĩkorwo ũiyũrĩte. Thĩnia faili imwe, kisha ũgerere rĩngĩ.","close":"Funga"},"welcome":{"title":"Karibu Mavuno","point1":"Uma na ige mbembe na nyanya wega.","point2":"Andĩka thogora cia ndunyu na ũrone hĩndũka.","point3":"Gawana irio iria ciigĩrĩire na andũ arĩa barĩ haũ.","choose":"Thuura rũthiomi rwaku","start":"Ambĩrĩria kũrũtĩra Mavuno","note":"Gũtirĩ mbeeca. Ĩrutĩra bila intaneti. Gũtirĩ kũingĩra."},"langPicker":{"current":"Rũthiomi: {lang}. Gusa kũhĩndũra.","draft":"Rasimu","draftNote":"Rũthiomi rũũ nĩ rasimu. Mũndũ ũrĩmenya rũthiomi rũrĩ ndarora."},"home":{"title":"Ũmũthĩ","lead":"Maũndũ matatũ ma kũrora ũmũthĩ.","harvestTitle":"Irio ciakwa: nyige kana ndie?","harvestMaize":"Mbembe: uma nginya maaĩ 13% kana thĩ. Ige ĩmĩte na ĩfunĩtĩre kũrĩ magunia matatũrĩtie hewa (hermetic). Ũngĩkorwo ndũngĩuma kana ndũngĩiga wega, ũndie rĩu.","harvestTomato":"Nyanya: iria ciĩrĩtĩre nĩĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Ũngĩkorwo ndũngĩiga handũ ha baridi, ũndie kana ũgawane iria ciĩrĩtĩre haraka.","openMaize":"Ũtaaro wa mbembe","openTomato":"Ũtaaro wa nyanya","harvestSource":"Ũtaaro ũtoka KALRO, IITA/Aflasafe, CIMMYT na FAO. Rora Ũhoro.","priceTitle":"Thogora nĩ gũrĩ ũmũthĩ?","priceUnknown":"Mavuno ndĩĩmenya thogora wa ũmũthĩ ndunyu-inĩ yaku. Ũũrie andũ arĩa kũhũrũra, kisha andĩka ũrĩa wakũheire kana ũrĩa walipire.","recordPrice":"Andĩka thogora","priceHistory":"Mũtaratara wa thogora ciakwa","priceEmpty":"Gũtirĩ thogora ũandĩkĩtĩre thimũ-inĩ ĩĩ.","priceLine":"{crop}: {price} {unit} ndunyu-inĩ ya {market} ({date})","shareTitle":"Nũ ũngĩtũmĩra irio ciigĩrĩire?","shareBody":"Andĩka irio ciigĩrĩire nĩguĩ shule, kĩũngũ kana jirani akũhũrĩre.","postFood":"Andĩka irio ciigĩrĩire","shareEmpty":"Gũtirĩ irio ciigĩrĩire ciandĩkĩtĩre thimũ-inĩ ĩĩ.","shareCount":"Irio cia kũgawana rĩu: {n}","openHarvest":"Mũtaratara wa mavuno makwa","monthTitle":"Mweri ũyũ kũrĩ {country}","monthSource":"Ihinda cia mbura: {met}. Thogora: WFP kũrĩ HDX.","monthLink":"Rora thogora","monthData":"Data ya hĩndĩ ya WFP: {date}.","harvestSourceGlobal":"Ũtaaro ũtoka FAO. Rora Ũhoro."},"about":{"title":"Ũhoro wa Mavuno","lead":"Mavuno nĩ ũtaaro wa bũrũri wa wakulima a mbembe na nyanya. Nĩ ũtaaro tu, ti gũcookera ũtaaro wa afisa wa ũrĩmi.","draftTitle":"Hali ya rũthiomi","draftNotice":"Rũthiomi rũũ nĩ rasimu. Mũndũ wa rũthiomi rũrĩ ndarora. Ciugo imwe no ithiĩ hĩa. Kĩndũ kĩngĩkorwo gĩtarĩ kĩrĩĩ wega, tũmĩra Gĩthungũ kana Kiswahili.","draftNoticeStd":"Gĩthungũ na Kiswahili nĩ biũ. Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ rasimu iracarĩria mũndũ wa rũthiomi.","limitsTitle":"Maũndũ arĩa Mavuno ndĩngĩmenya","limitPrice":"Thogora wa ũmũthĩ ndunyu-inĩ yaku. Ũũrie andũ arĩa kũhũrũra, kisha andĩka ũrĩa wakũheire kana walipire.","limitWeather":"Hali ya hewa ya kiumia gĩkĩ. Rora igũrũ, thikĩrĩra ũtabiri wa redio kana ũũrie afisa wa ũrĩmi mbere ya kũuma kana kũvuna.","limitAflatoxin":"Aflatoxin ĩrĩ mbembe-inĩ. Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. Ndũikarie kana ndũigie mbembe ĩrĩ na ukungu. Ũũrie afisa wa ũrĩmi.","limitPests":"Thũ na mĩrimũ ya mĩmera. Ũũrie afisa wa ũrĩmi ũrĩa ũrĩ dawa ĩrĩĩ na ũrĩa wa kũtũmĩra dawa wega.","trustTitle":"Thimũ yaku na mũtaratara waku","trustBody":"Mavuno nĩ wa bũrũri. Gũtirĩ kũingĩra. Gũtirĩ matangazo. Gũtirĩ kũũmĩrĩra. Gũtirĩ ruhusa ya intaneti kũrĩ programu ya Android. Thogora, maandĩko, mavuno na mĩtaratũ nĩ ikaga thimũ-inĩ ĩĩ.","pricesTitle":"Ũhoro wa thogora","pricesBody":"Kadi ya WFP ĩtonya thogora halisi cia mweri o mweri kũrĩ ndunyu pamoja na chanzo, mũthenya na mũthemba wa thogora ũrĩa ũtonyekĩte. Ti thogora wa mũrĩmi kana wa ũmũthĩ ndunyu-inĩ yaku. Thogora ciaku mwene nĩ maandĩko maku thimũ-inĩ ĩĩ.","noFeed":"Mavuno ndĩrĩ thogora wa mbere wa rĩu rĩrĩa. Andĩka thogora ũrĩa wakũheire kana walipire.","sourcesTitle":"Ũtaaro ũyũ ũtoka kũrĩ","helpTitle":"Kũrĩa ũteithio kuuma kũrĩ serikali","helpLead":"Aya nĩ mawasiliano ma mbere kuuma kũrĩ kurasa cia serikali. Mavuno ndĩtũmagĩra laini ici. Namba ĩngĩkorwo ndĩĩramĩta, fungura ukurasa wa chanzo.","helpMinistry":"Kituo cha simu kĩa arĩmi, gũtirĩ mbeeca: 0800 724 891. Jumatatu nginya Ijumaa, 8 rũciinĩ nginya 5 mũthenya-inĩ. Barũa: info@kilimo.go.ke","helpKalro":"Kituo cha mawasiliano, gũtirĩ mbeeca: 0800 721 741. Ita: 0111010100. Barũa: info@kalro.org","helpCall":"Ita {number}","helpSource":"Fungura ukurasa wa mbere"},"month":{"dry":"Januari na Februari nĩ gatagatĩ ka ihinda igĩrĩ cia mbura. Rora irio ciigĩtĩre kana kũrĩ ukungu na thũ. Uma irio rĩũa-inĩ rĩrĩa mbura ĩtarĩ kũrĩa.","long":"Machi nginya Mei nĩ ihinda rĩa mbura nene. Mbura nĩĩtũmaga kũuma gũkorwo kũrĩ nguhĩ. Funika mĩmera na ũrora igũrũ mbere ya kũvuna kana kũuma. Iga irio ithiĩte mĩte biũ.","cool":"Juni nginya Septemba nĩ thutha mũnene na kũrĩ kũmĩra. Ndũrĩrĩ imwe nĩĩgũthĩkĩra mbura. Rora igũrũ mbere ya kũuma kana kũvuna.","short":"Oktoba nginya Desemba nĩ ihinda rĩa mbura nini. Mbura nĩĩngĩgũa o kahinda. Rora igũrũ mbere ya kũvuna kana kũuma. Iga irio ithiĩte mĩte biũ.","etBega":"Oktoba nginya Januari nĩ ihinda rĩa nguhĩ rĩa Bega. Rora irio ciigĩtĩre kana kũrĩ ukungu na thũ. Ndũrĩrĩ imwe cia thĩ ya kusini na kusini-mashariki nĩĩngĩthĩkĩra mbura.","etBelg":"Februari nginya Mei nĩ ihinda rĩa mbura nini rĩa Belg. Rora igũrũ mbere ya kũvuna kana kũuma. Iga irio ithiĩte mĩte tu.","etKiremt":"Juni nginya Septemba nĩ ihinda rĩa mbura nene rĩa Kiremt. Mbura nĩĩtũmaga kũuma gũkorwo kũrĩ nguhĩ. Funika mĩmera na ũrora igũrũ mbere ya kũvuna kana kũuma.","mwWet":"Oktoba nginya Aprili nĩ ihinda rĩa mbura nene. Mbura nĩĩngĩgũa o kahinda, na kĩongo nĩ Januari na Februari. Rora igũrũ mbere ya kũvuna kana kũuma.","mwDry":"Mei nginya Septemba nĩ nguhĩ mũnene. Rora irio ciigĩtĩre kana kũrĩ ukungu na thũ. Uma irio rĩũa-inĩ rĩrĩa mbura ĩtarĩ kũrĩa."},"share":{"postTitle":"Tũma irio ĩci kũrĩ andũ","staysOnPhone":"Maandĩko makũ makaga thimũ-inĩ ĩĩ nginya ũrĩa ũgatũma. Mavuno ndĩtũmagi kĩndũ kĩrĩa.","numbersPublic":"O mũndũ ũrĩ na kiungo kana kodi ya QR nĩũngĩona namba cia simu.","whatsapp":"Tũma kũrĩ WhatsApp","sms":"Tũma na SMS","copy":"Kopĩa ũrũmĩ","copied":"Ũrũmĩ nĩ ũkopĩtĩwe.","copyFailed":"Gũtirĩ kũkopĩa. Thura maandĩko na ũkopĩe.","qrTitle":"Skani nĩguĩ ũfungure mũtaratara ũyũ kũrĩ Mavuno","qrNote":"Kũrĩ thimũ ĩngĩ, fungura kamera kana kĩskana kĩa QR. Kĩngĩfungura Mavuno na mũtaratara ũyũ wa irio.","qrAria":"Kodi ya QR ya kufungura mũtaratara ũyũ wa irio wa Mavuno","qrTooLong":"Mũtaratara ũyũ nĩ mũrũhi mũno kũrĩ kodi ĩmwe ya QR. Tũmĩra kiungo kana ũgawane mũtaratara.","postMessage":"Irio ciigĩrĩire kũrĩ Mavuno ({country}): {food}, {qty}. Handũ: {place}. Simu: {phone}. Fungura mũtaratara: {url}","openList":"Fungura mũtaratara:"},"harvest":{"title":"Mavuno makwa","lead":"Andĩka ũrĩa wavunire na ũrĩa ũigire. Ikaga thimũ-inĩ ĩĩ.","formTitle":"Ongererera mavuno","qtyLabel":"Ũingĩ","qtyPh":"Ta ũhoro: 3","unitLabel":"Ũingĩ nĩ ũtarĩtĩwe atĩa?","conditionLabel":"Ĩmĩte kana mbichi?","dry":"Ĩmĩte","fresh":"Mbichi","dryHint":"Kũrĩ mbembe, ĩmĩte nĩ maaĩ 13% kana thĩ. Kũrĩ nyanya, mbichi nĩ kũrĩa kũrĩ wega.","save":"Iga mavuno","saved":"Mavuno nĩ maigĩtĩwe thimũ-inĩ ĩĩ.","listTitle":"Maandĩko ma mavuno makwa","emptyTitle":"Gũtirĩ mavuno maandĩkĩtĩre.","emptyBody":"Ongererera mavuno yaku igũrũ. Mavuno nĩĩgakorwo na mũtaratara wa kũiga na tarĩki.","recorded":"Kĩandĩkĩtĩwe: {date} · {condition}","kgTotal":"takriban kilo {kg}","checklistTitle":"Mũtaratara wa kũiga","due":"Tarĩki: {date}","doneCount":"{done} kũrĩ {total} nĩ ĩgĩĩkĩtĩwe","sellTitle":"Ndĩe rĩu kana ndege?","ownPrice":"Thogora waku wa rĩu wa {crop}: {price} {unit} ndunyu-inĩ ya {market} ({date}).","noOwn":"Ndũandĩkĩte thogora wa {crop} thimũ-inĩ ĩĩ.","wfpLine":"WFP ndunyu nene kũrĩ {market}: {price} kwa {unit} ({date}).","noWfp":"Gũtirĩ thogora wa WFP wa kũonanĩria kũrĩ mũmera ũyũ.","sellMaize":"Mavuno ndĩngĩtabiria thogora cia mbere kana faida yaku. Mbembe ĩngĩkorwo ĩmĩte (13% kana thĩ) na ũngĩiga ĩfunĩtĩre na igũrũ ya thĩ, no ũtigare na ũrora thogora. Ĩngĩkorwo ĩrĩ na maaĩ, ĩrĩ na ukungu kana ndũngĩiga wega, ũndie rĩu.","sellMaizeWet":"Wandĩkire mbembe ĩĩ ta ĩrĩ na maaĩ (mbichi). Ĩume nginya 13% kana thĩ mbere ya kũiga, kana ũndie rĩu.","sellTomato":"Mavuno ndĩngĩtabiria thogora cia mbere kana faida yaku. Ũngĩkorwo no ũige nyanya handũ ha baridi, nĩĩkaa mĩthenya 4 nginya 7. Ũngĩkorwo ndũngĩiga handũ ha baridi kana ciĩrĩtĩre, ciendie kana ũgawane rĩu.","delete":"Thĩnia","confirmDelete":"Thĩnia ũhoro ũyũ wa mavuno?","deleted":"Ũhoro wa mavuno nĩ ũthĩnĩtĩwe.","errQty":"Andĩka ũingĩ.","errQtyNumber":"Andĩka ũingĩ na namba tu, ta 3.","errQtyHigh":"Andĩka ũingĩ thĩ ya 100,000."},"check":{"maizeTarp":"Weka mbembe kũrĩ turubai kana mkeka theru, ti thĩ ya gĩthaka. Gĩtĩria mbura, umande na nyamũ.","maizeTurn":"Tandaza mbembe tabaka-inĩ ĩmwe. Hĩndũra takriban o ithaa rĩũa-inĩ. Hĩndũra mbembe ĩhĩndũrĩtĩre mara nyingi mũthenya-inĩ.","maizeTest":"Pima kana ĩmĩte: ngatia punje theru. Mbembe ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩrĩũku. Ĩrĩ na maaĩ nĩ nyoroku na nĩĩshikaga meno. Gerera o mũthenya nginya ĩmĩte.","maizeLimit":"Mbembe ĩngĩkorwo ĩrĩ na maaĩ thutha wa mĩthenya 10 nginya 15, ukungu nĩũngĩota. Ĩume mũno kana ũũrie ũteithio.","maizeStore":"Mbembe ĩrĩtĩwe (13% kana thĩ), ige ĩfunĩtĩre kũrĩ magunia matheru matatũrĩtie hewa (hermetic) ta PICS, igũrũ ya pallets. Gĩtĩria mbĩa.","tomatoHarvest":"Vuna rũciinĩ rũrĩ na baridi. Iga matunda kĩvuli na kũraya na rĩũa.","tomatoSort":"Ondoa matunda mahĩtĩtĩre. Pakia kũrĩ kreti ngumu theru cia plastiki. Ndũtũmicie magunia kana neti nyekundu.","tomatoStore":"Iga matunda handũ ha baridi (13–15°C ũngĩkorwo no), na ũrora o mũthenya.","tomatoSell":"Nyanya ciĩrĩtĩre nĩĩkaa takriban mĩthenya 4 nginya 7 kũrĩ 13–15°C. Endia kana ũgawane nyanya ciĩrĩtĩre haraka ũngĩkorwo ndũngĩiga handũ ha baridi."},"backup":{"title":"Iga kopi ya data yakwa yothe","lead":"Kopĩa maandĩko aya nĩguĩ ũtigire thogora, maandĩko, mavuno na mĩtaratũ yaku. Mĩtũmĩre kũthimba kũrĩ thimũ njerũ.","privacy":"Maandĩko ma kopi nĩ ma namba cia simu na maandĩko maku. Maige hitho-inĩ.","export":"Ĩtungĩra maandĩko ma kopi","copy":"Kopĩa maandĩko ma kopi","copied":"Maandĩko ma kopi nĩ makopĩtĩwe.","import":"Kũrĩa maandĩko ma kopi","importPh":"Omeka maandĩko maku ma kopi haha","exportPh":"Gusa Ĩtungĩra maandĩko ma kopi nĩguĩ ũone kopi yaku haha.","exportLabel":"Maandĩko maku ma kopi","importLabel":"Omeka maandĩko ma kopi","importOk":"Kopi nĩ ĩrĩtĩwe. Thogora, maandĩko, mavuno na mĩtaratũ nĩ icookerwe.","importErr":"Aya ti maandĩko ma kopi ma Mavuno. Gũtirĩ kĩndũ gĩhĩndũrĩtwe.","storageErr":"Gũtirĩ kũiga kopi thimũ-inĩ ĩĩ. Mũhĩndĩ wa thimũ nĩ ũngĩkorwo ũiyũrĩte; thĩnia faili imwe, kisha ũgerere rĩngĩ.","confirm":"Kũrĩa kopi ĩĩ? Nĩĩgahĩndũra thogora, maandĩko, mavuno na mĩtaratũ thimũ-inĩ ĩĩ."},"calendar":{"title":"Ihinda cia mbura kũrĩ {country} (kũrĩ kũuma na kũvuna)","long":"Mbura nene: Machi nginya Mei. Mbura nĩĩtũmaga kũuma gũkorwo kũrĩ nguhĩ. Rora igũrũ mbere ya kũvuna kana kũuma.","short":"Mbura nini: Oktoba nginya Desemba. Rora igũrũ mbere ya kũvuna kana kũuma. Iga irio ithiĩte mĩte tu.","other":"Ndũrĩrĩ imwe cia mwena wa iria, Ziwa Victoria na nyanda cia igũrũ cia ithũĩro nĩĩgũthĩkĩra mbura kuuma Juni nginya Agosti.","source":"Chanzo: Idara ya Hali ya Hewa ya Kenya, Hali ya Tabianchi Kenya 2023. Nĩ ihinda cia kawaida, ti ũtabiri wa kiumia gĩkĩ.","sourceLink":"Fungura ripoti ya KMD","et1":"Belg (mbura nini): Februari nginya Mei. Rora igũrũ mbere ya kũvuna kana kũuma.","et2":"Kiremt (mbura nene): Juni nginya Septemba. Mbura nĩĩtũmaga kũuma gũkorwo kũrĩ nguhĩ. Funika mĩmera na ũiga irio ithiĩte mĩte tu.","et3":"Bega (ihinda rĩa nguhĩ): Oktoba nginya Januari. Ndũrĩrĩ imwe cia thĩ ya kusini na kusini-mashariki nĩĩgũthĩkĩra mbura.","etSource":"Chanzo: Taasisi ya Hali ya Hewa ya Ethiopia, Hali ya Tabianchi 2023. Nĩ ihinda cia kawaida, ti ũtabiri wa kiumia gĩkĩ.","etLink":"Fungura ripoti ya EMI","mw1":"Mbura nene: Oktoba nginya Aprili. Mbura nyingĩ nĩĩgũa Novemba nginya Aprili, na kĩongo nĩ Januari na Februari.","mw2":"Ihinda rĩa nguhĩ: Mei nginya Septemba. Rora irio ciigĩtĩre kana kũrĩ ukungu na thũ.","mw3":"Mbura nĩĩngĩambĩrĩria rĩĩhĩtĩte. Rora igũrũ mbere ya kũvuna kana kũuma. Iga irio ithiĩte mĩte tu.","mwSource":"Chanzo: Idara ya Mũhĩndũrũko wa Tabianchi na Ũtumwa wa Hali ya Hewa ya Malawi, Hali ya Tabianchi Malawi 2025. Nĩ ihinda cia kawaida, ti ũtabiri wa kiumia gĩkĩ.","mwLink":"Fungura ripoti ya DCCMS"},"region":{"country":"Bũrũri","selectLabel":"Chagua bũrũri waku","title":"Bũrũri waku na ndunyu yaku","lead":"Chagua bũrũri waku. Thogora, ihinda cia mbura na mawasiliano ma serikali nĩkũũmĩrĩra ũchaguzi ũyũ.","market":"Ndunyu yaku (ũngĩhota)","marketPh":"Kwa ngerekano: ndunyu yaku ya haũ","marketHelp":"Mavuno ĩtũmĩra ĩĩ kũũmĩrĩra ndunyu. Nĩũngĩhĩndũra thutha-inĩ bũrũri-inĩ wa Ũhoro.","verified":"Data ya haũ ĩrĩ kũhonoka","noData":"Gũtirĩ data ya haũ ĩrĩ kũhonoka bado","noDataBody":"Gũtirĩ data ya haũ ĩrĩ kũhonoka bado. Andĩka thogora ciaku mwene.","noDataSeason":"Gũtirĩ data ya haũ ĩrĩ kũhonoka bado nĩ ũhoro wa ihinda cia mbura kũrĩ {country}.","noDataContacts":"Gũtirĩ data ya haũ ĩrĩ kũhonoka bado nĩ ũhoro wa mawasiliano ma serikali kũrĩ {country}.","aboutTitle":"Bũrũri na ndunyu","aboutLead":"Thogora, ihinda cia mbura, mawasiliano, mbũcũ na ũgimũ nĩikũũmĩrĩra bũrũri waku. Data ya haũ ĩrĩ kũhonoka ĩtonyekaga tu harĩa twahonoka chanzo kĩa mbere.","saved":"Bũrũri ũhĩndũrĩtwe ũtuĩke {country}.","guideNote":"Ũtaaro ũyũ wa kũigĩra nĩũtũmĩra chanzo cia FAO. Ndũrĩ wa {country} yenekaine.","guideWhere":"Ũtaaro ũyũ ũtoka: FAO. Rora Ũhoro.","checked":"Chanzo kĩhonokĩtwe: {date}."}}};

EXTRA_PACKS.luo = {"months":["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"sources":["Kiwango mar pi ne kano en 13%; yar oduma e tabaka achiel e turubai kendo lok saa achiel achiel; ket e pallets; mifuko mar hermetic oyalo PICS; ting’ ute mar kano mita 1 kendo ket geng’ mar chuma mar nyot.","Aflatoxin en yath ma ukungu (Aspergillus flavus) nyolo. Ok nyal neno kata nungo. Chod oduma nyaka chini ya 13%; kik ichod e lowo nono; yier oduma mahinyore gi ma nigi ukungu; ket e pallets.","E temo mar Kenya e Kiboko (2017–2018), mifuko mar hermetic mofung maber nogeng’o ayu mar cham nyaka higa achiel. Mifuko mar hermetic ok miy oduma ma nigi pi bedo malong’o: chod mokwongo.","Ka otimo ndalo mokalo 10 nyaka 15 mondo oduma oket chini ya 18% pi, ukungu nyalo pudo.","Nyanya mosek mategno kaa ndalo 4 nyaka 7 e 13–15°C. Nyanya girini motho kaa nyaka juma 2 e 18–20°C, to kuom kinde matin e oro mar piny. Kreti mar puodho ok kaw moloyo kilo 20 nyaka 25; kuom chiro mar taon tiy gi sanduku kata tray mar kilo 10 kata tin.","Tiy gi kreti mar plastiki mategno. Gunia mar plastiki gi net nyek ok giritu nyanya maber. Kay e kinde maber, ket kivuli apiyo, yier e mesa maler, kan e kar baridi.","Kay mapok okinyi; kan olemb e kar baridi, kivuli kendo man gi yamo; kar kano mar makaa gi maonge stima nyalo konyo; pak e kreti mar plastiki.","Kinde mar kay kuom chiro gi bor; kay mapok okinyi; kan e kar baridi, kivuli kendo man gi yamo; pak e kreti maler man gi yamo.","Nonro mokwongo mar jopur 319 e Kenya masawa: 80.8% nochodo oduma kuom ndalo mokalo 6; 39.5% nongato oduma e puodho kapok okayo. Ok onon maber.","Kan ot maler kendo oyudore. Ting’ ute mar kano kata pallets ewi lowo kendo tiy gi geng’ mar chuma mar nyot. Ket paka ka inyalo. Lor ng’ok gi bur ma nyot donyoe."],"guide":{"maize":{"eyebrow":"Oduma","title":"Oduma: chod maber, kae to kan","lead":"Ukungu nyalo dongo e oduma ma nigi pi kata mohinyore, mi okel yath miluongo aflatoxin. Aflatoxin ok nyal neno kata nungo. Chod oduma nyaka pi 13% kata tin kapok ikan.","quickLabel":"Oduma chodi e ndalo adi?","quickAnswer":"E nonro mar 2026 mar jopur e Kenya, 80.8% nochodo oduma kuom ndalo mokalo 6. [9]","quick":"Kinde mar chodo lokore gi kor tieng’ gi pi manie oduma. Onge namba achiel mar ndalo. Oduma oikore kano ka nigi pi 13% kata tin. [1] Onge pim? Ng’ud cham: oduma moseke en ngumu kendo ng’ado gi tieng’ matek; ma nigi pi en ng’ol kendo mak e dak. [2]","steps":[{"title":"Kay oduma ka osetie","text":"Kay oduma ka osetie. Kik iwe e puodho. [2]"},{"title":"Chod e turubai maler","text":"Chod oduma e turubai maler, mkeka kata ot saruji. Kik ichode e lowo kata lami. Lowo gi ukungu nitie, mi nyalo donjo e oduma. [1][2]"},{"title":"Yar e tabaka achiel kendo ilok","text":"Yar oduma e tabaka achiel. Lok oduma saa achiel achiel e chieng’. Kuom oduma mosek, lok nyadi mang’eny e odiechieng. [1]"},{"title":"Geng’ koth, le gi umande","text":"Um oduma ka koth chwe. Um kata kel e ot gotieno mondo umande kik onyool. Geng’ gwen, diel gi winy. [1][2]"},{"title":"Pim ka oseke","text":"Tiy gi pim mar pi ka initie. Gi lwet maler, ng’ud cham. Oduma moseke en ngumu kendo ng’ado gi tieng’ matek. Ma nigi pi en ng’ol kendo mak e dak. [2]"},{"title":"Kik iwe sare gi pi","text":"Ka otimo ndalo mokalo 10 nyaka 15 mondo pi mar oduma oket chini ya 18%, ukungu nyalo pudo. [4] Chode moloyo kata penj konyruok."},{"title":"Kan ka oseke, oofung kendo oing’ ewi lowo","text":"Kan oduma moseke chuth (13% kata tin) e mifuko maler ma ok ogweyo yamo (hermetic), mana PICS, kata silo mar chuma. Fung mifuko maber. E temo mar Kenya, mifuko mar hermetic nogeng’o ayu mar cham nyaka higa achiel. [1][3] Mifuko mar hermetic ok miy oduma ma nigi pi bedo malong’o. [3] Ket mifuko ewi pallets mar bao, ok e lowo. Kan ot maler, motwo, man gi yamo kendo oyudore. Ting’ ute mar kano nyaka mita 1 kendo ket geng’ mar chuma mar nyot. [1][10] Yier oduma mosek, mahinyore gi chuok kata ma nigi ukungu kapok ikan. [2]"}],"tip":"Aflatoxin ok nyal neno kata nungo. [2] Kik ichiem kata ingat cham ma nigi ukungu kata ma nungo marach. Chod oduma nyaka 13% kata tin, kae to ilor e mfuko ma ok ogweyo yamo. [1][2]"},"tomato":{"eyebrow":"Nyanya","title":"Nyanya: kan e kuonde mabaro kendo man gi kivuli","lead":"Nyanya kethore apiyo. Kik iyware matek. Kan e kar baridi, man gi kivuli kendo mabor gi chieng’.","quickLabel":"Nyanya nyalo kaa ndalo adi?","quickAnswer":"Nyanya mosek mategno nyalo kaa ndalo 4 nyaka 7 e 13 nyaka 15°C. [5]","quick":"FAO wacho ni ma en e 13 nyaka 15°C. Nyanya mag rangi girini motho nyalo kaa nyaka juma 2 e 18 nyaka 20°C, to kuom kinde matin e oro mar piny. [5] Puodho mang’eny onge kar kano mabaro. Ngat kata pog nyanya mosek apiyo.","steps":[{"title":"Kay mapok okinyi","text":"Kay nyanya mapok okinyi kata e kinde mabor. Ket e kivuli apiyo. [6][7][8]"},{"title":"Kay e kinde maber","text":"Kuom chiro mabor, kay nyanya mag girini motho kata mochako nyek. Kuom chiro machiegni, kay mag rangi pink kata nyek mategno. Kik ikay olemb ma pok otho. [6][8]"},{"title":"Yier e mesa maler","text":"Yier nyanya e mesa maler, ok e lowo. Gol olemb moket, mopwodhi, mopasore kata mool. We mag osetop e mabor gi nyanya mabeyo. [6]"},{"title":"Ket e kreti mategno","text":"Tiy gi kreti mar plastiki maler kendo mategno. Kik itiy gi gunia kata net nyek; ok giritu nyanya maber. Kuom chiro machiegni kata mar taon, kik iket moloyo kilo 20 nyaka 25 e kreti. Kuom chiro mar taon, tiy gi sanduku kata tray mar kilo 10 kata tin. [5][6]"},{"title":"Kan e kuonde mabaro","text":"Ket kreti e kar baridi, man gi kivuli kendo man gi yamo. Kar kano mabaro mar makaa nyalo konyo. Kar kano mabaro maonge stima tiyo gi yamo gi pi, ok gi stima. [7]"},{"title":"Ne ndiechieng’ duto","text":"Ne kreti ndiechieng’ duto. Ngat kata pog nyanya mosek mokwongo. Gol apiyo olemb mool mondo kik oketh nyanya mokalo. [6]"}],"tip":"Tiy gi kreti amol. Kik ibed ewi kreti kendo kik iwite piny. [6]"}},"strings":{"meta":{"title":"Mavuno — chodo, kano kendo pogo chiemo","desc":"Muma maonge intaneti mar chodo kendo kano oduma gi nyanya, bao mar nengo mag chiro, kod bao mar chiemo mokalo. Kuom jopur mag oduma gi nyanya. Data mar gweng’ maber ne Kenya, Ethiopia gi Malawi."},"skip":"Dhi e weche","brandTagline":"Oduma gi nyanya · {country}","offlineReady":"Oikore maonge intaneti","offline":"Onge intaneti","offlineBanner":"Onge intaneti. Mavuno pod tiyo.","langGroup":"Yier dhok","navGroup":"Kuonde","nav":{"guide":"Pwonjo","prices":"Nengo","surplus":"Chiemo","sources":"Kuma","home":"Ot","about":"Kuom","harvest":"Mavuno"},"install":{"title":"Ket Mavuno e simu mari","hint":"E menu mar kivinjari, go “Med e screen mokwongo”.","button":"Ket program","help":"Kan program ma","installedTitle":"Mavuno oikore e simu mari","installedHint":"Fung Mavuno koa e screen mokwongo. Tiyo maonge intaneti."},"guide":{"title":"Chod kendo kan chiemo","lead":"Kuonde matin kuom oduma gi nyanya. Namba moro amora oa kuom kuma mondiki.","note":"Kuonde matin kuom oduma gi nyanya. Namba moro amora oa kuom kuma mondiki. Mavuno en pwonjo kende, ok karalo mar pwonjo mar afisa mar pur. En nono. Onge donjo. Onge luwo. Nengo gi weche odong’ e simu ma.","tipLabel":"Par","weather":"Mavuno ok ing’eyo kor tieng’ mar juma ma. Ne polo, chik weche mar redio kata penj afisa mar pur. Chod kata kay ka ok ipar ni koth biro chwe.","where":"Pwonjo ma oa kuom: KALRO, IITA/Aflasafe, CIMMYT gi FAO. Molo namba mondo ine kuma.","sourcesBtn":"Ne kuma","whereGlobal":"Pwonjo ma oa kuom: FAO. Ne Kuom."},"textSize":{"label":"Kido mar ndiko","tap":"Molo mondo ilok","changed":"Kido mar ndiko: {size}","normal":"Kawaida","large":"Duong’","xlarge":"Duong’ moloyo"},"sources":{"title":"Kuma","lead":"Namba moro amora e Mavuno oa kuom kuma ma. Links yawongo dokumente mokwongo, mathothi kuom Kiingereza.","note":"Tik mag dokumente odong’ e dhok mokwongo. Namba mokwondiki “takriban” ok ng’adi ler.","open":"Fungu kuma","cite":"Ne kuma {n}"},"crops":{"maize":"Oduma","tomato":"Nyanya"},"units":{"kg":"Kilo 1","bag90":"Gunia mar kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Gunia mar kilo 50","bag100":"Gunia mar kilo 100"},"unitPrice":{"kg":"kuom kilo 1","bag90":"kuom gunia mar kilo 90","crate":"kuom kreti","bucket":"kuom ndoo","bag50":"kuom gunia mar kilo 50","bag100":"kuom gunia mar kilo 100"},"prices":{"title":"Bao mar nengo mag chiro","lead":"Ndik nengo misek kata misembo. Ne lokruok mar nengo mari kendi.","disclaimer":"Mavuno ok ing’eyo nengo mar kawuono e chiro mari, kendo onge nengo manyiso chiro sani. Bao mar WFP nyiso nengo mag chiro maduong’ mokwong ichoko gi lokruok, ok nengo mar chiro mari. Penj jochiro, kae to ndik misek kata misembo. Nengo mari ok gin nengo mar sirkal.","formTitle":"Ndik nengo misek kata misembo","cropLabel":"Yier chiemo","unitLabel":"Nengo kuom adi?","marketLabel":"Nying chiro","marketPh":"Kuom ranyisi: Nakuru","priceLabel":"Nengo e {currency}","pricePh":"Kuom ranyisi: 4500","unitHelp":"Tiy gi kido achiel seche duto. Gunia mar kilo 90 gi mar kilo 50 ok gin achiel.","sizeLabel":"Kido mar kreti kata ndoo (ok ochun)","sizePh":"Kuom ranyisi: kreti achiel kilo 20","sizeHelp":"Tiy gi weche mari. Onge ketho pimo.","sizeShown":"Kido: {size}","dateToggle":"Lok odiechieng (kata ok)","dateLabel":"Odiechieng","save":"Kan nengo","saved":"Nengo okane e simu ma.","updatedToday":"Nengo mar chiro ma olokore.","listTitle":"Lokruok mar nengo maga e simu ma","emptyTitle":"Pod onge nengo.","emptyBody":"Med nengo mokwongo ewi. Odong’ e simu ma.","first":"Nengo achiel kende kuom chiro ma. Med nengo mar odiechieng machielo mondo ine lokruok.","up":"Okalo malo {amount} chakre {date}","down":"Olor piny {amount} chakre {date}","same":"Onge lokruok chakre {date}","earlier":"Mokwongo: {price} e {date}","updated":"Indik ma: {date}","history":"Nengo mokwongo ({n})","hideHistory":"Pando nengo mokwongo","delete":"Golo","confirmDelete":"Golo nengo ma?","deleted":"Nengo ogol e.","errMarket":"Ndik nying chiro.","errPrice":"Ndik nengo e {currency}.","errPriceNumber":"Ndik nengo gi namba kende, mana 4500.","errPriceHigh":"Ndik nengo matin ni 1,000,000 {currency}.","errDate":"Ndik odiechieng maber. Ok nyal bedo mar bangi.","savedFail":"Ok onyal kano e simu ma. Kano mar simu nyalo bedo opong’. Gol moko kuom fail, kae to item kendo.","listNote":"Nengo mondiki in kendi. Ok gin nengo mar sirkal.","mine":"Nengo mara","perKg":"Mana {price} kuom kilo","refTitle":"Nengo mar WFP manyiso (ok mag chiro mari)","refBadge":"WFP","refNote":"Nengo mag chiro maduong’ moa kuom ne mawa WFP. Bao nyiso ranyisi mar nengo mag dwe ka dwe kuom chiro moro amora gi lokruok kuom dwe 3 gi 12 kaka data ofwenyo. Ok gin nengo mar jopur, ok mar kawuono, kendo ok mar chiro mari.","refUpdated":"Odiechieng mar data mar WFP: {date}","refLine":"{market}: {kg} kuom kilo (WFP: {orig} kuom {origUnit})","refMaize":"Oduma (mabeyo, moseke), chiro maduong’","refTomato":"Nyanya, chiro maduong’","refSource":"Kuma: WFP kokalo kuom HDX (CC BY-IGO). Nengo mar chiro maduong’ kende, ok mar chiro mari kata mar jopur.","refLink":"Fung data mar WFP e HDX","refLatest":"{price} kuom {unit}","refSeriesMeta":"Nengo {n} mag dwe, {from} nyaka {to}","refShowSeries":"Nyis nengo mag dwe ({n})","refHideSeries":"Pand nengo mag dwe","trend3":"Dwe 3: {change}","trend12":"Dwe 12: {change}","trendUp":"malo","trendDown":"piny","trendSame":"onge lokruok","trendNone":"data ok rom","trendFrom":"chakre {price} e {date}","typeWholesale":"Chiro maduong’","typeRetail":"Rejareja","typeAggregate":"Kareta mar rejareja","refNoteAny":"Nengo mag chiro mar WFP gi kit nengo manyisore e chiro ka mo amora. Chiro ka mo amora nigi ranyisi madier mar nengo mag dwe ka dwe gi lokruok kuom dwe 3 gi 12 kaka data ofwenyo. Ok gin nengo mar jopur, ok mar kawuono, kendo ok mar chiro mari.","unitHelpGeneric":"Tiy gi kido achiel seche duto. Kido mopogore mag gunia ok gin achiel.","refSourceAny":"Kama kama: WFP kuom HDX (CC BY-IGO). En mana mar chiro, ok en nemat puodho kata chiro mar gweng’u."},"surplus":{"title":"Bao mar chiemo mokalo","lead":"Ndik chiemo mokalo mondo skul, charity kata jirani oluong.","note":"Onge akaunti. Mavuno ok many ng’at ma ngato, kendo ok ine post. Post odong’ e simu ma nyaka in ior. Onge gimoro ma ior nono.","formTitle":"Ndik chiemo mokalo","foodLabel":"Chiemo mane?","foodPh":"Kuom ranyisi: nyanya","qtyLabel":"Adi?","qtyPh":"Kuom ranyisi: kreti 3","placeLabel":"Kure?","placePh":"Kuom ranyisi: Kawangware","phoneLabel":"Namba mar simu","phonePh":"Kuom ranyisi: 0712 345 678","phoneHelp":"Ji nobi ne namba ma kendo oluong kata otim SMS.","contactLabel":"Nying ng’at (kata ok)","contactPh":"Kuom ranyisi: Mary","pickupLabel":"Saa mar kawo (kata ok)","pickupPh":"Kuom ranyisi: kawuono kapok saa 12 mar odhiambo","post":"Ndik chiemo","postedStatus":"Chiemo ondiki e simu ma.","listTitle":"Chiemo mar pogo","emptyTitle":"Pod onge chiemo mondiki.","emptyBody":"Ka indiko chiemo, ninywol e kae nyaka inyis ni osekaw kata igolo.","emptyAvailableTitle":"Sani onge chiemo.","emptyAvailableBody":"Chiemo mokaw opandi. Go “Nyis mokaw” mondo ine.","call":"Luong","sms":"SMS","callAria":"Luong {phone}","smsAria":"Or SMS ne {phone}","remove":"Golo","confirmRemove":"Golo weche ma?","removed":"Weche ogol e.","postedOn":"Ondiki {date}","contactLine":"Nying: {name}","pickupLine":"Kawo: {time}","stillAvailable":"Pod inyalo nwang’e","collectedBadge":"Osekaw","markCollected":"Nyis ni osekaw","markAvailable":"Nyis ni pod inyalo nwang’e","markedCollected":"Oonyis ni osekaw. Opandi sani.","markedAvailable":"Oonyis ni pod inyalo nwang’e.","showCollected":"Nyis mokaw ({n})","hideCollected":"Pand mokaw ({n})","sharedTag":"Oor ni in","sharedBanner":"Oor ni in. Mag gi rangi bluu oa kuom ng’ato machielo.","showForm":"Ndik chiemo mari mokalo","shareList":"Pog list duto","smsList":"Or list duto gi SMS","shareHelp":"Pog chiemo manie sani kende, ok chiemo mokwong ochako. Post odong’ e simu ma nyaka in ior. Onge gimoro ma ior nono. Ng’ato amora man gi link kata QR nyalo neno namba mag simu.","shareCopied":"Link mar list onak. Ore ne ng’ato ma igen.","listTextCopied":"List mar chiemo onak. Ore ne ng’ato ma igen.","shareFailed":"Ok onyal pogo. Tem kendo.","nothingToShare":"Dik chiemo mokwongo.","nothingAvailable":"Onge chiemo mar pogo.","imported":"Chiemo momed kuom list mopog: {n}","importInvalid":"Link mar list ma ok kare.","shareTitle":"Mavuno — chiemo mar pogo","shareText":"Chiemo mar pogo e Mavuno:","smsIntro":"Chiemo mar pogo e Mavuno ({country}):","smsPostPrefix":"Misawa, aneno post mari e Mavuno:","errFood":"Ndik chiemo.","errQty":"Ndik adi.","errPlace":"Ndik kure.","errPhone":"Ndik namba mar simu ma nigi namba 7 nyaka 15.","savedFail":"Ok onyal kano e simu ma. Kano mar simu nyalo bedo opong’. Gol moko kuom fail, kae to item kendo.","copyList":"Lok weche mar list","whatsappList":"Or list duto kuom WhatsApp","copyPost":"Lok weche","whatsappPost":"Or kuom WhatsApp"},"save":{"title":"Kan program ma","lead":"Yore ariyo mar kano Mavuno e simu mari. Giduto tiyo maonge intaneti bang’ fungruok mokwongo.","installTitle":"1. Ket Mavuno e screen mokwongo","step1":"Fung Mavuno e Chrome e simu mari.","step2":"Go doto adek ewi korachwich.","step3":"Go “Med e screen mokwongo” kata “Ket program”.","step4":"Go “Ket” kata “Med”. Ranyisi mar Mavuno ninywol e screen mokwongo.","step5":"Fung koa e screen mokwongo. Tiyo maonge intaneti.","iphone":"E iPhone: go Share, kae to “Med e screen mokwongo”.","fileTitle":"2. Kan Mavuno kaka fail e simu mari","fileStep1":"Go buton mokwongo mar download piny kae kuom fail achiel. En fail achiel ma nigi program duto.","fileStep2":"Kane e Files kata Downloads. Kik golo.","fileStep3":"Fung fail. Ka simu penji, yier Chrome kata browser machielo.","fileStep4":"Mavuno yawore maonge intaneti. Mondo ipog, or fail ne ng’ato machielo gi Bluetooth kata WhatsApp.","downloadHtml":"Download Mavuno maonge intaneti (fail achiel)","downloadApk":"Download program mar Android (APK)","apkHelp":"APK en mar simu Android. Ka simu penji, yie “Ket program ma ok ing’eyo” ne browser mari. Fail achiel man malo tiyo gi simu mang’eny.","fileNote":"Itiyo gi nakala mar fail achiel mar Mavuno. Kane fail ma e Files. Or fail ma achiel ma mondo ipog.","back":"Dog e Mavuno","open":"Kaka ikano program ma"},"common":{"storageError":"Ok onyal kano e simu ma. Kano mar simu nyalo bedo opong’. Gol moko kuom fail, kae to item kendo.","close":"Lor"},"welcome":{"title":"Misawa, in e Mavuno","point1":"Chod kendo kan oduma gi nyanya maber.","point2":"Ndik nengo mag chiro kendo ine lokruok.","point3":"Pog chiemo mokalo gi ji machiegni in.","choose":"Yier dhok mari","start":"Chak tiyo gi Mavuno","note":"En nono. Tiyo maonge intaneti. Onge donjo."},"langPicker":{"current":"Dhok: {lang}. Go mondo ilok.","draft":"Ranyisi","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu gi Soomaali gin ranyisi. Ng’at ma ong’eyo dhok ok onene."},"home":{"title":"Kawuono","lead":"Weche adek ma inyalo ne kawuono.","harvestTitle":"Chiemo chana: akane kata akane ni?","harvestMaize":"Oduma: chod nyaka pi 13% kata tin. Kan ka oseke kendo olore e mifuko ma ok ogweyo yamo (hermetic). Ka ok inyal chodo kata kano maber, ngat kawuono.","harvestTomato":"Nyanya: mosek kaa ndalo 4 nyaka 7 e 13–15°C. Ka ok inyal kano e kar baridi, ngat kata pog nyanya mosek apiyo.","openMaize":"Pwonjo mar oduma","openTomato":"Pwonjo mar nyanya","harvestSource":"Pwonjo oa kuom KALRO, IITA/Aflasafe, CIMMYT gi FAO. Ne Kuom.","priceTitle":"Nengo en adi kawuono?","priceUnknown":"Mavuno ok ing’eyo nengo mar kawuono e chiro mari. Penj jochiro, kae to ndik misek kata misembo.","recordPrice":"Ndik nengo","priceHistory":"Lokruok mar nengo maga","priceEmpty":"Pod onge nengo mondiki e simu ma.","priceLine":"{crop}: {price} {unit} e {market} ({date})","shareTitle":"Ng’a manyalo tiyo gi chiemo mokalo?","shareBody":"Ndik chiemo mokalo mondo skul, charity kata jirani oluong.","postFood":"Ndik chiemo mokalo","shareEmpty":"Pod onge chiemo mokalo mondiki e simu ma.","shareCount":"Chiemo mar pogo sani: {n}","openHarvest":"Rekod mar mavuno chana","monthTitle":"Dwe ma e {country}","monthSource":"Kinde koth: {met}. Nengo: WFP kokalo kuom HDX.","monthLink":"Ne nengo","monthData":"Data manyo mar WFP: {date}.","harvestSourceGlobal":"Pwonjo oa kuom FAO. Ne Kuom."},"about":{"title":"Kuom Mavuno","lead":"Mavuno en pwonjo maonge pesa, maonge intaneti, ne jopur mag oduma gi nyanya. En pwonjo kende, ok karalo mar pwonjo mar afisa mar pur.","draftTitle":"Kit dhok","draftNotice":"Dhok ma en ranyisi. Ng’at ma ong’eyo dhok ok onene. Weche moko nyalo bedo mar rocho. Ka gimoro ok ler, tiy gi Kiingereza kata Kiswahili.","draftNoticeStd":"Kiingereza gi Kiswahili oikore. Gĩkũyũ, Dholuo, Kikamba, Lubukusu gi Soomaali gin ranyisi ma keto ng’ato ma ong’eyo dhok.","limitsTitle":"Gima Mavuno ok nyal ng’eyo","limitPrice":"Nengo mar kawuono e chiro mari. Penj jochiro, kae to ndik misek kata misembo.","limitWeather":"Kor tieng’ mar juma ma. Ne polo, chik weche mar redio kata penj afisa mar pur kapok ichodo kata ikayo.","limitAflatoxin":"Aflatoxin e cham. Aflatoxin ok nyal neno kata nungo. Kik ichiem kata ilok cham ma nigi ukungu. Penj afisa mar pur.","limitPests":"Chuok gi two mar cham. Penj afisa mar pur kuom dawa maber gi kaka itiyo gi dawa maonge chandruok.","trustTitle":"Simu mari gi in kom chielo","trustBody":"Mavuno en nono. Onge donjo. Onge matangazo. Onge luwo. Onge ruhusa mar intaneti e program mar Android. Nengo, post, mavuno gi seting odong’ e simu ma.","pricesTitle":"Kuom nengo","pricesBody":"Bao mar WFP nyiso nengo madier mag dwe ka dwe kuom chiro ka mo amora gi kuma, tarik kod kit nengo manyisore. Ok gin nengo mar jopur kata nengo mar kawuono e chiro mari. Nengo mari kendi gin ndiko mondiki e simu ma.","noFeed":"Mavuno onge nengo mar sirkal manyiso chiro sani. Ndik nengo misek kata misembo.","sourcesTitle":"Kuma ma pwonjo ma oa","helpTitle":"Yud konyruok kuom sirkal","helpLead":"Ma gin namba madier moa e kuonde sirkal. Mavuno ok olo namba ma. Ka namba ok tiy, fung kuonde kuma.","helpMinistry":"Kituo mar simu mar jopur, nono: 0800 724 891. Jumatatu nyaka Jumaa, 8 okinyi nyaka 5 odhiambo. Barua pepe: info@kilimo.go.ke","helpKalro":"Kituo mar mawasiliano, nono: 0800 721 741. Luong: 0111010100. Barua pepe: info@kalro.org","helpCall":"Luong {number}","helpSource":"Fung ukurasa madier"},"month":{"dry":"Dwe mar Januari gi Februari ni e kind kinde koth ariyo. Ne cham mokanek ka nigi ukungu kata chuok. Chod cham e chieng’ ka ok ipar ni koth biro chwe.","long":"Dwe mar Mach nyaka Mei en kinde koth maduong’. Koth miyo chodo bedo matek. Um puodho kendo ne polo kapok ikayo kata ichodo. Kan cham moseke chuth kende.","cool":"Dwe mar Juni nyaka Septemba thothi ng’ich kendo koth tin. Kuonde moko pod yudo koth. Ne polo kapok ichodo kata ikayo.","short":"Dwe mar Oktoba nyaka Desemba en kinde koth matin. Koth nyalo biro seche moro amora. Ne polo kapok ikayo kata ichodo. Kan cham moseke chuth kende.","etBega":"Oktoba nyaka Januari en kinde ng’ich mar Bega. Ne cham mokanek ka nigi ukungu kata chuok. Kuonde moko mar nyanda piny masawa gi masawa-masawa pod nyalo yudo koth.","etBelg":"Februari nyaka Mei en kinde koth matin mar Belg. Ne polo kapok ikayo kata ichodo. Kan cham moseke kende.","etKiremt":"Juni nyaka Septemba en kinde koth maduong’ mar Kiremt. Koth miyo chodo bedo matek. Um puodho kendo ne polo kapok ikayo kata ichodo.","mwWet":"Oktoba nyaka Aprili en kinde koth maduong’. Koth nyalo biro seche moro amora, kendo kite chakre Januari gi Februari. Ne polo kapok ikayo kata ichodo.","mwDry":"Mei nyaka Septemba thothi ng’ich. Ne cham mokanek ka nigi ukungu kata chuok. Chod cham e chieng’ ka ok ipar ni koth biro chwe."},"share":{"postTitle":"Or chiemo ma ne jo","staysOnPhone":"Post mari odong’ e simu ma nyaka in ior. Mavuno ok or gimoro kuom in.","numbersPublic":"Ng’ato amora man gi link kata QR nyalo neno namba mag simu.","whatsapp":"Or kuom WhatsApp","sms":"Or kuom SMS","copy":"Lok weche","copied":"Weche olok.","copyFailed":"Ok onyal loko. Yier weche to ilok.","qrTitle":"Skan mondo ifung list ma e Mavuno","qrNote":"E simu machielo, fung kamera kata QR scanner. Ofungo Mavuno gi list mar chiemo ma.","qrAria":"QR code mar fung list mar chiemo mar Mavuno","qrTooLong":"List ma bor moloyo QR code achiel. Tiy gi link kata pog list.","postMessage":"Chiemo mokalo e Mavuno ({country}): {food}, {qty}. Kama: {place}. Simu: {phone}. Fung list: {url}","openList":"Fung list:"},"harvest":{"title":"Chiemo chana","lead":"Ndik gima ikayo gi kaka ikan. Odong’ e simu ma.","formTitle":"Med mavuno","qtyLabel":"Adi","qtyPh":"Kuom ranyisi: 3","unitLabel":"Adi okwan gi kido mane?","conditionLabel":"Moseke kata manyien?","dry":"Moseke","fresh":"Manyien","dryHint":"Kuom oduma, moseke en pi 13% kata tin. Kuom nyanya, manyien en kawaida.","save":"Kan mavuno","saved":"Mavuno okane e simu ma.","listTitle":"Rekod mar mavuno chana","emptyTitle":"Pod onge rekod mar mavuno.","emptyBody":"Med mavuno mari ewi. Mavuno biro loso list mar kano gi odiechieng’.","recorded":"Ondiki: {date} · {condition}","kgTotal":"mana kilo {kg}","checklistTitle":"List mar kano","due":"Odiechieng: {date}","doneCount":"{done} kuom {total} otim","sellTitle":"Ingat sani kata ikan?","ownPrice":"Nengo mari manyo mar {crop}: {price} {unit} e {market} ({date}).","noOwn":"Pod indikono nengo mar {crop} e simu ma.","wfpLine":"WFP chiro maduong’ e {market}: {price} kuom {unit} ({date}).","noWfp":"Onge nengo mar WFP ma nitie kuom cham ma.","sellMaize":"Mavuno ok nyal wacho nengo mabiro kata faida mari. Ka oduma oseke (13% kata tin) kendo inyal kano oofung kendo oing’ ewi lowo, inyal kelo kendo inane nengo. Ka ongi pi, nigi ukungu kata ok inyal kano maber, ngat sani.","sellMaizeWet":"Indiko oduma ma ka manyien kata ma nigi pi. Chode nyaka 13% kata tin kapok ikan, kata ngat sani.","sellTomato":"Mavuno ok nyal wacho nengo mabiro kata faida mari. Ka inyal kano nyanya e kar baridi, kaa ndalo 4 nyaka 7. Ka ok inyal kano e kar baridi kata oseke, ngat kata pog sani.","delete":"Golo","confirmDelete":"Golo rekod mar mavuno ma?","deleted":"Rekod mar mavuno ogol.","errQty":"Ndik adi.","errQtyNumber":"Ndik adi gi namba kende, mana 3.","errQtyHigh":"Ndik adi matin ni 100,000."},"check":{"maizeTarp":"Ket oduma e turubai kata mkeka maler, ok e lowo. Geng’ koth, umande gi le.","maizeTurn":"Yar oduma e tabaka achiel. Lok saa achiel achiel e chieng’. Lok oduma mosek nyadi mang’eny e odiechieng.","maizeTest":"Pim ka oseke: ng’ud cham maler. Oduma moseke en ngumu kendo ng’ado gi tieng’ matek. Ma nigi pi en ng’ol kendo mak e dak. Rudia odiechieng’ duto nyaka oke.","maizeLimit":"Ka oduma pod nigi pi bang ndalo 10 nyaka 15, ukungu nyalo pudo. Chode moloyo kata penj konyruok.","maizeStore":"Ka oduma oseke (13% kata tin), kan oofung e mifuko maler ma ok ogweyo yamo (hermetic) mana PICS, ewi pallets. Geng’ nyot.","tomatoHarvest":"Kay mapok okinyi. Ket olemb e kivuli kendo mabor gi chieng’.","tomatoSort":"Gol olemb mokethore. Pak e kreti mar plastiki maler kendo mategno. Kik itiy gi gunia kata net nyek.","tomatoStore":"Ket olemb e kar baridi (13–15°C ka inyal) kendo ine ndiechieng’ duto.","tomatoSell":"Nyanya mosek kaa ndalo 4 nyaka 7 e 13–15°C. Ngat kata pog olemb mosek apiyo ka ok inyal kano e kar baridi."},"backup":{"title":"Kan data chana duto","lead":"Lok weche ma mondo ike nengo mari, post, mavuno gi seting. Tiy go mondo iham e simu manyien.","privacy":"Weche mar backup nigi namba mag simu mari gi rekod. Kan gi maling’.","export":"Loso weche mar backup","copy":"Lok weche mar backup","copied":"Weche mar backup olok.","import":"Kel weche mar backup","importPh":"Pidh weche mari mar backup kae","exportPh":"Molo Loso weche mar backup mondo ine backup mari kae.","exportLabel":"Weche mari mar backup","importLabel":"Pidh weche mar backup","importOk":"Backup okel. Nengo, post, mavuno gi seting oduog.","importErr":"Ma ok en weche maber mar backup mar Mavuno. Onge gimoro molokore.","storageErr":"Ok onyal kano backup e simu ma. Kano mar simu nyalo bedo opong’; gol moko kuom fail kae to item kendo.","confirm":"Kel backup ma? Biloko nengo, post, mavuno gi seting e simu ma."},"calendar":{"title":"Kinde koth e {country} (kuom chodo gi kayo)","long":"Koth maduong’: Mach nyaka Mei. Koth miyo chodo bedo matek. Ne polo kapok ikayo kata ichodo.","short":"Koth matin: Oktoba nyaka Desemba. Ne polo kapok ikayo kata ichodo. Kan cham moseke kende.","other":"Kuonde moko mar nam, Ziwa Victoria gi nyanda malo mag masawa bado yudo koth chakre Juni nyaka Agosti.","source":"Kuma: Idara mar Kor Tieng’ Kenya, Kit Kor Tieng’ e Kenya 2023. Kinde koth kawaida, ok ranyisi mar juma ma.","sourceLink":"Fung ripot mar KMD","et1":"Belg (koth matin): Februari nyaka Mei. Ne polo kapok ikayo kata ichodo.","et2":"Kiremt (koth maduong’): Juni nyaka Septemba. Koth miyo chodo bedo matek. Um puodho kendo kan cham moseke kende.","et3":"Bega (kinde ng’ich): Oktoba nyaka Januari. Kuonde moko mar nyanda piny masawa gi masawa-masawa pod yudo koth.","etSource":"Kuma: Taasisi mar Kor Tieng’ Ethiopia, Kit Kor Tieng’ 2023. Kinde koth kawaida, ok ranyisi mar juma ma.","etLink":"Fung ripot mar EMI","mw1":"Koth maduong’: Oktoba nyaka Aprili. Koth mathoth chwe Novemba nyaka Aprili, kendo kite chakre Januari gi Februari.","mw2":"Kinde ng’ich: Mei nyaka Septemba. Ne cham mokanek ka nigi ukungu kata chuok.","mw3":"Koth nyalo chakore kong’in. Ne polo kapok ikayo kata ichodo. Kan cham moseke kende.","mwSource":"Kuma: Idara mar Lokruok Kor Tieng’ gi Tich Kor Tieng’ Malawi, Kit Kor Tieng’ Malawi 2025. Kinde koth kawaida, ok ranyisi mar juma ma.","mwLink":"Fung ripot mar DCCMS"},"region":{"country":"Piny","selectLabel":"Yier piny mari","title":"Piny mari gi chiro mari","lead":"Yier piny mari. Nengo, kinde koth kod namba mag sirkal luwo yier ma.","market":"Chiro mari (ka idwa)","marketPh":"Kuom ranyisi: chiro mari machiegni","marketHelp":"Mavuno tiyo gi ma kuom nyiso chiro. Inyalo lokoe bang’ e Kuom.","verified":"Data mar piny mabeyo","noData":"Pod onge data mar piny mabeyo","noDataBody":"Pod onge data mar piny mabeyo. Ndik nengo mari kendi.","noDataSeason":"Pod onge data mar piny mabeyo kuom kinde koth e {country}.","noDataContacts":"Pod onge data mar piny mabeyo kuom namba mag sirkal e {country}.","aboutTitle":"Piny gi chiro","aboutLead":"Nengo, kinde koth, namba, pesa kod kido luwo piny mari. Data mar piny mabeyo nyisore kende kama wasepon kuma madier.","saved":"Piny olokore e {country}.","guideNote":"Pwonjo ma kuom kano chiemo tiyo gi kuma mar FAO. Ok en mar {country} kende.","guideWhere":"Pwonjo ma oa kuom: FAO. Ne Kuom.","checked":"Kuma osenon: {date}."}}};

EXTRA_PACKS.kam = {"months":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"sources":["Kiwango cha kiwũ 13%; uma mbemba tabaka-inĩ ĩmwe igũlũ ya tulubai na ũhĩndũle o ĩthaa; ĩka igũlũ ya pallets; magunia ma hermetic nĩmo PICS; tĩla ĩtao mita 1 na mbambĩo sya nyũngũ.","Aflatoxin nĩ sumu ĩtũmĩtwo nĩ ukungu (Aspergillus flavus). Ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbemba nginya thĩ ya 13%; ndũume thĩ ya gĩthaka; chambua mbemba ĩhaĩtwe na ĩlĩ na ukungu; ĩka igũlũ ya pallets.","Kũrĩ jalibio lĩa Kenya Kiboko (2017–2018), magunia ma hermetic mafungĩtwe nzeo nĩmalindĩtwe mbemba kũtũmĩka nginya mwaka ũmwe. Magunia ma hermetic matũmĩkĩtye mbemba ĩlĩ na kiwũ: uma mbeli.","Mbemba ĩkĩtĩkĩla mĩthenya mĩngĩ kũlĩtũkĩla 10 nginya 15 nĩguo kiwũ kĩtũke thĩ ya 18%, ukungu nĩũngĩota.","Inyaanya isaĩlĩtwe nĩsĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Inyaanya isa kĩlũ isaĩlĩtwe nĩsĩkaa nginya wiki 2 kũrĩ 18–20°C, ĩndĩ ĩvinda ĩmĩnĩ kũrĩ ũkye. Kreti ya mũnda haikĩlĩtũkĩla kilo 20 nginya 25; kũrĩ ndunyu ya mũji tũmĩa masanduku kana tlei sya kilo 10 kana thĩ.","Tũmĩa kreti ngumu sya plastiki. Magunia ma plastiki na neti nyekundu itĩsĩlĩĩla inyaanya nzeo. Chuma ĩvinda ĩlĩ nzeo, ĩka kĩvuli ĩvinda ĩmwe, chambua kũrĩ mesa thelu, ĩke handũ ha balidi.","Chuma tene; ĩka matunda handũ ha balidi, kĩvuli na hewa; kĩthagi kĩa makaa na kĩtaĩ na stima nĩkĩngĩteithia; pakia kũrĩ kreti sya plastiki.","Ĩvinda ya kũchuma syĩtũmĩtwe ndunyu na ũlaihu; chuma tene; ĩka handũ ha balidi, kĩvuli na hewa; pakia kũrĩ kreti thelu syĩ na hewa.","Ũthomi wa mbeli wa amĩmi 319 kũrĩ Kenya ya mashaliki: 80.8% nĩmauma mbemba kũlĩtũkĩla mĩthenya 6; 39.5% nĩmatũlũmbua mbemba mũnda-inĩ mbeli ya kũuma. Ndũthomiũ nzeo.","Ĩka ĩtao thelu na lĩalũkĩtwe. Tĩla ĩtao kana pallets igũlũ ya thĩ na tũmĩa mbambĩo sya chuma sya nyũngũ. Ĩka ngiti ũngĩkorwo ũlĩ nakĩo. Funga myalo na mathũngũ mala nyũngũ syĩngĩlaga."],"guide":{"maize":{"eyebrow":"Mbemba","title":"Mbemba: uma nzeo, kisha ĩke","lead":"Ukungu nĩũngĩota mbemba ĩlĩ na kiwũ kana ĩhĩtĩtwe na ũtũe sumu ĩĩtawa aflatoxin. Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. Uma mbemba nginya kiwũ 13% kana thĩ mbeli ya kũĩka.","quickLabel":"Mĩthenya ĩĩngĩ kũuma mbemba?","quickAnswer":"Kũrĩ ũthomi wa 2026 wa amĩmi a Kenya, 80.8% nĩmauma mbemba kũlĩtũkĩla mĩthenya 6. [9]","quick":"Ĩvinda ya kũuma nĩĩhĩndũkaga na hali ya hewa na kiwũ kĩa mbemba. Gũtirĩ namba ya mĩthenya ĩmwe. Mbemba nĩĩtayalĩle kũĩkwa ĩlĩ na kiwũ 13% kana thĩ. [1] Gũtirĩ kĩpimo? Ngatia punje: mbemba ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩlĩũku; ĩlĩ na kiwũ nĩ nyoloku na nĩĩshikaga meno. [2]","steps":[{"title":"Uma mbemba ĩlĩ tayali","text":"Uma mbemba rĩrĩa ĩlĩ tayali. Ndũĩtigale mũnda-inĩ. [2]"},{"title":"Uma kũrĩ tulubai thelu","text":"Weka mbemba kũrĩ tulubai thelu, mkeka kana sakafu ya saluji. Ndũĩume thĩ ya gĩthaka kana lami. Thĩ na ũlu nĩĩna ukungu ũngĩingĩla mbemba-inĩ. [1][2]"},{"title":"Tandaza na ũhĩndũle","text":"Tandaza mbemba tabaka-inĩ ĩmwe. Hĩndũla mbemba takliban o ĩthaa ĩmwe rĩũa-inĩ. Kũrĩ mbemba ĩhĩndũlĩtwe, ĩhĩndũle mĩthenya-inĩ yothe. [1]"},{"title":"Gĩtĩla mbua, nyamũ na umande","text":"Funika mbemba mbua ĩkĩgũa. Funika kana ĩingĩle thĩinĩ ũtukũ nĩguo umande ndũĩnyũlĩle. Tiga nguku, mbũi na ndege. [1][2]"},{"title":"Pima kana ĩmĩte","text":"Tũmĩa kĩpimo kĩa kiwũ ũlĩ nakĩo. Na moko mathelu, ngatia punje. Mbemba ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩlĩũku. Ĩlĩ na kiwũ nĩ nyoloku na nĩĩshikaga meno. [2]"},{"title":"Ndũĩtigale na kiwũ","text":"Kiwũ kĩkĩlĩtũkĩla 18% kũlĩtũkĩla mĩthenya 10 nginya 15, ukungu nĩũngĩota. [4] Ĩume ĩmĩte mũno kana ũũlie ũteithio."},{"title":"Ĩka ĩmĩte, ĩfunĩtwe na igũlũ ya thĩ","text":"Ĩka mbemba ĩmĩte biũ (13% kana thĩ) tu kũrĩ magunia mathelu mataĩ na hewa (hermetic), ta magunia ma PICS, kana silo sya chuma. Funga magunia nzeo. Kũrĩ jalibio lĩa Kenya, magunia ma hermetic nĩmalindĩtwe mbemba kũtũmĩka nginya mwaka ũmwe. [1][3] Magunia ma hermetic matũmĩkĩtye mbemba ĩlĩ na kiwũ. [3] Ĩka magunia igũlũ ya pallets sya mbao, ti thĩ. Ũtao wake nĩmũthelu, mũmĩte, ũlĩ na hewa na ũlĩ nzeo. Tĩla ĩtao nginya mita 1 na ũke mbambĩo sya chuma sya nyũngũ. [1][10] Chambua mbemba ithũkĩtwe, ĩhaĩtwe nĩ thu kana ĩlĩ na ukungu mbeli ya kũĩka. [2]"}],"tip":"Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. [2] Ndũkĩe kana ũndie mbemba ĩlĩ na ukungu kana ĩlĩ na nũnga ĩĩ. Uma mbemba nginya 13% kana thĩ, kisha ĩfunge kũrĩ mũtĩkĩ ũtaĩ na hewa. [1][2]"},"tomato":{"eyebrow":"Inyaanya","title":"Inyaanya: ĩke handũ ha balidi na halĩ na riũa","lead":"Inyaanya nĩsĩhalĩkaga halaka. Ĩtũmĩa na upole. Ĩke handũ ha balidi, kĩvuli na kũlaya na riũa.","quickLabel":"Inyaanya nĩsĩkaa mĩthenya ĩĩngĩ?","quickAnswer":"Inyaanya isaĩlĩtwe nĩsĩkaa mĩthenya 4 nginya 7 kũrĩ 13 nginya 15°C. [5]","quick":"FAO nĩĩtigana atĩ ĩĩ nĩ kũrĩ 13 nginya 15°C. Inyaanya isa kĩlũ isaĩlĩtwe nĩsĩkaa nginya wiki 2 kũrĩ 18 nginya 20°C, ĩndĩ ĩkaa ĩvinda ĩmĩnĩ kũrĩ ũkye wa mũnda. [5] Mũnda mwingĩ gũtirĩ handũ ha balidi. Ndĩa kana ũgawane inyaanya isaĩlĩtwe halaka.","steps":[{"title":"Chuma tene","text":"Chuma inyaanya tene kana ĩthaa ya balidi ya mũthenya. Ĩke kĩvuli ĩvinda ĩmwe. [6][7][8]"},{"title":"Chuma ĩvinda ĩlĩ nzeo","text":"Kũrĩ ndunyu ĩlĩ kũlaya, chuma inyaanya isa kĩlũ isaĩlĩtwe kana isa syambĩlĩla kwĩka nyekundu. Kũrĩ ndunyu ĩlĩ vakuvĩ, chuma isa syĩ na rangi ya pinki kana nyekundu ngumu. Ndũchume matunda mataĩ tayali. [6][8]"},{"title":"Chambua kũrĩ mesa thelu","text":"Chambua inyaanya kũrĩ mesa thelu, ti thĩ. Ondoa isa syakatĩtwe, syahĩtĩtwe, syapasũkĩtwe kana syoola. Ĩka isa syahĩtĩtwe kũlaya na inyaanya nzeo. [6]"},{"title":"Pakia kũrĩ kreti ngumu","text":"Tũmĩa kreti sya plastiki thelu na ngumu. Ndũtũmĩe magunia kana neti nyekundu; itĩsĩlĩĩla inyaanya nzeo. Kũrĩ ndunyu ya haũ kana ya mũji, ndũĩke kũlĩtũkĩla kilo 20 nginya 25 kreti-inĩ ya mũnda. Kũrĩ ndunyu ya mũji, tũmĩa masanduku kana tlei sya kilo 10 kana thĩ. [5][6]"},{"title":"Ĩke handũ ha balidi","text":"Ĩka kreti handũ ha balidi, ha kĩvuli na halĩ na hewa ĩhĩndũkaga. Kĩthagi kĩa balidi kĩa makaa nĩkĩngĩteithia. Kĩthagi kĩtaĩ na stima kĩtũmaga hewa na kiwũ, ti stima. [7]"},{"title":"Tala o mũthenya","text":"Tala kreti o mũthenya. Ndĩa kana ũgawane inyaanya isaĩlĩtwe mbeli. Ondoa halaka isa syoola nĩguo ndũsyahalĩkie isa ingĩ. [6]"}],"tip":"Tũma kreti na upole. Ndũĩkale igũlũ yayo na ndũĩangũle. [6]"}},"strings":{"meta":{"title":"Mavuno — kũuma, kũĩka na kũgawana lĩu","desc":"Ũtangi wa bũrũri bila intaneti wa kũuma na kũĩka mbemba na inyaanya, ubao wa bei wa ndunyu, na ubao wa lĩu sya kũgawana. Kwa amĩmi a mbemba na inyaanya. Data ya kĩvũlũ ĩrĩ kũtĩkĩlwa kwa Kenya, Ethiopia na Malawi."},"skip":"Thiĩ kũrĩ maũndũ","brandTagline":"Mbemba na inyaanya · {country}","offlineReady":"Ĩĩ tayari bila intaneti","offline":"Gũtirĩ intaneti","offlineBanner":"Gũtirĩ intaneti. Mavuno nĩĩtũmĩka.","langGroup":"Thuura ndeto","navGroup":"Mbiti","nav":{"guide":"Ũtaaro","prices":"Bei","surplus":"Lĩu","sources":"Mĩthangĩ","home":"Mũsyi","about":"Ũhoro","harvest":"Mavuno"},"install":{"title":"Weka Mavuno kũrĩ simu yaku","hint":"Kũrĩ menyu ya kivinjari, nyeta Ongeza kũrĩ skrini ya mbere.","button":"Weka programu","help":"Ĩka programu ĩĩ","installedTitle":"Mavuno nĩ ĩtayarĩire kũrĩ simu yaku","installedHint":"Ĩfungũre Mavuno kuuma kũrĩ skrini ya mbere. Nĩĩtũmĩka bila intaneti."},"guide":{"title":"Uma na ĩka lĩu","lead":"Hatua sya mbemba na inyaanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtwe.","note":"Hatua sya mbemba na inyaanya. Kila namba ĩtoka kũrĩ chanzo kĩandĩkĩtwe. Mavuno nĩ ũtaaro tu, ti gũsukania ũtaaro wa afisa wa ũlĩmi. Gũtirĩ mbesa. Gũtirĩ kũingĩa. Gũtirĩ kũũmĩlĩla. Bei na maandĩko nĩmakala simu-inĩ ĩĩ.","tipLabel":"Kĩkalĩlĩlo","weather":"Mavuno ndĩĩmenya hali ya hewa ya wiki ĩĩ. Tala ĩtũni, thikĩlĩla ũtabili wa ledio kana ũũlĩe afisa wa ũlĩmi. Uma na uma ĩvinda ũtigana ta mbua ndĩĩtũka.","where":"Ũtaaro ũũ ũtoka: KALRO, IITA/Aflasafe, CIMMYT na FAO. Nyeta namba kũona chanzo.","sourcesBtn":"Tala mĩthangĩ","whereGlobal":"Ũtaaro ũũ ũtoka: FAO. Tala Ũhoro."},"textSize":{"label":"Ũnene wa maandĩko","tap":"Nyeta kũhĩndũla","changed":"Ũnene wa maandĩko: {size}","normal":"Wa kawaida","large":"Mũnene","xlarge":"Mũnene mũno"},"sources":{"title":"Mĩthangĩ","lead":"Kila namba ĩlĩ Mavuno ĩtoka kũrĩ mĩthangĩ ĩĩ. Ithangĩ nĩsyaũlũla nyaraka sya mbeli, nyingĩ sya Gĩthungũ.","note":"Mĩtwe ya nyaraka ĩbaki ĩndeto yayo. Namba sya “takliban” nĩsya kũgayania.","open":"Ũlũla chanzo","cite":"Tala chanzo {n}"},"crops":{"maize":"Mbemba","tomato":"Inyaanya"},"units":{"kg":"Kilo 1","bag90":"Kyondo kĩa kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Kyondo kĩa kilo 50","bag100":"Kyondo kĩa kilo 100"},"unitPrice":{"kg":"kwa kilo 1","bag90":"kwa kyondo kĩa kilo 90","crate":"kwa kreti","bucket":"kwa ndoo","bag50":"kwa kyondo kĩa kilo 50","bag100":"kwa kyondo kĩa kilo 100"},"prices":{"title":"Ubao wa bei wa ndunyu","lead":"Andĩka bei ĩla wakũnengie kana ĩla walipie. Tala mũtalaatara wa bei syaku mwene.","disclaimer":"Mavuno ndĩĩmenya bei ya ũmũnthĩ ndunyu-inĩ yaku, na ndĩĩna data ya bei ya sasa. Kadi ya WFP ĩonyesha bei sya ndunyu nene syĩ na tarĩki na hĩndũko, ti bei ya ndunyu yaku. Ũũlĩe andũ a kũlinga, kisha andĩka ĩla wakũnengie kana walipie. Bei syaku ti sya mbeli.","formTitle":"Andĩka bei ĩla wakũnengie kana walipie","cropLabel":"Thuura lĩu","unitLabel":"Bei ya kĩigana kĩkĩ?","marketLabel":"Ĩtawa ya ndunyu","marketPh":"Kwa ngelekanyo: Nakuru","priceLabel":"Bei kwa {currency}","pricePh":"Kwa ngelekanyo: 4500","unitHelp":"Tũmĩa kĩigana kĩmwe o ĩvinda. Kyondo kĩa kilo 90 na kĩa kilo 50 ti kĩmwe.","sizeLabel":"Ũnene wa kreti kana ndoo (si lazima)","sizePh":"Kwa ngelekanyo: kreti ĩmwe kilo 20","sizeHelp":"Tũmĩa nthimo syaku. Gũtirĩ bata wa kũpima.","sizeShown":"Ũnene: {size}","dateToggle":"Hĩndũla tarĩki (si lazima)","dateLabel":"Tarĩki","save":"Ĩka bei","saved":"Bei nĩĩĩkĩtwe simu-inĩ ĩĩ.","updatedToday":"Bei ya ndunyu ĩĩ nĩyahĩndũlĩtwe.","listTitle":"Mũtalaatara wa bei syakwa simu-inĩ ĩĩ","emptyTitle":"Gũtirĩ bei ĩngĩ.","emptyBody":"Ongela bei ya mbeli haha igũlũ. Nĩĩkala simu-inĩ ĩĩ.","first":"Bei ĩmwe tu ya ndunyu ĩĩ. Ongela bei ya mũthenya ũngĩ kũtala hĩndũko.","up":"Ĩlĩ igũlũ na {amount} kuuma {date}","down":"Ĩlĩ thĩ na {amount} kuuma {date}","same":"Gũtirĩ hĩndũko kuuma {date}","earlier":"Mbeli: {price} tarĩki {date}","updated":"Wandĩkĩtwe: {date}","history":"Bei sya mbeli ({n})","hideHistory":"Hitha bei sya mbeli","delete":"Thĩnia","confirmDelete":"Thĩnia bei ĩĩ?","deleted":"Bei nĩĩthĩnĩtwe.","errMarket":"Andĩka ĩtawa ya ndunyu.","errPrice":"Andĩka bei kwa {currency}.","errPriceNumber":"Andĩka bei na namba tu, ta 4500.","errPriceHigh":"Andĩka bei ĩlĩ thĩ ya 1,000,000 {currency}.","errDate":"Andĩka tarĩki ĩlĩ nzeo. Ti ya mahĩndĩ ma mbeli.","savedFail":"Gũtirĩ kũĩka simu-inĩ ĩĩ. Kĩũlĩlu kya simu nĩ kĩngĩĩlĩte. Thĩnia faili ĩmwe, kisha ũlingĩ ĩngĩ.","listNote":"Ni bei syaku mwene tu. Ti bei sya mbeli.","mine":"Bei yakwa","perKg":"Takliban {price} kwa kilo","refTitle":"Bei sya WFP sya ngelekanyo (ti sya ndunyu yaku)","refBadge":"WFP","refNote":"Bei sya ndunyu nene kuuma WFP. Kadi ĩonyesha mũtalaatara halisi wa bei sya kila mwai kũrĩ ndunyu na hĩndũko ya myai 3 na 12 ĩvinda data ĩtũmĩkĩtye. Ti bei ya mũmi, ti ya ũmũnthĩ, na ti ya ndunyu yaku.","refUpdated":"Tarĩki ya data ya WFP: {date}","refLine":"{market}: {kg} kwa kilo (WFP: {orig} kwa {origUnit})","refMaize":"Mbemba (nzĩu, ĩmĩte), ndunyu nene","refTomato":"Inyaanya, ndunyu nene","refSource":"Chanzo: WFP kũrĩ HDX (CC BY-IGO). Ni bei sya ngelekanyo sya ndunyu nene tu, ti sya ndunyu yaku kana mũmi.","refLink":"Ũlũla data ya WFP kũrĩ HDX","refLatest":"{price} kwa {unit}","refSeriesMeta":"Bei {n} sya kila mwai, {from} nginya {to}","refShowSeries":"Tala bei sya kila mwai ({n})","refHideSeries":"Hitha bei sya kila mwai","trend3":"Myai 3: {change}","trend12":"Myai 12: {change}","trendUp":"igũlũ","trendDown":"thĩ","trendSame":"gũtirĩ hĩndũko","trendNone":"data ndĩtosete","trendFrom":"kuuma {price} tarĩki {date}","typeWholesale":"Ndunyu nene","typeRetail":"Rejareja","typeAggregate":"Wastani wa rejareja","refNoteAny":"Bei sya ndunyu sya WFP pamoja na mũthemba wa bei ũlĩ onyekete kũrĩ ndunyu o yothe. Kila ndunyu ĩlĩ na mũtalaatara halisi wa bei sya kila mwai na hĩndũko ya myai 3 na 12 ĩvinda data ĩtũmĩkĩtye. Iti bei ya mũmi, ti ya ũmũnthĩ, na ti ya ndunyu yaku.","unitHelpGeneric":"Tũmĩa kĩigana kĩmwe o ĩvinda. Kĩigana tofauti kĩa kyondo ti kĩmwe.","refSourceAny":"Kĩtumĩtwo: WFP kũlĩa HDX (CC BY-IGO). Nĩ kĩelekanĩ kĩa ndunyu, ti bei ya mũnda kana ya kĩvũlũ kyaku."},"surplus":{"title":"Ubao wa lĩu sya kũgawana","lead":"Andĩka lĩu ila syĩtheu nĩguo shule, kĩũngũ kana jirani akũĩte.","note":"Gũtirĩ akaunti. Mavuno ndĩĩsakũla anunzi wala ndĩtala maandĩko. Maandĩko nĩmakala simu-inĩ ĩĩ nginya ũtũme. Gũtirĩ kĩndũ kĩtũmwa nĩ Mavuno.","formTitle":"Andĩka lĩu ila syĩtheu","foodLabel":"Lĩu kĩkĩ?","foodPh":"Kwa ngelekanyo: inyaanya","qtyLabel":"Kĩigana kĩkĩ?","qtyPh":"Kwa ngelekanyo: kreti 3","placeLabel":"Kũ?","placePh":"Kwa ngelekanyo: Kawangware","phoneLabel":"Namba ya simu","phonePh":"Kwa ngelekanyo: 0712 345 678","phoneHelp":"Andũ nĩmakona namba ĩĩ na makũĩta kana matũme SMS.","contactLabel":"Ĩtawa ya mũndũ (si lazima)","contactPh":"Kwa ngelekanyo: Mary","pickupLabel":"Ĩvinda ya kũtoa (si lazima)","pickupPh":"Kwa ngelekanyo: ũmũnthĩ mbeli ya 6 jioni","post":"Andĩka lĩu","postedStatus":"Lĩu nĩsyandĩkĩtwe simu-inĩ ĩĩ.","listTitle":"Lĩu sya kũgawana","emptyTitle":"Gũtirĩ lĩu syandĩkĩtwe.","emptyBody":"Ũandĩka lĩu, nĩsyonekana haha nginya ũsyĩke atĩ syatolewe kana ũsyathĩnie.","emptyAvailableTitle":"Gũtirĩ lĩu syĩho ĩndĩ.","emptyAvailableBody":"Lĩu syatolewe nĩsihithĩtwe. Nyeta “Onyesha syatolewe” kũsiona.","call":"Ĩta","sms":"SMS","callAria":"Ĩta {phone}","smsAria":"Tũma SMS kwa {phone}","remove":"Ondoa","confirmRemove":"Ondoa maandĩko aya?","removed":"Maandĩko nĩmaondorĩtwe.","postedOn":"Syandĩkĩtwe {date}","contactLine":"Ĩtawa: {name}","pickupLine":"Kũtoa: {time}","stillAvailable":"Nĩsyĩho","collectedBadge":"Nĩsyatolewe","markCollected":"Ĩka ta syatolewe","markAvailable":"Ĩka ta syĩho","markedCollected":"Nĩsyĩkĩtwe ta syatolewe. Nĩsihithĩtwe ĩndĩ.","markedAvailable":"Nĩsyĩkĩtwe ta syĩho.","showCollected":"Onyesha syatolewe ({n})","hideCollected":"Hitha syatolewe ({n})","sharedTag":"Syatũmĩĩtwe kũrĩ ũ","sharedBanner":"Syatũmĩĩtwe kũrĩ ũ. Isu syĩ na rangi ya bluu nĩsya mũndũ ũngĩ.","showForm":"Andĩka lĩu syaku sya kĩtheu","shareList":"Gawana orodha yothe","smsList":"Tũma orodha yothe kwa SMS","shareHelp":"Gawana lĩu syĩko tu, ti syakwatwe. Maandĩko nĩmakala simu-inĩ ĩĩ nginya ũtũme. Gũtirĩ kĩndũ kĩtũmwa nĩ Mavuno. Mũndũ o wothe ũlĩ na kiungo kana QR nĩũngĩona namba sya simu.","shareCopied":"Kiungo kĩa orodha nĩkĩnakĩlĩtwe. Kĩtũme kũrĩ mũndũ ũlĩ na ũlũmĩlĩli.","listTextCopied":"Orodha ya lĩu nĩĩnakĩlĩtwe. Ĩtũme kũrĩ mũndũ ũlĩ na ũlũmĩlĩli.","shareFailed":"Gũtirĩ kũgawana. Linga ĩngĩ.","nothingToShare":"Andĩka lĩu mbeli.","nothingAvailable":"Gũtirĩ lĩu syĩho sya kũgawana.","imported":"Lĩu syongelĩtwe kuuma kũrĩ orodha ĩgawainĩtwe: {n}","importInvalid":"Kiungo kĩkĩ kĩa orodha ti kĩlĩ nzeo.","shareTitle":"Mavuno — lĩu sya kũgawana","shareText":"Lĩu sya kũgawana kũrĩ Mavuno:","smsIntro":"Lĩu sya kũgawana Mavuno-inĩ ({country}):","smsPostPrefix":"Wĩmwega, nĩmbona maandĩko maku kũrĩ Mavuno:","errFood":"Andĩka lĩu.","errQty":"Andĩka kĩigana.","errPlace":"Andĩka kũ.","errPhone":"Andĩka namba ya simu ĩlĩ na namba 7 nginya 15.","savedFail":"Gũtirĩ kũĩka simu-inĩ ĩĩ. Kĩũlĩlu kya simu nĩ kĩngĩĩlĩte. Thĩnia faili ĩmwe, kisha ũlingĩ ĩngĩ.","copyList":"Nakili ũvoo wa odosha","whatsappList":"Tũma odosha yothe kwa WhatsApp","copyPost":"Nakili ũvoo","whatsappPost":"Tũma kwa WhatsApp"},"save":{"title":"Ĩka programu ĩĩ","lead":"Njĩra igĩlĩ sya kũĩka Mavuno simu-inĩ yaku. Isu nĩsyatũmĩka bila intaneti ĩtina wa kũfungũlwa mbeli.","installTitle":"1. Weka Mavuno kũrĩ skrini ya mbere","step1":"Fungũla Mavuno kũrĩ Chrome simu-inĩ yaku.","step2":"Nyeta nukta ithatũ igũlũ kũrĩ gũthĩ.","step3":"Nyeta “Ongeza kũrĩ skrini ya mbere” kana “Weka programu”.","step4":"Nyeta “Weka” kana “Ongeza”. Alama ya Mavuno nĩĩonekana kũrĩ skrini ya mbere.","step5":"Ĩfungũle kuuma kũrĩ skrini ya mbere. Nĩĩtũmĩka bila intaneti.","iphone":"Kũrĩ iPhone: nyeta Shiriki, kisha “Ongeza kũrĩ skrini ya mbere”.","fileTitle":"2. Ĩka Mavuno ta faili simu-inĩ yaku","fileStep1":"Nyeta ibutoni ya mbeli ya kũpakua haha thĩ kũrĩ faili ĩmwe. Nĩ faili ĩmwe ĩlĩ na programu yothe.","fileStep2":"Ĩĩke kũrĩ Faili kana Vipakuliwa. Ndũĩthĩnie.","fileStep3":"Fungũla faili. Simu ĩkĩũlĩa, thuura Chrome kana kivinjari kĩngĩ.","fileStep4":"Mavuno nĩĩfungũka bila intaneti. Kũgawana, tũma faili kũrĩ mũndũ ũngĩ na Bluetooth kana WhatsApp.","downloadHtml":"Pakua Mavuno bila intaneti (faili ĩmwe)","downloadApk":"Pakua programu ya Android (APK)","apkHelp":"APK nĩ ya simu sya Android. Simu ĩkĩũlĩa, yĩtĩkĩla “Weka programu isiyojulikana” kũrĩ kivinjari chaku. Faili ĩmwe ĩlĩ igũlũ nĩĩtũmĩka kũrĩ simu nyingĩ.","fileNote":"Ũtũmĩa nakala ya faili ĩmwe ya Mavuno. Ĩĩke kũrĩ Faili. Tũma faili ĩĩ kũgawana na mũndũ ũngĩ.","back":"Rudi mũsyi-inĩ","open":"Ũndũ wa kũĩka programu ĩĩ"},"common":{"storageError":"Gũtirĩ kũĩka simu-inĩ ĩĩ. Kĩũlĩlu kya simu nĩ kĩngĩĩlĩte. Thĩnia faili ĩmwe, kisha ũlingĩ ĩngĩ.","close":"Funga"},"welcome":{"title":"Karibu Mavuno","point1":"Uma na ĩke mbemba na inyaanya nzeo.","point2":"Andĩka bei sya ndunyu na ũtale hĩndũko.","point3":"Gawana lĩu sya kĩtheu na andũ arĩa me vakuvĩ nawe.","choose":"Thuura ndeto yaku","start":"Ambĩlĩlia kũtũmĩa Mavuno","note":"Gũtirĩ mbesa. Nĩĩtũmĩka bila intaneti. Gũtirĩ kũingĩa."},"langPicker":{"current":"Ndeto: {lang}. Nyeta kũhĩndũla.","draft":"Rasimu","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ rasimu. Mũndũ ũũmanyĩte ndeto ĩsu ndamona."},"home":{"title":"Ũmũnthĩ","lead":"Maũndũ matatũ ma kũtala ũmũnthĩ.","harvestTitle":"Lĩu syakwa: nĩsyĩke kana nĩsyendie?","harvestMaize":"Mbemba: uma nginya kiwũ 13% kana thĩ. Ĩke ĩmĩte na ĩfunĩtwe kũrĩ magunia mataĩ na hewa (hermetic). Ũũmanya ndũngĩuma kana ndũngĩĩka nzeo, ndĩa ĩndĩ.","harvestTomato":"Inyaanya: isaĩlĩtwe nĩsĩkaa mĩthenya 4 nginya 7 kũrĩ 13–15°C. Ũũmanya ndũngĩĩka handũ ha balidi, ndĩa kana ũgawane isaĩlĩtwe halaka.","openMaize":"Ũtaaro wa mbemba","openTomato":"Ũtaaro wa inyaanya","harvestSource":"Ũtaaro ũtoka KALRO, IITA/Aflasafe, CIMMYT na FAO. Tala Ũhoro.","priceTitle":"Bei nĩ ĩrĩ ũmũnthĩ?","priceUnknown":"Mavuno ndĩĩmenya bei ya ũmũnthĩ ndunyu-inĩ yaku. Ũũlĩe andũ a kũlinga, kisha andĩka ĩla wakũnengie kana ĩla walipie.","recordPrice":"Andĩka bei","priceHistory":"Mũtalaatara wa bei syakwa","priceEmpty":"Gũtirĩ bei ĩandĩkĩtwe simu-inĩ ĩĩ.","priceLine":"{crop}: {price} {unit} ndunyu-inĩ ya {market} ({date})","shareTitle":"Nũ ũngĩtũmĩa lĩu sya kĩtheu?","shareBody":"Andĩka lĩu sya kĩtheu nĩguo shule, kĩũngũ kana jirani akũĩte.","postFood":"Andĩka lĩu sya kĩtheu","shareEmpty":"Gũtirĩ lĩu sya kĩtheu syandĩkĩtwe simu-inĩ ĩĩ.","shareCount":"Lĩu sya kũgawana ĩndĩ: {n}","openHarvest":"Maandĩko ma mavuno makwa","monthTitle":"Mwai ũũ {country}-inĩ","monthSource":"Ĩvinda ya mbua: {met}. Bei: WFP kũrĩ HDX.","monthLink":"Tala bei","monthData":"Data ya mbeli ya WFP: {date}.","harvestSourceGlobal":"Ũtaaro ũtoka FAO. Tala Ũhoro."},"about":{"title":"Ũhoro wa Mavuno","lead":"Mavuno nĩ ũtaaro wa bũrũri wa amĩmi a mbemba na inyaanya. Nĩ ũtaaro tu, ti gũsukania ũtaaro wa afisa wa ũlĩmi.","draftTitle":"Hali ya ndeto","draftNotice":"Ndeto ĩĩ nĩ rasimu. Mũndũ wa ndeto ĩsu ndamona. Nthimo imwe nĩĩngĩtũmika ĩtina. Kĩndũ kĩngĩtoneka kĩtĩ nzeo, tũmĩa Gĩthungũ kana Kiswahili.","draftNoticeStd":"Gĩthungũ na Kiswahili nĩsyamalĩlile. Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ rasimu syĩlindĩte mũndũ wa ndeto.","limitsTitle":"Maũndũ mavuno ndĩngĩmanye","limitPrice":"Bei ya ũmũnthĩ ndunyu-inĩ yaku. Ũũlĩe andũ a kũlinga, kisha andĩka ĩla wakũnengie kana walipie.","limitWeather":"Hali ya hewa ya wiki ĩĩ. Tala ĩtũni, thikĩlĩla ũtabili wa ledio kana ũũlĩe afisa wa ũlĩmi mbeli ya kũuma kana kũuma.","limitAflatoxin":"Aflatoxin ĩlĩ mbemba-inĩ. Aflatoxin ndĩngĩoneka kana ndĩngĩnũngwa. Ndũkĩe kana ũndie mbemba ĩlĩ na ukungu. Ũũlĩe afisa wa ũlĩmi.","limitPests":"Thu na mĩlimũ ya mĩmea. Ũũlĩe afisa wa ũlĩmi ũndũ wa dawa ĩlĩ nzeo na kũtũmĩa dawa nzeo.","trustTitle":"Simu yaku na mũtalaatara waku","trustBody":"Mavuno nĩ wa bũrũri. Gũtirĩ kũingĩa. Gũtirĩ matangazo. Gũtirĩ kũũmĩlĩla. Gũtirĩ luhusa ya intaneti kũrĩ programu ya Android. Bei, maandĩko, mavuno na mĩtalo nĩmakala simu-inĩ ĩĩ.","pricesTitle":"Ũhoro wa bei","pricesBody":"Kadi ya WFP ĩonyesha bei halisi sya ndunyu sya kila mwai pamoja na chanzo, mũthenya na mũthemba wa bei ũlĩ onyekete. Ti bei ya mũmi kana bei ya ũmũnthĩ ndunyu-inĩ yaku. Bei syaku mwene nĩsyaandĩkĩtwe simu-inĩ ĩĩ.","noFeed":"Mavuno ndĩĩna bei ya mbeli ya sasa. Andĩka bei ĩla wakũnengie kana walipie.","sourcesTitle":"Ũtaaro ũũ ũtoka kũrĩ","helpTitle":"Pata ũteithio kuuma kũrĩ serikali","helpLead":"Aya nĩmambo ma mawasiliano ma mbee kuuma kũrĩ kurasa sya serikali. Mavuno ndĩĩtũmĩla laini ĩĩ. Namba ĩtikũtũmĩka, ũlũle ukurasa wa chanzo.","helpMinistry":"Kĩtĩo kya simu kya amĩmi, bila mbesa: 0800 724 891. Jumatatu nginya Ijumaa, 8 asubuhi nginya 5 jioni. Email: info@kilimo.go.ke","helpKalro":"Kĩtĩo kya mawasiliano, bila mbesa: 0800 721 741. Ĩta: 0111010100. Email: info@kalro.org","helpCall":"Ĩta {number}","helpSource":"Ũlũla ukurasa wa mbee"},"month":{"dry":"Januari na Februari nĩ kati ya ĩvinda ĩĩlĩ ya mbua. Tala mbemba ĩĩkĩtwe kana ĩlĩ na ukungu kana thu. Uma mbemba rĩũa-inĩ ĩvinda mbua ĩtũmĩtwe.","long":"Machi nginya Mei nĩ ĩvinda ya mbua nene. Mbua nĩĩtũmaga kũuma kĩtĩ nzeo. Funika mĩmea na ũtale ĩtũni mbeli ya kũuma mavuno kana kũuma. Ĩka mbemba ĩmĩte biũ tu.","cool":"Juni nginya Septemba nĩ ĩvinda ya balidi na ĩmĩte mũno. Imwe sya mĩthanga nĩsĩnokaga mbua. Tala ĩtũni mbeli ya kũuma kana kũuma mavuno.","short":"Oktoba nginya Desemba nĩ ĩvinda ya mbua mbĩnĩ. Mbua nĩĩngĩkũa o ĩvinda. Tala ĩtũni mbeli ya kũuma mavuno kana kũuma. Ĩka mbemba ĩmĩte biũ tu.","etBega":"Oktoba nginya Januari nĩ ĩvinda ya ũtũni ya Bega. Tala mbemba ĩĩkĩtwe kana ĩlĩ na ukungu kana thu. Imwe sya mĩthanga ya kusini na kusini-mashaliki nĩsĩngĩnoka mbua.","etBelg":"Februari nginya Mei nĩ ĩvinda ya mbua mbĩnĩ ya Belg. Tala ĩtũni mbeli ya kũuma mavuno kana kũuma. Ĩka mbemba ĩmĩte tu.","etKiremt":"Juni nginya Septemba nĩ ĩvinda ya mbua nene ya Kiremt. Mbua nĩĩtũmaga kũuma kĩtĩ nzeo. Funika mĩmea na ũtale ĩtũni mbeli ya kũuma mavuno kana kũuma.","mwWet":"Oktoba nginya Aprili nĩ ĩvinda ya mbua nene. Mbua nĩĩngĩkũa o ĩvinda, na kĩongo nĩ Januari na Februari. Tala ĩtũni mbeli ya kũuma mavuno kana kũuma.","mwDry":"Mei nginya Septemba nĩ ũtũni mũnene. Tala mbemba ĩĩkĩtwe kana ĩlĩ na ukungu kana thu. Uma mbemba rĩũa-inĩ ĩvinda mbua ĩtũmĩtwe."},"share":{"postTitle":"Tũma lĩu aya kũrĩ andũ","staysOnPhone":"Maandĩko maku nĩmakala simu-inĩ ĩĩ nginya ũtũme. Mavuno ndĩĩtũma kĩndũ kũrĩ ĩngĩ.","numbersPublic":"Mũndũ o wothe ũlĩ na kiungo kana QR nĩũngĩona namba sya simu.","whatsapp":"Tũma kwa WhatsApp","sms":"Tũma kwa SMS","copy":"Nakili ũvoo","copied":"Ũvoo nĩwanakilĩtwe.","copyFailed":"Gũtirĩ kũnakili. Thuura maandĩko na ũnakili.","qrTitle":"Sikania kũlũla odosha ĩĩ Mavuno-inĩ","qrNote":"Kũrĩ simu ĩngĩ, ũlũle kamera kana kiskana kya QR. Nĩkĩlũla Mavuno na odosha ĩĩ ya lĩu.","qrAria":"Msimbo wa QR wa kũlũla odosha ĩĩ ya lĩu ya Mavuno","qrTooLong":"Odosha ĩĩ nĩndaa mũno kũrĩ msimbo ũmwe wa QR. Tũmĩa kiungo kana ũgawane odosha.","postMessage":"Lĩu sya kĩtheu Mavuno-inĩ ({country}): {food}, {qty}. Handũ: {place}. Simu: {phone}. Ũlũla odosha: {url}","openList":"Ũlũla odosha:"},"harvest":{"title":"Mavuno makwa","lead":"Andĩka ĩla wavuna na ũndũ wa kũĩka. Nĩĩkala simu-inĩ ĩĩ.","formTitle":"Ongela mavuno","qtyLabel":"Kĩigana","qtyPh":"Kwa ngelekanyo: 3","unitLabel":"Kĩigana nĩkĩhesabwa ata?","conditionLabel":"Ĩmĩte kana ĩlĩ na kiwũ?","dry":"Ĩmĩte","fresh":"Ĩlĩ na kiwũ","dryHint":"Kũrĩ mbemba, ĩmĩte nĩ kiwũ 13% kana thĩ. Kũrĩ inyaanya, ĩlĩ na kiwũ nĩ kawaida.","save":"Ĩka mavuno","saved":"Mavuno nĩmakĩtwe simu-inĩ ĩĩ.","listTitle":"Maandĩko ma mavuno makwa","emptyTitle":"Gũtirĩ maandĩko ma mavuno.","emptyBody":"Ongela mavuno maku igũlũ. Mavuno nĩĩkakatĩte odosha ya kũĩka ĩlĩ na tarĩki.","recorded":"Yandĩkĩtwe: {date} · {condition}","kgTotal":"takliban kilo {kg}","checklistTitle":"Odosha ya kũĩka","due":"Tarĩki: {date}","doneCount":"{done} kũrĩ {total} nĩsyamalĩlile","sellTitle":"Nũũ ndĩe ĩndĩ kana nĩĩke?","ownPrice":"Bei yaku ya mbeli ya {crop}: {price} {unit} ndunyu-inĩ ya {market} ({date}).","noOwn":"Ndwandĩka bei ya {crop} simu-inĩ ĩĩ.","wfpLine":"WFP ndunyu nene {market}: {price} kwa {unit} ({date}).","noWfp":"Gũtirĩ bei ya WFP ya ngelekanyo kũrĩ mavuno aya.","sellMaize":"Mavuno ndĩngĩtũmũnya bei sya mbeli kana faida yaku. Mbemba ĩkĩĩte (13% kana thĩ) na ũngĩĩka ĩfunĩtwe igũlũ ya thĩ, nũngĩlindĩla na kũtala bei. Ĩkĩlĩ na kiwũ, ĩlĩ na ukungu kana ndũngĩĩka nzeo, ndĩa ĩndĩ.","sellMaizeWet":"Wandĩka mbemba ĩĩ ta ĩlĩ na kiwũ. Uma nginya 13% kana thĩ mbeli ya kũĩka, kana ndĩa ĩndĩ.","sellTomato":"Mavuno ndĩngĩtũmũnya bei sya mbeli kana faida yaku. Ũngĩĩka inyaanya handũ ha balidi, nĩsĩkaa mĩthenya 4 nginya 7. Ndũngĩĩka handũ ha balidi kana isaĩlĩtwe, ndĩa kana ũgawane ĩndĩ.","delete":"Thĩnia","confirmDelete":"Thĩnia maandĩko ma mavuno aya?","deleted":"Maandĩko ma mavuno nĩmathĩnĩtwe.","errQty":"Andĩka kĩigana.","errQtyNumber":"Andĩka kĩigana na namba tu, ta 3.","errQtyHigh":"Andĩka kĩigana kĩlĩ thĩ ya 100,000."},"check":{"maizeTarp":"Weka mbemba kũrĩ tulubai kana mkeka thelu, ti thĩ ya gĩthaka. Tiga mbua, umande na nyamũ.","maizeTurn":"Tandaza mbemba tabaka-inĩ ĩmwe. Hĩndũla takliban o ĩthaa rĩũa-inĩ. Hĩndũla mbemba ĩhĩndũlĩtwe mĩthenya-inĩ mĩngĩ.","maizeTest":"Pima kana ĩmĩte: ngatia punje thelu. Mbemba ĩmĩte nĩ ngumu na nĩĩthũkaga na sauti ĩlĩũku. Ĩlĩ na kiwũ nĩ nyoloku na nĩĩshikaga meno. Ĩngĩla o mũthenya nginya ĩmĩte.","maizeLimit":"Mbemba ĩkĩlĩ na kiwũ kũlĩtũkĩla mĩthenya 10 nginya 15, ukungu nĩũngĩota. Ĩume ĩmĩte mũno kana ũũlie ũteithio.","maizeStore":"Mbemba ĩkĩĩte (13% kana thĩ), ĩke ĩfunĩtwe kũrĩ magunia mathelu mataĩ na hewa (hermetic) ta PICS, igũlũ ya pallets. Tiga nyũngũ.","tomatoHarvest":"Uma inyaanya asubuhi ya balidi. Ĩka matunda kĩvuli na kũlaya na riũa.","tomatoSort":"Ondoa matunda mahĩtĩtwe. Pakia kũrĩ kreti ngumu sya plastiki thelu. Ndũtũmĩe magunia kana neti nyekundu.","tomatoStore":"Ĩka matunda handũ ha balidi (13–15°C ũngĩĩka) na ũtale o mũthenya.","tomatoSell":"Inyaanya isaĩlĩtwe nĩsĩkaa takliban mĩthenya 4 nginya 7 kũrĩ 13–15°C. Ndĩa kana ũgawane isaĩlĩtwe halaka ndũngĩĩka handũ ha balidi."},"backup":{"title":"Ĩka nakala ya data yakwa yothe","lead":"Nakili maandĩko aya nĩguo ũĩke bei, maandĩko, mavuno na mĩtalo yaku. Mĩtũmĩe kũhamĩĩthia kũrĩ simu ĩngĩ.","privacy":"Maandĩko ma nakala nĩmaĩ na namba syaku sya simu na maandĩko. Mĩhithĩte.","export":"Tengeneza maandĩko ma nakala","copy":"Nakili maandĩko ma nakala","copied":"Maandĩko ma nakala nĩmanakilĩtwe.","import":"Leta maandĩko ma nakala","importPh":"Bandika maandĩko maku ma nakala haha","exportPh":"Nyeta Tengeneza maandĩko ma nakala kũona nakala yaku haha.","exportLabel":"Maandĩko maku ma nakala","importLabel":"Bandika maandĩko ma nakala","importOk":"Nakala nĩyaletwe. Bei, maandĩko, mavuno na mĩtalo nĩsyabũlũlĩtwe.","importErr":"Aya ti maandĩko ma nakala ma Mavuno malĩ nzeo. Gũtirĩ kĩndũ kĩhĩndũlĩtwe.","storageErr":"Gũtirĩ kũĩka nakala simu-inĩ ĩĩ. Kĩũlĩlu kya simu nĩ kĩngĩĩlĩte, thĩnia nafasi na ũlingĩ ĩngĩ.","confirm":"Leta nakala ĩĩ? Nĩĩkahĩndũla bei, maandĩko, mavuno na mĩtalo simu-inĩ ĩĩ."},"calendar":{"title":"Ĩvinda ya mbua {country}-inĩ (kũrĩ kũuma na kũuma mavuno)","long":"Mbua nene: Machi nginya Mei. Mbua nĩĩtũmaga kũuma kĩtĩ nzeo. Tala ĩtũni mbeli ya kũuma kana kũuma mavuno.","short":"Mbua mbĩnĩ: Oktoba nginya Desemba. Tala ĩtũni mbeli ya kũuma kana kũuma mavuno. Ĩka mbemba ĩmĩte tu.","other":"Mbua imwe sya mĩthanga, Ziwa Victoria na nyanda sya ĩtũni ya ithoka nĩsĩnokaga mbua kuma Juni nginya Agosti.","source":"Chanzo: Idara ya Hali ya Hewa ya Kenya, Hali ya Tabianchi Kenya 2023. Ni ĩvinda ya kawaida, ti ũtabili wa wiki ĩĩ.","sourceLink":"Ũlũla ripoti ya KMD","et1":"Belg (mbua mbĩnĩ): Februari nginya Mei. Tala ĩtũni mbeli ya kũuma mavuno kana kũuma.","et2":"Kiremt (mbua nene): Juni nginya Septemba. Mbua nĩĩtũmaga kũuma kĩtĩ nzeo. Funika mĩmea na ũika mbemba ĩmĩte tu.","et3":"Bega (ĩvinda ya ũtũni): Oktoba nginya Januari. Imwe sya mĩthanga ya ĩtũni ya kusini na kusini-mashaliki nĩsĩnokaga mbua.","etSource":"Chanzo: Taasisi ya Hali ya Hewa ya Ethiopia, Hali ya Tabianchi 2023. Ni ĩvinda ya kawaida, ti ũtabili wa wiki ĩĩ.","etLink":"Ũlũla ripoti ya EMI","mw1":"Mbua nene: Oktoba nginya Aprili. Mbua nyingĩ nĩsĩnokaga Novemba nginya Aprili, na kĩongo nĩ Januari na Februari.","mw2":"Ĩvinda ya ũtũni: Mei nginya Septemba. Tala mbemba ĩĩkĩtwe kana ĩlĩ na ukungu kana thu.","mw3":"Mbua nĩsĩngĩambĩlĩla ĩmĩnĩ. Tala ĩtũni mbeli ya kũuma mavuno kana kũuma. Ĩka mbemba ĩmĩte tu.","mwSource":"Chanzo: Idara ya Mũhĩndũko wa Tabianchi na Ũtumĩĩ wa Hali ya Hewa ya Malawi, Hali ya Tabianchi Malawi 2025. Ni ĩvinda ya kawaida, ti ũtabili wa wiki ĩĩ.","mwLink":"Ũlũla ripoti ya DCCMS"},"region":{"country":"Ĩthembwa","selectLabel":"Chagua ĩthembwa lyaku","title":"Ĩthembwa lyaku na ndunyu yaku","lead":"Chagua ĩthembwa lyaku. Bei, ĩvinda ya mbua na mawasiliano ma serikali nĩsĩlũmĩlĩla ũchaguzi ũũ.","market":"Ndunyu yaku (ũngĩhota)","marketPh":"Kwa ngelekanyo: ndunyu yaku ya haũ","marketHelp":"Mavuno ĩtũmĩa ĩĩ kũũmĩlĩla ndunyu. Nũngĩhĩndũla thutha-inĩ Ũhoro-inĩ.","verified":"Data ya haũ ĩlĩ kũhonoka","noData":"Gũtirĩ data ya haũ ĩlĩ kũhonoka bado","noDataBody":"Gũtirĩ data ya haũ ĩlĩ kũhonoka bado. Andĩka bei syaku mwene.","noDataSeason":"Gũtirĩ data ya haũ ĩlĩ kũhonoka bado nĩ ũhoro wa ĩvinda ya mbua {country}-inĩ.","noDataContacts":"Gũtirĩ data ya haũ ĩlĩ kũhonoka bado nĩ ũhoro wa mawasiliano ma serikali {country}-inĩ.","aboutTitle":"Ĩthembwa na ndunyu","aboutLead":"Bei, ĩvinda ya mbua, mawasiliano, mbũcũ na kĩigana nĩsĩlũmĩlĩla ĩthembwa lyaku. Data ya haũ ĩlĩ kũhonoka ĩonanyaka tu vala twahonoka chanzo kĩa mbee.","saved":"Ĩthembwa lyahĩndũlwa lyatuĩke {country}.","guideNote":"Ũtaaro ũũ wa kũika nĩũtũmĩa chanzo sya FAO. Ndũũ wa {country} mwene.","guideWhere":"Ũtaaro ũũ ũtoka: FAO. Tala Ũhoro.","checked":"Chanzo kĩhonokĩtwe: {date}."}}};

EXTRA_PACKS.bxk = {"months":["Jan","Feb","Mac","Apr","Mei","Jun","Jul","Ago","Sep","Okt","Nov","Des"],"sources":["Kameechi 13% mu khurinda; andala kamayindi mu tabaka ndala khu turubai khandi kalukha buli saa; khura khu pallets; magunia ma hermetic kamo PICS; tusa inzu ya khurinda mita 1 nende ebikembe bia chuma bia makani.","Aflatoxin ni sumu ikholwa nende ukungu (Aspergillus flavus). Shingalolekha no shinganunka tawe. Koma kamayindi okhula chini ya 13%; shikakoma khu lowo butswa no lami tawe; rura kamayindi kakabeele nende ukungu; khura khu pallets.","Mu Kenya, mu tijaabo ya Kiboko (2017–2018), magunia ma hermetic amafungwe bulayi kalinda kamayindi okhula omwaka ndala. Magunia ma hermetic shikakhola kamayindi kali nende kameechi kaba amaan tawe: koma kwanza.","Kaba kikhalanga enyiinga shingi khukhila 10 okhula 15 khu kamayindi okhutsa kameechi chini ya 18%, ukungu kungamera.","Enyanya eshikhulile ngumu shingakhala enyiinga 4 okhula 7 khu 13–15°C. Enyanya eshili girini eshikhulile shingakhala okhula wiki 2 khu 18–20°C, nokuba ebise bitoto mu bwoki bwa tropical. Kreti ya shamba shikali nende kilo shingi khukhila 20 okhula 25 tawe; khu esoko eshi tauni kholesa masanduku no tlei sha kilo 10 no chini.","Kholesa kreti tsa plastiki eshingumu. Magunia ma plastiki nende neti nyekundu shikabindiila enyanya bulayi tawe. Yana mu bise bili bulayi, khura mu kivuli haraka, rura khu mesa ili bulayi, rinda handu ha baridi.","Yana kare; rinda matunda handu ha baridi, khu kivuli khandi hali nende hewa; eshindu shia baridi shia makaa nende eshilibulaho stima shingakhala shia musaada; khura mu kreti tsa plastiki.","Ebise bia khuyana bili kaliirwe nende esoko nende sibala; yana kare; rinda handu ha baridi, khu kivuli khandi hali nende hewa; khura mu kreti eshili bulayi khandi eshili nende hewa.","Eshiloma shia kwanza shia abalimi 319 mu Kenya ya mashariki: 80.8% bakoma kamayindi enyiinga shingi khukhila 6; 39.5% bakusa kamayindi mu shamba nibuli bakhweya. Shilalolwa bulayi tawe.","Rinda inzu ya khurinda shili bulayi khandi shialongosibwe. Tusa inzu no pallets juu ya lowo khandi kholesa ebikembe bia chuma bia makani. Rinda paka wa khurinda kaba unakho. Funga bibenge nende ebikoli biakamwa bakani."],"guide":{"maize":{"eyebrow":"Kamayindi","title":"Kamayindi: koma bulayi, khandi urinde","lead":"Ukungu kungamera khu kamayindi kali nende kameechi no kakahinyitwe, khandi kungamela sumu ibita aflatoxin. Aflatoxin shingalolekha no shinganunka tawe. Koma kamayindi okhula 13% no chini nibuli urinde.","quickLabel":"Kamayindi kakomwa enyiinga shinga?","quickAnswer":"Mu daraasa ya 2026 ya abalimi ba Kenya, 80.8% bakoma kamayindi enyiinga shingi khukhila 6. [9]","quick":"Ebise bia khukoma biikalukhana nende obwiire nende kameechi kari mu kamayindi. Shilibulaho namba ndala ya enyiinga. Kamayindi kali tayari khurindwa kaba kali nende kameechi 13% no chini. [1] Shilibulaho kipimo? Khuluma kamayindi kamwe: kakomwe kali ngumu khandi kakhatula; kali nende kameechi kali nyorofu khandi kakamata ameno. [2]","steps":[{"title":"Yana kamayindi nga kali tayari","text":"Yana kamayindi nga kali tayari. Shilikala mu shamba tawe. [2]"},{"title":"Koma khu turubai ili bulayi","text":"Khura kamayindi khu turubai ili bulayi, mkeka no sakafu ya saruji. Shikakoma khu lowo butswa no lami tawe. Lowo nende obuafu bili nende ukungu kungayila mu kamayindi. [1][2]"},{"title":"Andala khandi kalukha","text":"Andala kamayindi mu tabaka ndala. Kalukha kamayindi buli saa ndala mu enjuba. Khu kamayindi kakobolwe, kalukha khandi khandi mu enyiinga. [1]"},{"title":"Kalinda efula, ebisolo nende umande","text":"Funikha kamayindi efula ningakhuba. Funikha no khingishe mu inzu mu eshiro nuku umande kulakama. Kalinda tsingokho, mbuli nende ndege. [1][2]"},{"title":"Pima kaba kakomwe","text":"Kholesa kipimo kia kameechi kaba unakho. Nende amakhono amasafi, khuluma kamayindi kamwe. Kamayindi kakomwe kali ngumu khandi kakhatula. Kali nende kameechi kali nyorofu khandi kakamata ameno. [2]"},{"title":"Shikakale nende kameechi ebise bingi","text":"Kaba kikhalanga enyiinga shingi khukhila 10 okhula 15 khu kamayindi okhutsa kameechi chini ya 18%, ukungu kungamera. [4] Koma khandi no saba musaada."},{"title":"Rinda kakomwe, kafungwe khandi juu ya lowo","text":"Rinda kamayindi kakomwe muno (13% no chini) butswa mu magunia amasafi kalekha yamo tawe (hermetic), nga magunia ma PICS, no mu silo sha chuma. Funga magunia bulayi. Mu Kenya, magunia ma hermetic kagalinda kamayindi okhula omwaka ndala. [1][3] Magunia ma hermetic shikakhola kamayindi kali nende kameechi kaba amaan tawe. [3] Khura magunia juu ya pallets sha mbao, shikakhura khu lowo tawe. Rinda shiandu shili bulayi, shikomwe, shili nende hewa khandi shialongosibwe. Tusa inzu ya khurinda okhula mita 1 khandi khura ebikembe bia chuma bia makani. [1][10] Rura kamayindi kakabotokhe, kakabeele nende biafu no kaki nende ukungu nibuli urinde. [2]"}],"tip":"Aflatoxin shingalolekha no shinganunka tawe. [2] Shilekha khulia no khusa kamayindi kali nende ukungu tawe. Koma kamayindi okhula 13% no chini, khandi kafunge mu gunia kalekha yamo tawe. [1][2]"},"tomato":{"eyebrow":"Enyanya","title":"Enyanya: shirinde handu ha baridi nende mu kivuli","lead":"Enyanya shiangabola haraka. Kholesa nende upole. Shirinde handu ha baridi, khu kivuli khandi kure nende enjuba.","quickLabel":"Enyanya shingakhala enyiinga shinga?","quickAnswer":"Enyanya eshikhulile ngumu shingakhala enyiinga 4 okhula 7 khu 13 okhula 15°C. [5]","quick":"FAO iboola nuku shino ni khu 13 okhula 15°C. Enyanya eshili girini eshikhulile shingakhala okhula wiki 2 khu 18 okhula 20°C, nokuba ebise bitoto mu bwoki bwa tropical. [5] Amashamba amangi shilibulaho handu ha baridi. Khukusa no khukabana enyanya eshikhulile haraka.","steps":[{"title":"Yana enyanya kare","text":"Yana enyanya kare kana mu bise bia baridi bia enyiinga. Shikure mu kivuli haraka. [6][7][8]"},{"title":"Yana mu bise bili bulayi","text":"Khu esoko eshi kure, yana enyanya eshili girini eshikhulile no eshi khwambila khukhala nyekundu. Khu esoko eshi pakhurwe, yana eshili pinki no nyekundu ngumu. Shikayane matunda kakali tayari tawe. [6][8]"},{"title":"Rura khu mesa ili bulayi","text":"Rura enyanya khu mesa ili bulayi, shitili khu lowo. Futa enyanya eshihinyitwe, eshipondiwe, eshipasuule no eshibole. Khura eshihinyitwe kure nende eshindi eshilayi. [6]"},{"title":"Khura mu kreti shingumu","text":"Kholesa kreti tsa plastiki eshili bulayi khandi shingumu. Shikholese magunia no neti nyekundu tawe; shikabindiila enyanya bulayi tawe. Khu esoko eshi pakhurwe no eshi tauni, shikure shingi khukhila kilo 20 okhula 25 mu kreti ya shamba tawe. Khu esoko eshi tauni, kholesa masanduku no tlei sha kilo 10 no chini. [5][6]"},{"title":"Shirinde handu ha baridi","text":"Khura kreti handu ha baridi, ha kivuli khandi hali nende hewa bulayi. Eshindu shia baridi shia makaa shingakhala shia musaada. Eshindu shia baridi eshilibulaho stima shikholesa hewa nende kameechi, shiti stima tawe. [7]"},{"title":"Lola buli enyiinga","text":"Lola kreti buli enyiinga. Khukusa no khukabana enyanya eshikhulile kwanza. Futa haraka enyanya eshibole nuku shilakone eshindi. [6]"}],"tip":"Kholesa kreti nende upole. Shikakale khu kreti tawe khandi shikayiwise. [6]"}},"strings":{"meta":{"title":"Mavuno — khukoma, khurinda nende khukabana khulia","desc":"Eshitabu shia bwiishila shilibulaho internet shia khukoma nende khurinda kamayindi nende enyanya, ebao ya pei shia esoko, nende ebao ya khukabana khulia. Khulwa abalimi ba kamayindi nende enyanya. Data ya khukona eya Kenya, Ethiopia nende Malawi."},"skip":"Shiila ku biandikwe","brandTagline":"Kamayindi nende enyanya · {country}","offlineReady":"Shiikho tayari shilibulaho internet","offline":"Shilibulaho internet","offlineBanner":"Shilibulaho internet. Mavuno ikali khukhola.","langGroup":"Rura lulimi","navGroup":"Ebikondo","nav":{"guide":"Khumanya","prices":"Pei","surplus":"Khulia","sources":"Ekhurulwa","home":"Enyumba","about":"Kuhusu","harvest":"Khweya"},"install":{"title":"Khura Mavuno khu simu yao","hint":"Mu menu ya kivinjari, nyeta “Kongera khu skrini ya kwanza”.","button":"Khura program","help":"Rinda program ino","installedTitle":"Mavuno shiikho tayari khu simu yao","installedHint":"Shifungule Mavuno khu skrini ya kwanza. Shikhola shilibulaho internet."},"guide":{"title":"Khukoma nende khurinda khulia","lead":"Amakhuwa amatoto khu kamayindi nende enyanya. Bulai buli namba yirura khu chanzo shiandikwe.","note":"Amakhuwa amatoto khu kamayindi nende enyanya. Bulai buli namba yirura khu chanzo shiandikwe. Mavuno ni kamayila butswa, shiti kalisia kamayila ka afisa wa amashamba tawe. Shilibulaho shilinji. Shilibulaho kuingia. Shilibulaho khufwatilia. Pei nende amaposti bikhalanga khu simu ino.","tipLabel":"Yitsukha","weather":"Mavuno shimanyile obwiire bwa wiki ino tawe. Lola likulu, uwekesa okhuboola khwa redio no reba afisa wa amashamba. Koma nende khweya olwa okhufwana nasho efula shirikwiita tawe.","where":"Kamayila kano karura khu: KALRO, IITA/Aflasafe, CIMMYT nende FAO. Nyeta namba walola chanzo.","sourcesBtn":"Lola ebikhurulwa","whereGlobal":"Kamayila kano karura khu: FAO. Lola Kuhusu."},"textSize":{"label":"Bunene bwa biandikwe","tap":"Nyeta khukalukha","changed":"Bunene bwa biandikwe: {size}","normal":"Kawaida","large":"Bikhongo","xlarge":"Bikhongo muno"},"sources":{"title":"Ebikhurulwa","lead":"Buli namba shiili mu Mavuno yirura khu ebikhurulwa bino. Linki shiingulanga dokumente shia kwanza, shingi mu Kizungu.","note":"Amadiira ka dokumente kali mu lulimi lwa kwanza. Namba shiandikwe “takriban” shili shia khukana buulamu.","open":"Ingula chanzo","cite":"Lola chanzo {n}"},"crops":{"maize":"Kamayindi","tomato":"Enyanya"},"units":{"kg":"Kilo 1","bag90":"Gunia ya kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Gunia ya kilo 50","bag100":"Gunia ya kilo 100"},"unitPrice":{"kg":"khu kilo 1","bag90":"khu gunia ya kilo 90","crate":"khu kreti","bucket":"khu ndoo","bag50":"khu gunia ya kilo 50","bag100":"khu gunia ya kilo 100"},"prices":{"title":"Ebao ya pei shia esoko","lead":"Andika pei shia uhewe no shia walipa. Lola ebisise bia pei shao mwene.","disclaimer":"Mavuno shimanyile pei ya lelo khu esoko yao tawe, kandi shilibulaho pei ya lelo tawe. Kadi ya WFP yolakha pei sha esoko khungongo shia tariki, shiti pei ya esoko yao tawe. Reba abasuubili, khandi andika shia uhewe no shia walipa. Ebiandikwe biao shiti shia serikali tawe.","formTitle":"Andika pei shia uhewe no shia walipa","cropLabel":"Rura khulia","unitLabel":"Pei ya shinga?","marketLabel":"Esina lya esoko","marketPh":"Khu ngero: Nakuru","priceLabel":"Pei mu {currency}","pricePh":"Khu ngero: 4500","unitHelp":"Kholesa eshindu shibosi buli shindu. Gunia ya kilo 90 nende ya kilo 50 shiti ndala tawe.","sizeLabel":"Bunene bwa kreti no ndoo (si lazima)","sizePh":"Khu ngero: kreti ndala kilo 20","sizeHelp":"Kholesa amakhuwa kakhwe. Shilibulaho khupima.","sizeShown":"Bunene: {size}","dateToggle":"Kalukha tariki (si lazima)","dateLabel":"Tariki","save":"Rinda pei","saved":"Pei shiirindwe khu simu ino.","updatedToday":"Pei ya esoko ino ikalukhiwe.","listTitle":"Ebisise bia pei shakho khu simu ino","emptyTitle":"Shilibulaho pei.","emptyBody":"Kongera pei ya kwanza khasi. Shikhalanga khu simu ino.","first":"Ne pei ndala tu ya esoko ino. Kongera pei ya enyiinga yindi walola kukalukhana.","up":"Ili juu {amount} khukhwama {date}","down":"Ili chini {amount} khukhwama {date}","same":"Shilibulaho kukalukhana khukhwama {date}","earlier":"Kwanza: {price} khu {date}","updated":"Khandikha shino: {date}","history":"Pei shia kwanza ({n})","hideHistory":"Fisa pei shia kwanza","delete":"Futa","confirmDelete":"Futa pei ino?","deleted":"Pei ifutwe.","errMarket":"Andika esina lya esoko.","errPrice":"Andika pei mu {currency}.","errPriceNumber":"Andika pei nende namba tu, nga 4500.","errPriceHigh":"Andika pei ili chini ya 1,000,000 {currency}.","errDate":"Andika tariki ili bulayi. Shingakhala ya mahinda ka kwiitsa.","savedFail":"Shilikhwelele khurinda khu simu ino. Obwiire bwa simu bungakhala bunyala khumala. Futa biandikwe bindi, khandi uleke khandi.","listNote":"Ni pei shia wandika khu simu ino butswa. Shitili shia serikali tawe.","mine":"Pei shakho","perKg":"Nga {price} khu kilo","refTitle":"Pei sha WFP sha khulolela (shiti sha esoko yao tawe)","refBadge":"WFP","refNote":"Pei sha esoko khungongo khukhwama mu khulola khwa WFP. Kadi yolakha olukhui lwa pei sha omwezi buli omwezi khu buli esoko nende amakalukha mu miezi 3 nende 12 nga data yinyala. Shino shiti pei sha abalimi tawe, shiti shia lelo tawe, kandi shiti shia esoko yao tawe.","refUpdated":"Tariki ya data ya WFP: {date}","refLine":"{market}: {kg} khu kilo (WFP: {orig} khu {origUnit})","refMaize":"Kamayindi (kakekha, kakomwe), esoko khungongo","refTomato":"Enyanya, esoko khungongo","refSource":"Chanzo: WFP khukhwama HDX (CC BY-IGO). Ni pei sha khulolela sha esoko khungongo butswa, shiti shia esoko yao no shia abalimi tawe.","refLink":"Yula data ya WFP khu HDX","refLatest":"{price} khu {unit}","refSeriesMeta":"Pei {n} sha buli omwezi, {from} okhula {to}","refShowSeries":"Lakha pei sha buli omwezi ({n})","refHideSeries":"Fisa pei sha buli omwezi","trend3":"Miezi 3: {change}","trend12":"Miezi 12: {change}","trendUp":"juu","trendDown":"chini","trendSame":"shilibulaho amakalukha","trendNone":"data shiyakwiilile tawe","trendFrom":"khukhwama {price} khu {date}","typeWholesale":"Esoko khungongo","typeRetail":"Rejareja","typeAggregate":"Kareta wa rejareja","refNoteAny":"Pei sha esoko sha WFP nende imbuka ya pei yalolekha khu buli esoko. Buli esoko shili nende olukhui lwa pei sha omwezi buli omwezi nende amakalukha mu miezi 3 nende 12 nga data yinyala. Shino shiti pei sha abalimi tawe, shiti shia lelo tawe, kandi shiti shia esoko yao tawe.","unitHelpGeneric":"Kholesa eshindu shibosi buli shindu. Ebipimo bibili bia gunia shiti ndala tawe.","refSourceAny":"Shianifwa: WFP khurula mu HDX (CC BY-IGO). Nishiindu shia esoko butswa, shikali bia shamba no bia esoko yakhwe tawe."},"surplus":{"title":"Ebao ya khukabana khulia","lead":"Andika khulia khuli khubakana nende shule, charity no jirani akhuyete.","note":"Shilikhulwa akaunti tawe. Mavuno shimanyile bakusi tawe, kandi shilolekha amaposti tawe. Aposti kakhalanga khu simu ino okhula wa katumile. Shilibulaho eshiitumwa nende bwangu tawe.","formTitle":"Andika khulia khuli khubakana","foodLabel":"Khulia shishi?","foodPh":"Khu ngero: enyanya","qtyLabel":"Shinga?","qtyPh":"Khu ngero: kreti 3","placeLabel":"Hena?","placePh":"Khu ngero: Kawangware","phoneLabel":"Namba ya simu","phonePh":"Khu ngero: 0712 345 678","phoneHelp":"Andu bakhalola namba ino nende okhuyeta no okhuruma SMS.","contactLabel":"Esina lya mundu (si lazima)","contactPh":"Khu ngero: Mary","pickupLabel":"Umwanya wa khutoola (si lazima)","pickupPh":"Khu ngero: lelo kabla ya 6 jioni","post":"Andika khulia","postedStatus":"Khulia khwiandikwe khu simu ino.","listTitle":"Khulia khwa khukabana","emptyTitle":"Shilikhala khulia khwiandikwe.","emptyBody":"Wa andika khulia, shikhalolekha khasi okhula wa shimanya nga shichukuliwe no wa shifuta.","emptyAvailableTitle":"Shilibulaho khulia rero.","emptyAvailableBody":"Khulia shichukuliwe shifiswe. Nyeta “Lola shichukuliwe” walole.","call":"Yeta","sms":"SMS","callAria":"Yeta {phone}","smsAria":"Ruma SMS khu {phone}","remove":"Futa","confirmRemove":"Futa posti ino?","removed":"Posti ifutwe.","postedOn":"Khandikwe {date}","contactLine":"Esina: {name}","pickupLine":"Khutoola: {time}","stillAvailable":"Ikali khuo","collectedBadge":"Shichukuliwe","markCollected":"Khola nga shichukuliwe","markAvailable":"Khola nga shikali khuo","markedCollected":"Shikholwe nga shichukuliwe. Shifiswe rero.","markedAvailable":"Shikholwe nga shikali khuo.","showCollected":"Lola shichukuliwe ({n})","hideCollected":"Fisa shichukuliwe ({n})","sharedTag":"Shikarumirwe khuwe","sharedBanner":"Shikarumirwe khuwe. Shili nende rangi ya bluu shirumirwe nende mundu yandi.","showForm":"Andika khulia khakho khuli khubakana","shareList":"Kabana orodha yosi","smsList":"Ruma orodha yosi nende SMS","shareHelp":"Ebikhamo bino bikabana khulia khuliwo butswa, shiti khulia khwachukulwa tawe. Aposti kakhalanga khu simu ino okhula wa katumile. Shilibulaho eshiitumwa nende bwangu tawe. Yesi yesi ali nende link no QR anyala khulola ennamba tsa simu.","shareCopied":"Linki ya orodha inakilwe. Irume khu mundu ukhwirikhira.","listTextCopied":"Orodha ya khulia inakilwe. Irume khu mundu ukhwirikhira.","shareFailed":"Shilikhwelele khukabana. Leka khandi.","nothingToShare":"Andika khulia kwanza.","nothingAvailable":"Shilibulaho khulia khwa khukabana.","imported":"Khulia shiongekwe khukhwaama khu orodha eyi kabirwe: {n}","importInvalid":"Linki ino ya orodha shili bulayi.","shareTitle":"Mavuno — khulia khwa khukabana","shareText":"Khulia khwa khukabana khu Mavuno:","smsIntro":"Khulia khwa khukabana khu Mavuno ({country}):","smsPostPrefix":"Mulembe, nabona posti yao khu Mavuno:","errFood":"Andika khulia.","errQty":"Andika shinga.","errPlace":"Andika hena.","errPhone":"Andika namba ya simu ili nende namba 7 okhula 15.","savedFail":"Shilikhwelele khurinda khu simu ino. Obwiire bwa simu bungakhala bunyala khumala. Futa biandikwe bindi, khandi uleke khandi.","copyList":"Kopia ujumbe wa orodha","whatsappList":"Tuma orodha yosi khu WhatsApp","copyPost":"Kopia ujumbe","whatsappPost":"Tuma khu WhatsApp"},"save":{"title":"Rinda program ino","lead":"Injira shibili shia khurinda Mavuno khu simu yao. Shiosi shikhola shilibulaho internet nibwa shifungulwe kwanza.","installTitle":"1. Khura Mavuno khu skrini ya kwanza","step1":"Ingula Mavuno mu Chrome khu simu yao.","step2":"Nyeta doti ndatu khu juu kwa munyekele.","step3":"Nyeta “Kongera khu skrini ya kwanza” no “Khura program”.","step4":"Nyeta “Khura” no “Kongera”. Alama ya Mavuno shikhalolekha khu skrini ya kwanza.","step5":"Shifungule khukhwaama khu skrini ya kwanza. Shikhola shilibulaho internet.","iphone":"Khu iPhone: nyeta Shiriki, khandi “Kongera khu skrini ya kwanza”.","fileTitle":"2. Rinda Mavuno nga faili khu simu yao","fileStep1":"Nyeta butoni ya kwanza ya download khasi khu faili ndala. Ni faili ndala ili nende program yosi.","fileStep2":"Shirinde mu Faili no Vipakuliwa. Shifuta tawe.","fileStep3":"Ingula faili. Simu ningakhureba, rura Chrome no kivinjari kindi.","fileStep4":"Mavuno shingulakha shilibulaho internet. Khukabana, ruma faili khu mundu yandi nende Bluetooth no WhatsApp.","downloadHtml":"Download Mavuno shilibulaho internet (faili ndala)","downloadApk":"Download program ya Android (APK)","apkHelp":"APK ni ya simu sha Android. Simu ningakhureba, ruhusa “Khura program shilia manyekhana” khu kivinjari chao. Faili ndala ili juu shikhola khu simu shingi.","fileNote":"Okholesa nakala ya faili ndala ya Mavuno. Shirinde mu Faili. Ruma faili ino khu mundu yandi.","back":"Doka khu Mavuno","open":"Kanga urinda program ino"},"common":{"storageError":"Shilikhwelele khurinda khu simu ino. Obwiire bwa simu bungakhala bunyala khumala. Futa biandikwe bindi, khandi uleke khandi.","close":"Funga"},"welcome":{"title":"Mulembe khu Mavuno","point1":"Koma nende urinde kamayindi nende enyanya bulayi.","point2":"Andika pei sha esoko walole kukalukhana.","point3":"Kabana khulia khuli khubakana nende andu bali karibu nawe.","choose":"Rura lulimi lwao","start":"Chaka khukholesa Mavuno","note":"Shilibulaho shilinji. Shikhola shilibulaho internet. Shilibulaho kuingia."},"langPicker":{"current":"Lulimi: {lang}. Nyeta khukalukha.","draft":"Rasimu","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu nende Soomaali ni rasimu. Mundu wamanyile lulimi luno shalole tawe."},"home":{"title":"Lelo","lead":"Amakhuwa katatu ka khulola lelo.","harvestTitle":"Khulia khakho: khurinda no khukusa?","harvestMaize":"Kamayindi: koma okhula 13% no chini. Shirinde nga kakomwe khandi kafungwe mu magunia kalekha yamo tawe (hermetic). Wa shilekha khukoma no khurinda bulayi, kusa rero.","harvestTomato":"Enyanya: eshikhulile shikhalanga enyiinga 4 okhula 7 khu 13–15°C. Wa shilekha khushirinda mu handu ha baridi, kusa no khukabana eshikhulile haraka.","openMaize":"Kamayila ka kamayindi","openTomato":"Kamayila ka enyanya","harvestSource":"Kamayila karura khu KALRO, IITA/Aflasafe, CIMMYT nende FAO. Lola Kuhusu.","priceTitle":"Pei ni shinga lelo?","priceUnknown":"Mavuno shimanyile pei ya lelo khu esoko yao tawe. Reba abasuubili, khandi andika shia uhewe no shia walipa.","recordPrice":"Andika pei","priceHistory":"Ebisise bia pei shakho","priceEmpty":"Shilibulaho pei yandikwe khu simu ino.","priceLine":"{crop}: {price} {unit} khu {market} ({date})","shareTitle":"Nanu anyala khukholesa khulia khuli khubakana?","shareBody":"Andika khulia khuli khubakana nuku shule, charity no jirani akhuyete.","postFood":"Andika khulia khuli khubakana","shareEmpty":"Shilibulaho khulia khuli khubakana khandikwe khu simu ino.","shareCount":"Khulia khwa khukabana rero: {n}","openHarvest":"Ebiandikwe bia khweya shakho","monthTitle":"Omwezi kuno mu {country}","monthSource":"Ebise bia efula: {met}. Pei: WFP khukhwama HDX.","monthLink":"Lola pei","monthData":"Data ya WFP ya bise bia hawele: {date}.","harvestSourceGlobal":"Kamayila karura khu FAO. Lola Kuhusu."},"about":{"title":"Kuhusu Mavuno","lead":"Mavuno ni kamayila ka bwiishila shilibulaho internet khulwa abalimi ba kamayindi nende enyanya. Ni kamayila butswa, shiti kalisia kamayila ka afisa wa amashamba tawe.","draftTitle":"Bwakhala bwa lulimi","draftNotice":"Lulimi luno ni rasimu. Mundu wamanyile lulimi luno shalole tawe. Amakhuwa kandi kangakhala kashihoyi. Wa shimanyile bulayi tawe, kholesa Kizungu no Kiswahili.","draftNoticeStd":"Kizungu nende Kiswahili bikwiilile. Gĩkũyũ, Dholuo, Kikamba, Lubukusu nende Soomaali ni rasimu shilindile mundu wamanyile lulimi.","limitsTitle":"Shinga shia Mavuno shimanyile tawe","limitPrice":"Pei ya lelo khu esoko yao. Reba abasuubili, khandi andika pei shia uhewe no shia walipa.","limitWeather":"Obwiire bwa wiki ino. Lola likulu, uwekesa okhuboola khwa redio no reba afisa wa amashamba asambuli okhukoma no khweya.","limitAflatoxin":"Aflatoxin mu kamayindi. Aflatoxin shingalolekha no shinganunka tawe. Shilekha khulia no khusa kamayindi kali nende ukungu tawe. Reba afisa wa amashamba.","limitPests":"Biafu nende obulembe bwa bimela. Reba afisa wa amashamba khu biakha biakani nende khu khukholesa biakani bulayi.","trustTitle":"Simu yao nende ifisili lyao","trustBody":"Mavuno shilibulaho shilinji. Shilibulaho kuingia. Shilibulaho matangazo. Shilibulaho khufwatilia. Shilibulaho ruhusa ya internet mu program ya Android tawe. Pei, amaposti, ebikhweya nende mipangilio bikhalanga khu simu ino.","pricesTitle":"Khu pei","pricesBody":"Kadi ya WFP yolakha pei sha esoko sha omwezi buli omwezi nende chanzo, ityahano nende imbuka ya pei yalolekha. Shiti pei sha abalimi no pei ya lelo khu esoko yao tawe. Pei yao mwene ni biandikwe biao khu simu ino.","noFeed":"Mavuno shilibulaho pei ya serikali ya lelo tawe. Andika pei shia uhewe no shia walipa.","sourcesTitle":"Kamayila kano karura khu","helpTitle":"Nyola musaada khukhwama khu serikali","helpLead":"Shino ni ennamba tsia serikali. Mavuno shiendesha laini shino tawe. Namba wa shilekha khukhola, yula ukurasa wa chanzo.","helpMinistry":"Kituo kia simu kia abalimi, shilibulaho shilinji: 0800 724 891. Jumatatu okhula Ijumaa, 8 asubuhi okhula 5 jioni. Imeli: info@kilimo.go.ke","helpKalro":"Kituo kia khubukula, shilibulaho shilinji: 0800 721 741. Nyeta: 0111010100. Imeli: info@kalro.org","helpCall":"Nyeta {number}","helpSource":"Yula ukurasa wa serikali"},"month":{"dry":"Januari nende Februari bili kati ya ebise biwili bia efula. Lola kamayindi kakurindwe kaba kali nende ukungu nende biafu. Koma kamayindi mu enjuba olwa efula shilindilwa tawe.","long":"Machi okhula Mei ni obwiire bwa efula enkhi. Efula shikhola khukoma okhuba shikali shangu tawe. Funikha bimela khandi lola likulu nibuli khweya no khukoma. Rinda kamayindi kakomwe bulayi butswa.","cool":"Juni okhula Septemba ebise bingi ni baridi khandi kakomwe. Amayala amandi kakhanyola efula. Lola likulu nibuli ukoma no khweya.","short":"Oktoba okhula Desemba ni obwiire bwa efula enjeru. Efula yingakhula obwiire bwosi. Lola likulu nibuli ukweya no khukoma. Rinda kamayindi kakomwe bulayi butswa.","etBega":"Oktoba okhula Januari ni ebise bia okhukoma bia Bega. Lola kamayindi kakurindwe kaba kali nende ukungu nende biafu. Amayala amandi ga kumusini nende kumusini-mashariki kakanyala okhunyola efula.","etBelg":"Februari okhula Mei ni ebise bia efula enjeru bia Belg. Lola likulu nibuli ukweya no khukoma. Rinda kamayindi kakomwe butswa.","etKiremt":"Juni okhula Septemba ni ebise bia efula enkhi bia Kiremt. Efula shikhola khukoma okhuba shikali shangu tawe. Funikha bimela khandi lola likulu nibuli ukweya no khukoma.","mwWet":"Oktoba okhula Aprili ni ebise bia efula enkhi. Efula yingakhula obwiire bwosi, khandi eshilekha khale ni Januari nende Februari. Lola likulu nibuli ukweya no khukoma.","mwDry":"Mei okhula Septemba ebise bingi ni kakomwe. Lola kamayindi kakurindwe kaba kali nende ukungu nende biafu. Koma kamayindi mu enjuba olwa efula shilindilwa tawe."},"share":{"postTitle":"Tuma khulia kuno khu bantu","staysOnPhone":"Aposti kao kakhalanga khu simu ino okhula wa katumile. Mavuno shituma shiosi khu lulwe tawe.","numbersPublic":"Yesi yesi ali nende link no QR anyala khulola ennamba tsa simu.","whatsapp":"Tuma khu WhatsApp","sms":"Tuma khu SMS","copy":"Kopia ujumbe","copied":"Ujumbe ukopiwe.","copyFailed":"Shilikhwelele khukopia tawe. Chagua amakhuwa khandi ukopie.","qrTitle":"Sikana khuyula orodha ino mu Mavuno","qrNote":"Khu simu indi, yula kamera no kiskana kia QR. Kinyala khuyula Mavuno nende orodha ino ya khulia.","qrAria":"Kode ya QR ya khuyula orodha ino ya khulia ya Mavuno","qrTooLong":"Orodha ino ni ndefu shinga khukila kode ndala ya QR. Kholesa link no kabana orodha.","postMessage":"Khulia khuli khubakana khu Mavuno ({country}): {food}, {qty}. Handu: {place}. Simu: {phone}. Yula orodha: {url}","openList":"Yula orodha:"},"harvest":{"title":"Khweya shakho","lead":"Andika shia weya nende shia ukhola khurinda. Bikhalanga khu simu ino.","formTitle":"Ongeza khweya","qtyLabel":"Bingi shinga","qtyPh":"Nga: 3","unitLabel":"Bingi shinga bishitirwa buti?","conditionLabel":"Kakomwe no njeru?","dry":"Kakomwe","fresh":"Njeru","dryHint":"Khu kamayindi, kakomwe ni kameechi 13% no chini. Khu enyanya, njeru ni bulayi.","save":"Rinda khweya","saved":"Khweya khurindiwe khu simu ino.","listTitle":"Ebiandikwe bia khweya shakho","emptyTitle":"Nabula ebiandikwe bia khweya.","emptyBody":"Ongeza khweya kwao juu. Mavuno inakhola orodha ya khurinda nende tariki.","recorded":"Khandikha: {date} · {condition}","kgTotal":"nga kilo {kg}","checklistTitle":"Orodha ya khurinda","due":"Tariki: {date}","doneCount":"{done} khu {total} bimalile","sellTitle":"Kusa rero no khurinda?","ownPrice":"Pei yao ya hawele ya {crop}: {price} {unit} khu {market} ({date}).","noOwn":"Shwandika pei ya {crop} khu simu ino tawe.","wfpLine":"WFP esoko khungongo khu {market}: {price} khu {unit} ({date}).","noWfp":"Shilibulaho pei ya khulolela ya WFP khu bimela bino tawe.","sellMaize":"Mavuno shingamanya pei ya kasecha no faida yao tawe. Kamayindi kaba kakomwe (13% no chini) khandi unyala khurinda kafungwe juu ya lowo, unyala khulinda khandi ulola pei. Kaba kali nende kameechi, kali nende ukungu no shulekha khurinda bulayi, kusa rero.","sellMaizeWet":"Wandika kamayindi kano nga kali njeru. Kakome okhula 13% no chini nibuli urinde, no kusa rero.","sellTomato":"Mavuno shingamanya pei ya kasecha no faida yao tawe. Wa unyala khurinda enyanya mu handu ha baridi, shikhalanga enyiinga 4 okhula 7. Wa shulekha khushirinda mu baridi no eshikhulile, kusa no kabana rero.","delete":"Futa","confirmDelete":"Futa ebiandikwe bino bia khweya?","deleted":"Ebiandikwe bia khweya bifutwe.","errQty":"Andika bingi shinga.","errQtyNumber":"Andika bingi shinga nende ennamba butswa, nga 3.","errQtyHigh":"Andika bingi shinga shisi khukila 100,000."},"check":{"maizeTarp":"Khura kamayindi khu turubai ili bulayi no mkeka, shiti khu lowo butswa tawe. Kalinda efula, umande nende ebisolo.","maizeTurn":"Andala kamayindi mu tabaka ndala. Kalukha buli saa mu enjuba. Kalukha kamayindi kakobolwe khandi khandi mu enyiinga.","maizeTest":"Pima kaba kakomwe: khuluma kamayindi kamwe. Kakomwe kali ngumu khandi kakhatula. Kali nende kameechi kali nyorofu khandi kakamata ameno. Khola buli enyiinga okhula wa kakome.","maizeLimit":"Kamayindi kaba kali nende kameechi okhutsa enyiinga 10 okhula 15, ukungu kungamera. Koma khandi no saba musaada.","maizeStore":"Nga kamayindi kali kakomwe (13% no chini), karinde kafungwe mu magunia amasafi kalekha yamo tawe (hermetic) nga PICS, juu ya pallets. Kalinda makani.","tomatoHarvest":"Yana mu bise bia baridi bia enyiinga. Rinda matunda mu kivuli khandi kure nende enjuba.","tomatoSort":"Rura matunda kakabole. Pakia mu kreti tsa plastiki eshili bulayi khandi shingumu. Shikholese magunia no neti nyekundu tawe.","tomatoStore":"Rinda matunda mu handu ha baridi (13–15°C wa unyala) khandi ulole buli enyiinga.","tomatoSell":"Enyanya eshikhulile shikhalanga enyiinga 4 okhula 7 khu 13–15°C. Kusa no kabana eshikhulile haraka wa shulekha khushirinda mu baridi."},"backup":{"title":"Rinda data shakho yosi","lead":"Kopia amakhuwa kano khurinda pei, amaposti, ebikhweya nende mipangilio yao. Kholesa kuyabukulwa khu simu mpya.","privacy":"Amakhuwa ka backup kali nende ennamba tsa simu yao nende ebiandikwe. Kabishe.","export":"Khola amakhuwa ka backup","copy":"Kopia amakhuwa ka backup","copied":"Amakhuwa ka backup kakopiwe.","import":"Leta amakhuwa ka backup","importPh":"Bandika amakhuwa kao ka backup kuno","exportPh":"Nyeta Khola amakhuwa ka backup walole backup yao kuno.","exportLabel":"Amakhuwa kao ka backup","importLabel":"Bandika amakhuwa ka backup","importOk":"Backup iletwe. Pei, amaposti, ebikhweya nende mipangilio bikobosibwe.","importErr":"Kano shiti amakhuwa ka backup ka Mavuno tawe. Shilibulaho eshilukha tawe.","storageErr":"Shilikhwelele khurinda backup khu simu ino. Obwiire bwa simu bungakhala bunyala khumala. Futa bindi khandi uleke khandi.","confirm":"Leta backup ino? Ilakalukha pei, amaposti, ebikhweya nende mipangilio khu simu ino."},"calendar":{"title":"Ebise bia efula mu {country} (khwa khukoma nende khweya)","long":"Efula enkhi: Machi okhula Mei. Efula shikhola khukoma okhuba shikali shangu tawe. Lola likulu nibuli ukweya no khukoma.","short":"Efula enjeru: Oktoba okhula Desemba. Lola likulu nibuli ukweya no khukoma. Rinda kamayindi kakomwe butswa.","other":"Ebisi bindi nga mbalari, Ziwa Victoria nende amayala ga magharibi kandi kakhanyola efula khu Juni okhula Agosti.","source":"Chanzo: Idara ya Obwiire bwa Likulu ya Kenya, Obwiire bwa Likulu mu Kenya 2023. Ni ebise bia buli omwaka, shiti utabiri wa wiki ino tawe.","sourceLink":"Yula ripoti ya KMD","et1":"Belg (efula enjeru): Februari okhula Mei. Lola likulu nibuli ukweya no khukoma.","et2":"Kiremt (efula enkhi): Juni okhula Septemba. Efula shikhola khukoma okhuba shikali shangu tawe. Funikha bimela khandi rinda kamayindi kakomwe butswa.","et3":"Bega (ebise bia okhukoma): Oktoba okhula Januari. Amayala amandi ga kumusini nende kumusini-mashariki kakanyola efula.","etSource":"Chanzo: Idara ya Obwiire bwa Likulu ya Ethiopia, Obwiire bwa Likulu 2023. Ni ebise bia buli omwaka, shiti utabiri wa wiki ino tawe.","etLink":"Yula ripoti ya EMI","mw1":"Efula enkhi: Oktoba okhula Aprili. Efula shingi shikwa Novemba okhula Aprili, khandi eshilekha khale ni Januari nende Februari.","mw2":"Ebise bia okhukoma: Mei okhula Septemba. Lola kamayindi kakurindwe kaba kali nende ukungu nende biafu.","mw3":"Efula yingakhala okhwambakha munyuma. Lola likulu nibuli ukweya no khukoma. Rinda kamayindi kakomwe butswa.","mwSource":"Chanzo: Idara ya Obwiire bwa Likulu ya Malawi, Obwiire bwa Likulu mu Malawi 2025. Ni ebise bia buli omwaka, shiti utabiri wa wiki ino tawe.","mwLink":"Yula ripoti ya DCCMS"},"region":{"country":"Enyika","selectLabel":"Lora enyika yao","title":"Enyika yao nende esoko yao","lead":"Lora enyika yao. Pei, ebise bia efula nende ennamba tsa serikali bikhoera okhulora kuno.","market":"Esoko yao (ni shikhalikhwa tawe)","marketPh":"Khu ngero: esoko yao ya okhuba","marketHelp":"Mavuno ikholesa shino okhukana esoko. Wanyala okhukalukha munyuma mu Kuhusu.","verified":"Data ya enyika yalolekha","noData":"Shilikhali data ya enyika yalolekha tawe","noDataBody":"Shilikhali data ya enyika yalolekha tawe. Andika pei yao mwene.","noDataSeason":"Shilikhali data ya enyika yalolekha tawe khulwe ebise bia efula mu {country}.","noDataContacts":"Shilikhali data ya enyika yalolekha tawe khulwe ennamba tsa serikali mu {country}.","aboutTitle":"Enyika nende esoko","aboutLead":"Pei, ebise bia efula, ennamba, esente nende ebipimo bikhoera enyika yao. Data ya enyika yalolekha yolekha butswa awo wekhwaloolela chanzo sha serikali.","saved":"Enyika yakalukha okhuba {country}.","guideNote":"Kamayila kano ka khurinda kali nende chanzo tsa FAO. Shika khu {country} butswa tawe.","guideWhere":"Kamayila kano karura khu: FAO. Lola Kuhusu.","checked":"Chanzo khalolekha: {date}."}}};

EXTRA_PACKS.so = {"months":["Jan","Feb","Mar","Abr","May","Jun","Jul","Ago","Seb","Okt","Nof","Dis"],"sources":["Qoyaanka kaydinta 13%; qabooska hal lakab ku shiraac oo saacad kasta rog; pallets ku kaydi; kiishash hermetic waxaa ka mid ah PICS; bakhaarka 1 m sare u qaad oo bir celisa jiirka ku xir.","Aflatoxin waa sun ay soo saaraan caaryada (Aspergillus flavus). Lama arki karo lamana urin karo. Galley ilaa 13% ka hooseeya qallaji; ciidda qaawan ha ku qallajin; qabooska dhaawacan iyo caaryaysan ka saar; pallets ku kaydi.","Tijaabo Kenya ah oo Kiboko (2017–2018), kiishash hermetic oo si fiican loo xiray waxay ka hortageen lumista galley ilaa sannad. Kiishash hermetic kama dhigaan galley qoyan mid ammaan ah: marka hore qallaji.","Haddii in ka badan 10 ilaa 15 maalmood u qaato si qoyaanka galley 18% ka hooseeyo, caaryo ayaa ka soo bixin karta.","Yaanyada bisil ee adag waxay sii jiraan 4 ilaa 7 maalmood heerkulka 13–15°C. Yaanyada cagaaran ee bislaatay waxay sii jiraan ilaa 2 toddobaad heerkulka 18–20°C, laakiin waqti gaaban kulaylka kulul. Sanduuqa beerta in ka badan 20 ilaa 25 kg ma qaato; suuqyada magaalada isticmaal sanduuqyo ama tray 10 kg ama ka yar.","Sanduuqyo plastic adag isticmaal. Kiishash plastic iyo shabaag cas ma ilaaliyaan yaanyada si ku filan. Marxaladda saxda ah ka goosta, isla markiiba hadh ku hay, miis nadiif ah ku kala sooc, meel qabow ku hay.","Subax hore goosta; midhaha meel qabow, hadh leh oo hawo leh ku hay; qaboojiyaha dhuxusha iyo kan tamar-la'aan ayaa caawin kara; sanduuqyo plastic ku xir.","Marxaladda goosashada waxay ku xidhan tahay suuqa iyo masaafada; subax hore goosta; meel qabow, hadh leh oo hawo leh ku hay; sanduuqyo nadiif ah oo hawo leh ku xir.","Daraasad hordhac ah oo 319 beeraley ah bariga hoose ee Kenya: 80.8% waxay galley qallajiyeen in ka badan 6 maalmood; 39.5% waxay galley ku iibiyeen beerta ka hor goosashada. Lama hubin.","Bakhaarka had iyo jeer nadiif oo dayactiran. Bakhaarka ama pallets sagxadda ka sare u qaad oo bir celisa jiirka isticmaal. Haddii aad kartid bisad ku hay. Xir nusqadaha iyo daloollada ay jiirku ka galaan."],"guide":{"maize":{"eyebrow":"Galley","title":"Galley: si fiican u qallaji, ka dibna kaydi","lead":"Caaryadu waxay ka soo bixi kartaa galley qoyan ama dhaawacan, waxayna soo saari kartaa sun la yiraahdo aflatoxin. Aflatoxin lama arki karo lamana urin karo. Galley u qallaji 13% qoyaanku ama ka yar ka hor inta aadan kaydin.","quickLabel":"Immisa maalmood ayaa galley lagu qallajiyaa?","quickAnswer":"Daraasad 2026 ah oo beeraleyda Kenya ah, 80.8% waxay galley qallajiyeen in ka badan 6 maalmood. [9]","quick":"Waqtiga qallajinta wuxuu ku beddelmaa cimilada iyo qoyaanka galley. Ma jiro maalmo go'an. Galley wuu diyaar u yahay kaydinta marka qoyaanku 13% ama ka yar yahay. [1] Miisaan ma hayso? Midho qaniinyo: galley qallalan waa adag yahay oo wuxuu ku jabaa dhawaaq fiiqan; kan qoyan waa jilicsan yahay oo ilkaha ku dheggan. [2]","steps":[{"title":"Goosta marka uu bislaado","text":"Goosta galley marka uu bislaado. Ha uga tagin beerta. [2]"},{"title":"Shiraac nadiif ah ku qallaji","text":"Galley saar shiraac nadiif ah, katiinad ama sagxad siminti ah. Waligaa ha ku qallajin ciidda qaawan ama laamiga. Ciidda iyo wasakhda waxaa ku jira caaryo oo galleyga gala. [1][2]"},{"title":"Si khafiif ah u fidi oo u rog","text":"Qabooska hal lakab ku fidi. Qorraxda qabooska u rog qiyaastii saacad kasta. Hadhuudhka la jebiyay, maalintii dhowr jeer u rog. [1]"},{"title":"Roobka, xayawaanka iyo sayaxa ka ilaali","text":"Haddii roob da'o, galley dabool. Habeenkii dabool ama gudaha u keen si sayaxu uusan u qoyin. Digaag, riyo iyo shimbiro ka fogee. [1][2]"},{"title":"Hubi haddii uu qallalan yahay","text":"Haddii aad haysato miisaan qoyaanka isticmaal. Gacmo nadiif ah, midho qaniinyo. Galley qallalan waa adag yahay oo wuxuu ku jabaa dhawaaq fiiqan. Kan qoyan waa jilicsan yahay oo ilkaha ku dheggan. [2]"},{"title":"Ha u oggolayn inuu qoyan sii jiito","text":"Haddii in ka badan 10 ilaa 15 maalmood u qaato si qoyaanka galley 18% ka hooseeyo, caaryo ayaa ka soo bixin karta. [4] Si dheeraad ah u qallaji ama caawimaad weydiiso."},{"title":"Si qallalan, xiran oo sagxadda ka sarreeya u kaydi","text":"Kaliya ku kaydi galley si buuxda u qallalan (13% ama ka yar) kiishash nadiif ah oo aan hawo u gudbin (hermetic), sida kiishash PICS, ama silo bir ah. Si fiican u xir kiishasha. Tijaabo Kenya ah, kiishash hermetic waxay ka hortageen lumista galley ilaa sannad. [1][3] Kiishash hermetic kama dhigaan galley qoyan mid ammaan ah. [3] Kiishasha saar pallets alwaax ah, ha saarin sagxadda. Bakhaarka ha ahaado mid nadiif ah, qallalan, hawo leh oo la dayactiray. Sare u qaad bakhaarka ugu yaraan 1 m oo ku xir bir bir ah oo jiirka ka celisa. [1][10] Ka saar qabooska jaban, kan cayayaanka dhaawacay ama caaryaysan ka hor inta aadan kaydin. [2]"}],"tip":"Aflatoxin lama arki karo lamana urin karo. [2] Ha cunin hana iibin galley caaryaysan ama urta xun leh. Galley u qallaji 13% ama ka yar, ka dibna ku xir kiish aan hawo u gudbin. [1][2]"},"tomato":{"eyebrow":"Yaanyo","title":"Yaanyo: qabow oo hadh ku hay","lead":"Yaanyadu si dhakhso ah ayay u xumaadaan. Si tartiib ah u qabta. Meel qabow, hadh leh oo qorraxdu gaadhi karin ku hay.","quickLabel":"Yaanyadu immisa maalmood ayay sii jiraan?","quickAnswer":"Yaanyada bisil ee adag waxay sii jiraan 4 ilaa 7 maalmood heerkulka 13 ilaa 15°C. [5]","quick":"FAO waxay tani u sheegtay 13 ilaa 15°C. Yaanyada cagaaran ee bislaatay waxay sii jiri karaan ilaa 2 toddobaad heerkulka 18 ilaa 20°C, laakiin waqti gaaban kulaylka kulul ee kulaylaha. [5] Beero badan ma laha bakhaar qabow. Yaanyada bisil si dhakhso ah u iibi ama u wadaag.","steps":[{"title":"Subax hore goosta","text":"Subax hore ama waqtiga qabow ee maalinta yaanyada goosta. Isla markiiba hadh ku hay. [6][7][8]"},{"title":"Marxaladda saxda ah ka goosta","text":"Suuqa fog, yaanyo cagaaran oo si buuxda u bislaatay ama kuwa casaan noqonaya goosta. Suuqa dhow, kuwa casaan khafiif ah ama casaan adag goosta. Midho aan bislaan ha goosin. [6][8]"},{"title":"Miis nadiif ah ku kala sooc","text":"Yaanyada miis nadiif ah ku kala sooc, kuma kala sooc ciidda. Midhaha la jaray, la burbursaday, dillaacsan ama qudhun ah ka saar. Midhaha xun midhaha wanaagsan ka fogee. [6]"},{"title":"Sanduuqyo adag ku xir","text":"Sanduuqyo plastic nadiif ah oo adag isticmaal. Kiishash ama shabaag cas ha isticmaalin; ma ilaaliyaan yaanyada si ku filan. Suuqa deegaanka ama magaalada, sanduuqa beerta ha ka buuxin in ka badan 20 ilaa 25 kg. Suuqyada magaalada, isticmaal sanduuqyo ama tray 10 kg ama ka yar. [5][6]"},{"title":"Qabow ku hay","text":"Sanduuqyada meel qabow, hadh leh oo hawo dhaqaaqdo ku hay. Qaboojiyaha dhuxusha ayaa caawin kara. Qaboojiyaha tamar-la'aan wuxuu isticmaalaa hawo iyo biyo, ma isticmaalo koronto. [7]"},{"title":"Maalin kasta hubi","text":"Sanduuqyada maalin kasta hubi. Yaanyada bisil marka hore iibi ama wadaag. Midhaha qudhun ah isla markiiba ka saar si aysan kuwa kale u kharribin. [6]"}],"tip":"Sanduuqyada si tartiib ah u qabta. Ha kor fadhiisan ama ha tuurin. [6]"}},"strings":{"meta":{"title":"Mavuno — qallaji, kaydi oo wadaag cunto","desc":"Hanuunin bila internet oo lacag la'aan ah oo ku saabsan qallajinta iyo kaydinta galley iyo yaanyo, loox qiimaha suuqa, iyo loox cunto dheeraad ah. Beeraleyda galley iyo yaanyo. Xogta maxalliga ah ee la hubiyay ee Kenya, Itoobiya iyo Malawi."},"skip":"U gudub nuxurka","brandTagline":"Galley iyo yaanyo · {country}","offlineReady":"Diyaar u ah internet la'aan","offline":"Internet ma jiro","offlineBanner":"Internet ma jiro. Mavuno way sii shaqeynaysaa.","langGroup":"Dooro luuqadda","navGroup":"Qeybaha","nav":{"guide":"Hanuunin","prices":"Qiimaha","surplus":"Dheeraad","sources":"Tixraacyo","home":"Guriga","about":"Ku saabsan","harvest":"Dalag"},"install":{"title":"Ku rakib Mavuno taleefankaaga","hint":"Menu-ga biraawsarka, taabo “Ku dar bogga hore”.","button":"Rakib abka","help":"Kaydi abkan","installedTitle":"Mavuno diyaar ayuu ku yahay taleefankaaga","installedHint":"Ka fur Mavuno bogga hore. Wuxuu shaqeeyaa internet la'aan."},"guide":{"title":"Qallaji oo kaydi cunto","lead":"Tallaabooyin fudud oo galley iyo yaanyo ah. Nambar kastaa wuxuu ka yimid il la diiwaangeliyay.","note":"Tallaabooyin fudud oo galley iyo yaanyo ah. Nambar kastaa wuxuu ka yimid il la diiwaangeliyay. Mavuno waa hanuunin oo keliya, ma aha beddelka talada sarkaalka beeraha. Waa bilaash. Galitaan ma jiro. Raadraac ma jiro. Qiimaha iyo qoraalladu waxay ku sii jiraan taleefankan.","tipLabel":"Xusuuso","weather":"Mavuno ma oga cimilada toddobaadkan. Fiiri cirka, dhageyso saadaasha raadiyaha ama weydii sarkaalka beeraha. Qallaji oo goosta oo kaliya marka roob aan la filaynin.","where":"Talooyinkani waxay ka yimaadeen: KALRO, IITA/Aflasafe, CIMMYT iyo FAO. Taabo nambar si aad u aragto tixraaca.","sourcesBtn":"Arag tixraacyada","whereGlobal":"Talooyinkani waxay ka yimaadeen: FAO. Arag Ku saabsan."},"textSize":{"label":"Cabbirka qoraalka","tap":"Taabo si aad u beddesho","changed":"Cabbirka qoraalka: {size}","normal":"Caadi","large":"Weyn","xlarge":"Aad u weyn"},"sources":{"title":"Tixraacyo","lead":"Nambar kasta oo Mavuno ku jira wuxuu ka yimid tixraacyadan. Xiriiriyeyaashu waxay furan dukumentiyada asalka ah, oo badankood Ingiriisi ku qoran.","note":"Cinwaannada waxay ku sii jiraan luuqaddooda asalka ah. Tirooyinka lagu calaamadeeyay “qiyaas” waa la soo koobay.","open":"Fur tixraaca","cite":"Arag tixraaca {n}"},"crops":{"maize":"Galley","tomato":"Yaanyo"},"units":{"kg":"1 kg","bag90":"Kiish 90 kg","crate":"1 sanduuq","bucket":"1 baaldi","bag50":"Kiish 50 kg","bag100":"Kiish 100 kg"},"unitPrice":{"kg":"1 kg","bag90":"kiish 90 kg","crate":"sanduuq","bucket":"baaldi","bag50":"kiish 50 kg","bag100":"kiish 100 kg"},"prices":{"title":"Loox qiimaha suuqa","lead":"Qor qiimaha laguu soo bandhigay ama aad bixisay. Arag taariikhda qiimahaaga.","disclaimer":"Mavuno ma oga qiimaha maanta suuqaaga, mana laha xog qiimo oo toos ah. Kaadhka WFP wuxuu muujinayaa qiimaha jumlada ee taariikh leh iyo isbeddelka, ma aha qiimaha suuqaaga. Weydii ganacsatada, ka dibna qor wixii laguu soo bandhigay ama aad bixisay. Qiimahaaga ma aha qiimo rasmi ah.","formTitle":"Qor qiimaha laguu soo bandhigay ama aad bixisay","cropLabel":"Dooro cunto","unitLabel":"Qiimaha xaddiga intee le'eg?","marketLabel":"Magaca suuqa","marketPh":"Tusaale: Nakuru","priceLabel":"Qiimaha {currency}","pricePh":"Tusaale: 4500","unitHelp":"Marka kasta isticmaal halbeeg isku mid ah. Kiish 90 kg iyo kiish 50 kg isku mid ma aha.","sizeLabel":"Cabbirka sanduuqa ama baaldiga (ikhtiyaari)","sizePh":"Tusaale: hal sanduuq oo qiyaastii 20 kg ah","sizeHelp":"Isticmaal erayadaada. Miisaamin ma loo baahna.","sizeShown":"Cabbir: {size}","dateToggle":"Beddel taariikhda (ikhtiyaari)","dateLabel":"Taariikhda","save":"Kaydi qiimaha","saved":"Qiimaha waa la kaydiyay taleefankan.","updatedToday":"Qiimaha suuqan waa la cusboonaysiiyay.","listTitle":"Taariikhda qiimahayga taleefankan","emptyTitle":"Weli qiimo ma jiro.","emptyBody":"Ku dar qiimaha ugu horreeya kor. Wuxuu ku sii jiraa taleefankan.","first":"Kani waa qiimaha kaliya ee suuqan ilaa hadda. Ku dar qiimo maalin kale si aad u aragto isbeddelka.","up":"Kor {amount} tan iyo {date}","down":"Hoos {amount} tan iyo {date}","same":"Isbeddel ma jiro tan iyo {date}","earlier":"Hore: {price} {date}","updated":"Waxaad qortay: {date}","history":"Qiimihii hore ({n})","hideHistory":"Qari qiimihii hore","delete":"Tirtir","confirmDelete":"Tirtir qiimahan?","deleted":"Qiimaha waa la tirtiray.","errMarket":"Qor magaca suuqa.","errPrice":"Qor qiimaha {currency}.","errPriceNumber":"Qor qiimo tirooyin oo keliya, sida 4500.","errPriceHigh":"Qor qiimo ka hooseeya 1,000,000 {currency}.","errDate":"Qor taariikh sax ah. Ma noqon karto mustaqbalka.","savedFail":"Lama kaydin karin taleefankan. Kaydka taleefanku wuu buuxsamay karaa. Xoogaa meel bannaan samee, ka dibna isku day mar kale.","listNote":"Kaliya qiimaha aad adigu qortay. Ma aha qiimo rasmi ah.","mine":"Qiimahayga","perKg":"Qiyaastii {price} kg kasta","refTitle":"Qiimaha tixraaca WFP (ma aha kan suuqaaga)","refBadge":"WFP","refNote":"Qiimaha jumlada ee suuqyada laga helay la socodka suuqa WFP. Kaadhku wuxuu muujinayaa taxane dhab ah oo qiimo bille ah suuq kasta iyo isbeddelka 3 iyo 12 bilood marka xogtu oggolaato. Kuwani ma aha qiimaha beeraleyda, ma aha kan maanta, mana aha suuqaaga.","refUpdated":"Taariikhda xogta WFP: {date}","refLine":"{market}: {kg} kg kasta (WFP: {orig} {origUnit} kasta)","refMaize":"Galley (cad, qallalan), jumlad","refTomato":"Yaanyo, jumlad","refSource":"Isha: WFP iyada oo maraysa HDX (CC BY-IGO). Tixraac jumlad oo keliya, ma aha kan suuqaaga ama beeraleyda.","refLink":"Fur xogta WFP ee HDX","refLatest":"{price} {unit} kasta","refSeriesMeta":"Qiimayaal {n} oo bille ah, {from} ilaa {to}","refShowSeries":"Muuji qiimaha bille ({n})","refHideSeries":"Qari qiimaha bille","trend3":"3 bilood: {change}","trend12":"12 bilood: {change}","trendUp":"kor","trendDown":"hoos","trendSame":"isbeddel ma jiro","trendNone":"xog ku filan ma jirto","trendFrom":"laga bilaabo {price} {date}","typeWholesale":"Jumlad","typeRetail":"Tafaariiq","typeAggregate":"Celceliska tafaariiqda","refNoteAny":"Qiimaha suuqa WFP oo ay la socoto nooca qiimaha ee lagu muujiyay suuq kasta. Suuq kastaa wuxuu leeyahay taxane dhab ah oo qiimo bille ah iyo isbeddelka 3 iyo 12 bilood marka xogtu oggolaato. Kuwani ma aha qiimaha beeraleyda, ma aha kan maanta, mana aha suuqaaga.","unitHelpGeneric":"Marka kasta isticmaal halbeeg isku mid ah. Cabbirrada kala duwan ee kiishashka isku mid ma aha.","refSourceAny":"Ilo: WFP iyada oo HDX (CC BY-IGO). Tixraac suuq oo keliya, ma aha qiimaha beerta ama kan deegaankaaga."},"surplus":{"title":"Loox cunto dheeraad ah","lead":"Ku dheji cunto dheeraad ah si dugsi, hay'ad ama deris uu ku soo waco.","note":"Akoon ma loo baahna. Mavuno ma raadiso macaamiil mana hubiso qoraallada. Qoraal wuxuu ku sii jiraa taleefankan ilaa aad adigu dirto. Waxna si otomaatig ah lama diro.","formTitle":"Ku dheji cunto dheeraad ah","foodLabel":"Cunto noocee ah?","foodPh":"Tusaale: yaanyo","qtyLabel":"Intee le'eg?","qtyPh":"Tusaale: 3 sanduuq","placeLabel":"Xaggee?","placePh":"Tusaale: Kawangware","phoneLabel":"Lambarka taleefanka","phonePh":"Tusaale: 0712 345 678","phoneHelp":"Dadku waxay arki doonaan lambarkan waxayna ku soo wacaan ama SMS u diraan.","contactLabel":"Magaca qofka (ikhtiyaari)","contactPh":"Tusaale: Mary","pickupLabel":"Waqtiga qaadista (ikhtiyaari)","pickupPh":"Tusaale: maanta 6 galabnimo ka hor","post":"Dheji cuntada","postedStatus":"Cuntada waa la dhejiyay taleefankan.","listTitle":"Cunto la wadaago","emptyTitle":"Weli cunto lama dhejin.","emptyBody":"Marka aad dhejiso cunto, waxay halkan ka muuqanaysaa ilaa aad calaamadeyso qaadasho ama aad tirtirto.","emptyAvailableTitle":"Hadda cunto ma jirto.","emptyAvailableBody":"Cuntada la qaaday waa qarsoon tahay. Taabo “Muuji la qaaday” si aad u aragto.","call":"Wac","sms":"SMS","callAria":"Wac {phone}","smsAria":"U dir SMS {phone}","remove":"Ka saar","confirmRemove":"Ka saar qoraalkan?","removed":"Qoraalka waa la saaray.","postedOn":"La dhejiyay {date}","contactLine":"Magaca: {name}","pickupLine":"Qaadista: {time}","stillAvailable":"Weli waa la heli karaa","collectedBadge":"La qaaday","markCollected":"Calaamadee la qaaday","markAvailable":"Calaamadee weli la heli karaa","markedCollected":"Waxaa loo calaamadeeyay la qaaday. Hadda waa qarsoon tahay.","markedAvailable":"Waxaa loo calaamadeeyay weli la heli karaa.","showCollected":"Muuji la qaaday ({n})","hideCollected":"Qari la qaaday ({n})","sharedTag":"Waa laguula wadaagay","sharedBanner":"Waa laguula wadaagay. Qoraallada sumadda buluugga leh waxaa ka yimid qof kale.","showForm":"Dheji cuntadaada dheeraadka ah","shareList":"Wadaag liiska oo dhan","smsList":"Liiska oo dhan SMS ku dir","shareHelp":"Kuwani waxay wadaagaan kaliya cunto la heli karo, ma aha cunto la qaatay. Qoraal wuxuu ku sii jiraa taleefankan ilaa aad dirto. Waxna si otomaatig ah lama diro. Qof kasta oo haysta link ama koodhka QR wuxuu arki karaa lambarrada taleefanka.","shareCopied":"Xiriiriyaha liiska waa la koobiyeeyay. U dir qof aad aaminsan tahay.","listTextCopied":"Liiska cuntada waa la koobiyeeyay. U dir qof aad aaminsan tahay.","shareFailed":"Lama wadaagi karin. Isku day mar kale.","nothingToShare":"Marka hore dheji cunto.","nothingAvailable":"Ma jirto cunto la heli karo oo la wadaago.","imported":"Qoraallo cunto ah oo laga soo daray liis la wadaagay: {n}","importInvalid":"Xiriiriyahan liiska ma saxna.","shareTitle":"Mavuno — cunto la wadaago","shareText":"Cunto la wadaago Mavuno:","smsIntro":"Cunto la wadaago Mavuno ({country}):","smsPostPrefix":"Salaan, waxaan arkay qoraalkaaga Mavuno:","errFood":"Qor cuntada.","errQty":"Qor xaddiga.","errPlace":"Qor goobta.","errPhone":"Qor lambar taleefan oo leh 7 ilaa 15 tiro.","savedFail":"Lama kaydin karin taleefankan. Kaydka taleefanku wuu buuxsamay karaa. Xoogaa meel bannaan samee, ka dibna isku day mar kale.","copyList":"Koobi farriinta liiska","whatsappList":"Dir liiska oo dhan WhatsApp","copyPost":"Koobi farriinta","whatsappPost":"Dir WhatsApp"},"save":{"title":"Kaydi abkan","lead":"Laba siyaabood oo Mavuno taleefankaaga ku hayso. Labaduba waxay shaqeeyaan internet la'aan marka hore la furay.","installTitle":"1. Ku dar Mavuno bogga hore","step1":"Ka fur Mavuno Chrome taleefankaaga.","step2":"Taabo saddexda dhibcood ee karaanka sare ee midig.","step3":"Taabo “Ku dar bogga hore” ama “Rakib abka”.","step4":"Taabo “Rakib” ama “Ku dar”. Calaamada Mavuno waxay ka muuqan doontaa bogga hore.","step5":"Ka fur bogga hore. Wuxuu shaqeeyaa internet la'aan.","iphone":"iPhone: taabo Share, ka dibna “Ku dar bogga hore”.","fileTitle":"2. Mavuno u hayso fayl ahaan taleefankaaga","fileStep1":"Taabo badhanka ugu horreeya ee hoos ku yaal si aad u hesho nooca fayl keli ah. Waa fayl keli ah oo abka oo dhan ku jiro.","fileStep2":"Ku kaydi Faylasha ama Downloads. Ha tirtirin.","fileStep3":"Fur faylka. Haddii taleefanku ku weydiiyo, dooro Chrome ama biraawsar kale.","fileStep4":"Mavuno wuxuu u furmaa internet la'aan. Si aad u wadaagto, faylka u dir qof kale Bluetooth ama WhatsApp.","downloadHtml":"Soo dejiso Mavuno offline (fayl keli ah)","downloadApk":"Soo dejiso abka Android (APK)","apkHelp":"APK waa taleefannada Android. Haddii taleefanku ku weydiiyo, u oggolow “Rakib ab aan la aqoon” biraawsarkaaga. Nooca fayl keli ah ee kor ku yaal wuxuu ka shaqeeyaa taleefanno badan.","fileNote":"Waxaad isticmaalaysaa nuqul fayl keli ah oo Mavuno ah. Faylkan ku hayso Faylasha. Faylkan la mid ah u dir qof kale.","back":"Ku noqo Mavuno","open":"Sida abkan loo kaydiyo"},"common":{"storageError":"Lama kaydin karin taleefankan. Kaydka taleefanku wuu buuxsamay karaa. Xoogaa meel bannaan samee, ka dibna isku day mar kale.","close":"Xir"},"welcome":{"title":"Ku soo dhawoow Mavuno","point1":"Galley iyo yaanyo si fiican u qallaji oo u kaydi.","point2":"Qor qiimaha suuqa oo arag isbeddelka.","point3":"Cunto dheeraad ah la wadaag dadka ku dhow.","choose":"Dooro luuqaddaada","start":"Ka bilow Mavuno","note":"Bilaash. Wuxuu shaqeeyaa offline. Galitaan ma jiro."},"langPicker":{"current":"Luuqad: {lang}. Taabo si aad u beddesho.","draft":"Hordhac","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu iyo Soomaali waa qoraal hordhac. Qof luuqaddaas yaqaan ma hubin weli."},"home":{"title":"Maanta","lead":"Saddex shay oo maanta la eego.","harvestTitle":"Dalaggayga: kaydi mise iibi?","harvestMaize":"Galley: qallaji ilaa 13% qoyaanku ama ka yar. Ku kaydi isagoo qallalan oo kuxiran kiishash aan hawo u gudbin (hermetic). Haddii aadan si ammaan ah u qallajin karin ama u kaydin karin, hadda iibi.","harvestTomato":"Yaanyo: midhaha bisil waxay sii jiraan 4 ilaa 7 maalmood heerkulka 13–15°C. Haddii aadan meel qabow ku haysan karin, midhaha bisil si dhakhso ah u iibi ama u wadaag.","openMaize":"Hanuuninta galley","openTomato":"Hanuuninta yaanyo","harvestSource":"Talo ka timid KALRO, IITA/Aflasafe, CIMMYT iyo FAO. Arag Ku saabsan.","priceTitle":"Qiimaha maanta waa intee?","priceUnknown":"Mavuno ma oga qiimaha maanta suuqaaga. Weydii ganacsatada, ka dibna qor wixii laguu soo bandhigay ama aad bixisay.","recordPrice":"Qor qiime","priceHistory":"Taariikhda qiimahayga","priceEmpty":"Weli qiimo lama qorin taleefankan.","priceLine":"{crop}: {price} {unit} suuqa {market} ({date})","shareTitle":"Yaa isticmaali kara cunto dheeraad ah?","shareBody":"Ku dheji cunto dheeraad ah si dugsi, hay'ad ama deris uu ku soo waco.","postFood":"Dheji cunto dheeraad ah","shareEmpty":"Weli cunto dheeraad ah lama dhejin taleefankan.","shareCount":"Cunto hadda la wadaagi karo: {n}","openHarvest":"Diiwaanka dalaggayga","monthTitle":"Bishan gudaheeda {country}","monthSource":"Xilliyada roobka: {met}. Qiimaha: WFP iyada oo maraysa HDX.","monthLink":"Arag qiimaha","monthData":"Xogta ugu dambeysay ee WFP: {date}.","harvestSourceGlobal":"Talo ka timid FAO. Arag Ku saabsan."},"about":{"title":"Ku saabsan Mavuno","lead":"Mavuno waa hanuunin bilaash oo offline ah oo loogu talagalay beeraleyda galley iyo yaanyo. Waa hanuunin, ma aha beddelka talada sarkaalka beeraha.","draftTitle":"Xaaladda luuqadda","draftNotice":"Luuqaddan waa tarjumaad qoraal hordhac ah. Qof ku hadla luuqaddaas ma hubin weli. Erayada qaarkood way khaldami karaan. Haddii wax aan caddayn, isticmaal Ingiriisi ama Kiswahili.","draftNoticeStd":"Ingiriisi iyo Kiswahili waa dhamaystiran yihiin. Gĩkũyũ, Dholuo, Kikamba, Lubukusu iyo Soomaali waa qoraal hordhac sugaya qof luuqaddaas yaqaan.","limitsTitle":"Waxyaabaha Mavuno aysan ogaan karin","limitPrice":"Qiimaha maanta suuqaaga. Weydii ganacsatada, ka dibna qor qiimaha laguu soo bandhigay ama aad bixisay.","limitWeather":"Cimilada toddobaadkan. Fiiri cirka, dhageyso saadaasha raadiyaha ama weydii sarkaalka beeraha ka hor inta aadan qallajin ama goosan.","limitAflatoxin":"Aflatoxin galley ku jira. Aflatoxin lama arki karo lamana urin karo. Ha cunin hana iibin galley caaryaysan. Weydii sarkaalka beeraha.","limitPests":"Dhibaatooyinka iyo cudurrada dalagga. Weydii sarkaalka beeraha daawada saxda ah iyo isticmaalka ammaan ah.","trustTitle":"Taleefankaaga iyo asturnaantaada","trustBody":"Mavuno waa bilaash. Galitaan ma jiro. Xayeysiis ma jiro. Raadraac ma jiro. App-ka Android ma haysto ogolaansho internet. Qiimaha, qoraallada, dalagga iyo dejinta waxay ku sii jiraan taleefankan.","pricesTitle":"Ku saabsan qiimaha","pricesBody":"Kaadhka WFP wuxuu muujinayaa qiimaha suuqa ee dhabta ah ee bille, isla markaana wuxuu muujinayaa isha, taariikhda iyo nooca qiimaha. Ma aha qiimaha beeraleyda ama qiimaha maanta ee suuqaaga. Qiimahaaga adiga waxaa ah qoraallo aad taleefankan ku sameysay.","noFeed":"Mavuno ma laha xog qiimo rasmi ah oo toos ah. Qor qiimaha laguu soo bandhigay ama aad bixisay.","sourcesTitle":"Talooyinkani xaggee ayay ka yimaadeen","helpTitle":"Caawinaad ka hel dowladda","helpLead":"Kuwani waa lambarro rasmi ah oo laga helay bogagga dowladda. Mavuno ma maamusho khadadkan. Haddii lambar shaqeynin, fur bogga isha.","helpMinistry":"Xarunta wicitaanka beeraleyda, bilaash: 0800 724 891. Isniin ilaa Jimce, 8 subaxnimo ilaa 5 galabnimo. Iimayl: info@kilimo.go.ke","helpKalro":"Xarunta xiriirka, bilaash: 0800 721 741. Wac: 0111010100. Iimayl: info@kalro.org","helpCall":"Wac {number}","helpSource":"Fur bogga rasmi ah"},"month":{"dry":"Jannaayo iyo Febraayo waxay u dhexeeyaan labada xilli roob. Hubi galley kaydsan inuu caaryo iyo xasharaadku ku jiraan. Qallaji galley qorraxda kaliya marka roob aan la filaynin.","long":"Maarso ilaa May waa xilliga roobka badan. Roobku wuxuu adkeynayaa qallajinta. Dabool dalagyada oo fiiri cirka ka hor goosashada ama qallajinta. Kaydi kaliya galley si buuxda u qallalan.","cool":"Juun ilaa Sebtembar inta badan waa qabow oo qallalan. Meelaha qaarkood weli roob bay helaan. Fiiri cirka ka hor inta aadan qallajin ama goosan.","short":"Oktoobar ilaa Diseembar waa xilliga roobka gaaban. Roobku wuxuu iman karaa wakhti kasta. Fiiri cirka ka hor goosashada ama qallajinta. Kaydi kaliya galley si buuxda u qallalan.","etBega":"Oktoobar ilaa Jannaayo waa xilliga qallalan ee Bega. Hubi galley kaydsan inuu caaryo iyo xasharaadku ku jiraan. Qaar ka mid ah dhulka hoose ee koonfureed iyo koonfur-bari weli roob bay heli karaan.","etBelg":"Febraayo ilaa May waa xilliga roobka gaaban ee Belg. Fiiri cirka ka hor goosashada ama qallajinta. Kaydi kaliya galley qallalan.","etKiremt":"Juun ilaa Sebtembar waa xilliga roobka badan ee Kiremt. Roobku wuxuu adkeynayaa qallajinta. Dabool dalagyada oo fiiri cirka ka hor goosashada ama qallajinta.","mwWet":"Oktoobar ilaa Abriil waa xilliga roobka badan. Roobku wuxuu iman karaa wakhti kasta, oo ugu sarreeya Jannaayo iyo Febraayo. Fiiri cirka ka hor goosashada ama qallajinta.","mwDry":"May ilaa Sebtembar inta badan waa qallalan. Hubi galley kaydsan inuu caaryo iyo xasharaadku ku jiraan. Qallaji galley qorraxda marka roob aan la filaynin."},"share":{"postTitle":"Farriintan cuntada u dir dadka","staysOnPhone":"Qoraalkaagu wuxuu ku sii jiraa taleefankan ilaa aad dirto. Mavuno waxba kumau dirto.","numbersPublic":"Qof kasta oo haysta link ama koodhka QR wuxuu arki karaa lambarrada taleefanka.","whatsapp":"Dir WhatsApp","sms":"Dir SMS","copy":"Koobi farriinta","copied":"Farriinta waa la koobiyay.","copyFailed":"Lama koobin karin. Dooro qoraalka oo koobi.","qrTitle":"Iskaan si aad u furto liiskan Mavuno","qrNote":"Taleefan kale, fur kamaradda ama iskaanka QR. Wuxuu Mavuno kula furi doonaa liiskan cuntada.","qrAria":"Koodhka QR ee furna liiska cuntada Mavuno","qrTooLong":"Liiskan aad buu u dheer yahay hal koodh QR. Isticmaal link ama wadaag liiska.","postMessage":"Cunto dheeraad ah Mavuno ({country}): {food}, {qty}. Goobta: {place}. Taleefan: {phone}. Fur liiska: {url}","openList":"Fur liiska:"},"harvest":{"title":"Dalaggayga","lead":"Qor wixii aad goosatay iyo sida aad u kaydisay. Wuxuu ku sii jiraa taleefankan.","formTitle":"Ku dar dalag","qtyLabel":"Qadar","qtyPh":"Tusaale: 3","unitLabel":"Qadarku sidee loo tiriyay?","conditionLabel":"Qallalan ama cusub?","dry":"Qallalan","fresh":"Cusub","dryHint":"Galley, qallalan macnaheedu waa qoyaan 13% ama ka yar. Yaanyada, cusub waa caadi.","save":"Kaydi dalag","saved":"Dalagga waa la kaydiyay taleefankan.","listTitle":"Diiwaannada dalaggayga","emptyTitle":"Weli diiwaan dalag ma jiro.","emptyBody":"Ku dar dalaggaaga korka. Mavuno waxay sameyn doontaa liis kaydin oo taariikh leh.","recorded":"La qoray: {date} · {condition}","kgTotal":"qiyaastii {kg} kg","checklistTitle":"Liiska kaydinta","due":"Taariikhda: {date}","doneCount":"{done} ka mid ah {total} waa la dhammeeyay","sellTitle":"Hadda iibi mise kaydi?","ownPrice":"Qiimahaagii ugu dambeeyay ee {crop}: {price} {unit} suuqa {market} ({date}).","noOwn":"Weli ma aadan qorin qiime {crop} taleefankan.","wfpLine":"WFP jumlad suuqa {market}: {price} {unit} kasta ({date}).","noWfp":"Qiime tixraac WFP oo dalagan ma jiro.","sellMaize":"Mavuno ma saadaalin karto qiimaha mustaqbalka ama faa'iidadaada. Haddii galleygu qallalan yahay (13% ama ka yar) oo aad ku kaydin karto isagoo xiran oo sagxadda ka sarreeya, waad sugtaa oo qiimaha la socon kartaa. Haddii uu qoyan yahay, caaryaysan yahay ama aadan si ammaan ah u kaydin karin, hadda iibi.","sellMaizeWet":"Waxaad galleygan u qortay cusub ama qoyan. Qallaji ilaa 13% ama ka yar ka hor kaydinta, ama hadda iibi.","sellTomato":"Mavuno ma saadaalin karto qiimaha mustaqbalka ama faa'iidadaada. Haddii aad yaanyada meel qabow ku haysan karto, waxay sii jiraan qiyaastii 4 ilaa 7 maalmood. Haddii aadan meel qabow ku haysan karin ama ay bislaadeen, hadda iibi ama wadaag.","delete":"Tirtir","confirmDelete":"Tirtir diiwaankan dalagga?","deleted":"Diiwaanka dalagga waa la tirtiray.","errQty":"Geli qadarka.","errQtyNumber":"Geli qadarka lambarro oo keliya, sida 3.","errQtyHigh":"Geli qadar ka yar 100,000."},"check":{"maizeTarp":"Galley ku dul saar shiraac ama katiinad nadiif ah, ma aha ciidda qaawan. Ka ilaali roobka, sayaxa iyo xoolaha.","maizeTurn":"Ku fidin boqolaha hal lakab. Qorraxda ku rog qiyaastii saacad kasta. Galley la shiiday maalinta dhowr jeer ku rog.","maizeTest":"Hubi qallaylka: ku qaniin galley nadiif ah. Galley qallalan waa adag yahay oo si fiiqan u jaba. Kan qoyan waa jilicsan yahay oo ilkahaaga ku dhegaa. Maalin kasta ku celi ilaa uu qallalo.","maizeLimit":"Haddii galleygu weli qoyan yahay 10 ilaa 15 maalmood ka dib, caaryo ayaa soo bixin karta. Si dheeraad ah u qallaji ama caawinaad weydii.","maizeStore":"Marka galleygu qallalan yahay (13% ama ka yar), ku kaydi kiishash nadiif ah oo hawada xiran (hermetic) sida PICS, sagxadda ka sarreeya pallets. Jiirka ka ilaali.","tomatoHarvest":"Subax qabow goosta. Midhaha hadh ku hay oo qorraxda tooska ah ka fogee.","tomatoSort":"Ka saar midhaha dhaawacan. Ku xir sanduuqyo plastic adag oo nadiif ah. Ha isticmaalin kiishash ama shabaag cas.","tomatoStore":"Midhaha meel qabow ku hay (13–15°C haddii aad kartid) oo maalin kasta hubi.","tomatoSell":"Yaanyada bisil waxay sii jiraan qiyaastii 4 ilaa 7 maalmood 13–15°C. Midhaha bisil si dhakhso ah u iibi ama u wadaag haddii aadan meel qabow ku haysan karin."},"backup":{"title":"Kaydi xogtayda oo dhan","lead":"Koobi qoraalkan si aad u haysato qiimahaaga, qoraalladaada, dalaggaaga iyo dejintaada. Ku isticmaal inaad u rarto taleefan cusub.","privacy":"Qoraalka kaydku wuxuu ka kooban yahay lambarradaada taleefanka iyo diiwaannadaada. Si gaar ah u hayso.","export":"Samee qoraalka kaydka","copy":"Koobi qoraalka kaydka","copied":"Qoraalka kaydka waa la koobiyay.","import":"Soo deji qoraalka kaydka","importPh":"Halkan ku dhaji qoraalkaaga kaydka","exportPh":"Riix Samee qoraalka kaydka si aad halkan u aragto kaydkaaga.","exportLabel":"Qoraalkaaga kaydka","importLabel":"Ku dhaji qoraalka kaydka","importOk":"Kaydka waa la soo dejiyay. Qiimaha, qoraallada, dalagga iyo dejinta waa la soo celiyay.","importErr":"Kani ma aha qoraal kayd oo Mavuno sax ah. Waxba lama beddelin.","storageErr":"Lama kaydin karin kaydka taleefankan. Kaydka taleefanku wuu buuxsamay karaa, markaa xoogaa meel bannaan samee oo isku day mar kale.","confirm":"Soo deji kaydkan? Wuxuu beddeli doonaa qiimaha, qoraallada, dalagga iyo dejinta taleefankan."},"calendar":{"title":"Xilliyada roobka {country} (qallajinta iyo goosashada)","long":"Roobka badan: Maarso ilaa May. Roobku wuxuu adkeynayaa qallajinta. Fiiri cirka ka hor goosashada ama qallajinta.","short":"Roobka gaaban: Oktoobar ilaa Diseembar. Fiiri cirka ka hor goosashada ama qallajinta. Kaydi kaliya galley qallalan.","other":"Qaar ka mid ah xeebaha, Haro Victoria iyo buuraha galbeed waxay sidoo kale roob helaan Juun ilaa Agoosto.","source":"Isha: Waaxda Saadaasha Hawada Kenya, Xaaladda Cimilada Kenya 2023. Xilliyo caadi ah, ma aha saadaasha toddobaadkan.","sourceLink":"Fur warbixinta KMD","et1":"Belg (roob gaaban): Febraayo ilaa May. Fiiri cirka ka hor goosashada ama qallajinta.","et2":"Kiremt (roobka badan): Juun ilaa Sebtembar. Roobku wuxuu adkeynayaa qallajinta. Dabool dalagyada oo kaydi kaliya galley qallalan.","et3":"Bega (xilliga qallalan): Oktoobar ilaa Jannaayo. Qaar ka mid ah dhulka hoose ee koonfureed iyo koonfur-bari weli roob bay helaan.","etSource":"Isha: Machadka Saadaasha Hawada ee Itoobiya, Xaaladda Cimilada 2023. Xilliyo caadi ah, ma aha saadaasha toddobaadkan.","etLink":"Fur warbixinta EMI","mw1":"Roobka badan: Oktoobar ilaa Abriil. Roobka badankiisu wuxuu da'aa Noofambar ilaa Abriil, oo ugu sarreeya Jannaayo iyo Febraayo.","mw2":"Xilliga qallalan: May ilaa Sebtembar. Hubi galley kaydsan inuu caaryo iyo xasharaadku ku jiraan.","mw3":"Roobku wuxuu bilaaban karaa si habsami ah. Fiiri cirka ka hor goosashada ama qallajinta. Kaydi kaliya galley qallalan.","mwSource":"Isha: Waaxda Isbeddelka Cimilada iyo Adeegyada Saadaasha Hawada ee Malawi, Xaaladda Cimilada Malawi 2025. Xilliyo caadi ah, ma aha saadaasha toddobaadkan.","mwLink":"Fur warbixinta DCCMS"},"region":{"country":"Dalka","selectLabel":"Dooro dalkaaga","title":"Dalkaaga iyo suuqaaga","lead":"Dooro dalkaaga. Qiimaha, xilliyada roobka iyo lambarrada dowladda waxay raacaan doorashadan.","market":"Suuqaaga (ikhtiyaari)","marketPh":"Tusaale: suuqaaga ugu dhow","marketHelp":"Mavuno waxay tan u isticmaashaa soo jeedinta suuqyada. Waad beddeli kartaa mar dambe bogga Ku saabsan.","verified":"Xogta maxalliga ah ee la hubiyay","noData":"Weli ma jiraan xog maxalli ah oo la hubiyay","noDataBody":"Weli ma jiraan xog maxalli ah oo la hubiyay. Diiwaangeli qiimayaashaaga.","noDataSeason":"Weli ma jiraan xog maxalli ah oo la hubiyay oo ku saabsan xilliyada roobka ee {country}.","noDataContacts":"Weli ma jiraan xog maxalli ah oo la hubiyay oo ku saabsan lambarrada dowladda ee {country}.","aboutTitle":"Dalka iyo suuqa","aboutLead":"Qiimaha, xilliyada roobka, lambarrada, lacagta iyo halbeegyada waxay raacaan dalkaaga. Xogta maxalliga ah ee la hubiyay waxaa la muujiyaa kaliya marka aan hubinnay il rasmi ah.","saved":"Dalka waxaa loo beddelay {country}.","guideNote":"Hagahan guud ee kaydintu wuxuu isticmaalaa ilo FAO. Ma aha mid gaar u ah {country}.","guideWhere":"Talooyinkani waxay ka yimaadeen: FAO. Arag Ku saabsan.","checked":"Isha waa la hubiyay: {date}."}}};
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

var STRINGS = {"en":{"meta":{"title":"Mavuno — dry, store and share food","desc":"Free offline guide for drying and storing maize and tomatoes, a local price board, and a surplus food board. For maize and tomato farmers. Verified local data for Kenya, Ethiopia and Malawi."},"skip":"Skip to content","brandTagline":"Maize & tomatoes · {country}","offlineReady":"Offline ready","offline":"Offline","offlineBanner":"You are offline. Mavuno still works.","langGroup":"Choose language","navGroup":"Sections","nav":{"guide":"Guide","prices":"Prices","surplus":"Surplus","sources":"Sources","home":"Home","about":"About","harvest":"Harvest"},"install":{"title":"Install Mavuno on your phone","hint":"In your browser menu, tap Add to Home screen.","button":"Install app","help":"Save this app","installedTitle":"Mavuno is ready on your phone","installedHint":"Open Mavuno from your home screen. It works without internet."},"guide":{"title":"Dry and store food","lead":"Simple steps for maize and tomatoes. Every number comes from a listed source.","note":"Simple steps for maize and tomatoes. Every number comes from a listed source. Mavuno is a guide, not a replacement for advice from your extension officer. Free. No login. No tracking. Prices and posts stay on this phone.","tipLabel":"Remember","weather":"Mavuno does not know this week's weather. Check the sky, listen to the radio forecast or ask your extension officer. Dry and harvest only when rain is not expected.","where":"Where this advice comes from: KALRO, IITA/Aflasafe, CIMMYT and FAO. Tap a number to see the source.","sourcesBtn":"See sources","whereGlobal":"Where this advice comes from: FAO. See About."},"textSize":{"label":"Text size","tap":"Tap to change","changed":"Text size: {size}","normal":"Normal","large":"Large","xlarge":"Largest"},"sources":{"title":"Sources","lead":"Every number in Mavuno comes from these sources. Links open the original documents, mostly in English.","note":"Titles stay in their original language. Figures marked “about” are rounded or approximate.","open":"Open source","cite":"See source {n}"},"crops":{"maize":"Maize","tomato":"Tomatoes"},"units":{"kg":"1 kg","bag90":"90 kg bag","crate":"1 crate","bucket":"1 bucket","bag50":"50 kg bag","bag100":"100 kg bag"},"unitPrice":{"kg":"per 1 kg","bag90":"per 90 kg bag","crate":"per crate","bucket":"per bucket","bag50":"per 50 kg bag","bag100":"per 100 kg bag"},"prices":{"title":"Market price board","lead":"Record the price you were offered or paid. See your own price history.","disclaimer":"Mavuno does not know today's price at your market and has no live price feed. The WFP card shows dated wholesale prices and trends, not your local price. Ask traders, then write down what you were offered or paid. Your entries are not official prices.","formTitle":"Record a price you were offered or paid","cropLabel":"Choose food","unitLabel":"Price for what amount?","marketLabel":"Market name","marketPh":"For example: Nakuru","priceLabel":"Price in {currency}","pricePh":"For example: 4500","unitHelp":"Use the same unit each time. A 90 kg bag and a 50 kg bag are not the same.","sizeLabel":"Crate or bucket size (optional)","sizePh":"For example: one crate about 20 kg","sizeHelp":"Use your own words. No need to weigh it.","sizeShown":"Size: {size}","dateToggle":"Change date (optional)","dateLabel":"Date","save":"Save price","saved":"Price saved on this phone.","updatedToday":"Price for this market was updated.","listTitle":"My price history on this phone","emptyTitle":"No prices yet.","emptyBody":"Add the first price above. It stays on this phone.","first":"Only price so far for this market. Add a price on another day to see the change.","up":"Up {amount} since {date}","down":"Down {amount} since {date}","same":"No change since {date}","earlier":"Earlier: {price} on {date}","updated":"You recorded this: {date}","history":"Past prices ({n})","hideHistory":"Hide past prices","delete":"Delete","confirmDelete":"Delete this price?","deleted":"Price deleted.","errMarket":"Enter the market name.","errPrice":"Enter the price in {currency}.","errPriceNumber":"Enter a price using numbers only, like 4500.","errPriceHigh":"Enter a price below 1,000,000 {currency}.","errDate":"Enter a valid date. It cannot be in the future.","savedFail":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","listNote":"Only prices you recorded on this phone. They are not official prices.","mine":"My price","perKg":"About {price} per kg (estimate)","refTitle":"WFP reference prices (not local)","refBadge":"Reference","refNote":"Wholesale market prices from WFP market monitoring. The card shows a real monthly series for each market and the change over 3 and 12 months where the data allows. These are not farmgate prices, not today's prices, and not your local market.","refUpdated":"WFP data date: {date}","refLine":"{market}: {kg} per kg (WFP: {orig} per {origUnit})","refMaize":"Maize (white, dry), wholesale","refTomato":"Tomatoes, wholesale","refSource":"Source: WFP via HDX (CC BY-IGO). Wholesale reference only, not local or farmgate.","refLink":"Open WFP dataset on HDX","refLatest":"{price} per {unit}","refSeriesMeta":"{n} monthly prices, {from} to {to}","refShowSeries":"Show monthly prices ({n})","refHideSeries":"Hide monthly prices","trend3":"3 months: {change}","trend12":"12 months: {change}","trendUp":"up","trendDown":"down","trendSame":"no change","trendNone":"not enough data","trendFrom":"from {price} on {date}","typeWholesale":"Wholesale","typeRetail":"Retail","typeAggregate":"Retail average","refNoteAny":"WFP market prices with the price type shown on each market. Each market has a real monthly series and the change over 3 and 12 months where the data allows. These are not farmgate prices, not today's prices, and not your local market.","unitHelpGeneric":"Use the same unit each time. Different bag sizes are not the same.","refSourceAny":"Source: WFP via HDX (CC BY-IGO). Market reference only, not local or farmgate."},"surplus":{"title":"Surplus food board","lead":"Post spare food so a school, charity or neighbour can call you.","note":"No account needed. Mavuno does not find buyers or check posts. A post stays on this phone until you send it. Nothing is sent automatically.","formTitle":"Post spare food","foodLabel":"What food?","foodPh":"For example: tomatoes","qtyLabel":"How much?","qtyPh":"For example: 3 crates","placeLabel":"Where?","placePh":"For example: Kawangware","phoneLabel":"Phone number","phonePh":"For example: 0712 345 678","phoneHelp":"People will see this number and call or send SMS.","contactLabel":"Contact name (optional)","contactPh":"For example: Mary","pickupLabel":"Pickup time (optional)","pickupPh":"For example: today before 6 pm","post":"Post food","postedStatus":"Food posted on this phone.","listTitle":"Food to share","emptyTitle":"No food posted yet.","emptyBody":"When you post food, it shows here until you mark it collected or remove it.","emptyAvailableTitle":"No food available now.","emptyAvailableBody":"Collected food is hidden. Tap “Show collected” to see it.","call":"Call","sms":"SMS","callAria":"Call {phone}","smsAria":"Send SMS to {phone}","remove":"Remove","confirmRemove":"Remove this post?","removed":"Post removed.","postedOn":"Posted {date}","contactLine":"Ask for: {name}","pickupLine":"Pickup: {time}","stillAvailable":"Still available","collectedBadge":"Collected","markCollected":"Mark as collected","markAvailable":"Mark as still available","markedCollected":"Marked as collected. It is hidden now.","markedAvailable":"Marked as still available.","showCollected":"Show collected ({n})","hideCollected":"Hide collected ({n})","sharedTag":"Shared with you","sharedBanner":"Shared with you. Posts with a blue label came from someone else.","showForm":"Post your own spare food","shareList":"Share whole list","smsList":"Send whole list by SMS","shareHelp":"Share available food only, not collected food. A post stays on this phone until you send it. Nothing is sent automatically. Anyone with the link or QR code can see the phone numbers.","shareCopied":"List link copied. Send it to someone you trust.","listTextCopied":"Food list copied. Send it to someone you trust.","shareFailed":"Could not share. Try again.","nothingToShare":"Post food first.","nothingAvailable":"No available food to share.","imported":"Food posts added from a shared list: {n}","importInvalid":"This shared list link is not valid.","shareTitle":"Mavuno — food to share","shareText":"Food to share on Mavuno:","smsIntro":"Food to share on Mavuno ({country}):","smsPostPrefix":"Hello, I saw your post on Mavuno:","errFood":"Enter the food.","errQty":"Enter the amount.","errPlace":"Enter the place.","errPhone":"Enter a phone number with 7 to 15 digits.","savedFail":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","copyList":"Copy list message","whatsappList":"Send whole list on WhatsApp","copyPost":"Copy message","whatsappPost":"Send on WhatsApp"},"save":{"title":"Save this app","lead":"Two ways to keep Mavuno on your phone. Both work without internet after the first load.","installTitle":"1. Put Mavuno on your home screen","step1":"Open Mavuno in Chrome on your phone.","step2":"Tap the three dots at the top right.","step3":"Tap “Add to Home screen” or “Install app”.","step4":"Tap “Install” or “Add”. The Mavuno icon will show on your home screen.","step5":"Open it from the home screen. It works without internet.","iphone":"On an iPhone: tap Share, then “Add to Home Screen”.","fileTitle":"2. Keep Mavuno as a file on your phone","fileStep1":"Tap the first download button below for the one-file version. It is one file with the whole app inside.","fileStep2":"Save it in Files or Downloads. Do not delete it.","fileStep3":"Open the file. If your phone asks, choose Chrome or another browser.","fileStep4":"Mavuno opens with no internet. To share it, send the file to someone else by Bluetooth or WhatsApp.","downloadHtml":"Download Mavuno offline (one file)","downloadApk":"Download the Android app (APK)","apkHelp":"The APK is for Android phones. If your phone asks, allow “Install unknown apps” for your browser. The one-file version above works on more phones.","fileNote":"You are using the one-file copy of Mavuno. Keep this file in Files. Send this same file to share it with someone else.","back":"Back to Mavuno","open":"How to save this app"},"common":{"storageError":"Could not save on this phone. Phone storage may be full. Free some space, then try again.","close":"Close"},"welcome":{"title":"Welcome to Mavuno","point1":"Dry and store maize and tomatoes well.","point2":"Write down market prices and see changes.","point3":"Share spare food with people near you.","choose":"Choose your language","start":"Start using Mavuno","note":"Free. Works offline. No login."},"langPicker":{"current":"Language: {lang}. Tap to change.","draft":"Draft","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are draft translations. A local speaker has not checked them yet."},"home":{"title":"Today","lead":"Three things to check today.","harvestTitle":"My harvest: store or sell?","harvestMaize":"Maize: dry to 13% moisture or less. Store it dry and sealed in airtight (hermetic) bags. If you cannot dry or store it safely, sell now.","harvestTomato":"Tomatoes: ripe fruit keeps 4 to 7 days at 13–15°C. If you cannot keep them cool, sell or share ripe fruit fast.","openMaize":"Maize guide","openTomato":"Tomato guide","harvestSource":"Advice from KALRO, IITA/Aflasafe, CIMMYT and FAO. See About.","priceTitle":"What is the price today?","priceUnknown":"Mavuno does not know today's price at your market. Ask traders, then record what you were offered or paid.","recordPrice":"Record a price","priceHistory":"My price history","priceEmpty":"No price recorded on this phone yet.","priceLine":"{crop}: {price} {unit} at {market} ({date})","shareTitle":"Who can use spare food?","shareBody":"Post spare food so a school, charity or neighbour can call you.","postFood":"Post spare food","shareEmpty":"No spare food posted on this phone yet.","shareCount":"Food to share now: {n}","openHarvest":"My harvest record","monthTitle":"This month in {country}","monthSource":"Rain seasons: {met}. Prices: WFP via HDX.","monthLink":"See prices","monthData":"Latest WFP data: {date}.","harvestSourceGlobal":"Advice from FAO. See About."},"about":{"title":"About Mavuno","lead":"Mavuno is a free offline guide for maize and tomato farmers. It is a guide, not a replacement for advice from your extension officer.","draftTitle":"Language status","draftNotice":"This language is a draft translation. A local speaker has not checked it yet. Some words may be wrong. If something is not clear, use English or Kiswahili.","draftNoticeStd":"English and Kiswahili are complete. Gĩkũyũ, Dholuo, Kikamba, Lubukusu and Soomaali are draft translations awaiting review by a local speaker.","limitsTitle":"What Mavuno cannot know","limitPrice":"Today's price at your market. Ask traders, then record the price you were offered or paid.","limitWeather":"This week's weather. Check the sky, listen to the radio forecast or ask your extension officer before you dry or harvest.","limitAflatoxin":"Aflatoxin in grain. Aflatoxin cannot be seen or smelled. Do not eat or sell mouldy grain. Ask your extension officer.","limitPests":"Pests and crop diseases. Ask your extension officer for the right treatment and the safe use of chemicals.","trustTitle":"Your phone and your privacy","trustBody":"Mavuno is free. No login. No ads. No tracking. No internet permission in the Android app. Prices, posts, harvests and settings stay on this phone.","pricesTitle":"About prices","pricesBody":"The WFP card shows real monthly market prices with the source, date and price type shown. They are not farmgate prices or today's local price. Your own prices are notes you made on this phone.","noFeed":"Mavuno has no live official price feed. Enter the price you were offered or paid.","sourcesTitle":"Where this advice comes from","helpTitle":"Get help from the government","helpLead":"These are official contacts from government pages. Mavuno does not run these lines. If a number does not work, open the source page.","helpMinistry":"Farmer call centre, toll free: 0800 724 891. Monday to Friday, 8 am to 5 pm. Email: info@kilimo.go.ke","helpKalro":"Contact Centre, toll free: 0800 721 741. Call: 0111010100. Email: info@kalro.org","helpCall":"Call {number}","helpSource":"Open official page"},"month":{"dry":"January and February are between the two rain seasons. Check stored grain for mould and pests. Dry grain in the sun only when rain is not expected.","long":"March to May is the long rains season. Rain makes drying hard. Cover crops and check the sky before harvest or drying. Store only fully dry grain.","cool":"June to September is mostly cooler and drier. Some areas still get rain. Check the sky before you dry or harvest.","short":"October to December is the short rains season. Rain can come at any time. Check the sky before you harvest or dry. Store only fully dry grain.","etBega":"October to January is the Bega dry season. Check stored grain for mould and pests. Some southern and south-eastern lowlands can still get rain.","etBelg":"February to May is the Belg short rains season. Check the sky before harvest or drying. Store only dry grain.","etKiremt":"June to September is the Kiremt main rains season. Rain makes drying hard. Cover crops and check the sky before harvest or drying.","mwWet":"October to April is the main rains season. Rain can come at any time, with a peak in January and February. Check the sky before harvest or drying.","mwDry":"May to September is mostly dry. Check stored grain for mould and pests. Dry grain in the sun when rain is not expected."},"share":{"postTitle":"Send this food to people","staysOnPhone":"Your post stays on this phone until you send it. Mavuno does not send anything for you.","numbersPublic":"Anyone with the link or QR code can see the phone numbers.","whatsapp":"Send on WhatsApp","sms":"Send by SMS","copy":"Copy message","copied":"Message copied.","copyFailed":"Could not copy. Select the text and copy it.","qrTitle":"Scan to open this list in Mavuno","qrNote":"On another phone, open the camera or a QR scanner. It opens Mavuno with this food list.","qrAria":"QR code to open this Mavuno food list","qrTooLong":"This list is too long for one QR code. Use the link or share the list.","postMessage":"Spare food on Mavuno ({country}): {food}, {qty}. Place: {place}. Phone: {phone}. Open the list: {url}","openList":"Open the list:"},"harvest":{"title":"My harvest","lead":"Record what you harvested and how you stored it. It stays on this phone.","formTitle":"Add a harvest","qtyLabel":"Amount","qtyPh":"For example: 3","unitLabel":"How is the amount counted?","conditionLabel":"Dry or fresh?","dry":"Dry","fresh":"Fresh","dryHint":"For maize, dry means 13% moisture or less. For tomatoes, fresh is normal.","save":"Save harvest","saved":"Harvest saved on this phone.","listTitle":"My harvest records","emptyTitle":"No harvest records yet.","emptyBody":"Add your harvest above. Mavuno will make a storage checklist with dates.","recorded":"Recorded: {date} · {condition}","kgTotal":"about {kg} kg","checklistTitle":"Storage checklist","due":"Due: {date}","doneCount":"{done} of {total} done","sellTitle":"Sell now or store?","ownPrice":"Your latest {crop} price: {price} {unit} at {market} ({date}).","noOwn":"You have not recorded a {crop} price on this phone.","wfpLine":"WFP wholesale at {market}: {price} per {unit} ({date}).","noWfp":"No WFP reference price is available for this crop.","sellMaize":"Mavuno cannot predict future prices or your profit. If the maize is dry (13% or less) and you can store it sealed and off the floor, you can wait and watch prices. If it is wet, mouldy or you cannot store it safely, sell now.","sellMaizeWet":"You recorded this maize as fresh or wet. Dry it to 13% or less before storage, or sell now.","sellTomato":"Mavuno cannot predict future prices or your profit. If you can keep tomatoes cool, they keep about 4 to 7 days. If you cannot keep them cool or they are ripe, sell or share them now.","delete":"Delete","confirmDelete":"Delete this harvest record?","deleted":"Harvest record deleted.","errQty":"Enter the amount.","errQtyNumber":"Enter the amount using numbers only, like 3.","errQtyHigh":"Enter an amount below 100,000."},"check":{"maizeTarp":"Put maize on a clean tarpaulin or mat, not bare ground. Keep rain, dew and animals away.","maizeTurn":"Spread cobs in one layer. Turn them about every hour in the sun. Turn shelled grain several times a day.","maizeTest":"Test dryness: bite a clean grain. Dry maize is hard and breaks sharply. Wet maize is soft and sticks to your teeth. Repeat every day until dry.","maizeLimit":"If maize is still wet after 10 to 15 days, mould may grow. Dry it more or ask for help.","maizeStore":"When maize is dry (13% or less), store it sealed in clean airtight (hermetic) bags such as PICS, off the floor on pallets. Keep rats out.","tomatoHarvest":"Harvest in the cool morning. Keep fruit in shade and away from direct sun.","tomatoSort":"Remove damaged fruit. Pack in clean rigid plastic crates. Do not use sacks or red mesh bags.","tomatoStore":"Keep fruit cool (13–15°C if you can) and check it every day.","tomatoSell":"Ripe tomatoes keep about 4 to 7 days at 13–15°C. Sell or share ripe fruit fast if you cannot keep them cool."},"backup":{"title":"Back up all my data","lead":"Copy this text to keep your prices, posts, harvests and settings. Use it to move them to a new phone.","privacy":"The backup text contains your phone numbers and records. Keep it private.","export":"Create backup text","copy":"Copy backup text","copied":"Backup text copied.","import":"Import backup text","importPh":"Paste your backup text here","exportPh":"Tap Create backup text to see your backup here.","exportLabel":"Your backup text","importLabel":"Paste backup text","importOk":"Backup imported. Prices, posts, harvests and settings are restored.","importErr":"This is not a valid Mavuno backup text. Nothing was changed.","storageErr":"Could not save the backup on this phone. Phone storage may be full, so free some space and try again.","confirm":"Import this backup? It will replace the prices, posts, harvests and settings on this phone."},"calendar":{"title":"Rain seasons in {country} (for drying and harvest)","long":"Long rains: March to May. Rain makes drying hard. Check the sky before harvest or drying.","short":"Short rains: October to December. Check the sky before harvest or drying. Store only dry grain.","other":"Some coastal, Lake Victoria and western highland areas also get rain from June to August.","source":"Source: Kenya Meteorological Department, State of the Climate in Kenya 2023. Normal seasons, not this week's forecast.","sourceLink":"Open KMD report","et1":"Belg (short rains): February to May. Check the sky before harvest or drying.","et2":"Kiremt (main rains): June to September. Rain makes drying hard. Cover crops and store only dry grain.","et3":"Bega (dry season): October to January. Some southern and south-eastern lowlands still get rain.","etSource":"Source: Ethiopian Meteorology Institute, State of Climate 2023. Normal seasons, not this week's forecast.","etLink":"Open EMI report","mw1":"Main rains: October to April. Most rain falls from November to April, with a peak in January and February.","mw2":"Dry season: May to September. Check stored grain for mould and pests.","mw3":"Rain can start late. Check the sky before harvest or drying. Store only dry grain.","mwSource":"Source: Malawi Department of Climate Change and Meteorological Services, State of Malawi Climate in 2025. Normal seasons, not this week's forecast.","mwLink":"Open DCCMS report"},"region":{"country":"Country","selectLabel":"Choose your country","title":"Your country and market","lead":"Choose your country. Prices, rain seasons and government contacts follow this choice.","market":"Your market (optional)","marketPh":"For example: your local market","marketHelp":"Mavuno uses this to suggest markets. You can change it later in About.","verified":"Verified local data","noData":"No verified local data yet","noDataBody":"No verified local data yet. Record your own prices.","noDataSeason":"No verified local data yet for rain seasons in {country}.","noDataContacts":"No verified local data yet for government contacts in {country}.","aboutTitle":"Country and market","aboutLead":"Prices, rain seasons, contacts, currency and units follow your country. Verified local data is shown only where we checked an official source.","saved":"Country changed to {country}.","guideNote":"This general storage guide uses FAO sources. It is not specific to {country}.","guideWhere":"Where this advice comes from: FAO. See About.","checked":"Source checked: {date}."}},"sw":{"meta":{"title":"Mavuno — kausha, hifadhi na shiriki chakula","desc":"Mwongozo wa bure bila mtandao wa kukausha na kuhifadhi mahindi na nyanya, ubao wa bei za soko, na ubao wa chakula cha ziada. Kwa wakulima wa mahindi na nyanya. Data ya ndani iliyothibitishwa kwa Kenya, Ethiopia na Malawi."},"skip":"Nenda kwenye maudhui","brandTagline":"Mahindi na nyanya · {country}","offlineReady":"Tayari bila mtandao","offline":"Hakuna mtandao","offlineBanner":"Huna mtandao. Mavuno inaendelea kufanya kazi.","langGroup":"Chagua lugha","navGroup":"Sehemu","nav":{"guide":"Mwongozo","prices":"Bei","surplus":"Ziada","sources":"Vyanzo","home":"Nyumbani","about":"Kuhusu","harvest":"Mavuno"},"install":{"title":"Sakinisha Mavuno kwenye simu yako","hint":"Kwenye menyu ya kivinjari, gusa Ongeza kwenye skrini ya kwanza.","button":"Sakinisha programu","help":"Hifadhi programu hii","installedTitle":"Mavuno iko tayari kwenye simu yako","installedHint":"Ifungue Mavuno kutoka skrini ya kwanza. Inafanya kazi bila mtandao."},"guide":{"title":"Kausha na kuhifadhi chakula","lead":"Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha.","note":"Hatua rahisi kwa mahindi na nyanya. Kila namba ina chanzo kwenye orodha. Mavuno ni mwongozo tu, si badala ya ushauri wa afisa wa ugani. Ni bure. Hakuna kuingia. Hakuna ufuatiliaji. Bei na machapisho yanabaki kwenye simu hii.","tipLabel":"Kumbuka","weather":"Mavuno haijui hali ya hewa ya wiki hii. Angalia mbingu, sikiliza utabiri wa redio au muulize afisa wa ugani. Kausha na vuna tu wakati mvua haitarajiwi.","where":"Ushauri huu unatoka: KALRO, IITA/Aflasafe, CIMMYT na FAO. Gusa namba kuona chanzo.","sourcesBtn":"Ona vyanzo","whereGlobal":"Ushauri huu unatoka: FAO. Ona Kuhusu."},"textSize":{"label":"Ukubwa wa maandishi","tap":"Gusa kubadilisha","changed":"Ukubwa wa maandishi: {size}","normal":"Kawaida","large":"Kubwa","xlarge":"Kubwa zaidi"},"sources":{"title":"Vyanzo","lead":"Kila namba ndani ya Mavuno inatoka kwenye vyanzo hivi. Viungo vinafungua nyaraka asili, nyingi kwa Kiingereza.","note":"Majina ya nyaraka yako kama yalivyoandikwa awali. Namba zilizoandikwa “takriban” zimekadiriwa.","open":"Fungua chanzo","cite":"Tazama chanzo {n}"},"crops":{"maize":"Mahindi","tomato":"Nyanya"},"units":{"kg":"Kilo 1","bag90":"Gunia la kilo 90","crate":"Kreti 1","bucket":"Ndoo 1","bag50":"Gunia la kilo 50","bag100":"Gunia la kilo 100"},"unitPrice":{"kg":"kwa kilo 1","bag90":"kwa gunia la kilo 90","crate":"kwa kreti","bucket":"kwa ndoo","bag50":"kwa gunia la kilo 50","bag100":"kwa gunia la kilo 100"},"prices":{"title":"Ubao wa bei za soko","lead":"Andika bei uliyopewa au uliolipa. Ona historia ya bei zako mwenyewe.","disclaimer":"Mavuno haijui bei ya leo sokoni kwako na haina mfumo wa bei moja kwa moja. Kadi ya WFP inaonyesha bei za jumla zenye tarehe, si bei ya soko lako. Uliza wafanyabiashara, kisha andika uliyoambiwa au kulipa. Bei zako si bei rasmi.","formTitle":"Andika bei uliyopewa au uliolipa","cropLabel":"Chagua chakula","unitLabel":"Bei ya kiasi gani?","marketLabel":"Jina la soko","marketPh":"Kwa mfano: Nakuru","priceLabel":"Bei kwa {currency}","pricePh":"Kwa mfano: 4500","unitHelp":"Tumia kipimo kile kile kila mara. Gunia la kilo 90 na gunia la kilo 50 si kitu kimoja.","sizeLabel":"Ukubwa wa kreti au ndoo (si lazima)","sizePh":"Kwa mfano: kreti moja takriban kilo 20","sizeHelp":"Tumia maneno yako mwenyewe. Hakuna haja ya kupima.","sizeShown":"Ukubwa: {size}","dateToggle":"Badilisha tarehe (si lazima)","dateLabel":"Tarehe","save":"Hifadhi bei","saved":"Bei imehifadhiwa kwenye simu hii.","updatedToday":"Bei ya soko hili imesasishwa.","listTitle":"Historia ya bei zangu kwenye simu hii","emptyTitle":"Hakuna bei bado.","emptyBody":"Ongeza bei ya kwanza hapo juu. Inabaki kwenye simu hii.","first":"Bei pekee kwa soko hili hadi sasa. Ongeza bei ya siku nyingine kuona mabadiliko.","up":"Imepanda {amount} tangu {date}","down":"Imeshuka {amount} tangu {date}","same":"Hakuna mabadiliko tangu {date}","earlier":"Awali: {price} tarehe {date}","updated":"Uliandika hii: {date}","history":"Bei za awali ({n})","hideHistory":"Ficha bei za awali","delete":"Futa","confirmDelete":"Futa bei hii?","deleted":"Bei imefutwa.","errMarket":"Weka jina la soko.","errPrice":"Weka bei kwa {currency}.","errPriceNumber":"Weka bei kwa namba tu, kwa mfano 4500.","errPriceHigh":"Weka bei iliyo chini ya 1,000,000 {currency}.","errDate":"Weka tarehe sahihi. Haiwezi kuwa baadaye.","savedFail":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","listNote":"Bei zilizoandikwa na wewe tu. Si bei rasmi.","mine":"Bei yangu","perKg":"Takriban {price} kwa kilo (kadirio)","refTitle":"Bei za marejeleo za WFP (si za sokoni kwako)","refBadge":"Marejeleo","refNote":"Bei za jumla kutoka ufuatiliaji wa soko wa WFP. Kadi inaonyesha mfululizo halisi wa bei za kila mwezi kwa soko na mabadiliko ya miezi 3 na 12 pale data inapotosha. Hizi si bei za shambani, si bei za leo, na si soko lako.","refUpdated":"Tarehe ya data ya WFP: {date}","refLine":"{market}: {kg} kwa kilo (WFP: {orig} kwa {origUnit})","refMaize":"Mahindi (meege, makavu), jumla","refTomato":"Nyanya, jumla","refSource":"Chanzo: WFP kupitia HDX (CC BY-IGO). Ni bei rejea za jumla, si bei za soko lako.","refLink":"Fungua data ya WFP kwenye HDX","refLatest":"{price} kwa {unit}","refSeriesMeta":"Bei {n} za kila mwezi, {from} hadi {to}","refShowSeries":"Onyesha bei za kila mwezi ({n})","refHideSeries":"Ficha bei za kila mwezi","trend3":"Miezi 3: {change}","trend12":"Miezi 12: {change}","trendUp":"juu","trendDown":"chini","trendSame":"hakuna mabadiliko","trendNone":"data haitoshi","trendFrom":"kutoka {price} tarehe {date}","typeWholesale":"Jumla","typeRetail":"Rejareja","typeAggregate":"Wastani wa rejareja","refNoteAny":"Bei za soko za WFP pamoja na aina ya bei iliyoonyeshwa kwa kila soko. Kila soko lina mfululizo halisi wa bei za kila mwezi na mabadiliko ya miezi 3 na 12 pale data inapotosha. Hizi si bei za shambani, si bei za leo, na si soko lako.","unitHelpGeneric":"Tumia kipimo kile kile kila mara. Ukubwa tofauti wa gunia si kitu kimoja.","refSourceAny":"Chanzo: WFP kupitia HDX (CC BY-IGO). Marejeleo ya soko tu, si bei ya eneo lako wala ya shambani."},"surplus":{"title":"Ubao wa chakula cha ziada","lead":"Tangaza chakula cha ziada ili shule, shirika au jirani akuite.","note":"Hakuna akaunti inayohitajika. Mavuno haitafuti wanunuzi wala kukagua machapisho. Chapisho hubaki kwenye simu hii hadi wewe ulitume. Hakuna kinachotumwa kiotomatiki.","formTitle":"Tangaza chakula cha ziada","foodLabel":"Chakula gani?","foodPh":"Kwa mfano: nyanya","qtyLabel":"Kiasi gani?","qtyPh":"Kwa mfano: kreti 3","placeLabel":"Wapi?","placePh":"Kwa mfano: Kawangware","phoneLabel":"Namba ya simu","phonePh":"Kwa mfano: 0712 345 678","phoneHelp":"Watu wataona namba hii na kupiga simu au kutuma SMS.","contactLabel":"Jina la mtu (si lazima)","contactPh":"Kwa mfano: Mary","pickupLabel":"Muda wa kuchukua (si lazima)","pickupPh":"Kwa mfano: leo kabla ya saa 12 jioni","post":"Tangaza chakula","postedStatus":"Chakula kimetangazwa kwenye simu hii.","listTitle":"Chakula cha kushiriki","emptyTitle":"Hakuna chakula kilichotangazwa bado.","emptyBody":"Ukitangaza chakula, kitaonekana hapa hadi ukiweka kama imechukuliwa au ukiondoe.","emptyAvailableTitle":"Hakuna chakula kinachopatikana sasa.","emptyAvailableBody":"Chakula kilichochukuliwa kimefichwa. Gusa “Onyesha zilizochukuliwa” ili kukiona.","call":"Piga simu","sms":"SMS","callAria":"Piga simu kwa {phone}","smsAria":"Tuma SMS kwa {phone}","remove":"Ondoa","confirmRemove":"Ondoa chapisho hili?","removed":"Chapisho limeondolewa.","postedOn":"Imetangazwa {date}","contactLine":"Muulize: {name}","pickupLine":"Kuchukua: {time}","stillAvailable":"Bado inapatikana","collectedBadge":"Imechukuliwa","markCollected":"Weka kama imechukuliwa","markAvailable":"Weka kama bado inapatikana","markedCollected":"Imewekwa kama imechukuliwa. Imefichwa sasa.","markedAvailable":"Imewekwa kama bado inapatikana.","showCollected":"Onyesha zilizochukuliwa ({n})","hideCollected":"Ficha zilizochukuliwa ({n})","sharedTag":"Imelekezwa kwako","sharedBanner":"Imelekezwa kwako. Yenye lebo ya bluu ni ya mtu mwingine.","showForm":"Tangaza chakula chako cha ziada","shareList":"Shiriki orodha yote","smsList":"Tuma orodha yote kwa SMS","shareHelp":"Vitendea kazi hivi vinashiriki chakula kinachopatikana tu, si kilichochukuliwa. Chapisho hubaki kwenye simu hii hadi ulitume. Hakuna kinachotumwa kiotomatiki. Yeyote mwenye kiungo au msimbo wa QR anaweza kuona namba za simu.","shareCopied":"Kiungo cha orodha kimenakiliwa. Kitumie mtu unayemwamini.","listTextCopied":"Orodha ya chakula imenakiliwa. Itumie kwa mtu unayemwamini.","shareFailed":"Imeshindikana kushiriki. Jaribu tena.","nothingToShare":"Tangaza chakula kwanza.","nothingAvailable":"Hakuna chakula kinachopatikana kushiriki.","imported":"Machapisho ya chakula yaliyoongezwa kutoka orodha iliyoshirikiwa: {n}","importInvalid":"Kiungo hiki cha orodha si sahihi.","shareTitle":"Mavuno — chakula cha kushiriki","shareText":"Chakula cha kushiriki kwenye Mavuno:","smsIntro":"Chakula cha kushiriki kwenye Mavuno ({country}):","smsPostPrefix":"Habari, nimeona chapisho lako kwenye Mavuno:","errFood":"Weka jina la chakula.","errQty":"Weka kiasi.","errPlace":"Weka mahali.","errPhone":"Weka namba ya simu yenye tarakimu 7 hadi 15.","savedFail":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","copyList":"Nakili ujumbe wa orodha","whatsappList":"Tuma orodha yote kwa WhatsApp","copyPost":"Nakili ujumbe","whatsappPost":"Tuma kwa WhatsApp"},"save":{"title":"Hifadhi programu hii","lead":"Njia mbili za kuweka Mavuno kwenye simu yako. Zote zinafanya kazi bila mtandao baada ya kufunguliwa mara ya kwanza.","installTitle":"1. Weka Mavuno kwenye skrini ya kwanza","step1":"Fungua Mavuno kwenye Chrome kwenye simu yako.","step2":"Gusa nukta tatu juu kulia.","step3":"Gusa “Ongeza kwenye skrini ya kwanza” au “Sakinisha programu”.","step4":"Gusa “Sakinisha” au “Ongeza”. Alama ya Mavuno itaonekana kwenye skrini ya kwanza.","step5":"Ifungue kutoka skrini ya kwanza. Inafanya kazi bila mtandao.","iphone":"Kwenye iPhone: gusa Shiriki, kisha “Ongeza kwenye skrini ya kwanza”.","fileTitle":"2. Hifadhi Mavuno kama faili kwenye simu yako","fileStep1":"Gusa kitufe cha kwanza cha kupakua hapa chini kwa faili moja. Ni faili moja yenye programu yote ndani yake.","fileStep2":"Ihifadhi kwenye Faili au Vipakuliwa (Downloads). Usiifute.","fileStep3":"Fungua faili. Simu ikiuliza, chagua Chrome au kivinjari kingine.","fileStep4":"Mavuno hufunguka bila mtandao. Ili kushiriki, tuma faili kwa mtu mwingine kwa Bluetooth au WhatsApp.","downloadHtml":"Pakua Mavuno bila mtandao (faili moja)","downloadApk":"Pakua programu ya Android (APK)","apkHelp":"APK ni kwa simu za Android. Simu ikiuliza, ruhusu “Sakinisha programu zisizojulikana” kwa kivinjari chako. Faili moja hufanya kazi kwenye simu nyingi zaidi.","fileNote":"Unatumia nakala ya faili moja ya Mavuno. Ihifadhi kwenye Faili. Tuma faili hii hii kushiriki na mtu mwingine.","back":"Rudi nyumbani","open":"Jinsi ya kuhifadhi programu hii"},"common":{"storageError":"Imeshindikana kuhifadhi kwenye simu hii. Kumbukumbu ya simu inaweza kuwa imejaa. Futa baadhi ya faili, kisha ujaribu tena.","close":"Funga"},"welcome":{"title":"Karibu Mavuno","point1":"Kausha na kuhifadhi mahindi na nyanya vizuri.","point2":"Andika bei za soko na uone mabadiliko.","point3":"Shiriki chakula cha ziada na watu karibu nawe.","choose":"Chagua lugha yako","start":"Anza kutumia Mavuno","note":"Ni bure. Inafanya kazi bila mtandao. Hakuna kuingia."},"langPicker":{"current":"Lugha: {lang}. Gusa kubadilisha.","draft":"Rasimu","draftNote":"Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali ni tafsiri za rasimu. Mzungumzaji wa asili hajazikagua bado."},"home":{"title":"Leo","lead":"Mambo matatu ya kuangalia leo.","harvestTitle":"Mavuno yangu: nihifadhi au niziuze?","harvestMaize":"Mahindi: kausha hadi unyevu wa 13% au chini. Hifadhi yakiwa makavu na yamefungwa kwenye mifuko isiyopitisha hewa (hermetic). Usipoweza kukausha au kuhifadhi vizuri, uza sasa.","harvestTomato":"Nyanya: zilizoiva hudumu siku 4 hadi 7 kwa 13–15°C. Usipoweza kuzihifadhi mahali pa baridi, uza au shiriki zilizoiva haraka.","openMaize":"Mwongozo wa mahindi","openTomato":"Mwongozo wa nyanya","harvestSource":"Ushauri unatoka KALRO, IITA/Aflasafe, CIMMYT na FAO. Ona Kuhusu.","priceTitle":"Bei ni ngapi leo?","priceUnknown":"Mavuno haijui bei ya leo sokoni kwako. Muulize wafanyabiashara, kisha andika uliyopewa au uliolipa.","recordPrice":"Andika bei","priceHistory":"Historia ya bei zangu","priceEmpty":"Bado hakuna bei iliyoandikwa kwenye simu hii.","priceLine":"{crop}: {price} {unit} huko {market} ({date})","shareTitle":"Nani anaweza kutumia chakula cha ziada?","shareBody":"Tangaza chakula cha ziada ili shule, shirika au jirani akuite.","postFood":"Tangaza chakula cha ziada","shareEmpty":"Bado hakuna chakula cha ziada kilichotangazwa kwenye simu hii.","shareCount":"Chakula cha kushiriki sasa: {n}","openHarvest":"Rekodi ya mavuno yangu","monthTitle":"Mwezi huu nchini {country}","monthSource":"Misimu ya mvua: {met}. Bei: WFP kupitia HDX.","monthLink":"Ona bei","monthData":"Data ya hivi karibuni ya WFP: {date}.","harvestSourceGlobal":"Ushauri unatoka FAO. Ona Kuhusu."},"about":{"title":"Kuhusu Mavuno","lead":"Mavuno ni mwongozo wa bure bila mtandao kwa wakulima wa mahindi na nyanya. Ni mwongozo tu, si badala ya ushauri wa afisa wa ugani.","draftTitle":"Hali ya lugha","draftNotice":"Lugha hii ni tafsiri ya rasimu. Mzungumzaji wa asili hajaikagua bado. Maneno kadhaa yanaweza kuwa si sahihi. Kitu kisipoeleweka, tumia Kiingereza au Kiswahili.","draftNoticeStd":"Kiingereza na Kiswahili vimekamilika. Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali ni tafsiri za rasimu zinazosubiri ukaguzi wa mzungumzaji wa asili.","limitsTitle":"Mavuno haiwezi kujua nini","limitPrice":"Bei ya leo sokoni kwako. Muulize wafanyabiashara, kisha andika bei uliyopewa au uliolipa.","limitWeather":"Hali ya hewa ya wiki hii. Angalia mbingu, sikiliza utabiri wa redio au muulize afisa wa ugani kabla ya kukausha au kuvuna.","limitAflatoxin":"Aflatoxin kwenye nafaka. Aflatoxin haiwezi kuonekana wala kunukia. Usile wala usiuze nafaka yenye ukungu. Muulize afisa wa ugani.","limitPests":"Wadudu na magonjwa ya mimea. Muulize afisa wa ugani kuhusu tiba sahihi na matumizi salama ya dawa.","trustTitle":"Simu yako na faragha yako","trustBody":"Mavuno ni bure. Hakuna kuingia. Hakuna matangazo. Hakuna ufuatiliaji. Hakuna ruhusa ya intaneti kwenye app ya Android. Bei, machapisho, mavuno na mipangilio hubaki kwenye simu hii.","pricesTitle":"Kuhusu bei","pricesBody":"Kadi ya WFP inaonyesha bei halisi za soko za kila mwezi pamoja na chanzo, tarehe na aina ya bei iliyoonyeshwa. Hizi si bei za shambani wala bei ya leo sokoni kwako. Bei zako mwenyewe ni kumbukumbu zako kwenye simu hii.","noFeed":"Mavuno haina mfumo rasmi wa bei za moja kwa moja. Andika bei uliyopewa au uliolipa.","sourcesTitle":"Ushauri huu unatoka wapi","helpTitle":"Pata msaada kutoka serikalini","helpLead":"Hizi ni anwani rasmi kutoka kurasa za serikali. Mavuno haiendeshi laini hizi. Namba ikishindwa, fungua ukurasa wa chanzo.","helpMinistry":"Kituo cha simu cha wakulima, bila malipo: 0800 724 891. Jumatatu hadi Ijumaa, 8 asubuhi hadi 5 jioni. Barua pepe: info@kilimo.go.ke","helpKalro":"Kituo cha mawasiliano, bila malipo: 0800 721 741. Piga: 0111010100. Barua pepe: info@kalro.org","helpCall":"Piga {number}","helpSource":"Fungua ukurasa rasmi"},"month":{"dry":"Januari na Februari ni kati ya misimu miwili ya mvua. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Kausha nafaka jua tu wakati mvua haitarajiwi.","long":"Machi hadi Mei ni msimu wa mvua kubwa. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uangalie anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka kabisa tu.","cool":"Juni hadi Septemba kwa kawaida ni baridi kidogo na kavu. Sehemu zingine bado hupata mvua. Angalia anga kabla ya kukausha au kuvuna.","short":"Oktoba hadi Desemba ni msimu wa mvua fupi. Mvua inaweza kuja wakati wowote. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka kabisa tu.","etBega":"Oktoba hadi Januari ni msimu wa ukame wa Bega. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Baadhi ya nyanda za chini za kusini na kusini-mashariki zinaweza kupata mvua.","etBelg":"Februari hadi Mei ni msimu wa mvua fupi wa Belg. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","etKiremt":"Juni hadi Septemba ni msimu wa mvua kubwa wa Kiremt. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uangalie anga kabla ya kuvuna au kukausha.","mwWet":"Oktoba hadi Aprili ni msimu wa mvua kubwa. Mvua inaweza kuja wakati wowote, na kilele ni Januari na Februari. Angalia anga kabla ya kuvuna au kukausha.","mwDry":"Mei hadi Septemba kwa kawaida ni kavu. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu. Kausha nafaka jua wakati mvua haitarajiwi."},"share":{"postTitle":"Tuma chakula hiki kwa watu","staysOnPhone":"Chapisho lako hubaki kwenye simu hii hadi ulitume. Mavuno haitumi kitu kwa niaba yako.","numbersPublic":"Yeyote mwenye kiungo au msimbo wa QR anaweza kuona namba za simu.","whatsapp":"Tuma kwa WhatsApp","sms":"Tuma kwa SMS","copy":"Nakili ujumbe","copied":"Ujumbe umenakiliwa.","copyFailed":"Imeshindikana kunakili. Chagua maandishi na unakili.","qrTitle":"Skani ili kufungua orodha hii kwenye Mavuno","qrNote":"Kwenye simu nyingine, fungua kamera au kiskana cha QR. Itafungua Mavuno na orodha hii ya chakula.","qrAria":"Msimbo wa QR wa kufungua orodha hii ya chakula ya Mavuno","qrTooLong":"Orodha hii ni ndefu mno kwa msimbo mmoja wa QR. Tumia kiungo au shiriki orodha.","postMessage":"Chakula cha ziada kwenye Mavuno ({country}): {food}, {qty}. Mahali: {place}. Simu: {phone}. Fungua orodha: {url}","openList":"Fungua orodha:"},"harvest":{"title":"Mavuno yangu","lead":"Andika ulichovuna na ulichofanya kuhifadhi. Hubaki kwenye simu hii.","formTitle":"Ongeza mavuno","qtyLabel":"Kiasi","qtyPh":"Kwa mfano: 3","unitLabel":"Kiasi kimehesabiwa vipi?","conditionLabel":"Kavu au mbichi?","dry":"Kavu","fresh":"Mbichi","dryHint":"Kwa mahindi, kavu ni unyevu wa 13% au chini. Kwa nyanya, mbichi ni kawaida.","save":"Hifadhi mavuno","saved":"Mavuno yamehifadhiwa kwenye simu hii.","listTitle":"Rekodi za mavuno yangu","emptyTitle":"Bado hakuna rekodi za mavuno.","emptyBody":"Ongeza mavuno yako juu. Mavuno itatengeneza orodha ya kuhifadhi yenye tarehe.","recorded":"Imeandikwa: {date} · {condition}","kgTotal":"takriban kilo {kg}","checklistTitle":"Orodha ya kuhifadhi","due":"Tarehe: {date}","doneCount":"{done} kati ya {total} zimekamilika","sellTitle":"Uza sasa au hifadhi?","ownPrice":"Bei yako ya hivi karibuni ya {crop}: {price} {unit} huko {market} ({date}).","noOwn":"Bado hujaandika bei ya {crop} kwenye simu hii.","wfpLine":"WFP jumla huko {market}: {price} kwa {unit} ({date}).","noWfp":"Hakuna bei rejea ya WFP kwa zao hili.","sellMaize":"Mavuno haiwezi kutabiri bei za baadaye wala faida yako. Mahindi yakiwa makavu (13% au chini) na unaweza kuyahifadhi yamefungwa na juu ya sakafu, unaweza kusubiri na kufuatilia bei. Yakiwa mbichi, na ukungu au huwezi kuhifadhi vizuri, uza sasa.","sellMaizeWet":"Umeandika mahindi haya kama mbichi. Yakaushe hadi 13% au chini kabla ya kuhifadhi, au uza sasa.","sellTomato":"Mavuno haiwezi kutabiri bei za baadaye wala faida yako. Ukiweza kuhifadhi nyanya mahali pa baridi, hudumu takriban siku 4 hadi 7. Usipoweza kuzihifadhi mahali pa baridi au zikiwa zimeiva, ziuze au uzishiriki sasa.","delete":"Futa","confirmDelete":"Futa rekodi hii ya mavuno?","deleted":"Rekodi ya mavuno imefutwa.","errQty":"Weka kiasi.","errQtyNumber":"Weka kiasi kwa namba tu, kama 3.","errQtyHigh":"Weka kiasi chini ya 100,000."},"check":{"maizeTarp":"Weka mahindi kwenye turubai au mkeka safi, si ardhini. Zuia mvua, umande na wanyama.","maizeTurn":"Tandaza mahindi kwenye tabaka moja. Yapindue kila saa jua. Punje zilizokobolewa zipindue mara kadhaa kwa siku.","maizeTest":"Jaribu ukavu: uma punje safi. Mahindi makavu ni magumu na hupasuka kwa sauti kali. Mbichi ni laini na hushikilia meno. Rudia kila siku hadi yakauke.","maizeLimit":"Mahindi yakiwa bado mbichi baada ya siku 10 hadi 15, ukungu unaweza kumea. Yakaushe zaidi au omba msaada.","maizeStore":"Yakiwa makavu (13% au chini), yahifadhi yamefungwa kwenye mifuko safi isiyopitisha hewa (hermetic) kama PICS, juu ya pallets. Zuia panya.","tomatoHarvest":"Vuna asubuhi baridi. Weka matunda kivulini na mbali na jua kali.","tomatoSort":"Ondoa matunda yaliyoharibika. Panga kwenye kreti ngumu safi za plastiki. Usitumie magunia au neti nyekundu.","tomatoStore":"Weka matunda mahali pa baridi (13–15°C ukiweza) na uangalie kila siku.","tomatoSell":"Nyanya zilizoiva hudumu takriban siku 4 hadi 7 kwa 13–15°C. Uza au shiriki zilizoiva haraka usipoweza kuzihifadhi mahali pa baridi."},"backup":{"title":"Hifadhi nakala ya data yangu yote","lead":"Nakili maandishi haya ili kuhifadhi bei, machapisho, mavuno na mipangilio yako. Yatumie kuyahamishia kwenye simu mpya.","privacy":"Maandishi ya nakala yana namba zako za simu na rekodi. Yafiche.","export":"Tengeneza maandishi ya nakala","copy":"Nakili maandishi ya nakala","copied":"Maandishi ya nakala yamenakiliwa.","import":"Leta maandishi ya nakala","importPh":"Bandika maandishi yako ya nakala hapa","exportPh":"Gusa Tengeneza maandishi ya nakala kuona nakala yako hapa.","exportLabel":"Maandishi yako ya nakala","importLabel":"Bandika maandishi ya nakala","importOk":"Nakala imeletwa. Bei, machapisho, mavuno na mipangilio vimerejeshwa.","importErr":"Haya si maandishi halali ya nakala ya Mavuno. Hakuna kilichobadilishwa.","storageErr":"Imeshindikana kuhifadhi nakala kwenye simu hii. Huenda kumbukumbu imejaa; fanya nafasi na ujaribu tena.","confirm":"Leta nakala hii? Itabadilisha bei, machapisho, mavuno na mipangilio kwenye simu hii."},"calendar":{"title":"Misimu ya mvua nchini {country} (kwa kukausha na kuvuna)","long":"Mvua kubwa: Machi hadi Mei. Mvua hufanya kukausha kuwa kugumu. Angalia anga kabla ya kuvuna au kukausha.","short":"Mvua fupi: Oktoba hadi Desemba. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","other":"Baadhi ya maeneo ya pwani, Ziwa Victoria na nyanda za juu magharibi pia hupata mvua kati ya Juni na Agosti.","source":"Chanzo: Idara ya Hali ya Hewa ya Kenya, Hali ya Tabianchi nchini Kenya 2023. Ni misimu ya kawaida, si utabiri wa wiki hii.","sourceLink":"Fungua ripoti ya KMD","et1":"Belg (mvua fupi): Februari hadi Mei. Angalia anga kabla ya kuvuna au kukausha.","et2":"Kiremt (mvua kubwa): Juni hadi Septemba. Mvua hufanya kukausha kuwa kugumu. Funika mazao na uhifadhi nafaka iliyokauka tu.","et3":"Bega (msimu wa ukame): Oktoba hadi Januari. Baadhi ya nyanda za chini za kusini na kusini-mashariki bado hupata mvua.","etSource":"Chanzo: Taasisi ya Hali ya Hewa ya Ethiopia, Hali ya Tabianchi 2023. Ni misimu ya kawaida, si utabiri wa wiki hii.","etLink":"Fungua ripoti ya EMI","mw1":"Mvua kubwa: Oktoba hadi Aprili. Mvua nyingi hunyesha Novemba hadi Aprili, na kilele ni Januari na Februari.","mw2":"Msimu wa ukame: Mei hadi Septemba. Angalia nafaka iliyohifadhiwa kama kuna ukungu au wadudu.","mw3":"Mvua inaweza kuanza kwa kuchelewa. Angalia anga kabla ya kuvuna au kukausha. Hifadhi nafaka iliyokauka tu.","mwSource":"Chanzo: Idara ya Mabadiliko ya Tabianchi na Huduma za Hali ya Hewa ya Malawi, Hali ya Tabianchi Malawi 2025. Ni misimu ya kawaida, si utabiri wa wiki hii.","mwLink":"Fungua ripoti ya DCCMS"},"region":{"country":"Nchi","selectLabel":"Chagua nchi yako","title":"Nchi yako na soko lako","lead":"Chagua nchi yako. Bei, misimu ya mvua na anwani za serikali hufuata uchaguzi huu.","market":"Soko lako (hiari)","marketPh":"Kwa mfano: soko lako la karibu","marketHelp":"Mavuno hutumia hii kupendekeza masoko. Unaweza kuibadilisha baadaye katika Kuhusu.","verified":"Data ya ndani iliyothibitishwa","noData":"Hakuna data ya ndani iliyothibitishwa bado","noDataBody":"Hakuna data ya ndani iliyothibitishwa bado. Andika bei zako mwenyewe.","noDataSeason":"Hakuna data ya ndani iliyothibitishwa bado kuhusu misimu ya mvua nchini {country}.","noDataContacts":"Hakuna data ya ndani iliyothibitishwa bado kuhusu anwani za serikali nchini {country}.","aboutTitle":"Nchi na soko","aboutLead":"Bei, misimu ya mvua, anwani, sarafu na vipimo hufuata nchi yako. Data ya ndani iliyothibitishwa huonyeshwa tu pale tulipothibitisha chanzo rasmi.","saved":"Nchi imebadilishwa kuwa {country}.","guideNote":"Mwongozo huu wa jumla wa kuhifadhi unatumia vyanzo vya FAO. Si maalum kwa {country}.","guideWhere":"Ushauri huu unatoka: FAO. Ona Kuhusu.","checked":"Chanzo kimehakikiwa: {date}."}}};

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
  sms: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>',
  trash: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 7h16"></path><path d="M9 7V4h6v3"></path><path d="M6 7l1 13h10l1-13"></path><path d="M10 11v5M14 11v5"></path></svg>',
  clock: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path></svg>',
  check: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M5 12.5 10 17.5 19.5 7"></path></svg>',
  undo: '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 10h10a5 5 0 0 1 0 10h-4"></path><path d="M8 6l-4 4 4 4"></path></svg>'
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
  textSize: 'normal',
  prices: [],
  posts: [],
  harvests: [],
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
    out.push({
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
    });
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
  return {
    id: id, food: food, qty: qty, place: place, phone: phone,
    contact: contact, pickup: pickup, postedAt: ts, shared: !!isShared, collected: collected
  };
}

function sanitizePosts(raw) {
  if (!Array.isArray(raw)) return [];
  var out = [];
  raw.forEach(function (p) {
    if (!p || typeof p !== 'object') return;
    var post = postFromShared({ i: p.id, f: p.food, q: p.qty, p: p.place, n: p.phone, t: p.postedAt, a: p.contact, w: p.pickup, c: p.collected }, p.shared === true);
    if (post) out.push(post);
  });
  return out.slice(-500);
}

function loadPosts() {
  return sanitizePosts(loadJSON(STORE_KEYS.posts, []));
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
  var lines = [];
  var noData = !region.verified || !snap || !Array.isArray(snap.series) || !snap.series.length;
  if (!noData) {
    CROPS.forEach(function (crop) {
      var series = seriesFor(crop);
      var info = series ? bestWfpMarket(series) : null;
      if (!info) return;
      var t3 = t('prices.trend3', { change: trendChangeText(info.tr3) });
      var t12 = t('prices.trend12', { change: trendChangeText(info.tr12) });
      lines.push(
        '<li><span class="month-price-top"><strong>' + esc(t('crops.' + crop)) + '</strong> · ' + esc(info.market) + '</span>' +
        '<span class="month-price-main">' + esc(t('prices.refLatest', { price: money(info.latest[1]), unit: series.unit })) + '</span>' +
        '<span class="month-price-date">' + esc(fmtDate(info.latest[0])) + '</span>' +
        '<span class="month-trends">' + esc(t3) + ' · ' + esc(t12) + '</span></li>'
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
    (lines.length ? '<ul class="month-prices">' + lines.join('') + '</ul>' : '') +
    footer +
    '<button type="button" class="btn btn-secondary btn-small" data-goto="prices">' +
      '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="9"></circle><path d="M9 8h6M9 12h6M12 8v8"></path></svg>' +
      '<span>' + esc(t('home.monthLink')) + '</span>' +
    '</button>';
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

function langChoicesHtml(showDraft) {
  return LANGUAGES.map(function (l) {
    var active = l.code === state.lang;
    var pill = showDraft && l.draft ? '<span class="lang-draft">' + esc(t('langPicker.draft')) + '</span>' : '';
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
  renderHelp();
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
  if (els.welcomeLangs) els.welcomeLangs.innerHTML = langChoicesHtml(false);
  if (els.langList) els.langList.innerHTML = langChoicesHtml(true);
}

function pickWelcomeLanguage(lang) {
  if (LANG_CODES.indexOf(lang) === -1) return;
  if (lang === state.lang) return;
  state.lang = lang;
  applyLanguage();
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
  if (els.welcome) els.welcome.hidden = true;
  ['topbar', 'main', 'tabbar'].forEach(function (id) {
    var el = $(id);
    if (el) el.hidden = false;
  });
  applyLanguage();
  setTab('home', { focus: false, scroll: false });
  handleShareHash();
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
      '<p class="ref-price">' + esc(t('prices.refLatest', { price: money(latest[1]), unit: series.unit })) + '</p>' +
      '<p class="ref-perkg">' + esc(t('prices.perKg', { price: money(latest[1] / series.unitKg) })) + '</p>' +
      '<p class="meta-line">' + esc(fmtDate(latest[0])) + '</p>' +
      trendLine('prices.trend3', tr3) +
      trendLine('prices.trend12', tr12) +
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
      '<span class="ref-badge">' + esc(t('prices.refBadge')) + '</span>' +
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
        '<span class="my-pill">' + esc(t('prices.mine')) + '</span>' +
      '</div>' +
      '<p class="price-big">' + esc(money(latest.price)) + '</p>' +
      perKgHtml +
      changeHtml +
      '<p class="meta-line">' + esc(t('prices.updated', { date: fmtDate(latest.date) })) + '</p>' +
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
  els.priceAmount.value = '';
  els.priceDate.value = todayISO();
  if (els.priceDateDetails) els.priceDateDetails.open = false;
  els.priceStatus.textContent = existing ? t('prices.updatedToday') : t('prices.saved');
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
  state.lastPostedId = post.id;
  state.hideSurplusForm = false;
  els.surplusForm.reset();
  els.surplusStatus.textContent = t('surplus.postedStatus');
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
  if (!notice || !text) return;
  var isDraft = languageMeta(state.lang).draft === true;
  notice.classList.toggle('is-draft', isDraft);
  text.textContent = t(isDraft ? 'about.draftNotice' : 'about.draftNoticeStd');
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
  if (state.tab !== tab) hideToast();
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

  window.addEventListener('online', updateNetUI);
  window.addEventListener('offline', updateNetUI);
  window.addEventListener('hashchange', handleShareHash);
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
