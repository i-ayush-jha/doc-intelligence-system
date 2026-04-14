import pandas as pd


def parse_excel(file_path: str):
    sheets = pd.read_excel(file_path, sheet_name=None)
    sheet_texts = []

    for sheet_name, df in sheets.items():
        df = df.fillna("")
        rows = []
        rows.append(f"Sheet: {sheet_name}")
        rows.append("Columns: " + ", ".join([str(col) for col in df.columns]))

        for _, row in df.iterrows():
            row_text = " | ".join([str(cell) for cell in row.tolist()])
            rows.append(row_text)

        sheet_text = "\n".join(rows)
        sheet_texts.append(sheet_text)

    full_text = "\n\n".join(sheet_texts)

    return {
        "type": "excel",
        "content": full_text,
        "pages": [{"page_number": 1, "text": full_text}]
    }