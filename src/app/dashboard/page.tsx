'use client';

import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { Users, Swords, Crosshair, Trophy, Crown, Medal, Award } from 'lucide-react';

export default function DashboardPage() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: async () => {
      const res = await api.getDashboardStats();
      return res.data;
    },
  });

  const { data: leaderboard, isLoading: lbLoading } = useQuery({
    queryKey: ['leaderboard'],
    queryFn: async () => {
      const res = await api.getLeaderboard();
      return res.data;
    },
  });

  const statCards = [
    {
      label: 'Total Tim',
      value: stats?.totalTeams ?? 0,
      icon: Users,
      gradient: 'from-primary-600 to-primary-400',
      glow: 'bg-primary-500',
    },
    {
      label: 'Total Match',
      value: stats?.totalMatches ?? 0,
      icon: Swords,
      gradient: 'from-accent-cyan to-blue-400',
      glow: 'bg-accent-cyan',
    },
    {
      label: 'Total Kill',
      value: stats?.totalKills ?? 0,
      icon: Crosshair,
      gradient: 'from-accent-rose to-pink-400',
      glow: 'bg-accent-rose',
    },
    {
      label: 'Total Poin',
      value: stats?.totalPoints ?? 0,
      icon: Trophy,
      gradient: 'from-accent-amber to-yellow-400',
      glow: 'bg-accent-amber',
    },
  ];

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-amber-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-400" />;
    if (rank === 3) return <Award className="w-5 h-5 text-amber-600" />;
    return <span className="text-surface-200/40 font-mono text-sm w-5 text-center">{rank}</span>;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
        <p className="text-surface-200/50 mt-1 text-sm">Overview turnamen Free Fire</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card, i) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="stat-card animate-fade-in"
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className={`absolute top-0 right-0 w-24 h-24 ${card.glow} rounded-full blur-[50px] opacity-15`} />
              <div className="flex items-start justify-between relative">
                <div>
                  <p className="text-xs font-medium text-surface-200/40 uppercase tracking-wider">
                    {card.label}
                  </p>
                  <p className="text-3xl font-bold mt-2">
                    {statsLoading ? (
                      <span className="inline-block w-16 h-8 bg-surface-700 rounded animate-pulse" />
                    ) : (
                      <span className={`bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                        {card.value.toLocaleString()}
                      </span>
                    )}
                  </p>
                </div>
                <div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient} opacity-20`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Leaderboard */}
      <div className="glass-card p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-accent-amber/10">
            <Trophy className="w-5 h-5 text-accent-amber" />
          </div>
          <div>
            <h2 className="text-lg font-semibold">Leaderboard</h2>
            <p className="text-xs text-surface-200/40">Ranking realtime</p>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <div className="pulse-dot" />
            <span className="text-xs text-accent-emerald/70">Live</span>
          </div>
        </div>

        {lbLoading ? (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-surface-700/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : leaderboard && leaderboard.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="w-16">Rank</th>
                  <th>Tim</th>
                  <th className="text-center">Match</th>
                  <th className="text-center">Kills</th>
                  <th className="text-center">Points</th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry: any, i: number) => (
                  <tr
                    key={entry.team?.id || i}
                    className="animate-fade-in"
                    style={{ animationDelay: `${i * 50}ms` }}
                  >
                    <td>
                      <div className="flex items-center justify-center">
                        {entry.rank <= 3 ? (
                          <div
                            className={`
                              w-8 h-8 rounded-lg flex items-center justify-center
                              ${entry.rank === 1 ? 'bg-amber-500/15' : ''}
                              ${entry.rank === 2 ? 'bg-slate-400/15' : ''}
                              ${entry.rank === 3 ? 'bg-amber-700/15' : ''}
                            `}
                          >
                            {getRankIcon(entry.rank)}
                          </div>
                        ) : (
                          <span className="text-surface-200/40 font-mono">{entry.rank}</span>
                        )}
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-3">
                        {entry.team?.logo ? (
                          <img
                            src={entry.team.logo}
                            alt={entry.team.name}
                            className="w-8 h-8 rounded-lg object-cover border border-primary-500/20"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary-400">
                              {entry.team?.name?.[0] || '?'}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className={`font-semibold text-sm ${entry.rank <= 3 ? `rank-${entry.rank}` : ''}`}>
                            {entry.team?.name || 'Unknown'}
                          </span>
                          {entry.team?.captain && (
                            <p className="text-xs text-surface-200/30">{entry.team.captain}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-center font-mono text-sm">{entry.match_count}</td>
                    <td className="text-center">
                      <span className="font-mono text-sm text-accent-rose">{entry.total_kills}</span>
                    </td>
                    <td className="text-center">
                      <span className="font-bold text-base bg-gradient-to-r from-primary-400 to-accent-cyan bg-clip-text text-transparent">
                        {entry.total_points}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-12 text-surface-200/30">
            <Trophy className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p>Belum ada data leaderboard</p>
            <p className="text-xs mt-1">Upload hasil pertandingan untuk memulai</p>
          </div>
        )}
      </div>
    </div>
  );
}
