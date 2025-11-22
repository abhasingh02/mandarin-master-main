# helpers.py
import re
import os
import subprocess

def clean_word_for_compare(word):
    # remove brackets content if full token, then non-alphanumeric
    w = re.sub(r"[^\w]", "", word)
    return w.lower()

def close_excel_if_open():
    # Windows-friendly; ignore errors on other OS
    try:
        subprocess.call(["taskkill", "/f", "/im", "EXCEL.EXE"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass

def close_word_if_open():
    try:
        subprocess.call(["taskkill", "/f", "/im", "WINWORD.EXE"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    except Exception:
        pass
