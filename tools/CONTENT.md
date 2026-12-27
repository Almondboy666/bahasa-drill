# Writing lessons for Bahasa Drill

One file per stop in `app/src/main/assets/data/<stop>.js`. **`sumatra.js` is the model**: read it completely and copy its shape, depth and tone exactly. Check with `node tools/check_content.js <stop>`.

## The learner
Beginner, Dutch, has a tutor who teaches in English. So the app is in English; Indonesian is what they learn. Thinks in systems: explain the logic BEFORE the rule, use anchors and comparisons (Dutch loanwords, Dutch or English words that look alike). Hates loose lists. Knows casual Jakarta-style speech from the tutor (aku, kamu, gak, lagi + verb, mau, suka, bisa, pinter, banget, buat, karena, gimana, kenapa, bakal) and learns the polite form next to it.

## Rules
- Write everything yourself. The books are for order, grammar and fact checking only: never copy or closely paraphrase their sentences, dialogues or exercises.
- Indonesian must be correct AND natural. Prefer short sentences people really say. If unsure about an idiom, choose a simpler sentence.
- Plain, short, warm English. No jargon without explanation. No dashes as punctuation, no slogans.
- Build on earlier stops: scenes and sentences may use words taught before, plus at most a few new ones that are explained by the English line. Sentences to build or write (`sents`) use ONLY words taught so far in the journey or in that lesson (names excepted).
- `sents`: exactly 5 per lesson, 2 to 10 words. List every other natural correct version in the third item (pronoun swaps saya/aku, word order, casual forms). The first three are also typed by the learner, so the English must point to one clear answer. The fourth item is one wrong look-alike word for the tile game; it must NOT make another correct sentence.
- `words`: 8 to 11 per lesson: [bahasa, english, tip, origin?, [other accepted spellings]?]. No word may repeat one from another stop, and no two words may have exactly the same English (add a hint in brackets). Origin only when you are certain (Sanskrit, Arabic, Dutch, Portuguese, Persian, Tamil, Chinese, Javanese...), otherwise ''.
- `checks`: 3 or 4, right answer first, always say why.
- Scene choice: 3 options, first one best (2), others 1 = understandable, 0 = oops. The reaction should be funny or human, and teach how people behave.
- `why.rows`: 2 to 5 rows [form, meaning, note]. `why.deep` gives the real insight.
- One lesson per stop has a `family` (word family around one root). When a first letter changes (tulis > menulis) set `loose:true` in the family.
- `history`: a true, specific story, told in order through the six lessons, linked to the place. Check every date and name against the history book (`Hannigan`) or leave it out. Be honest about the colonial past, including the dark sides, without melodrama. `trace` links the story to the language. `year` is a short label.
- `culture`: respectful, practical, not a stereotype; say "many people" and name the region when it is regional.
- `logbook`: prompt, `need` list [label, regex on lowercase text without punctuation], optional `min` words, `model` in Bahasa and `modelEn`.
- {name} is replaced by the player's name; use it only in scenes.
- The traveller ("you") sails with captain Pak Hasan from stop to stop.

## The cast (speaker keys)
hasan: Pak Hasan, captain, about 60, dry humour. rani: student from Palembang, about 24, sends messages and may visit. sari: Bu Sari, food stall, Palembang. dewi: Rani's mother.
budi: young man in Jakarta, lives with his family, casual speech. maya: Mbak Maya, batik maker in Yogyakarta, about 35. agus: Pak Agus, retired teacher in Surabaya, about 70. made: Bli Made, driver on Bali, about 35. wayan: Bu Wayan, makes offerings on Bali. lalu: Pak Lalu, market seller and cook on Lombok. intan: Intan, forest ranger in Kalimantan, about 30. andi: Pak Andi, boat builder in Sulawesi, about 50. nona: Oma Nona, about 75, nutmeg garden on Banda. yosef: Pak Yosef, teacher in Papua, about 45.

## The route (prefix, language, story)
1. sumatra (su) done.
2. jakarta (ja), Jakarta: numbers 0 to 10 and phone numbers; family; mine, yours, his (-ku, -mu, -nya, punya); bigger numbers, age and simple prices; word family (root jalan) and getting around; talking about your family over dinner, casual versus polite. History: Sunda Kelapa and Jayakarta, Batavia 1619 and Coen, the VOC town and its people, the 1740 massacre of the Chinese, the proclamation of 17 August 1945, today's city.
3. yogyakarta (yo), Yogyakarta: question words; telling the time; days and months; making plans and inviting; word family (root tanya); reasons (karena, jadi, supaya simple). History: Borobudur, Prambanan, their loss and rediscovery, Sultan Agung or the split of Mataram, Diponegoro and the Java War 1825 to 1830, Yogyakarta as capital of the young republic.
4. surabaya (sb), Surabaya: sudah, belum, sedang; yesterday, just now, later; will and plans; pernah and experiences; word family (root of your choice that suits time or struggle); telling what happened today. History: the trading port, the sugar and the Cultivation System, the Japanese occupation, September to November 1945, the Battle of Surabaya 10 November, recognition in 1949 after two Dutch military campaigns.
5. bali (ba), Bali: asking the way; left, right, places in town; transport; polite requests (tolong, silakan, coba, jangan, minta); word family; explaining a route. History: Majapahit and Bali's Hindu culture, the temples and subak rice terraces, the puputan of 1906, painters and tourists, Nyepi, Bali today.
6. lombok (lo), Lombok: ordering food; tastes; prices with ribu and juta and bargaining; counting things (buah, orang, ekor, botol, porsi); word family (root of your choice such as jual or masak); paying and complimenting. History: the Sasak, the Wallace line, Tambora 1815 on nearby Sumbawa, Balinese and Dutch rule 1894, rice and hunger, Rinjani and the 2018 earthquakes (only what you can verify).
7. kalimantan (ka), Kalimantan: describing; colours; comparing (lebih, paling, se-); yang in longer descriptions; weather and nature; word family (root of your choice such as besar). History: Kutai and the oldest inscriptions, river trade and sultanates, the Dayak peoples and longhouses, the forest and orangutans, diamonds, coal and palm oil, Nusantara the new capital (check what is known).
8. sulawesi (sl), Sulawesi: daily routine; ber- verbs; me- verbs and how the first letter changes; doing things for others (simple -kan); word family (root tulis or layar); a day on a boat. History: Makassar the free port, Bugis sailors and the pinisi, trade with Australia for trepang, the war with the VOC and Arung Palakka 1660s, Toraja, the I La Galigo epic.
9. maluku (ma), Maluku (Banda): telling a story in order; di- passive; ter-; linking words (lalu, ketika, sebelum, setelah, tetapi); word family; retelling the story of nutmeg. History: cloves and nutmeg in the ancient world, the Portuguese arrive 1512, the VOC and Coen's conquest of Banda 1621, Run and Manhattan 1667, the perken and slavery, the exiles Hatta and Sjahrir on Banda.
10. papua (pa), Papua: opinions (menurut saya, setuju); feelings; health and the body; if and so that (kalau, supaya); word family (root satu); a real conversation about your journey. History: the first people tens of thousands of years ago, hundreds of languages, birds of paradise trade, Dutch New Guinea until 1962, the disputed Act of Free Choice 1969 and the tension since then (balanced, factual), Bhinneka Tunggal Ika.
