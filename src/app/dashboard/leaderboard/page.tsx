'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Trophy, Crown, Medal, Award, Star, Flame, Swords, Crosshair } from 'lucide-react';

export default function LeaderboardPage() {
  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const res = await api.getLeaderboard();
      return res.data;
    },
  });

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-6 h-6 text-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.5)]" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-slate-400 drop-shadow-[0_0_8px_rgba(148,163,184,0.4)]" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-600 drop-shadow-[0_0_8px_rgba(217,119,6,0.4)]" />;
    return <span className="text-surface-200/40 font-mono text-sm w-6 text-center">{rank}</span>;
  };

  const getRankBg = (rank: number) => {
    if (rank === 1) return 'bg-amber-500/10 border-amber-500/30';
    if (rank === 2) return 'bg-slate-400/10 border-slate-400/20';
    if (rank === 3) return 'bg-amber-700/10 border-amber-700/25';
    return 'bg-surface-800/40 border-primary-500/5';
  };

  // Top 3 Podium
  const topThree = leaderboard ? leaderboard.slice(0, 3) : [];
  const rest = leaderboard ? leaderboard.slice(3) : [];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold flex items-center gap-3">
            <Trophy className="w-8 h-8 text-amber-400" />
            Realtime Leaderboard
          </h1>
          <p className="text-surface-200/50 mt-1 text-sm">Klasemen turnamen Free Fire yang terupdate otomatis</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-accent-emerald/10 border border-accent-emerald/20 text-xs text-accent-emerald font-semibold self-start sm:self-auto">
          <span className="pulse-dot" />
          Live Klasemen
        </div>
      </div>

      {/* Podium Top 3 Grid */}
      {!isLoading && topThree.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 items-end">
          {/* Rank 2 */}
          {topThree[1] && (
            <div className="order-2 md:order-1 glass-card p-6 border-slate-400/20 relative overflow-hidden flex flex-col items-center justify-center text-center animate-fade-in">
              <div className="absolute top-0 right-0 w-24 h-24 bg-slate-400/5 rounded-full blur-[40px]" />
              <div className="w-16 h-16 rounded-full border-2 border-slate-400/40 flex items-center justify-center bg-slate-400/10 mb-4 text-slate-400 text-2xl font-bold font-mono">
                {topThree[1].team?.logo ? (
                  <img src={topThree[1].team.logo} alt={topThree[1].team.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  '2'
                )}
              </div>
              <Medal className="w-6 h-6 text-slate-400 mb-1" />
              <h3 className="font-bold text-lg text-slate-300">{topThree[1].team?.name}</h3>
              <p className="text-xs text-surface-200/40 mb-3">{topThree[1].team?.captain || 'Captain'}</p>

              <div className="grid grid-cols-2 gap-4 w-full border-t border-primary-500/10 pt-4 mt-2">
                <div className="text-center border-r border-primary-500/10">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Kills</p>
                  <p className="font-mono text-base font-bold text-accent-rose mt-0.5">{topThree[1].total_kills}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Points</p>
                  <p className="font-mono text-base font-bold text-accent-cyan mt-0.5">{topThree[1].total_points}</p>
                </div>
              </div>
            </div>
          )}

          {/* Rank 1 */}
          {topThree[0] && (
            <div className="order-1 md:order-2 glass-card p-8 border-amber-500/30 relative overflow-hidden flex flex-col items-center justify-center text-center scale-105 shadow-xl shadow-amber-500/5 animate-fade-in md:-translate-y-4">
              <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-[50px]" />
              <div className="w-20 h-20 rounded-full border-4 border-amber-400 flex items-center justify-center bg-amber-500/15 mb-4 text-amber-400 text-3xl font-bold font-mono">
                {topThree[0].team?.logo ? (
                  <img src={topThree[0].team.logo} alt={topThree[0].team.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  '1'
                )}
              </div>
              <Crown className="w-8 h-8 text-amber-400 mb-1 drop-shadow-[0_0_10px_rgba(251,191,36,0.6)]" />
              <h3 className="font-extrabold text-xl text-amber-300">{topThree[0].team?.name}</h3>
              <p className="text-xs text-surface-200/40 mb-3">{topThree[0].team?.captain || 'Captain'}</p>

              <div className="grid grid-cols-2 gap-4 w-full border-t border-primary-500/10 pt-4 mt-2">
                <div className="text-center border-r border-primary-500/10">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Kills</p>
                  <p className="font-mono text-lg font-bold text-accent-rose mt-0.5">{topThree[0].total_kills}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Points</p>
                  <p className="font-mono text-lg font-bold text-amber-400 mt-0.5">{topThree[0].total_points}</p>
                </div>
              </div>
            </div>
          )}

          {/* Rank 3 */}
          {topThree[2] && (
            <div className="order-3 glass-card p-6 border-amber-700/25 relative overflow-hidden flex flex-col items-center justify-center text-center animate-fade-in">
              <div className="absolute top-0 right-0 w-24 h-24 bg-amber-700/5 rounded-full blur-[40px]" />
              <div className="w-16 h-16 rounded-full border-2 border-amber-700/40 flex items-center justify-center bg-amber-700/10 mb-4 text-amber-600 text-2xl font-bold font-mono">
                {topThree[2].team?.logo ? (
                  <img src={topThree[2].team.logo} alt={topThree[2].team.name} className="w-full h-full rounded-full object-cover" />
                ) : (
                  '3'
                )}
              </div>
              <Award className="w-6 h-6 text-amber-700 mb-1" />
              <h3 className="font-bold text-lg text-amber-800">{topThree[2].team?.name}</h3>
              <p className="text-xs text-surface-200/40 mb-3">{topThree[2].team?.captain || 'Captain'}</p>

              <div className="grid grid-cols-2 gap-4 w-full border-t border-primary-500/10 pt-4 mt-2">
                <div className="text-center border-r border-primary-500/10">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Kills</p>
                  <p className="font-mono text-base font-bold text-accent-rose mt-0.5">{topThree[2].total_kills}</p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-surface-200/40 font-semibold uppercase tracking-wider">Points</p>
                  <p className="font-mono text-base font-bold text-accent-cyan mt-0.5">{topThree[2].total_points}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Main Leaderboard Table */}
      <div className="glass-card p-6">
        {isLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-surface-700/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="w-20 text-center">Rank</th>
                  <th>Tim</th>
                  <th className="text-center">Matches</th>
                  <th className="text-center">Total Kills</th>
                  <th className="text-center">Total Points</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry: any, i: number) => (
                  <tr
                    key={entry.team?.id || i}
                    className="animate-fade-in"
                    style={{ animationDelay: `${i * 30}ms` }}
                  >
                    <td>
                      <div className="flex items-center justify-center">
                        <div
                          className={`
                            px-3 py-1.5 rounded-lg border text-sm font-semibold flex items-center justify-center min-w-10
                            ${getRankBg(entry.rank)}
                          `}
                        >
                          {getRankIcon(entry.rank)}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        {entry.team?.logo ? (
                          <img
                            src={entry.team.logo}
                            alt={entry.team.name}
                            className="w-10 h-10 rounded-xl object-cover border border-primary-500/20"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-primary-500/10 flex items-center justify-center">
                            <span className="text-sm font-bold text-primary-400">
                              {entry.team?.name?.[0] || '?'}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className={`font-bold text-sm ${entry.rank <= 3 ? `rank-${entry.rank}` : ''}`}>
                            {entry.team?.name || 'Unknown'}
                          </span>
                          {entry.team?.captain && (
                            <p className="text-xs text-surface-200/30">Captain: {entry.team.captain}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold bg-surface-900/30 px-2.5 py-1 rounded-lg border border-primary-500/5">
                        <Swords className="w-3.5 h-3.5 text-accent-cyan" />
                        {entry.match_count}
                      </div>
                    </td>
                    <td className="text-center">
                      <div className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold bg-surface-900/30 px-2.5 py-1 rounded-lg border border-primary-500/5">
                        <Crosshair className="w-3.5 h-3.5 text-accent-rose" />
                        {entry.total_kills}
                      </div>
                    </td>
                    <td className="text-center">
                      <span className="font-extrabold text-lg bg-gradient-to-r from-primary-400 to-accent-cyan bg-clip-text text-transparent">
                        {entry.total_points}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-surface-200/30">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Klasemen masih kosong</p>
            <p className="text-xs mt-1">Belum ada hasil pertandingan yang dicatat.</p>
          </div>
        )}
      </div>
    </div>
  );
}
