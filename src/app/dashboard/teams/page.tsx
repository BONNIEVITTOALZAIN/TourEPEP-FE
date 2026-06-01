'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { Plus, Pencil, Trash2, Users, X, Upload } from 'lucide-react';

export default function TeamsPage() {
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const [editingTeam, setEditingTeam] = useState<any>(null);
  const [formName, setFormName] = useState('');
  const [formCaptain, setFormCaptain] = useState('');
  const [formLogo, setFormLogo] = useState<File | null>(null);

  const { data: teams, isLoading } = useQuery({
    queryKey: ['teams'],
    queryFn: async () => {
      const res = await api.getTeams();
      return res.data;
    },
  });

  const createMutation = useMutation({
    mutationFn: async (formData: FormData) => api.createTeam(formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Tim berhasil ditambahkan');
      closeModal();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, formData }: { id: string; formData: FormData }) =>
      api.updateTeam(id, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Tim berhasil diupdate');
      closeModal();
    },
    onError: (err: any) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => api.deleteTeam(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['teams'] });
      toast.success('Tim berhasil dihapus');
    },
    onError: (err: any) => toast.error(err.message),
  });

  const openCreate = () => {
    setEditingTeam(null);
    setFormName('');
    setFormCaptain('');
    setFormLogo(null);
    setShowModal(true);
  };

  const openEdit = (team: any) => {
    setEditingTeam(team);
    setFormName(team.name);
    setFormCaptain(team.captain || '');
    setFormLogo(null);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingTeam(null);
    setFormName('');
    setFormCaptain('');
    setFormLogo(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim()) {
      toast.error('Nama tim wajib diisi');
      return;
    }

    const formData = new FormData();
    formData.append('name', formName.trim());
    formData.append('captain', formCaptain.trim());
    if (formLogo) formData.append('logo', formLogo);

    if (editingTeam) {
      updateMutation.mutate({ id: editingTeam.id, formData });
    } else {
      createMutation.mutate(formData);
    }
  };

  const handleDelete = (team: any) => {
    if (confirm(`Yakin ingin menghapus tim "${team.name}"?`)) {
      deleteMutation.mutate(team.id);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Master Tim</h1>
          <p className="text-surface-200/50 mt-1 text-sm">Kelola tim peserta turnamen</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Tambah Tim</span>
        </button>
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        {isLoading ? (
          <div className="p-8 space-y-3">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-14 bg-surface-700/50 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : teams && teams.length > 0 ? (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th className="w-12">No</th>
                  <th>Nama Tim</th>
                  <th className="hidden md:table-cell">Kapten</th>
                  <th className="text-center">Total Kill</th>
                  <th className="text-center">Total Point</th>
                  <th className="text-center w-28">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {teams.map((team: any, i: number) => (
                  <tr key={team.id} className="animate-fade-in" style={{ animationDelay: `${i * 30}ms` }}>
                    <td className="font-mono text-surface-200/40">{i + 1}</td>
                    <td>
                      <div className="flex items-center gap-3">
                        {team.logo ? (
                          <img
                            src={team.logo}
                            alt={team.name}
                            className="w-9 h-9 rounded-lg object-cover border border-primary-500/20"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-lg bg-primary-500/10 flex items-center justify-center flex-shrink-0">
                            <span className="text-sm font-bold text-primary-400">{team.name[0]}</span>
                          </div>
                        )}
                        <div>
                          <span className="font-semibold text-sm">{team.name}</span>
                          <p className="text-xs text-surface-200/30 md:hidden">{team.captain}</p>
                        </div>
                      </div>
                    </td>
                    <td className="hidden md:table-cell text-surface-200/60 text-sm">{team.captain || '-'}</td>
                    <td className="text-center font-mono text-sm text-accent-rose">{team.total_kills || 0}</td>
                    <td className="text-center font-bold text-primary-400">{team.total_points || 0}</td>
                    <td>
                      <div className="flex items-center justify-center gap-1">
                        <button
                          onClick={() => openEdit(team)}
                          className="p-2 rounded-lg text-primary-400/60 hover:text-primary-400 hover:bg-primary-500/10 transition-all"
                          title="Edit"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(team)}
                          className="p-2 rounded-lg text-accent-rose/60 hover:text-accent-rose hover:bg-accent-rose/10 transition-all"
                          title="Hapus"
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
            <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
            <p className="font-medium">Belum ada tim</p>
            <p className="text-xs mt-1">Klik tombol "Tambah Tim" untuk memulai</p>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass-card w-full max-w-md p-6 animate-fade-in">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold">
                {editingTeam ? 'Edit Tim' : 'Tambah Tim'}
              </h3>
              <button onClick={closeModal} className="p-1 text-surface-200/40 hover:text-surface-200 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-surface-200/70 mb-2">Nama Tim</label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Team Evos"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-200/70 mb-2">Nama Kapten</label>
                <input
                  type="text"
                  value={formCaptain}
                  onChange={(e) => setFormCaptain(e.target.value)}
                  placeholder="Contoh: PlayerOne"
                  className="input-field"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-surface-200/70 mb-2">Logo Tim</label>
                <label className="flex items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-primary-500/20 hover:border-primary-500/40 cursor-pointer transition-colors bg-surface-900/30">
                  <Upload className="w-5 h-5 text-primary-400/50" />
                  <span className="text-sm text-surface-200/50">
                    {formLogo ? formLogo.name : 'Pilih file logo...'}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setFormLogo(e.target.files?.[0] || null)}
                    className="hidden"
                  />
                </label>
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
                  ) : editingTeam ? (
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
