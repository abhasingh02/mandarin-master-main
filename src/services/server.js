// server.js
import express from 'express'
import translate from 'google-translate-api-x'

const app = express()
app.use(express.json())

app.post('/api/translate', async (req, res) => {
  const { text, from } = req.body

  const to = from === 'zh' ? 'en' : 'zh-CN'

  const result = await translate(text, { from, to })
  res.json({ translatedText: result.text })
})

app.listen(3000)
