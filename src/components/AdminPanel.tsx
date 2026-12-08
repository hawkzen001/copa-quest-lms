import {
  BarChart3,
  BookPlus,
  Download,
  KeyRound,
  PlusCircle,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type { InstructorAnalytics, ModuleItem, QuizQuestion, UserSummary } from '../types';

interface Props {
  modules: ModuleItem[];
  onDataChanged: () => Promise<void>;
  onNotify: (msg: string) => void;
}

type AdminSection = 'overview' | 'students' | 'curriculum' | 'questions';

export function AdminPanel({ modules, onDataChanged, onNotify }: Props) {
  const [section, setSection] = useState<AdminSection>('overview');
  const [analytics, setAnalytics] = useState<InstructorAnalytics | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [filterMod, setFilterMod] = useState<string>('');
  const [studentQuery, setStudentQuery] = useState('');

  // Enroll student form
  const [rollNo, setRollNo] = useState('');
  const [studentName, setStudentName] = useState('');
  const [studentPass, setStudentPass] = useState('student123');
  const [stuError, setStuError] = useState('');

  // Reset password modal
  const [pwdTarget, setPwdTarget] = useState<UserSummary | null>(null);
  const [resetPwdValue, setResetPwdValue] = useState('');
  const pwdDialogRef = useRef<HTMLDialogElement>(null);

  // Confirm delete student modal
  const [deleteTarget, setDeleteTarget] = useState<UserSummary | null>(null);
  const deleteDialogRef = useRef<HTMLDialogElement>(null);

  // New lesson form
  const [lModule, setLModule] = useState(modules[0]?.id || 'mod-1');
  const [lTitle, setLTitle] = useState('');
  const [lDuration, setLDuration] = useState(25);
  const [lXp, setLXp] = useState(40);
  const [lSummary, setLSummary] = useState('');
  const [lHeading, setLHeading] = useState('Core Concepts');
  const [lBody, setLBody] = useState('');
  const [lBullets, setLBullets] = useState('');
  const [lTip, setLTip] = useState('');
  const [lCodeTitle, setLCodeTitle] = useState('');
  const [lCodeLang, setLCodeLang] = useState('python');
  const [lCodeSnippet, setLCodeSnippet] = useState('');
  const [lLabs, setLLabs] = useState('');
  const [lError, setLError] = useState('');

  // New question form
  const [qModule, setQModule] = useState(modules[0]?.id || 'mod-1');
  const [qDiff, setQDiff] = useState<'easy' | 'medium' | 'hard'>('medium');
  const [qPrompt, setQPrompt] = useState('');
  const [opt0, setOpt0] = useState('');
  const [opt1, setOpt1] = useState('');
  const [opt2, setOpt2] = useState('');
  const [opt3, setOpt3] = useState('');
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState('');
  const [qError, setQError] = useState('');

  const loadAdminData = async () => {
    const [a, qs] = await Promise.all([
      api.getAdminOverview(),
      api.getAllQuestions(filterMod || undefined),
    ]);
    setAnalytics(a);
    setQuestions(qs);
  };

  useEffect(() => {
    loadAdminData().catch((err) => {
      onNotify(err instanceof Error ? err.message : 'Failed to load admin data.');
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterMod]);

  useEffect(() => {
    const el = pwdDialogRef.current;
    if (!el) return;
    if (pwdTarget && !el.open) el.showModal();
    else if (!pwdTarget && el.open) el.close();
  }, [pwdTarget]);

  useEffect(() => {
    const el = deleteDialogRef.current;
    if (!el) return;
    if (deleteTarget && !el.open) el.showModal();
    else if (!deleteTarget && el.open) el.close();
  }, [deleteTarget]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStuError('');
    try {
      const created = await api.createStudent({ rollNo, name: studentName, password: studentPass });
      setRollNo('');
      setStudentName('');
      setStudentPass('student123');
      onNotify(`Enrolled ${created.name} (${created.rollNo})`);
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      setStuError(err instanceof Error ? err.message : 'Failed to enroll student.');
    }
  };

  const handleToggleActive = async (stu: UserSummary) => {
    try {
      await api.updateStudent(stu.id, { isActive: !stu.isActive });
      onNotify(`${stu.name} is now ${!stu.isActive ? 'Active' : 'Disabled'}.`);
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update status.');
    }
  };

  const handleSaveResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pwdTarget) return;
    try {
      await api.updateStudent(pwdTarget.id, { newPassword: resetPwdValue });
      onNotify(`Password updated for ${pwdTarget.name}`);
      setPwdTarget(null);
      setResetPwdValue('');
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Password reset failed.');
    }
  };

  const handleResetProgress = async (stu: UserSummary) => {
    try {
      await api.resetStudentProgress(stu.id);
      onNotify(`Reset XP and progress for ${stu.name}`);
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Reset progress failed.');
    }
  };

  const handleConfirmDeleteStudent = async () => {
    if (!deleteTarget) return;
    try {
      await api.deleteStudent(deleteTarget.id);
      onNotify(`Removed student ${deleteTarget.name}`);
      setDeleteTarget(null);
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Delete student failed.');
    }
  };

  const handleExportCsv = () => {
    if (!analytics) return;
    const headers = ['Roll No', 'Name', 'Status', 'Level', 'Rank', 'XP', 'Lessons Done', 'Accuracy (%)', 'Streak (Days)'];
    const rows = analytics.students.map((s) => [
      s.rollNo,
      `"${s.name.replace(/"/g, '""')}"`,
      s.isActive ? 'Active' : 'Disabled',
      s.rank.level,
      `"${s.rank.title}"`,
      s.xp,
      s.lessonsDone,
      s.accuracy,
      s.streakDays,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `copa-gradebook-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Gradebook CSV exported!');
  };

  const handleAddLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    setLError('');
    try {
      await api.createLesson({
        moduleId: lModule,
        title: lTitle,
        durationMinutes: lDuration,
        xpReward: lXp,
        summary: lSummary,
        heading: lHeading,
        body: lBody,
        bullets: lBullets,
        tip: lTip,
        codeTitle: lCodeTitle,
        codeLanguage: lCodeLang,
        codeSnippet: lCodeSnippet,
        labChecklist: lLabs,
      });
      setLTitle('');
      setLSummary('');
      setLBody('');
      setLBullets('');
      setLTip('');
      setLCodeTitle('');
      setLCodeSnippet('');
      setLLabs('');
      onNotify('New study lesson published to module!');
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      setLError(err instanceof Error ? err.message : 'Failed to create lesson.');
    }
  };

  const handleDeleteLesson = async (lessonId: string) => {
    try {
      await api.deleteLesson(lessonId);
      onNotify('Custom lesson deleted.');
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not delete lesson.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError('');
    try {
      await api.createQuestion({
        moduleId: qModule,
        difficulty: qDiff,
        prompt: qPrompt,
        options: [opt0, opt1, opt2, opt3],
        correctIndex: correctIdx,
        explanation,
      });
      setQPrompt('');
      setOpt0('');
      setOpt1('');
      setOpt2('');
      setOpt3('');
      setExplanation('');
      onNotify('New quiz question added!');
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      setQError(err instanceof Error ? err.message : 'Failed to add question.');
    }
  };

  const handleDeleteQuestion = async (id: string) => {
    try {
      await api.deleteQuestion(id);
      onNotify('Question removed.');
      await Promise.all([loadAdminData(), onDataChanged()]);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not delete question.');
    }
  };

  const filteredStudents = (analytics?.students || []).filter((s) => {
    const q = studentQuery.trim().toLowerCase();
    if (!q) return true;
    return s.name.toLowerCase().includes(q) || s.rollNo.toLowerCase().includes(q);
  });

  return (
    <div style={{ display: 'grid', gap: '1.25rem' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <span className="module-code">Faculty Admin Panel</span>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>COPA Administration &amp; Studio</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: 0 }}>
            Manage student accounts, publish new study lessons, maintain quiz banks, and export batch grades.
          </p>
        </div>
        <button type="button" className="btn btn-primary btn-sm" onClick={handleExportCsv} disabled={!analytics}>
          <Download size={16} aria-hidden="true" />
          Export Gradebook CSV
        </button>
      </header>

      <div role="tablist" aria-label="Admin sections" className="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={section === 'overview'}
          className="tab-btn"
          onClick={() => setSection('overview')}
        >
          <BarChart3 size={16} aria-hidden="true" />
          Overview &amp; Analytics
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'students'}
          className="tab-btn"
          onClick={() => setSection('students')}
        >
          <Users size={16} aria-hidden="true" />
          Students ({analytics?.summary.studentCount ?? 0})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'curriculum'}
          className="tab-btn"
          onClick={() => setSection('curriculum')}
        >
          <BookPlus size={16} aria-hidden="true" />
          Curriculum &amp; Lessons
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={section === 'questions'}
          className="tab-btn"
          onClick={() => setSection('questions')}
        >
          <PlusCircle size={16} aria-hidden="true" />
          Question Bank ({analytics?.summary.totalQuestions ?? 0})
        </button>
      </div>

      {section === 'overview' && analytics && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <section className="kpi-grid" aria-label="Class summary metrics">
            <div className="kpi-card">
              <div className="kpi-icon"><Users size={20} aria-hidden="true" /></div>
              <div>
                <div className="kpi-value">{analytics.summary.activeStudents} / {analytics.summary.studentCount}</div>
                <div className="kpi-label">Active Students</div>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon"><BookPlus size={20} aria-hidden="true" /></div>
              <div>
                <div className="kpi-value">{analytics.summary.totalLessons}</div>
                <div className="kpi-label">Total Study Lessons</div>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon"><PlusCircle size={20} aria-hidden="true" /></div>
              <div>
                <div className="kpi-value">{analytics.summary.totalQuestions}</div>
                <div className="kpi-label">Quiz Question Bank</div>
              </div>
            </div>
            <div className="kpi-card">
              <div className="kpi-icon" style={{ background: 'var(--success-soft)', color: 'var(--success)' }}>
                <BarChart3 size={20} aria-hidden="true" />
              </div>
              <div>
                <div className="kpi-value">{analytics.summary.avgBatchAccuracy}%</div>
                <div className="kpi-label">Batch Avg Quiz Score ({analytics.summary.totalAttempts} runs)</div>
              </div>
            </div>
          </section>

          <div tabIndex={0} role="region" aria-labelledby="mod-stats-caption" className="table-wrapper">
            <table className="data-table">
              <caption id="mod-stats-caption">COPA Syllabus Coverage &amp; Quiz Performance</caption>
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Module</th>
                  <th scope="col">Lessons</th>
                  <th scope="col">Questions</th>
                  <th scope="col">Attempts</th>
                  <th scope="col">Avg Score</th>
                </tr>
              </thead>
              <tbody>
                {analytics.moduleStats.map((ms) => (
                  <tr key={ms.id}>
                    <td data-label="Code"><strong>{ms.code}</strong></td>
                    <th scope="row">{ms.title}</th>
                    <td data-label="Lessons">{ms.lesson_count}</td>
                    <td data-label="Questions">{ms.question_count}</td>
                    <td data-label="Attempts">{ms.attempt_count}</td>
                    <td data-label="Avg Score">{ms.avg_score !== null ? `${ms.avg_score}%` : 'No attempts'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {section === 'students' && (
        <div style={{ display: 'grid', gap: '1.25rem' }}>
          <section className="card" aria-labelledby="enroll-heading">
            <h2 id="enroll-heading" style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.9rem' }}>
              <UserPlus size={19} aria-hidden="true" />
              Enroll New Student Account
            </h2>
            <form className="form-stack" onSubmit={handleAddStudent}>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div className="field">
                  <label htmlFor="enroll-roll">Roll Number</label>
                  <input
                    id="enroll-roll"
                    type="text"
                    placeholder="COPA-2026-05"
                    autoCorrect="off"
                    autoCapitalize="none"
                    spellCheck={false}
                    value={rollNo}
                    onChange={(e) => setRollNo(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="enroll-name">Student Full Name</label>
                  <input
                    id="enroll-name"
                    type="text"
                    placeholder="Kavita Deshmukh"
                    value={studentName}
                    onChange={(e) => setStudentName(e.target.value)}
                    required
                  />
                </div>
                <div className="field">
                  <label htmlFor="enroll-pass">Initial Password (min 6 chars)</label>
                  <input
                    id="enroll-pass"
                    type="text"
                    minLength={6}
                    value={studentPass}
                    onChange={(e) => setStudentPass(e.target.value)}
                    required
                  />
                </div>
              </div>
              {stuError && <p role="alert" style={{ color: 'var(--danger)', margin: 0 }}>{stuError}</p>}
              <div>
                <button type="submit" className="btn btn-primary">
                  <UserPlus size={16} aria-hidden="true" />
                  Create Student Login
                </button>
              </div>
            </form>
          </section>

          <section className="card" aria-labelledby="roster-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
              <h2 id="roster-heading" style={{ fontSize: '1.15rem', margin: 0 }}>
                Student Accounts &amp; Progress ({filteredStudents.length})
              </h2>
              <search>
                <div className="field" style={{ minInlineSize: '240px' }}>
                  <label htmlFor="stu-search" className="visually-hidden">Search students by roll number or name</label>
                  <input
                    id="stu-search"
                    type="search"
                    placeholder="Search Roll No or Name..."
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                  />
                </div>
              </search>
            </div>

            <div tabIndex={0} role="region" aria-label="Enrolled students roster" className="table-wrapper">
              <table className="data-table">
                <thead>
                  <tr>
                    <th scope="col">Roll No</th>
                    <th scope="col">Name</th>
                    <th scope="col">Status</th>
                    <th scope="col">XP / Rank</th>
                    <th scope="col">Lessons</th>
                    <th scope="col">Accuracy</th>
                    <th scope="col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredStudents.map((stu) => (
                    <tr key={stu.id}>
                      <td data-label="Roll No"><code>{stu.rollNo}</code></td>
                      <th scope="row">{stu.name}</th>
                      <td data-label="Status">
                        <span className={stu.isActive ? 'pill pill-easy' : 'pill pill-hard'}>
                          {stu.isActive ? 'Active' : 'Disabled'}
                        </span>
                      </td>
                      <td data-label="XP / Rank">{stu.xp} XP · L{stu.rank.level}</td>
                      <td data-label="Lessons">{stu.lessonsDone}</td>
                      <td data-label="Accuracy">{stu.accuracy}%</td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleToggleActive(stu)}
                            title={stu.isActive ? 'Disable login' : 'Enable login'}
                          >
                            {stu.isActive ? <ShieldAlert size={14} aria-hidden="true" /> : <ShieldCheck size={14} aria-hidden="true" />}
                            {stu.isActive ? 'Disable' : 'Enable'}
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => {
                              setPwdTarget(stu);
                              setResetPwdValue('student123');
                            }}
                          >
                            <KeyRound size={14} aria-hidden="true" />
                            Reset Pwd
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={() => handleResetProgress(stu)}
                            aria-label={`Reset progress for ${stu.name}`}
                          >
                            <RotateCcw size={14} aria-hidden="true" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-label={`Delete student ${stu.name}`}
                            onClick={() => setDeleteTarget(stu)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}

      {section === 'curriculum' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card" aria-labelledby="add-lesson-heading">
            <h2 id="add-lesson-heading" style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.9rem' }}>
              <BookPlus size={19} aria-hidden="true" />
              Publish New Study Lesson
            </h2>
            <form className="form-stack" onSubmit={handleAddLesson}>
              <div className="field">
                <label htmlFor="les-mod">Target Module</label>
                <select id="les-mod" value={lModule} onChange={(e) => setLModule(e.target.value)}>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.code}: {m.title}</option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="les-title">Lesson Title</label>
                <input id="les-title" value={lTitle} onChange={(e) => setLTitle(e.target.value)} placeholder="e.g., 1.5 Printer Installation & Device Drivers" required />
              </div>
              <div className="grid-2" style={{ gap: '0.65rem' }}>
                <div className="field">
                  <label htmlFor="les-dur">Duration (minutes)</label>
                  <input id="les-dur" type="number" min={5} value={lDuration} onChange={(e) => setLDuration(Number(e.target.value))} />
                </div>
                <div className="field">
                  <label htmlFor="les-xp">XP Reward</label>
                  <input id="les-xp" type="number" min={10} step={5} value={lXp} onChange={(e) => setLXp(Number(e.target.value))} />
                </div>
              </div>
              <div className="field">
                <label htmlFor="les-sum">Short Summary</label>
                <input id="les-sum" value={lSummary} onChange={(e) => setLSummary(e.target.value)} placeholder="One-sentence learning objective" required />
              </div>
              <div className="field">
                <label htmlFor="les-head">Section Heading</label>
                <input id="les-head" value={lHeading} onChange={(e) => setLHeading(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="les-body">Explanation Paragraph</label>
                <textarea id="les-body" rows={3} value={lBody} onChange={(e) => setLBody(e.target.value)} placeholder="Explain the concept clearly for COPA trainees" />
              </div>
              <div className="field">
                <label htmlFor="les-bullets">Key Bullet Points (one per line)</label>
                <textarea id="les-bullets" rows={3} value={lBullets} onChange={(e) => setLBullets(e.target.value)} placeholder="Point 1&#10;Point 2&#10;Point 3" />
              </div>
              <div className="field">
                <label htmlFor="les-tip">Exam / Lab Tip (optional)</label>
                <input id="les-tip" value={lTip} onChange={(e) => setLTip(e.target.value)} placeholder="Quick tip for NCVT exam" />
              </div>
              <div className="grid-2" style={{ gap: '0.65rem' }}>
                <div className="field">
                  <label htmlFor="les-ctitle">Code/CLI Example Title (optional)</label>
                  <input id="les-ctitle" value={lCodeTitle} onChange={(e) => setLCodeTitle(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="les-clang">Language</label>
                  <select id="les-clang" value={lCodeLang} onChange={(e) => setLCodeLang(e.target.value)}>
                    <option value="powershell">PowerShell</option>
                    <option value="bash">Bash / Linux</option>
                    <option value="python">Python</option>
                    <option value="sql">SQL</option>
                    <option value="html">HTML</option>
                    <option value="text">Plain Text</option>
                  </select>
                </div>
              </div>
              <div className="field">
                <label htmlFor="les-code">Code / Command Snippet (optional)</label>
                <textarea id="les-code" rows={3} value={lCodeSnippet} onChange={(e) => setLCodeSnippet(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="les-labs">Practical Lab Tasks (one per line)</label>
                <textarea id="les-labs" rows={3} value={lLabs} onChange={(e) => setLLabs(e.target.value)} placeholder="Lab step 1&#10;Lab step 2" />
              </div>
              {lError && <p role="alert" style={{ color: 'var(--danger)', margin: 0 }}>{lError}</p>}
              <button type="submit" className="btn btn-primary">Publish Lesson</button>
            </form>
          </section>

          <section className="card" aria-labelledby="cur-list-heading">
            <h2 id="cur-list-heading" style={{ fontSize: '1.15rem', marginBottom: '0.9rem' }}>
              Published Modules &amp; Lessons
            </h2>
            <div style={{ display: 'grid', gap: '0.9rem', maxBlockSize: '760px', overflowY: 'auto' }}>
              {modules.map((m) => (
                <div key={m.id} style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '0.85rem' }}>
                  <span className="module-code">{m.code}</span>
                  <strong style={{ display: 'block', marginBottom: '0.45rem' }}>{m.title}</strong>
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: '0.4rem' }}>
                    {m.lessons.map((l) => (
                      <li key={l.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', paddingBlock: '0.25rem', borderBlockStart: '1px solid var(--border)' }}>
                        <span>
                          {l.title}{' '}
                          <span style={{ color: 'var(--text-muted)' }}>({l.xpReward} XP)</span>
                          {l.createdBy === 'faculty' && <span className="pill pill-easy" style={{ marginInlineStart: '0.4rem' }}>Faculty</span>}
                        </span>
                        {l.createdBy === 'faculty' && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            aria-label={`Delete lesson ${l.title}`}
                            onClick={() => handleDeleteLesson(l.id)}
                          >
                            <Trash2 size={14} aria-hidden="true" />
                          </button>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {section === 'questions' && (
        <div className="grid-2" style={{ alignItems: 'start' }}>
          <section className="card" aria-labelledby="qb-heading">
            <h2 id="qb-heading" style={{ fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.9rem' }}>
              <PlusCircle size={19} aria-hidden="true" />
              Add Quiz Question
            </h2>
            <form className="form-stack" onSubmit={handleAddQuestion}>
              <div className="grid-2" style={{ gap: '0.75rem' }}>
                <div className="field">
                  <label htmlFor="q-mod">Module</label>
                  <select id="q-mod" value={qModule} onChange={(e) => setQModule(e.target.value)}>
                    {modules.map((m) => (
                      <option key={m.id} value={m.id}>{m.code}: {m.title}</option>
                    ))}
                  </select>
                </div>
                <div className="field">
                  <label htmlFor="q-diff">Difficulty</label>
                  <select id="q-diff" value={qDiff} onChange={(e) => setQDiff(e.target.value as 'easy' | 'medium' | 'hard')}>
                    <option value="easy">Easy (+15 XP)</option>
                    <option value="medium">Medium (+20 XP)</option>
                    <option value="hard">Hard (+25 XP)</option>
                  </select>
                </div>
              </div>

              <div className="field">
                <label htmlFor="q-prompt">Question Prompt</label>
                <textarea id="q-prompt" rows={2} value={qPrompt} onChange={(e) => setQPrompt(e.target.value)} required />
              </div>

              <div className="grid-2" style={{ gap: '0.6rem' }}>
                <div className="field">
                  <label htmlFor="q-opt-0">Option A</label>
                  <input id="q-opt-0" value={opt0} onChange={(e) => setOpt0(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="q-opt-1">Option B</label>
                  <input id="q-opt-1" value={opt1} onChange={(e) => setOpt1(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="q-opt-2">Option C</label>
                  <input id="q-opt-2" value={opt2} onChange={(e) => setOpt2(e.target.value)} required />
                </div>
                <div className="field">
                  <label htmlFor="q-opt-3">Option D</label>
                  <input id="q-opt-3" value={opt3} onChange={(e) => setOpt3(e.target.value)} required />
                </div>
              </div>

              <div className="field">
                <label htmlFor="q-correct">Correct Answer</label>
                <select id="q-correct" value={correctIdx} onChange={(e) => setCorrectIdx(Number(e.target.value))}>
                  <option value={0}>Option A</option>
                  <option value={1}>Option B</option>
                  <option value={2}>Option C</option>
                  <option value={3}>Option D</option>
                </select>
              </div>

              <div className="field">
                <label htmlFor="q-exp">Explanation (shown after answer)</label>
                <input id="q-exp" value={explanation} onChange={(e) => setExplanation(e.target.value)} placeholder="Why is this option correct?" />
              </div>

              {qError && <p role="alert" style={{ color: 'var(--danger)', margin: 0 }}>{qError}</p>}
              <button type="submit" className="btn btn-primary">Save Question</button>
            </form>
          </section>

          <section className="card" aria-labelledby="bank-list-heading">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.9rem' }}>
              <h2 id="bank-list-heading" style={{ fontSize: '1.15rem', margin: 0 }}>
                Question Bank ({questions.length})
              </h2>
              <div className="field" style={{ minInlineSize: '210px' }}>
                <label htmlFor="filter-mod" className="visually-hidden">Filter questions by module</label>
                <select id="filter-mod" value={filterMod} onChange={(e) => setFilterMod(e.target.value)}>
                  <option value="">All COPA Modules</option>
                  {modules.map((m) => (
                    <option key={m.id} value={m.id}>{m.code}: {m.title}</option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: 'grid', gap: '0.65rem', maxBlockSize: '560px', overflowY: 'auto' }}>
              {questions.map((q) => (
                <div key={q.id} style={{ padding: '0.8rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', gap: '0.75rem', alignItems: 'flex-start' }}>
                  <div>
                    <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.25rem' }}>
                      <span className="module-code" style={{ margin: 0 }}>{q.moduleId.toUpperCase()}</span>
                      <span className={`pill pill-${q.difficulty}`}>{q.difficulty}</span>
                      {q.createdBy === 'instructor' && <span className="pill pill-easy">Custom</span>}
                    </div>
                    <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{q.prompt}</strong>
                    <span style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                      Answer: {q.options[q.correctIndex ?? 0]}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm"
                    aria-label={`Delete question: ${q.prompt}`}
                    onClick={() => handleDeleteQuestion(q.id)}
                  >
                    <Trash2 size={15} aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Reset Password Dialog */}
      <dialog
        ref={pwdDialogRef}
        className="lms-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="reset-pwd-title"
        onClose={() => setPwdTarget(null)}
      >
        <div className="dialog-header">
          <h1 id="reset-pwd-title" style={{ fontSize: '1.2rem', margin: 0 }}>
            Reset Password: {pwdTarget?.name}
          </h1>
          <form method="dialog">
            <button type="submit" className="btn btn-sm" aria-label="Close dialog">
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
        <form className="form-stack" onSubmit={handleSaveResetPassword}>
          <div className="field">
            <label htmlFor="admin-new-pwd">New Student Password (min 6 characters)</label>
            <input
              id="admin-new-pwd"
              type="text"
              minLength={6}
              value={resetPwdValue}
              onChange={(e) => setResetPwdValue(e.target.value)}
              autoFocus
              required
            />
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
            <button type="button" className="btn" onClick={() => setPwdTarget(null)}>Cancel</button>
            <button type="submit" className="btn btn-primary">Save Password</button>
          </div>
        </form>
      </dialog>

      {/* Confirm Delete Student Dialog */}
      <dialog
        ref={deleteDialogRef}
        className="lms-dialog"
        {...({ closedby: 'any' } as Record<string, string>)}
        aria-labelledby="delete-stu-title"
        onClose={() => setDeleteTarget(null)}
      >
        <div className="dialog-header">
          <h1 id="delete-stu-title" style={{ fontSize: '1.2rem', margin: 0 }}>
            Remove Student Account?
          </h1>
          <form method="dialog">
            <button type="submit" className="btn btn-sm" aria-label="Close dialog">
              <X size={16} aria-hidden="true" />
            </button>
          </form>
        </div>
        <p>
          Permanently remove <strong>{deleteTarget?.name}</strong> (<code>{deleteTarget?.rollNo}</code>) and all their quiz history? This cannot be undone.
        </p>
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
          <button type="button" className="btn" autoFocus onClick={() => setDeleteTarget(null)}>Cancel</button>
          <button type="button" className="btn btn-danger" onClick={handleConfirmDeleteStudent}>Delete Student</button>
        </div>
      </dialog>
    </div>
  );
}
