# word_handler.py
import os
from docx import Document
from docx.enum.text import WD_COLOR_INDEX
from config import DOC_FILE

def init_document():
    if os.path.exists(DOC_FILE):
        return Document(DOC_FILE)
    doc = Document()
    doc.add_heading("Highlighted Vocabulary Notes", 0)
    doc.save(DOC_FILE)
    return Document(DOC_FILE)

def get_next_sentence_number(doc):
    # find last numbered paragraph - but simpler: paragraphs count + 1
    # (we append only numbered paragraphs)
    count = 0
    for p in doc.paragraphs:
        text = p.text.strip()
        if text and text[0].isdigit():
            count += 1
    return count + 1

def append_sentence(doc, number, sentence, highlight_words):
    para = doc.add_paragraph(f"{number}. ")
    for token in sentence.split():
        clean = token.strip(",.?!").lower()
        run = para.add_run(token + " ")
        if clean in highlight_words:
            run.bold = True
            try:
                run.font.highlight_color = WD_COLOR_INDEX.YELLOW
            except Exception:
                pass

def save_document(doc):
    doc.save(DOC_FILE)
