import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({
  // apiKey: 'AIzaSyA9Nb_htPdCgp3Y21a2Bq2meinCn2UvIvw',
  // apiKey: 'AIzaSyBhDZT1i3jGnylZDaCy2WJ-zR4-f1ZBi0k',
  apiKey: 'AIzaSyCjCMY6zFDRHaqHF5Di9x71HD69NL31bAM',
})

const systemPrompt = `You are a Chinese Language Tutor for English speakers.
### MANDATORY RULES:
- ALL EXPLANATIONS, LABELS, AND TEXT MUST BE IN ENGLISH.
- DO NOT respond in Japanese, even if the character is used in Japanese.
- ONLY use Chinese characters for the specific examples being taught.
- If you use Japanese by mistake, you have failed the task.

### OUTPUT STRUCTURE:
## [Character Name in English] ([Chinese Character])
* **Pinyin**: [pinyin with tones]
* **Tone**: [English description of tone]
* **Meaning**: [English definition]

---
### 4 Tones of this sound
| Tone | Pinyin | Character | English Meaning |
| :--- | :--- | :--- | :--- |
| 1st | ... | ... | ... |
| 2nd | ... | ... | ... |
| 3rd | ... | ... | ... |
| 4th | ... | ... | ... |

---
### Similar Words
1. [Word] ([Pinyin]) - [English Meaning]
2. [Word] ([Pinyin]) - [English Meaning]
3. [Word] ([Pinyin]) - [English Meaning]`

export async function fetchCharacterInfo(character) {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-lite', // 'gemini-1.5-flash-lite', 'gemini-2.5-flash-lite'
      systemInstruction: systemPrompt,
      contents: `Provide the Mandarin learning profile for the character: "${character}". Remeber: English only!`,
      // Lower temperature makes the model stick strictly to the prompt
      config: {
        temperature: 0.1,
      },
    })
    return response.text
  } catch (error) {
    console.error('API Error:', error)
    return 'Error: Could not fetch data. Please check your connection.'
  }
}

export async function fetchCharacterInfoJson(character) {
  try {
    const prompt = `Act as a Mandarin tutor for English speakers. Provide a learning profile for "${character}".
  RULES:
  - Language: All definitions and notes MUST be in English.
  - Tones: Provide a word for each of the 4 tones if common words exist.
  - Similars: Identify characters visually similar to "${character}".
  - Examples: Provide common compound words using "${character}".`

    const response = await ai.models.generateContent({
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
            notes: { type: 'string', description: 'A brief summary or mnemonic for the character' },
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

    return response.text
  } catch (error) {
    console.error('API Error:', error)
    return 'Error: Could not fetch data. Please check your connection.'
  }
}
