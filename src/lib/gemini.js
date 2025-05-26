import axios from "axios";

const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const apiUrl = process.env.NEXT_PUBLIC_GEMINI_API_URL;

// Sends a prompt to the Gemini API and returns the response text, replacing newlines with <br> tags
export const generate = async (prompt) => {
  try {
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

    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text || "No response received.";
    return text.replace(/\n/g, "<br>");
  } catch (error) {
    throw new Error(`API request failed: ${error.message}`);
  }
};

// Parses a JSON object from a string, cleaning up formatting issues
export const parseDataJson = (inputString) => {
  if (!inputString || typeof inputString !== "string") {
    throw new Error("Input must be a non-empty string");
  }

  try {
    // Clean the input string
    let cleanString = inputString
      .replace(/(json)?/gi, "") // Remove "json" or "JSON"
      .replace(/<br\s*\/?>/gi, "\n") // Replace <br> with newline
      .replace(/<\/?[^>]+>/gi, "") // Remove other HTML tags
      .replace(/</gi, "<")
      .replace(/>/gi, ">")
      .replace(/&/gi, "&")
      .replace(/"/gi, '"')
      .replace(/'/gi, "'")
      .replace(/\/\/.*$/gm, "") // Remove single-line comments
      .replace(/\/\*[\s\S]*?\*\//g, "") // Remove multi-line comments
      .replace(/\s+$/gm, "") // Remove trailing whitespace per line
      .trim();

    // Find JSON object boundaries
    const jsonStart = cleanString.indexOf("{");
    const jsonEnd = cleanString.lastIndexOf("}") + 1;

    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error("No valid JSON object found in the input");
    }

    let jsonContent = cleanString.slice(jsonStart, jsonEnd);

    // Remove trailing commas
    jsonContent = jsonContent.replace(/,\s*([}\]])/g, "$1");

    // Parse JSON
    const parsedData = JSON.parse(jsonContent);

    return parsedData;
  } catch (error) {
    throw new Error(`Failed to parse JSON data: ${error.message}. Ensure the input is valid JSON.`);
  }
};

// Parses a JSON array from a string, cleaning up formatting issues
export const parseDataJsonArray = (inputString) => {
  if (!inputString || typeof inputString !== "string") {
    throw new Error("Input must be a non-empty string");
  }

  try {
    // Clean the input string
    let cleanString = inputString
      .replace(/(json)?/gi, "") // Remove "json" or "JSON"
      .replace(/<br\s*\/?>/gi, "\n") // Replace <br> with newline
      .replace(/<\/?[^>]+>/gi, "") // Remove other HTML tags
      .replace(/</gi, "<")
      .replace(/>/gi, ">")
      .replace(/&/gi, "&")
      .replace(/"/gi, '"')
      .replace(/'/gi, "'")
      .replace(/\/\/.*$/gm, "") // Remove single-line comments
      .replace(/\/\*[\s\S]*?\*\//g, "") // Remove multi-line comments
      .replace(/\s+$/gm, "") // Remove trailing whitespace per line
      .trim();

    // Find JSON array boundaries
    const jsonStart = cleanString.indexOf("[");
    const jsonEnd = cleanString.lastIndexOf("]") + 1;

    if (jsonStart === -1 || jsonEnd === 0) {
      throw new Error("No valid JSON array found in the input");
    }

    let jsonContent = cleanString.slice(jsonStart, jsonEnd);

    // Remove trailing commas
    jsonContent = jsonContent.replace(/,\s*([}\]])/g, "$1");

    // Parse JSON
    const parsedData = JSON.parse(jsonContent);

    return parsedData;
  } catch (error) {
    throw new Error(`Failed to parse JSON array: ${error.message}. Ensure the input is valid JSON.`);
  }
};

// Generates a prompt for creating TOEFL ITP Listening - Short Conversations questions
export const generatePromptShortConversations = (history, count = 1) => {
  return `
You are a TOEFL ITP expert specializing in Listening - Short Conversations. Create ${count} authentic and unique question(s) that differ from previous examples, with:

- A short dialogue between a Man and a Woman (one sentence each).
- ${count} comprehension question(s) (main idea, inference, detail, or purpose).
- 4 options (A-D), with one correct answer.

Avoid themes, phrases, or question types from previous examples. Use natural language and academic, social, or professional contexts.

Previous examples:
${JSON.stringify(history, null, 2)}

Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Listening - Long Conversations questions
export const generatePromptLongConversations = (history, count = 1) => {
  return `
You are a TOEFL ITP expert specializing in Listening - Long Conversations. Create 1 authentic and unique question set that differs from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Create a question set with:
- A dialogue of 4-6 sentences between a Man and a Woman.
- ${count === 1 ? "3-5" : count} varied question types (main idea, inference, detail, purpose, etc.).
- Options A-D, with one correct answer per question.

Requirements:
- Use a unique theme (academic, social, campus, or professional).
- Use natural, non-repetitive language.
- Avoid structures, keywords, or scenarios from previous examples.

Output JSON format:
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
    },
    ...
  ]
}
`;
};

// Generates a prompt for creating TOEFL ITP Listening - Talks questions
export const generatePromptTalks = (history, count = 1) => {
  return `
You are a TOEFL ITP expert specializing in Listening - Talks. Create 1 authentic TOEFL-style question set with a unique context, distinct from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Unique topic and scenario (e.g., academic mini-lecture, campus announcement).
- Monologue: 4–8 formal sentences from one speaker.
- Include ${count === 1 ? "3-5" : count} varied question types (main idea, detail, inference, purpose, etc.).
- Use clear, formal English. Avoid repetition or answer bias.

Output JSON format:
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
}`;
};

// Generates a prompt for creating TOEFL ITP Structure - Sentence Completion questions
export const generatePromptSentenceCompletion = (history, count = 1) => {
  return `
You are a TOEFL ITP expert specializing in Structure - Sentence Completion. Create ${count} authentic question(s) that differ from previous examples in context and grammar focus.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Sentence with one blank: "______".
- 4 answer options (A–D), with one correct answer.
- Use academic or semi-formal context.
- Vary grammar focus (e.g., verb tense, word order, conjunctions, prepositions).
- Avoid similarity to previous examples or repetitive patterns.

Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Structure - Error Detection questions
export const generatePromptErrorIdentification = (history, count = 1) => {
  return `
You are a TOEFL ITP expert specializing in Structure and Written Expression - Error Detection. Create ${count} authentic question(s) in the TOEFL ITP format, avoiding themes, structures, or grammar focus from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Use academic or everyday themes.
- One sentence with 4 underlined parts (A–D), without markers in the sentence.
- Only one part contains a grammatical error (e.g., verb, pronoun, article, preposition).
- Include an underlinedParts array with label (A–D), exact text from the sentence, and position (word index, 1-based).
- Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Reading - Main Idea questions
export const generatePromptMainIdea = (history) => {
  return `
You are a TOEFL ITP expert specializing in Reading - Main Idea questions. Create 1 unique question that is not a duplicate of previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Use TOEFL-level English.
- Ensure a clear main idea or purpose.
- One correct answer (main idea), with 3 plausible but incorrect options (too specific, detail-focused, or irrelevant).
- Avoid similar themes or structures.
- Output JSON format:
{
  "text": "100-200 words, academic/semi-formal (e.g., science, history, technology, culture)",
  "question": "Main idea or purpose question (e.g., What is the main idea...?)",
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

// Generates a prompt for creating TOEFL ITP Reading - Detail questions
export const generatePromptReadingComprehensionDetail = (history) => {
  return `
You are a TOEFL ITP expert specializing in Reading - Detail questions. Create 1 short text (100–200 words) with an academic/semi-formal theme (e.g., science, culture, environment) and 2–5 questions testing explicit details (e.g., names, numbers, facts, events). Ensure the text and questions are unique and differ from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Text contains explicit details.
- Questions test factual details (e.g., "According to the passage...").
- 4 options per question: 1 correct (matches text), 3 incorrect but plausible.
- Use clear, TOEFL-level English.

Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Reading - Vocabulary questions
export const generatePromptReadingComprehensionVocabulary = (history) => {
  return `
You are a TOEFL ITP expert specializing in Reading - Vocabulary in Context. Create 1 short text (100-200 words) with an academic/semi-formal theme (e.g., science, history, technology, culture, environment, education) and 2-5 questions testing the meaning of words/phrases based on context. Ensure the text and questions are unique and differ from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Text includes 2-5 words/phrases suitable for context-based meaning questions.
- Questions test word/phrase meanings (e.g., "The word 'X' in the passage means...").
- 4 options per question: 1 correct (context-appropriate), 3 incorrect but plausible.
- Use clear, TOEFL-level English.

Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Reading - Inference questions
export const generatePromptReadingComprehensionInference = (history) => {
  return `
You are a TOEFL ITP expert specializing in Reading - Inference questions. Create 1 short text (100-200 words) with an academic/semi-formal theme (e.g., science, history, technology, culture, environment, education) and 1-2 questions testing logical conclusions from implied information. Ensure the text and questions are unique and differ from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Text includes clues for logical but implicit conclusions.
- Questions use formats like "It can be inferred that...", "The passage implies...", or "Which of the following can be concluded...?".
- 4 options per question: 1 correct (based on inference), 3 incorrect but plausible.
- Use clear, TOEFL-level English.

Output JSON format:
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

// Generates a prompt for creating TOEFL ITP Reading - Reference questions
export const generatePromptReadingComprehensionReference = (history) => {
  return `
You are a TOEFL ITP expert specializing in Reading - Reference questions. Create 1 short text (100-200 words) with an academic/semi-formal theme (e.g., science, history, technology, culture, environment, education) and 1-2 questions testing the referent of pronouns (e.g., "it", "they", "this") or phrases. Ensure the text and questions are unique and differ from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

Requirements:
- Text includes 1-2 pronouns/phrases clearly referring to a prior noun.
- Questions use formats like "The word 'X' in the passage refers to..." or "What does 'Y' in the passage refer to?".
- 4 options per question: 1 correct (context-appropriate), 3 incorrect but plausible.
- Use clear, TOEFL-level English.

Output JSON format:
{
  "questions": [
    {
      "text": "string",
      "question": "string",
      "options": [
        { "label": "A", "text": "..." },
        { "label": "B", "text": "..." },
        { "label": "C", "text": "..." },
        { "label": "D", "text": "..." }
      ],
      "correctAnswer": "..." // A-D
    }
  ]
}
`;
};

// Generates a prompt for creating TOEFL ITP Reading Comprehension questions (combined types)
export function generatePromptReadingComprehension(history = [], count = 1) {
  return `
You are a TOEFL ITP expert specializing in Reading Comprehension. Create ${count} short text(s) (100-200 words) with an academic/semi-formal theme (e.g., science, history, technology, culture, environment, education) and 5 questions of different types: Main Idea, Detail, Vocabulary, Inference, and Reference. Ensure the text and questions are unique and differ from previous examples.

Previous examples:
${JSON.stringify(history, null, 2)}

General Requirements:
- Text is academic/semi-formal, clear, and TOEFL-level.
- Text supports all question types: clear main idea, explicit details, 1-2 vocabulary words/phrases, clues for inference, and 1-2 pronouns/phrases for reference.
- Each question has 4 options: 1 correct, 3 incorrect but plausible.
- Use TOEFL-standard English.

Question Type Requirements:
1. **Main Idea**: Questions like "What is the main idea of the passage?" or "The primary purpose of the passage is...". Correct answer captures the main idea/purpose; incorrect options are too specific, detail-focused, or irrelevant.
2. **Detail**: Questions like "According to the passage..." testing explicit facts (e.g., names, numbers, events). Correct answer matches text; incorrect options are plausible but incorrect.
3. **Vocabulary**: Questions like "The word 'X' in the passage means...". Word/phrase tested in context; correct answer fits context, incorrect options are plausible but wrong.
4. **Inference**: Questions like "It can be inferred that..." or "The passage implies...". Correct answer is a logical implied conclusion; incorrect options are plausible but incorrect.
5. **Reference**: Questions like "The word 'X' in the passage refers to...". Pronoun/phrase tested; correct answer matches referent, incorrect options are plausible but wrong.

Output JSON format:
${count > 1 ?
`[
  {
    "text": "string (100-200 words)",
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
        "correctAnswer": "..." // A-D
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
        "correctAnswer": "..." // A-D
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
        "correctAnswer": "..." // A-D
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
        "correctAnswer": "..." // A-D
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
        "correctAnswer": "..." // A-D
      }
    ]
  },
  ...
]` : `{
  "text": "string (100-200 words)",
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
      "correctAnswer": "..." // A-D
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
      "correctAnswer": "..." // A-D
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
      "correctAnswer": "..." // A-D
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
      "correctAnswer": "..." // A-D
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
      "correctAnswer": "..." // A-D
    }
  ]
}`
}`
}

// Generates a prompt for analyzing a Short Conversations question response
export const generatePromptCorrectShortConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: questionText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Based on the following Listening - Short Conversations question and the user's answer, provide a clear and educational analysis.

Question:
Man: "${dialog[0].text}"
Woman: "${dialog[1].text}"
Question: "${questionText}"
Options:
A) "${options[0].text}"
B) "${options[1].text}"
C) "${options[2].text}"
D) "${options[3].text}"
Correct Answer: ${correctAnswer}
User Answer: ${userAnswer}

Output JSON with:
- "general": Brief summary of the question (1-2 sentences).
- "howToSolve": Steps to solve similar questions.
- "reason": Explanation:
  - "correct": Why the correct answer is appropriate.
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (leave empty if the option is correct or chosen correctly).

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing a Long Conversations question response
export const generatePromptCorrectLongConversations = (input) => {
  const { question, userAnswer } = input;
  const { dialog, question: qText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Evaluate the user's answer for the following Long Conversations question:

Dialogue:
${dialog.map(line => `- ${line.speaker}: "${line.text}"`).join('\n')}
Question: "${qText}"
Options:
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Correct Answer: "${correctAnswer}"
User Answer: "${userAnswer}"

Provide a JSON explanation with:
- "general": Brief context of the question.
- "howToSolve": Steps to solve similar questions (3 steps).
- "reason": 
  - "correct": Why the correct answer is right.
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (leave empty if the option is correct or chosen correctly).

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing a Talks question response
export const generatePromptCorrectTalks = (input) => {
  const { question, userAnswer } = input;
  const { monologue, question: questionText, options, correctAnswer } = question;

  return `
You are an experienced TOEFL ITP coach. Based on the following Listening - Talks question and the user's answer, provide a JSON analysis:

Monologue:
${monologue.map((line, i) => `  - Sentence ${i + 1}: "${line.text}"`).join('\n')}
Question: "${questionText}"
Options:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
Correct Answer: "${correctAnswer}"
User Answer: "${userAnswer}"

Output JSON with:
- "general": Brief summary of the question/context (1-2 sentences).
- "howToSolve": Practical steps for solving similar questions (3 steps).
- "reason":
  - "correct": Why the correct answer is right (1-2 sentences).
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (1 sentence, leave empty if correct or chosen correctly).

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing a Sentence Completion question response
export const generatePromptCorrectSentenceCompletion = (input) => {
  const { question, userAnswer } = input;
  const { sentence, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Based on the following Structure - Sentence Completion question and the user's answer, provide a JSON analysis:

Sentence: "${sentence}"
Options:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
Correct Answer: "${correctAnswer}"
User Answer: "${userAnswer}"

Output JSON with:
- "general": Focus of the question or grammar tested (1-2 sentences).
- "howToSolve": Practical steps for solving similar questions (3 steps).
- "reason":
  - "correct": Why the correct answer is right, with a similar example (1-2 sentences + example).
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (leave empty if correct or chosen correctly).

Use clear, concise English.

Output format:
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

// Generates a prompt for analyzing an Error Detection question response
export const generatePromptCorrectErrorIdentification = ({ question, userAnswer }) => {
  const { sentence, underlinedParts, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Analyze the following Error Detection question based on the user's answer.

Sentence: "${sentence}"
Underlined Parts:
- A: "${underlinedParts[0].text}" (position ${underlinedParts[0].position})
- B: "${underlinedParts[1].text}" (position ${underlinedParts[1].position})
- C: "${underlinedParts[2].text}" (position ${underlinedParts[2].position})
- D: "${underlinedParts[3].text}" (position ${underlinedParts[3].position})

Correct Answer: "${correctAnswer}"
User Answer: "${userAnswer}"

Provide a JSON analysis with:
- "general": Brief explanation of the grammar focus tested.
- "howToSolve": Steps to solve similar questions (3 concise steps).
- "reason":
  - "correct": Why the chosen part is incorrect, with a correct example.
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each part is not incorrect (leave empty if it is the correct answer).

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing a Main Idea question response
export const generatePromptCorrectMainIdea = ({ question, userAnswer }) => {
  const { text, question: qText, options, correctAnswer } = question;
  return `
You are a TOEFL ITP Reading coach. Evaluate the following Main Idea question and explain whether the user's answer is correct or incorrect.

Question:
- Text: "${text}"
- Question: "${qText}"
- Options: A) "${options[0].text}", B) "${options[1].text}", C) "${options[2].text}", D) "${options[3].text}"
- Correct Answer: "${correctAnswer}"
- User Answer: "${userAnswer}"

Output JSON with:
- "general": Why understanding the main idea is important (brief, in English).
- "howToSolve": Steps to solve similar questions (3 steps).
- "reason":
  - "correct": Why the correct answer is right, with text evidence.
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (leave empty if correct or chosen correctly).

Output format:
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

// Generates a prompt for analyzing a Reading Comprehension - Reading comprehension detail question response
export const generatePromptCorrectReadingComprehensionDetail = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach specializing in Reading Comprehension - Detail questions. Analyze the following Detail question and explain why the user's answer is correct or incorrect.

Question Details:
- Passage: "${text}"
- Options:
  - A: "${options[0].text}"
  - B: "${options[1].text}"
  - C: "${options[2].text}"
  - D: "${options[3].text}"
- Correct Answer: ${correctAnswer}
- User Answer: ${userAnswer}

Provide a JSON output with:
- "general": Explain the importance of identifying explicit details in the passage for accurate comprehension (1-2 sentences, in English).
- "howToSolve": Steps to solve similar Detail questions (3 practical steps):
  - Read the question carefully to pinpoint the specific detail being tested.
  - Locate the relevant sentence or phrase in the passage that contains the explicit information.
  - Match the correct option to the passage's wording, eliminating options that are inaccurate or off-topic.
- "reason":
  - "correct": Explain why the correct answer is accurate, citing the specific passage text (e.g., "...").
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Explain why each incorrect option is wrong (e.g., "Option X is incorrect because it misstates the detail..."). Leave empty if the option is the correct answer or chosen correctly.

Use clear, accessible English suitable for educational feedback.

Output format:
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

// Generates a prompt for analyzing a Vocabulary in Context question response
export const generatePromptCorrectReadingComprehensionVocabulary = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Analyze the following Reading - Vocabulary in Context question and explain why the user's answer is correct or incorrect.

Text: "${text}"
Question: "${questionText}"
Options:
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Correct Answer: ${correctAnswer}
User Answer: ${userAnswer}

Output JSON with:
- "general": Importance of understanding word meanings in context for accurate comprehension.
- "howToSolve": Steps to solve similar questions:
  - Carefully read the word and surrounding sentence.
  - Consider the overall context of the sentence and paragraph.
  - Compare option meanings to the context to identify the most appropriate.
- "reason":
  - "correct": Why the correct answer fits the context, with an example: "...".
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (e.g., "Option X is incorrect because its meaning does not fit the context.").

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing an Inference question response
export const generatePromptCorrectReadingComprehensionInference = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Analyze the following Reading - Inference question and explain why the user's answer is correct or incorrect.

Text: "${text}"
Question: "${questionText}"
Options:
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Correct Answer: ${correctAnswer}
User Answer: ${userAnswer}

Output JSON with:
- "general": Importance of drawing implied conclusions to understand unstated meanings.
- "howToSolve": Steps to solve similar questions:
  - Read the text carefully to identify implicit clues.
  - Connect implied information to the overall context.
  - Eliminate options that contradict or stray too far from the text.
- "reason":
  - "correct": Why the correct answer aligns with implied clues, with an example: "...".
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (e.g., "Option X is incorrect because it is not supported by implied information.").

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing a Reference question response
export const generatePromptCorrectReadingComprehensionReference = ({ question, userAnswer }) => {
  const { text, question: questionText, options, correctAnswer } = question;

  return `
You are a TOEFL ITP coach. Analyze the following Reading - Reference question and explain why the user's answer is correct or incorrect.

Text: "${text}"
Question: "${questionText}"
Options:
A: "${options[0].text}"
B: "${options[1].text}"
C: "${options[2].text}"
D: "${options[3].text}"
Correct Answer: ${correctAnswer}
User Answer: ${userAnswer}

Output JSON with:
- "general": Importance of identifying pronoun referents to understand sentence relationships.
- "howToSolve": Steps to solve similar questions:
  - Locate the pronoun in the text and review the preceding sentence.
  - Identify the noun the pronoun refers to.
  - Ensure the answer aligns with the context and text consistency.
- "reason":
  - "correct": Why the correct answer is right, with an example: "...".
  - "wrongA"/"wrongB"/"wrongC"/"wrongD": Why each incorrect option is wrong (e.g., "Option X is incorrect because it refers to a different noun.").

Use clear, accessible English.

Output format:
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

// Generates a prompt for analyzing TOEFL ITP Listening simulation results
export const generatePromptListeningSimulationResult = (data) => {
  return `
You are a TOEFL ITP Listening tutor. Analyze the provided answer data and generate a JSON output according to the specified format.

**Input Data:**
${JSON.stringify(data, null, 2)}

**Instructions:**
1. Calculate:
   - Number of correct answers (compare userAnswer with correctAnswer).
   - Percentage of correct answers (out of 50 questions).
   - Converted TOEFL ITP Listening scaled score (31-68).

2. Analyze by section:
   - Short Conversations (30 questions): correct count, percentage, brief performance comment.
   - Long Conversations (8 questions): correct count, percentage, brief performance comment.
   - Talks (12 questions): correct count, percentage, brief performance comment.

3. Identify:
   - Strengths: Topics or question types mastered (based on correct answers).
   - Weaknesses: Topics or question types frequently incorrect (based on wrong answers).
   - Mastered Topics: List of topics with strong performance.
   - Topics Needing Improvement: List of topics with weak performance.

4. Provide 2-4 specific, practical study recommendations based on weaknesses.

5. Evaluate:
   - Time Taken: Compare with the 40-minute standard, provide insights.
   - Audio Usage: Analyze playCounts for patterns in audio usage.

**Output Format (MUST MATCH EXACTLY):**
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
};

// Generates a prompt for analyzing TOEFL ITP Structure and Written Expression simulation results
export const generatePromptStructureWrittenSimulationResult = (data) => {
  return `
You are a TOEFL ITP Structure and Written Expression tutor. Analyze the provided results data and generate a JSON output according to the specified format.

**Input Data:**
${JSON.stringify(data, null, 2)}

**Instructions:**
1. Calculate:
   - Number of correct answers (compare userAnswer with correctAnswer).
   - Percentage of correct answers (out of 40 questions).
   - Converted TOEFL ITP Section 2 scaled score (31–68).
   - Include score interpretation and level description (e.g., Intermediate, Advanced).

2. Analyze by question type:
   - Sentence Completion (15 questions): correct count, percentage, brief comment on common errors.
   - Error Detection (25 questions): correct count, percentage, brief comment on common errors.

3. Identify:
   - Strengths: Sentence structures or grammar points frequently correct.
   - Weaknesses: Grammar points or topics frequently incorrect.
   - Mastered Topics: List of grammar/topics with high performance.
   - Topics Needing Improvement: List of grammar/topics with low performance.
   - Mastered Grammar Patterns: Grammar patterns with strong performance.
   - Weak Grammar Patterns: Grammar patterns needing improvement.

4. Provide 2–4 specific, practical study recommendations based on weaknesses.

5. Evaluate behavior:
   - Time Taken (in minutes): Compare with the 25-minute standard, provide insights on pacing.
   - Answer Pattern: Analyze for consistency, error spikes, or signs of guessing (e.g., many errors at the end).
   - Mention **guessing behavior** if detected (e.g., random selections).

**Output Format (MUST MATCH EXACTLY, JSON ONLY):**
{
  "summary": {
    "rawScore": { "correct": number, "total": 40, "percentage": number },
    "toeflScaledScore": number,
    "interpretation": string
  },
  "performanceByType": {
    "structure": {
      "correct": number,
      "total": 15,
      "percentage": number,
      "comment": string
    },
    "written": {
      "correct": number,
      "total": 25,
      "percentage": number,
      "comment": string
    }
  },
  "grammarPatternsMastered": [string],
  "grammarPatternsWeak": [string],
  "strengths": [string],
  "weaknesses": [string],
  "recommendations": [string],
  "understoodTopics": [string],
  "needsImprovement": [string],
  "behaviorInsights": {
    "timeTaken": string,
    "answerPattern": string,
    "guessingBehavior": string
  }
}
`;
};

// Generates a prompt for analyzing TOEFL ITP Reading Comprehension simulation results
export const generatePromptReadingSimulationResult = (data, timeTaken) => {
  return `
You are a TOEFL ITP Reading Comprehension tutor. Analyze the provided student answer data and time usage to generate a JSON output with detailed performance insights, following the specified format exactly.

**Input Data:**
${JSON.stringify(data, null, 2)}

**Time Taken:** "${timeTaken}" (compare this to the standard TOEFL ITP Reading time: 55 minutes)

---

**Instructions:**

1. **Calculate Overall Performance:**
   - Count the total number of correct answers out of 50.
   - Calculate the accuracy percentage: (correct ÷ 50 × 100), rounded to two decimals.
   - Convert raw score to TOEFL ITP Reading scaled score (range: 31–67) using standard conversion tables.
   - Provide a brief interpretation of the performance (e.g., "Strong performance, ready for academic texts").
   - Assign a skill level summary (e.g., Beginner, Intermediate, Advanced).

2. **Analyze by Question Type:**
   For each of the following types:
   - **Main Idea**
   - **Detail**
   - **Vocabulary in Context**
   - **Inference**
   - **Reference**
   
   Do the following:
   - Count correct answers and total questions.
   - Calculate percentage (correct ÷ total × 100, rounded to two decimals).
   - Write a 1–2 sentence comment evaluating performance on that type.

3. **Evaluate Passage-Type Performance:**
   Based on performance across passages, evaluate and classify reading performance for:
   - **Science**
   - **History**
   - **Social Science**
   
   Use one of these labels per type: **"Strong"**, **"Moderate"**, or **"Weak"**, and base it on answer accuracy and patterns.

4. **Identify Strengths and Weaknesses:**
   - **Strengths**: List question types or text topics with ≥80% accuracy.
   - **Weaknesses**: List question types or topics with ≤60% accuracy.
   - **Understood Topics**: Highlight reading skills or strategies the student performs well in (e.g., "Recognizing main ideas").
   - **Needs Improvement**: Mention reading strategies or skill gaps that need improvement (e.g., "Drawing correct inferences").

5. **Give Study Recommendations:**
   - Write 2–4 actionable, personalized learning suggestions based on the weaknesses found (e.g., "Practice identifying implicit ideas by reading short science articles").
   - Ensure recommendations are specific to TOEFL ITP Reading comprehension.

6. **Analyze Behavioral Insights:**
   Use the \`timeTaken\` data and answer pattern to evaluate:
   - **Time Taken**: Compare to 55 minutes; describe pacing (e.g., too fast, ideal, too slow).
   - **Strategy**: Infer whether student likely read questions first or passages first based on answer trends.
   - **Answer Pattern**: Describe consistency or fatigue (e.g., errors spike in last 10 questions or performance drops on long passages).

---

**Output Format (strictly follow):**
{
  "summary": {
    "rawScore": { "correct": number, "total": 50, "percentage": number },
    "toeflScaledScore": number,
    "interpretation": string
  },
  "performanceByQuestionType": {
    "mainIdea": { "correct": number, "total": number, "percentage": number, "comment": string },
    "detail": { "correct": number, "total": number, "percentage": number, "comment": string },
    "vocabulary": { "correct": number, "total": number, "percentage": number, "comment": string },
    "inference": { "correct": number, "total": number, "percentage": number, "comment": string },
    "reference": { "correct": number, "total": number, "percentage": number, "comment": string }
  },
  "textTypePerformance": {
    "science": { "performance": string },
    "history": { "performance": string },
    "social": { "performance": string }
  },
  "strengths": [string],
  "weaknesses": [string],
  "recommendations": [string],
  "understoodTopics": [string],
  "needsImprovement": [string],
  "behaviorInsights": {
    "timeTaken": string,
    "strategy": string,
    "answerPattern": string
  }
}
`;
};
