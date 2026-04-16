"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";
import MermaidDiagram from "../components/MermaidDiagram";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://127.0.0.1:8000";

function FadeCard({ title, children }) {
  return (
    <motion.section
      className="card"
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      <h2>{title}</h2>
      {children}
    </motion.section>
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

  if (!parsed) {
    return (
      <div className="resultBox">
        <p>{typeof data.summary === "string" ? data.summary : JSON.stringify(data.summary, null, 2)}</p>
        <SourceChips sources={data.sources} />
      </div>
    );
  }

  return (
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{parsed.title}</h3>
      <p>{parsed.overview}</p>

      <div className="gridTwo">
        <div className="subCard">
          <h4>Key Points</h4>
          <ul>{(parsed.key_points || []).map((point, i) => <li key={i}>{point}</li>)}</ul>
        </div>
        <div className="subCard">
          <h4>Action Items</h4>
          <ul>{(parsed.action_items || []).map((item, i) => <li key={i}>{item}</li>)}</ul>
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
    </motion.div>
  );
}

function ChatView({ data }) {
  if (!data) return null;

  return (
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{data.answer_title || "Answer"}</h3>
      <p>{data.direct_answer || data.answer}</p>

      {data.supporting_points?.length ? (
        <div className="subCard">
          <h4>Supporting Points</h4>
          <ul>{data.supporting_points.map((p, i) => <li key={i}>{p}</li>)}</ul>
        </div>
      ) : null}

      {data.important_terms?.length ? (
        <div className="subCard">
          <h4>Important Terms</h4>
          <ul>{data.important_terms.map((term, i) => <li key={i}>{term}</li>)}</ul>
        </div>
      ) : null}

      <SourceChips sources={data.sources} />
    </motion.div>
  );
}

function InteractiveQuizView({ data }) {
  const quiz = data?.quiz;
  const questions = quiz?.questions || [];

  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  useEffect(() => {
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(0);
  }, [quiz]);

  if (!quiz) return null;

  const handleOptionSelect = (questionIndex, option) => {
    if (submitted) return;

    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: option,
    }));
  };

  const handleSubmitQuiz = () => {
    let currentScore = 0;

    questions.forEach((q, index) => {
      if (selectedAnswers[index] === q.correct_answer) {
        currentScore += 1;
      }
    });

    setScore(currentScore);
    setSubmitted(true);
  };

  const handleRetryQuiz = () => {
    setSelectedAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const answeredCount = Object.keys(selectedAnswers).length;
  const totalQuestions = questions.length;
  const percentage = totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0;

  return (
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{quiz.topic || "Interactive Quiz"}</h3>
      <p className="muted">Difficulty: {quiz.difficulty || "N/A"}</p>

      {submitted ? (
        <div className="quizScoreBox">
          <h4>Your Score</h4>
          <p className="quizScoreText">
            {score} / {totalQuestions} ({percentage}%)
          </p>
          <button onClick={handleRetryQuiz}>Retry Quiz</button>
        </div>
      ) : (
        <div className="quizProgressBox">
          Answered: {answeredCount} / {totalQuestions}
        </div>
      )}

      <div className="stack">
        {questions.map((q, index) => {
          const selected = selectedAnswers[index];
          const correct = q.correct_answer;

          return (
            <motion.div
              key={index}
              className="subCard"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: index * 0.04 }}
            >
              <h4>Q{index + 1}. {q.question}</h4>

              <div className="quizOptionsWrap">
                {(q.options || []).map((opt, i) => {
                  const isSelected = selected === opt;
                  const isCorrect = opt === correct;
                  const isWrongSelected = submitted && isSelected && opt !== correct;

                  let optionClass = "quizOption";

                  if (isSelected) optionClass += " selectedOption";
                  if (submitted && isCorrect) optionClass += " correctOption";
                  if (isWrongSelected) optionClass += " wrongOption";

                  return (
                    <button
                      key={i}
                      type="button"
                      className={optionClass}
                      onClick={() => handleOptionSelect(index, opt)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {submitted ? (
                <div className="quizFeedback">
                  <p>
                    <strong>Correct Answer:</strong> {q.correct_answer}
                  </p>
                  <p>
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                  <p className="muted">
                    <strong>Source:</strong> {q.source}
                  </p>
                </div>
              ) : null}
            </motion.div>
          );
        })}
      </div>

      {!submitted && questions.length > 0 ? (
        <div className="buttonRow" style={{ marginTop: "16px" }}>
          <button onClick={handleSubmitQuiz}>Submit Quiz</button>
          <button onClick={handleRetryQuiz}>Reset Answers</button>
        </div>
      ) : null}

      <SourceChips sources={data.sources} />
    </motion.div>
  );
}

function ChartRenderer({ visual }) {
  const chart = visual?.chart_payload || {};
  const labels = chart.labels || [];
  const values = chart.values || [];

  if (!labels.length || !values.length) return null;

  const chartData = labels.map((label, i) => ({
    name: label,
    value: values[i] ?? 0,
  }));

  if (visual.recommended_visual === "line_chart") {
    return (
      <div className="chartBox">
        <ResponsiveContainer width="100%" height={320}>
          <LineChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="value" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="chartBox">
      <ResponsiveContainer width="100%" height={320}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend />
          <Bar dataKey="value" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

function VisualView({ data }) {
  if (!data?.rendered_visual && !data?.visuals) return null;

  const visual = data.rendered_visual || data.visuals || {};
  const timeline = visual.timeline || [];
  const mermaid = visual.mermaid || "";
  const showMermaid = ["flowchart", "mindmap", "knowledge_graph"].includes(visual.recommended_visual);

  return (
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{visual.title || "Visual Insight"}</h3>
      <p>{visual.summary}</p>

      <div className="infoStrip">
        <span className="chip strongChip">Recommended: {visual.recommended_visual}</span>
      </div>

      {showMermaid && mermaid ? (
        <div className="subCard">
          <h4>Diagram</h4>
          <MermaidDiagram chart={mermaid} />
        </div>
      ) : null}

      {["bar_chart", "line_chart"].includes(visual.recommended_visual) ? (
        <ChartRenderer visual={visual} />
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

      {visual.table?.headers?.length ? (
        <div className="subCard">
          <h4>Comparison Table</h4>
          <div className="tableWrap">
            <table>
              <thead>
                <tr>{visual.table.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {(visual.table.rows || []).map((row, i) => (
                  <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      <SourceChips sources={data.sources} />
    </motion.div>
  );
}

function StoryboardView({ data }) {
  const storyboard = data?.storyboard;
  if (!storyboard) return null;

  const scenes = storyboard.scenes || [];

  if (!scenes.length) {
    return (
      <div className="resultBox">
        <h3>{storyboard.title || "Storyboard"}</h3>
        <p>No scenes generated yet.</p>
        <SourceChips sources={data.sources} />
      </div>
    );
  }

  return (
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{storyboard.title}</h3>
      <div className="stack">
        {scenes.map((scene, i) => (
          <motion.div
            key={i}
            className="subCard"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.28, delay: i * 0.04 }}
          >
            <h4>Scene {scene.scene_number}: {scene.scene_title}</h4>
            <p><strong>On-screen:</strong> {scene.on_screen_text}</p>
            <p><strong>Narration:</strong> {scene.narration}</p>
            <p><strong>Visual:</strong> {scene.visual_suggestion}</p>
            <p className="muted"><strong>Source:</strong> {scene.source}</p>
          </motion.div>
        ))}
      </div>
      <SourceChips sources={data.sources} />
    </motion.div>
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
    <motion.div className="resultBox" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <h3>{videoPackage.title}</h3>
      <p><strong>Hook:</strong> {videoPackage.hook}</p>

      <motion.div
        className="videoStage"
        key={sceneIndex}
        initial={{ opacity: 0.35, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.35 }}
      >
        <div className="videoBadge">
          Scene {currentScene.scene_number} / {scenes.length}
        </div>
        <h2>{currentScene.headline}</h2>
        <ul>{(currentScene.bullets || []).map((b, i) => <li key={i}>{b}</li>)}</ul>
        <p className="videoNarration">{currentScene.narration}</p>
        <p className="muted">Source: {currentScene.source}</p>
      </motion.div>

      <div className="buttonRow">
        <button onClick={() => { setSceneIndex(0); setPlaying(true); }}>Play</button>
        <button onClick={() => { setPlaying(false); window.speechSynthesis?.cancel(); }}>Pause</button>
        <button onClick={() => { setPlaying(false); setSceneIndex((s) => Math.max(0, s - 1)); window.speechSynthesis?.cancel(); }}>Previous</button>
        <button onClick={() => { setPlaying(false); setSceneIndex((s) => Math.min(scenes.length - 1, s + 1)); window.speechSynthesis?.cancel(); }}>Next</button>
      </div>
    </motion.div>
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
    setProcessedResult(null);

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
      if (!response.ok) throw new Error(data.detail || data.error || "Request failed.");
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

  const renderMp4 = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/render-video", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          topic: videoTopic,
          top_k: 8,
          document_name: docName || null,
          style: videoStyle,
          target_duration_sec: 90,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "MP4 render failed.");
      }

      const blob = await response.blob();
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "document_video.mp4";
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
        Attractive GenAI workspace for document chat, summary, quiz, visuals, storyboard, and document-to-video generation.
      </p>

      {error ? <div className="errorBox">{error}</div> : null}
      {loading ? <div className="loadingBox">Working on it...</div> : null}

      <FadeCard title="1. Upload and Process">
        <input type="file" onChange={(e) => setSelectedFile(e.target.files?.[0] || null)} />
        <button onClick={processFile}>Process File</button>
        {processedResult ? <pre className="resultBox">{JSON.stringify(processedResult, null, 2)}</pre> : null}
      </FadeCard>

      <FadeCard title="2. Document Chat">
        <input value={docName} onChange={(e) => setDocName(e.target.value)} placeholder="Document name (optional but recommended)" />
        <textarea value={chatQuestion} onChange={(e) => setChatQuestion(e.target.value)} placeholder="Ask a question..." />
        <button onClick={() => postJson("/chat", { question: chatQuestion, top_k: 4, document_name: docName || null }, setChatResult)}>
          Ask
        </button>
        <ChatView data={chatResult} />
      </FadeCard>

      <FadeCard title="3. Summary">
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
      </FadeCard>

      <FadeCard title="4. Interactive Quiz">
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
        <InteractiveQuizView data={quizResult} />
      </FadeCard>

      <FadeCard title="5. Visuals">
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
      </FadeCard>

      <FadeCard title="6. Storyboard">
        <input value={storyboardTopic} onChange={(e) => setStoryboardTopic(e.target.value)} placeholder="Storyboard topic" />
        <button onClick={() => postJson("/storyboard", { topic: storyboardTopic, top_k: 6, document_name: docName || null }, setStoryboardResult)}>
          Generate Storyboard
        </button>
        <StoryboardView data={storyboardResult} />
      </FadeCard>

      <FadeCard title="7. Document to Video Package">
        <input value={videoTopic} onChange={(e) => setVideoTopic(e.target.value)} placeholder="Video topic" />
        <select value={videoStyle} onChange={(e) => setVideoStyle(e.target.value)}>
          <option value="explainer">Explainer</option>
          <option value="lecture">Lecture</option>
          <option value="revision">Revision</option>
        </select>

        <div className="buttonRow">
          <button onClick={() => postJson("/video-package", { topic: videoTopic, top_k: 8, document_name: docName || null, style: videoStyle, target_duration_sec: 90 }, setVideoResult)}>
            Generate Video Package
          </button>
          <button onClick={renderMp4}>
            Render Real MP4
          </button>
        </div>

        <VideoPlayer videoPackage={videoResult?.video_package} />
        <SourceChips sources={videoResult?.sources || []} />
      </FadeCard>
    </main>
  );
}