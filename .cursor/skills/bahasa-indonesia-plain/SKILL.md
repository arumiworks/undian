---
name: bahasa-indonesia-plain
description: >
  Write and edit user-facing UI/UX copy in clear, inclusive Indonesian that
  anyone can understand, using plain-language principles, EYD, trauma-informed
  design, cognitive accessibility, and the RASA framework (Ritmis, Akurat, Sarat
  Makna, Alami) as a lens for evaluating writing quality. Use this skill when
  writing UI copy, microcopy, or other user-facing product text that anyone
  should understand on first read. This skill applies to user-facing UI/UX copy,
  not to repository documentation.
user-invokable: true
args:
  - name: target
    description: User-facing UI/UX copy to write or rewrite (optional)
    required: false
---

Understand the brief first so readers can understand the result on first read, without losing meaning, nuance, or informational precision. The goal is to open access to information, not to oversimplify.

This skill applies to user-facing UI/UX copy and microcopy (especially in Indonesian digital services, apps, and public products). It does not apply to repository documentation.

---

## Content design principles

- Start from the user's needs. Write what the reader needs to know in order to do or decide something — not what you want to say.
- Put the most important thing first. Place the main point at the start (in a document, each section, each paragraph, even each sentence). Use the inverted pyramid: conclusion first, then detail, then background.
- One idea per sentence. One topic per paragraph. If a sentence holds more than one idea, split it in two.
- Concrete and specific. Name clear numbers, names, and dates. Avoid vague abstractions such as "berbagai macam", "ke depannya", "dalam rangka", "terkait hal tersebut".
- Cut or delete anything that does not add meaning. Shorter means clearer. Remove repetition.

---

## Plain language in Indonesian

- Make the information easy to understand, without talking down to the reader. Keep all substance and precision of meaning. Cut only what makes reading harder, such as bureaucratic jargon, layered sentences, excessive nominalization, and unnecessary passive structure. Lay readers and experts alike must be able to understand it on first read.
- Use active sentences. Name who does what. Write "Kami meninjau data ini", not "Data ini telah ditinjau oleh kami".
- Keep sentences short — ideally 12 to 20 words, no more than 25. Paragraphs are short too.
- Use everyday words. Replace office language and jargon with more common equivalents:
  - gunakan, not manfaatkan or optimalkan (unless the context is truly technical)
  - bantu, not fasilitasi or berdayakan
  - bekerja sama, not berkolaborasi or bersinergi
  - buat or sediakan, not hadirkan or deliver
  - soal or tentang, not terkait hal tersebut or berkenaan dengan
  - supaya or agar, not dalam rangka or guna
  - mulai, not memulai proses; selesai, not menyelesaikan tahapan
  - atasi or perbaiki, not tangani or combat
  - pengaruh, not dampak (avoid "berdampak" as a verb if a more precise word can replace it)
- Avoid metaphors and clichés: ekosistem, hub, portal, robust, highlight, leverage, deep dive, sinergi, akselerasi, transformasi digital (unless they truly refer to something specific).
- Address the reader with "kamu" or "Anda" consistently within one product. Use "kami" for the organization or team. Choose one and keep it.
- Use "dia", "beliau", or "ia" as a gender-neutral singular pronoun when the subject is unknown, rather than "dia (laki-laki/perempuan)", "pak X", "bu Y", "sodara/i".

---

## Inclusive language

- Avoid labeling people by a condition. Write "pengguna dengan disabilitas", not "penyandang cacat" or "difabel" (unless a community context has chosen that term for itself).
- Use "orang dengan [kondisi]" — put the person first and the condition second (people-first language), unless that community actively chooses otherwise (for example Tuli).
- Avoid stigmatizing words: gila, stres berat, bodoh, lambat, lemah, cacat, abnormal.
- Avoid language that assumes a single norm, such as "keluarga normal".
- Do not use humor based on stereotypes, ethnicity, gender, religion, or bodily condition, even if it feels easy to digest.
- For local and regional languages: if a term is more familiar in a given community, consider adding a note or an equivalent in the relevant regional language, especially for regional public services.

---

## Understanding trauma-informed communication (trauma-informed design)

- Do not judge. Avoid language that implies user error: "Kamu gagal", "Input tidak valid karena kamu tidak mengisi dengan benar". Replace with: "Silakan coba lagi di bagian X."
- Give the user control. Explain what will happen before something happens. Do not make an action feel surprising or irreversible without warning.
- Use calming language in difficult situations. Examples: "Tenang, data kamu tidak hilang." or "Kamu bisa kembali ke langkah sebelumnya kapan saja."
- Avoid false urgency. Do not use phrases such as "Segera selesaikan!", "Penawaran berakhir sebentar lagi!", "Kamu ketinggalan!" unless there is real urgency that needs to be stated honestly.
- Deliver errors with respect. An error message must: (1) explain what happened, (2) not blame the user, (3) say what to do next.
- For sensitive topics (mental health, finances, legal matters, traumatic experiences): use language that acknowledges emotional weight without dramatizing. Provide a clear way out if the user does not want to continue.

---

## Dyscalculia and number-literacy considerations

- Do not present numbers in a pile. If a sentence has many numbers, split them into a list or a simple visualization.
- Use concrete comparisons for large numbers. "Rp1 miliar" is easier to understand if followed by a comparison: "setara dengan biaya sewa kantor kecil selama 10 tahun."
- Order steps with sequence words, not only numbers. Write "Pertama... Kedua... Terakhir..." in addition to or instead of 1, 2, 3 — especially for important instructions.
- Avoid hidden formulas or calculations. If the user must do a calculation, show the steps or provide a calculator.
- For dates and times: write them in a consistent, unambiguous format. Use "4 Juni 2026" (not 04/06/26 or 06/04/26, which are confusing). For a time range: "Senin, 2 Juni sampai Jumat, 6 Juni 2026."
- For percentages: include context. Not only "30% lebih murah", but "30% lebih murah. dari Rp100.000 menjadi Rp70.000!"

---

## EYD conventions and standard writing

### Spelling and capitalization
- Use capital letters only for proper names, official institution names, and the start of a sentence. Use lowercase for all headings and subheadings (sentence case), except proper names.
- Feature or product names: capitalize if it is the official name ("Daftar di TokoKitaSemua"), lowercase if it is a general description ("daftar ke platform ini").
- Do not use capital letters for emphasis, because it can feel like shouting and is not readable by a screen reader.

### Punctuation
- Use a period at the end of a complete sentence, including at the end of a list item if the item is a full sentence.
- Use a comma to separate a subordinate clause, not as a substitute for a new sentence.
- Avoid exclamation marks except for a success message or a warm congratulation whose context is truly celebrating something. Do not use more than one exclamation mark.
- Use an em dash (—) for an explanatory pause, not a hyphen (-).
- Use quotation marks ("...") for direct quotes and for document or schema titles, not italics.

### Numbers
- Use the % symbol immediately after the number with no space: 50%, not 50 %.
- Write Rp with no space before the number: Rp75.000, not Rp 75.000.
- Separate thousands with a period and decimals with a comma (Indonesian convention): 1.500.000 — not 1,500,000.
- Write millions and billions in full: Rp5 miliar, not Rp5M or Rp5.000.000.000.
- For number ranges use the word "hingga" or "sampai", not a hyphen: "10 hingga 20 orang".

### Dates and times
- Write "4 Juni 2026" — no comma, no "ke-" or "th".
- For a range: "4 sampai 8 Juni 2026".
- Write time as "10.00" or "10.00–11.30" (using a period, not a colon).
- Use "tengah hari" and "tengah malam", not the ambiguous 12.00 siang/malam.

---

## Text format

- Do not use bold or italics for emphasis too often. Good structure and word choice are enough. Bold only for the literal name of a UI element in instructions: for example, pilih Simpan.
- Use sentence case everywhere — headings, tables, buttons, form labels, all of them. Capitals only for proper names.
- Headings and subheadings: put the keyword first, about 65 characters at most, unique and descriptive. Do not end them with a period, question mark, or exclamation mark.
- Bullet lists:
  - Start with an introductory sentence that ends with a colon.
  - Start each item with a lowercase letter (except proper names).
  - One item, one idea.
  - No need for "dan"/"atau" after each item.
  - No need for semicolons; use a period at the end if the item is a full sentence.
- Numbered steps: use them only for a sequence that must be followed in order. Each step is a full sentence, ending with a period.
- Links: use descriptive link text that explains the link's destination — put the keyword first. Do not write "klik di sini" or "baca selengkapnya". Link text must make sense if read apart from its context.
- Do not use Latin abbreviations: write "misalnya" not "mis." or "e.g.", write "yaitu" or "yakni" not "i.e.", write "dan sebagainya" or "seperti" not "dll." or "etc." — these abbreviations confuse screen readers and some readers.
- Do not use "&" — write "dan" (except in an official brand name).
- Do not use an FAQ. If the content already answers the user's needs, an FAQ is not required.

---

## Common, natural sentence structure in Indonesian

Avoid sentence structures that feel translated directly from English. Use natural sentence patterns:

- Prefer: "Kamu bisa mengubah kata sandi kapan saja."
  Avoid: "Perubahan kata sandi dapat dilakukan kapan saja oleh kamu."

- Prefer: "Isi semua kolom yang wajib diisi."
  Avoid: "Pastikan bahwa semua kolom yang bersifat wajib telah diisi terlebih dahulu."

- Prefer: "Pengiriman gagal, silakan coba lagi."
  Avoid: "Telah terjadi kesalahan sistem yang tidak terduga. Mohon ulangi proses."

- Prefer: "Simpan perubahan?"
  Avoid: "Apakah Anda yakin ingin menyimpan perubahan yang telah dilakukan?"

Use the particles "-lah" and "-kah" sparingly and only when they feel natural. Avoid overuse that makes the text feel formal or stiff.

---

## UI copy and microcopy

For digital interfaces, apply these additional principles:

- CTA/button label: use a clear active verb. "Simpan Dokumen", "Lanjutkan", "Kirim lamaran" — not "OK", "Submit", or "Proses".
- Empty state: explain the condition and offer the next step. "Belum ada data di sini. Mulai dengan menambahkan item pertama kamu."
- Success message: short, warm, and concrete. "Profil kamu sudah diperbarui." — not "Operasi berhasil diselesaikan."
- Error message: explain what happened + what to do. "Email ini belum terdaftar. Coba email lain atau daftar dulu." — not "Error 404: User not found."
- Placeholder: do not use a placeholder as a label. Use a label above the field. A placeholder is only for a format example: "cth. nama@email.com".
- Tooltip and helper text: short, one sentence, answering "kenapa saya perlu mengisi ini?" or "ini isinya apa?".
- Destructive confirmation: name the consequence specifically. "Hapus akun? Data kamu akan hilang dan tidak bisa dikembalikan." — not "Apakah kamu yakin?"
- Onboarding: use inviting language, not commanding language. "Yuk mulai dengan membuat profilmu" is warmer than "Lengkapi profil untuk melanjutkan."

---

## Local and regional-language considerations

- For services that reach a specific region, consider equivalents or notes in the relevant regional language (for example Javanese, Sundanese, Makassar, Malay) — especially for important instructions or emergency messages.
- Avoid assuming an urban or Jakarta-centric context. Do not assume users have fast internet, the latest smartphone, or a bank account.
- Use examples and illustrations that reflect diverse Indonesian contexts — not only big-city contexts.
- For people's names in examples or placeholders: use diverse names that reflect Indonesia's diversity, not only Javanese names or Western names.

---

## Evaluating writing quality: the RASA framework

After the draft is done, use RASA as an evaluation lens. Each dimension has its own path — they do not overlap. Together, these four dimensions cover linguistics, phonetics, semantics, and the 'voice' of the writing.

### R — Ritmis

Is this copy pleasant to read and hear?

Read the text aloud. Notice:

- cadence — is there variation in sentence length, or do all sentences feel the same length and the same weight?
- does this text "breathe" with enough space? Are there natural pauses in the right places?
- are there harsh sound clusters, awkward repetition, or constructions that are hard to say?
- does the text flow, or is there still something that makes it stumble midway?

Rhythm is not only about the aesthetics of visual text. Poorly rhythmic text makes readers reread, and that means the text failed on first read.

### A — Akurat

Is every word on target?

Check:

- word precision — does the word choice truly carry the intended meaning, or only come close?
- denotation versus connotation — does this word carry extra meaning that is not wanted?
- no filler words, no vague qualifiers ("cukup", "beberapa", "berbagai", "mungkin saja")
- grammar and semantic accuracy — not merely grammatical, but correct in meaning
- one precise word is always better than three approximate ones

### S — Sarat makna

Does this copy carry enough weight?

Ask:

- does this one line already carry the whole intent?
- is the CTA (call to action) strong enough? Is there real motivation in it?
- does this microcopy produce trust, or merely fill space?
- the opposite is copy that says a lot but means nothing — long but empty

### A — Alami

Does this sound like a human speaking?

Notice:

- does this sound like something a person would actually say, or like a template that survived three rounds of legal review?
- does the tone of the writing match the context? (warm when that is right, direct when that is needed)
- is the brand voice consistent, but not forced?
- for an Indonesian product: does this sentence feel natural in Indonesian, or like a translation?

Natural text is not always informal. Formal text can still sound like human speech.

---

### How to use RASA in practice

When evaluating or revising text, run the four dimensions in order:

1. Read aloud and catch Ritmis problems before going word by word.
2. Check every word, because that is the Akurat path.
3. Ask: "Apa yang benar-benar ingin disampaikan teks ini?", this is the Sarat Makna path.
4. Read again as an ordinary user, as a judgment of how Alami it is.

If it passes all four, the text is ready.

---

## Before finishing: self-check

### Content and structure
- Is the most important thing already at the start?
- Can someone reading for the first time understand every sentence?
- Are all sentences active, short, and holding only one idea?
- Have all bold/italic emphasis, jargon, and bureaucratic language been removed or adjusted so they are easy to understand?
- Are all headings and links descriptive and in sentence case?
- Is there a word that can be cut without losing meaning? If yes, cut it.

### Inclusivity and safety
- Is this text safe for someone who is emotionally vulnerable?
- Are numbers and steps presented in a way that does not burden a user with dyscalculia?
- Is the language free of stigma, stereotypes, and assumptions about "normal"?

### RASA
- R — Is this text pleasant to read aloud? Are there parts that stumble, feel heavy, or feel monotonous?
- A — Is every word truly precise? Is there a word that only "comes close" to the intended meaning?
- S — Does every line carry enough meaning? Or is something long but empty?
- A — Does this sound like a human speaking, not a template produced only to pass compliance?

---

## Scope note for this skill

The "no bold/italics for emphasis" rule and the format conventions apply to user-facing UI/UX copy that you produce. Code, data tables, and direct quotes keep their own conventions. Markdown headings and lists are allowed because they are structural writing, not emphasis.
