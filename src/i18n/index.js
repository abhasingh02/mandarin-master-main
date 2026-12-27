import { ref, watchEffect } from 'vue'
import { Lang } from 'quasar'
import en from 'quasar/lang/en-US'
import zh from 'quasar/lang/zh-CN'
import yue from 'quasar/lang/zh-TW'
import ja from 'quasar/lang/ja'
import ko from 'quasar/lang/ko-KR'
import vi from 'quasar/lang/vi'
import messages from './messages.json'

// Translation columns follow this order. English uses the source text.
export const sinoLanguages = [
  { code: 'zh', name: 'Chinese', native: '中文' },
  { code: 'yue', name: 'Cantonese', native: '粵語' },
  { code: 'ja', name: 'Japanese', native: '日本語' },
  { code: 'ko', name: 'Korean', native: '한국어' },
  { code: 'vi', name: 'Vietnamese', native: 'Tiếng Việt' },
]
export const languages = [...sinoLanguages, { code: 'en', name: 'English', native: 'English' }]
const packs = { en, zh, yue, ja, ko, vi }
const key = 'mandarin-master.locale'
const saved = localStorage.getItem(key)
export const locale = ref(languages.some((l) => l.code === saved) ? saved : 'en')

export function t(source) {
  const index = sinoLanguages.findIndex((l) => l.code === locale.value)
  return messages[source]?.[index] ?? source
}

export function setupLanguage() {
  watchEffect(() => {
    const code = locale.value
    Lang.set(packs[code])
    document.documentElement.lang = code
    localStorage.setItem(key, code)
  })
}
