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

export const parseDataJsonArray = (inputString) => {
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
    const jsonStart = cleanString.indexOf('[');
    const jsonEnd = cleanString.lastIndexOf(']') + 1;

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

// generate prompt question

export const generatePromptShortConversations = (history, count = 1) => {
  return `
Anda adalah ahli TOEFL ITP, spesialis Listening - Short Conversations. Buat ${count} soal autentik dan baru (tidak mirip dengan contoh sebelumnya) dengan:

- Dialog singkat antara Man dan Woman (1 kalimat masing-masing).
- ${count} pertanyaan pemahaman (maksud, inferensi, detail, atau tujuan).
- 4 pilihan (A-D), satu jawaban benar.

Hindari tema, kata/frasa, dan tipe pertanyaan yang pernah muncul. Gunakan bahasa alami, konteks akademik/sosial/profesional.

Contoh soal sebelumnya:
${JSON.stringify(history, null, 2)}

Format output JSON:
${count > 1 ?
`[
  {
    "dialog": [ { "speaker": "Man", "text": "..." }, { "speaker": "Woman", "text": "..." } ],
    "question": "...",
    "options": [
      { "label": "A", "text": "..." },
      { "label": "B", "text": "..." },
      { "label": "C", "text": "..." },
      { "label": "D", "text": "..." }
    ],
    "correctAnswer": "..." // A-D
  },
  ...
]` : `
{
  "dialog": [ { "speaker": "Man", "text": "..." }, { "speaker": "Woman", "text": "..." } ],
  "question": "...",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "..." // A-D
}`
}`;
};

export const generatePromptLongConversations = (history, count = 1) => {
  return `
Anda ahli TOEFL ITP dengan fokus Listening - Long Conversations. Buat 1 soal baru yang autentik dan berbeda dari riwayat berikut:

Contoh soal sebelumnya:
${JSON.stringify(history, null, 2)}

Buat 1 soal baru dengan:
- Dialog 4-6 kalimat antara Man & Woman
- ${count === 1 ? '3-5' : count} pertanyaan variasi tipe (main idea, inference, detail, purpose, etc.)
- Opsi A–D, 1 jawaban benar per soal

Ketentuan:
- Tema harus berbeda dari riwayat (akademik, sosial, kampus, profesional)
- Bahasa natural, tidak repetitif
- Jangan tiru struktur, kata kunci, atau skenario sebelumnya

Output JSON:
${count > 1 ?
`[
  {
    "dialog": [{ "speaker": "Man", "text": "..." }, { "speaker": "Woman", "text": "..." }, ...],
    "questions": [
      {
        "question": "...",
        "options": [
          { "label": "A", "text": "..." },
          { "label": "B", "text": "..." },
          { "label": "C", "text": "..." },
          { "label": "D", "text": "..." }
        ],
        "correctAnswer": "..." // A-D
      }
    ]
  },
  ...
]` : `{
  "dialog": [{ "speaker": "Man", "text": "..." }, { "speaker": "Woman", "text": "..." }, ...],
  "questions": [
    {
      "question": "...",
      "options": [
        { "label": "A", "text": "..." },
        { "label": "B", "text": "..." },
        { "label": "C", "text": "..." },
        { "label": "D", "text": "..." }
      ],
      "correctAnswer": "..." // A-D
    }
  ]
}`}
`;
};
export const generatePromptTalks = (history, count = 1) => {
  return `
You are an expert in TOEFL ITP Listening Comprehension (Talks). Create 1 authentic TOEFL-style question set with a unique context not similar to previous ones.

Previous examples:
${JSON.stringify(history, null, 2)}

Instructions:
- New topic and scenario (e.g., academic mini-lecture, campus announcement).
- Monologue: 4–8 formal lines from one speaker.
- Include ${count === 1 ? '3-5' : count} varied question types: main idea, detail, inference, purpose, etc.
- Use clear, formal English. Avoid repetition or answer bias.

Return JSON:
${count > 1 ?
`[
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
        "correctAnswer": "..." // A-D
      },
      ...
    ]
  },
  ...
]` : `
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
      "correctAnswer": "..." // A-D
    },
    ...
  ]
}
`}`
};

export const generatePromptSentenceCompletion = (history, count = 1) => {
  return `
You are an expert in TOEFL ITP grammar questions (Structure - Sentence Completion). Create ${count} new authentic question that differs from previous examples in context and grammar focus.

Previous examples:
${JSON.stringify(history, null, 2)}

Instructions:
- Sentence with one blank: "______".
- 4 answer options (A–D), only one is correct.
- Use academic or semi-formal context.
- Vary grammar focus: verb tense, word order, conjunctions, prepositions, etc.
- Avoid similarity to examples or repetitive patterns.

Return JSON:
${count > 1 ?
`[
  {
    "sentence": "______",
    "options": [
      { "label": "A", "text": "..." },
      { "label": "B", "text": "..." },
      { "label": "C", "text": "..." },
      { "label": "D", "text": "..." }
    ],
    "correctAnswer": "..." // A-D
  },
...
]` : `
{
  "sentence": "______",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "..." // A-D
}
`}`
};
export const generatePromptErrorIdentification = (history, count = 1) => {
  return `
Anda adalah ahli TOEFL ITP, fokus pada Structure and Written Expression - Error Identification. Buat ${count} soal autentik sesuai format TOEFL ITP. Hindari tema, struktur, atau fokus grammar yang sudah muncul.

Contoh soal sebelumnya:
${JSON.stringify(history, null, 2)}

Buat soal baru yang:
- Bertema akademik atau sehari-hari.
- Memiliki 1 kalimat dengan 4 bagian bergaris bawah (A–D) tanpa penanda di dalam kalimat.
- Hanya 1 bagian mengandung kesalahan grammar (verb, pronoun, article, preposition, dll).
- Gunakan array underlinedParts yang berisi label (A–D), teks persis dari kalimat, dan posisi (kata keberapa dimulai, berbasis 1).
- Format JSON:
${count > 1 ?
`[
  {
    "sentence": "string",
    "underlinedParts": [
      { "label": "A", "text": "string", "position": number },
      { "label": "B", "text": "string", "position": number },
      { "label": "C", "text": "string", "position": number },
      { "label": "D", "text": "string", "position": number }
    ],
    "correctAnswer": "..." // A-D
  },
  ...
]` : `
{
  "sentence": "string",
  "underlinedParts": [
    { "label": "A", "text": "string", "position": number },
    { "label": "B", "text": "string", "position": number },
    { "label": "C", "text": "string", "position": number },
    { "label": "D", "text": "string", "position": number }
  ],
  "correctAnswer": "..." // A-D
}
`}`
};

export const generatePromptMainIdea = (history) => {
  return `
Anda adalah pembuat soal Reading TOEFL ITP (fokus ide utama/tujuan teks). Buat 1 soal baru (bukan duplikasi).

soal sebelumnya:
${JSON.stringify(history, null, 2)}

Kriteria:
- Gunakan bahasa TOEFL-level.
- Ide utama/tujuan harus jelas.
- 1 jawaban benar (ide utama), 3 salah tapi masuk akal (terlalu spesifik, detail, atau tidak relevan).
- Hindari tema/struktur mirip
- Format JSON:
{
  "text": "100-200 kata, akademik/semi-formal (sains, sejarah, teknologi, budaya, dll)",
  "question": "Varian pertanyaan ide utama/tujuan (contoh: What is the main idea...?)",
  "options": [
    { "label": "A", "text": "..." },
    { "label": "B", "text": "..." },
    { "label": "C", "text": "..." },
    { "label": "D", "text": "..." }
  ],
  "correctAnswer": "..." // A-D
}

`;
};

export const generatePromptReadingComprehensionDetail = (history) => {
  return `
Kamu adalah pembuat soal Reading TOEFL ITP yang fokus pada detail spesifik. Buat 1 teks pendek (100–200 kata) bertema akademik/semi-formal (sains, budaya, lingkungan, dsb) dan 2–5 soal yang menguji informasi eksplisit (nama, angka, fakta, peristiwa). Teks dan soal harus **unik** dan **berbeda dari riwayat berikut**:

soal sebelumnya:
${JSON.stringify(history, null, 2)}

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
      "correctAnswer": "..." // A-D
    },
    ...
  ]
}
`;
};

export const generatePromptReadingComprehensionVocabulary = (history) => {
  return `
Kamu pembuat soal TOEFL ITP untuk Reading Vocabulary in Context. Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 2-5 soal yang menguji arti kata/frasa berdasarkan konteks. Pastikan teks dan soal **unik** dan **tidak mirip dengan riwayat**:

soal sebelumnya:
${JSON.stringify(history, null, 2)}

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
      "correctAnswer": "..." // A-D
    }, ...
  ]
}
`;
};

export const generatePromptReadingComprehensionInference = (history) => {
  return `
Kamu pembuat soal TOEFL ITP untuk Reading Comprehension dengan fokus Inference (menarik kesimpulan tersirat). Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (misal sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 1-2 soal yang menguji kesimpulan logis dari informasi tersirat. Pastikan teks dan soal unik, tidak mirip riwayat:

soal sebelumnya:
${JSON.stringify(history, null, 2)}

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
      "correctAnswer": "..." // A-D
    }, ...
  ]
}
`;
};

export const generatePromptReadingComprehensionReference = (history) => {
  return `
Kamu adalah pembuat soal TOEFL ITP Reading Comprehension fokus Reference (kata ganti atau frasa yang merujuk noun). Buat 1 teks pendek (100-200 kata) bertema akademik/semi-formal (misal sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 1-2 soal yang menguji identifikasi referen kata ganti (seperti "it", "they", "this") atau frasa. Pastikan teks dan soal unik, tidak mirip riwayat berikut:

soal sebelumnya:
${JSON.stringify(history, null, 2)}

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
      "correctAnswer": "..." // A-D
    }
  ]
}
`;
};

export function generatePromptReadingComprehension(history = [], count = 1) {
  // Prompt gabungan untuk menghasilkan soal
  const prompt = `
Kamu adalah pembuat soal TOEFL ITP untuk Reading Comprehension. Buat ${count} teks pendek (100-200 kata) bertema akademik/semi-formal (sains, sejarah, teknologi, budaya, lingkungan, pendidikan) dan 5 soal berbeda jenis: Main Idea, Detail, Vocabulary, Inference, dan Reference. Pastikan teks dan soal **unik**, tidak mirip dengan riwayat berikut:

soal sebelumnya:
${JSON.stringify(history, null, 2)}

Kriteria Umum:
- Teks akademik/semi-formal, jelas, sesuai level TOEFL.
- Teks mendukung semua jenis soal: ide utama jelas, detail eksplisit, 1-2 kata/frasa untuk Vocabulary, petunjuk untuk Inference, dan 1-2 kata ganti/frasa untuk Reference.
- Setiap soal punya 4 opsi: 1 benar, 3 salah relevan tapi tidak tepat.
- Bahasa sesuai standar TOEFL.

Kriteria per Jenis Soal:
1. **Main Idea**: Pertanyaan seperti "What is the main idea of the passage?" atau "The primary purpose of the passage is...". Jawaban benar mencakup ide utama/tujuan teks; opsi salah terlalu spesifik, detail, atau tidak relevan.
2. **Detail**: Pertanyaan seperti "According to the passage..." menguji fakta eksplisit (nama, angka, peristiwa). Jawaban benar sesuai teks; opsi salah relevan tapi tidak tepat.
3. **Vocabulary**: Pertanyaan seperti "The word 'X' in the passage means...". Kata/frasa diuji berdasarkan konteks; jawaban benar sesuai makna konteks, opsi salah relevan tapi salah makna.
4. **Inference**: Pertanyaan seperti "It can be inferred that..." atau "The passage implies...". Jawaban benar berdasarkan kesimpulan logis tersirat; opsi salah relevan tapi tidak tepat.
5. **Reference**: Pertanyaan seperti "The word 'X' in the passage refers to...". Kata ganti/frasa diuji; jawaban benar sesuai referen, opsi salah relevan tapi salah referen.

Output JSON:
${count > 1 ?
`[
  {
    "text": "string (100-200 kata)",
    "questions": [
      {
        "type": "Main Idea",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string" // A-D
      },
      {
        "type": "Detail",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string" // A-D
      },
      {
        "type": "Vocabulary",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string" // A-D
      },
      {
        "type": "Inference",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "string" // A-D
      },
      {
        "type": "Reference",
        "question": "string",
        "options": [
          { "label": "A", "text": "string" },
          { "label": "B", "text": "string" },
          { "label": "C", "text": "string" },
          { "label": "D", "text": "string" }
        ],
        "correctAnswer": "const" // A-D
      }
    ]
  },
  ...
]` : `{
  "text": "string (100-200 kata)",
  "questions": [
    {
      "type": "Main Idea",
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // A-D
    },
    {
      "type": "Detail",
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // A-D
    },
    {
      "type": "Vocabulary",
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // A-D
    },
    {
      "type": "Inference",
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "string" // A-D
    },
    {
      "type": "Reference",
      "question": "string",
      "options": [
        { "label": "A", "text": "string" },
        { "label": "B", "text": "string" },
        { "label": "C", "text": "string" },
        { "label": "D", "text": "string" }
      ],
      "correctAnswer": "const" // A-D
    }
  ]
}`
}`

  return prompt;
}

// generate prompt correct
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

// generate prompt analysis listening simulation

export const generatePromptListeningSimulationResult = (data) => {
  return `
Anda adalah tutor TOEFL ITP Listening. Analisis data jawaban berikut dan hasilkan output JSON sesuai format di bawah.

**Data Input:**
${JSON.stringify(data, null, 2)}

**Instruksi:**
1. Hitung:
   - Jumlah jawaban benar (bandingkan userAnswer dengan correctAnswer).
   - Persentase kebenaran (dari total 50 soal).
   - Konversi skor ke skala TOEFL ITP Listening (31-68).

2. Analisis per bagian:
   - Short (30 soal): jumlah benar, persentase, komentar singkat tentang performa.
   - Long (8 soal): jumlah benar, persentase, komentar singkat tentang performa.
   - Talks (12 soal): jumlah benar, persentase, komentar singkat tentang performa.

3. Identifikasi:
   - Kekuatan: topik atau jenis soal yang dikuasai (berdasarkan jawaban benar).
   - Kelemahan: topik atau jenis soal yang sering salah (berdasarkan jawaban salah).
   - Topik dikuasai: daftar topik dengan performa baik.
   - Topik perlu perbaikan: daftar topik dengan performa rendah.

4. Berikan 2-4 rekomendasi belajar spesifik dan praktis berdasarkan kelemahan.

5. Evaluasi:
   - Waktu pengerjaan: bandingkan dengan standar 40 menit, beri insight.
   - Penggunaan audio: analisis playCounts untuk pola penggunaan audio.

**Format Output (WAJIB SESUAI):**
{
  "summary": {
    "rawScore": { "correct": number, "total": 50, "percentage": number },
    "toeflScaledScore": number,
    "interpretation": string
  },
  "performanceByType": {
    "short": { "correct": number, "total": 30, "percentage": number, "comment": string },
    "long": { "correct": number, "total": 8, "percentage": number, "comment": string },
    "talks": { "correct": number, "total": 12, "percentage": number, "comment": string }
  },
  "strengths": [string],
  "weaknesses": [string],
  "recommendations": [string],
  "understoodTopics": [string],
  "needsImprovement": [string],
  "behaviorInsights": {
    "timeTaken": string,
    "audioUsage": string
  }
}
`;
}

