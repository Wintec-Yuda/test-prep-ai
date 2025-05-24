import axios from "axios";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const apiUrl = process.env.NEXT_PUBLIC_GEMINI_API_URL;

export const generate = async (prompt) => {
  const { data } = await axios.post(
    `${apiUrl}?key=${apiKey}`,
    {
      contents: [
        {
          parts: [{ text: prompt }],
        },
      ],
    },
    { headers: { "Content-Type": "application/json" } }
  );

  const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "Tidak ada Hasil.";
  return text.replace(/\n/g, "<br>");
};

export const generatePromptShortConversations = (history) => {
  return `
Anda adalah seorang ahli bahasa Inggris dengan pengalaman mendalam dalam merancang soal TOEFL ITP, khususnya jenis Listening Comprehension - Short Conversations. Buatkan 1 soal TOEFL ITP yang autentik dan sesuai dengan format resmi TOEFL ITP, dengan tema, skenario, dan konteks yang benar-benar berbeda dari contoh sebelumnya. Berikut adalah riwayat soal yang sudah pernah dibuat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  `Man: "${item.dialog[0].text}"\n` +
  `Woman: "${item.dialog[1].text}"\n` +
  `Pertanyaan: "${item.question}"\n` +
  `Opsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\n` +
  `Jawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Buatlah soal baru dengan skenario yang unik dan bervariasi (misalnya, situasi akademik, sosial, kampus, atau profesional yang belum muncul di riwayat) serta jenis pertanyaan yang berbeda (misalnya, memahami maksud, inferensi, detail spesifik, atau tujuan pembicara). Soal ini harus mencakup:
- Dialog singkat antara dua pembicara (Man dan Woman), masing-masing dengan satu kalimat yang alami dan relevan dengan konteks.
- Satu pertanyaan yang menguji pemahaman mendalam dan tidak boleh mengulang pola atau frasa dari riwayat.
- Empat opsi jawaban berlabel A, B, C, D, yang menggunakan bahasa Inggris sederhana, logis, dan sesuai konteks, dengan satu jawaban benar yang jelas berdasarkan dialog.

Pastikan soal ini:
- Tidak meniru tema, kata kunci, atau struktur pertanyaan dari riwayat.
- Menggunakan bahasa sehari-hari yang sesuai dengan lingkungan akademik atau sosial.
- Menghindari jawaban yang terlalu sugestif atau pola berulang.

Output JSON:
{
  "dialog": [
    { "speaker": "Man", "text": "string" },
    { "speaker": "Woman", "text": "string" }
  ],
  "question": "string",
  "options": [
    { "label": "A", "text": "string" },
    { "label": "B", "text": "string" },
    { "label": "C", "text": "string" },
    { "label": "D", "text": "string" }
  ],
  "correctAnswer": "string" // Harus salah satu dari label: "A", "B", "C", atau "D"
}
`;
};

export const generatePromptCorrectShortConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami. Soal ini adalah jenis Listening Comprehension - Short Conversations dari TOEFL ITP.

### Detail Soal:
- Dialog:
  - Man: "${dialog[0].text}"
  - Woman: "${dialog[1].text}"
- Pertanyaan: "${questionText}"
- Opsi Jawaban:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

### Tugas Anda:
Analisis apakah jawaban pengguna benar atau salah berdasarkan jawaban yang benar. Kemudian, buat penjelasan dalam format JSON yang mencakup:
- "general": Penjelasan umum tentang soal atau konteks (1-2 kalimat).
- "howToSolve": Array berisi langkah praktis untuk mengerjakan soal serupa (setiap langkah 1 kalimat).
- "reason": Objek yang berisi:
  - "correct": Alasan mengapa jawaban benar dipilih (1-2 kalimat, terlepas apakah pengguna memilih benar atau salah).
  - "wrongA": Alasan mengapa opsi A salah (1 kalimat, kosongkan jika A benar atau jika pengguna memilih A dengan benar).
  - "wrongB": Alasan mengapa opsi B salah (1 kalimat, kosongkan jika B benar atau jika pengguna memilih B dengan benar).
  - "wrongC": Alasan mengapa opsi C salah (1 kalimat, kosongkan jika C benar atau jika pengguna memilih C dengan benar).
  - "wrongD": Alasan mengapa opsi D salah (1 kalimat, kosongkan jika D benar atau jika pengguna memilih D dengan benar).

Pastikan penjelasan menggunakan bahasa Indonesia dan Inggris yang sederhana dan sesuai untuk pelajar TOEFL.

### Output JSON:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptLongConversations = (history) => {
  return `
Anda adalah seorang ahli bahasa Inggris dengan pengalaman mendalam dalam merancang soal TOEFL ITP, khususnya jenis Listening Comprehension - Long Conversations. Buatkan 1 soal TOEFL ITP yang autentik dan sesuai dengan format resmi TOEFL ITP, dengan tema, skenario, dan konteks yang benar-benar berbeda dari contoh sebelumnya. Berikut adalah riwayat soal yang sudah pernah dibuat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  item.dialog.map((line, i) => `${line.speaker}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, i) => 
    `Pertanyaan ${i + 1}: "${q.question}"\n` +
    `Opsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\n` +
    `Jawaban Benar: ${q.correctAnswer}`
  ).join('\n') + '\n'
).join('\n')}

Buatlah soal baru dengan skenario yang unik dan bervariasi (misalnya, situasi akademik, sosial, kampus, atau profesional yang belum muncul di riwayat) serta jenis pertanyaan yang berbeda (misalnya, memahami maksud, inferensi, detail spesifik, atau tujuan pembicara). Soal ini harus mencakup:
- Dialog panjang antara dua pembicara (Man dan Woman), terdiri dari 4-6 kalimat yang alami dan relevan dengan konteks.
- 2-4 pertanyaan yang menguji pemahaman mendalam, masing-masing dengan 4 opsi jawaban berlabel A, B, C, D, menggunakan bahasa Inggris sederhana, logis, dan sesuai konteks, dengan satu jawaban benar yang jelas berdasarkan dialog.
- Jenis pertanyaan harus bervariasi (misalnya, main idea, detail, inference, purpose).

Pastikan soal ini:
- Tidak meniru tema, kata kunci, atau struktur pertanyaan dari riwayat.
- Menggunakan bahasa sehari-hari yang sesuai dengan lingkungan akademik atau sosial.
- Menghindari jawaban yang terlalu sugestif atau pola berulang.

Output JSON:
{
  "dialog": [
    { "speaker": "Man", "text": "string" },
    { "speaker": "Woman", "text": "string" },
    ...
  ],
  "questions": [
    {
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // Harus salah satu dari label: "A", "B", "C", atau "D"
    },
    ...
  ]
}
`;
};

export const generatePromptCorrectLongConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami. Soal ini adalah jenis Listening Comprehension - Long Conversations dari TOEFL ITP.

### Detail Soal:
- Dialog:
${dialog.map(line => `  - ${line.speaker}: "${line.text}"`).join('\n')}
- Pertanyaan: "${questionText}"
- Opsi Jawaban:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

### Tugas Anda:
Analisis apakah jawaban pengguna benar atau salah berdasarkan jawaban yang benar. Kemudian, buat penjelasan dalam format JSON yang mencakup:
- "general": Penjelasan umum tentang soal atau konteks (1-2 kalimat).
- "howToSolve": Array berisi langkah praktis untuk mengerjakan soal serupa (setiap langkah 1 kalimat).
- "reason": Objek yang berisi:
  - "correct": Alasan mengapa jawaban benar dipilih (1-2 kalimat, terlepas apakah pengguna memilih benar atau salah).
  - "wrongA": Alasan mengapa opsi A salah (1 kalimat, kosongkan jika A benar atau jika pengguna memilih A dengan benar).
  - "wrongB": Alasan mengapa opsi B salah (1 kalimat, kosongkan jika B benar atau jika pengguna memilih B dengan benar).
  - "wrongC": Alasan mengapa opsi C salah (1 kalimat, kosongkan jika C benar atau jika pengguna memilih C dengan benar).
  - "wrongD": Alasan mengapa opsi D salah (1 kalimat, kosongkan jika D benar atau jika pengguna memilih D dengan benar).

Pastikan penjelasan menggunakan bahasa Indonesia dan Inggris yang sederhana dan sesuai untuk pelajar TOEFL.

### Output JSON:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptTalks = (history) => {
  return `
Anda adalah seorang ahli bahasa Inggris dengan pengalaman mendalam dalam merancang soal TOEFL ITP, khususnya jenis Listening Comprehension - Talks. Buatkan 1 soal TOEFL ITP yang autentik dan sesuai dengan format resmi TOEFL ITP, dengan tema, skenario, dan konteks yang benar-benar berbeda dari contoh sebelumnya. Berikut adalah riwayat soal yang sudah pernah dibuat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  item.monologue.map((line, i) => `Kalimat ${i + 1}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, i) => 
    `Pertanyaan ${i + 1}: "${q.question}"\n` +
    `Opsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\n` +
    `Jawaban Benar: ${q.correctAnswer}`
  ).join('\n') + '\n'
).join('\n')}

Buatlah soal baru dengan skenario yang unik dan bervariasi (misalnya, kuliah singkat tentang topik akademik seperti sains, sejarah, atau seni, atau pengumuman kampus seperti perubahan jadwal atau acara universitas) serta jenis pertanyaan yang berbeda (misalnya, main idea, detail, inference, atau purpose). Soal ini harus mencakup:
- Monolog oleh satu pembicara, terdiri dari 4-8 kalimat yang alami dan relevan dengan konteks akademik atau formal.
- 2-4 pertanyaan yang menguji pemahaman mendalam, masing-masing dengan 4 opsi jawaban berlabel A, B, C, D, menggunakan bahasa Inggris sederhana, logis, dan sesuai konteks, dengan satu jawaban benar yang jelas berdasarkan monolog.
- Jenis pertanyaan harus bervariasi (misalnya, main idea, detail, inference, purpose).

Pastikan soal ini:
- Tidak meniru tema, kata kunci, atau struktur pertanyaan dari riwayat.
- Menggunakan bahasa formal namun jelas, sesuai dengan lingkungan akademik atau pengumuman resmi.
- Menghindari jawaban yang terlalu sugestif atau pola berulang.

Output JSON:
{
  "monologue": [
    { "text": "string" },
    { "text": "string" },
    ...
  ],
  "questions": [
    {
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // Harus salah satu dari label: "A", "B", "C", atau "D"
    },
    ...
  ]
}
`;
};

export const generatePromptSentenceCompletion = (history) => {
  return `
Anda adalah seorang ahli bahasa Inggris dengan pengalaman mendalam dalam merancang soal TOEFL ITP, khususnya jenis Structure and Written Expression - Sentence Completion. Buatkan 1 soal TOEFL ITP yang autentik dan sesuai dengan format resmi TOEFL ITP, dengan tema, konteks, dan fokus tata bahasa yang berbeda dari contoh sebelumnya. Berikut adalah riwayat soal yang sudah pernah dibuat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  `Kalimat: "${item.sentence}"\n` +
  `Opsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\n` +
  `Jawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Buatlah soal baru dengan kalimat yang unik dan bervariasi (misalnya, tema akademik seperti sains, sejarah, atau situasi sehari-hari seperti perjalanan, teknologi) serta fokus tata bahasa yang acak (misalnya, verb forms, pronouns, prepositions, conjunctions, articles, word order, dll.). Soal ini harus mencakup:
- Kalimat dengan satu bagian kosong (ditandai dengan "______") yang membutuhkan jawaban untuk melengkapi secara tata bahasa dan makna yang benar.
- 4 opsi jawaban berlabel A, B, C, D, menggunakan bahasa Inggris sederhana, logis, dan sesuai konteks, dengan satu jawaban benar yang jelas berdasarkan kalimat.
- Kalimat dan opsi harus relevan dengan konteks TOEFL (formal atau semi-formal, sering akademik).

Pastikan soal ini:
- Tidak meniru tema, kata kunci, atau struktur kalimat dari riwayat.
- Menggunakan bahasa yang jelas dan sesuai untuk pelajar TOEFL.
- Menghindari jawaban yang terlalu sugestif atau pola berulang.
- Fokus tata bahasa bervariasi secara acak untuk setiap soal.

Output JSON:
{
  "sentence": "string", // Kalimat dengan "______" sebagai placeholder
  "options": [
    { "label": "A", "text": "string" },
    { "label": "B", "text": "string" },
    { "label": "C", "text": "string" },
    { "label": "D", "text": "string" }
  ],
  "correctAnswer": "string" // Harus salah satu dari label: "A", "B", "C", atau "D"
}
`;
};

export const generatePromptCorrectSentenceCompletion = (input) => {
  const { question, userAnswer } = input;
  const { sentence, options, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami. Soal ini adalah jenis Structure and Written Expression - Sentence Completion dari TOEFL ITP.

### Detail Soal:
- Kalimat: "${sentence}"
- Opsi Jawaban:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

### Tugas Anda:
Analisis apakah jawaban pengguna benar atau salah berdasarkan jawaban yang benar. Kemudian, buat penjelasan dalam format JSON yang mencakup:
- "general": Penjelasan umum tentang soal atau fokus tata bahasa yang diuji (1-2 kalimat).
- "howToSolve": Array berisi langkah praktis untuk mengerjakan soal serupa (3 langkah, masing-masing 1 kalimat).
- "reason": Objek yang berisi:
  - "correct": Alasan mengapa jawaban benar dipilih, termasuk contoh serupa untuk memperjelas aturan tata bahasa (1-2 kalimat + 1 kalimat contoh).
  - "wrongA": Alasan mengapa opsi A salah (1 kalimat, kosongkan jika A benar).
  - "wrongB": Alasan mengapa opsi B salah (1 kalimat, kosongkan jika B benar).
  - "wrongC": Alasan mengapa opsi C salah (1 kalimat, kosongkan jika C benar).
  - "wrongD": Alasan mengapa opsi D salah (1 kalimat, kosongkan jika D benar).

Pastikan penjelasan menggunakan bahasa Indonesia dan Inggris yang sederhana dan sesuai untuk pelajar TOEFL.

### Output JSON:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptCorrectTalks = (input) => {
  const { question, userAnswer } = input;
  const { monologue, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami. Soal ini adalah jenis Listening Comprehension - Talks dari TOEFL ITP.

### Detail Soal:
- Monolog:
${monologue.map((line, i) => `  - Kalimat ${i + 1}: "${line.text}"`).join('\n')}
- Pertanyaan: "${questionText}"
- Opsi Jawaban:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

### Tugas Anda:
Analisis apakah jawaban pengguna benar atau salah berdasarkan jawaban yang benar. Kemudian, buat penjelasan dalam format JSON yang mencakup:
- "general": Penjelasan umum tentang soal atau konteks (1-2 kalimat).
- "howToSolve": Array berisi langkah praktis untuk mengerjakan soal serupa (setiap langkah 1 kalimat).
- "reason": Objek yang berisi:
  - "correct": Alasan mengapa jawaban benar dipilih (1-2 kalimat, terlepas apakah pengguna memilih benar atau salah).
  - "wrongA": Alasan mengapa opsi A salah (1 kalimat, kosongkan jika A benar atau jika pengguna memilih A dengan benar).
  - "wrongB": Alasan mengapa opsi B salah (1 kalimat, kosongkan jika B benar atau jika pengguna memilih B dengan benar).
  - "wrongC": Alasan mengapa opsi C salah (1 kalimat, kosongkan jika C benar atau jika pengguna memilih C dengan benar).
  - "wrongD": Alasan mengapa opsi D salah (1 kalimat, kosongkan jika D benar atau jika pengguna memilih D dengan benar).

Pastikan penjelasan menggunakan bahasa Indonesia dan Inggris yang sederhana dan sesuai untuk pelajar TOEFL.

### Output JSON:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptErrorIdentification = (history) => {
  return `
Anda adalah seorang ahli bahasa Inggris dengan pengalaman mendalam dalam merancang soal TOEFL ITP, khususnya jenis Structure and Written Expression - Error Identification. Buatkan 1 soal TOEFL ITP yang autentik dan sesuai dengan format resmi TOEFL ITP, dengan tema, konteks, dan fokus tata bahasa yang berbeda dari contoh sebelumnya. Berikut adalah riwayat soal yang sudah pernah dibuat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  `Kalimat: "${item.sentence}"\n` +
  `Bagian yang Digarisbawahi: A) ${item.underlinedParts[0].text} (posisi ${item.underlinedParts[0].position}), B) ${item.underlinedParts[1].text} (posisi ${item.underlinedParts[1].position}), C) ${item.underlinedParts[2].text} (posisi ${item.underlinedParts[2].position}), D) ${item.underlinedParts[3].text} (posisi ${item.underlinedParts[3].position})\n` +
  `Jawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Buatlah soal baru dengan kalimat yang unik dan bervariasi (misalnya, tema akademik seperti sains, sejarah, atau situasi sehari-hari seperti perjalanan, teknologi) serta fokus tata bahasa yang acak (misalnya, verb forms, pronouns, prepositions, conjunctions, articles, word order, dll.). Soal ini harus mencakup:
- Kalimat tanpa penanda (misalnya, tanpa {A}, {B}, {C}, {D}), dengan empat bagian yang digarisbawahi, masing-masing diberi label A, B, C, D, di mana hanya satu bagian mengandung kesalahan tata bahasa.
- Bagian yang digarisbawahi adalah frasa lengkap seperti yang ditampilkan dalam soal TOEFL ITP (misalnya, kata kerja dengan adverb, frasa preposisi, subjek dengan kata kerja, atau frasa lainnya), didefinisikan dalam array underlinedParts.
- Array underlinedParts berisi label (A, B, C, D), teks (frasa lengkap dari bagian yang digarisbawahi dalam kalimat), dan posisi (indeks kata pertama dalam frasa, berbasis 1, di mana kata pertama dalam kalimat adalah 1).
- Teks dalam underlinedParts.text harus sesuai persis dengan frasa lengkap dalam kalimat, termasuk kapitalisasi, spasi, tanda baca, dan semua kata yang digarisbawahi dalam soal.
- Opsi jawaban adalah A, B, C, D, sesuai dengan bagian yang digarisbawahi, dengan satu opsi sebagai jawaban benar (bagian yang mengandung kesalahan tata bahasa).
- Kalimat dan bagian yang digarisbawahi harus relevan dengan konteks TOEFL (formal atau semi-formal, sering akademik).
- Urutan bagian tetap A, B, C, D sesuai posisi di kalimat, tanpa pengacakan.
- Pastikan hanya satu bagian yang mengandung kesalahan tata bahasa, dan kesalahan tersebut jelas serta sesuai dengan tingkat kesulitan TOEFL ITP.

Pastikan soal ini:
- Tidak meniru tema, kata kunci, atau struktur kalimat dari riwayat.
- Menggunakan bahasa yang jelas dan sesuai untuk pelajar TOEFL.
- Menghindari kesalahan yang terlalu rumit atau ambigu.
- Fokus tata bahasa bervariasi secara acak untuk setiap soal.

Contoh output JSON berdasarkan soal TOEFL:
{
  "sentence": "Recent advancements in artificial intelligence has significantly improved the efficiency of data analysis, enabling researchers to process large datasets with unprecedented speed.",
  "underlinedParts": [
    { "label": "A", "text": "in artificial intelligence", "position": 2 },
    { "label": "B", "text": "has significantly improved", "position": 5 },
    { "label": "C", "text": "to process large datasets", "position": 14 },
    { "label": "D", "text": "with unprecedented speed", "position": 17 }
  ],
  "correctAnswer": "B" // Karena 'has significantly improved' salah; 'has' harusnya 'have' untuk subjek jamak 'advancements'
}

Output JSON:
{
  "sentence": "string", // Kalimat tanpa penanda
  "underlinedParts": [
    { "label": "A", "text": "string", "position": number },
    { "label": "B", "text": "string", "position": number },
    { "label": "C", "text": "string", "position": number },
    { "label": "D", "text": "string", "position": number }
  ],
  "correctAnswer": "string" // Label dari bagian yang mengandung kesalahan: "A", "B", "C", atau "D"
}
`;
};

export const generatePromptCorrectErrorIdentification = (input) => {
  const { question, userAnswer } = input;
  const { sentence, underlinedParts, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami. Soal ini adalah jenis Structure and Written Expression - Error Identification dari TOEFL ITP.

### Detail Soal:
- Kalimat: "${sentence}"
- Bagian yang Digarisbawahi:
  - A: "${underlinedParts[0].text}" (posisi ${underlinedParts[0].position})
  - B: "${underlinedParts[1].text}" (posisi ${underlinedParts[1].position})
  - C: "${underlinedParts[2].text}" (posisi ${underlinedParts[2].position})
  - D: "${underlinedParts[3].text}" (posisi ${underlinedParts[3].position})
- Jawaban Benar: "${correctAnswer}" (bagian yang mengandung kesalahan)
- Jawaban Pengguna: "${userAnswer}"

### Tugas Anda:
Analisis apakah jawaban pengguna benar atau salah berdasarkan jawaban yang benar. Kemudian, buat penjelasan dalam format JSON yang mencakup:
- "general": Penjelasan umum tentang soal atau fokus tata bahasa yang diuji (1-2 kalimat).
- "howToSolve": Array berisi langkah praktis untuk mengerjakan soal serupa (3 langkah, masing-masing 1 kalimat).
- "reason": Objek yang berisi:
  - "correct": Alasan mengapa opsi yang dipilih sebagai jawaban benar mengandung kesalahan, termasuk contoh kalimat benar untuk memperjelas (1-2 kalimat + 1 kalimat contoh).
  - "wrongA": Alasan mengapa opsi A benar/tidak mengandung kesalahan (1 kalimat, kosongkan jika A adalah jawaban benar).
  - "wrongB": Alasan mengapa opsi B benar/tidak mengandung kesalahan (1 kalimat, kosongkan jika B adalah jawaban benar).
  - "wrongC": Alasan mengapa opsi C benar/tidak mengandung kesalahan (1 kalimat, kosongkan jika C adalah jawaban benar).
  - "wrongD": Alasan mengapa opsi D benar/tidak mengandung kesalahan (1 kalimat, kosongkan jika D adalah jawaban benar).

Pastikan penjelasan menggunakan bahasa Indonesia dan Inggris yang sederhana dan sesuai untuk pelajar TOEFL.

### Output JSON:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};


export const generatePromptMainIdea = (history) => {
  return `
Anda adalah ahli bahasa Inggris dan pembuat soal TOEFL ITP untuk Reading Comprehension, dengan fokus pada pengujian pemahaman ide utama atau tujuan teks. Buat 1 soal autentik sesuai format TOEFL ITP dengan teks pendek (100-200 kata) bertema akademik atau semi-formal (misalnya sains, sejarah, teknologi, budaya, lingkungan, atau pendidikan). Pastikan teks unik dan tidak mirip dengan riwayat berikut:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nPertanyaan: "${item.question}"\nOpsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nJawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

**Persyaratan Soal**:
- Teks memiliki ide utama atau tujuan yang jelas, ditulis dalam bahasa formal/semi-formal sesuai level TOEFL ITP.
- Pertanyaan berfokus pada pemahaman ide utama, tujuan, atau fokus utama teks, dengan formulasi yang bervariasi, seperti:
  - "What is the main idea of the passage?"
  - "What is the passage primarily about?"
  - "What does the passage mainly discuss?"
  - "The primary purpose of the passage is to..."
  - "The passage is primarily concerned with..."
  - "What is the primary focus of the passage?"
  - Atau variasi lain yang relevan dengan pengujian ide utama/tujuan teks.
- Pilih salah satu formulasi secara acak untuk variasi, tetapi pastikan pertanyaan tetap menguji pemahaman inti teks.
- Sertakan 4 opsi jawaban (A, B, C, D):
  - 1 opsi benar yang secara tepat merangkum ide utama atau tujuan teks.
  - 3 opsi salah yang relevan dengan teks tetapi tidak tepat (misalnya terlalu spesifik, fokus pada detail sekunder, atau salah konteks).
- Hindari duplikasi tema, pola berulang, atau jawaban yang terlalu sugestif.
- Gunakan bahasa yang jelas, sesuai untuk pelajar TOEFL, dan relevan dengan konteks akademik/semi-formal.

**Output JSON**:
{
  "text": "string", // Teks pendek 100-200 kata
  "question": "string", // Pertanyaan yang berfokus pada ide utama/tujuan teks
  "options": [
    { "label": "A", "text": "string" },
    { "label": "B", "text": "string" },
    { "label": "C", "text": "string" },
    { "label": "D", "text": "string" }
  ],
  "correctAnswer": "string" // "A", "B", "C", atau "D"
}
`;
};

export const generatePromptCorrectMainIdea = (input) => {
  const { question, userAnswer } = input;
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Reading Comprehension berikut, analisis jawaban pengguna dan berikan penjelasan koreksi yang jelas.

**Detail Soal**:
- Teks: "${text}"
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

**Tugas**:
Berikan analisis dalam format JSON:
- "general": Penjelasan singkat tentang pentingnya mengidentifikasi ide utama atau tujuan teks (1-2 kalimat).
- "howToSolve": 3 langkah praktis untuk menemukan ide utama atau tujuan teks (masing-masing 1 kalimat).
- "reason":
  - "correct": Alasan mengapa jawaban benar tepat, dengan referensi teks (1-2 kalimat + 1 contoh).
  - "wrongA/B/C/D": Alasan mengapa setiap opsi salah (1 kalimat per opsi, kosongkan jika opsi benar).

Gunakan bahasa sederhana dalam bahasa Indonesia dan Inggris sesuai level TOEFL.

**Output JSON**:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptReadingComprehensionDetail = (history) => {
  return `
Anda adalah ahli bahasa Inggris dan pembuat soal TOEFL ITP untuk Reading Comprehension, dengan fokus pada pengujian detail spesifik dalam teks. Buat 1 set soal autentik sesuai format TOEFL ITP, terdiri dari teks pendek (100-200 kata) bertema akademik atau semi-formal (misalnya sains, sejarah, teknologi, budaya, lingkungan, atau pendidikan) dan 2-5 soal yang masing-masing menguji informasi spesifik (fakta, angka, nama, peristiwa). Pastikan teks dan soal unik, tidak mirip dengan riwayat berikut:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

**Persyaratan**:
- **Teks**: Memiliki detail spesifik yang jelas (misalnya tanggal, nama, angka, peristiwa), ditulis dalam bahasa formal/semi-formal sesuai level TOEFL ITP.
- **Soal (2-5)**: Setiap soal berfokus pada detail eksplisit dalam teks, dengan formulasi seperti:
  - "According to the passage, what...?"
  - "The passage states that..."
  - "Which of the following is mentioned in the passage?"
  - "What does the passage say about...?"
- Pilih formulasi secara acak untuk variasi, tetapi pastikan soal menguji fakta langsung.
- **Opsi**: 4 opsi jawaban (A, B, C, D) per soal:
  - 1 opsi benar yang sesuai dengan detail di teks.
  - 3 opsi salah yang relevan tetapi tidak akurat (misalnya salah fakta, tidak disebutkan, atau di luar konteks).
- Hindari duplikasi tema, pola berulang, atau jawaban yang terlalu sugestif.
- Gunakan bahasa yang jelas, sesuai untuk pelajar TOEFL.

**Output JSON**:
{
  "questions": [
    {
      "text": "string", // Teks yang sama untuk semua soal
      "question": "string", // Pertanyaan spesifik
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // "A", "B", "C", atau "D"
    },
    // 1-4 soal lainnya dengan struktur serupa
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionDetail = (input) => {
  const { question, userAnswer } = input;
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Reading Comprehension - Detail berikut, analisis jawaban pengguna dan berikan penjelasan koreksi yang jelas.

**Detail Soal**:
- Teks: "${text}"
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

**Tugas**:
Berikan analisis dalam format JSON:
- "general": Penjelasan singkat tentang pentingnya menemukan detail spesifik dalam teks (1-2 kalimat).
- "howToSolve": 3 langkah praktis untuk menemukan detail spesifik (masing-masing 1 kalimat).
- "reason":
  - "correct": Alasan mengapa jawaban benar tepat, dengan kutipan atau referensi teks (1-2 kalimat + 1 contoh/kutipan).
  - "wrongA/B/C/D": Alasan mengapa setiap opsi salah (1 kalimat per opsi, kosongkan jika opsi benar).

Gunakan bahasa sederhana dalam bahasa Indonesia dan Inggris sesuai level TOEFL.

**Output JSON**:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptReadingComprehensionVocabulary = (history) => {
  return `
Anda adalah ahli bahasa Inggris dan pembuat soal TOEFL ITP untuk Reading Comprehension, dengan fokus pada pengujian Vocabulary in Context. Buat 1 set soal autentik sesuai format TOEFL ITP, terdiri dari teks pendek (100-200 kata) bertema akademik atau semi-formal (misalnya sains, sejarah, teknologi, budaya, lingkungan, atau pendidikan) dan 2-5 soal yang masing-masing menguji arti kata atau frasa berdasarkan konteks dalam teks. Pastikan teks dan soal unik, tidak mirip dengan riwayat berikut:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

**Persyaratan**:
- **Teks**: Memiliki 2-5 kata/frasa yang cocok untuk pengujian Vocabulary in Context (kata dengan makna bergantung konteks, misalnya memiliki multiple meanings), ditulis dalam bahasa formal/semi-formal sesuai level TOEFL ITP.
- **Soal (2-5)**: Setiap soal berfokus pada arti kata/frasa spesifik dalam teks, dengan formulasi seperti:
  - "The word 'X' in the passage is closest in meaning to..."
  - "In the passage, the word 'X' refers to..."
  - "What does the word 'X' mean in the context of the passage?"
- Pilih formulasi secara acak untuk variasi, tetapi pastikan soal menguji makna berdasarkan konteks.
- **Opsi**: 4 opsi jawaban (A, B, C, D) per soal:
  - 1 opsi benar yang sesuai dengan makna kata/frasa dalam konteks teks.
  - 3 opsi salah yang relevan (misalnya makna lain dari kata, sinonim umum, atau tidak sesuai konteks).
- Hindari duplikasi tema, pola berulang, atau jawaban yang terlalu sugestif.
- Gunakan bahasa yang jelas, sesuai untuk pelajar TOEFL.

**Output JSON**:
{
  "questions": [
    {
      "text": "string", // Teks yang sama untuk semua soal
      "question": "string", // Pertanyaan tentang makna kata
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // "A", "B", "C", atau "D"
    },
    // 1-4 soal lainnya dengan struktur serupa
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionVocabulary = (input) => {
  const { question, userAnswer } = input;
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Reading Comprehension - Vocabulary in Context berikut, analisis jawaban pengguna dan berikan penjelasan koreksi yang jelas.

**Detail Soal**:
- Teks: "${text}"
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

**Tugas**:
Berikan analisis dalam format JSON:
- "general": Penjelasan singkat tentang pentingnya memahami arti kata berdasarkan konteks dalam teks (1-2 kalimat).
- "howToSolve": 3 langkah praktis untuk menentukan arti kata dalam konteks (masing-masing 1 kalimat).
- "reason":
  - "correct": Alasan mengapa jawaban benar tepat, dengan referensi konteks teks (1-2 kalimat + 1 contoh/kutipan).
  - "wrongA/B/C/D": Alasan mengapa setiap opsi salah (1 kalimat per opsi, kosongkan jika opsi benar).

Gunakan bahasa sederhana dalam bahasa Indonesia dan Inggris sesuai level TOEFL.

**Output JSON**:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptReadingComprehensionInference = (history) => {
  return `
Anda adalah ahli bahasa Inggris dan pembuat soal TOEFL ITP untuk Reading Comprehension, dengan fokus pada pengujian Inference (kesimpulan berdasarkan informasi tersirat). Buat 1 set soal autentik sesuai format TOEFL ITP, terdiri dari teks pendek (100-200 kata) bertema akademik atau semi-formal (misalnya sains, sejarah, teknologi, budaya, lingkungan, atau pendidikan) dan 1-2 soal yang masing-masing menguji kesimpulan logis berdasarkan informasi tersirat. Pastikan teks dan soal unik, tidak mirip dengan riwayat berikut:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

**Persyaratan**:
- **Teks**: Mengandung informasi yang memungkinkan kesimpulan logis (tidak disebutkan secara eksplisit), ditulis dalam bahasa formal/semi-formal sesuai level TOEFL ITP.
- **Soal (1-2)**: Setiap soal berfokus pada kesimpulan tersirat, dengan formulasi seperti:
  - "It can be inferred from the passage that..."
  - "The passage implies that..."
  - "What does the passage suggest about...?"
  - "Which of the following can be concluded from the passage?"
- Pilih formulasi secara acak untuk variasi, tetapi pastikan soal menguji kemampuan analisis berdasarkan petunjuk dalam teks.
- **Opsi**: 4 opsi jawaban (A, B, C, D) per soal:
  - 1 opsi benar yang merupakan kesimpulan logis berdasarkan teks.
  - 3 opsi salah yang relevan tetapi tidak tepat (misalnya terlalu jauh, kontradiktif, atau berdasarkan informasi eksplisit).
- Hindari duplikasi tema, pola berulang, atau jawaban yang terlalu sugestif.
- Gunakan bahasa yang jelas, sesuai untuk pelajar TOEFL.

**Output JSON**:
{
  "questions": [
    {
      "text": "string", // Teks yang sama untuk semua soal
      "question": "string", // Pertanyaan tentang kesimpulan
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // "A", "B", "C", atau "D"
    },
    // 0-1 soal lainnya dengan struktur serupa
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionInference = (input) => {
  const { question, userAnswer } = input;
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Reading Comprehension - Inference berikut, analisis jawaban pengguna dan berikan penjelasan koreksi yang jelas.

**Detail Soal**:
- Teks: "${text}"
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

**Tugas**:
Berikan analisis dalam format JSON:
- "general": Penjelasan singkat tentang pentingnya membuat kesimpulan berdasarkan informasi tersirat (1-2 kalimat).
- "howToSolve": 3 langkah praktis untuk menarik kesimpulan dari teks (masing-masing 1 kalimat).
- "reason":
  - "correct": Alasan mengapa jawaban benar tepat, dengan referensi petunjuk dalam teks (1-2 kalimat + 1 contoh/kutipan).
  - "wrongA/B/C/D": Alasan mengapa setiap opsi salah (1 kalimat per opsi, kosongkan jika opsi benar).

Gunakan bahasa sederhana dalam bahasa Indonesia dan Inggris sesuai level TOEFL.

**Output JSON**:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

export const generatePromptReadingComprehensionReference = (history) => {
  return `
Anda adalah ahli bahasa Inggris dan pembuat soal TOEFL ITP untuk Reading Comprehension, dengan fokus pada pengujian Reference (identifikasi referen kata ganti atau frasa dalam teks). Buat 1 set soal autentik sesuai format TOEFL ITP, terdiri dari teks pendek (100-200 kata) bertema akademik atau semi-formal (misalnya sains, sejarah, teknologi, budaya, lingkungan, atau pendidikan) dan 1-2 soal yang masing-masing menguji referen kata ganti (misalnya "it," "they," "this") atau frasa tertentu. Pastikan teks dan soal unik, tidak mirip dengan riwayat berikut:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

**Persyaratan**:
- **Teks**: Mengandung 1-2 kata ganti atau frasa yang jelas merujuk ke noun sebelumnya, ditulis dalam bahasa formal/semi-formal sesuai level TOEFL ITP.
- **Soal (1-2)**: Setiap soal berfokus pada identifikasi referen, dengan formulasi seperti:
  - "The word 'X' in the passage refers to..."
  - "In the passage, the pronoun 'Y' refers to..."
  - "What does the word 'Z' in the passage refer to?"
- Pilih formulasi secara acak untuk variasi, tetapi pastikan soal menguji hubungan antar kalimat berdasarkan konteks.
- **Opsi**: 4 opsi jawaban (A, B, C, D) per soal:
  - 1 opsi benar yang sesuai dengan referen dalam konteks.
  - 3 opsi salah yang relevan tetapi tidak tepat (misalnya noun lain dalam teks atau di luar konteks).
- Hindari duplikasi tema, pola berulang, atau jawaban yang terlalu sugestif.
- Gunakan bahasa yang jelas, sesuai untuk pelajar TOEFL.

**Output JSON**:
{
  "questions": [
    {
      "text": "string", // Teks yang sama untuk semua soal
      "question": "string", // Pertanyaan tentang referen
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // "A", "B", "C", atau "D"
    },
    // 0-1 soal lainnya dengan struktur serupa
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionReference = (input) => {
  const { question, userAnswer } = input;
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Reading Comprehension - Reference berikut, analisis jawaban pengguna dan berikan penjelasan koreksi yang jelas.

**Detail Soal**:
- Teks: "${text}"
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban Benar: "${correctAnswer}"
- Jawaban Pengguna: "${userAnswer}"

**Tugas**:
Berikan analisis dalam format JSON:
- "general": Penjelasan singkat tentang pentingnya mengidentifikasi referen kata ganti dalam teks (1-2 kalimat).
- "howToSolve": 3 langkah praktis untuk menentukan referen kata ganti (masing-masing 1 kalimat).
- "reason":
  - "correct": Alasan mengapa jawaban benar tepat, dengan referensi konteks teks (1-2 kalimat + 1 contoh/kutipan).
  - "wrongA/B/C/D": Alasan mengapa setiap opsi salah (1 kalimat per opsi, kosongkan jika opsi benar).

Gunakan bahasa sederhana dalam bahasa Indonesia dan Inggris sesuai level TOEFL.

**Output JSON**:
{
  "general": "string",
  "howToSolve": ["string", "string", "string"],
  "reason": {
    "correct": "string",
    "wrongA": "string",
    "wrongB": "string",
    "wrongC": "string",
    "wrongD": "string"
  }
}
`;
};

// --- Simulation-Specific Prompts ---

export const generatePromptSimShortConversations = (history, count = 5) => {
return `
Anda adalah ahli TOEFL ITP untuk Listening Comprehension - Short Conversations. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan konteks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  `Man: "${item.dialog[0].text}"\n` +
  `Woman: "${item.dialog[1].text}"\n` +
  `Pertanyaan: "${item.question}"\n` +
  `Opsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\n` +
  `Jawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

**Instruksi Penting**:
- Hanya kembalikan JSON murni, tanpa teks tambahan, penjelasan, atau tanda json.
- Pastikan JSON valid, tanpa koma trailing atau karakter non-JSON.
- Setiap soal mencakup:
  - Dialog singkat (2 kalimat, Man dan Woman).
  - 1 pertanyaan yang menguji pemahaman (maksud, inferensi, detail).
  - 4 opsi (A, B, C, D) dengan 1 jawaban benar.
- ${count} soal harus bervariasi (akademik, sosial, profesional).
- Tidak meniru riwayat atau antar-soal dalam batch.
- Gunakan bahasa sehari-hari akademik, level TOEFL ITP.

**Output JSON**:
[
  {
    "type": "shortConversations",
    "dialog": [
      { "speaker": "Man", "text": "string" },
      { "speaker": "Woman", "text": "string" }
    ],
    "question": "string",
    "options": [
      { "label": "A", "text": "string" },
      { "label": "B", "text": "string" },
      { "label": "C", "text": "string" },
      { "label": "D", "text": "string" }
    ],
    "correctAnswer": "string"
  },
  ...
]`;
};

export const generatePromptSimLongConversations = (history, count = 2) => {
  return `
Anda adalah ahli TOEFL ITP untuk Listening Comprehension - Long Conversations. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan konteks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  item.dialog.map((line) => `${line.speaker}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, i) => 
    `Pertanyaan ${i + 1}: "${q.question}"\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`
  ).join('\n') + '\n'
).join('\n')}

Setiap soal mencakup:
- Dialog (4-6 kalimat, Man dan Woman).
- 2-4 pertanyaan bervariasi (main idea, detail, inference).
- 4 opsi per pertanyaan dengan 1 jawaban benar.

Pastikan:
- ${count} soal memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array soal.

Output JSON:
[
  {
    "type": "longConversations",
    "dialog": [
      { "speaker": "Man", "text": "string" },
      { "speaker": "Woman", "text": "string" },
      ...
    ],
    "questions": [
      {
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSimTalks = (history, count = 3) => {
  return `
Anda adalah ahli TOEFL ITP untuk Listening Comprehension - Talks. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan konteks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  item.monologue.map((line, i) => `Kalimat ${i + 1}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, i) => 
    `Pertanyaan ${i + 1}: "${q.question}"\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`
  ).join('\n') + '\n'
).join('\n')}

Setiap soal mencakup:
- Monolog (4-8 kalimat, akademik/formal).
- 2-4 pertanyaan bervariasi (main idea, detail, inference).
- 4 opsi per pertanyaan dengan 1 jawaban benar.

Pastikan:
- ${count} soal memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa formal, level TOEFL ITP.
- Output JSON valid dengan array soal.

Output JSON:
[
  {
    "type": "talks",
    "monologue": [
      { "text": "string" },
      ...
    ],
    "questions": [
      {
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSimSentenceCompletion = (history, count = 5) => {
  return `
Anda adalah ahli TOEFL ITP untuk Structure and Written Expression - Sentence Completion. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan konteks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nKalimat: "${item.sentence}"\nOpsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nJawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Setiap soal mencakup:
- Kalimat dengan 1 bagian kosong ("______").
- 4 opsi (A, B, C, D) dengan 1 jawaban benar.
- Fokus tata bahasa acak (verb forms, prepositions, dll.).

Pastikan:
- ${count} soal memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array soal.

Output JSON:
[
  {
    "type": "sentenceCompletion",
    "sentence": "string",
    "options": [
      { "label": "A", "text": "string" },
      { "label": "B", "text": "string" },
      { "label": "C", "text": "string" },
      { "label": "D", "text": "string" }
    ],
    "correctAnswer": "string"
  },
  ...
]
`;
};

export const generatePromptSimErrorIdentification = (history, count = 5) => {
  return `
Anda adalah ahli TOEFL ITP untuk Structure and Written Expression - Error Identification. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan konteks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nKalimat: "${item.sentence}"\nBagian: A) ${item.underlinedParts[0].text}, B) ${item.underlinedParts[1].text}, C) ${item.underlinedParts[2].text}, D) ${item.underlinedParts[3].text}\nJawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Setiap soal mencakup:
- Kalimat dengan 4 bagian digarisbawahi (A, B, C, D), 1 mengandung kesalahan.
- underlinedParts berisi label, teks, dan posisi (indeks kata pertama, base-1).
- Fokus tata bahasa acak (verb forms, prepositions, dll.).

Pastikan:
- ${count} soal memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array soal.

Output JSON:
[
  {
    "type": "errorIdentification",
    "sentence": "string",
    "underlinedParts": [
      { "label": "A", "text": "string", "position": number },
      { "label": "B", "text": "string", "position": number },
      { "label": "C", "text": "string", "position": number },
      { "label": "D", "text": "string", "position": number }
    ],
    "correctAnswer": "string"
  },
  ...
]
`;
};

export const generatePromptSimMainIdea = (history, count = 2) => {
  return `
Anda adalah ahli TOEFL ITP untuk Reading Comprehension - Main Idea. Buat ${count} soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan teks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nPertanyaan: "${item.question}"\nOpsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nJawaban Benar: ${item.correctAnswer}\n`
).join('\n')}

Setiap soal mencakup:
- Teks pendek (100-200 kata, akademik/semi-formal).
- 1 pertanyaan tentang ide utama/tujuan teks.
- 4 opsi (A, B, C, D) dengan 1 jawaban benar.

Pastikan:
- ${count} soal memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array soal.

Output JSON:
[
  {
    "type": "mainIdea",
    "text": "string",
    "question": "string",
    "options": [
      { "label": "A", "text": "string" },
      { "label": "B", "text": "string" },
      { "label": "C", "text": "string" },
      { "label": "D", "text": "string" }
    ],
    "correctAnswer": "string"
  },
  ...
]
`;
};

export const generatePromptSimReadingComprehensionDetail = (history, count = 2) => {
  return `
Anda adalah ahli TOEFL ITP untuk Reading Comprehension - Detail. Buat ${count} set soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan teks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

Setiap set mencakup:
- Teks pendek (100-200 kata, akademik/semi-formal).
- 2-5 soal tentang detail spesifik (fakta, angka, dll.).
- 4 opsi per soal dengan 1 jawaban benar.

Pastikan:
- ${count} set memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array set.

Output JSON:
[
  {
    "type": "readingDetail",
    "questions": [
      {
        "text": "string",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSimReadingComprehensionVocabulary = (history, count = 2) => {
  return `
Anda adalah ahli TOEFL ITP untuk Reading Comprehension - Vocabulary. Buat ${count} set soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan teks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

Setiap set mencakup:
- Teks pendek (100-200 kata, akademik/semi-formal).
- 2-5 soal tentang arti kata/frasa dalam konteks.
- 4 opsi per soal dengan 1 jawaban benar.

Pastikan:
- ${count} set memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array set.

Output JSON:
[
  {
    "type": "readingVocabulary",
    "questions": [
      {
        "text": "string",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSimReadingComprehensionInference = (history, count = 1) => {
  return `
Anda adalah ahli TOEFL ITP untuk Reading Comprehension - Inference. Buat ${count} set soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan teks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

Setiap set mencakup:
- Teks pendek (100-200 kata, akademik/semi-formal).
- 1-2 soal tentang kesimpulan tersirat.
- 4 opsi per soal dengan 1 jawaban benar.

Pastikan:
- ${count} set memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array set.

Output JSON:
[
  {
    "type": "readingInference",
    "questions": [
      {
        "text": "string",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSimReadingComprehensionReference = (history, count = 1) => {
  return `
Anda adalah ahli TOEFL ITP untuk Reading Comprehension - Reference. Buat ${count} set soal autentik untuk simulasi tes TOEFL ITP, masing-masing dengan teks unik berbeda dari riwayat:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\nSoal: ${item.questions.map((q, i) => `\n${i + 1}. ${q.question}\nOpsi: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban Benar: ${q.correctAnswer}`).join('')}\n`
).join('\n')}

Setiap set mencakup:
- Teks pendek (100-200 kata, akademik/semi-formal).
- 1-2 soal tentang referen kata ganti/frasa.
- 4 opsi per soal dengan 1 jawaban benar.

Pastikan:
- ${count} set memiliki tema bervariasi.
- Tidak meniru riwayat atau antar-soal dalam batch.
- Bahasa akademik, level TOEFL ITP.
- Output JSON valid dengan array set.

Output JSON:
[
  {
    "type": "readingReference",
    "questions": [
      {
        "text": "string",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string"
      },
      ...
    ]
  },
  ...
]
`;
};

export const generatePromptSubmitSimulation = (input) => {
  const { listening, structure, reading, totalScore } = input;

  // Helper function to summarize corrections by question type
  const summarizeCorrections = (corrections, questions) => {
    const typeErrors = {};
    Object.entries(corrections).forEach(([idx, correction]) => {
      if (!correction.isCorrect) {
        const questionType = questions[idx].type;
        typeErrors[questionType] = (typeErrors[questionType] || 0) + 1;
      }
    });
    return Object.entries(typeErrors)
      .map(([type, count]) => `${type}: ${count} kesalahan`)
      .join(', ');
  };

  const listeningSummary = summarizeCorrections(listening.corrections || {}, listening.questions);
  const structureSummary = summarizeCorrections(structure.corrections || {}, structure.questions);
  const readingSummary = summarizeCorrections(reading.corrections || {}, reading.questions);

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan hasil simulasi tes TOEFL ITP berikut, analisis performa pengguna dan buat laporan hasil yang mendetail dalam format JSON. Laporan harus mencakup ringkasan skor, level kemampuan, kekuatan, area lemah, rencana perbaikan, rencana personal, saran keterampilan, dan tag.

**Data Input**:
- Listening:
  - Jumlah Soal: ${listening.questions.length}
  - Jumlah Benar: ${listening.rawScore}/${listening.questions.length}
  - Skor Skala: ${listening.scaledScore} (skala 28-68)
  - Tipe Soal yang Sering Salah: ${listeningSummary || 'Tidak ada data spesifik'}
- Structure and Written Expression:
  - Jumlah Soal: ${structure.questions.length}
  - Jumlah Benar: ${structure.rawScore}/${structure.questions.length}
  - Skor Skala: ${structure.scaledScore} (skala 28-68)
  - Tipe Soal yang Sering Salah: ${structureSummary || 'Tidak ada data spesifik'}
- Reading Comprehension:
  - Jumlah Soal: ${reading.questions.length}
  - Jumlah Benar: ${reading.rawScore}/${reading.questions.length}
  - Skor Skala: ${reading.scaledScore} (skala 27-67)
  - Tipe Soal yang Sering Salah: ${readingSummary || 'Tidak ada data spesifik'}
- Total Skor: ${totalScore} (skala 310-677)

**Tugas**:
Buat laporan dalam format JSON dengan struktur berikut:
{
  "summary": {
    "listening_score": number, // Skor skala Listening
    "structure_score": number, // Skor skala Structure
    "reading_score": number, // Skor skala Reading
    "total_score": number, // Skor total
    "overall_comment": "string" // Komentar umum tentang performa
  },
  "score_level": {
    "listening": "string", // High, Intermediate, Low
    "structure": "string",
    "reading": "string",
    "overall": "string"
  },
  "strengths": ["string"], // Kekuatan per section
  "weak_areas": [
    {
      "type": "string", // Misalnya Tenses, Inference
      "section": "string", // Listening, Structure, Reading
      "comment": "string" // Penjelasan kelemahan
    }
  ],
  "improvement_plan": [
    {
      "focus": "string", // Area fokus
      "action": "string", // Tindakan
      "tools": "string", // Alat bantu
      "estimated_time": "string" // Waktu perkiraan
    }
  ],
  "personalized_plan": {
    "duration_weeks": number,
    "focus_per_week": [
      {
        "week": number,
        "focus": "string",
        "activities": ["string"]
      }
    ]
  },
  "skill_advice": {
    "listening": "string",
    "structure": "string",
    "reading": "string"
  },
  "tags": ["string"] // Kata kunci seperti grammar, inference
}

**Panduan**:
- Gunakan skor skala yang diberikan untuk summary.
- Tentukan score_level berdasarkan skor:
  - Listening: High (≥60), Intermediate (45-59), Low (<45)
  - Structure: High (≥60), Intermediate (45-59), Low (<45)
  - Reading: High (≥59), Intermediate (44-58), Low (<44)
  - Overall: High (≥600), Intermediate (450-599), Low (<450)
- Identifikasi kekuatan berdasarkan tipe soal dengan tingkat keberhasilan tinggi (misalnya, >80% benar).
- Identifikasi area lemah berdasarkan tipe soal yang sering salah (berdasarkan data kesalahan).
- Buat rencana perbaikan dan personal yang praktis, dengan durasi 2-4 minggu, fokus pada area lemah.
- Saran keterampilan harus spesifik, misalnya latihan audio untuk Listening atau latihan tenses untuk Structure.
- Tag harus mencerminkan fokus perbaikan (contoh: grammar, inference, time-management).
- Gunakan bahasa Indonesia yang sederhana dan sesuai untuk pelajar TOEFL, dengan istilah Inggris jika relevan (misalnya "tenses", "inference").
- Pastikan JSON valid dan sesuai dengan struktur yang diminta.

**Output JSON**:
{
  "summary": {
    "listening_score": ${listening.scaledScore},
    "structure_score": ${structure.scaledScore},
    "reading_score": ${reading.scaledScore},
    "total_score": ${totalScore},
    "overall_comment": "string"
  },
  "score_level": {
    "listening": "string",
    "structure": "string",
    "reading": "string",
    "overall": "string"
  },
  "strengths": ["string"],
  "weak_areas": [
    {
      "type": "string",
      "section": "string",
      "comment": "string"
    }
  ],
  "improvement_plan": [
    {
      "focus": "string",
      "action": "string",
      "tools": "string",
      "estimated_time": "string"
    }
  ],
  "personalized_plan": {
    "duration_weeks": number,
    "focus_per_week": [
      {
        "week": number,
        "focus": "string",
        "activities": ["string"]
      }
    ]
  },
  "skill_advice": {
    "listening": "string",
    "structure": "string",
    "reading": "string"
  },
  "tags": ["string"]
}
`;
};

export const parseDataJson = (inputString) => {
  if (!inputString || typeof inputString !== 'string') {
    throw new Error('Input must be a non-empty string');
  }

  try {
    // --- Step 2: Clean input
    let cleanString = inputString
      .replace(/(json)?/gi, '')                // hapus json
      .replace(/<br\s*\/?>/gi, '\n')              // GANTI <br> JADI NEWLINE SAJA
      .replace(/<\/?[^>]+>/gi, '')                // hapus tag html lain
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>')
      .replace(/&amp;/gi, '&')
      .replace(/&quot;/gi, '"')
      .replace(/&#39;/gi, "'")
      .replace(/\/\/.*$/gm, '')                   // hapus single-line comments
      .replace(/\/\*[\s\S]*?\*\//g, '')           // hapus multi-line comments
      .replace(/\s+$/gm, '')                      // hapus trailing whitespace per line
      .trim();

    // --- Step 3: Find JSON object
    const jsonStart = cleanString.indexOf('{');
    const jsonEnd = cleanString.lastIndexOf('}') + 1;

    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error('No valid JSON object found in the input');
    }

    let jsonContent = cleanString.slice(jsonStart, jsonEnd);

    // --- Step 4: Remove trailing commas
    jsonContent = jsonContent
      .replace(/,\s*([}\]])/g, '$1');            // remove trailing commas in objects & arrays

    // --- Step 5: Parse JSON
    const parsedData = JSON.parse(jsonContent);

    return parsedData;
  } catch (error) {
    throw new Error(`Failed to parse candidate data: ${error.message}. Please ensure the input is valid JSON.`);
  }
};

// export const parseDataJson = (inputString) => {
//   if (!inputString || typeof inputString !== 'string') {
//     throw new Error('Input must be a non-empty string');
//   }

//   try {
//     // Step 1: Log input mentah untuk debugging
//     console.debug('Raw input to parseDataJson:', inputString);

//     // Step 2: Bersihkan input
//     let cleanString = inputString
//       .replace(/(json)?/gi, '') // Hapus json atau 
//       .replace(/<br\s*\/?>/gi, '\n') // Ganti <br> dengan newline
//       .replace(/<\/?[^>]+>/gi, '') // Hapus tag HTML lainnya
//       .replace(/&lt;/gi, '<') // Dekode <, >, dan &
//       .replace(/&gt;/gi, '>')
//       .replace(/&amp;/gi, '&')
//       .replace(/&quot;/gi, '"')
//       .replace(/&#39;/gi, "'")
//       .replace(/\/\/.*$/gm, '') // Hapus komentar single-line
//       .replace(/\/\*[\s\S]*?\*\//g, '') // Hapus komentar multi-line
//       .replace(/\s+$/gm, '') // Hapus trailing whitespace per baris
//       .trim();

//     // Step 3: Cari JSON array atau object
//     const jsonStart = Math.min(
//       cleanString.indexOf('{') === -1 ? Infinity : cleanString.indexOf('{'),
//       cleanString.indexOf('[') === -1 ? Infinity : cleanString.indexOf('[')
//     );
//     const jsonEnd = Math.max(
//       cleanString.lastIndexOf('}') + 1,
//       cleanString.lastIndexOf(']') + 1
//     );

//     if (jsonStart === Infinity || jsonEnd <= 1) {
//       throw new Error('No valid JSON object or array found in the input');
//     }

//     let jsonContent = cleanString.slice(jsonStart, jsonEnd);

//     // Step 4: Hapus koma trailing
//     jsonContent = jsonContent
//       .replace(/,\s*([}\]])/g, '$1') // Hapus koma sebelum penutup object/array
//       .replace(/([[{,])\s*\n\s*([}\]])/g, '$1$2'); // Hapus baris kosong di dalam object/array

//     // Step 5: Validasi JSON sebelum parsing
//     console.debug('Cleaned JSON content:', jsonContent);

//     // Step 6: Coba parsing JSON
//     const parsedData = JSON.parse(jsonContent);

//     // Step 7: Validasi struktur JSON untuk shortConversations
//     if (Array.isArray(parsedData)) {
//       parsedData.forEach((item, index) => {
//         if (!item.type || !item.dialog || !item.question || !item.options || !item.correctAnswer) {
//           throw new Error(`Invalid structure in JSON item ${index}: Missing required fields`);
//         }
//       });
//     } else if (!parsedData.type && !parsedData.questions && !parsedData.sentence && !parsedData.text) {
//       throw new Error('Invalid JSON structure: Missing expected fields');
//     }

//     return parsedData;
//   } catch (error) {
//     console.error('Parsing error details:', {
//       input: inputString,
//       errorMessage: error.message,
//       line: error.lineNumber,
//       column: error.columnNumber
//     });
//     throw new Error(`Failed to parse candidate data: ${error.message}. Please ensure the input is valid JSON.`);
//   }
// };