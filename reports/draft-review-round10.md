# Draft-language review list — Round 10

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

This file lists every draft-language string that was **added or edited in Round 10**, so a fluent speaker can find exactly what to review. All of these live in `EXTRA_PACKS.<code>.strings` in `app.js`; the same list is stored in the `DRAFT_REVIEW_ROUND10` object right after the `EXTRA_PACKS` block.

The 32 `read.*` keys are intentionally absent from draft languages: read-aloud and easy-text are offered only in English and Kiswahili, and the Listen buttons are hidden in draft languages.

## Keys added in all five draft languages (22)

- `home.heroEyebrow`, `home.heroTitle`, `home.heroText`, `home.heroNote`, `home.recordToday`, `home.openGuide`, `home.pricesLink`
- `prices.shareWhatsApp`, `prices.shareSms`, `prices.shareWfp`, `prices.shareOwn`, `prices.shareWfpAria`, `prices.shareOwnAria`, `prices.shareSmsWfpAria`, `prices.shareSmsOwnAria`
- `draft.title`, `draft.notice`, `draft.dismiss`, `draft.reopen`, `draft.bar`, `draft.gapTitle`, `draft.gapBody` (the bilingual draft notice, the draft bar, and the untranslated-text warning)

## Edited text by language (before → after)

### ki

| Key | Before (Round 9 draft) | After (Round 10 draft, to review) |
|---|---|---|
| `meta.desc` | Ũtaaro wa bũrũri bila intaneti wa kũuma na kũiga mbembe na nyanya, ubao wa thogora wa ndunyu, na ubao wa irio kĩrĩũ. Kũrĩ wakulima a mbembe na nyanya. Data ya haũ ĩrĩ kũhonoka kũrĩ Kenya, Ethiopia na Malawi. | Ũtaaro wa gũtirĩ mbeeca bila intaneti wa kũuma na kũiga mbembe na nyanya, ubao wa thogora wa ndunyu, na ubao wa irio kĩrĩũ. Kũrĩ wakulima a mbembe na nyanya. Data ya haũ ĩrĩ kũhonoka kũrĩ Kenya, Ethiopia na Malawi. |
| `home.lead` | Maũndũ matatũ ma kũrora ũmũthĩ. | Rora thogora waku, mavuno na irio ciigĩrĩire. |
| `home.harvestTitle` | Irio ciakwa: nyige kana ndie? | Nyige kana ndie? |
| `home.priceTitle` | Thogora nĩ gũrĩ ũmũthĩ? | Thogora ciaku iria ũigĩtĩre |
| `home.shareTitle` | Nũ ũngĩtũmĩra irio ciigĩrĩire? | Irio ciigĩrĩire |
| `home.monthLink` | Rora thogora | Rora thogora ciothe |
| `home.monthData` | Data ya hĩndĩ ya WFP: {date}. | Data ya hĩndĩ ya WFP: {date}. Ti thogora wa ũmũthĩ ndunyu-inĩ yaku. |
| `prices.title` | Ubao wa thogora wa ndunyu | Thogora |
| `prices.lead` | Andĩka thogora ũrĩa wakũheire kana ũrĩa walipire. Rora mũtaratara wa thogora ciaku mwene. | Andĩka thogora ũrĩa wakũheire. Rora thogora cia soko cia WFP. Gawana na gũtinya kũmwe. |
| `prices.disclaimer` | Mavuno ndĩĩmenya thogora wa ũmũthĩ ndunyu-inĩ yaku na ndĩrĩ ũhoro wa thogora wa rĩu rĩrĩa. Kadi ya WFP ĩtonya thogora cia ndunyu nene cia tarĩki, ti thogora wa ndunyu yaku. Ũũrie andũ arĩa kũhũrũra, kisha andĩka ũrĩa wakũheire kana ũrĩa walipire. Thogora ciaku ti cia mbere. | Mavuno ndĩĩmenya thogora wa ũmũthĩ ndunyu-inĩ yaku. Ũũrie andũ arĩa kũhũrũra. Kisha andĩka ũrĩa wakũheire kana ũrĩa walipire. Thogora ciaku ti thogora wa mbere. |
| `prices.listTitle` | Mũtaratara wa thogora ciakwa thimũ-inĩ ĩĩ | Thogora ciakwa iria ũigĩtĩre thimũ-inĩ ĩĩ |
| `prices.listNote` | Nĩ thogora ciaku mwene tu. Ti thogora cia mbere. | Nĩ thogora ciaku mwene iria ũigĩtĩre thimũ-inĩ ĩĩ tu. Ti thogora cia mbere. |
| `prices.refTitle` | Thogora cia WFP cia kũonanĩria (ti cia ndunyu yaku) | Thogora cia soko cia WFP |
| `prices.refBadge` | WFP | Ti thogora wa ũmũthĩ |
| `prices.refNote` | Thogora cia ndunyu nene kuuma WFP. Kadi ĩtonya mũtaratara wa thogora ma mweri o mweri kũrĩ ndunyu, na ũhĩndũre wa mĩeri 3 na 12 rĩrĩa data ĩrĩ. Ti thogora wa mũrĩmi, ti wa ũmũthĩ, na ti wa ndunyu yaku. | Thogora cia ndunyu nene kuuma WFP. Nĩ cia tarĩki, ti thogora wa ũmũthĩ ndunyu-inĩ yaku. |
| `prices.refNoteAny` | Thogora cia ndunyu cia WFP pamoja na mũthemba wa thogora ũrĩa ũtonyekĩte kũrĩ ndunyu o yothe. Kila ndunyu ĩrĩ na mũtaratara halisi wa thogora ma mweri o mweri na ũhĩndũre wa mĩeri 3 na 12 rĩrĩa data ĩrĩ. Iti thogora wa mũrĩmi, ti wa ũmũthĩ, na ti wa ndunyu yaku. | Thogora cia soko cia WFP. Nĩ cia tarĩki, ti thogora wa ũmũthĩ ndunyu-inĩ yaku. |
| `region.selectLabel` | Chagua bũrũri waku | Thuura bũrũri waku |
| `region.lead` | Chagua bũrũri waku. Thogora, ihinda cia mbura na mawasiliano ma serikali nĩkũũmĩrĩra ũchaguzi ũyũ. | Thuura bũrũri waku. Thogora, ihinda cia mbura na mawasiliano ma serikali nĩkũũmĩrĩra ũthuuri ũyũ. |
| `region.marketHelp` | Mavuno ĩtũmĩra ĩĩ kũũmĩrĩra ndunyu. Nĩũngĩhĩndũra thutha-inĩ bũrũri-inĩ wa Ũhoro. | Mavuno ĩtũmĩra ĩĩ kũũmĩrĩra ndunyu. Nĩũngĩhĩndũra thutha-inĩ, harĩ Ũhoro. |
| `about.lead` | Mavuno nĩ ũtaaro wa bũrũri wa wakulima a mbembe na nyanya. Nĩ ũtaaro tu, ti gũcookera ũtaaro wa afisa wa ũrĩmi. | Mavuno nĩ ũtaaro wa gũtirĩ mbeeca, ũrĩa ũtũmĩkaga bila intaneti, kũrĩ wakulima a mbembe na nyanya. Nĩ ũtaaro tu, ti gũcookera ũtaaro wa afisa wa ũrĩmi. |
| `about.trustBody` | Mavuno nĩ wa bũrũri. Gũtirĩ kũingĩra. Gũtirĩ matangazo. Gũtirĩ kũũmĩrĩra. Gũtirĩ ruhusa ya intaneti kũrĩ programu ya Android. Thogora, maandĩko, mavuno na mĩtaratũ nĩ ikaga thimũ-inĩ ĩĩ. | Mavuno nĩ wa gũtirĩ mbeeca. Gũtirĩ kũingĩra. Gũtirĩ matangazo. Gũtirĩ kũũmĩrĩra. Gũtirĩ ruhusa ya intaneti kũrĩ programu ya Android. Thogora, maandĩko, mavuno na mĩtaratũ nĩ ikaga thimũ-inĩ ĩĩ. |
| `langPicker.draftNote` | Rũthiomi rũũ nĩ rasimu. Mũndũ ũrĩmenya rũthiomi rũrĩ ndarora. | Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ ithiomi cia rasimu. Mũndũ ũrĩmenya ithiomi ici ndarora. |

### luo

| Key | Before (Round 9 draft) | After (Round 10 draft, to review) |
|---|---|---|
| `home.lead` | Weche adek ma inyalo ne kawuono. | Ne nengo mari, ikayo mari kodi chiemo mokalo. |
| `home.harvestTitle` | Chiemo chana: akane kata akane ni? | Kan kata ngat? |
| `home.priceTitle` | Nengo en adi kawuono? | Nengo mari mondiki e simu ma |
| `home.shareTitle` | Ng’a manyalo tiyo gi chiemo mokalo? | Chiemo mokalo |
| `home.monthLink` | Ne nengo | Ne nengo duto |
| `home.monthData` | Data manyo mar WFP: {date}. | Data manyo mar WFP: {date}. Ok en nengo mar kawuono e chiro mari. |
| `prices.title` | Bao mar nengo mag chiro | Nengo |
| `prices.lead` | Ndik nengo misek kata misembo. Ne lokruok mar nengo mari kendi. | Ndik nengo misek. Ne nengo mag soko mag WFP. Pog gi diyo achiel. |
| `prices.disclaimer` | Mavuno ok ing’eyo nengo mar kawuono e chiro mari, kendo onge nengo manyiso chiro sani. Bao mar WFP nyiso nengo mag chiro maduong’ mokwong ichoko gi lokruok, ok nengo mar chiro mari. Penj jochiro, kae to ndik misek kata misembo. Nengo mari ok gin nengo mar sirkal. | Mavuno ok ing’eyo nengo mar kawuono e chiro mari. Penj jochiro. Kae to ndik misek kata misembo. Nengo mari ok gin nengo mar sirkal. |
| `prices.listTitle` | Lokruok mar nengo maga e simu ma | Nengo maga mondiki e simu ma |
| `prices.listNote` | Nengo mondiki in kendi. Ok gin nengo mar sirkal. | Nengo mondiki e simu ma kende. Ok gin nengo mar sirkal. |
| `prices.refTitle` | Nengo mar WFP manyiso (ok mag chiro mari) | Nengo mag soko mag WFP |
| `prices.refBadge` | WFP | Ok nengo mar kawuono |
| `prices.refNote` | Nengo mag chiro maduong’ moa kuom ne mawa WFP. Bao nyiso ranyisi mar nengo mag dwe ka dwe kuom chiro moro amora gi lokruok kuom dwe 3 gi 12 kaka data ofwenyo. Ok gin nengo mar jopur, ok mar kawuono, kendo ok mar chiro mari. | Nengo mag chiro maduong’ moa kuom WFP. Gin mag tarik, ok nengo mar kawuono e chiro mari. |
| `prices.refNoteAny` | Nengo mag chiro mar WFP gi kit nengo manyisore e chiro ka mo amora. Chiro ka mo amora nigi ranyisi madier mar nengo mag dwe ka dwe gi lokruok kuom dwe 3 gi 12 kaka data ofwenyo. Ok gin nengo mar jopur, ok mar kawuono, kendo ok mar chiro mari. | Nengo mag soko mag WFP. Gin mag tarik, ok nengo mar kawuono e chiro mari. |

### kam

| Key | Before (Round 9 draft) | After (Round 10 draft, to review) |
|---|---|---|
| `meta.desc` | Ũtangi wa bũrũri bila intaneti wa kũuma na kũĩka mbemba na inyaanya, ubao wa bei wa ndunyu, na ubao wa lĩu sya kũgawana. Kwa amĩmi a mbemba na inyaanya. Data ya kĩvũlũ ĩrĩ kũtĩkĩlwa kwa Kenya, Ethiopia na Malawi. | Ũtangi wa gũtirĩ mbesa bila intaneti wa kũuma na kũĩka mbemba na inyaanya, ubao wa bei wa ndunyu, na ubao wa lĩu sya kĩtheu. Kũrĩ amĩmi a mbemba na inyaanya. Data ya haũ ĩlĩ kũhonoka kũrĩ Kenya, Ethiopia na Malawi. |
| `home.lead` | Maũndũ matatũ ma kũtala ũmũnthĩ. | Tala bei syaku, mavuno na lĩu sya kĩtheu. |
| `home.harvestTitle` | Lĩu syakwa: nĩsyĩke kana nĩsyendie? | Ĩke kana ndie? |
| `home.priceTitle` | Bei nĩ ĩrĩ ũmũnthĩ? | Bei syaku mwene simu-inĩ ĩĩ |
| `home.shareTitle` | Nũ ũngĩtũmĩa lĩu sya kĩtheu? | Lĩu sya kĩtheu |
| `home.monthLink` | Tala bei | Tala bei syonthe |
| `home.monthData` | Data ya mbeli ya WFP: {date}. | Data ya mbeli ya WFP: {date}. Ti bei ya ũmũnthĩ ndunyu-inĩ yaku. |
| `prices.title` | Ubao wa bei wa ndunyu | Bei |
| `prices.lead` | Andĩka bei ĩla wakũnengie kana ĩla walipie. Tala mũtalaatara wa bei syaku mwene. | Andĩka bei ĩla wakũnengie. Tala bei sya ndunyu sya WFP. Gawana na kũtĩna kũmwe. |
| `prices.disclaimer` | Mavuno ndĩĩmenya bei ya ũmũnthĩ ndunyu-inĩ yaku, na ndĩĩna data ya bei ya sasa. Kadi ya WFP ĩonyesha bei sya ndunyu nene syĩ na tarĩki na hĩndũko, ti bei ya ndunyu yaku. Ũũlĩe andũ a kũlinga, kisha andĩka ĩla wakũnengie kana walipie. Bei syaku ti sya mbeli. | Mavuno ndĩĩmenya bei ya ũmũnthĩ ndunyu-inĩ yaku. Ũũlĩe andũ a kũlinga. Kisha andĩka ĩla wakũnengie kana walipie. Bei syaku ti bei sya mbeli. |
| `prices.listTitle` | Mũtalaatara wa bei syakwa simu-inĩ ĩĩ | Bei syakwa simu-inĩ ĩĩ |
| `prices.listNote` | Ni bei syaku mwene tu. Ti bei sya mbeli. | Ni bei syaku mwene ilĩ ĩkĩtwe simu-inĩ ĩĩ tu. Ti bei sya mbeli. |
| `prices.emptyTitle` | Gũtirĩ bei ĩngĩ. | Gũtirĩ bei rĩu. |
| `prices.refTitle` | Bei sya WFP sya ngelekanyo (ti sya ndunyu yaku) | Bei sya ndunyu sya WFP |
| `prices.refBadge` | WFP | Ti bei ya ũmũnthĩ |
| `prices.refNote` | Bei sya ndunyu nene kuuma WFP. Kadi ĩonyesha mũtalaatara halisi wa bei sya kila mwai kũrĩ ndunyu na hĩndũko ya myai 3 na 12 ĩvinda data ĩtũmĩkĩtye. Ti bei ya mũmi, ti ya ũmũnthĩ, na ti ya ndunyu yaku. | Bei sya ndunyu nene kuuma WFP. Nĩ sya tarĩki, ti bei ya ũmũnthĩ ndunyu-inĩ yaku. |
| `prices.refNoteAny` | Bei sya ndunyu sya WFP pamoja na mũthemba wa bei ũlĩ onyekete kũrĩ ndunyu o yothe. Kila ndunyu ĩlĩ na mũtalaatara halisi wa bei sya kila mwai na hĩndũko ya myai 3 na 12 ĩvinda data ĩtũmĩkĩtye. Iti bei ya mũmi, ti ya ũmũnthĩ, na ti ya ndunyu yaku. | Bei sya ndunyu sya WFP. Nĩ sya tarĩki, ti bei ya ũmũnthĩ ndunyu-inĩ yaku. |
| `region.selectLabel` | Chagua ĩthembwa lyaku | Thuura ĩthembwa lyaku |
| `region.lead` | Chagua ĩthembwa lyaku. Bei, ĩvinda ya mbua na mawasiliano ma serikali nĩsĩlũmĩlĩla ũchaguzi ũũ. | Thuura ĩthembwa lyaku. Bei, ĩvinda ya mbua na mawasiliano ma serikali nĩsĩlũmĩlĩla ũthuuri ũũ. |
| `about.lead` | Mavuno nĩ ũtaaro wa bũrũri wa amĩmi a mbemba na inyaanya. Nĩ ũtaaro tu, ti gũsukania ũtaaro wa afisa wa ũlĩmi. | Mavuno nĩ ũtaaro wa gũtirĩ mbesa, ũrĩa ũtũmĩkaga bila intaneti, kũrĩ amĩmi a mbemba na inyaanya. Nĩ ũtaaro tu, ti gũsukania ũtaaro wa afisa wa ũlĩmi. |
| `about.trustBody` | Mavuno nĩ wa bũrũri. Gũtirĩ kũingĩa. Gũtirĩ matangazo. Gũtirĩ kũũmĩlĩla. Gũtirĩ luhusa ya intaneti kũrĩ programu ya Android. Bei, maandĩko, mavuno na mĩtalo nĩmakala simu-inĩ ĩĩ. | Mavuno nĩ wa gũtirĩ mbesa. Gũtirĩ kũingĩa. Gũtirĩ matangazo. Gũtirĩ kũũmĩlĩla. Gũtirĩ luhusa ya intaneti kũrĩ programu ya Android. Bei, maandĩko, mavuno na mĩtalo nĩmakala simu-inĩ ĩĩ. |
| `langPicker.draftNote` | Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ rasimu. Mũndũ ũũmanyĩte ndeto ĩsu ndamona. | Gĩkũyũ, Dholuo, Kikamba, Lubukusu na Soomaali nĩ rasimu. Mũndũ ũũmanyĩte ndeto ici ndamona. |

### bxk

| Key | Before (Round 9 draft) | After (Round 10 draft, to review) |
|---|---|---|
| `home.lead` | Amakhuwa katatu ka khulola lelo. | Lola pei yao, ebikhweya nende khulia khuli khubakana. |
| `home.harvestTitle` | Khulia khakho: khurinda no khukusa? | Rinda no kusa? |
| `home.priceTitle` | Pei ni shinga lelo? | Pei shao shiriindwe |
| `home.shareTitle` | Nanu anyala khukholesa khulia khuli khubakana? | Khulia khuli khubakana |
| `home.monthLink` | Lola pei | Lola pei shiosi |
| `home.monthData` | Data ya WFP ya bise bia hawele: {date}. | Data ya WFP ya bise bia hawele: {date}. Shiti pei ya lelo khu esoko yao tawe. |
| `prices.title` | Ebao ya pei shia esoko | Pei |
| `prices.lead` | Andika pei shia uhewe no shia walipa. Lola ebisise bia pei shao mwene. | Andika pei shia uhewe. Lola pei sha esoko sha WFP. Kabana khu nyeta ndala. |
| `prices.disclaimer` | Mavuno shimanyile pei ya lelo khu esoko yao tawe, kandi shilibulaho pei ya lelo tawe. Kadi ya WFP yolakha pei sha esoko khungongo shia tariki, shiti pei ya esoko yao tawe. Reba abasuubili, khandi andika shia uhewe no shia walipa. Ebiandikwe biao shiti shia serikali tawe. | Mavuno shimanyile pei ya lelo khu esoko yao tawe. Reba abasuubili. Khandi andika shia uhewe no shia walipa. Ebiandikwe biao shiti shia serikali tawe. |
| `prices.listTitle` | Ebisise bia pei shakho khu simu ino | Pei shakho khu simu ino |
| `prices.refTitle` | Pei sha WFP sha khulolela (shiti sha esoko yao tawe) | Pei sha esoko sha WFP |
| `prices.refBadge` | WFP | Shiti pei ya lelo tawe |
| `prices.refNote` | Pei sha esoko khungongo khukhwama mu khulola khwa WFP. Kadi yolakha olukhui lwa pei sha omwezi buli omwezi khu buli esoko nende amakalukha mu miezi 3 nende 12 nga data yinyala. Shino shiti pei sha abalimi tawe, shiti shia lelo tawe, kandi shiti shia esoko yao tawe. | Pei sha esoko khungongo shikhurura mu WFP. Shia tariki, shiti pei ya lelo khu esoko yao tawe. |
| `prices.refNoteAny` | Pei sha esoko sha WFP nende imbuka ya pei yalolekha khu buli esoko. Buli esoko shili nende olukhui lwa pei sha omwezi buli omwezi nende amakalukha mu miezi 3 nende 12 nga data yinyala. Shino shiti pei sha abalimi tawe, shiti shia lelo tawe, kandi shiti shia esoko yao tawe. | Pei sha esoko sha WFP. Shia tariki, shiti pei ya lelo khu esoko yao tawe. |

### so

| Key | Before (Round 9 draft) | After (Round 10 draft, to review) |
|---|---|---|
| `home.lead` | Saddex shay oo maanta la eego. | Hubi qiimahaaga, dalaggayga iyo cunto dheeraadka ah. |
| `home.harvestTitle` | Dalaggayga: kaydi mise iibi? | Kaydi mise iibi? |
| `home.priceTitle` | Qiimaha maanta waa intee? | Qiimahaaga la kaydiyay |
| `home.shareTitle` | Yaa isticmaali kara cunto dheeraad ah? | Cunto dheeraad ah |
| `home.monthLink` | Arag qiimaha | Arag dhammaan qiimaha |
| `home.monthData` | Xogta ugu dambeysay ee WFP: {date}. | Xogta ugu dambeysay ee WFP: {date}. Ma aha qiimaha maanta ee suuqaaga. |
| `prices.title` | Loox qiimaha suuqa | Qiimaha |
| `prices.lead` | Qor qiimaha laguu soo bandhigay ama aad bixisay. Arag taariikhda qiimahaaga. | Kaydi qiimaha laguu soo bandhigay. Arag qiimaha suuqyada WFP. Ku wadaag hal taabo. |
| `prices.disclaimer` | Mavuno ma oga qiimaha maanta suuqaaga, mana laha xog qiimo oo toos ah. Kaadhka WFP wuxuu muujinayaa qiimaha jumlada ee taariikh leh iyo isbeddelka, ma aha qiimaha suuqaaga. Weydii ganacsatada, ka dibna qor wixii laguu soo bandhigay ama aad bixisay. Qiimahaaga ma aha qiimo rasmi ah. | Mavuno ma oga qiimaha maanta suuqaaga. Weydii ganacsatada. Ka dibna qor wixii laguu soo bandhigay ama aad bixisay. Qiimahaaga ma aha qiimo rasmi ah. |
| `prices.listTitle` | Taariikhda qiimahayga taleefankan | Qiimahayga la kaydiyay |
| `prices.listNote` | Kaliya qiimaha aad adigu qortay. Ma aha qiimo rasmi ah. | Kaliya qiimaha aad adigu taleefankan ku kaydsatay. Ma aha qiimo rasmi ah. |
| `prices.refTitle` | Qiimaha tixraaca WFP (ma aha kan suuqaaga) | Qiimaha suuqyada WFP |
| `prices.refBadge` | WFP | Ma aha qiimaha maanta |
| `prices.refNote` | Qiimaha jumlada ee suuqyada laga helay la socodka suuqa WFP. Kaadhku wuxuu muujinayaa taxane dhab ah oo qiimo bille ah suuq kasta iyo isbeddelka 3 iyo 12 bilood marka xogtu oggolaato. Kuwani ma aha qiimaha beeraleyda, ma aha kan maanta, mana aha suuqaaga. | Qiimaha jumlada ee WFP. Waa ku taariikh, ma aha qiimaha maanta ee suuqaaga. |
| `prices.refNoteAny` | Qiimaha suuqa WFP oo ay la socoto nooca qiimaha ee lagu muujiyay suuq kasta. Suuq kastaa wuxuu leeyahay taxane dhab ah oo qiimo bille ah iyo isbeddelka 3 iyo 12 bilood marka xogtu oggolaato. Kuwani ma aha qiimaha beeraleyda, ma aha kan maanta, mana aha suuqaaga. | Qiimaha suuqyada WFP. Waa ku taariikh, ma aha qiimaha maanta ee suuqaaga. |

## Added text by language

### ki

- `home.heroEyebrow`: Ambĩrĩria haha
- `home.heroTitle`: Thogora wa ũmũthĩ
- `home.heroText`: Ũũrie arĩa kũhũrũra thogora ũrĩa mangĩheana. Kisha ũige haha.
- `home.heroNote`: Nĩ ũigĩtĩre thimũ-inĩ ĩĩ tu. Nĩũtũmĩra bila intaneti.
- `home.recordToday`: Andĩka thogora wa ũmũthĩ
- `home.openGuide`: Fungura ũtaaro wa kũrĩma
- `home.pricesLink`: Rora thogora na ũgawane
- `prices.shareWhatsApp`: WhatsApp
- `prices.shareSms`: SMS
- `prices.shareWfp`: {crop}: {price} kwa {unit} ndunyu-inĩ ya {market}. Thogora wa WFP tarĩki {date}. Ti thogora wa ũmũthĩ ndunyu-inĩ yaku. Ũtũmĩtwo kuuma Mavuno.
- `prices.shareOwn`: Thogora wakwa: {crop}, {price} {unit} ndunyu-inĩ ya {market} ({date}). Ũtũmĩtwo kuuma Mavuno.
- `prices.shareWfpAria`: Tũma thogora ũyũ wa WFP kwa WhatsApp
- `prices.shareOwnAria`: Tũma thogora ũyũ kwa WhatsApp
- `prices.shareSmsWfpAria`: Tũma thogora ũyũ wa WFP kwa SMS
- `prices.shareSmsOwnAria`: Tũma thogora ũyũ kwa SMS
- `draft.title`: Rũthiomi rũa rasimu
- `draft.notice`: Rũthiomi rũũ nĩ rasimu. Ciugo imwe no ithiĩ hĩa. Gĩthungũ na Kiswahili nĩ ithiomi ithonokĩtwe.
- `draft.dismiss`: Nĩ wega
- `draft.reopen`: Rora ũhoro wa rasimu
- `draft.bar`: Rũthiomi rũũ nĩ rasimu: ciugo imwe no ithiĩ hĩa.
- `draft.gapTitle`: Maandĩko mangĩ haha mati rũthiomi-inĩ rũũ.
- `draft.gapBody`: Maandĩko matarĩ na rũthiomi rũũ monyekaga na Gĩthungũ.

### luo

- `home.heroEyebrow`: Chak kae
- `home.heroTitle`: Nengo mar kawuono
- `home.heroText`: Penj jochiro gima gin miyo. Kae to ndik ewi.
- `home.heroNote`: Okan e simu ma kende. Tiyo maonge intaneti.
- `home.recordToday`: Ndik nengo mar kawuono
- `home.openGuide`: Fung pwonjo mar pur
- `home.pricesLink`: Ne nengo kendo pog
- `prices.shareWhatsApp`: WhatsApp
- `prices.shareSms`: SMS
- `prices.shareWfp`: {crop}: {price} kuom {unit} e {market}. Nengo mar WFP mar {date}. Ok nengo mar kawuono e chiro mari. Oor kuom Mavuno.
- `prices.shareOwn`: Nengo mara: {crop}, {price} {unit} e {market} ({date}). Oor kuom Mavuno.
- `prices.shareWfpAria`: Pog nengo ma mar WFP e WhatsApp
- `prices.shareOwnAria`: Pog nengo ma e WhatsApp
- `prices.shareSmsWfpAria`: Pog nengo ma mar WFP gi SMS
- `prices.shareSmsOwnAria`: Pog nengo ma gi SMS
- `draft.title`: Dhok mar ranyisi
- `draft.notice`: Dhok ma en ranyisi. Weche moko nyalo bedo mar rocho. Kiingereza gi Kiswahili gin dhok ma wasepon.
- `draft.dismiss`: Ber
- `draft.reopen`: Ne wach ranyisi
- `draft.bar`: Dhok ma en ranyisi: weche moko nyalo bedo mar rocho.
- `draft.gapTitle`: Ndiko moko ewi pod ok olok e dhok ma.
- `draft.gapBody`: Ndiko ma onge lokruok nyisore gi Kiingereza.

### kam

- `home.heroEyebrow`: Ambĩlĩlia haha
- `home.heroTitle`: Bei ya ũmũnthĩ
- `home.heroText`: Ũũlĩe andũ a kũlinga ĩla mangĩnenga. Kisha ũke haha.
- `home.heroNote`: Nĩĩkĩtwe simu-inĩ ĩĩ tu. Nĩĩtũmĩka bila intaneti.
- `home.recordToday`: Andĩka bei ya ũmũnthĩ
- `home.openGuide`: Ũlũla ũtaaro wa ũlĩmi
- `home.pricesLink`: Tala bei na ũgawane
- `prices.shareWhatsApp`: WhatsApp
- `prices.shareSms`: SMS
- `prices.shareWfp`: {crop}: {price} kwa {unit} ndunyu-inĩ ya {market}. Bei ya WFP ya {date}. Ti bei ya ũmũnthĩ ndunyu-inĩ yaku. Ĩtũmĩtwe kuuma Mavuno.
- `prices.shareOwn`: Bei yakwa: {crop}, {price} {unit} ndunyu-inĩ ya {market} ({date}). Ĩtũmĩtwe kuuma Mavuno.
- `prices.shareWfpAria`: Tũma bei ĩĩ ya WFP kwa WhatsApp
- `prices.shareOwnAria`: Tũma bei ĩĩ kwa WhatsApp
- `prices.shareSmsWfpAria`: Tũma bei ĩĩ ya WFP kwa SMS
- `prices.shareSmsOwnAria`: Tũma bei ĩĩ kwa SMS
- `draft.title`: Ndeto ya rasimu
- `draft.notice`: Ndeto ĩĩ nĩ rasimu. Nthimo imwe nĩĩngĩtũmika ĩtina. Gĩthungũ na Kiswahili nĩ ndeto sya honokĩtwe.
- `draft.dismiss`: Nĩ nzeo
- `draft.reopen`: Tala ũhoro wa rasimu
- `draft.bar`: Ndeto ĩĩ nĩ rasimu: nthimo imwe nĩĩngĩtũmika ĩtina.
- `draft.gapTitle`: Maandĩko angĩ haha matĩ ndeto ĩĩ.
- `draft.gapBody`: Maandĩko matĩ na ũhĩndũli onanyaka na Gĩthungũ.

### bxk

- `home.heroEyebrow`: Chaka khasi
- `home.heroTitle`: Pei ya lelo
- `home.heroText`: Reba abasuubili shia bakhunanga. Khandi andika khasi.
- `home.heroNote`: Irindwe khu simu ino butswa. Ikhola shilibulaho internet.
- `home.recordToday`: Andika pei ya lelo
- `home.openGuide`: Yula kamayila ka khulima
- `home.pricesLink`: Lola pei khandi ukabane
- `prices.shareWhatsApp`: WhatsApp
- `prices.shareSms`: SMS
- `prices.shareWfp`: {crop}: {price} khu {unit} khu {market}. Pei ya WFP ya {date}. Shiti pei ya lelo khu esoko yao tawe. Khoerwa khukhwama Mavuno.
- `prices.shareOwn`: Pei shakho: {crop}, {price} {unit} khu {market} ({date}). Khoerwa khukhwama Mavuno.
- `prices.shareWfpAria`: Kabana pei ino ya WFP khu WhatsApp
- `prices.shareOwnAria`: Kabana pei ino khu WhatsApp
- `prices.shareSmsWfpAria`: Kabana pei ino ya WFP khu SMS
- `prices.shareSmsOwnAria`: Kabana pei ino khu SMS
- `draft.title`: Lulimi lwa rasimu
- `draft.notice`: Lulimi luno ni rasimu. Amakhuwa kandi kangakhala kashihoyi. Kizungu nende Kiswahili shalolekhwe.
- `draft.dismiss`: Ni bulayi
- `draft.reopen`: Lola amakhuwa ka rasimu
- `draft.bar`: Lulimi luno ni rasimu: amakhuwa kandi kangakhala kashihoyi.
- `draft.gapTitle`: Biandikwe bindi khasi shibiri mu lulimi luno tawe.
- `draft.gapBody`: Biandikwe shibili mu lulimi luno bilolekha mu Kizungu.

### so

- `home.heroEyebrow`: Halkan ka bilow
- `home.heroTitle`: Qiimaha maanta
- `home.heroText`: Weydii laba ganacsade waxay soo bandhigaan. Ka dibna halkan ku kaydi.
- `home.heroNote`: Kaliya taleefankan lagu kaydiyo. Waxay shaqeysaa offline.
- `home.recordToday`: Qor qiimaha maanta
- `home.openGuide`: Fur hanuuninta beeraha
- `home.pricesLink`: Arag qiimaha oo wadaag
- `prices.shareWhatsApp`: WhatsApp
- `prices.shareSms`: SMS
- `prices.shareWfp`: {crop}: {price} {unit} suuqa {market}. Qiimaha WFP ee {date}. Ma aha qiimaha maanta ee suuqaaga. Waxaa laga soo diray Mavuno.
- `prices.shareOwn`: Qiimahayga: {crop}, {price} {unit} suuqa {market} ({date}). Waxaa laga soo diray Mavuno.
- `prices.shareWfpAria`: Ku wadaag qiimahan WFP WhatsApp
- `prices.shareOwnAria`: Ku wadaag qiimahan WhatsApp
- `prices.shareSmsWfpAria`: Ku wadaag qiimahan WFP SMS
- `prices.shareSmsOwnAria`: Ku wadaag qiimahan SMS
- `draft.title`: Luuqad qoraal hordhac ah
- `draft.notice`: Luuqaddan waa qoraal hordhac ah. Erayada qaarkood way khaldami karaan. Ingiriisi iyo Kiswahili waa luuqadaha la hubiyay.
- `draft.dismiss`: Haa, waan fahmay
- `draft.reopen`: Akhri ogeysiiska qoraalka
- `draft.bar`: Luuqaddan waa qoraal hordhac: erayada qaarkood way khaldami karaan.
- `draft.gapTitle`: Qoraallo qaarkood halkan weli lama turjumin.
- `draft.gapBody`: Qoraallada aan la turjumin waxaa lagu muujiyaa Ingiriisi.
