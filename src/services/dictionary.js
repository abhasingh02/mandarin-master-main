import { GoogleGenAI } from '@google/genai'

const ai = new GoogleGenAI({
  apiKey: 'AIzaSyA9Nb_htPdCgp3Y21a2Bq2meinCn2UvIvw',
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
    console.log('response.text', response.text)

    return response.text
  } catch (error) {
    console.error('API Error:', error)
    return 'Error: Could not fetch data. Please check your connection.'
  }
}
