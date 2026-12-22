# Draft-language review list — Round 16

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 16 added **23 new keys** to English, Kiswahili and all five draft languages for the "Sell now or store?" guide: the button words and aria-labels, the three plain answers (price today, comparison with 4 to 8 weeks ago, and the suggestion), the messages for too little history or an unknown food, the table headings and the guide-only note.

All draft text below lives in `EXTRA_PACKS.<code>.strings.sellStore` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND16` in `lang-packs.js`. A fluent speaker should check that each line is short, natural and clear when read aloud on a phone, and that the words for "store" and "sell" match the words farmers use locally. Placeholders in braces are filled by the app and must stay unchanged.

## Keys added in all five draft languages (23)

- `sellStore.btn` — visible words on every "Sell now or store?" button and the panel heading
- `sellStore.ariaCrop` — button aria-label on each crop price block (starts with the visible words)
- `sellStore.ariaFood` — button aria-label on a surplus post card (starts with the visible words)
- `sellStore.intro` — panel intro line naming the crop
- `sellStore.noData` — plain message when the chosen country has no stored price history for the crop
- `sellStore.unknownFood` — plain message for a surplus post whose food is not maize or tomatoes
- `sellStore.unknownAdvice` — plain line saying no price and no suggestion are shown
- `sellStore.q1Title` — heading for question 1 (price today)
- `sellStore.priceLine` — answer to question 1: stored price, unit, market and "as of" date
- `sellStore.tableCaption` — caption of the real price table
- `sellStore.thWhen` — table column heading: date
- `sellStore.thPrice` — table column heading: price
- `sellStore.q2Title` — heading for question 2 (comparison with 4 to 8 weeks ago)
- `sellStore.trendRising` — comparison result when the change is more than +5%
- `sellStore.trendFalling` — comparison result when the change is less than -5%
- `sellStore.trendSteady` — comparison result when the change is between -5% and +5%
- `sellStore.trendShort` — plain message when there is not enough stored history in the 28-56 day window
- `sellStore.q3Title` — heading for question 3 (what this suggests)
- `sellStore.adviceRising` — suggestion for rising prices: waiting may bring more
- `sellStore.adviceFalling` — suggestion for falling prices: selling soon may be safer
- `sellStore.adviceSteady` — suggestion for steady prices: either choice is fine
- `sellStore.adviceNone` — plain line saying no suggestion is given (too little history)
- `sellStore.guideNote` — guide-only note: past prices from this app only, no future prediction, farmer decides

## New draft text by language

### ki (Gĩkũyũ)

| Key | Round 16 draft (to review) | English reference |
|---|---|---|
| `sellStore.btn` | Ndĩe rĩu kana ndege? | Sell now or store? |
| `sellStore.ariaCrop` | Ndĩe rĩu kana ndege? Rora thogora wa {crop} | Sell now or store? Check prices for {crop} |
| `sellStore.ariaFood` | Ndĩe rĩu kana ndege? Rora ũrĩa wandĩkire: {food} | Sell now or store? Check what you posted: {food} |
| `sellStore.intro` | Ũtaaro mwafũ wa {crop}, ũkĩhũthĩra mahĩndĩ ma thogora mĩthiru ya Mavuno. | A simple guide for {crop}, using only the stored price history in Mavuno. |
| `sellStore.noData` | Mavuno ndĩrĩ na mahĩndĩ ma thogora wa {crop} bũrũri wa {country}. | Mavuno has no stored price history for {crop} in {country}. |
| `sellStore.unknownFood` | Mavuno ndĩrĩ na mahĩndĩ ma thogora wa "{food}". Ũtaaro ũyũ nĩ wa mbembe na nyanya o cia. | Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes. |
| `sellStore.unknownAdvice` | Gũtirĩ thogora ũrĩonyeshwa na gũtirĩ ũtaaro ũrutĩtwo. | No price is shown and no suggestion is given. |
| `sellStore.q1Title` | 1. Thogora wa ũmũthĩ | 1. Price today |
| `sellStore.priceLine` | Thogora mũthiru nĩ {price} kwa {unit} kĩndũ-inĩ kĩa {market}. Kũrĩa {date}. | The stored price is {price} per {unit} at {market}. As of {date}. |
| `sellStore.tableCaption` | Thogora wa {crop} kĩndũ-inĩ kĩa {market} | {crop} price at {market} |
| `sellStore.thWhen` | Mũthenya | Date |
| `sellStore.thPrice` | Thogora | Price |
| `sellStore.q2Title` | 2. Kũgererithia na wiki 4 nginya 8 ciarĩa mũthiru | 2. Compared with 4 to 8 weeks ago |
| `sellStore.trendRising` | Ĩrĩ igũrũ gĩkĩro gĩa {oldDate}: ĩgĩtũũka na {pct}%. | Higher than on {oldDate}: up {pct}%. |
| `sellStore.trendFalling` | Ĩrĩ thĩ gĩkĩro gĩa {oldDate}: ĩgĩgũa na {pct}%. | Lower than on {oldDate}: down {pct}%. |
| `sellStore.trendSteady` | Ĩrĩ hakuhĩ ta {oldDate}: ĩgĩgarũrũka na {pct}%. | About the same as on {oldDate}: changed by {pct}%. |
| `sellStore.trendShort` | Mavuno ndĩrĩ na mahĩndĩ ma thogora ma wiki 4 nginya 8 ciarĩa mũthiru ma kũringana. | Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare. |
| `sellStore.q3Title` | 3. Ũyũ nĩ ũndũ kĩ? | 3. What this suggests |
| `sellStore.adviceRising` | Thogora irĩ gũtũũka, nĩ ũngĩona mangĩ ũrĩkĩrũgĩria. | Prices are rising, you may get more by waiting. |
| `sellStore.adviceFalling` | Thogora irĩ gũgũa, gũndĩa rĩu nĩ gũkĩrĩte gũthira. | Prices are falling, selling soon may be safer. |
| `sellStore.adviceSteady` | Thogora ithirĩte, ũrĩa wothe nĩ mwega. | Prices are steady, either choice is fine. |
| `sellStore.adviceNone` | Gũtirĩ ũtaaro ũrutĩtwo tondũ gũtirĩ mahĩndĩ ma thogora ma kahinda gakarĩ. | No suggestion is given because there is not enough recent price history. |
| `sellStore.guideNote` | Ũyũ nĩ ũtaaro wa mahĩndĩ ma thogora ma Mavuno o. Ndũragũthaitha ũrĩa ũgũkĩrĩra. Nĩwe ũthamaka. | This is only a guide from Mavuno's own past prices. It does not predict the future. You decide. |

### luo (Dholuo)

| Key | Round 16 draft (to review) | English reference |
|---|---|---|
| `sellStore.btn` | Ingat sani kata ikan? | Sell now or store? |
| `sellStore.ariaCrop` | Ingat sani kata ikan? Ne nengo mar {crop} | Sell now or store? Check prices for {crop} |
| `sellStore.ariaFood` | Ingat sani kata ikan? Ne gima indiko: {food} | Sell now or store? Check what you posted: {food} |
| `sellStore.intro` | Chik ma yot ne {crop}, tiyo mana gi nengo mosek e Mavuno. | A simple guide for {crop}, using only the stored price history in Mavuno. |
| `sellStore.noData` | Mavuno onge nengo mosek ne {crop} e {country}. | Mavuno has no stored price history for {crop} in {country}. |
| `sellStore.unknownFood` | Mavuno onge nengo mosek ne "{food}". Chik ma okonyo mana oduma gi nyanya. | Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes. |
| `sellStore.unknownAdvice` | Onge nengo manyisi kendo onge paro mowuok. | No price is shown and no suggestion is given. |
| `sellStore.q1Title` | 1. Nengo mar kawuono | 1. Price today |
| `sellStore.priceLine` | Nengo mosek en {price} kuom {unit} e {market}. Chakre {date}. | The stored price is {price} per {unit} at {market}. As of {date}. |
| `sellStore.tableCaption` | Nengo mar {crop} e {market} | {crop} price at {market} |
| `sellStore.thWhen` | Chieng’ | Date |
| `sellStore.thPrice` | Nengo | Price |
| `sellStore.q2Title` | 2. Pimo gi juma 4 nyaka 8 mokalo | 2. Compared with 4 to 8 weeks ago |
| `sellStore.trendRising` | Pole moloyo mar {oldDate}: omedore gi {pct}%. | Higher than on {oldDate}: up {pct}%. |
| `sellStore.trendFalling` | Pole matin moloyo mar {oldDate}: odok piny gi {pct}%. | Lower than on {oldDate}: down {pct}%. |
| `sellStore.trendSteady` | Machalo gi {oldDate}: olokore gi {pct}%. | About the same as on {oldDate}: changed by {pct}%. |
| `sellStore.trendShort` | Mavuno onge nengo mosek ma rom ne juma 4 nyaka 8 mokalo ma inyalo pimo. | Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare. |
| `sellStore.q3Title` | 3. Ma nyiso ang'o | 3. What this suggests |
| `sellStore.adviceRising` | Nengo dhiam, nyalo yudo mang’eny ka ichungo. | Prices are rising, you may get more by waiting. |
| `sellStore.adviceFalling` | Nengo dhi piny, ingat mapiyo nyalo bedo ber moloyo. | Prices are falling, selling soon may be safer. |
| `sellStore.adviceSteady` | Nengo ok gikalo, yier moro amoro ber. | Prices are steady, either choice is fine. |
| `sellStore.adviceNone` | Onge paro mowuok nikech onge nengo mosek machiegni ma rom. | No suggestion is given because there is not enough recent price history. |
| `sellStore.guideNote` | Ma en mana chik moa kuom nengo mokalo mag Mavuno. Ok okony ng’icho ma biro. In e ng’at ma yiero. | This is only a guide from Mavuno's own past prices. It does not predict the future. You decide. |

### kam (Kikamba)

| Key | Round 16 draft (to review) | English reference |
|---|---|---|
| `sellStore.btn` | Nũũ ndĩe ĩndĩ kana nĩĩke? | Sell now or store? |
| `sellStore.ariaCrop` | Nũũ ndĩe ĩndĩ kana nĩĩke? Tala bei ya {crop} | Sell now or store? Check prices for {crop} |
| `sellStore.ariaFood` | Nũũ ndĩe ĩndĩ kana nĩĩke? Tala ĩla wandĩkĩte: {food} | Sell now or store? Check what you posted: {food} |
| `sellStore.intro` | Ũtethyo mwafũ wa {crop}, ũkĩtũmĩa ĩtina ya bei sya Mavuno. | A simple guide for {crop}, using only the stored price history in Mavuno. |
| `sellStore.noData` | Mavuno ĩtĩ na ĩtina ya bei ya {crop} nthĩ ya {country}. | Mavuno has no stored price history for {crop} in {country}. |
| `sellStore.unknownFood` | Mavuno ĩtĩ na ĩtina ya bei ya "{food}". Ũtethyo ũũ nĩ wa mbemba na inyaanya pe. | Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes. |
| `sellStore.unknownAdvice` | Paĩ bei ĩonyekaa na paĩ ũtethyo ũnengawa. | No price is shown and no suggestion is given. |
| `sellStore.q1Title` | 1. Bei ya ũmũnthĩ | 1. Price today |
| `sellStore.priceLine` | Bei ĩtĩwe nĩ {price} kwa {unit} ndunyu-inĩ wa {market}. Kuma {date}. | The stored price is {price} per {unit} at {market}. As of {date}. |
| `sellStore.tableCaption` | Bei ya {crop} ndunyu-inĩ wa {market} | {crop} price at {market} |
| `sellStore.thWhen` | Mũthenya | Date |
| `sellStore.thPrice` | Bei | Price |
| `sellStore.q2Title` | 2. Kũlinganisha na wiki 4 ĩtina ya 8 | 2. Compared with 4 to 8 weeks ago |
| `sellStore.trendRising` | Ĩtũ ĩtina kũlĩ {oldDate}: ĩongelekete na {pct}%. | Higher than on {oldDate}: up {pct}%. |
| `sellStore.trendFalling` | Ĩtũ mũnini kũlĩ {oldDate}: ĩtũlĩte na {pct}%. | Lower than on {oldDate}: down {pct}%. |
| `sellStore.trendSteady` | Ĩtũ ta {oldDate}: ĩtũlĩte na {pct}%. | About the same as on {oldDate}: changed by {pct}%. |
| `sellStore.trendShort` | Mavuno ĩtĩ na ĩtina ya bei ya kutosha ya wiki 4 ĩtina ya 8 ĩtũmĩkana kũlinganisha. | Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare. |
| `sellStore.q3Title` | 3. Ũũ ũtonya kĩ? | 3. What this suggests |
| `sellStore.adviceRising` | Bei syĩtũlĩla, no ũtĩe ĩngĩ ũkĩtũlĩla. | Prices are rising, you may get more by waiting. |
| `sellStore.adviceFalling` | Bei syĩtũũka, kũsya mapiyo no kũtethye. | Prices are falling, selling soon may be safer. |
| `sellStore.adviceSteady` | Bei syĩmĩte, ũsyi ũla wothe nĩ mwega. | Prices are steady, either choice is fine. |
| `sellStore.adviceNone` | Paĩ ũtethyo ũnengawa tondũ paĩ ĩtina ya bei ya kahinda gakarĩ. | No suggestion is given because there is not enough recent price history. |
| `sellStore.guideNote` | Ũũ nĩ ũtethyo wa ĩtina ya bei sya Mavuno pe. Ndũũsyanĩtye ma ũkũũtu. Nĩwe ũamua. | This is only a guide from Mavuno's own past prices. It does not predict the future. You decide. |

### bxk (Lubukusu)

| Key | Round 16 draft (to review) | English reference |
|---|---|---|
| `sellStore.btn` | Kusa rero no khurinda? | Sell now or store? |
| `sellStore.ariaCrop` | Kusa rero no khurinda? Lola pei ya {crop} | Sell now or store? Check prices for {crop} |
| `sellStore.ariaFood` | Kusa rero no khurinda? Lola shia wandika: {food} | Sell now or store? Check what you posted: {food} |
| `sellStore.intro` | Akesa akhafwana aka {crop}, kakhukhomba pei shia khale shia Mavuno. | A simple guide for {crop}, using only the stored price history in Mavuno. |
| `sellStore.noData` | Mavuno kali nende pei shia khale shia {crop} mu {country}. | Mavuno has no stored price history for {crop} in {country}. |
| `sellStore.unknownFood` | Mavuno kali nende pei shia khale shia "{food}". Akesa kano kali khulwa kamayindi nende enyanya butswa. | Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes. |
| `sellStore.unknownAdvice` | Shibuli pei yoyosi yeshonibwa nende shibuli amakesa keshonibwa. | No price is shown and no suggestion is given. |
| `sellStore.q1Title` | 1. Pei ya lelo | 1. Price today |
| `sellStore.priceLine` | Pei ya khale ni {price} khu {unit} mu {market}. Okhurula {date}. | The stored price is {price} per {unit} at {market}. As of {date}. |
| `sellStore.tableCaption` | Pei ya {crop} mu {market} | {crop} price at {market} |
| `sellStore.thWhen` | Inyanga | Date |
| `sellStore.thPrice` | Pei | Price |
| `sellStore.q2Title` | 2. Khukhwelekhana nende wiki 4 okhula 8 shia khale | 2. Compared with 4 to 8 weeks ago |
| `sellStore.trendRising` | Ili eyulu okhulira {oldDate}: yakhona khu {pct}%. | Higher than on {oldDate}: up {pct}%. |
| `sellStore.trendFalling` | Ili ehasi okhulira {oldDate}: yakhona khu {pct}%. | Lower than on {oldDate}: down {pct}%. |
| `sellStore.trendSteady` | Ili kufwana nende {oldDate}: yalukhana khu {pct}%. | About the same as on {oldDate}: changed by {pct}%. |
| `sellStore.trendShort` | Mavuno kali nende pei shia khale shia wiki 4 okhula 8 shia khale shia kukwana khukhwelekhana. | Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare. |
| `sellStore.q3Title` | 3. Shino shilangia shina? | 3. What this suggests |
| `sellStore.adviceRising` | Pei shiri khwera, no wiire khandi wandu pei ndala. | Prices are rising, you may get more by waiting. |
| `sellStore.adviceFalling` | Pei shiri khukhwa, khurisia bwekhangu no khuba khwamani. | Prices are falling, selling soon may be safer. |
| `sellStore.adviceSteady` | Pei shiri shikali, buli obatanu bwosi bwafwana. | Prices are steady, either choice is fine. |
| `sellStore.adviceNone` | Shibuli amakesa keshonibwa khulwa shibuli pei shia khale shia bise bindi shia kukwana. | No suggestion is given because there is not enough recent price history. |
| `sellStore.guideNote` | Shino ni amakesa kesa okhurula khu pei shia khale shia Mavuno butswa. Shisalaangilanga ebise indi tawe. Ewe ukhamaanya. | This is only a guide from Mavuno's own past prices. It does not predict the future. You decide. |

### so (Soomaali)

| Key | Round 16 draft (to review) | English reference |
|---|---|---|
| `sellStore.btn` | Hadda iibi mise kaydi? | Sell now or store? |
| `sellStore.ariaCrop` | Hadda iibi mise kaydi? Eeg qiimaha {crop} | Sell now or store? Check prices for {crop} |
| `sellStore.ariaFood` | Hadda iibi mise kaydi? Eeg wixii aad qortay: {food} | Sell now or store? Check what you posted: {food} |
| `sellStore.intro` | Hag fudud oo loogu talagalay {crop}, isagoo isticmaalaya oo keliya taariikhda qiimaha ee Mavuno. | A simple guide for {crop}, using only the stored price history in Mavuno. |
| `sellStore.noData` | Mavuno ma laha taariikh qiime oo kaydsan oo {crop} ah gudaha {country}. | Mavuno has no stored price history for {crop} in {country}. |
| `sellStore.unknownFood` | Mavuno ma laha taariikh qiime oo kaydsan oo "{food}" ah. Haggani wuxuu kaliya daboolayaa galley iyo yaanyo. | Mavuno has no stored price history for "{food}". This guide only covers maize and tomatoes. |
| `sellStore.unknownAdvice` | Qiime lama muujinayo, talo lama bixinayo. | No price is shown and no suggestion is given. |
| `sellStore.q1Title` | 1. Qiimaha maanta | 1. Price today |
| `sellStore.priceLine` | Qiimaha kaydsan waa {price} {unit} kasta oo {market} ah. Laga bilaabo {date}. | The stored price is {price} per {unit} at {market}. As of {date}. |
| `sellStore.tableCaption` | Qiimaha {crop} ee {market} | {crop} price at {market} |
| `sellStore.thWhen` | Taariikhda | Date |
| `sellStore.thPrice` | Qiimaha | Price |
| `sellStore.q2Title` | 2. Marka la barbardhigo 4 ilaa 8 toddobaad ka hor | 2. Compared with 4 to 8 weeks ago |
| `sellStore.trendRising` | Ka sarreeya {oldDate}: wuu kor u kacay {pct}%. | Higher than on {oldDate}: up {pct}%. |
| `sellStore.trendFalling` | Ka hooseeya {oldDate}: wuu hoos u dhacay {pct}%. | Lower than on {oldDate}: down {pct}%. |
| `sellStore.trendSteady` | Ku dhow {oldDate}: wuxuu isbeddelay {pct}%. | About the same as on {oldDate}: changed by {pct}%. |
| `sellStore.trendShort` | Mavuno ma laha taariikh qiime oo ku filan 4 ilaa 8 toddobaad ka hor si loo barbardhigo. | Mavuno does not have enough stored price history from 4 to 8 weeks ago to compare. |
| `sellStore.q3Title` | 3. Tani waxay soo jeedinaysaa | 3. What this suggests |
| `sellStore.adviceRising` | Qiimaha ayaa kor u kacaya, waad sii sugto oo wax dheeraad ah waad heli kartaa. | Prices are rising, you may get more by waiting. |
| `sellStore.adviceFalling` | Qiimaha ayaa hoos u dhacaya, hadda iibintu way ka nabadgelyo badan tahay. | Prices are falling, selling soon may be safer. |
| `sellStore.adviceSteady` | Qiimaha waa deggan yahay, labadaba midkoodna waa sax. | Prices are steady, either choice is fine. |
| `sellStore.adviceNone` | Talo lama bixinayo sababtoo ah taariikh qiime oo dhaw ma jirto oo ku filan. | No suggestion is given because there is not enough recent price history. |
| `sellStore.guideNote` | Kani waa hag ku saleysan oo keliya taariikhda qiimaha Mavuno. Ma saadaaliyo mustaqbalka. Adigaa go'aansanaya. | This is only a guide from Mavuno's own past prices. It does not predict the future. You decide. |

## Kiswahili (checked language, for reference)

| Key | Kiswahili |
|---|---|
| `sellStore.btn` | Uza sasa au hifadhi? |
| `sellStore.ariaCrop` | Uza sasa au hifadhi? Angalia bei ya {crop} |
| `sellStore.ariaFood` | Uza sasa au hifadhi? Angalia ulichotangaza: {food} |
| `sellStore.intro` | Mwongozo rahisi kwa {crop}, ukitumia tu historia ya bei iliyohifadhiwa katika Mavuno. |
| `sellStore.noData` | Mavuno haina historia ya bei iliyohifadhiwa kwa {crop} nchini {country}. |
| `sellStore.unknownFood` | Mavuno haina historia ya bei iliyohifadhiwa kwa "{food}". Mwongozo huu unashughulikia mahindi na nyanya tu. |
| `sellStore.unknownAdvice` | Hakuna bei inayoonyeshwa na hakuna pendekezo linalotolewa. |
| `sellStore.q1Title` | 1. Bei ya leo |
| `sellStore.priceLine` | Bei iliyohifadhiwa ni {price} kwa {unit} katika {market}. Kufikia {date}. |
| `sellStore.tableCaption` | Bei ya {crop} katika {market} |
| `sellStore.thWhen` | Tarehe |
| `sellStore.thPrice` | Bei |
| `sellStore.q2Title` | 2. Ikilinganishwa na wiki 4 hadi 8 zilizopita |
| `sellStore.trendRising` | Juu kuliko {oldDate}: imepanda kwa {pct}%. |
| `sellStore.trendFalling` | Chini kuliko {oldDate}: imeshuka kwa {pct}%. |
| `sellStore.trendSteady` | Karibu sawa na {oldDate}: imebadilika kwa {pct}%. |
| `sellStore.trendShort` | Mavuno haina historia ya bei ya kutosha ya wiki 4 hadi 8 zilizopita ili kulinganisha. |
| `sellStore.q3Title` | 3. Hii inamaanisha nini |
| `sellStore.adviceRising` | Bei zinapanda, unaweza kupata zaidi ukisubiri. |
| `sellStore.adviceFalling` | Bei zinashuka, kuuza mapema kunaweza kuwa salama zaidi. |
| `sellStore.adviceSteady` | Bei zimesimama, chaguo lolote ni sawa. |
| `sellStore.adviceNone` | Hakuna pendekezo linalotolewa kwa sababu hakuna historia ya bei ya hivi karibuni ya kutosha. |
| `sellStore.guideNote` | Huu ni mwongozo tu kutoka historia ya bei ya Mavuno yenyewe. Hautabiri wakati ujao. Wewe unaamua. |
