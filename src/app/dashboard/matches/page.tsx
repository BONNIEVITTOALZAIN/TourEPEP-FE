'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Swords, X } from 'lucide-react';

export default function MatchesPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingMatch, setEditingMatch] = useState<any>(null);
  const [matchNumber, setMatchNumber] = useState('');

  const { data: matches, isLoading } = useQuery({
    queryKey: ['matches'],
    queryFn: async () => {
      const res = await api.getMatches();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (num: number) => api.createMatch(num),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('Match berhasil dibuat');
      closeModal();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, num }: { id: string; num: number }) => api.updateMatch(id, num),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('Match berhasil diupdate');
      closeModal();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.deleteMatch(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['matches'] });
      toast.success('Match berhasil dihapus');
    },
    onError: (err: any) => toast.error(err.message),
  });

  const openCreate = () => {
    setEditingMatch(null);
    const nextNum = matches && matches.length > 0
      ? Math.max(...matches.map((m: any) => m.match_number)) + 1
      : 1;
    setMatchNumber(String(nextNum));
    setShowModal(true);
  };

  const openEdit = (match: any) => {
    setEditingMatch(match);
    setMatchNumber(String(match.match_number));
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingMatch(null);
    setMatchNumber('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(matchNumber);
    if (isNaN(num) || num < 1) {
      toast.error('Nomor match harus angka valid minimal 1');
      return;
    }

    if (editingMatch) {
      updateMutation.mutate({ id: editingMatch.id, num });
    } else {
      createMutation.mutate(num);
    }
  };

  const handleDelete = (match: any) => {
    if (confirm(`Yakin ingin menghapus Match ${match.match_number}?`)) {
      deleteMutation.mutate(match.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Master Match</h1>
          <p className="text-surface-200/50 mt-1 text-sm">Kelola pertandingan turnamen</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Tambah Match</span>
        </button>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {isLoading ? (
          [...Array(8)].map((_, i) => (
            <div key={i} className="h-32 bg-surface-700/50 rounded-2xl animate-pulse" />
          ))
        ) : matches && matches.length > 0 ? (
          matches.map((match: any, i: number) => (
            <div
              key={match.id}
              className="glass-card p-5 animate-fade-in group"
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent-cyan/20 to-primary-500/20 flex items-center justify-center">
                    <Swords className="w-5 h-5 text-accent-cyan" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">Match {match.match_number}</h3>
                    <p className="text-xs text-surface-200/30">
                      {new Date(match.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => openEdit(match)}
                  className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(match)}
                  className="btn-danger py-1.5 px-3 text-xs flex-1 justify-center"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Hapus
                </button>
              </div>
            </div>
          ))
        ) : (
          <div className="col-span-full text-center py-16 text-surface-200/30">
            <Swords className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada match</p>
            <p className="text-xs mt-1">Klik "Tambah Match" untuk memulai</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-sm p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">
                {editingMatch ? 'Edit Match' : 'Tambah Match'}
              </h3>
              <button onClick={closeModal} className="p-1 text-surface-200/40 hover:text-surface-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-200/70 mb-2">Nomor Match</label>
                <input
                  type="number"
                  min="1"
                  value={matchNumber}
                  onChange={(e) => setMatchNumber(e.target.value)}
                  placeholder="1"
                  className="input-field"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={closeModal} className="btn-secondary flex-1 justify-center">
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                  className="btn-primary flex-1 justify-center"
                >
                  {createMutation.isPending || updateMutation.isPending ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : editingMatch ? (
                    'Update'
                  ) : (
                    'Simpan'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
