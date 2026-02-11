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
  // characterStore.apiKeySelect = 7
  const apiKeySelected = characterStore.apiKeySelect
  console.log('apiKeySelected', apiKeySelected, apiKeyArray[apiKeySelected])
  ai = new GoogleGenAI({ apiKey: apiKeyArray[apiKeySelected] })
}

export async function fetchCharacterInfoJson(character) {
  try {
    const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".

RULES:
- Language: All definitions and notes MUST be in English.
- Radical: Include the radical of "${character}" along with its English meaning/significance.
-Stroke Count:  include stroke count information.
-IsSimplified: indicate whether the character is simplified or traditional.
-traditionalForm: if the character is simplified, provide its traditional form.
-Category: indicate if the character is a noun, verb, adjective, etc.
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
- Sinosphere Equivalents:
  - Provide equivalents or readings of "${character}" used in other Sinosphere languages when applicable.
  - Use the following structure exactly:
    "sinosphereEquivalents": {
      "japanese": [],
      "korean": [],
      "vietnamese": [],
      "cantonese": []
    }
  - Arrays may be empty if no common or standard equivalent exists.
  - Entries should be concise and learner-friendly (script + reading + meaning where appropriate).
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
              category: {
                type: 'string',
                description: 'Part of speech, e.g., noun, verb, adjective',
              },
              strokeCount: {
                type: 'number',
                description: 'The number of strokes in the character',
              },
              isSimplified: {
                type: 'boolean',
                description:
                  'Indicates if the character is simplified (true) or traditional (false)',
              },
              traditionalForm: {
                type: ['string', 'null'],
                description:
                  'The traditional form of the character if it is simplified; null otherwise',
              },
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
              'strokeCount',
              'isSimplified',
              'traditionalForm',
              'category',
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
