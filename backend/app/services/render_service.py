def build_mermaid_flowchart(visual_data: dict) -> str:
    nodes = visual_data.get("nodes", [])
    edges = visual_data.get("edges", [])

    lines = ["flowchart TD"]

    unique_nodes = {}
    for index, node in enumerate(nodes):
        node_id = f"N{index}"
        unique_nodes[node] = node_id
        safe_label = str(node).replace('"', "'")
        lines.append(f'    {node_id}["{safe_label}"]')

    for edge in edges:
        from_node = edge.get("from", "")
        to_node = edge.get("to", "")
        label = edge.get("label", "")

        if from_node in unique_nodes and to_node in unique_nodes:
            from_id = unique_nodes[from_node]
            to_id = unique_nodes[to_node]
            safe_label = str(label).replace('"', "'")
            lines.append(f'    {from_id} -->|"{safe_label}"| {to_id}')

    return "\n".join(lines)


def build_mermaid_mindmap(visual_data: dict) -> str:
    topic = visual_data.get("topic", "Topic")
    nodes = visual_data.get("nodes", [])

    lines = ["mindmap", f"  root(({topic}))"]

    for node in nodes:
        safe_label = str(node).replace('"', "'")
        lines.append(f"    {safe_label}")

    return "\n".join(lines)


def build_chart_payload(visual_data: dict) -> dict:
    chart_data = visual_data.get("chart_data", {})
    labels = chart_data.get("labels", [])
    values = chart_data.get("values", [])

    return {
        "labels": labels,
        "values": values
    }


def render_visual_output(visual_data: dict) -> dict:
    recommended_visual = visual_data.get("recommended_visual", "flowchart")

    response = {
        "recommended_visual": recommended_visual,
        "title": visual_data.get("title", ""),
        "summary": visual_data.get("summary", ""),
        "mermaid": "",
        "chart_payload": {},
        "table": visual_data.get("table", {}),
        "timeline": visual_data.get("timeline", [])
    }

    if recommended_visual in ["flowchart", "timeline", "knowledge_graph"]:
        response["mermaid"] = build_mermaid_flowchart(visual_data)

    elif recommended_visual == "mindmap":
        response["mermaid"] = build_mermaid_mindmap(visual_data)

    elif recommended_visual in ["bar_chart", "line_chart"]:
        response["chart_payload"] = build_chart_payload(visual_data)

    else:
        response["chart_payload"] = build_chart_payload(visual_data)

    return response