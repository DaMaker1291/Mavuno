# Draft-language review list — Round 15

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 15 added **11 new keys** to English, Kiswahili and all five draft languages: the "Hear this page" button label, stop label and aria-label (`pageHelp.btn`, `pageHelp.stop`, `pageHelp.aria`), one short spoken help script for each of the seven screens (`pageHelp.home`, `pageHelp.guide`, `pageHelp.prices`, `pageHelp.surplus`, `pageHelp.harvest`, `pageHelp.save`, `pageHelp.about`), and the short visible word on the top-bar text-size button (`textSize.short`).

All draft text below lives in `EXTRA_PACKS.<code>.strings` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND15` in `lang-packs.js`. A fluent speaker should check that each line is short, natural and clear when read aloud on a phone.

## Keys added in all five draft languages (11)

- `pageHelp.btn`, `pageHelp.stop`, `pageHelp.aria` — visible words and aria-label on the "Hear this page" button / Stop reading
- `pageHelp.home`, `pageHelp.guide`, `pageHelp.prices`, `pageHelp.surplus`, `pageHelp.harvest`, `pageHelp.save`, `pageHelp.about` — 2–3 short spoken sentences per screen (placeholders such as `{recordPrice}` are replaced by the on-screen button name at run time)
- `textSize.short` — short visible word next to "Aa" in the top bar ("Text" in English)

## New draft text by language

### ki (Gĩkũyũ)

| Key | Round 15 draft (to review) | English reference |
|---|---|---|
| `pageHelp.btn` | Thikĩrĩria ukurasa ũyũ | Hear this page |
| `pageHelp.stop` | Tiga gũthoma | Stop reading |
| `pageHelp.aria` | Thikĩrĩria ukurasa ũyũ na mũgambo | Hear this page aloud |
| `pageHelp.home` | Ũmũthĩ: rora thogora waku, mavuno na irio ciigĩrĩire. / Thutha wa kũũria andũ a mbiĩ ithĩrĩ, gusa {recordPrice}. / Gusa {harvestRecord} kuona hatua cia kũuma na kũiga. | Today: check your price, harvest and spare food. / Tap {recordPrice} after you ask two traders. / Tap {harvestRecord} to see drying and storage steps. |
| `pageHelp.guide` | Hapa ũrĩkũrathĩma kũuma na kũiga mbembe na nyanya. / Thoma hatua cia mũmera waku na rora mĩthenya ya kũiga. / Gusa namba nini kuona kũrĩa ũtaaro watoka. | Here you learn to dry and store maize and tomatoes. / Read the steps for your crop and check the storage dates. / Tap a small number to see where the advice comes from. |
| `pageHelp.prices` | Hapa ũrĩkũiga thogora ũrĩa wakũheire na kuona thogora cia soko cia WFP. / Andĩka soko na thogora, thutha ũcio gusa {savePrice}. / Thogora cia WFP nĩ cia kũhũria, ti thogora wa ũmũthĩ wa soko yaku. | Here you save the price you were offered and see WFP market prices. / Type the market and price, then tap {savePrice}. / WFP prices are wholesale and not today's price at your market. |
| `pageHelp.surplus` | Hapa ũrĩkũandĩka irio ciigĩrĩire nĩguo shule, kĩũngũ kana jirani akũhũrĩre. / Andĩka irio, mahali na namba ya thimũ, thutha ũcio gusa {postFood}. / Gusa {shareList} kũtũma mũtaratara waku wothe kũrĩ mũndũ ũrĩa ũhũrĩtie. | Here you post spare food so a school, charity or neighbour can call you. / Fill in the food, place and phone number, then tap {postFood}. / Tap {shareList} to send your whole list to someone you trust. |
| `pageHelp.harvest` | Hapa ũrĩkũandĩka ũrĩa wavunire na ũrĩa ũigire. / Chagua kimera na kĩgero, thutha ũcio gusa {saveHarvest}. / Mavuno nĩ wateng'era mũtaratara wa kũiga wenye mĩthenya na ũkũteithia kuamua kũuza rĩu kana kũiga. | Here you record what you harvested and how you stored it. / Choose the food and amount, then tap {saveHarvest}. / Mavuno makes a storage checklist with dates and helps you decide whether to sell now or store. |
| `pageHelp.save` | Hapa nĩ njĩra igĩrĩ cia kũiga Mavuno thimũ-inĩ yaku. / Gusa {downloadHtml} nĩ ũndũ wa faili ĩmwe ĩtũmĩkaga bila intaneti. / Kana gusa {downloadApk} nĩ ũndũ wa thimũ cia Android. | Here are two ways to keep Mavuno on your phone. / Tap {downloadHtml} for the one-file copy that works without internet. / Or tap {downloadApk} for Android phones. |
| `pageHelp.about` | Hapa ũrĩkũchagua bũrũri waku na soko, na kuona kũrĩa ũtaaro watoka. / Mavuno nĩ wa gũtirĩ mbeeca, ũtirĩ matangazo, na ũigaga thogora na maandĩko maku thimũ-inĩ ĩĩ. / Nĩ ũndũ wa ũteithio wa ũrĩmi, ũria namba ya gavumenti ĩandĩkĩtĩre hapa. | Here you choose your country and market, and see where the advice comes from. / Mavuno is free, has no ads and keeps your prices and posts on this phone. / For farming help, call the government number listed here. |
| `textSize.short` | Maandĩko | Text |

### luo (Dholuo)

| Key | Round 15 draft (to review) | English reference |
|---|---|---|
| `pageHelp.btn` | Winj ukurasa ma | Hear this page |
| `pageHelp.stop` | Twe kwano | Stop reading |
| `pageHelp.aria` | Winj ukurasa ma gi dwol | Hear this page aloud |
| `pageHelp.home` | Kawuono: ne nengo mari, ikayo mari kod chiemo mokalo. / Bang' penjo jo-ohala ariyo, diy {recordPrice}. / Diy {harvestRecord} mondo ine tije mar chodo kod kano. | Today: check your price, harvest and spare food. / Tap {recordPrice} after you ask two traders. / Tap {harvestRecord} to see drying and storage steps. |
| `pageHelp.guide` | Kae inyalo puonjore chodo kod kano oduma gi nyanya. / Som tije mag cham mari kendo ne ndalo mag kano. / Diy namba matin mondo ine kuma pwonjo oa. | Here you learn to dry and store maize and tomatoes. / Read the steps for your crop and check the storage dates. / Tap a small number to see where the advice comes from. |
| `pageHelp.prices` | Kae in ika nengo misek kendo ine nengo mag soko mag WFP. / Ndik soko gi nengo, eka diy {savePrice}. / Nengo mag WFP mag jumla, ok nengo mar kawuono e soko mari. | Here you save the price you were offered and see WFP market prices. / Type the market and price, then tap {savePrice}. / WFP prices are wholesale and not today's price at your market. |
| `pageHelp.surplus` | Kae indiko chiemo mokalo mondo skul, charity kata jirani oluong. / Ndik chiemo, kama, kod namba mar simu, eka diy {postFood}. / Diy {shareList} mondo ior list mari duto ne ng'at ma igeno. | Here you post spare food so a school, charity or neighbour can call you. / Fill in the food, place and phone number, then tap {postFood}. / Tap {shareList} to send your whole list to someone you trust. |
| `pageHelp.harvest` | Kae indiko gima ikayo kod kaka ikan. / Yier cham gi adiera, eka diy {saveHarvest}. / Mavuno ndeysono list mar kano ma nende ndalo kendo okonyi yiero kata iluokie kawuono kata ika. | Here you record what you harvested and how you stored it. / Choose the food and amount, then tap {saveHarvest}. / Mavuno makes a storage checklist with dates and helps you decide whether to sell now or store. |
| `pageHelp.save` | Kae nitie yore ariyo mar kano Mavuno e simu mari. / Diy {downloadHtml} ni fail achiel ma tiyo maonge intaneti. / Kata diy {downloadApk} ne simu mag Android. | Here are two ways to keep Mavuno on your phone. / Tap {downloadHtml} for the one-file copy that works without internet. / Or tap {downloadApk} for Android phones. |
| `pageHelp.about` | Kae iyiero piny mari gi soko, kendo ine kuma pwonjo oa. / Mavuno en maonge pesa, onge advertisement, kendo kano nengo gi post mari e simu ma. / Ne konyruok mar pur, luong namba ya serikal ma nondiki kae. | Here you choose your country and market, and see where the advice comes from. / Mavuno is free, has no ads and keeps your prices and posts on this phone. / For farming help, call the government number listed here. |
| `textSize.short` | Ndiko | Text |

### kam (Kikamba)

| Key | Round 15 draft (to review) | English reference |
|---|---|---|
| `pageHelp.btn` | Thikĩlĩsya ukurasa ũũ | Hear this page |
| `pageHelp.stop` | Tiga kũsoma | Stop reading |
| `pageHelp.aria` | Thikĩlĩsya ukurasa ũũ na mũgambo | Hear this page aloud |
| `pageHelp.home` | Ũmũnthĩ: tala bei syaku, mavuno na lĩu sya kĩtheu. / Ĩtina wa kũkũlya andũ a mbee elĩ, nyeta {recordPrice}. / Nyeta {harvestRecord} kuona matalaa ma kũuma na kũĩka. | Today: check your price, harvest and spare food. / Tap {recordPrice} after you ask two traders. / Tap {harvestRecord} to see drying and storage steps. |
| `pageHelp.guide` | Ava ũkũmanyĩsya kũuma na kũĩka mbemba na inyaanya. / Soma matalaa ma mũmĩla waku na tala mĩthenya ya kũĩka. / Nyeta namba nini kuona kũla ũtaaro watoka. | Here you learn to dry and store maize and tomatoes. / Read the steps for your crop and check the storage dates. / Tap a small number to see where the advice comes from. |
| `pageHelp.prices` | Ava ũkũĩka bei ĩla wakũnengie na kuona bei sya ndunyu sya WFP. / Andĩka ndunyu na bei, ĩtina ũu nyeta {savePrice}. / Bei sya WFP nĩ sya kĩtheu kĩmwe, ti bei ya ũmũnthĩ ndunyu-inĩ yaku. | Here you save the price you were offered and see WFP market prices. / Type the market and price, then tap {savePrice}. / WFP prices are wholesale and not today's price at your market. |
| `pageHelp.surplus` | Ava ũkũandĩka lĩu ila syĩtheu nĩguo shule, kĩũngũ kana jirani akũĩte. / Andĩka lĩu, vandũ na namba ya simu, ĩtina ũu nyeta {postFood}. / Nyeta {shareList} kũtũma orodha yaku yothe kũrĩ mũndũ ũla ũĩsĩte. | Here you post spare food so a school, charity or neighbour can call you. / Fill in the food, place and phone number, then tap {postFood}. / Tap {shareList} to send your whole list to someone you trust. |
| `pageHelp.harvest` | Ava ũkũandĩka ĩla wavuna na ũndũ wa kũĩka. / Chagua ĩmĩla na kiasi, ĩtina ũu nyeta {saveHarvest}. / Mavuno nĩwathanga orodha ya kũĩka yenye mĩthenya na ũkũtetesya kuamua kũsya ndaĩ kana kũĩka. | Here you record what you harvested and how you stored it. / Choose the food and amount, then tap {saveHarvest}. / Mavuno makes a storage checklist with dates and helps you decide whether to sell now or store. |
| `pageHelp.save` | Ava nĩ njĩra igĩlĩ sya kũĩka Mavuno simu-inĩ yaku. / Nyeta {downloadHtml} nĩ ũndũ wa faili ĩmwe ĩtũmĩkana bila intaneti. / Kana nyeta {downloadApk} nĩ ũndũ wa simu sya Android. | Here are two ways to keep Mavuno on your phone. / Tap {downloadHtml} for the one-file copy that works without internet. / Or tap {downloadApk} for Android phones. |
| `pageHelp.about` | Ava ũkũchagua nchi yaku na ndunyu, na kuona kũla ũtaaro watoka. / Mavuno nĩ wa gũtirĩ mbesa, ũtirĩ matangazo, na ũikaga bei na maandĩko maku simu-inĩ ĩĩ. / Nĩ ũndũ wa ũtethyo wa ũlĩmi, ĩta namba ya gavamenti ĩandĩkĩtwe ava. | Here you choose your country and market, and see where the advice comes from. / Mavuno is free, has no ads and keeps your prices and posts on this phone. / For farming help, call the government number listed here. |
| `textSize.short` | Maandĩko | Text |

### bxk (Lubukusu)

| Key | Round 15 draft (to review) | English reference |
|---|---|---|
| `pageHelp.btn` | Wulila ukurasa uno | Hear this page |
| `pageHelp.stop` | Lekha khwasoma | Stop reading |
| `pageHelp.aria` | Wulila ukurasa uno khu lusango | Hear this page aloud |
| `pageHelp.home` | Lelo: lola pei yao, ebikhweya nende khulia khuli khubakana. / Nibamalile khureba abalimi babili, nyeta {recordPrice}. / Nyeta {harvestRecord} khulola injira shia khukoma nende khurinda. | Today: check your price, harvest and spare food. / Tap {recordPrice} after you ask two traders. / Tap {harvestRecord} to see drying and storage steps. |
| `pageHelp.guide` | Aha wekhayila khukoma nende khurinda kamayindi nende enyanya. / Soma injira shia kamayindi kao nende lola ebise bia khurinda. / Nyeta namba ndototo khulola shia kamayila karura. | Here you learn to dry and store maize and tomatoes. / Read the steps for your crop and check the storage dates. / Tap a small number to see where the advice comes from. |
| `pageHelp.prices` | Aha urindanga pei shia uhewe nende khulola pei sha esoko sha WFP. / Andika esoko nende pei, khubamalile nyeta {savePrice}. / Pei sha WFP ni shia esoko khabone, shiti pei ya lelo mu soko yao tawe. | Here you save the price you were offered and see WFP market prices. / Type the market and price, then tap {savePrice}. / WFP prices are wholesale and not today's price at your market. |
| `pageHelp.surplus` | Aha wandikanga khulia khuli khubakana nende shule, charity no jirani akhuyete. / Andika khulia, habundu nende namba ya simu, khubamalile nyeta {postFood}. / Nyeta {shareList} khukhurumila orodha yao yosi khu mundu ukhufaana naye. | Here you post spare food so a school, charity or neighbour can call you. / Fill in the food, place and phone number, then tap {postFood}. / Tap {shareList} to send your whole list to someone you trust. |
| `pageHelp.harvest` | Aha wandikanga shia weya nende shia ukhola khurinda. / Londa kamayindi nende bunene, khubamalile nyeta {saveHarvest}. / Mavuno kakholekha orodha ya khurinda ne ebise khandi khukhukhoonya khukhamua khurisia sasa no khurinda. | Here you record what you harvested and how you stored it. / Choose the food and amount, then tap {saveHarvest}. / Mavuno makes a storage checklist with dates and helps you decide whether to sell now or store. |
| `pageHelp.save` | Aha khali injira shibili shia khurinda Mavuno khu simu yao. / Nyeta {downloadHtml} khulwa faili ndala ikholanga shilibulaho internet. / No nyeta {downloadApk} khulwa simu sha Android. | Here are two ways to keep Mavuno on your phone. / Tap {downloadHtml} for the one-file copy that works without internet. / Or tap {downloadApk} for Android phones. |
| `pageHelp.about` | Aha ulondanga liloba lyao nende esoko, khandi ulola shia kamayila karura. / Mavuno ni ka bwiishila, kakali nende matangazo, khandi karendanga pei nende ebhiandikwe biao mu simu ino. / Khulwa obuunyi bwa amashamba, bweta namba ya serikali iliandikwe aha. | Here you choose your country and market, and see where the advice comes from. / Mavuno is free, has no ads and keeps your prices and posts on this phone. / For farming help, call the government number listed here. |
| `textSize.short` | Biandikwe | Text |

### so (Soomaali)

| Key | Round 15 draft (to review) | English reference |
|---|---|---|
| `pageHelp.btn` | Maqal boggan | Hear this page |
| `pageHelp.stop` | Jooji akhriska | Stop reading |
| `pageHelp.aria` | Maqal boggan cod ahaan | Hear this page aloud |
| `pageHelp.home` | Maanta: hubi qiimahaaga, dalaggayga iyo cunto dheeraadka ah. / Ka dib marka aad waydiiyo laba ganacsato, taabo {recordPrice}. / Taabo {harvestRecord} si aad u aragto tallaabooyinka qallajinta iyo kaydinta. | Today: check your price, harvest and spare food. / Tap {recordPrice} after you ask two traders. / Tap {harvestRecord} to see drying and storage steps. |
| `pageHelp.guide` | Halkan waxaad ku barataa sida loo qallajiyo oo loo kaydiyo galley iyo yaanyo. / Akhri tallaabooyinka dalaggaaga oo eeg taariikhaha kaydinta. / Taabo nambar yar si aad u aragto halka taladu ka timid. | Here you learn to dry and store maize and tomatoes. / Read the steps for your crop and check the storage dates. / Tap a small number to see where the advice comes from. |
| `pageHelp.prices` | Halkan waxaad kaydinaysaa qiimaha laguu soo bandhigay oo aad aragtaa qiimaha suuqyada WFP. / Qor suuqa iyo qiimaha, kadibna taabo {savePrice}. / Qiimaha WFP waa jumlad, ma aha qiimaha maanta ee suuqaaga. | Here you save the price you were offered and see WFP market prices. / Type the market and price, then tap {savePrice}. / WFP prices are wholesale and not today's price at your market. |
| `pageHelp.surplus` | Halkan waxaad dhejinaysaa cunto dheeraad ah si dugsi, hay'ad ama deris uu ku soo waco. / Qor cuntada, goobta iyo lambarka taleefanka, kadibna taabo {postFood}. / Taabo {shareList} si aad liiskaaga oo dhan ugu dirto qof aad aaminto. | Here you post spare food so a school, charity or neighbour can call you. / Fill in the food, place and phone number, then tap {postFood}. / Tap {shareList} to send your whole list to someone you trust. |
| `pageHelp.harvest` | Halkan waxaad qoraysaa wixii aad goosatay iyo sida aad u kaydisay. / Dooro dalagga iyo cadadka, kadibna taabo {saveHarvest}. / Mavuno wuxuu sameeyaa liis kaydin oo taariikho leh wuxuuuna kaa caawinayaa inaad go'aansato inaad hadda iibiso ama kaydiso. | Here you record what you harvested and how you stored it. / Choose the food and amount, then tap {saveHarvest}. / Mavuno makes a storage checklist with dates and helps you decide whether to sell now or store. |
| `pageHelp.save` | Halkan waxaa ku qoran laba siyaabood oo Mavuno taleefankaaga ku hayso. / Taabo {downloadHtml} si aad u hesho fayl keli ah oo shaqeeya internet la'aan. / Ama taabo {downloadApk} taleefannada Android. | Here are two ways to keep Mavuno on your phone. / Tap {downloadHtml} for the one-file copy that works without internet. / Or tap {downloadApk} for Android phones. |
| `pageHelp.about` | Halkan waxaad dooranaysaa dalkaaga iyo suuqaaga, oo aad aragtaa halka taladu ka timid. / Mavuno waa bilaash, ma laha xayeysiis, wuxuuna qiimahaaga iyo qoraalladaada ku hayaa taleefankan. / Caawimaad beereed, wac lambarka dowladda ee halkan ku qoran. | Here you choose your country and market, and see where the advice comes from. / Mavuno is free, has no ads and keeps your prices and posts on this phone. / For farming help, call the government number listed here. |
| `textSize.short` | Qoraal | Text |

## Kiswahili (checked language, for reference)

| Key | Kiswahili |
|---|---|
| `pageHelp.btn` | Sikiliza ukurasa huu |
| `pageHelp.stop` | Simamisha kusoma |
| `pageHelp.aria` | Sikiliza ukurasa huu kwa sauti |
| `pageHelp.home` | Leo: angalia bei yako, mavuno na chakula cha ziada. / Baada ya kuuliza wafanyabiashara wawili, gusa {recordPrice}. / Gusa {harvestRecord} kuona hatua za kukausha na kuhifadhi. |
| `pageHelp.guide` | Hapa unajifunza kukausha na kuhifadhi mahindi na nyanya. / Soma hatua za zao lako na uangalie tarehe za kuhifadhi. / Gusa namba ndogo kuona chanzo cha ushauri. |
| `pageHelp.prices` | Hapa unahifadhi bei uliyopewa na kuona bei za soko za WFP. / Andika soko na bei, kisha gusa {savePrice}. / Bei za WFP ni za jumla, si bei ya leo sokoni kwako. |
| `pageHelp.surplus` | Hapa unatangaza chakula cha ziada ili shule, shirika au jirani akuite. / Andika chakula, mahali na namba ya simu, kisha gusa {postFood}. / Gusa {shareList} kutuma orodha yako yote kwa mtu unayemwamini. |
| `pageHelp.harvest` | Hapa unaandika ulichovuna na jinsi ulivyohifadhi. / Chagua zao na kiasi, kisha gusa {saveHarvest}. / Mavuno hutengeneza orodha ya kuhifadhi yenye tarehe na kukusaidia kuamua kama kuuza sasa au kuhifadhi. |
| `pageHelp.save` | Hapa kuna njia mbili za kuweka Mavuno kwenye simu yako. / Gusa {downloadHtml} kwa nakala ya faili moja inayofanya kazi bila mtandao. / Au gusa {downloadApk} kwa simu za Android. |
| `pageHelp.about` | Hapa unachagua nchi yako na soko, na kuona ushauri unatoka wapi. / Mavuno ni bure, haina matangazo, na huhifadhi bei na machapisho yako kwenye simu hii. / Kwa msaada wa kilimo, piga namba ya serikali iliyoandikwa hapa. |
| `textSize.short` | Maandishi |
