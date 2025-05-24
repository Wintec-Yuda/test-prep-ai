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
Anda adalah ahli TOEFL ITP, spesialis Listening - Short Conversations. Buat 1 soal autentik dan baru (tidak mirip dengan contoh sebelumnya) dengan:

- Dialog singkat antara Man dan Woman (1 kalimat masing-masing).
- 1 pertanyaan pemahaman (maksud, inferensi, detail, atau tujuan).
- 4 pilihan (A–D), satu jawaban benar.

Hindari tema, kata/frasa, dan tipe pertanyaan yang pernah muncul. Gunakan bahasa alami, konteks akademik/sosial/profesional.

Contoh soal sebelumnya:
${history.map((item, i) =>
  `Contoh ${i + 1}:\nMan: "${item.dialog[0].text}"\nWoman: "${item.dialog[1].text}"\nQ: "${item.question}"\nOpsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nJawaban: ${item.correctAnswer}\n`
).join('\n')}

Format output JSON:
{
  "dialog": [ { "speaker": "Man", "text": "..." }, { "speaker": "Woman", "text": "..." } ],
  "question": "...",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "A" // atau B/C/D
}
`;
};

export const generatePromptCorrectShortConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP. Berdasarkan soal Listening - Short Conversations berikut dan jawaban pengguna, buat analisis koreksi yang jelas dan edukatif.

Soal:
Man: "${dialog[0].text}"
Woman: "${dialog[1].text}"
Pertanyaan: "${questionText}"
Opsi:
A) "${options[0].text}"
B) "${options[1].text}"
C) "${options[2].text}"
D) "${options[3].text}"
Jawaban benar: ${correctAnswer}
Jawaban pengguna: ${userAnswer}

Berikan output JSON berisi:
- "general": Ringkasan soal (1-2 kalimat).
- "howToSolve": Langkah-langkah untuk mengerjakan soal serupa.
- "reason": Penjelasan:
  - "correct": Kenapa jawaban benar itu tepat.
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Kenapa opsi salah (kosongkan jika itu jawaban benar atau dipilih dengan benar).

Gunakan bahasa Indonesia-Inggris yang jelas dan mudah dipahami.

Format:
{
  "general": "...",
  "howToSolve": ["...", "...", "..."],
  "reason": {
    "correct": "...",
    "wrongA": "...",
    "wrongB": "...",
    "wrongC": "...",
    "wrongD": "..."
  }
}
`;
};

export const generatePromptLongConversations = (history) => {
  return `
Anda ahli TOEFL ITP dengan fokus Listening - Long Conversations. Buat 1 soal baru yang autentik dan berbeda dari riwayat berikut:

${history.map((item, i) => 
  `#Contoh ${i + 1}\n` +
  item.dialog.map(line => `${line.speaker}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, j) =>
    `Q${j + 1}: "${q.question}"\nA) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nJawaban: ${q.correctAnswer}`
  ).join('\n')
).join('\n')}

Buat 1 soal baru dengan:
- Dialog 4-6 kalimat antara Man & Woman
- 2-4 pertanyaan variasi tipe (main idea, inference, detail, purpose)
- Opsi A–D, 1 jawaban benar per soal

Ketentuan:
- Tema harus berbeda dari riwayat (akademik, sosial, kampus, profesional)
- Bahasa natural, tidak repetitif
- Jangan tiru struktur, kata kunci, atau skenario sebelumnya

Output JSON:
{
  "dialog": [{ "speaker": "Man", "text": "..." }, ...],
  "questions": [
    {
      "question": "...",
      "options": [
        { "label": "A", "text": "..." },
        { "label": "B", "text": "..." },
        { "label": "C", "text": "..." },
        { "label": "D", "text": "..." }
      ],
      "correctAnswer": "A" // atau B, C, D
    }
  ]
}
`;
};

export const generatePromptCorrectLongConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: qText, options, correctAnswer } = question;

  return `
Anda pelatih TOEFL ITP. Evaluasi jawaban pengguna untuk soal Long Conversation berikut:

Dialog:
${dialog.map(line => `- ${line.speaker}: "${line.text}"`).join('\n')}
Pertanyaan: "${qText}"
Opsi:
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Kunci: "${correctAnswer}", Jawaban Pengguna: "${userAnswer}"

Buat penjelasan JSON:
{
  "general": "Penjelasan ringkas tentang konteks soal.",
  "howToSolve": ["Langkah 1", "Langkah 2", "Langkah 3"],
  "reason": {
    "correct": "Alasan jawaban benar.",
    "wrongA": "Alasan A salah",
    "wrongB": "Alasan B salah",
    "wrongC": "Alasan C salah",
    "wrongD": "Alasan D salah"
  }
}

Gunakan bahasa Indonesia & Inggris sederhana. Jika opsi adalah jawaban benar atau dipilih dengan benar, kosongkan alasan salahnya.
`;
};

export const generatePromptTalks = (history) => {
  return `
You are an expert in TOEFL ITP Listening Comprehension (Talks). Create 1 authentic TOEFL-style question set with a unique context not similar to previous ones.

Previous examples:
${history.map((item, index) => 
  `Example ${index + 1}:\n` +
  item.monologue.map((line, i) => `Line ${i + 1}: "${line.text}"`).join('\n') + '\n' +
  item.questions.map((q, i) => 
    `Q${i + 1}: "${q.question}"\nOptions: A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text}\nAnswer: ${q.correctAnswer}`
  ).join('\n')
).join('\n')}

Instructions:
- New topic and scenario (e.g., academic mini-lecture, campus announcement).
- Monologue: 4–8 formal lines from one speaker.
- Include 2–4 varied question types: main idea, detail, inference, purpose.
- Use clear, formal English. Avoid repetition or answer bias.

Return JSON:
{
  "monologue": [{ "text": "..." }, ...],
  "questions": [
    {
      "question": "...",
      "options": [
        { "label": "A", "text": "..." },
        { "label": "B", "text": "..." },
        { "label": "C", "text": "..." },
        { "label": "D", "text": "..." }
      ],
      "correctAnswer": "A" // or B, C, D
    },
    ...
  ]
}
`;
};

export const generatePromptCorrectTalks = (input) => {
  const { question, userAnswer } = input;
  const { monologue, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP berpengalaman. Berdasarkan soal Listening Comprehension - Talks dan jawaban pengguna berikut, buat analisis dalam JSON:

- Monolog:
${monologue.map((line, i) => `  - Kalimat ${i + 1}: "${line.text}"`).join('\n')}
- Pertanyaan: "${questionText}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban benar: "${correctAnswer}"
- Jawaban pengguna: "${userAnswer}"

Buat JSON yang terdiri dari:
{
  "general": "Ringkasan soal/konteks (1-2 kalimat)",
  "howToSolve": ["Langkah praktis mengerjakan soal serupa (3 poin)"],
  "reason": {
    "correct": "Alasan jawaban benar (1-2 kalimat)",
    "wrongA": "Jika A salah, kenapa (1 kalimat)",
    "wrongB": "Jika B salah, kenapa",
    "wrongC": "Jika C salah, kenapa",
    "wrongD": "Jika D salah, kenapa"
  }
}

Gunakan bahasa Indonesia-Inggris yang mudah dipahami.
`;
};

export const generatePromptSentenceCompletion = (history) => {
  return `
You are an expert in TOEFL ITP grammar questions (Structure - Sentence Completion). Create 1 new authentic question that differs from previous examples in context and grammar focus.

Past examples:
${history.map((item, index) => 
  `Example ${index + 1}: "${item.sentence}"\nOptions: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nAnswer: ${item.correctAnswer}`
).join('\n')}

Instructions:
- Sentence with one blank: "______".
- 4 answer options (A–D), only one is correct.
- Use academic or semi-formal context.
- Vary grammar focus: verb tense, word order, conjunctions, prepositions, etc.
- Avoid similarity to examples or repetitive patterns.

Return JSON:
{
  "sentence": "______",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "A" // or B, C, D
}
`;
};

export const generatePromptCorrectSentenceCompletion = (input) => {
  const { question, userAnswer } = input;
  const { sentence, options, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP. Berdasarkan soal Structure - Sentence Completion dan jawaban pengguna berikut, buat analisis dalam JSON:

- Kalimat: "${sentence}"
- Opsi:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Jawaban benar: "${correctAnswer}"
- Jawaban pengguna: "${userAnswer}"

Buat JSON berisi:
{
  "general": "Fokus soal atau grammar yang diuji (1-2 kalimat)",
  "howToSolve": ["Langkah praktis (3 poin)"],
  "reason": {
    "correct": "Alasan & contoh serupa (1-2 kalimat + contoh)",
    "wrongA": "Jika A salah, kenapa",
    "wrongB": "Jika B salah, kenapa",
    "wrongC": "Jika C salah, kenapa",
    "wrongD": "Jika D salah, kenapa"
  }
}

Jawaban harus jelas, padat, dan mudah dipahami.
`;
};

export const generatePromptErrorIdentification = (history) => {
  return `
Anda adalah ahli TOEFL ITP, fokus pada Structure and Written Expression - Error Identification. Buat 1 soal autentik sesuai format TOEFL ITP. Hindari tema, struktur, atau fokus grammar yang sudah muncul. Berikut riwayat soal:

${history.map((item, i) => 
  `Contoh ${i + 1}:\nKalimat: "${item.sentence}"\nA) ${item.underlinedParts[0].text} (pos ${item.underlinedParts[0].position}), B) ${item.underlinedParts[1].text} (pos ${item.underlinedParts[1].position}), C) ${item.underlinedParts[2].text} (pos ${item.underlinedParts[2].position}), D) ${item.underlinedParts[3].text} (pos ${item.underlinedParts[3].position})\nJawaban: ${item.correctAnswer}\n`
).join('\n')}

Buat soal baru yang:
- Bertema akademik atau sehari-hari.
- Memiliki 1 kalimat dengan 4 bagian bergaris bawah (A–D) tanpa penanda di dalam kalimat.
- Hanya 1 bagian mengandung kesalahan grammar (verb, pronoun, article, preposition, dll).
- Gunakan array underlinedParts yang berisi label (A–D), teks persis dari kalimat, dan posisi (kata keberapa dimulai, berbasis 1).
- Format JSON:
{
  "sentence": "string",
  "underlinedParts": [
    { "label": "A", "text": "string", "position": number },
    { "label": "B", "text": "string", "position": number },
    { "label": "C", "text": "string", "position": number },
    { "label": "D", "text": "string", "position": number }
  ],
  "correctAnswer": "A" // hanya satu dari A–D
}
`;
};

export const generatePromptCorrectErrorIdentification = ({ question, userAnswer }) => {
  const { sentence, underlinedParts, correctAnswer } = question;

  return `
Anda adalah pelatih TOEFL ITP. Analisis soal Error Identification ini berdasarkan jawaban pengguna.

Kalimat: "${sentence}"
Bagian bergaris bawah:
- A: "${underlinedParts[0].text}" (pos ${underlinedParts[0].position})
- B: "${underlinedParts[1].text}" (pos ${underlinedParts[1].position})
- C: "${underlinedParts[2].text}" (pos ${underlinedParts[2].position})
- D: "${underlinedParts[3].text}" (pos ${underlinedParts[3].position})

Jawaban benar: "${correctAnswer}"
Jawaban pengguna: "${userAnswer}"

Buat analisis dalam JSON:
{
  "general": "Penjelasan umum tentang fokus grammar yang diuji",
  "howToSolve": [
    "Langkah 1 (singkat)",
    "Langkah 2 (singkat)",
    "Langkah 3 (singkat)"
  ],
  "reason": {
    "correct": "Penjelasan kenapa bagian ini salah + contoh benar",
    "wrongA": "Penjelasan jika bukan A yang salah, kosongkan jika A salah",
    "wrongB": "Penjelasan jika bukan B yang salah, kosongkan jika B salah",
    "wrongC": "Penjelasan jika bukan C yang salah, kosongkan jika C salah",
    "wrongD": "Penjelasan jika bukan D yang salah, kosongkan jika D salah"
  }
}
Jawaban dalam bahasa Indonesia dan Inggris yang mudah dimengerti.
`;
};

export const generatePromptMainIdea = (history) => {
  return `
Anda adalah pembuat soal Reading TOEFL ITP (fokus ide utama/tujuan teks). Buat 1 soal baru (bukan duplikasi) dalam format JSON berikut:

{
  "text": "100-200 kata, akademik/semi-formal (sains, sejarah, teknologi, budaya, dll)",
  "question": "Varian pertanyaan ide utama/tujuan (contoh: What is the main idea...?)",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "A" // atau B/C/D
}

Kriteria:
- Gunakan bahasa TOEFL-level.
- Ide utama/tujuan harus jelas.
- 1 jawaban benar (ide utama), 3 salah tapi masuk akal (terlalu spesifik, detail, atau tidak relevan).
- Hindari tema/struktur mirip contoh berikut:

${history.map((item, i) => 
  `Contoh ${i + 1}:\nTeks: "${item.text}"\nPertanyaan: "${item.question}"\nOpsi: A) ${item.options[0].text}, B) ${item.options[1].text}, C) ${item.options[2].text}, D) ${item.options[3].text}\nJawaban: ${item.correctAnswer}`
).join('\n')}
`;
};

export const generatePromptCorrectMainIdea = ({ question, userAnswer }) => {
  const { text, question: qText, options, correctAnswer } = question;
  return `
Anda adalah pelatih Reading TOEFL ITP. Evaluasi jawaban berikut dan beri penjelasan dalam JSON.

Soal:
- Teks: "${text}"
- Pertanyaan: "${qText}"
- Opsi: A) "${options[0].text}", B) "${options[1].text}", C) "${options[2].text}", D) "${options[3].text}"
- Jawaban Benar: "${correctAnswer}", Jawaban User: "${userAnswer}"

Output JSON:
{
  "general": "Mengapa penting memahami ide utama (EN & ID singkat)",
  "howToSolve": ["Langkah 1", "Langkah 2", "Langkah 3"],
  "reason": {
    "correct": "Alasan + kutipan teks",
    "wrongA": "Jika salah",
    "wrongB": "Jika salah",
    "wrongC": "Jika salah",
    "wrongD": "Jika salah"
  }
}
`;
};

export const generatePromptReadingComprehensionDetail = (history) => {
  return `
Kamu adalah pembuat soal Reading TOEFL ITP yang fokus pada detail spesifik. Buat 1 teks pendek (100–200 kata) bertema akademik/semi-formal (sains, budaya, lingkungan, dsb) dan 2–5 soal yang menguji informasi eksplisit (nama, angka, fakta, peristiwa). Teks dan soal harus **unik** dan **berbeda dari riwayat berikut**:

${history.map((item, index) => 
  `Contoh ${index + 1}:\nTeks: "${item.text}"\n${item.questions.map((q, i) => `${i + 1}. ${q.question} A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text} [Jawaban: ${q.correctAnswer}]`).join('\n')}`
).join('\n\n')}

Kriteria:
- Teks memuat detail eksplisit.
- Setiap soal menguji fakta langsung (misalnya: "According to the passage..." atau sejenisnya).
- 4 pilihan: 1 benar (sesuai teks), 3 salah (masih relevan tapi tidak tepat).
- Bahasa jelas dan sesuai level TOEFL.

Output JSON:
{
  "questions": [
    {
      "text": "string",
      "question": "string",
      "options": [{ "label": "A", "text": "..." }, ...],
      "correctAnswer": "A"|"B"|"C"|"D"
    },
    ...
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionDetail = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Kamu adalah pelatih TOEFL ITP. Analisis soal berikut dan jelaskan kenapa jawaban pengguna benar atau salah.

Teks: "${text}"
Pertanyaan: "${questionText}"
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Kunci: ${correctAnswer}, Jawaban pengguna: ${userAnswer}

Output JSON:
{
  "general": "Pentingnya memahami detail teks...",
  "howToSolve": ["Baca pertanyaan dengan saksama", "Temukan kalimat relevan", "Bandingkan semua opsi dengan teks"],
  "reason": {
    "correct": "Kenapa jawaban benar tepat + kutipan teks",
    "wrongA": "Kenapa A salah",
    "wrongB": "Kenapa B salah",
    "wrongC": "Kenapa C salah",
    "wrongD": "Kenapa D salah"
  }
}
`;
};

export const generatePromptReadingComprehensionVocabulary = (history) => {
  return `
Kamu pembuat soal TOEFL ITP untuk Reading Vocabulary in Context. Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 2-5 soal yang menguji arti kata/frasa berdasarkan konteks. Pastikan teks dan soal **unik** dan **tidak mirip dengan riwayat**:

${history.map((item, i) =>
  `Contoh ${i + 1}:\nTeks: "${item.text}"\n${item.questions.map((q,j) =>
    `${j+1}. ${q.question} A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text} [Jawaban: ${q.correctAnswer}]`
  ).join('\n')}`
).join('\n\n')}

Kriteria:
- Teks memuat 2-5 kata/frasa yang cocok untuk pengujian arti berdasarkan konteks.
- Soal menguji arti kata/frasa dengan pertanyaan seperti "The word 'X' in the passage means..." atau variasi lain.
- Pilihan 4 jawaban: 1 benar sesuai konteks, 3 salah relevan tapi salah makna.
- Bahasa jelas sesuai level TOEFL.

Output JSON:
{
  "questions": [
    {
      "text": "string",
      "question": "string",
      "options": [{ "label": "A", "text": "..." }, ...],
      "correctAnswer": "A"|"B"|"C"|"D"
    }, ...
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionVocabulary = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Kamu pelatih TOEFL ITP. Analisis soal Reading Vocabulary in Context berikut dan jelaskan mengapa jawaban pengguna benar atau salah.

Teks: "${text}"
Pertanyaan: "${questionText}"
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Kunci: ${correctAnswer}
Jawaban pengguna: ${userAnswer}

Output JSON:
{
  "general": "Pentingnya memahami arti kata berdasarkan konteks untuk mengerti teks dengan tepat.",
  "howToSolve": [
    "Baca kata dan kalimat di sekitarnya dengan teliti.",
    "Perhatikan konteks kalimat dan paragraf secara keseluruhan.",
    "Bandingkan pilihan arti dengan konteks untuk menentukan yang paling tepat."
  ],
  "reason": {
    "correct": "Jawaban ini tepat karena kata tersebut dalam konteks teks berarti ... Contoh: \"...\"",
    "wrongA": "Opsi A salah karena artinya tidak sesuai konteks.",
    "wrongB": "Opsi B salah karena maknanya berbeda dalam konteks ini.",
    "wrongC": "Opsi C salah karena tidak cocok dengan penggunaan kata di teks.",
    "wrongD": "Opsi D salah karena makna tersebut tidak muncul dalam konteks."
  }
}
`;
};

export const generatePromptReadingComprehensionInference = (history) => {
  return `
Kamu pembuat soal TOEFL ITP untuk Reading Comprehension dengan fokus Inference (menarik kesimpulan tersirat). Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (misal sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 1-2 soal yang menguji kesimpulan logis dari informasi tersirat. Pastikan teks dan soal unik, tidak mirip riwayat:

${history.map((item, i) =>
  `Contoh ${i + 1}:\nTeks: "${item.text}"\n${item.questions.map((q,j) =>
    `${j+1}. ${q.question} A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text} [Jawaban: ${q.correctAnswer}]`
  ).join('\n')}`
).join('\n\n')}

Kriteria:
- Teks mengandung petunjuk yang memungkinkan kesimpulan logis tapi tidak eksplisit.
- Soal berupa pertanyaan seperti "It can be inferred that...", "The passage implies...", "Which of the following can be concluded...?"
- Pilihan 4 jawaban: 1 benar berdasarkan inferensi, 3 salah relevan tapi tidak tepat.
- Bahasa jelas dan sesuai level TOEFL.

Output JSON:
{
  "questions": [
    {
      "text": "string",
      "question": "string",
      "options": [{ "label": "A", "text": "..." }, ...],
      "correctAnswer": "A"|"B"|"C"|"D"
    }, ...
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionInference = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Kamu pelatih TOEFL ITP. Analisis soal Reading Comprehension - Inference berikut dan jelaskan mengapa jawaban pengguna benar atau salah.

Teks: "${text}"
Pertanyaan: "${questionText}"
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Kunci: ${correctAnswer}
Jawaban pengguna: ${userAnswer}

Output JSON:
{
  "general": "Menarik kesimpulan tersirat penting untuk memahami makna yang tidak diungkapkan langsung.",
  "howToSolve": [
    "Baca teks dengan cermat untuk menemukan petunjuk implisit.",
    "Hubungkan informasi tersirat dengan konteks keseluruhan.",
    "Singkirkan opsi yang bertentangan atau terlalu jauh dari teks."
  ],
  "reason": {
    "correct": "Jawaban ini benar karena sesuai dengan petunjuk tersirat dalam teks, contohnya: \"...\"",
    "wrongA": "Opsi A salah karena tidak didukung oleh informasi tersirat.",
    "wrongB": "Opsi B salah karena bertentangan dengan konteks teks.",
    "wrongC": "Opsi C salah karena terlalu jauh dari inferensi yang logis.",
    "wrongD": "Opsi D salah karena hanya berdasarkan informasi eksplisit, bukan inferensi."
  }
}
`;
};

export const generatePromptReadingComprehensionReference = (history) => {
  return `
Kamu adalah pembuat soal TOEFL ITP Reading Comprehension fokus Reference (kata ganti atau frasa yang merujuk noun). Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (misal sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 1-2 soal yang menguji identifikasi referen kata ganti (seperti "it", "they", "this") atau frasa. Pastikan teks dan soal unik, tidak mirip riwayat berikut:

${history.map((item, i) =>
  `Contoh ${i + 1}:\nTeks: "${item.text}"\n${item.questions.map((q, j) =>
    `${j + 1}. ${q.question} A) ${q.options[0].text}, B) ${q.options[1].text}, C) ${q.options[2].text}, D) ${q.options[3].text} [Jawaban: ${q.correctAnswer}]`
  ).join('\n')}\n`
).join('\n')}

Kriteria:
- Teks mengandung 1-2 kata ganti/frasa yang jelas merujuk noun sebelumnya.
- Soal contoh: "The word 'X' in the passage refers to...", "In the passage, the pronoun 'Y' refers to...", atau "What does 'Z' in the passage refer to?"
- Opsi 4 jawaban: 1 benar sesuai konteks, 3 salah relevan tapi tidak tepat.
- Bahasa jelas dan sesuai level TOEFL.

Output JSON:
{
  "questions": [
    {
      "text": "string",
      "question": "string",
      "options": [{ "label": "A", "text": "..." }, { "label": "B", "text": "..." }, { "label": "C", "text": "..." }, { "label": "D", "text": "..." }],
      "correctAnswer": "A" | "B" | "C" | "D"
    }
  ]
}
`;
};

export const generatePromptCorrectReadingComprehensionReference = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
Kamu pelatih TOEFL ITP. Analisis soal Reading Comprehension - Reference berikut dan jelaskan mengapa jawaban pengguna benar atau salah.

Teks: "${text}"
Pertanyaan: "${questionText}"
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Jawaban Benar: ${correctAnswer}
Jawaban Pengguna: ${userAnswer}

Output JSON:
{
  "general": "Mengidentifikasi referen kata ganti penting untuk memahami hubungan antar kalimat dalam teks.",
  "howToSolve": [
    "Cari kata ganti dalam teks dan perhatikan kalimat sebelumnya.",
    "Temukan noun yang menjadi referensi kata ganti tersebut.",
    "Pastikan pilihan jawaban sesuai konteks dan konsisten dengan teks."
  ],
  "reason": {
    "correct": "Jawaban ini benar karena kata 'X' merujuk pada 'Y' dalam konteks kalimat, contohnya: \"...\"",
    "wrongA": "Opsi A salah karena merujuk pada noun yang berbeda dalam teks.",
    "wrongB": "Opsi B salah karena tidak sesuai konteks kata ganti.",
    "wrongC": "Opsi C salah karena makna kata ganti tidak cocok dengan noun ini.",
    "wrongD": "Opsi D salah karena referensi kata ganti bukan frasa ini."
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