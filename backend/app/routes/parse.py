from app.services.parser.pdf_parser import parse_pdf
from app.services.parser.docx_parser import parse_docx
from app.services.parser.json_parser import parse_json
from app.services.parser.excel_parser import parse_excel
from app.services.parser.pptx_parser import parse_pptx


def parse_file(file_path: str):
    ext = file_path.split(".")[-1].lower()

    if ext == "pdf":
        return parse_pdf(file_path)
    if ext == "docx":
        return parse_docx(file_path)
    if ext == "json":
        return parse_json(file_path)
    if ext in ["xlsx", "xls"]:
        return parse_excel(file_path)
    if ext in ["pptx", "ppt"]:
        return parse_pptx(file_path)

    raise ValueError("Unsupported file type")