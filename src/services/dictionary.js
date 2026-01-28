import { GoogleGenAI } from '@google/genai'
import { useCharacterStore } from 'src/stores/characterStore'
const characterStore = useCharacterStore()
const apiKeyArray = [
  'AIzaSyB8qlPPX24I1OQMLm09-vbH6Flq2qRaf4M',
  'AIzaSyDrzwEj8AZvPP8yYGABa_yh1ZqI5NiL9tU',
  'AIzaSyA9Nb_htPdCgp3Y21a2Bq2meinCn2UvIvw',
  'AIzaSyBhDZT1i3jGnylZDaCy2WJ-zR4-f1ZBi0k',
  'AIzaSyCjCMY6zFDRHaqHF5Di9x71HD69NL31bAM',
  'AIzaSyCvjkWCwqD9tehOskDbnaSHADARQXEl63E',
  'AIzaSyAXmUppcc3wJ8X521Cl2L205w2OHcFvl7Q',
  'AIzaSyBkQb8Tlqxyxro8-tZbCuGUCrBx8f-dUr0',
]
let ai
function rotateApiKey() {
  const apiKeySelected = characterStore.apiKeySelect
  ai = new GoogleGenAI({ apiKey: apiKeyArray[apiKeySelected] })
}

// const systemPrompt = `You are a Chinese Language Tutor for English speakers.
// ### MANDATORY RULES:
// - ALL EXPLANATIONS, LABELS, AND TEXT MUST BE IN ENGLISH.
// - DO NOT respond in Japanese, even if the character is used in Japanese.
// - ONLY use Chinese characters for the specific examples being taught.
// - If you use Japanese by mistake, you have failed the task.

// ### OUTPUT STRUCTURE:
// ## [Character Name in English] ([Chinese Character])
// * **Pinyin**: [pinyin with tones]
// * **Tone**: [English description of tone]
// * **Meaning**: [English definition]

// ---
// ### 4 Tones of this sound
// | Tone | Pinyin | Character | English Meaning |
// | :--- | :--- | :--- | :--- |
// | 1st | ... | ... | ... |
// | 2nd | ... | ... | ... |
// | 3rd | ... | ... | ... |
// | 4th | ... | ... | ... |

// ---
// ### Similar Words
// 1. [Word] ([Pinyin]) - [English Meaning]
// 2. [Word] ([Pinyin]) - [English Meaning]
// 3. [Word] ([Pinyin]) - [English Meaning]`

// export async function fetchCharacterInfo(character) {
//   try {
//     const response = await ai.models.generateContent({
//       model: 'gemini-2.5-flash-lite', // 'gemini-1.5-flash-lite', 'gemini-2.5-flash-lite'
//       systemInstruction: systemPrompt,
//       contents: `Provide the Mandarin learning profile for the character: "${character}". Remeber: English only!`,
//       // Lower temperature makes the model stick strictly to the prompt
//       config: {
//         temperature: 0.1,
//       },
//     })
//     return response.text
//   } catch (error) {
//     console.error('API Error:', error)
//     return 'Error: Could not fetch data. Please check your connection.'
//   }
// }

export async function fetchCharacterInfoJson(character) {
  try {
    //   const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".
    // RULES:
    // - Language: All definitions and notes MUST be in English.
    // - Tones: Provide a word for each of the 4 tones if common words exist.
    // - Similars: Identify characters visually similar to "${character}".
    // - Examples: Provide common compound words using "${character}".`

    //     const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for the Chinese character "${character}".

    // RULES:
    // - Language: All explanations, meanings, and notes MUST be in English.
    // - Accuracy: Only include information that is linguistically correct and commonly accepted.
    // - Tones:
    //   - Provide example words for each of the 4 tones ONLY if common, real words exist.
    //   - If a tone has no common word, omit that tone entry.
    // - Examples:
    //   - Provide common compound words using "${character}".
    //   - The number of examples MUST depend on availability (do not force a fixed count).
    //   - If no good examples exist, return an empty array.
    // - Similars:
    //   - Identify characters that are visually or structurally similar to "${character}".
    //   - Include similars ONLY if they are genuinely confusing or useful for learners.
    //   - The number of similar characters MUST depend on availability.
    //   - If no meaningful similars exist, return an empty array.
    // - Notes:
    //   - Provide a short, learner-friendly mnemonic or explanation.
    // - Output:
    //   - Return valid JSON that strictly follows the provided schema.
    //   - Do not include extra fields.
    //   - Empty arrays are allowed when data is unavailable.`

    //     const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".

    // RULES:
    // - Language: All definitions and notes MUST be in English.
    // - Tones: Provide a word for each of the 4 tones if common words exist. (Do NOT change this behavior.)
    // - Examples:
    //   - Provide common compound words using "${character}".
    //   - The number of examples MUST depend on availability.
    //   - Do NOT force a fixed number of examples.
    //   - If no suitable examples exist, return an empty array.
    // - Similars:
    //   - Identify characters visually or structurally similar to "${character}".
    //   - Include similar characters ONLY if they are genuinely useful or potentially confusing for learners.
    //   - The number of similar characters MUST depend on availability.
    //   - Do NOT force a fixed number.
    //   - If no meaningful similar characters exist, return an empty array.
    // - Notes: Provide a brief learner-friendly explanation or mnemonic.
    // - Output:
    //   - Return valid JSON strictly matching the provided schema.
    //   - Do not add extra fields.
    //   - Empty arrays are allowed.`

    //     const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".

    // RULES:
    // - Language: All definitions and notes MUST be in English.
    // - Tones:
    //   - Provide ONE single-syllable Mandarin word for each of the 4 tones using standard pinyin tone marks.
    //   - Each tone entry must clearly demonstrate the tone (not a compound word).
    //   - If a common single-syllable word does not exist for a tone, omit that tone.
    // - Examples:
    //   - Provide common compound words using "${character}".
    //   - The number of examples MUST depend on availability.
    //   - Do NOT force a fixed number.
    // - Similars:
    //   - Identify characters visually or structurally similar to "${character}" only when useful.
    //   - The number of similar characters MUST depend on availability.
    // - Notes: Provide a brief learner-friendly explanation or mnemonic.
    // - Output:
    //   - Return valid JSON strictly matching the provided schema.
    //   - Empty arrays are allowed.`
    const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".

RULES:
- Language: All definitions and notes MUST be in English.
- Tones:
  - Return tone-based homophones related to "${character}".
  - Include characters that share the SAME base pinyin (letters only, without tone marks).
  - Each tone entry must include ONLY:
    • the Chinese character (word)
    • correct pinyin with tone mark
    • a clear English meaning
  - Multiple characters with the SAME tone are allowed.
  - Include ONLY tones and characters that actually exist in standard Mandarin.
  - Omit tones that do not exist.
  - Do NOT include labels, tone names, explanations, or derived information.
- Examples:
  - Provide common compound words using "${character}".
  - The number of examples MUST depend on availability.
- Similars:
  - Identify visually or structurally similar characters only when useful.
  - The number of similar characters MUST depend on availability.
- Notes: Provide a brief learner-friendly explanation or mnemonic.
- Output:
  - Return valid JSON strictly matching the provided schema.
  - Empty arrays are allowed.`

    let response

    try {
      rotateApiKey()
      response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-lite',
        config: {
          temperature: 0.1,
          responseMimeType: 'application/json',
          responseJsonSchema: {
            type: 'object',
            properties: {
              id: { type: 'null' },
              index: { type: 'number' },
              symbol: { type: 'string' },
              pinyin: { type: 'string' },
              meaning: { type: 'string' },
              radical: {
                type: 'string',
                description: 'The radical and its English meaning/significance',
              },
              notes: {
                type: 'string',
                description: 'A brief summary or mnemonic for the character',
              },
              tones: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    label: { type: 'string', description: 'e.g., 1st Tone (High & Flat)' },
                    word: { type: 'string' },
                    pinyin: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                },
              },
              examples: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    word: { type: 'string' },
                    pinyin: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                },
              },
              similars: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    word: { type: 'string' },
                    pinyin: { type: 'string' },
                    meaning: { type: 'string' },
                  },
                },
              },
            },
            required: [
              'symbol',
              'pinyin',
              'meaning',
              'radical',
              'tones',
              'examples',
              'similars',
              'notes',
            ],
          },
        },
        contents: prompt,
      })
    } catch (error) {
      if (characterStore.apiKeySelect < apiKeyArray.length - 1) {
        characterStore.apiKeySelect = characterStore.increament()
        rotateApiKey()
      } else {
        characterStore.apiKeySelect = 0
      }
      console.error('AI generation failed:', error)
    }

    return response.text
  } catch (error) {
    console.error('API Error:', error)
    return 'Error: Could not fetch data. Please check your connection.'
  }
}
