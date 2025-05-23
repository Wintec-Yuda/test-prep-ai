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

export const generatePromptCorrect = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: questionText, options, correctAnswer } = question;

  return `
Anda adalah seorang ahli bahasa Inggris dan pelatih TOEFL ITP yang berpengalaman. Berdasarkan soal berikut dan jawaban yang dipilih pengguna, berikan analisis koreksi yang mendetail dan mudah dipahami.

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
  "howToSolve": [string],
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

export const parseDataJson = (inputString) => {
  if (!inputString || typeof inputString !== 'string') {
    throw new Error('Input must be a non-empty string');
  }

  try {
    // --- Step 2: Clean input
    let cleanString = inputString
      .replace(/```(json)?/gi, '')                // hapus ```json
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
