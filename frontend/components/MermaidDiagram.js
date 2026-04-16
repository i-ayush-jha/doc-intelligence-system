"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
});

export default function MermaidDiagram({ chart }) {
  const containerRef = useRef(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const renderDiagram = async () => {
      if (!chart || !containerRef.current) return;

      try {
        setError("");
        const id = `mermaid-${Date.now()}`;
        const { svg } = await mermaid.render(id, chart);

        if (isMounted && containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (err) {
        if (isMounted) {
          setError("Failed to render diagram.");
          console.error("Mermaid render error:", err);
        }
      }
    };

    renderDiagram();

    return () => {
      isMounted = false;
    };
  }, [chart]);

  if (error) {
    return <div className="errorBox">{error}</div>;
  }

  return <div ref={containerRef} className="mermaidWrap" />;
}