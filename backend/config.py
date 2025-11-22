# config.py
import os

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

EXCEL_FILE = os.path.join(BASE_DIR, "SmartVocabularyNotes.xlsx")
TEMP_EXCEL = os.path.join(BASE_DIR, "SmartVocabularyNotes_temp.xlsx")
DOC_FILE = os.path.join(BASE_DIR, "HighlightedNotes.docx")
SHEET_NAME = "New Words"

# path to uploaded icon (the file you uploaded). We'll serve it via an endpoint.
UPLOADED_ICON_PATH = "/mnt/data/A_flat_design_digital_icon_features_a_bold,_upperc.png"
# (If you move the icon into backend folder, change path accordingly)
