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
Anda adalah seorang ahli bahasa Inggris yang berpengalaman dalam membuat soal TOEFL ITP. Buatkan 1 soal TOEFL ITP jenis Listening Comprehension - Short Conversations yang autentik dan sesuai dengan format resmi TOEFL ITP. Soalnya harus berbeda dari sebelumnya. Berikut adalah contoh dialog yang sudah pernah muncul:

${history.map((item, index) => 
  `Contoh ${index + 1}:\n` +
  `Man: "${item.dialog[0].text}"\n` +
  `Woman: "${item.dialog[1].text}"\n` +
  `Pertanyaan: "${item.question}"\n`
).join('\n')}

Buatlah soal baru dengan tema, skenario, atau konteks yang benar-benar berbeda dari contoh di atas. Soal ini harus mencakup dialog singkat antara dua pembicara (Man dan Woman) dengan masing-masing satu kalimat, diikuti oleh satu pertanyaan dan empat opsi jawaban berlabel A, B, C, D. Pastikan dialog, pertanyaan, dan opsi jawaban menggunakan bahasa Inggris yang alami, sederhana, dan sesuai dengan konteks sehari-hari di lingkungan akademik atau sosial, serta menguji kemampuan pemahaman maksud atau informasi spesifik. Jawaban yang benar harus jelas dan logis berdasarkan dialog.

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

export const generatePromptCorrect = (input) => {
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
