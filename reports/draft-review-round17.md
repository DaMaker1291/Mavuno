# Draft-language review list — Round 17

The five machine-drafted languages (Gĩkũyũ `ki`, Dholuo `luo`, Kikamba `kam`, Lubukusu `bxk`, Soomaali `so`) are **unchecked drafts**. English (`en`) and Kiswahili (`sw`) are the checked languages.

Round 17 added **3 new strings** to English, Kiswahili and all five draft languages so that screen readers can announce two things politely: that the page is being read aloud and that reading has stopped (`read.speaking`, `read.stopped`), and how many saved items are waiting to be sent (`offlineQueue.count`). These lines are never shown on screen; they are spoken by the screen reader only, so they should sound natural when read aloud and should be short.

All draft text below lives in `EXTRA_PACKS.<code>.strings.read` and `EXTRA_PACKS.<code>.strings.offlineQueue.count` in `lang-packs.js`. The same key list is in `DRAFT_REVIEW_ROUND17` in `lang-packs.js`. The placeholder `{n}` is filled by the app with the number of waiting items and must stay unchanged.

## Keys added in all five draft languages (3)

- `read.speaking` — spoken status when reading aloud starts
- `read.stopped` — spoken status when reading aloud stops or finishes
- `offlineQueue.count` — spoken status when saved items are waiting to be sent (`{n}` is the count)

The existing `pageHelp.stop` line ("Stop reading") is different: it is the words on the stop button. `read.stopped` is what the screen reader says after reading ends.

## New draft text by language

### ki (Gĩkũyũ)

| Key | Round 17 draft (to review) | English reference |
|---|---|---|
| `read.speaking` | Nĩgũthoma na mũgambo | Reading aloud |
| `read.stopped` | Gũthoma gũtigĩte | Reading stopped |
| `offlineQueue.count` | Indũ ciigĩtĩre kũtũmwo: {n} | Waiting to send: {n} |

### luo (Dholuo)

| Key | Round 17 draft (to review) | English reference |
|---|---|---|
| `read.speaking` | Kwano gi dwol | Reading aloud |
| `read.stopped` | Kwano otwe | Reading stopped |
| `offlineQueue.count` | Moko pod ok oori: {n} | Waiting to send: {n} |

### kam (Kikamba)

| Key | Round 17 draft (to review) | English reference |
|---|---|---|
| `read.speaking` | Kũsoma na mũgambo | Reading aloud |
| `read.stopped` | Kũsoma kũtigĩte | Reading stopped |
| `offlineQueue.count` | Indũ syĩtũmĩwo kũtũmwa: {n} | Waiting to send: {n} |

### bxk (Lubukusu)

| Key | Round 17 draft (to review) | English reference |
|---|---|---|
| `read.speaking` | Khwasoma nende likhuwa | Reading aloud |
| `read.stopped` | Khwasoma khwalegha | Reading stopped |
| `offlineQueue.count` | Bibili khurumwa: {n} | Waiting to send: {n} |

### so (Soomaali)

| Key | Round 17 draft (to review) | English reference |
|---|---|---|
| `read.speaking` | Cod ahaan waa la akhrinayaa | Reading aloud |
| `read.stopped` | Akhriska waa la joojiyay | Reading stopped |
| `offlineQueue.count` | Waxa sugaya in la diro: {n} | Waiting to send: {n} |

## Kiswahili (checked language, for reference)

| Key | Kiswahili |
|---|---|
| `read.speaking` | Inasoma kwa sauti |
| `read.stopped` | Kusoma kumesimama |
| `offlineQueue.count` | Zinasubiri kutumwa: {n} |
