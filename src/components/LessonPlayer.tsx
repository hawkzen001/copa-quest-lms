import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  Lightbulb,
  Play,
  X,
  ZoomIn,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { LessonVisual, ModuleItem, UserProfile } from '../types';

interface Props {
  moduleItem: ModuleItem;
  activeLessonId: string;
  profile: UserProfile;
  onSelectLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string) => Promise<void>;
  onToggleLab: (labKey: string) => Promise<void>;
  onStartQuiz: (moduleId: string) => void;
  onBack: () => void;
}

export function LessonPlayer({
  moduleItem,
  activeLessonId,
  profile,
  onSelectLesson,
  onCompleteLesson,
  onToggleLab,
  onStartQuiz,
  onBack,
}: Props) {
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [zoomedVisual, setZoomedVisual] = useState<LessonVisual | null>(null);
  const lightboxRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const el = lightboxRef.current;
    if (!el) return;
    if (zoomedVisual && !el.open) el.showModal();
    else if (!zoomedVisual && el.open) el.close();
  }, [zoomedVisual]);

  useEffect(() => {
    const el = lightboxRef.current;
    if (!el) return;
    const onClose = () => {
      el.returnValue = '';
      setZoomedVisual(null);
    };
    el.addEventListener('close', onClose);
    let cleanupPointer = () => {};
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e: PointerEvent) => {
        const r = el.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      const onDown = (e: PointerEvent) => { pressedOutside = outside(e); };
      const onUp = (e: PointerEvent) => { if (pressedOutside && outside(e)) el.close(); };
      el.addEventListener('pointerdown', onDown);
      el.addEventListener('pointerup', onUp);
      cleanupPointer = () => {
        el.removeEventListener('pointerdown', onDown);
        el.removeEventListener('pointerup', onUp);
      };
    }
    return () => {
      el.removeEventListener('close', onClose);
      cleanupPointer();
    };
  }, []);

  const lessons = moduleItem.lessons;
  const activeIdx = Math.max(0, lessons.findIndex((l) => l.id === activeLessonId));
  const lesson = lessons[activeIdx] || lessons[0];

  if (!lesson) {
    return (
      <div className="card">
        <p>No lessons found for this module.</p>
        <button type="button" className="btn" onClick={onBack}>Back to Modules</button>
      </div>
    );
  }

  const isCompleted = profile.completedLessons.includes(lesson.id);
  const completedLabSet = new Set(profile.completedLabs);
  const nextLesson = lessons[activeIdx + 1];

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in restricted context
    }
  };

  const handleComplete = async () => {
    setBusy(true);
    try {
      await onCompleteLesson(lesson.id);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
        <button type="button" className="btn btn-sm" onClick={onBack}>
          <ArrowLeft size={16} aria-hidden="true" />
          All Modules
        </button>
        <button type="button" className="btn btn-primary btn-sm" onClick={() => onStartQuiz(moduleItem.id)}>
          <Play size={15} aria-hidden="true" />
          Take {moduleItem.code} Quiz ({moduleItem.questionCount} Qs)
        </button>
      </div>

      <div className="lesson-layout">
        <aside className="lesson-sidebar" aria-label="Module lessons">
          <span className="module-code">{moduleItem.code}</span>
          <h2 style={{ fontSize: '1.05rem', marginBottom: '0.25rem' }}>{moduleItem.title}</h2>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            {lessons.length} lessons · {moduleItem.nsqfHours} DGT hours
          </p>

          <ul className="lesson-list">
            {lessons.map((item) => {
              const done = profile.completedLessons.includes(item.id);
              const current = item.id === lesson.id;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="lesson-nav-btn"
                    aria-current={current ? 'true' : undefined}
                    onClick={() => onSelectLesson(item.id)}
                  >
                    <span>{item.title}</span>
                    {done && (
                      <CheckCircle2
                        size={17}
                        style={{ color: 'var(--success)', flexShrink: 0 }}
                        aria-label="Completed"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        <article className="card" aria-labelledby="lesson-title">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
            <div>
              <span className="pill pill-easy" style={{ marginBottom: '0.45rem' }}>
                +{lesson.xpReward} XP · {lesson.durationMinutes} min
              </span>
              <h1 id="lesson-title" style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
                {lesson.title}
              </h1>
              <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>{lesson.summary}</p>
            </div>
            {isCompleted && (
              <span className="pill pill-easy">
                <Check size={14} aria-hidden="true" /> Completed
              </span>
            )}
          </div>

          <hr style={{ border: 0, borderTop: '1px solid var(--border)', marginBlock: '1rem' }} />

          {lesson.visuals && lesson.visuals.length > 0 && (
            <section aria-label="Visual study diagrams" style={{ marginBottom: '1.35rem' }}>
              <h2 style={{ fontSize: '1.1rem', marginBottom: '0.5rem' }}>Visual Concept Breakdown</h2>
              <div className="visual-grid">
                {lesson.visuals.map((vis, vIdx) => (
                  <figure key={vIdx} className="study-figure">
                    <button
                      type="button"
                      className="study-figure-btn"
                      onClick={() => setZoomedVisual(vis)}
                      aria-label={`Enlarge diagram: ${vis.title}`}
                    >
                      <img src={vis.src} alt={vis.alt} className="study-figure-img" loading="lazy" />
                    </button>
                    <figcaption className="study-figcaption">
                      <span style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                        <strong>{vis.title}</strong>
                        <ZoomIn size={14} aria-hidden="true" />
                      </span>
                      <span>{vis.caption}</span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {lesson.sections.map((sec, idx) => (
            <section key={idx} style={{ marginBottom: '1.35rem' }}>
              <h2 style={{ fontSize: '1.12rem', marginBottom: '0.45rem' }}>{sec.heading}</h2>
              <p style={{ marginBottom: '0.6rem' }}>{sec.body}</p>
              <ul style={{ paddingInlineStart: '1.25rem', display: 'grid', gap: '0.35rem' }}>
                {sec.bullets.map((b, bIdx) => (
                  <li key={bIdx}>{b}</li>
                ))}
              </ul>

              {sec.table && (
                <div tabIndex={0} role="region" aria-label={sec.table.caption} className="table-wrapper" style={{ marginTop: '0.85rem' }}>
                  <table className="data-table">
                    <caption>{sec.table.caption}</caption>
                    <thead>
                      <tr>
                        {sec.table.headers.map((h, hIdx) => (
                          <th key={hIdx} scope="col">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sec.table.rows.map((row, rIdx) => (
                        <tr key={rIdx}>
                          {row.map((cell, cIdx) =>
                            cIdx === 0 ? (
                              <th key={cIdx} scope="row">{cell}</th>
                            ) : (
                              <td key={cIdx} data-label={sec.table!.headers[cIdx]}>{cell}</td>
                            )
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {sec.tip && (
                <div className="study-tip">
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', marginInlineEnd: '0.4rem' }}>
                    <Lightbulb size={16} style={{ color: 'var(--brand)' }} aria-hidden="true" />
                    Exam & Lab Tip:
                  </strong>
                  <span>{sec.tip}</span>
                </div>
              )}
            </section>
          ))}

          {lesson.codeSample && (
            <div className="code-block-wrap">
              <div className="code-block-header">
                <span>{lesson.codeSample.title} ({lesson.codeSample.language})</span>
                <button
                  type="button"
                  className="btn btn-sm"
                  style={{ background: '#334155', color: '#f8fafc', borderColor: '#475569', minBlockSize: '1.8rem' }}
                  onClick={() => handleCopy(lesson.codeSample!.code)}
                >
                  <Copy size={13} aria-hidden="true" />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
              </div>
              <pre className="code-block-pre">
                <code>{lesson.codeSample.code}</code>
              </pre>
            </div>
          )}

          <div className="lab-checklist">
            <h3 style={{ fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.5rem' }}>
              <ClipboardCheck size={18} aria-hidden="true" />
              Practical Lab Checklist (+10 XP per task)
            </h3>
            {lesson.labChecklist.map((task, idx) => {
              const labKey = `${lesson.id}:${idx}`;
              const checked = completedLabSet.has(labKey);
              return (
                <label key={labKey} className="lab-item">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => onToggleLab(labKey)}
                  />
                  <span style={{ textDecoration: checked ? 'line-through' : 'none', opacity: checked ? 0.78 : 1 }}>
                    {task}
                  </span>
                </label>
              );
            })}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginTop: '1.25rem' }}>
            <button
              type="button"
              className={isCompleted ? 'btn btn-success' : 'btn btn-primary'}
              disabled={busy || isCompleted}
              onClick={handleComplete}
            >
              <CheckCircle2 size={17} aria-hidden="true" />
              {isCompleted ? 'Lesson Completed' : `Mark Lesson Complete (+${lesson.xpReward} XP)`}
            </button>

            <div style={{ display: 'flex', gap: '0.6rem' }}>
              {nextLesson ? (
                <button
                  type="button"
                  className="btn"
                  onClick={() => onSelectLesson(nextLesson.id)}
                >
                  Next Lesson
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => onStartQuiz(moduleItem.id)}
                >
                  Finish Module & Take Quiz
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
              )}
            </div>
          </div>
        </article>
      </div>

      <dialog
        ref={lightboxRef}
        className="lms-dialog lightbox-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="lightbox-title"
      >
        {zoomedVisual && (
          <>
            <div className="dialog-header">
              <h1 id="lightbox-title" style={{ fontSize: '1.15rem', margin: 0 }}>{zoomedVisual.title}</h1>
              <form method="dialog">
                <button type="submit" className="btn btn-sm" aria-label="Close diagram preview">
                  <X size={16} aria-hidden="true" />
                </button>
              </form>
            </div>
            <img
              src={zoomedVisual.src}
              alt={zoomedVisual.alt}
              style={{
                display: 'block',
                inlineSize: '100%',
                maxBlockSize: '72vh',
                objectFit: 'contain',
                background: '#ffffff',
                borderRadius: 'var(--radius-sm)',
              }}
            />
            <p style={{ marginTop: '0.75rem', marginBottom: 0, color: 'var(--text-muted)', fontSize: '0.9rem' }}>
              {zoomedVisual.caption}
            </p>
          </>
        )}
      </dialog>
    </div>
  );
}
