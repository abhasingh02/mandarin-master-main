import express from 'express'
import translate from 'google-translate-api-x'

const app = express()
app.use(express.json())

app.post('/api/translate', async (req, res) => {
  try {
    const { text, from } = req.body
    const to = from === 'zh' ? 'en' : 'zh-CN'

    const result = await translate(text, { from, to })
    res.json({ translatedText: result.text })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Translation failed' })
  }
})

// 🔴 THIS LINE IS THE KEY
const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`)
})
