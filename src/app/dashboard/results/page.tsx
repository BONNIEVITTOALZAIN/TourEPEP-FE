'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import {
  FileText,
  Filter,
  Trash2,
  Calendar,
  Swords,
  Users,
  Target,
  Crosshair,
  Award,
  Eye,
  X,
} from 'lucide-react';

export default function ResultsPage() {
  const queryClient = useQueryClient();
  const [filterTeam, setFilterTeam] = useState('');
  const [filterMatch, setFilterMatch] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  // Fetch teams & matches for filters
  const { data: teams } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => (await api.getTeams()).data,
  });

  const { data: matches } = useQuery({
    queryKey: ['matches'],
    queryFn: async () => (await api.getMatches()).data,
  });

  // Fetch results based on filters
  const { data: results, isLoading } = useQuery({
    queryKey: ['results', filterTeam, filterMatch, filterDate],
    queryFn: async () => {
      const res = await api.getResults({
        team_id: filterTeam || undefined,
        match_id: filterMatch || undefined,
        start_date: filterDate ? `${filterDate}T00:00:00.000Z` : undefined,
        end_date: filterDate ? `${filterDate}T23:59:59.999Z` : undefined,
      });
      return res.data;
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.deleteResult(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['results'] });
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success('Hasil pertandingan berhasil dihapus');
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleDelete = (id: string) => {
    if (confirm('Yakin ingin menghapus hasil pertandingan ini? Poin tim akan dikalkulasi ulang secara otomatis.')) {
      deleteMutation.mutate(id);
    }
  };

  const resetFilters = () => {
    setFilterTeam('');
    setFilterMatch('');
    setFilterDate('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Riwayat Hasil Match</h1>
        <p className="text-surface-200/50 mt-1 text-sm">Riwayat seluruh hasil pertandingan yang telah diupload</p>
      </div>

      {/* Filters Bar */}
      <div className="glass-card p-4 md:p-6 space-y-4">
        <div className="flex items-center gap-2 text-primary-400 font-semibold text-sm">
          <Filter className="w-4 h-4" />
          <span>Filter Riwayat</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-surface-200/50 mb-1.5 font-medium">Tim</label>
            <select
              value={filterTeam}
              onChange={(e) => setFilterTeam(e.target.value)}
              className="input-field py-2 text-xs"
            >
              <option value="">Semua Tim</option>
              {teams?.map((t: any) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-surface-200/50 mb-1.5 font-medium">Match</label>
            <select
              value={filterMatch}
              onChange={(e) => setFilterMatch(e.target.value)}
              className="input-field py-2 text-xs"
            >
              <option value="">Semua Match</option>
              {matches?.map((m: any) => (
                <option key={m.id} value={m.id}>
                  Match {m.match_number}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs text-surface-200/50 mb-1.5 font-medium">Tanggal</label>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="input-field py-2 text-xs"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={resetFilters}
              disabled={!filterTeam && !filterMatch && !filterDate}
              className="btn-secondary w-full py-2.5 text-xs justify-center"
            >
              Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Results List */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-surface-700/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : results && results.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Tim</th>
                  <th className="text-center">Match</th>
                  <th className="text-center">Placement</th>
                  <th className="text-center">Kills</th>
                  <th className="text-center">Points</th>
                  <th className="text-center">Waktu Upload</th>
                  <th className="text-center w-24">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {results.map((res: any, i: number) => (
                  <tr key={res.id} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                    <td>
                      <div className="flex items-center gap-3">
                        {res.teams?.logo ? (
                          <img
                            src={res.teams.logo}
                            alt={res.teams.name}
                            className="w-8 h-8 rounded-lg object-cover border border-primary-500/20"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-primary-500/10 flex items-center justify-center">
                            <span className="text-xs font-bold text-primary-400">
                              {res.teams?.name?.[0] || '?'}
                            </span>
                          </div>
                        )}
                        <div>
                          <span className="font-semibold text-sm">{res.teams?.name || 'Unknown'}</span>
                          {res.teams?.captain && (
                            <p className="text-xs text-surface-200/30">Captain: {res.teams.captain}</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="text-center font-semibold text-sm">
                      Match {res.matches?.match_number ?? '?'}
                    </td>
                    <td className="text-center">
                      <span className="badge badge-gold font-mono">
                        <Award className="w-3.5 h-3.5 mr-1" />
                        #{res.placement ?? '?'}
                      </span>
                    </td>
                    <td className="text-center font-mono font-semibold text-accent-rose">
                      {res.kills ?? '0'} Kill
                    </td>
                    <td className="text-center font-bold text-base bg-gradient-to-r from-primary-400 to-accent-cyan bg-clip-text text-transparent">
                      {res.total_points ?? '0'} PT
                    </td>
                    <td className="text-center text-xs text-surface-200/40">
                      {new Date(res.created_at).toLocaleString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        {res.image_url && (
                          <button
                            onClick={() => setSelectedImage(res.image_url)}
                            className="p-2 rounded-lg text-accent-cyan/60 hover:text-accent-cyan hover:bg-accent-cyan/10 transition-all"
                            title="Lihat Screenshot"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(res.id)}
                          className="p-2 rounded-lg text-accent-rose/60 hover:text-accent-rose hover:bg-accent-rose/10 transition-all"
                          title="Hapus Hasil"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-16 text-surface-200/30">
            <FileText className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada riwayat hasil match</p>
            <p className="text-xs mt-1">Gunakan tab filter yang lain atau upload hasil pertandingan terlebih dahulu</p>
          </div>
        )}
      </div>

      {/* Image Modal Preview */}
      {selectedImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm">
          <div className="glass-card max-w-3xl w-full p-4 relative animate-fade-in">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-black/60 text-white hover:text-red-400 transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="relative w-full overflow-hidden rounded-xl flex items-center justify-center">
              <img
                src={selectedImage}
                alt="Screenshot hasil pertandingan"
                className="max-h-[80vh] w-auto object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
