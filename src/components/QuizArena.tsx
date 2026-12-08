import { CheckCircle2, Clock, Flame, HelpCircle, RotateCcw, Sparkles, Trophy, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api } from '../api';
import type { BadgeItem, ModuleItem, QuizQuestion, UserSummary } from '../types';

interface Props {
  modules: ModuleItem[];
  initialModuleId: string;
  onQuizCompleted: (payload: { user: UserSummary; newBadges: BadgeItem[] }) => void;
  onExit: () => void;
}

interface CheckedState {
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export function QuizArena({ modules, initialModuleId, onQuizCompleted, onExit }: Props) {
  const [selectedModuleId, setSelectedModuleId] = useState(initialModuleId || 'mock-ncvt');
  const [phase, setPhase] = useState<'lobby' | 'active' | 'summary'>('lobby');
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, CheckedState>>({});
  const [combo, setCombo] = useState(0);
  const [eliminatedMap, setEliminatedMap] = useState<Record<string, number[]>>({});
  const [hintUsed, setHintUsed] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ score: number; total: number; maxCombo: number; xpEarned: number } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => setElapsedSec((s) => s + 1), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  const startQuiz = async (modId: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getQuiz(modId);
      if (res.questions.length === 0) {
        setError('No questions available in this module yet.');
        return;
      }
      setSelectedModuleId(modId);
      setQuestions(res.questions);
      setCurrentIdx(0);
      setAnswers({});
      setCombo(0);
      setEliminatedMap({});
      setHintUsed(false);
      setElapsedSec(0);
      setResult(null);
      setPhase('active');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load quiz.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialModuleId) {
      startQuiz(initialModuleId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const currentQ = questions[currentIdx];
  const checked = currentQ ? answers[currentQ.id] : undefined;
  const eliminated = currentQ ? eliminatedMap[currentQ.id] || [] : [];

  const handleSelectOption = async (optIndex: number) => {
    if (!currentQ || checked) return;
    try {
      const check = await api.checkAnswer(currentQ.id, optIndex);
      setAnswers((prev) => ({
        ...prev,
        [currentQ.id]: {
          selectedIndex: optIndex,
          correctIndex: check.correctIndex,
          isCorrect: check.isCorrect,
          explanation: check.explanation,
        },
      }));
      if (check.isCorrect) {
        setCombo((c) => c + 1);
      } else {
        setCombo(0);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not verify answer.');
    }
  };

  const handleUseHint = async () => {
    if (!currentQ || hintUsed || checked) return;
    try {
      const res = await api.getHint(currentQ.id);
      setEliminatedMap((prev) => ({ ...prev, [currentQ.id]: res.eliminatedIndices }));
      setHintUsed(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Hint failed.');
    }
  };

  const handleFinish = async () => {
    setLoading(true);
    try {
      const payloadAnswers = questions.map((q) => ({
        questionId: q.id,
        selectedIndex: answers[q.id]?.selectedIndex ?? -1,
      }));
      const res = await api.submitQuiz({
        moduleId: selectedModuleId,
        answers: payloadAnswers,
        durationSeconds: elapsedSec,
      });
      setResult({
        score: res.score,
        total: res.total,
        maxCombo: res.maxCombo,
        xpEarned: res.xpEarned,
      });
      setPhase('summary');
      onQuizCompleted({ user: res.user, newBadges: res.newBadges });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to submit quiz.');
    } finally {
      setLoading(false);
    }
  };

  const multiplier = combo >= 4 ? '2x' : combo >= 2 ? '1.5x' : '1x';
  const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

  if (phase === 'lobby') {
    return (
      <div className="quiz-shell">
        <div className="card">
          <h1 style={{ fontSize: '1.5rem', marginBottom: '0.4rem' }}>COPA Quiz & NCVT Mock Arena</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.1rem' }}>
            Build answer streaks for 1.5x and 2x XP multipliers. Use one 50/50 lifeline per quiz when stuck.
          </p>

          {error && <p role="alert" style={{ color: 'var(--danger)', fontWeight: 600 }}>{error}</p>}

          <div style={{ display: 'grid', gap: '0.75rem' }}>
            <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', background: 'var(--brand-soft)' }}>
              <div>
                <strong style={{ fontSize: '1.05rem', display: 'block' }}>NCVT Full Mock Exam (Mixed Modules)</strong>
                <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                  14 randomized questions across all 7 DGT COPA modules
                </span>
              </div>
              <button type="button" className="btn btn-primary" disabled={loading} onClick={() => startQuiz('mock-ncvt')}>
                <Sparkles size={16} aria-hidden="true" /> Start Mock Exam
              </button>
            </div>

            {modules.map((m) => (
              <div key={m.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
                <div>
                  <strong>{m.code}: {m.title}</strong>
                  <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                    {m.questionCount} questions · Instant explanation & combo XP
                  </div>
                </div>
                <button type="button" className="btn" disabled={loading} onClick={() => startQuiz(m.id)}>
                  Start Quiz
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === 'summary' && result) {
    const pct = Math.round((result.score / Math.max(1, result.total)) * 100);
    return (
      <div className="quiz-shell">
        <div className="card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
          <div className="kpi-icon" style={{ marginInline: 'auto', inlineSize: '4rem', blockSize: '4rem', marginBottom: '0.85rem' }}>
            <Trophy size={32} aria-hidden="true" />
          </div>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.35rem' }}>Quiz Complete!</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Completed in {formatTime(elapsedSec)} · Score: <strong>{result.score} / {result.total} ({pct}%)</strong>
          </p>

          <div className="kpi-grid" style={{ maxInlineSize: '560px', marginInline: 'auto' }}>
            <div className="kpi-card">
              <div className="kpi-icon"><Sparkles size={20} aria-hidden="true" /></div>
              <div>
                <div className="kpi-value">+{result.xpEarned} XP</div>
                <div className="kpi-label">XP Earned</div>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'var(--warn-soft)', color: 'var(--warn)' }}>
                <Flame size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="kpi-value">{result.maxCombo}x</div>
                <div className="kpi-label">Best Combo</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-primary" onClick={() => startQuiz(selectedModuleId)}>
              <RotateCcw size={16} aria-hidden="true" />
              Retry Quiz
            </button>
            <button type="button" className="btn" onClick={() => setPhase('lobby')}>
              Choose Another Module
            </button>
            <button type="button" className="btn" onClick={onExit}>
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) return null;

  const isLast = currentIdx === questions.length - 1;
  const pctDone = Math.round(((currentIdx + (checked ? 1 : 0)) / questions.length) * 100);

  return (
    <div className="quiz-shell">
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.85rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span className="module-code" style={{ margin: 0 }}>
              Question {currentIdx + 1} of {questions.length}
            </span>
            <span className={`pill pill-${currentQ.difficulty}`}>{currentQ.difficulty}</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.55rem' }}>
            <span className="stat-chip streak" aria-live="polite">
              <Flame size={15} aria-hidden="true" />
              {combo} Streak ({multiplier})
            </span>
            <span className="stat-chip">
              <Clock size={15} aria-hidden="true" />
              {formatTime(elapsedSec)}
            </span>
            <button type="button" className="btn btn-sm" onClick={() => setPhase('lobby')}>
              Exit
            </button>
          </div>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-label="Quiz progress"
          aria-valuenow={pctDone}
          aria-valuemin={0}
          aria-valuemax={100}
          style={{ marginBottom: '1.15rem' }}
        >
          <div className="progress-fill" style={{ inlineSize: `${pctDone}%` }} />
        </div>

        <h2 style={{ fontSize: '1.22rem', marginBottom: '0.5rem' }}>{currentQ.prompt}</h2>

        <fieldset className="quiz-option-group">
          <legend className="visually-hidden">Answer choices for question {currentIdx + 1}</legend>
          {currentQ.options.map((opt, idx) => {
            const isEliminated = eliminated.includes(idx);
            const isSelected = checked?.selectedIndex === idx;
            const isCorrectOpt = checked?.correctIndex === idx;
            let cls = 'quiz-option';
            if (checked) cls += ' disabled';
            if (isEliminated) cls += ' eliminated';
            if (checked && isCorrectOpt) cls += ' correct';
            else if (checked && isSelected && !checked.isCorrect) cls += ' wrong';
            else if (isSelected) cls += ' selected';

            return (
              <button
                key={idx}
                type="button"
                className={cls}
                disabled={Boolean(checked) || isEliminated}
                onClick={() => handleSelectOption(idx)}
              >
                <span className="quiz-letter">{String.fromCharCode(65 + idx)}</span>
                <span style={{ textAlign: 'start', flex: 1 }}>{opt}</span>
                {checked && isCorrectOpt && <CheckCircle2 size={20} style={{ color: 'var(--success)' }} aria-label="Correct option" />}
                {checked && isSelected && !checked.isCorrect && <XCircle size={20} style={{ color: 'var(--danger)' }} aria-label="Incorrect option" />}
              </button>
            );
          })}
        </fieldset>

        {checked && (
          <div
            role="status"
            style={{
              padding: '0.9rem 1rem',
              borderRadius: 'var(--radius-md)',
              background: checked.isCorrect ? 'var(--success-soft)' : 'var(--danger-soft)',
              marginBottom: '1rem',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '0.2rem' }}>
              {checked.isCorrect ? 'Correct! Streak continues!' : 'Not quite — review the concept:'}
            </strong>
            <span>{checked.explanation}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
          <button
            type="button"
            className="btn btn-sm"
            disabled={hintUsed || Boolean(checked)}
            onClick={handleUseHint}
          >
            <HelpCircle size={15} aria-hidden="true" />
            {hintUsed ? '50/50 Lifeline Used' : 'Use 50/50 Lifeline'}
          </button>

          {checked && (
            isLast ? (
              <button type="button" className="btn btn-success" disabled={loading} onClick={handleFinish}>
                Finish & Claim XP
              </button>
            ) : (
              <button type="button" className="btn btn-primary" onClick={() => setCurrentIdx((i) => i + 1)}>
                Next Question
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
