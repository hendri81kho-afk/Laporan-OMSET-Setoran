import React, { useEffect, useState } from 'react';
import {
  Camera,
  FileText,
  Images,
  Info,
  MessageCircle,
  RotateCcw,
  Save,
} from 'lucide-react';
import type { Brand, MediaAttachment, OmsetReport, SetoranReport } from '../types';
import {
  formatNumberInput,
  formatRupiah,
  getTodayIsoDate,
  parseRupiah,
  processSelectedMediaFile,
} from '../utils/storage';

interface SetoranTabProps {
  brands: Brand[];
  reports: OmsetReport[];
  onSaveSetoran: (setoran: SetoranReport, sendWa: boolean) => boolean;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const SetoranTab: React.FC<SetoranTabProps> = ({
  brands,
  reports,
  onSaveSetoran,
  onShowToast,
}) => {
  const [brandId, setBrandId] = useState<string>(brands[0]?.id || '');
  const [outletId, setOutletId] = useState<string>(brands[0]?.outlets[0]?.id || '');
  const [tanggalOmset, setTanggalOmset] = useState<string>(getTodayIsoDate());
  const [tanggalSetor, setTanggalSetor] = useState<string>(getTodayIsoDate());
  const [pic, setPic] = useState<string>('');
  const [nominalText, setNominalText] = useState<string>('0');
  const [catatan, setCatatan] = useState<string>('');
  const [buktiSetor, setBuktiSetor] = useState<MediaAttachment | null>(null);

  useEffect(() => {
    const selectedBrand = brands.find((b) => b.id === brandId) || brands[0];
    if (selectedBrand) {
      if (selectedBrand.id !== brandId) {
        setBrandId(selectedBrand.id);
      }
      const outletExists = selectedBrand.outlets.some((o) => o.id === outletId);
      if (!outletExists) {
        setOutletId(selectedBrand.outlets[0]?.id || '');
      }
    }
  }, [brands, brandId, outletId]);

  const currentBrand = brands.find((b) => b.id === brandId);
  const outlets = currentBrand?.outlets || [];

  const matchingReports = reports.filter(
    (r) => r.outletId === outletId && r.tanggalOmset === tanggalOmset
  );
  const totalRefCash = matchingReports.reduce((sum, r) => sum + r.cash, 0);
  const nominalVal = parseRupiah(nominalText);

  const handleBrandChange = (newBrandId: string) => {
    setBrandId(newBrandId);
    const found = brands.find((b) => b.id === newBrandId);
    setOutletId(found?.outlets[0]?.id || '');
  };

  const handleApplyRefCash = () => {
    if (totalRefCash > 0) {
      setNominalText(totalRefCash.toLocaleString('id-ID'));
      onShowToast('Nominal referensi Cash diterapkan.', 'info');
    }
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedMediaFile(
      file,
      (media) => setBuktiSetor(media),
      (errMsg) => onShowToast(errMsg, 'error')
    );
    e.target.value = '';
  };

  const resetFormFields = (showNotify: boolean) => {
    setNominalText('0');
    setCatatan('');
    setBuktiSetor(null);
    if (showNotify) {
      onShowToast('Form setoran tunai di-reset.', 'info');
    }
  };

  const buildSetoran = (): SetoranReport | null => {
    if (!brandId || !outletId) {
      onShowToast('Pilih Brand dan Outlet terlebih dahulu.', 'error');
      return null;
    }
    const cleanPic = pic.trim();
    if (!cleanPic) {
      onShowToast('Nama Penyetor / PIC wajib diisi.', 'error');
      return null;
    }
    if (nominalVal <= 0) {
      onShowToast('Nominal setoran tunai tidak boleh Rp 0.', 'error');
      return null;
    }

    const brand = brands.find((b) => b.id === brandId);
    const outlet = brand?.outlets.find((o) => o.id === outletId);
    if (!brand || !outlet) return null;

    return {
      id: `set-${Date.now()}`,
      tanggalOmset,
      tanggalSetor,
      brandId: brand.id,
      brandName: brand.name,
      outletId: outlet.id,
      outletName: outlet.name,
      pic: cleanPic,
      nominal: nominalVal,
      buktiSetor: buktiSetor ? { ...buktiSetor } : null,
      catatan: catatan.trim(),
      createdAt: new Date().toISOString(),
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const setoran = buildSetoran();
    if (!setoran) return;
    if (onSaveSetoran(setoran, false)) {
      resetFormFields(false);
    }
  };

  const handleSaveAndSendWa = () => {
    const setoran = buildSetoran();
    if (!setoran) return;
    if (!setoran.buktiSetor) {
      onShowToast('Unggah foto atau file bukti setor terlebih dahulu.', 'error');
      return;
    }
    if (onSaveSetoran(setoran, true)) {
      resetFormFields(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Main Form Workspace (8 columns) */}
      <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200">
        <div className="px-6 py-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h1 className="text-lg font-bold text-slate-900 tracking-tight">
              Setoran Tunai &amp; Bukti Setor
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Catat penyetoran uang tunai ke Bank, Brankas, atau Pusat.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Pencatatan Terpisah
          </span>
        </div>

        <div className="p-6 space-y-7">
          {/* Section 1: Identitas & Tanggal */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              01. Outlet &amp; Jadwal Setoran
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Brand
                </label>
                <select
                  value={brandId}
                  onChange={(e) => handleBrandChange(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Outlet
                </label>
                <select
                  value={outletId}
                  onChange={(e) => setOutletId(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                >
                  {outlets.length > 0 ? (
                    outlets.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))
                  ) : (
                    <option value="">Belum ada outlet</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Untuk Tanggal Omset
                </label>
                <input
                  type="date"
                  value={tanggalOmset}
                  onChange={(e) => setTanggalOmset(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Tanggal Setor Uang
                </label>
                <input
                  type="date"
                  value={tanggalSetor}
                  onChange={(e) => setTanggalSetor(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Penyetor / PIC
                </label>
                <input
                  type="text"
                  value={pic}
                  onChange={(e) => setPic(e.target.value)}
                  placeholder="Contoh: Budi Santoso"
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                />
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 2: Nominal & Referensi */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              02. Nominal Setoran Tunai
            </h2>

            <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-2.5 text-xs text-slate-600">
                <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold text-slate-800 block">
                    Referensi Omset Cash Tercatat
                  </span>
                  {matchingReports.length > 0 ? (
                    <span>
                      Ditemukan {matchingReports.length} laporan omset dengan total Cash{' '}
                      <strong className="font-mono text-slate-900">
                        {formatRupiah(totalRefCash)}
                      </strong>
                      .
                    </span>
                  ) : (
                    <span>Belum ada laporan omset tercatat untuk outlet dan tanggal ini.</span>
                  )}
                </div>
              </div>

              {matchingReports.length > 0 && totalRefCash > 0 && (
                <button
                  type="button"
                  onClick={handleApplyRefCash}
                  className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold transition whitespace-nowrap shrink-0"
                >
                  Gunakan Nominal
                </button>
              )}
            </div>

            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={nominalText}
                onChange={(e) => setNominalText(formatNumberInput(e.target.value))}
                required
                className="w-full h-12 pl-11 pr-4 text-lg font-mono font-bold tabular-nums text-amber-800 bg-amber-50/40 rounded-lg border border-amber-300 focus:bg-white focus:border-amber-600 focus:ring-2 focus:ring-amber-500/15 outline-none transition"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: Bukti & Catatan */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              03. Bukti Setoran &amp; Keterangan
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Foto / File Bukti Setor
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-dashed border-slate-300 hover:border-amber-500 hover:bg-amber-50/40 cursor-pointer transition text-sm font-semibold text-slate-700">
                  <Camera className="w-4 h-4 text-amber-600" />
                  <span>Foto Langsung</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleMediaChange}
                    className="hidden"
                  />
                </label>

                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-dashed border-slate-300 hover:border-amber-500 hover:bg-amber-50/40 cursor-pointer transition text-sm font-semibold text-slate-700">
                  <Images className="w-4 h-4 text-slate-600" />
                  <span>Ambil dari Galeri</span>
                  <input
                    type="file"
                    accept="image/*,application/pdf"
                    onChange={handleMediaChange}
                    className="hidden"
                  />
                </label>
              </div>

              {buktiSetor && (
                <div className="mt-3 p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {buktiSetor.type.startsWith('image/') ? (
                      <img
                        src={buktiSetor.dataUrl}
                        alt="Preview Bukti Setor"
                        className="w-12 h-12 object-cover rounded-md border border-slate-200 bg-white shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-md bg-red-50 text-red-600 border border-red-200 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {buktiSetor.name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">{buktiSetor.sizeLabel}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBuktiSetor(null)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-md transition shrink-0"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Keterangan Setoran (Opsional)
              </label>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Nomor referensi transfer, nama bank tujuan, atau catatan selisih..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Summary & Action Sidebar (4 columns) */}
      <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Nominal Setoran
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-amber-700 mt-1.5">
              {formatRupiah(nominalVal)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {currentBrand?.name || '-'} · {outlets.find((o) => o.id === outletId)?.name || '-'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2 text-xs text-slate-600">
            <div className="flex items-center justify-between">
              <span>Tanggal Omset</span>
              <span className="font-mono font-medium text-slate-900">{tanggalOmset}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Tanggal Setor</span>
              <span className="font-mono font-medium text-slate-900">{tanggalSetor}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>Lampiran Bukti</span>
              <span className="font-medium text-slate-900">
                {buktiSetor ? 'Siap dikirim' : 'Belum diunggah'}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <button
              type="submit"
              className="w-full h-11 px-4 rounded-lg bg-[#0B2545] hover:bg-[#133561] text-white text-sm font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Simpan Setoran Tunai
            </button>

            <button
              type="button"
              onClick={handleSaveAndSendWa}
              className="w-full h-11 px-4 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-sm font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              Simpan &amp; Kirim WA + Gambar
            </button>

            <button
              type="button"
              onClick={() => resetFormFields(true)}
              className="w-full h-10 px-4 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-semibold transition flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Form
            </button>
          </div>
        </div>
      </aside>
    </form>
  );
};
