'use client';

import { useState, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';
import {
  Upload,
  ImagePlus,
  Brain,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';

export default function UploadPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedMatch, setSelectedMatch] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  
  // AI result state
  const [batchResults, setBatchResults] = useState<any[]>([]);
  const [batchStats, setBatchStats] = useState<{ detected: number; processed: number } | null>(null);

  const { data: matches } = useQuery({
    queryKey: ['matches'],
    queryFn: async () => (await api.getMatches()).data,
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: FormData) => api.uploadResult(formData),
    onSuccess: (data) => {
      const res = data.data;
      setBatchResults(res.results || []);
      setBatchStats({
        detected: res.detectedCount || 0,
        processed: res.processedCount || 0,
      });
      
      queryClient.invalidateQueries({ queryKey: ['leaderboard'] });
      queryClient.invalidateQueries({ queryKey: ['results'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
      toast.success(`Berhasil memproses ${res.processedCount} tim!`);
    },
    onError: (err: any) => toast.error(err.message),
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setBatchResults([]);
      setBatchStats(null);
    }
  };

  const handleUpload = () => {
    if (!selectedMatch || !file) {
      toast.error('Pilih match dan upload screenshot');
      return;
    }

    const formData = new FormData();
    formData.append('match_id', selectedMatch);
    formData.append('screenshot', file);

    uploadMutation.mutate(formData);
  };

  const reset = () => {
    setSelectedMatch('');
    setFile(null);
    setPreview(null);
    setBatchResults([]);
    setBatchStats(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold">Upload Scoreboard Match</h1>
        <p className="text-surface-200/50 mt-1 text-sm">Upload satu foto klasemen pertandingan untuk mendeteksi poin seluruh tim secara otomatis</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upload Form */}
        <div className="glass-card p-6 space-y-5 h-fit">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-2 rounded-lg bg-primary-500/10">
              <Upload className="w-5 h-5 text-primary-400" />
            </div>
            <h2 className="text-lg font-semibold">Upload Screenshot</h2>
          </div>

          {/* Match Select */}
          <div>
            <label className="block text-sm font-medium text-surface-200/70 mb-2">Pilih Match</label>
            <select
              value={selectedMatch}
              onChange={(e) => setSelectedMatch(e.target.value)}
              className="input-field"
            >
              <option value="">-- Pilih Match --</option>
              {matches?.map((m: any) => (
                <option key={m.id} value={m.id}>
                  Match {m.match_number}
                </option>
              ))}
            </select>
          </div>

          {/* File Upload */}
          <div>
            <label className="block text-sm font-medium text-surface-200/70 mb-2">Screenshot</label>
            <label className="flex flex-col items-center justify-center gap-3 p-8 rounded-2xl border-2 border-dashed border-primary-500/20 hover:border-primary-500/40 cursor-pointer transition-all bg-surface-900/20 hover:bg-surface-900/40">
              {preview ? (
                <img src={preview} alt="Preview" className="max-h-48 rounded-xl object-contain" />
              ) : (
                <>
                  <ImagePlus className="w-10 h-10 text-primary-400/30" />
                  <span className="text-sm text-surface-200/40 text-center">Klik atau drag foto keseluruhan scoreboard<br/>pertandingan di sini</span>
                  <span className="text-xs text-surface-200/20">JPEG, PNG, WebP (Max 10MB)</span>
                </>
              )}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <button onClick={reset} className="btn-secondary flex-1 justify-center">
              <RotateCcw className="w-4 h-4" />
              Reset
            </button>
            <button
              onClick={handleUpload}
              disabled={uploadMutation.isPending || !file || !selectedMatch}
              className="btn-primary flex-1 justify-center"
            >
              {uploadMutation.isPending ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Membaca AI...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Deteksi Semua Tim
                </>
              )}
            </button>
          </div>
        </div>

        {/* AI Detection Result */}
        <div className="glass-card p-6 flex flex-col">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-accent-cyan/10">
              <Brain className="w-5 h-5 text-accent-cyan" />
            </div>
            <h2 className="text-lg font-semibold">Hasil Deteksi AI</h2>
          </div>

          {uploadMutation.isPending ? (
            <div className="flex-1 flex flex-col items-center justify-center py-16 space-y-4">
              <div className="relative">
                <div className="w-16 h-16 border-3 border-primary-500/20 rounded-full" />
                <div className="w-16 h-16 border-3 border-primary-500 border-t-transparent rounded-full animate-spin absolute inset-0" />
                <Brain className="w-6 h-6 text-primary-400 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
              </div>
              <p className="text-surface-200/50 text-sm font-medium">AI sedang membaca seluruh nama tim pada gambar...</p>
              <p className="text-surface-200/30 text-xs">Menganalisis kemiripan teks dengan daftar tim Anda. Mohon tunggu.</p>
            </div>
          ) : batchStats ? (
            <div className="space-y-5 animate-fade-in flex-1 flex flex-col">
              {/* Status */}
              <div className="flex items-center justify-between p-4 rounded-xl bg-accent-emerald/10 border border-accent-emerald/20">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="w-6 h-6 text-accent-emerald" />
                  <div>
                    <p className="text-sm font-medium text-accent-emerald">Analisis Selesai</p>
                    <p className="text-xs text-accent-emerald/70">{batchStats.processed} tim berhasil diproses dari {batchStats.detected} tim yang terdeteksi di gambar.</p>
                  </div>
                </div>
              </div>

              {/* Table Preview */}
              <div className="flex-1 min-h-[300px] overflow-hidden rounded-xl border border-surface-700/50">
                <div className="overflow-y-auto max-h-[400px]">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-surface-900/90 backdrop-blur-sm border-b border-surface-700/50">
                      <tr>
                        <th className="px-4 py-3 text-xs font-semibold text-surface-200/50 uppercase">Tim</th>
                        <th className="px-4 py-3 text-xs font-semibold text-surface-200/50 uppercase text-center">Rank</th>
                        <th className="px-4 py-3 text-xs font-semibold text-surface-200/50 uppercase text-center">Kills</th>
                        <th className="px-4 py-3 text-xs font-semibold text-surface-200/50 uppercase text-center">Total Poin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {batchResults.length > 0 ? (
                        batchResults.map((res: any, i: number) => (
                          <tr key={i} className="border-b border-surface-700/30 hover:bg-surface-800/30">
                            <td className="px-4 py-3 text-sm font-medium">{res.teams?.name || 'Unknown'}</td>
                            <td className="px-4 py-3 text-sm text-center text-amber-400 font-bold">#{res.placement}</td>
                            <td className="px-4 py-3 text-sm text-center text-accent-rose font-mono">{res.kills}</td>
                            <td className="px-4 py-3 text-sm text-center font-bold text-accent-cyan">{res.total_points}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={4} className="px-4 py-8 text-center text-surface-200/40 text-sm">
                            Tidak ada tim terdaftar yang cocok dengan gambar ini
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => router.push('/dashboard/results')}
                  className="btn-primary w-full justify-center py-3"
                >
                  <Users className="w-4 h-4" />
                  Lihat & Edit Semua di Riwayat
                </button>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center py-16 text-surface-200/20">
              <Brain className="w-16 h-16 mb-4 opacity-30" />
              <p className="font-medium text-surface-200/30">Siap Mendeteksi</p>
              <p className="text-xs text-surface-200/20 mt-1 text-center max-w-[250px]">
                AI akan secara otomatis membaca dan menghitung poin untuk SEMUA tim yang ada pada foto.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
