"use client";

import { useEffect, useMemo, useRef, useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

function SectionCard({ title, children }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

function SourceChips({ sources = [] }) {
  if (!sources?.length) return null;

  return (
    <div className="chipWrap">
      {sources.map((src, index) => (
        <span key={index} className="chip">
          {src.document_name} · {src.source_label || `Page ${src.page_number}`}
        </span>
      ))}
    </div>
  );
}

function SummaryView({ data }) {
  if (!data) return null;

  const parsed = typeof data.summary === "string" ? null : data.summary;
  const content = parsed || data.summary;

  if (!parsed) {
    return (
      <div className="resultBox">
        <p>{typeof content === "string" ? content : JSON.stringify(content, null, 2)}</p>
        <SourceChips sources={data.sources} />
      </div>
    );
  }

  return (
    <div className="resultBox">
      <h3>{parsed.title}</h3>
      <p>{parsed.overview}</p>

      <div className="gridTwo">
        <div className="subCard">
          <h4>Key Points</h4>
          <ul>
            {(parsed.key_points || []).map((point, i) => <li key={i}>{point}</li>)}
          </ul>
        </div>

        <div className="subCard">
          <h4>Action Items</h4>
          <ul>
            {(parsed.action_items || []).map((item, i) => <li key={i}>{item}</li>)}
          </ul>
        </div>
      </div>

      <div className="subCard">
        <h4>Important Terms</h4>
        {(parsed.important_terms || []).map((item, i) => (
          <div key={i} className="termRow">
            <strong>{item.term}</strong>
            <p>{item.meaning}</p>
          </div>
        ))}
      </div>

      <SourceChips sources={data.sources} />
    </div>
  );
}

function QuizView({ data }) {
  if (!data?.quiz) return null;

  const quiz = data.quiz;
  const questions = quiz.questions || [];

  return (
    <div className="resultBox">
      <h3>{quiz.topic || "Quiz"}</h3>
      <p className="muted">Difficulty: {quiz.difficulty || "N/A"}</p>

      <div className="stack">
        {questions.map((q, index) => (
          <div key={index} className="subCard">
            <h4>Q{index + 1}. {q.question}</h4>
            <ul>
              {(q.options || []).map((opt, i) => <li key={i}>{opt}</li>)}
            </ul>
            <p><strong>Correct:</strong> {q.correct_answer}</p>
            <p><strong>Explanation:</strong> {q.explanation}</p>
            <p className="muted"><strong>Source:</strong> {q.source}</p>
          </div>
        ))}
      </div>

      <SourceChips sources={data.sources} />
    </div>
  );
}

function VisualView({ data }) {
  if (!data?.rendered_visual && !data?.visuals) return null;

  const visual = data.rendered_visual || data.visuals || {};
  const timeline = visual.timeline || [];
  const mermaid = visual.mermaid || "";
  const chart = visual.chart_payload || {};

  return (
    <div className="resultBox">
      <h3>{visual.title || "Visual Insight"}</h3>
      <p>{visual.summary}</p>

      {mermaid ? (
        <div className="subCard">
          <h4>Diagram Spec</h4>
          <pre>{mermaid}</pre>
        </div>
      ) : null}

      {timeline.length ? (
        <div className="subCard">
          <h4>Timeline</h4>
          {timeline.map((item, i) => (
            <div key={i} className="timelineItem">
              <strong>Step {item.step}: {item.title}</strong>
              <p>{item.description}</p>
            </div>
          ))}
        </div>
      ) : null}

      {chart.labels?.length ? (
        <div className="subCard">
          <h4>Chart Data</h4>
          <pre>{JSON.stringify(chart, null, 2)}</pre>
        </div>
      ) : null}

      <SourceChips sources={data.sources} />
    </div>
  );
}

function StoryboardView({ data }) {
  const storyboard = data?.storyboard;
  if (!storyboard?.scenes) return null;

  return (
    <div className="resultBox">
      <h3>{storyboard.title}</h3>
      <div className="stack">
        {storyboard.scenes.map((scene, i) => (
          <div key={i} className="subCard">
            <h4>Scene {scene.scene_number}: {scene.scene_title}</h4>
            <p><strong>On-screen:</strong> {scene.on_screen_text}</p>
            <p><strong>Narration:</strong> {scene.narration}</p>
            <p><strong>Visual:</strong> {scene.visual_suggestion}</p>
            <p className="muted"><strong>Source:</strong> {scene.source}</p>
          </div>
        ))}
      </div>
      <SourceChips sources={data.sources} />
    </div>
  );
}

function VideoPlayer({ videoPackage }) {
  const [sceneIndex, setSceneIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timerRef = useRef(null);

  const scenes = videoPackage?.scenes || [];
  const currentScene = scenes[sceneIndex];

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
      window.speechSynthesis?.cancel();
    };
  }, []);

  useEffect(() => {
    if (!playing || !currentScene) return;

    const duration = (currentScene.duration_sec || 10) * 1000;

    if ("speechSynthesis" in window && currentScene.narration) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(currentScene.narration);
      utterance.rate = 1;
      utterance.pitch = 1;
      window.speechSynthesis.speak(utterance);
    }

    timerRef.current = setTimeout(() => {
      setSceneIndex((prev) => {
        if (prev + 1 < scenes.length) return prev + 1;
        setPlaying(false);
        window.speechSynthesis?.cancel();
        return prev;
      });
    }, duration);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [playing, sceneIndex, currentScene, scenes.length]);

  if (!videoPackage?.scenes?.length) return null;

  return (
    <div className="resultBox">
      <h3>{videoPackage.title}</h3>
      <p><strong>Hook:</strong> {videoPackage.hook}</p>

      <div className="videoStage">
        <div className="videoBadge">
          Scene {currentScene.scene_number} / {scenes.length}
        </div>
        <h2>{currentScene.headline}</h2>
        <ul>
          {(currentScene.bullets || []).map((b, i) => <li key={i}>{b}</li>)}
        </ul>
        <p className="videoNarration">{currentScene.narration}</p>
        <p className="muted">Source: {currentScene.source}</p>
      </div>

      <div className="buttonRow">
        <button onClick={() => { setSceneIndex(0); setPlaying(true); }}>Play</button>
        <button onClick={() => { setPlaying(false); window.speechSynthesis?.cancel(); }}>Pause</button>
        <button onClick={() => { setPlaying(false); setSceneIndex((s) => Math.max(0, s - 1)); window.speechSynthesis?.cancel(); }}>Previous</button>
        <button onClick={() => { setPlaying(false); setSceneIndex((s) => Math.min(scenes.length - 1, s + 1)); window.speechSynthesis?.cancel(); }}>Next</button>
      </div>

      <div className="stack">
        {scenes.map((scene, i) => (
          <div key={i} className={`subCard ${i === sceneIndex ? "activeScene" : ""}`}>
            <h4>Scene {scene.scene_number}: {scene.scene_title}</h4>
            <p><strong>Headline:</strong> {scene.headline}</p>
            <p><strong>Bullets:</strong> {(scene.bullets || []).join(" • ")}</p>
            <p><strong>Narration:</strong> {scene.narration}</p>
            <p className="muted"><strong>Source:</strong> {scene.source}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [processedResult, setProcessedResult] = useState(null);

  const [chatQuestion, setChatQuestion] = useState("");
  const [docName, setDocName] = useState("");
  const [chatResult, setChatResult] = useState(null);

  const [summaryTopic, setSummaryTopic] = useState("");
  const [summaryStyle, setSummaryStyle] = useState("detailed");
  const [summaryResult, setSummaryResult] = useState(null);

  const [quizTopic, setQuizTopic] = useState("");
  const [quizDifficulty, setQuizDifficulty] = useState("medium");
  const [quizCount, setQuizCount] = useState(5);
  const [quizResult, setQuizResult] = useState(null);

  const [visualTopic, setVisualTopic] = useState("");
  const [visualType, setVisualType] = useState("flowchart");
  const [visualResult, setVisualResult] = useState(null);

  const [storyboardTopic, setStoryboardTopic] = useState("");
  const [storyboardResult, setStoryboardResult] = useState(null);

  const [videoTopic, setVideoTopic] = useState("");
  const [videoStyle, setVideoStyle] = useState("explainer");
  const [videoResult, setVideoResult] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const processFile = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch(`${API_BASE_URL}/process-file`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Failed to process file.");

      setProcessedResult(data);
      setDocName(selectedFile.name);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const postJson = async (url, body, setter) => {
    setLoading(true);
    setError("");
    setter(null);

    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Request failed.");
      setter(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const exportDoc = async (url, body, fileName) => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}${url}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.detail || "Export failed.");
      }

      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = fileName;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h1 className="title">Doc Intelligence System</h1>
      <p className="subtitle">
        Attractive GenAI workspace for document chat, summary, quiz, visuals, storyboard, and video package generation.
      </p>

      {error ? <div className="errorBox">{error}</div> : null}
      {loading ? <div className="loadingBox">Working on it...</div> : null}

      <SectionCard title="1. Upload and Process">
        <input type="file" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
        <button onClick={processFile}>Process File</button>
        {processedResult ? <pre className="resultBox">{JSON.stringify(processedResult, null, 2)}</pre> : null}
      </SectionCard>

      <SectionCard title="2. Document Chat">
        <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name (optional but recommended)" />
        <textarea value={chatQuestion} onChange={(e) => setChatQuestion(e.target.value)} placeholder="Ask a question..." />
        <button onClick={() => postJson("/chat", { question: chatQuestion, top_k: 4, document_name: docName || null }, setChatResult)}>
          Ask
        </button>
        {chatResult ? (
          <div className="resultBox">
            <h3>{chatResult.answer_title || "Answer"}</h3>
            <p>{chatResult.direct_answer || chatResult.answer}</p>
            {chatResult.supporting_points?.length ? (
              <div className="subCard">
                <h4>Supporting Points</h4>
                <ul>{chatResult.supporting_points.map((p, i) => <li key={i}>{p}</li>)}</ul>
              </div>
            ) : null}
            <SourceChips sources={chatResult.sources} />
          </div>
        ) : null}
      </SectionCard>

      <SectionCard title="3. Summary">
        <input value={summaryTopic} onChange={(e) => setSummaryTopic(e.target.value)} placeholder="Summary topic" />
        <select value={summaryStyle} onChange={(e) => setSummaryStyle(e.target.value)}>
          <option value="detailed">Detailed</option>
          <option value="executive">Executive</option>
          <option value="short">Short</option>
        </select>
        <div className="buttonRow">
          <button onClick={() => postJson("/summary", { topic: summaryTopic, top_k: 6, style: summaryStyle, document_name: docName || null }, setSummaryResult)}>
            Generate Summary
          </button>
          <button onClick={() => exportDoc("/export-summary", { topic: summaryTopic, top_k: 6, style: summaryStyle, document_name: docName || null }, "summary_export.docx")}>
            Export Summary
          </button>
        </div>
        <SummaryView data={summaryResult} />
      </SectionCard>

      <SectionCard title="4. Quiz">
        <input value={quizTopic} onChange={(e) => setQuizTopic(e.target.value)} placeholder="Quiz topic" />
        <input type="number" min="1" max="20" value={quizCount} onChange={(e) => setQuizCount(Number(e.target.value))} />
        <select value={quizDifficulty} onChange={(e) => setQuizDifficulty(e.target.value)}>
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>
        <div className="buttonRow">
          <button onClick={() => postJson("/quiz", { topic: quizTopic, top_k: 6, num_questions: quizCount, difficulty: quizDifficulty, document_name: docName || null }, setQuizResult)}>
            Generate Quiz
          </button>
          <button onClick={() => exportDoc("/export-quiz", { topic: quizTopic, top_k: 6, num_questions: quizCount, difficulty: quizDifficulty, document_name: docName || null }, "quiz_export.docx")}>
            Export Quiz
          </button>
        </div>
        <QuizView data={quizResult} />
      </SectionCard>

      <SectionCard title="5. Visuals">
        <input value={visualTopic} onChange={(e) => setVisualTopic(e.target.value)} placeholder="Visual topic" />
        <select value={visualType} onChange={(e) => setVisualType(e.target.value)}>
          <option value="flowchart">Flowchart</option>
          <option value="mindmap">Mindmap</option>
          <option value="timeline">Timeline</option>
          <option value="bar_chart">Bar Chart</option>
          <option value="line_chart">Line Chart</option>
          <option value="auto">Auto</option>
        </select>
        <div className="buttonRow">
          <button onClick={() => postJson("/visual-render", { topic: visualTopic, top_k: 6, visual_type: visualType, document_name: docName || null }, setVisualResult)}>
            Generate Visual
          </button>
          <button onClick={() => exportDoc("/export-visuals", { topic: visualTopic, top_k: 6, visual_type: visualType, document_name: docName || null }, "visuals_export.docx")}>
            Export Visual
          </button>
        </div>
        <VisualView data={visualResult} />
      </SectionCard>

      <SectionCard title="6. Storyboard">
        <input value={storyboardTopic} onChange={(e) => setStoryboardTopic(e.target.value)} placeholder="Storyboard topic" />
        <button onClick={() => postJson("/storyboard", { topic: storyboardTopic, top_k: 6, document_name: docName || null }, setStoryboardResult)}>
          Generate Storyboard
        </button>
        <StoryboardView data={storyboardResult} />
      </SectionCard>

      <SectionCard title="7. Document to Video Package">
        <input value={videoTopic} onChange={(e) => setVideoTopic(e.target.value)} placeholder="Video topic" />
        <select value={videoStyle} onChange={(e) => setVideoStyle(e.target.value)}>
          <option value="explainer">Explainer</option>
          <option value="lecture">Lecture</option>
          <option value="revision">Revision</option>
        </select>
        <button onClick={() => postJson("/video-package", { topic: videoTopic, top_k: 8, document_name: docName || null, style: videoStyle, target_duration_sec: 90 }, setVideoResult)}>
          Generate Video Package
        </button>
        <VideoPlayer videoPackage={videoResult?.video_package} />
        <SourceChips sources={videoResult?.sources || []} />
      </SectionCard>
    </main>
  );
}