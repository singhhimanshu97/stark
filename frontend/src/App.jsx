import { useEffect, useMemo, useState } from 'react';

const API_BASE = 'http://localhost:4000/api';

const initialModelConfig = {
  provider: 'openai',
  apiKey: '',
  model: '',
  baseURL: ''
};

export default function App() {
  const [structure, setStructure] = useState(null);
  const [selectedClass, setSelectedClass] = useState('class-1');
  const [selectedSubject, setSelectedSubject] = useState('science');
  const [selectedChapter, setSelectedChapter] = useState('chapter-1');

  const [modelConfig, setModelConfig] = useState(initialModelConfig);
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetch(`${API_BASE}/structure`)
      .then((res) => res.json())
      .then(setStructure)
      .catch(() => setMessage('Could not load class/subject/chapter structure.'));
  }, []);

  const subjects = useMemo(() => {
    if (!structure) return [];
    return Object.keys(structure[selectedClass] || {});
  }, [structure, selectedClass]);

  const chapters = useMemo(() => {
    if (!structure) return [];
    return Object.keys(structure[selectedClass]?.[selectedSubject] || {});
  }, [structure, selectedClass, selectedSubject]);

  const activeChapterMeta = structure?.[selectedClass]?.[selectedSubject]?.[selectedChapter];

  useEffect(() => {
    if (!subjects.includes(selectedSubject) && subjects.length) {
      setSelectedSubject(subjects[0]);
    }
  }, [subjects, selectedSubject]);

  useEffect(() => {
    if (!chapters.includes(selectedChapter) && chapters.length) {
      setSelectedChapter(chapters[0]);
    }
  }, [chapters, selectedChapter]);

  async function uploadPdf(file) {
    setMessage('');
    const form = new FormData();
    form.append('pdf', file);

    const res = await fetch(
      `${API_BASE}/chapters/${selectedClass}/${selectedSubject}/${selectedChapter}/upload`,
      { method: 'POST', body: form }
    );

    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Upload failed');

    const refreshed = await fetch(`${API_BASE}/structure`).then((r) => r.json());
    setStructure(refreshed);
    setMessage('PDF uploaded successfully.');
  }

  async function generate(markType) {
    setLoading(true);
    setQuestions([]);
    setMessage('');

    try {
      const res = await fetch(`${API_BASE}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          classId: selectedClass,
          subject: selectedSubject,
          chapterId: selectedChapter,
          markType,
          ...modelConfig
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Generation failed.');

      setQuestions(data.questions || []);
      setMessage(`Generated ${data.questions?.length || 0} questions.`);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  }

  if (!structure) {
    return <div className="page">Loading...</div>;
  }

  return (
    <div className="page">
      <h1>School Question Generator</h1>
      <p className="sub">Class → Subject → Chapter → Upload PDF → Generate 1-mark/2-mark questions</p>

      <section className="card grid-3">
        <label>
          Class
          <select value={selectedClass} onChange={(e) => setSelectedClass(e.target.value)}>
            {Object.keys(structure).map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          Subject
          <select value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)}>
            {subjects.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>

        <label>
          Chapter
          <select value={selectedChapter} onChange={(e) => setSelectedChapter(e.target.value)}>
            {chapters.map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>
        </label>
      </section>

      <section className="card">
        <h2>Chapter PDF</h2>
        <p>
          Current file: <strong>{activeChapterMeta?.fileName || 'No PDF uploaded yet'}</strong>
        </p>
        <input
          type="file"
          accept="application/pdf"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) uploadPdf(file);
          }}
        />
      </section>

      <section className="card grid-2">
        <label>
          Provider
          <select
            value={modelConfig.provider}
            onChange={(e) => setModelConfig((p) => ({ ...p, provider: e.target.value }))}
          >
            <option value="openai">ChatGPT (OpenAI)</option>
            <option value="gemini">Gemini</option>
            <option value="ollama">Local open-source model (Ollama)</option>
            <option value="custom-openai">Any OpenAI-compatible endpoint</option>
          </select>
        </label>

        <label>
          API Key (for cloud providers)
          <input
            placeholder="Paste API key"
            value={modelConfig.apiKey}
            onChange={(e) => setModelConfig((p) => ({ ...p, apiKey: e.target.value }))}
          />
        </label>

        <label>
          Model Name
          <input
            placeholder="gpt-4o-mini / gemini-1.5-flash / llama3.1"
            value={modelConfig.model}
            onChange={(e) => setModelConfig((p) => ({ ...p, model: e.target.value }))}
          />
        </label>

        <label>
          Base URL (for local/custom model)
          <input
            placeholder="http://localhost:11434/v1"
            value={modelConfig.baseURL}
            onChange={(e) => setModelConfig((p) => ({ ...p, baseURL: e.target.value }))}
          />
        </label>
      </section>

      <section className="card buttons">
        <button disabled={loading} onClick={() => generate('1 mark')}>
          {loading ? 'Generating...' : '1 Mark Questions'}
        </button>
        <button disabled={loading} onClick={() => generate('2 mark')}>
          {loading ? 'Generating...' : '2 Mark Questions'}
        </button>
      </section>

      {message && <p className="message">{message}</p>}

      <section className="card">
        <h2>Generated Questions</h2>
        {questions.length === 0 ? (
          <p>No questions generated yet.</p>
        ) : (
          <ol>
            {questions.map((q, i) => (
              <li key={`${q}-${i}`}>{q}</li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}
