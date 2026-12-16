# Spoken Indonesian narration for explainer films

How good Indonesian explainers actually talk, measured from 18 YouTube transcripts (12,227 words, six channels, December 2026). Use it to draft Indonesian narration and to check it by ear. Examples are Indonesian; the guidance is English.

**The core finding.** A written-sounding voice-over is a row of short, verb-less captions ("Air fryer, minyaknya cuma sesendok."). Real explainers talk in full clauses of about 12 words, keep a subject and a verb in every sentence, point back with *itu*/*tadi*, and open almost every new sentence with a bridge word (*tapi, jadi, nah, oke, soalnya*). The listener always hears how this sentence hangs on the last one.

## Sources

Indonesian captions (`--sub-langs id`), downloaded with `yt-dlp`. "auto" = YouTube's speech recognition (word errors; punctuation present on the newer Kok Bisa? videos, absent on the rest); "manual" = uploaded captions.

| Channel | Kind | Video (upload date, length, captions) |
|---|---|---|
| Kok Bisa? | narrated animation, the reference voice | Touchscreen https://www.youtube.com/watch?v=C-BCN1scfpQ (2025, 3:52, auto) |
| | | QRIS https://www.youtube.com/watch?v=YMcI754wroM (2025, 3:31, auto) |
| | | Sunscreen https://www.youtube.com/watch?v=3h3PlwVNt-8 (2026, 3:38, auto) |
| | | Langit biru https://www.youtube.com/watch?v=RZJdvL2ofkc (2017, 4:04, manual) |
| | short (~90 s) | KRL Rp70.000 https://www.youtube.com/watch?v=D5Q6q-9ylv8 (2026, auto) |
| | short | Energi bersih https://www.youtube.com/watch?v=CCzyUoJSvJM (2026, auto) |
| | short | Singapura https://www.youtube.com/watch?v=nBWrWEWea6c (2026, auto) |
| Jagat Review | tech, narrated | Air fryer review https://www.youtube.com/watch?v=ZoXYtoS5eV8 (2023, 7:23, auto) |
| | | Wi-Fi, router, ISP https://www.youtube.com/watch?v=pp4SSw_0uXA (2021, 17:19, manual) |
| | short news | Android 18 RAM https://www.youtube.com/watch?v=N2uWfuhH6vo (2026, 1:05, auto) |
| Zenius | education | Siklus air https://www.youtube.com/watch?v=vZaxn6w0cQk (2020, 3:48, auto, narrated) |
| | | Learning how to learn https://www.youtube.com/watch?v=ZgkyW06oRcA (2020, 1:29, auto, to camera) |
| Hujan Tanda Tanya | animated + short | Otak seperti plastik https://www.youtube.com/watch?v=KyVFGXdyaos (2019, 7:41, manual) |
| | | The Organized Mind https://www.youtube.com/watch?v=uCTzNUvvatQ (2022, 1:00, auto) |
| MALAKA | to camera / stage | Fisika soal hantu https://www.youtube.com/watch?v=ZhhrAVu1Tew (2025, 12:00, auto) |
| | | Insting manusia matematis https://www.youtube.com/watch?v=JO5cDBuYY1E (2024, 9:11, auto) |
| Konsep Karnus | doctor explains | Air fryer & penyakit https://www.youtube.com/watch?v=IeGWiNd8_KI (2024, 5:41, auto) |
| | | Fitosterol https://www.youtube.com/watch?v=7EdSbScdTBU (2024, 2:35, auto) |

Fragments are quoted as captioned, with obvious caption errors corrected (*Cip* → *chip*). The voice to imitate for a short device explainer is **Kok Bisa?** (2025-2026): narrated, scripted, casual, and the closest match to a 30-90 s film. The others show the range: Jagat Review and Zenius narration lean formal, MALAKA and Zenius to-camera lean slangy (*gua/lo*).

## What the numbers say

| Measure | Value | Where |
|---|---|---|
| Words per sentence, median | **12** (mean 12.1; 68% between 6 and 15 words; only 9% are 5 words or fewer) | 6 punctuated Kok Bisa? transcripts, 211 sentences |
| Speaking rate, whole duration incl. music | 2.9-3.4 words/s in the ~90 s shorts; 2.2-2.3 in the 3-4 min videos | Kok Bisa? |
| Sentence openers | *tapi* 19, *ya* 13, *jadi* 11, *nah* 10, *oke* 9, *soalnya* 6, *kalau* 4, *ternyata* 3 | sentence-initial, Kok Bisa? |
| Connectives per 100 words | *jadi* 1.31, *tapi* 1.10, *karena* 0.53, *nah* 0.43, *soalnya* 0.28, *ternyata* 0.25, *makanya* 0.18, *terus* 0.18 | Kok Bisa?, 2,822 words |
| Comparisons per 100 words | *kayak* 0.60 + *seperti* 0.39 (≈ one every 100 words) | Kok Bisa? |
| Address | *kita* 1.95, *kalian* 0.46, *kamu* 0, *Anda* 0 per 100 words | Kok Bisa?; *kamu* only in Hujan Tanda Tanya, *Anda* only in Konsep Karnus |
| Casual verb forms | *-in* verbs outnumber *-kan* 74 to 11 in the five 2025-2026 Kok Bisa? videos; the 2017 one is the reverse (1 to 7) | all Kok Bisa? |
| Negation | *enggak* 0.89 vs *tidak* 0.21 per 100 words (all *tidak* in the 2017 video) | Kok Bisa? |
| Particles | *ya* 1.38, *tuh* 0.50, *sih* 0.11, *kan* 0.04, *dong* 0, *lho* 0 (*loh* 5 in the whole corpus) | Kok Bisa? |

Two cautions. Auto-captions drop and mishear words, so particle counts (*ya*, *tuh*) are rough, and spontaneous fillers inflate *ya*. A short sentence is not the goal by itself: Hujan Tanda Tanya's manual captions break into breath groups of about 3 words, but those groups chain into long spoken sentences.

## Principles

1. **Every sentence has a subject and a verb.** Real lines carry the whole thought: "layar HP terdiri dari beberapa lapis" (Kok Bisa?, Touchscreen). A noun with a comma ("Air fryer, minyaknya…") is a caption, not speech.
2. **Aim for 8-15 words a sentence.** A run of four-word lines sounds like a slide deck; one line over 20 words loses the listener. In a 60 s film at ~2.5 words/s that is about 10-14 sentences.
3. **Open the sentence with the bridge.** In Kok Bisa? about 4 in 10 sentences (87 of 211) start with a connective, and many of the rest start with a back-reference (*Ini*, *Sinar jenis inilah*). The bridge tells the ear what kind of sentence comes next (a turn, an answer, a consequence).
4. **Point back with *itu*, *tadi*, *ini*.** "Nah, chip tadi bakal ngenalin pola getaran itu" (Touchscreen). *Nah* is usually followed by something already mentioned (8 of the 10 sentence-initial *nah*). This is what stops the lines from "jumping".
5. **Topic first, marked by *itu*/*tuh*.** "Sunblock itu mantulin sinar matahari" (Sunscreen); "komputer itu punya bahasa lain" (QRIS). Speakers name what they are talking about, then say something about it.
6. **Start from the viewer's own hands.** Hooks are the viewer's experience, not a definition: "Mungkin kalian bisa nonton video ini gara-gara mencet kaca" (Touchscreen); "Siapa di sini yang udah mulai jarang bawa uang kertas?" (QRIS).
7. **Name the subject, then ask the real question with *Tapi*.** "Tapi sebenarnya gimana cara kerja touch[screen]?"; "Tapi kenapa ya mereka tuh bisa jadi negara yang kaya banget?" (Singapura). *Tapi* turns from the familiar to the puzzle; *sebenarnya* says "underneath what you see".
8. **Answer in words that sound like an answer.** The line after a question starts with *Jadi gini,*, *Oke,*, *Ya, jadi*, *Ternyata*, *Karena*, or *jawabannya*, and reuses the question's key word.
9. **Mechanisms are chains of *kalau… bakal…*.** "Kalau ditumpuk, garis-garis ini bakal ngebentuk kotak-kotak kecil" (Touchscreen). *kalau* appears 0.8 times per 100 words in Kok Bisa?; each step names its cause.
10. **One comparison per idea, from daily life.** "Mirip kayak pola di baju seseorang"; "sunblock ibarat pakai armor dan tameng baja di game" (Sunscreen). Introduce it with *kayak*, *mirip kayak*, *sama kayak*, *ibarat*.
11. **Introduce the term after the thing.** Show and describe first, then name: "Namanya kode QR." (QRIS); "atau istilahnya itu 'Neuroplasticity'" (Hujan Tanda Tanya, Otak). Never open a line on a term the viewer hasn't seen.
12. **Address with *kita*, invite with *kalian*.** *kita* for shared experience and reasoning ("kalau kita coba bongkar"), *kalian* for direct invitations and advice. Pick *kamu* only for a one-to-one, warm persona (Hujan Tanda Tanya). Avoid *Anda* in a casual film; avoid *gua/lo* unless the film has an on-screen persona.
13. **Hold one register.** Kok Bisa? today is consistently casual: *enggak*, *udah*, *bakal*, *-in* verbs (*ngelindungin*, *dialirin*). The 2017 video is consistently semi-formal (*pernahkah*, *tidak*, *-kan*). Both work; a casual frame with a formal verb in the middle ("Soalnya yang menggoreng…") is what sounds odd.
14. **A small joke or aside every 20-30 s.** "Setipis kesabaran kita pas internet lagi lemot." / "Sungguh cerdik." (Touchscreen). Short, then straight back to the explanation.
15. **Close on use, then sign off.** Recap in one line, then one practical consequence: "Oke, sekarang kita tahu gimana touchscreen bekerja. Jadi jangan sampai kalian…" (Touchscreen); "pastiin yang kalian scan itu emang udah benar" (QRIS).

## Bridges by seam

Use the first one or two in each row by default; they are the most frequent in the sample.

| Seam | Bridges heard | Example from the sample |
|---|---|---|
| Hook → subject | *Tapi kalau dipikir-pikir*, *Ya, semenjak…*, *Inilah…* | "Tapi kalau dipikir-pikir ini gila banget." (Touchscreen) |
| Subject → question | *Tapi (sebenarnya) gimana…?*, *Tapi kenapa (ya)…?*, *pertanyaannya, …?* | "tapi pertanyaannya kenapa sih harga KRL itu tuh bisa murah" (KRL) |
| Question → answer | *Jadi gini,*, *Oke,*, *Ya, jadi*, *jawabannya*, *Ternyata* | "ya jawabannya karena ada subsidi dari pemerintah" (KRL) |
| Before a mechanism | *Biar kebayang,*, *kalau kita coba bongkar*, *coba kita lihat langsung* | "Biar makin kebayang, coba kita lihat langsung." (QRIS) |
| Part → next part | *Nah,* + back-reference, *Oke, tapi terus…?*, *Terus* | "Oke, tapi terus apa yang terjadi ketika HP kita nge-scan…" (QRIS) |
| Cause → effect | *makanya*, *jadi*, *akibatnya*, *itulah kenapa*, *jadinya* | "Itulah kenapa dia suka ninggalin bekas putih di kulit" (Sunscreen) |
| Effect → cause | *soalnya* (sentence-initial), *karena* (mid-sentence), *gara-gara* | "Soalnya sarung tangan itu enggak bisa dilewatin listrik." (Touchscreen) |
| Turn / surprise | *Tapi*, *Ternyata*, *Padahal*, *Untungnya*, *Uniknya* | "Ternyata beda sama layar HP." (Touchscreen) |
| Example | *misalnya*, *kayak misalnya*, *contohnya* | "kayak misalnya jari kita" (Touchscreen) |
| Sum-up | *Ya, intinya*, *Pendeknya*, *Jadi,* | "Ya, intinya ada dua cara yang sama-sama efektif" (Sunscreen) |
| Advice | *Jadi, (ya) pastiin…*, *Jadi jangan sampai kalian…*, *buang jauh-jauh anggapan…* | "Jadi, ya buang jauh-jauh anggapan kalau pakai sunscreen…" (Sunscreen) |
| Close | *Oke, sekarang kita tahu…*, then a sign-off | "Dan seperti biasa, terima kasih." (all 7 Kok Bisa?) |

*soalnya* vs *karena*: in Kok Bisa? *soalnya* opens a sentence that explains the one before; *karena* sits inside a sentence ("…lebih tahan air karena…"). A *soalnya* line needs a claim right before it to explain. Never open a film's answer with *soalnya* straight after a question: the question wants *jadi gini* or *jawabannya*.

## Do / don't

| Written-sounding | Spoken |
|---|---|
| Air fryer, minyaknya cuma sesendok. | Kalau goreng pakai air fryer, minyaknya cukup sesendok aja. |
| Udara panas itu dari atap. | Udara panas itu datang dari pemanas di bagian atas. |
| Hasilnya: renyah. | Hasilnya, kentangnya tetap renyah. |
| Yang memanaskan adalah elemen. | Yang manasin itu elemen pemanas di tutupnya. |
| Konveksi. Udara berputar. | Udaranya muter terus. Ini namanya konveksi. |
| Pertanyaannya: kenapa? (alone) | Tapi kenapa kentangnya bisa renyah, ya? |
| Karena udara panas. (answer as fragment) | Jadi gini, yang bikin renyah itu udara panasnya. |
| Anda dapat menghemat minyak. | Kita jadi bisa hemat minyak. |
| …tidak perlu… lalu… kemudian… (formal inside a casual film) | …enggak perlu… terus… abis itu… |
| Three facts in three lines, no bridge | Fact, then *nah* + back-reference, then *makanya* + consequence |

Also avoid: ending lines with *dong*/*lho* for emphasis (nearly absent in the sample); stacking particles ("nih dong sih"); English nouns where an everyday Indonesian word exists, unless that English word is what people say (*touchscreen*, *scan*, *air fryer* are fine).

## Rewrite examples

The four lines an LLM wrote for an air-fryer film, and a spoken version:

| Before | After |
|---|---|
| Air fryer, minyaknya cuma sesendok. | Pernah goreng kentang pakai air fryer? Minyaknya cukup sesendok aja. |
| Kok kentangnya bisa tetap renyah? | Tapi kok kentangnya bisa tetap renyah, ya? |
| Soalnya yang menggoreng udara panas, bukan minyak sewajan. | Jadi gini, yang ngegoreng itu bukan minyak satu wajan, tapi udara panas. |
| Udara panas itu dari atap. | Nah, udara panas itu datang dari pemanas di bagian atas, terus kipasnya niupin udara itu muter ke seluruh kentang. |

Why:
1. The first line is a noun plus a comment, with no verb and no situation. The rewrite opens from the viewer's own hands (principle 6) and names the device inside a full clause. *Cukup… aja* is how people say "only" about a quantity; *cuma* is fine too, but *cukup* sounds like a benefit.
2. *Tapi* marks the turn from the familiar fact to the puzzle (principle 7); *ya* softens it into a real question. Without *Tapi* the question jumps out of nowhere.
3. *Soalnya* right after a question sounds like an excuse, not an answer; *Jadi gini* is the answer opener (seam table). *Yang menggoreng X* in a casual frame is the register clash (principle 13): *ngegoreng*. The order "bukan A, tapi B" knocks down the assumption first and lands on the new word last, where the stress falls. *Minyak sewajan* is compressed writing; *satu wajan* is said aloud.
4. *Atap* is the wrong word for a device (a house has an *atap*; an appliance has a *bagian atas* or *tutup*), and the line has no verb. *Nah* + *udara panas itu* points back to the last line (principle 4); *terus* chains the mechanism (principle 9) so the next shot has somewhere to go.

Read aloud together they run about 50 words, roughly 18-20 s at 2.5-3 words/s.

## Read-aloud checklist

Read the full narration aloud once, without the picture. Each item passes or is fixed.

1. **Verb in every sentence.** No line is just a noun phrase or "X, Y-nya Z".
2. **Length.** Most sentences are 8-15 words; none under 5 except a deliberate punch line, none over 20. When the narration is too long for the film, cut whole sentences or beats, never every sentence down to 6-7 words: a run of short lines is the slide-deck sound item 2 exists to prevent.
3. **Every seam carried.** Each sentence opens with a bridge from the table, or reuses a word from the sentence before (*itu*, *tadi*, the same noun).
4. **Questions answered as answers.** The line after each question starts with an answer opener and repeats the question's key word.
5. **Subject spoken early, from the viewer's side.** The device or topic is named in the first sentence or two, inside a full clause, and the first line starts from the viewer's own experience (a question or a "pernah…?"), not a fact about the device.
6. **Terms after things.** Each technical word comes after it was shown or described (*Namanya…*, *istilahnya…*).
7. **One register.** Count *tidak/enggak*, *sudah/udah*, *-kan/-in*, *akan/bakal*: one side only, unless a quote.
8. **Address.** The narration talks to the viewer: at least one *kita* where it reasons or opens the machine ("kalau kita bongkar") and *kalian* in the advice ("jangan sampai kalian…"). A narration with neither fails, even when it has no *Anda*: a bare imperative or an impersonal statement sounds like a manual. No *Anda*, no *gua/lo* without a persona.
9. **At least one everyday comparison** (*kayak*, *mirip*, *ibarat*) for the main mechanism.
10. **Close.** A one-line recap, then one practical consequence for the viewer.
11. **Breath.** Read at 2.5 words/s: no sentence makes you take a breath in the middle of a phrase. If it does, split at a bridge word, not at a comma.
12. **No particle pile-up.** At most one of *ya/sih/kok/tuh* per sentence; no *dong/lho* used as emphasis.

## Limits

- 18 transcripts, 12,227 words; Kok Bisa? supplies 7 of them and every rate and opener count above. The other channels show range, not norms.
- Only four transcripts are short-form (about 60-90 s); only two talk about a device (touchscreen, air fryer review).
- 16 of 18 caption files are YouTube auto-captions: words are misheard (e.g. "Kris" for QRIS) and punctuation is machine-inserted, so sentence boundaries are approximate and particle counts are rough. Sentence lengths come only from punctuated files.
- Rates are over the whole video, music and pauses included, so they understate the speaking rate inside a sentence.
