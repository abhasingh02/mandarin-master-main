# main.py
from fastapi import FastAPI
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
import re, os

from helpers import clean_word_for_compare, close_excel_if_open, close_word_if_open
from excel_handler import init_workbook, load_existing_words_set, append_rows_for_sentence, save_workbook_safe
from word_handler import init_document, get_next_sentence_number, append_sentence, save_document
from config import EXCEL_FILE, DOC_FILE, UPLOADED_ICON_PATH

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class SentenceInput(BaseModel):
    sentence: str

class SearchInput(BaseModel):
    word: str

@app.post("/add-sentence")
def add_sentence(data: SentenceInput):
    sentence = data.sentence.strip()
    if not sentence:
        return JSONResponse({"status": "error", "message": "Empty sentence"}, status_code=400)

    close_excel_if_open()
    close_word_if_open()

    wb, ws = init_workbook()
    existing_words = load_existing_words_set(ws)

    cleaned_sentence = re.sub(r"\[.*?\]", "", sentence)
    tokens = re.findall(r"\b[a-zA-Z']+\b", cleaned_sentence)

    new_words = []
    for t in tokens:
        key = clean_word_for_compare(t)
        if key and key not in existing_words:
            new_words.append(t)
            existing_words.add(key)

    append_rows_for_sentence(ws, sentence, new_words)
    save_workbook_safe(wb)

    doc = init_document()
    next_num = get_next_sentence_number(doc)
    highlight_keys = { clean_word_for_compare(w) for w in new_words if clean_word_for_compare(w) }
    append_sentence(doc, next_num, sentence, highlight_keys)
    save_document(doc)

    return {"status": "ok", "new_words": new_words}

@app.post("/search-word")
def search_word(data: SearchInput):
    word = data.word.strip()
    if not word:
        return JSONResponse({"status": "error", "message": "Empty word"}, status_code=400)

    wb, ws = init_workbook()
    search_key = clean_word_for_compare(word)

    for row in ws.iter_rows(min_row=2, values_only=True):
        if row[1] and clean_word_for_compare(str(row[1])) == search_key:
            return {"status":"found", "word": word, "sentence": row[2], "explanation": row[3], "datetime": row[4]}

    return {"status":"not_found", "word": word}

# download endpoints
@app.get("/download/excel")
def download_excel():
    if os.path.exists(EXCEL_FILE):
        return FileResponse(EXCEL_FILE, media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", filename=os.path.basename(EXCEL_FILE))
    return JSONResponse({"error":"Excel not found"}, status_code=404)

@app.get("/download/doc")
def download_doc():
    if os.path.exists(DOC_FILE):
        return FileResponse(DOC_FILE, media_type="application/vnd.openxmlformats-officedocument.wordprocessingml.document", filename=os.path.basename(DOC_FILE))
    return JSONResponse({"error":"Doc not found"}, status_code=404)

@app.get("/download/icon")
def download_icon():
    # serve the uploaded icon file path you supplied
    if os.path.exists(UPLOADED_ICON_PATH):
        return FileResponse(UPLOADED_ICON_PATH, media_type="image/png", filename=os.path.basename(UPLOADED_ICON_PATH))
    return JSONResponse({"error":"Icon not found on server"}, status_code=404)
