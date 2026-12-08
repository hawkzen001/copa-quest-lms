import { Award, Flame, Lock, Trophy } from 'lucide-react';
import type { UserProfile, UserSummary } from '../types';
import { BadgeIcon } from './Icons';

interface Props {
  profile: UserProfile;
  leaderboard: UserSummary[];
}

export function GamificationHub({ profile, leaderboard }: Props) {
  const earnedIds = new Set(profile.earnedBadges.map((b) => b.badge_id));

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <section aria-labelledby="badges-heading">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.9rem' }}>
          <h1 id="badges-heading" style={{ fontSize: '1.45rem', margin: 0, display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Award size={22} aria-hidden="true" />
            Achievements & COPA Badges
          </h1>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
            {earnedIds.size} of {profile.allBadges.length} unlocked
          </span>
        </div>

        <div className="badges-grid">
          {profile.allBadges.map((badge) => {
            const unlocked = earnedIds.has(badge.id);
            return (
              <div key={badge.id} className={`badge-card ${unlocked ? '' : 'locked'}`}>
                <div className="badge-emblem">
                  {unlocked ? <BadgeIcon name={badge.icon} size={22} /> : <Lock size={20} aria-hidden="true" />}
                </div>
                <div>
                  <strong style={{ display: 'block', marginBottom: '0.2rem' }}>{badge.name}</strong>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
                    {badge.description}
                  </p>
                  <span className={unlocked ? 'pill pill-easy' : 'pill pill-medium'}>
                    {unlocked ? 'Unlocked' : `+${badge.xpBonus} XP Bonus`}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="leaderboard-caption">
        <div tabIndex={0} role="region" aria-labelledby="leaderboard-caption" className="table-wrapper">
          <table className="data-table">
            <caption id="leaderboard-caption">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem' }}>
                <Trophy size={18} aria-hidden="true" />
                Class Leaderboard — COPA Batch 2026
              </span>
            </caption>
            <thead>
              <tr>
                <th scope="col">Rank</th>
                <th scope="col">Student</th>
                <th scope="col">Roll No</th>
                <th scope="col">Level</th>
                <th scope="col">Lessons</th>
                <th scope="col">Accuracy</th>
                <th scope="col">Streak</th>
                <th scope="col">Total XP</th>
              </tr>
            </thead>
            <tbody>
              {leaderboard.map((row) => {
                const isMe = row.id === profile.id;
                return (
                  <tr key={row.id} style={isMe ? { background: 'color-mix(in srgb, var(--brand-soft) 55%, transparent)' } : undefined}>
                    <td data-label="Rank">
                      <strong>#{row.position}</strong>
                    </td>
                    <th scope="row">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem' }}>
                        <span
                          aria-hidden="true"
                          style={{
                            inlineSize: '1.65rem',
                            blockSize: '1.65rem',
                            borderRadius: '999px',
                            background: row.avatarColor,
                            color: '#fff',
                            display: 'inline-grid',
                            placeItems: 'center',
                            fontSize: '0.75rem',
                            fontWeight: 800,
                          }}
                        >
                          {row.name.charAt(0).toUpperCase()}
                        </span>
                        {row.name} {isMe && <span className="pill pill-easy">You</span>}
                      </span>
                    </th>
                    <td data-label="Roll No">{row.rollNo}</td>
                    <td data-label="Level">L{row.rank.level} · {row.rank.title}</td>
                    <td data-label="Lessons">{row.lessonsDone}</td>
                    <td data-label="Accuracy">{row.accuracy}%</td>
                    <td data-label="Streak">
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                        <Flame size={14} style={{ color: 'var(--warn)' }} aria-hidden="true" />
                        {row.streakDays}d
                      </span>
                    </td>
                    <td data-label="Total XP">
                      <strong>{row.xp} XP</strong>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
