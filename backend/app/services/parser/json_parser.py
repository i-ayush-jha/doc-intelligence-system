import json


def flatten_json(data, parent_key=""):
    lines = []

    if isinstance(data, dict):
        for key, value in data.items():
            new_key = f"{parent_key}.{key}" if parent_key else key
            lines.extend(flatten_json(value, new_key))
    elif isinstance(data, list):
        for idx, value in enumerate(data):
            new_key = f"{parent_key}[{idx}]"
            lines.extend(flatten_json(value, new_key))
    else:
        lines.append(f"{parent_key}: {data}")

    return lines


def parse_json(file_path: str):
    with open(file_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    flattened_lines = flatten_json(data)
    full_text = "\n".join(flattened_lines)

    return {
        "type": "json",
        "content": full_text,
        "pages": [{"page_number": 1, "text": full_text}]
    }