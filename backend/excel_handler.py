# excel_handler.py
import os
from openpyxl import Workbook, load_workbook
from datetime import datetime
from config import EXCEL_FILE, TEMP_EXCEL, SHEET_NAME
from dictionary_helper import get_explanation

def init_workbook():
    if os.path.exists(EXCEL_FILE):
        wb = load_workbook(EXCEL_FILE)
        if SHEET_NAME in wb.sheetnames:
            ws = wb[SHEET_NAME]
        else:
            ws = wb.create_sheet(SHEET_NAME)
            ws.append(["No.", "New Words", "Sentence", "Explanation", "Date/Time"])
    else:
        wb = Workbook()
        ws = wb.active
        ws.title = SHEET_NAME
        ws.append(["No.", "New Words", "Sentence", "Explanation", "Date/Time"])
        wb.save(EXCEL_FILE)
    return wb, ws

def load_existing_words_set(ws):
    s = set()
    for row in ws.iter_rows(min_row=2, min_col=2, max_col=2, values_only=True):
        val = row[0]
        if val:
            s.add(str(val).strip().lower())
    return s

def append_rows_for_sentence(ws, sentence, new_words):
    timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    next_no = ws.max_row
    if new_words:
        for w in new_words:
            explanation = get_explanation(w)
            ws.append([next_no, w, sentence, explanation, timestamp])
            next_no += 1
    else:
        ws.append([next_no, "", sentence, "", timestamp])

def save_workbook_safe(wb):
    wb.save(TEMP_EXCEL)
    wb.close()
    if os.path.exists(EXCEL_FILE):
        os.remove(EXCEL_FILE)
    os.replace(TEMP_EXCEL, EXCEL_FILE)
