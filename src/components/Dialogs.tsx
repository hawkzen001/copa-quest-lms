import { Award, KeyRound, LogOut, Monitor, Moon, Sun, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { api } from '../api';
import type { BadgeItem, UserProfile } from '../types';
import { BadgeIcon } from './Icons';

function useDialogLightDismiss(dialogRef: React.RefObject<HTMLDialogElement | null>, open: boolean, onClose: () => void) {
  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
    } else if (!open && el.open) {
      el.close();
    }
  }, [dialogRef, open]);

  useEffect(() => {
    const el = dialogRef.current;
    if (!el) return;
    const handleClose = () => {
      el.returnValue = '';
      onClose();
    };
    el.addEventListener('close', handleClose);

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
      el.removeEventListener('close', handleClose);
      cleanupPointer();
    };
  }, [dialogRef, onClose]);
}

export function AccountDialog({
  open,
  profile,
  onLogout,
  onNotify,
  onClose,
}: {
  open: boolean;
  profile: UserProfile;
  onLogout: () => void;
  onNotify: (msg: string) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useDialogLightDismiss(ref, open, onClose);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setSaving(true);
    try {
      await api.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      onNotify('Password updated successfully!');
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Unable to update password.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <dialog ref={ref} className="lms-dialog" {...({ closedby: 'any' } as Record<string, string>)} aria-labelledby="account-title">
      <div className="dialog-header">
        <h1 id="account-title" style={{ fontSize: '1.2rem', margin: 0 }}>Account &amp; Security</h1>
        <form method="dialog">
          <button type="submit" className="btn btn-sm" aria-label="Close dialog">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <div className="card" style={{ background: 'var(--surface-muted)', marginBottom: '1rem' }}>
        <span className="module-code" style={{ marginBottom: '0.35rem' }}>
          {profile.role === 'faculty' ? 'Faculty / Admin Account' : 'Student Account'}
        </span>
        <strong style={{ display: 'block', fontSize: '1.05rem' }}>{profile.name}</strong>
        <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          ID: <code>{profile.rollNo}</code> · Level {profile.rank.level} ({profile.rank.title})
        </span>
      </div>

      <form className="form-stack" onSubmit={handlePasswordChange}>
        <strong style={{ fontSize: '0.92rem' }}>Change Password</strong>
        <div className="field">
          <label htmlFor="acc-curr-pwd">Current Password</label>
          <input
            id="acc-curr-pwd"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="acc-new-pwd">New Password (min 6 chars)</label>
          <input
            id="acc-new-pwd"
            type="password"
            minLength={6}
            autoComplete="new-password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />
        </div>
        {err && <p role="alert" style={{ color: 'var(--danger)', margin: 0 }}>{err}</p>}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginTop: '0.25rem' }}>
          <button type="button" className="btn btn-danger btn-sm" onClick={onLogout}>
            <LogOut size={15} aria-hidden="true" />
            Sign Out
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving}>
            <KeyRound size={15} aria-hidden="true" />
            {saving ? 'Saving...' : 'Update Password'}
          </button>
        </div>
      </form>
    </dialog>
  );
}

export type ThemeChoice = 'system' | 'light' | 'dark';

export function SettingsDialog({
  open,
  theme,
  onChangeTheme,
  onClose,
}: {
  open: boolean;
  theme: ThemeChoice;
  onChangeTheme: (t: ThemeChoice) => void;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useDialogLightDismiss(ref, open, onClose);

  const options: { id: ThemeChoice; label: string; desc: string; icon: typeof Monitor }[] = [
    { id: 'system', label: 'System Default', desc: 'Automatically matches your OS light/dark theme', icon: Monitor },
    { id: 'light', label: 'Light Mode', desc: 'High-clarity paper surfaces for bright classrooms', icon: Sun },
    { id: 'dark', label: 'Dark Mode', desc: 'Low-glare dark surfaces for evening coding', icon: Moon },
  ];

  return (
    <dialog ref={ref} className="lms-dialog" {...({ closedby: 'any' } as Record<string, string>)} aria-labelledby="settings-title">
      <div className="dialog-header">
        <h1 id="settings-title" style={{ fontSize: '1.2rem', margin: 0 }}>Appearance Settings</h1>
        <form method="dialog">
          <button type="submit" className="btn btn-sm" aria-label="Close dialog">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <fieldset style={{ border: 0, padding: 0, margin: 0, display: 'grid', gap: '0.6rem' }}>
        <legend style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Color Scheme Preference</legend>
        {options.map((opt) => {
          const Icon = opt.icon;
          const selected = theme === opt.id;
          return (
            <button
              key={opt.id}
              type="button"
              className={`quiz-option ${selected ? 'selected' : ''}`}
              aria-pressed={selected}
              onClick={() => onChangeTheme(opt.id)}
            >
              <Icon size={18} aria-hidden="true" />
              <div style={{ textAlign: 'start' }}>
                <div style={{ fontWeight: 700 }}>{opt.label}</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 400 }}>{opt.desc}</div>
              </div>
            </button>
          );
        })}
      </fieldset>
    </dialog>
  );
}

export function BadgeCelebrationDialog({
  badges,
  onClose,
}: {
  badges: BadgeItem[];
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const open = badges.length > 0;
  useDialogLightDismiss(ref, open, onClose);

  return (
    <dialog ref={ref} className="lms-dialog" {...({ closedby: 'any' } as Record<string, string>)} aria-labelledby="badge-modal-title">
      <div className="dialog-header">
        <h1 id="badge-modal-title" style={{ fontSize: '1.25rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Award size={22} style={{ color: 'var(--warn)' }} aria-hidden="true" />
          Achievement Unlocked!
        </h1>
        <form method="dialog">
          <button type="submit" className="btn btn-sm" aria-label="Close dialog">
            <X size={16} aria-hidden="true" />
          </button>
        </form>
      </div>

      <div style={{ display: 'grid', gap: '0.75rem', marginBottom: '1.1rem' }}>
        {badges.map((b) => (
          <div key={b.id} className="badge-card">
            <div className="badge-emblem">
              <BadgeIcon name={b.icon} size={24} />
            </div>
            <div>
              <strong style={{ display: 'block' }}>{b.name}</strong>
              <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginBottom: '0.3rem' }}>{b.description}</p>
              <span className="pill pill-easy">+{b.xpBonus} Bonus XP</span>
            </div>
          </div>
        ))}
      </div>

      <form method="dialog" style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button type="submit" className="btn btn-primary" autoFocus>Awesome!</button>
      </form>
    </dialog>
  );
}
