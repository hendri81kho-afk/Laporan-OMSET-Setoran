import React, { useEffect, useState } from 'react';
import {
  Camera,
  FileText,
  Images,
  MessageCircle,
  Plus,
  RotateCcw,
  Save,
  Trash2,
} from 'lucide-react';
import type { Brand, MediaAttachment, OmsetReport } from '../types';
import {
  formatNumberInput,
  formatRupiah,
  getTodayIsoDate,
  parseRupiah,
  processSelectedMediaFile,
} from '../utils/storage';

interface EdcRowState {
  uid: string;
  name: string;
  amountText: string;
}

interface KasirTabProps {
  brands: Brand[];
  defaultEdcs: string[];
  onSaveReport: (report: OmsetReport, sendWa: boolean) => boolean;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const KasirTab: React.FC<KasirTabProps> = ({
  brands,
  defaultEdcs,
  onSaveReport,
  onShowToast,
}) => {
  const [brandId, setBrandId] = useState<string>(brands[0]?.id || '');
  const [outletId, setOutletId] = useState<string>(brands[0]?.outlets[0]?.id || '');
  const [tanggalOmset, setTanggalOmset] = useState<string>(getTodayIsoDate());
  const [shift, setShift] = useState<string>('Full Day');
  const [pic, setPic] = useState<string>('');
  const [cashText, setCashText] = useState<string>('0');
  const [edcRows, setEdcRows] = useState<EdcRowState[]>(() =>
    defaultEdcs.map((name, idx) => ({
      uid: `edc-${idx}-${Date.now()}`,
      name,
      amountText: '0',
    }))
  );
  const [catatan, setCatatan] = useState<string>('');
  const [buktiOmset, setBuktiOmset] = useState<MediaAttachment | null>(null);

  // Sync brand/outlet when brands list updates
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

  // Keep default EDC list synced when admin updates defaultEdcs (only if rows haven't been filled yet)
  useEffect(() => {
    const allZero = edcRows.every((r) => parseRupiah(r.amountText) === 0);
    if (allZero) {
      setEdcRows(
        defaultEdcs.map((name, idx) => ({
          uid: `edc-${idx}-${Date.now()}`,
          name,
          amountText: '0',
        }))
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultEdcs]);

  const currentBrand = brands.find((b) => b.id === brandId);
  const outlets = currentBrand?.outlets || [];

  const cashVal = parseRupiah(cashText);
  const totalEdc = edcRows.reduce((sum, row) => sum + parseRupiah(row.amountText), 0);
  const grandTotal = cashVal + totalEdc;

  const handleBrandChange = (newBrandId: string) => {
    setBrandId(newBrandId);
    const found = brands.find((b) => b.id === newBrandId);
    setOutletId(found?.outlets[0]?.id || '');
  };

  const handleAddEdcRow = () => {
    setEdcRows((prev) => [
      ...prev,
      { uid: `edc-${Date.now()}-${Math.random()}`, name: '', amountText: '0' },
    ]);
  };

  const handleRemoveEdcRow = (uid: string) => {
    if (edcRows.length <= 1) {
      onShowToast('Minimal harus ada 1 baris EDC Bank atau QRIS.', 'error');
      return;
    }
    setEdcRows((prev) => prev.filter((r) => r.uid !== uid));
  };

  const handleEdcChange = (uid: string, field: 'name' | 'amountText', value: string) => {
    setEdcRows((prev) =>
      prev.map((row) =>
        row.uid === uid
          ? {
              ...row,
              [field]: field === 'amountText' ? formatNumberInput(value) : value,
            }
          : row
      )
    );
  };

  const handleMediaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processSelectedMediaFile(
      file,
      (media) => setBuktiOmset(media),
      (errMsg) => onShowToast(errMsg, 'error')
    );
    e.target.value = '';
  };

  const resetFormFields = (showNotify: boolean) => {
    setCashText('0');
    setCatatan('');
    setBuktiOmset(null);
    setEdcRows(
      defaultEdcs.map((name, idx) => ({
        uid: `edc-${idx}-${Date.now()}`,
        name,
        amountText: '0',
      }))
    );
    if (showNotify) {
      onShowToast('Form omset berhasil di-reset.', 'info');
    }
  };

  const buildReport = (): OmsetReport | null => {
    if (!brandId || !outletId) {
      onShowToast('Pilih Brand dan Outlet terlebih dahulu.', 'error');
      return null;
    }
    const cleanPic = pic.trim();
    if (!cleanPic) {
      onShowToast('Nama Kasir / PIC wajib diisi.', 'error');
      return null;
    }
    if (grandTotal <= 0) {
      onShowToast('Total omset tidak boleh Rp 0.', 'error');
      return null;
    }

    const brand = brands.find((b) => b.id === brandId);
    const outlet = brand?.outlets.find((o) => o.id === outletId);
    if (!brand || !outlet) return null;

    const edcs = edcRows.map((row) => ({
      name: row.name.trim() || 'EDC Lainnya',
      amount: parseRupiah(row.amountText),
    }));

    return {
      id: `rep-${Date.now()}`,
      tanggalOmset,
      brandId: brand.id,
      brandName: brand.name,
      outletId: outlet.id,
      outletName: outlet.name,
      shift,
      pic: cleanPic,
      cash: cashVal,
      edcs,
      totalEdc,
      totalOmset: grandTotal,
      buktiOmset: buktiOmset ? { ...buktiOmset } : null,
      catatan: catatan.trim(),
      createdAt: new Date().toISOString(),
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const report = buildReport();
    if (!report) return;
    if (onSaveReport(report, false)) {
      resetFormFields(false);
    }
  };

  const handleSaveAndSendWa = () => {
    const report = buildReport();
    if (!report) return;
    if (!report.buktiOmset) {
      onShowToast('Ambil foto langsung atau pilih gambar bukti dari galeri terlebih dahulu.', 'error');
      return;
    }
    if (onSaveReport(report, true)) {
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
              Input Omset Harian
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Catat penerimaan Cash dan EDC Bank harian outlet.
            </p>
          </div>
          <span className="text-xs text-slate-500 font-medium whitespace-nowrap">
            Kasir &amp; Operasional
          </span>
        </div>

        <div className="p-6 space-y-7">
          {/* Section 1: Outlet & Waktu */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              01. Identitas Outlet &amp; Shift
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
                  Tanggal Omset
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
                  Shift / Sesi
                </label>
                <select
                  value={shift}
                  onChange={(e) => setShift(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm font-medium text-slate-900 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
                >
                  <option value="Full Day">Full Day (Seharian)</option>
                  <option value="Shift 1 (Pagi)">Shift 1 (Pagi)</option>
                  <option value="Shift 2 (Sore/Malam)">Shift 2 (Sore/Malam)</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Nama Kasir / PIC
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

          {/* Section 2: Tunai / Cash */}
          <div className="space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              02. Penerimaan Tunai (Cash)
            </h2>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-sm font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={cashText}
                onChange={(e) => setCashText(formatNumberInput(e.target.value))}
                required
                className="w-full h-12 pl-11 pr-4 text-lg font-mono font-bold tabular-nums text-slate-900 bg-slate-50/70 rounded-lg border border-slate-300 focus:bg-white focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
              />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 3: EDC Bank & QRIS */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  03. Penerimaan EDC Bank &amp; QRIS
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Edit nama mesin EDC langsung atau tambahkan baris bank lainnya.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddEdcRow}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-sky-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 transition whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah EDC
              </button>
            </div>

            <div className="space-y-2">
              {edcRows.map((row) => (
                <div
                  key={row.uid}
                  className="flex flex-col sm:flex-row sm:items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/50"
                >
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => handleEdcChange(row.uid, 'name', e.target.value)}
                    placeholder="Nama Bank / EDC (mis: EDC BCA)"
                    required
                    className="flex-1 h-9 bg-white border border-slate-300 rounded-md px-3 text-sm font-medium text-slate-800 focus:border-sky-600 outline-none"
                  />
                  <div className="flex items-center gap-2">
                    <div className="relative flex-1 sm:w-48">
                      <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-semibold text-slate-400">
                        Rp
                      </span>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={row.amountText}
                        onChange={(e) => handleEdcChange(row.uid, 'amountText', e.target.value)}
                        className="w-full h-9 pl-9 pr-3 text-right font-mono font-semibold tabular-nums text-slate-900 bg-white border border-slate-300 rounded-md text-sm focus:border-sky-600 outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveEdcRow(row.uid)}
                      aria-label="Hapus baris EDC"
                      className="h-9 w-9 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Section 4: Keterangan & Bukti Closing */}
          <div className="space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              04. Catatan &amp; Bukti Struk Closing
            </h2>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Keterangan Tambahan (Opsional)
              </label>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan transaksi harian, promo, atau selisih kas..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Foto Bukti Omset / Struk Closing
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-dashed border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 cursor-pointer transition text-sm font-semibold text-slate-700">
                  <Camera className="w-4 h-4 text-sky-600" />
                  <span>Foto Langsung</span>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleMediaChange}
                    className="hidden"
                  />
                </label>

                <label className="flex items-center justify-center gap-2 h-11 px-4 rounded-lg border border-dashed border-slate-300 hover:border-sky-500 hover:bg-sky-50/40 cursor-pointer transition text-sm font-semibold text-slate-700">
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

              {buktiOmset && (
                <div className="mt-3 p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    {buktiOmset.type.startsWith('image/') ? (
                      <img
                        src={buktiOmset.dataUrl}
                        alt="Preview Bukti Omset"
                        className="w-12 h-12 object-cover rounded-md border border-slate-200 bg-white shrink-0"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-md bg-red-50 text-red-600 border border-red-200 flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {buktiOmset.name}
                      </p>
                      <p className="text-xs text-slate-500 font-mono">{buktiOmset.sizeLabel}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBuktiOmset(null)}
                    className="px-2.5 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-md transition shrink-0"
                  >
                    Hapus
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Summary & Action Sidebar (4 columns) */}
      <aside className="lg:col-span-4 lg:sticky lg:top-20 space-y-4">
        <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Ringkasan Real-Time
            </p>
            <p className="text-2xl font-mono font-bold tabular-nums text-slate-900 mt-1.5">
              {formatRupiah(grandTotal)}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              {currentBrand?.name || '-'} · {outlets.find((o) => o.id === outletId)?.name || '-'}
            </p>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Tunai (Cash)</span>
              <span className="font-mono font-semibold tabular-nums text-emerald-700">
                {formatRupiah(cashVal)}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600">Non-Tunai (EDC/QRIS)</span>
              <span className="font-mono font-semibold tabular-nums text-sky-700">
                {formatRupiah(totalEdc)}
              </span>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2.5">
            <button
              type="submit"
              className="w-full h-11 px-4 rounded-lg bg-[#0B2545] hover:bg-[#133561] text-white text-sm font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap"
            >
              <Save className="w-4 h-4" />
              Simpan Laporan Omset
            </button>

            <button
              type="button"
              onClick={handleSaveAndSendWa}
              className="w-full h-11 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold transition flex items-center justify-center gap-2 whitespace-nowrap"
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
