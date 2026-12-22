# Draft-language review list — Round 19

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 19 adds a **Share prices** button and sheet on the Prices screen. It adds **11 new strings** under `prices.*` (all starting with `share`) to English, Kiswahili and all five draft languages. The English and Kiswahili text is written and checked by the project; the five draft languages are machine drafts that must not be treated as checked translations and still need review by a native speaker before release.

All draft text below lives in `EXTRA_PACKS.<code>.strings.prices` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND19` in `lang-packs.js`. Placeholders such as `{crop}`, `{price}`, `{unit}`, `{market}` and `{date}` must stay in curly braces and must not be translated.

## What the new sheet says (English and Kiswahili)

| Key | English (`en`) | Kiswahili (`sw`) |
|---|---|---|
| `prices.shareBtn` | Share prices | Shiriki bei |
| `prices.shareBtnAria` | Share prices: newest stored WFP price for each crop | Shiriki bei: bei mpya zaidi ya WFP iliyohifadhiwa kwa kila zao |
| `prices.shareIntro` | Newest stored WFP price for each crop. WFP prices, not today's local market price. | Bei mpya zaidi ya WFP iliyohifadhiwa kwa kila zao. Bei za WFP, si bei ya leo sokoni. |
| `prices.shareSummaryLabel` | Price summary | Muhtasari wa bei |
| `prices.shareHeading` | Mavuno price summary | Muhtasari wa bei wa Mavuno |
| `prices.shareLine` | {crop}: {price} for {unit} at {market}. WFP price from {date}. | {crop}: {price} kwa {unit} huko {market}. Bei ya WFP ya {date}. |
| `prices.shareFoot` | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. | Bei zinatoka kwenye data ya WFP iliyohifadhiwa na zinaweza kuwa si bei ya soko la leo. Imetumwa kutoka Mavuno. |
| `prices.shareNone` | No stored WFP prices to share yet. | Hakuna bei za WFP zilizohifadhiwa za kushiriki bado. |
| `prices.shareOpened` | Price summary ready. Choose WhatsApp or SMS. | Muhtasari wa bei uko tayari. Chagua WhatsApp au SMS. |
| `prices.shareWaAria` | Share these prices on WhatsApp | Shiriki bei hizi kwenye WhatsApp |
| `prices.shareSmsAria` | Share these prices by SMS | Shiriki bei hizi kwa SMS |

Notes on the checked text:
- `prices.shareBtn` is both the visible button label and the sheet title; `prices.shareBtnAria` is the longer accessible name of the button.
- `prices.shareHeading`, `prices.shareLine` and `prices.shareFoot` build the plain-text summary shared by WhatsApp or SMS. Each line shows one crop that has a stored WFP price: crop name, price, unit, market, and the "as of" date. `prices.shareFoot` is the one plain line that says prices come from stored WFP data and may not be today's local market price.
- `prices.shareLine` must keep all five placeholders: `{crop}`, `{price}`, `{unit}`, `{market}`, `{date}`.
- `prices.shareNone` is the honest empty message shown (instead of zeros) when no crop has a stored WFP price for the chosen country.
- `prices.shareOpened` is the polite live-region announcement spoken when the sheet opens.
- `prices.shareWaAria` and `prices.shareSmsAria` are the accessible names of the one-tap WhatsApp and SMS links.

## Keys added in all five draft languages (11)

- `prices.shareBtn`
- `prices.shareBtnAria`
- `prices.shareIntro`
- `prices.shareSummaryLabel`
- `prices.shareHeading`
- `prices.shareLine` — placeholders: `{crop}`, `{price}`, `{unit}`, `{market}`, `{date}`
- `prices.shareFoot`
- `prices.shareNone` — empty state when no stored price
- `prices.shareOpened` — polite live-region line
- `prices.shareWaAria`
- `prices.shareSmsAria`

## New draft text by language

### ki (Gĩkũyũ)

| Key | Round 19 draft (to review) | English reference |
|---|---|---|
| `prices.shareBtn` | Tũma ithogora | Share prices |
| `prices.shareBtnAria` | Tũma ithogora: thogora mũhũthu wa WFP wa kĩmwe kĩmwe ũigĩtĩre | Share prices: newest stored WFP price for each crop |
| `prices.shareIntro` | Thogora mũhũthu wa WFP wa kĩmwe kĩmwe ũigĩtĩre. Aya nĩ thogora cia WFP, ti thogora wa ũmũthĩ ndunyu-inĩ yaku. | Newest stored WFP price for each crop. WFP prices, not today's local market price. |
| `prices.shareSummaryLabel` | Muhtasari wa ithogora | Price summary |
| `prices.shareHeading` | Muhtasari wa thogora wa Mavuno | Mavuno price summary |
| `prices.shareLine` | {crop}: {price} kwa {unit} ndunyu-inĩ ya {market}. Thogora wa WFP tarĩki {date}. | {crop}: {price} for {unit} at {market}. WFP price from {date}. |
| `prices.shareFoot` | Thogora ciumaga kuuma data ya WFP ĩigĩtĩre na no hingĩhana ta thogora wa soko wa ũmũthĩ. Ũtũmĩtwo kuuma Mavuno. | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. |
| `prices.shareNone` | Gũtirĩ thogora cia WFP ciigĩtĩre cia kũtũma rĩu. | No stored WFP prices to share yet. |
| `prices.shareOpened` | Muhtasari wa thogora ũrĩ tayari. Chagua WhatsApp kana SMS. | Price summary ready. Choose WhatsApp or SMS. |
| `prices.shareWaAria` | Tũma ithogora ici kwa WhatsApp | Share these prices on WhatsApp |
| `prices.shareSmsAria` | Tũma ithogora ici kwa SMS | Share these prices by SMS |

### luo (Dholuo)

| Key | Round 19 draft (to review) | English reference |
|---|---|---|
| `prices.shareBtn` | Pog nengo | Share prices |
| `prices.shareBtnAria` | Pog nengo: nengo manyien mar WFP mokwongo e migawo ka migawo mondiki | Share prices: newest stored WFP price for each crop |
| `prices.shareIntro` | Nengo manyien mar WFP mokwongo e migawo ka migawo mondiki. Magi gin nengo mag WFP, ok nengo mar kawuono e chiro mari. | Newest stored WFP price for each crop. WFP prices, not today's local market price. |
| `prices.shareSummaryLabel` | List mar nengo | Price summary |
| `prices.shareHeading` | Nengo mag Mavuno | Mavuno price summary |
| `prices.shareLine` | {crop}: {price} kuom {unit} e {market}. Nengo mar WFP mar {date}. | {crop}: {price} for {unit} at {market}. WFP price from {date}. |
| `prices.shareFoot` | Nengo oa kuom data mar WFP mondiki kendo nyalo bedo ok nengo mar soko mar kawuono. Oor kuom Mavuno. | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. |
| `prices.shareNone` | Pod onge nengo mag WFP mondiki ma inyalo pog. | No stored WFP prices to share yet. |
| `prices.shareOpened` | List mar nengo oikore. Yier WhatsApp kata SMS. | Price summary ready. Choose WhatsApp or SMS. |
| `prices.shareWaAria` | Pog nengo magi e WhatsApp | Share these prices on WhatsApp |
| `prices.shareSmsAria` | Pog nengo magi gi SMS | Share these prices by SMS |

### kam (Kikamba)

| Key | Round 19 draft (to review) | English reference |
|---|---|---|
| `prices.shareBtn` | Tũma bei | Share prices |
| `prices.shareBtnAria` | Tũma bei: bei mbeĩ ya WFP ĩkĩtwe kwa ĩla mũmwe | Share prices: newest stored WFP price for each crop |
| `prices.shareIntro` | Bei mbeĩ ya WFP ĩkĩtwe kwa ĩla mũmwe. Isu nĩ bei sya WFP, ti bei ya ũmũnthĩ ndunyu-inĩ yaku. | Newest stored WFP price for each crop. WFP prices, not today's local market price. |
| `prices.shareSummaryLabel` | Muhtasari wa bei | Price summary |
| `prices.shareHeading` | Bei sya Mavuno | Mavuno price summary |
| `prices.shareLine` | {crop}: {price} kwa {unit} ndunyu-inĩ ya {market}. Bei ya WFP ya {date}. | {crop}: {price} for {unit} at {market}. WFP price from {date}. |
| `prices.shareFoot` | Bei syumaa kuuma data ya WFP ĩkĩtwe na no syĩkala ta bei ya ndunyu ya ũmũnthĩ. Ĩtũmĩtwe kuuma Mavuno. | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. |
| `prices.shareNone` | Gũtirĩ bei sya WFP ilĩ ĩkĩtwe ya kũtũma rĩu. | No stored WFP prices to share yet. |
| `prices.shareOpened` | Muhtasari wa bei ũlĩ tayari. Chagua WhatsApp kana SMS. | Price summary ready. Choose WhatsApp or SMS. |
| `prices.shareWaAria` | Tũma bei isu kwa WhatsApp | Share these prices on WhatsApp |
| `prices.shareSmsAria` | Tũma bei isu kwa SMS | Share these prices by SMS |

### bxk (Lubukusu)

| Key | Round 19 draft (to review) | English reference |
|---|---|---|
| `prices.shareBtn` | Kabana pei | Share prices |
| `prices.shareBtnAria` | Kabana pei: pei imbiakha ya WFP yabirwa khu buli khamukuru | Share prices: newest stored WFP price for each crop |
| `prices.shareIntro` | Pei imbiakha ya WFP yabirwa khu buli khamukuru. Shino ni pei sha WFP, shiti pei ya lelo khu esoko yao tawe. | Newest stored WFP price for each crop. WFP prices, not today's local market price. |
| `prices.shareSummaryLabel` | Orodha ya pei | Price summary |
| `prices.shareHeading` | Pei sha Mavuno | Mavuno price summary |
| `prices.shareLine` | {crop}: {price} khu {unit} khu {market}. Pei ya WFP ya {date}. | {crop}: {price} for {unit} at {market}. WFP price from {date}. |
| `prices.shareFoot` | Pei shirura khukhwama khu data ya WFP yabirwa ne shingakhala ta pei ya esoko ya lelo tawe. Khoerwa khukhwama Mavuno. | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. |
| `prices.shareNone` | Shilibulaho pei sha WFP shiabirwa shia khukabana. | No stored WFP prices to share yet. |
| `prices.shareOpened` | Orodha ya pei yili tayari. Sala WhatsApp no SMS. | Price summary ready. Choose WhatsApp or SMS. |
| `prices.shareWaAria` | Kabana pei shino khu WhatsApp | Share these prices on WhatsApp |
| `prices.shareSmsAria` | Kabana pei shino khu SMS | Share these prices by SMS |

### so (Soomaali)

| Key | Round 19 draft (to review) | English reference |
|---|---|---|
| `prices.shareBtn` | Wadaag qiimaha | Share prices |
| `prices.shareBtnAria` | Wadaag qiimaha: qiimaha WFP ugu dambeeyay ee la kaydiyay ee dalag kasta | Share prices: newest stored WFP price for each crop |
| `prices.shareIntro` | Qiimaha WFP ugu dambeeyay ee la kaydiyay ee dalag kasta. Kuwani waa qiimaha WFP, ma aha qiimaha maanta ee suuqaaga. | Newest stored WFP price for each crop. WFP prices, not today's local market price. |
| `prices.shareSummaryLabel` | Soo koobidda qiimaha | Price summary |
| `prices.shareHeading` | Qiimaha Mavuno | Mavuno price summary |
| `prices.shareLine` | {crop}: {price} {unit} suuqa {market}. Qiimaha WFP ee {date}. | {crop}: {price} for {unit} at {market}. WFP price from {date}. |
| `prices.shareFoot` | Qiimaha waxaa laga helay xogta WFP ee la kaydiyay, waxaana laga yaabaa inaysan ahayn qiimaha suuqa maanta. Waxaa laga soo diray Mavuno. | Prices come from stored WFP data and may not be today's local market price. Sent from Mavuno. |
| `prices.shareNone` | Weli ma jiro qiimo WFP oo la kaydiyay oo la wadaagi karo. | No stored WFP prices to share yet. |
| `prices.shareOpened` | Soo koobidda qiimaha waa diyaar. Dooro WhatsApp ama SMS. | Price summary ready. Choose WhatsApp or SMS. |
| `prices.shareWaAria` | Ku wadaag qiimahan WhatsApp | Share these prices on WhatsApp |
| `prices.shareSmsAria` | Ku wadaag qiimahan SMS | Share these prices by SMS |

## Reviewer checklist

- [ ] Read every row aloud with a native speaker of that language.
- [ ] Check the button label (`prices.shareBtn`) fits a 320 px phone screen at the largest text size.
- [ ] Check `prices.shareLine` keeps the placeholders `{crop}`, `{price}`, `{unit}`, `{market}` and `{date}` in a natural order.
- [ ] Check the shared summary reads clearly as a plain WhatsApp or SMS message.
- [ ] Check the disclaimer (`prices.shareFoot`) says plainly that prices come from stored WFP data and may not be today's local market price.
- [ ] Check the empty message (`prices.shareNone`) is clear and does not show zeros.
- [ ] Check the live-region line (`prices.shareOpened`) is clear when read by a screen reader.
