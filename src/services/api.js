import axios from 'axios'

const API = axios.create({
  baseURL: 'http://localhost:8000',
})

export default {
  addSentence(sentence) {
    return API.post('/add-sentence', { sentence })
  },
  searchWord(word) {
    return API.post('/search-word', { word })
  },
  downloadExcel() {
    return API.get('/download/excel', { responseType: 'blob' })
  },
  downloadDoc() {
    return API.get('/download/doc', { responseType: 'blob' })
  },
}
