"use client";

import { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [processedResult, setProcessedResult] = useState(null);
  const [chatQuestion, setChatQuestion] = useState("");
  const [chatDocumentName, setChatDocumentName] = useState("");
  const [chatResult, setChatResult] = useState(null);

  const [summaryTopic, setSummaryTopic] = useState("");
  const [summaryStyle, setSummaryStyle] = useState("detailed");
  const [summaryDocumentName, setSummaryDocumentName] = useState("");
  const [summaryResult, setSummaryResult] = useState(null);

  const [quizTopic, setQuizTopic] = useState("");
  const [quizDifficulty, setQuizDifficulty] = useState("medium");
  const [quizCount, setQuizCount] = useState(5);
  const [quizDocumentName, setQuizDocumentName] = useState("");
  const [quizResult, setQuizResult] = useState(null);

  const [visualTopic, setVisualTopic] = useState("");
  const [visualType, setVisualType] = useState("flowchart");
  const [visualDocumentName, setVisualDocumentName] = useState("");
  const [visualResult, setVisualResult] = useState(null);

  const [storyboardTopic, setStoryboardTopic] = useState("");
  const [storyboardDocumentName, setStoryboardDocumentName] = useState("");
  const [storyboardResult, setStoryboardResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0] || null);
  };

  const processFile = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setLoading(true);
    setError("");
    setProcessedResult(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_BASE_URL}/process-file`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to process file.");
      }

      setProcessedResult(data);

      if (selectedFile?.name) {
        setChatDocumentName(selectedFile.name);
        setSummaryDocumentName(selectedFile.name);
        setQuizDocumentName(selectedFile.name);
        setVisualDocumentName(selectedFile.name);
        setStoryboardDocumentName(selectedFile.name);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const askQuestion = async () => {
    if (!chatQuestion.trim()) {
      setError("Please enter a question.");
      return;
    }

    setLoading(true);
    setError("");
    setChatResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/chat`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: chatQuestion,
          top_k: 4,
          document_name: chatDocumentName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to get chat response.");
      }

      setChatResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateSummary = async () => {
    if (!summaryTopic.trim()) {
      setError("Please enter a summary topic.");
      return;
    }

    setLoading(true);
    setError("");
    setSummaryResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/summary`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: summaryTopic,
          top_k: 6,
          style: summaryStyle,
          document_name: summaryDocumentName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate summary.");
      }

      setSummaryResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateQuiz = async () => {
    if (!quizTopic.trim()) {
      setError("Please enter a quiz topic.");
      return;
    }

    setLoading(true);
    setError("");
    setQuizResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/quiz`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: quizTopic,
          top_k: 6,
          num_questions: Number(quizCount),
          difficulty: quizDifficulty,
          document_name: quizDocumentName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate quiz.");
      }

      setQuizResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateVisuals = async () => {
    if (!visualTopic.trim()) {
      setError("Please enter a visual topic.");
      return;
    }

    setLoading(true);
    setError("");
    setVisualResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/visual-render`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: visualTopic,
          top_k: 6,
          visual_type: visualType,
          document_name: visualDocumentName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate visuals.");
      }

      setVisualResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateStoryboard = async () => {
    if (!storyboardTopic.trim()) {
      setError("Please enter a storyboard topic.");
      return;
    }

    setLoading(true);
    setError("");
    setStoryboardResult(null);

    try {
      const response = await fetch(`${API_BASE_URL}/storyboard`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: storyboardTopic,
          top_k: 6,
          document_name: storyboardDocumentName || null,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || "Failed to generate storyboard.");
      }

      setStoryboardResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportSummary = async () => {
    const response = await fetch(`${API_BASE_URL}/export-summary`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: summaryTopic,
        top_k: 6,
        style: summaryStyle,
        document_name: summaryDocumentName || null,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Summary export failed.");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "summary_export.docx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportQuiz = async () => {
    const response = await fetch(`${API_BASE_URL}/export-quiz`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: quizTopic,
        top_k: 6,
        num_questions: Number(quizCount),
        difficulty: quizDifficulty,
        document_name: quizDocumentName || null,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Quiz export failed.");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "quiz_export.docx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportVisuals = async () => {
    const response = await fetch(`${API_BASE_URL}/export-visuals`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        topic: visualTopic,
        top_k: 6,
        visual_type: visualType,
        document_name: visualDocumentName || null,
      }),
    });

    if (!response.ok) {
      const data = await response.json();
      throw new Error(data.detail || "Visual export failed.");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "visuals_export.docx";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  return (
    <main className="container">
      <h1 className="title">Doc Intelligence System</h1>
      <p className="subtitle">
        Multi-format GenAI platform for chat, summary, quiz, visuals, and PPT storyboard generation.
      </p>

      {error && <div className="errorBox">{error}</div>}
      {loading && <div className="loadingBox">Processing...</div>}

      <section className="card">
        <h2>1. Upload and Process File</h2>
        <input type="file" onChange={handleFileChange} />
        <button onClick={processFile}>Process File</button>

        {processedResult && (
          <pre className="resultBox">{JSON.stringify(processedResult, null, 2)}</pre>
        )}
      </section>

      <section className="card">
        <h2>2. Chat with Document</h2>
        <input
          type="text"
          placeholder="Document name (optional)"
          value={chatDocumentName}
          onChange={(e) => setChatDocumentName(e.target.value)}
        />
        <textarea
          placeholder="Ask a question from the uploaded document"
          value={chatQuestion}
          onChange={(e) => setChatQuestion(e.target.value)}
        />
        <button onClick={askQuestion}>Ask Question</button>

        {chatResult && (
          <div className="resultBox">
            <h3>Answer</h3>
            <p>{chatResult.answer}</p>
            <h4>Sources</h4>
            <pre>{JSON.stringify(chatResult.sources, null, 2)}</pre>
          </div>
        )}
      </section>

      <section className="card">
        <h2>3. Generate Summary</h2>
        <input
          type="text"
          placeholder="Document name (optional)"
          value={summaryDocumentName}
          onChange={(e) => setSummaryDocumentName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Summary topic"
          value={summaryTopic}
          onChange={(e) => setSummaryTopic(e.target.value)}
        />
        <select value={summaryStyle} onChange={(e) => setSummaryStyle(e.target.value)}>
          <option value="detailed">Detailed</option>
          <option value="executive">Executive</option>
          <option value="short">Short</option>
        </select>
        <div className="buttonRow">
          <button onClick={generateSummary}>Generate Summary</button>
          <button onClick={exportSummary}>Export Summary</button>
        </div>

        {summaryResult && (
          <div className="resultBox">
            <h3>Summary</h3>
            <p>{summaryResult.summary}</p>
            <h4>Sources</h4>
            <pre>{JSON.stringify(summaryResult.sources, null, 2)}</pre>
          </div>
        )}
      </section>

      <section className="card">
        <h2>4. Generate Quiz</h2>
        <input
          type="text"
          placeholder="Document name (optional)"
          value={quizDocumentName}
          onChange={(e) => setQuizDocumentName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Quiz topic"
          value={quizTopic}
          onChange={(e) => setQuizTopic(e.target.value)}
        />
        <input
          type="number"
          min="1"
          max="20"
          value={quizCount}
          onChange={(e) => setQuizCount(e.target.value)}
        />
        <select value={quizDifficulty} onChange={(e) => setQuizDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>

        <div className="buttonRow">
          <button onClick={generateQuiz}>Generate Quiz</button>
          <button onClick={exportQuiz}>Export Quiz</button>
        </div>

        {quizResult && (
          <div className="resultBox">
            <h3>Quiz</h3>
            <pre>{JSON.stringify(quizResult, null, 2)}</pre>
          </div>
        )}
      </section>

      <section className="card">
        <h2>5. Generate Visual Insights</h2>
        <input
          type="text"
          placeholder="Document name (optional)"
          value={visualDocumentName}
          onChange={(e) => setVisualDocumentName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Visual topic"
          value={visualTopic}
          onChange={(e) => setVisualTopic(e.target.value)}
        />
        <select value={visualType} onChange={(e) => setVisualType(e.target.value)}>
          <option value="flowchart">Flowchart</option>
          <option value="mindmap">Mindmap</option>
          <option value="timeline">Timeline</option>
          <option value="bar_chart">Bar Chart</option>
          <option value="line_chart">Line Chart</option>
          <option value="auto">Auto</option>
        </select>

        <div className="buttonRow">
          <button onClick={generateVisuals}>Generate Visuals</button>
          <button onClick={exportVisuals}>Export Visuals</button>
        </div>

        {visualResult && (
          <div className="resultBox">
            <h3>Rendered Visual</h3>
            <pre>{JSON.stringify(visualResult, null, 2)}</pre>
          </div>
        )}
      </section>

      <section className="card">
        <h2>6. PPT Storyboard Generator</h2>
        <input
          type="text"
          placeholder="PPT document name (optional)"
          value={storyboardDocumentName}
          onChange={(e) => setStoryboardDocumentName(e.target.value)}
        />
        <input
          type="text"
          placeholder="Storyboard topic"
          value={storyboardTopic}
          onChange={(e) => setStoryboardTopic(e.target.value)}
        />
        <button onClick={generateStoryboard}>Generate Storyboard</button>

        {storyboardResult && (
          <div className="resultBox">
            <h3>Storyboard</h3>
            <pre>{JSON.stringify(storyboardResult, null, 2)}</pre>
          </div>
        )}
      </section>
    </main>
  );
}