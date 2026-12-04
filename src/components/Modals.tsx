import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Image as ImageIcon,
  MessageCircle,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type {
  Brand,
  ConfirmState,
  OmsetReport,
  SetoranReport,
  WaGuideState,
} from '../types';
import {
  convertImageBlobToPng,
  formatNumberInput,
  formatRupiah,
  parseRupiah,
} from '../utils/storage';

interface DetailModalProps {
  report: OmsetReport | null;
  setoran: SetoranReport | null;
  onClose: () => void;
  onSendOmsetWa: (report: OmsetReport, withImage: boolean) => void;
  onSendSetoranWa: (setoran: SetoranReport, withImage: boolean) => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  report,
  setoran,
  onClose,
  onSendOmsetWa,
  onSendSetoranWa,
}) => {
  if (!report && !setoran) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full shadow-xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-base text-slate-900">
            {report ? 'Detail Rincian Omset Harian' : 'Detail & Bukti Setoran Tunai'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm overflow-y-auto">
          {report && (
            <>
              <div className="pb-3 border-b border-slate-100 space-y-1">
                <p className="text-xs font-semibold text-sky-700 uppercase tracking-wider">
                  {report.brandName}
                </p>
                <p className="text-lg font-bold text-slate-900">{report.outletName}</p>
                <p className="text-xs text-slate-500">
                  <span className="font-mono">{report.tanggalOmset}</span> · {report.shift} · Kasir:{' '}
                  <strong className="text-slate-700">{report.pic}</strong>
                </p>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Rincian Penerimaan
                </p>
                <div className="flex justify-between py-2 border-b border-slate-100 font-semibold text-emerald-700">
                  <span>Tunai (Cash)</span>
                  <span className="font-mono tabular-nums">{formatRupiah(report.cash)}</span>
                </div>
                <div className="space-y-1">
                  {report.edcs.map((e, i) => (
                    <div
                      key={`${e.name}-${i}`}
                      className="flex justify-between py-1.5 border-b border-slate-100/70"
                    >
                      <span className="text-slate-600">{e.name}</span>
                      <span className="font-mono font-medium tabular-nums text-slate-800">
                        {formatRupiah(e.amount)}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="flex justify-between py-2 font-semibold text-sky-700">
                  <span>Subtotal EDC Bank</span>
                  <span className="font-mono tabular-nums">{formatRupiah(report.totalEdc)}</span>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-4 rounded-lg flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider text-slate-300">Total Omset</span>
                <span className="text-xl font-mono font-bold tabular-nums text-white">
                  {formatRupiah(report.totalOmset)}
                </span>
              </div>

              {report.buktiOmset && (
                <MediaPreviewBox media={report.buktiOmset} label="Bukti Omset" />
              )}

              {report.catatan && (
                <div className="text-xs bg-slate-50 text-slate-700 p-3 rounded-lg border border-slate-200">
                  <strong className="text-slate-900">Keterangan:</strong> {report.catatan}
                </div>
              )}
            </>
          )}

          {setoran && (
            <>
              <div className="pb-3 border-b border-slate-100 space-y-1">
                <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider">
                  {setoran.brandName}
                </p>
                <p className="text-lg font-bold text-slate-900">{setoran.outletName}</p>
                <p className="text-xs text-slate-500">
                  Omset: <span className="font-mono">{setoran.tanggalOmset}</span> · Setor:{' '}
                  <span className="font-mono">{setoran.tanggalSetor}</span> · PIC:{' '}
                  <strong className="text-slate-700">{setoran.pic}</strong>
                </p>
              </div>

              <div className="bg-slate-900 text-white p-4 rounded-lg flex justify-between items-center">
                <span className="text-xs uppercase tracking-wider text-slate-300">
                  Nominal Setoran Tunai
                </span>
                <span className="text-xl font-mono font-bold tabular-nums text-amber-300">
                  {formatRupiah(setoran.nominal)}
                </span>
              </div>

              {setoran.buktiSetor ? (
                <MediaPreviewBox media={setoran.buktiSetor} label="Bukti Setor" />
              ) : (
                <p className="text-xs text-slate-500 italic bg-slate-50 p-3 rounded-lg border border-slate-200 text-center">
                  Tidak ada lampiran bukti setor.
                </p>
              )}

              {setoran.catatan && (
                <div className="text-xs bg-slate-50 text-slate-700 p-3 rounded-lg border border-slate-200">
                  <strong className="text-slate-900">Keterangan:</strong> {setoran.catatan}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2">
            {report && (
              <>
                <button
                  type="button"
                  onClick={() => onSendOmsetWa(report, false)}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WA Teks
                </button>
                {report.buktiOmset && (
                  <button
                    type="button"
                    onClick={() => onSendOmsetWa(report, true)}
                    className="px-3 py-2 bg-sky-600 hover:bg-sky-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    WA + Gambar
                  </button>
                )}
              </>
            )}
            {setoran && (
              <>
                <button
                  type="button"
                  onClick={() => onSendSetoranWa(setoran, false)}
                  className="px-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WA Teks
                </button>
                {setoran.buktiSetor && (
                  <button
                    type="button"
                    onClick={() => onSendSetoranWa(setoran, true)}
                    className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    WA + Gambar
                  </button>
                )}
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 whitespace-nowrap"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};

const MediaPreviewBox: React.FC<{
  media: NonNullable<OmsetReport['buktiOmset']>;
  label: string;
}> = ({ media, label }) => {
  if (media.type.startsWith('image/')) {
    return (
      <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700 truncate">
            {label}: {media.name}
          </span>
          <a
            href={media.dataUrl}
            download={media.name}
            className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0"
          >
            <Download className="w-3.5 h-3.5" />
            Unduh
          </a>
        </div>
        <img
          src={media.dataUrl}
          alt={label}
          className="w-full max-h-60 object-contain rounded-md bg-white border border-slate-200"
        />
      </div>
    );
  }

  return (
    <div className="border border-slate-200 rounded-lg p-3.5 bg-slate-50 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2.5 min-w-0">
        <FileText className="w-6 h-6 text-red-600 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-800 truncate">{media.name}</p>
          <p className="text-xs text-slate-500">Dokumen {label}</p>
        </div>
      </div>
      <a
        href={media.dataUrl}
        download={media.name}
        className="px-3 py-1.5 bg-sky-600 text-white text-xs font-semibold rounded-lg hover:bg-sky-700 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
      >
        <Download className="w-3.5 h-3.5" />
        Unduh
      </a>
    </div>
  );
};

interface EditOmsetModalProps {
  report: OmsetReport | null;
  brands: Brand[];
  onClose: () => void;
  onSave: (updated: OmsetReport) => void;
}

export const EditOmsetModal: React.FC<EditOmsetModalProps> = ({
  report,
  brands,
  onClose,
  onSave,
}) => {
  const [brandId, setBrandId] = useState('');
  const [outletId, setOutletId] = useState('');
  const [tanggalOmset, setTanggalOmset] = useState('');
  const [shift, setShift] = useState('Full Day');
  const [pic, setPic] = useState('');
  const [cashText, setCashText] = useState('0');
  const [edcs, setEdcs] = useState<{ uid: string; name: string; amountText: string }[]>([]);
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (!report) return;
    setBrandId(report.brandId);
    setOutletId(report.outletId);
    setTanggalOmset(report.tanggalOmset);
    setShift(report.shift);
    setPic(report.pic);
    setCashText(report.cash.toLocaleString('id-ID'));
    setEdcs(
      report.edcs.map((e, i) => ({
        uid: `edit-edc-${i}-${Date.now()}`,
        name: e.name,
        amountText: e.amount.toLocaleString('id-ID'),
      }))
    );
    setCatatan(report.catatan || '');
  }, [report]);

  if (!report) return null;

  const selectedBrand = brands.find((b) => b.id === brandId);
  const outlets = selectedBrand?.outlets || [];
  const cashVal = parseRupiah(cashText);
  const totalEdc = edcs.reduce((sum, e) => sum + parseRupiah(e.amountText), 0);
  const totalOmset = cashVal + totalEdc;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = brands.find((b) => b.id === brandId);
    const outlet = brand?.outlets.find((o) => o.id === outletId);
    if (!brand || !outlet) return;

    onSave({
      ...report,
      brandId: brand.id,
      brandName: brand.name,
      outletId: outlet.id,
      outletName: outlet.name,
      tanggalOmset,
      shift,
      pic: pic.trim(),
      cash: cashVal,
      edcs: edcs.map((row) => ({
        name: row.name.trim() || 'EDC',
        amount: parseRupiah(row.amountText),
      })),
      totalEdc,
      totalOmset,
      catatan: catatan.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-xl w-full shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-base text-slate-900">Edit Laporan Omset (Admin)</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal edit"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
              <select
                value={brandId}
                onChange={(e) => {
                  const nextBrandId = e.target.value;
                  setBrandId(nextBrandId);
                  const found = brands.find((b) => b.id === nextBrandId);
                  setOutletId(found?.outlets[0]?.id || '');
                }}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Outlet</label>
              <select
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tanggal Omset
              </label>
              <input
                type="date"
                value={tanggalOmset}
                onChange={(e) => setTanggalOmset(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm font-mono bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Shift</label>
              <select
                value={shift}
                onChange={(e) => setShift(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              >
                <option value="Full Day">Full Day (Seharian)</option>
                <option value="Shift 1 (Pagi)">Shift 1 (Pagi)</option>
                <option value="Shift 2 (Sore/Malam)">Shift 2 (Sore/Malam)</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Kasir / PIC
              </label>
              <input
                type="text"
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Penerimaan Tunai (Cash)
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={cashText}
                onChange={(e) => setCashText(formatNumberInput(e.target.value))}
                required
                className="w-full h-10 pl-9 pr-3 font-mono font-bold tabular-nums text-slate-900 rounded-lg border border-slate-300"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="block text-xs font-semibold text-slate-700">
                Rincian EDC Bank / QRIS
              </label>
              <button
                type="button"
                onClick={() =>
                  setEdcs((prev) => [
                    ...prev,
                    { uid: `edit-edc-${Date.now()}`, name: '', amountText: '0' },
                  ])
                }
                className="text-xs font-semibold text-sky-600 hover:underline inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Tambah EDC
              </button>
            </div>
            <div className="space-y-2">
              {edcs.map((row) => (
                <div key={row.uid} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) =>
                      setEdcs((prev) =>
                        prev.map((item) =>
                          item.uid === row.uid ? { ...item, name: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Nama EDC"
                    required
                    className="flex-1 h-9 border border-slate-300 rounded-lg px-3 text-xs font-medium"
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.amountText}
                    onChange={(e) =>
                      setEdcs((prev) =>
                        prev.map((item) =>
                          item.uid === row.uid
                            ? { ...item, amountText: formatNumberInput(e.target.value) }
                            : item
                        )
                      )
                    }
                    className="w-36 h-9 border border-slate-300 rounded-lg px-3 text-right text-xs font-mono font-semibold tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setEdcs((prev) => prev.filter((item) => item.uid !== row.uid))}
                    aria-label="Hapus EDC"
                    className="p-2 text-slate-400 hover:text-red-600 rounded-lg"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Keterangan (Opsional)
            </label>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="bg-slate-900 text-white p-3.5 rounded-lg flex justify-between items-center">
            <span className="text-xs uppercase tracking-wider text-slate-300">Total Omset Baru</span>
            <span className="text-lg font-mono font-bold tabular-nums text-emerald-400">
              {formatRupiah(totalOmset)}
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-[#0B2545] hover:bg-[#133561] text-white font-semibold text-xs"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface EditSetoranModalProps {
  setoran: SetoranReport | null;
  brands: Brand[];
  onClose: () => void;
  onSave: (updated: SetoranReport) => void;
}

export const EditSetoranModal: React.FC<EditSetoranModalProps> = ({
  setoran,
  brands,
  onClose,
  onSave,
}) => {
  const [brandId, setBrandId] = useState('');
  const [outletId, setOutletId] = useState('');
  const [tanggalOmset, setTanggalOmset] = useState('');
  const [tanggalSetor, setTanggalSetor] = useState('');
  const [pic, setPic] = useState('');
  const [nominalText, setNominalText] = useState('0');
  const [catatan, setCatatan] = useState('');

  useEffect(() => {
    if (!setoran) return;
    setBrandId(setoran.brandId);
    setOutletId(setoran.outletId);
    setTanggalOmset(setoran.tanggalOmset);
    setTanggalSetor(setoran.tanggalSetor);
    setPic(setoran.pic);
    setNominalText(setoran.nominal.toLocaleString('id-ID'));
    setCatatan(setoran.catatan || '');
  }, [setoran]);

  if (!setoran) return null;

  const selectedBrand = brands.find((b) => b.id === brandId);
  const outlets = selectedBrand?.outlets || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const brand = brands.find((b) => b.id === brandId);
    const outlet = brand?.outlets.find((o) => o.id === outletId);
    if (!brand || !outlet) return;

    onSave({
      ...setoran,
      brandId: brand.id,
      brandName: brand.name,
      outletId: outlet.id,
      outletName: outlet.name,
      tanggalOmset,
      tanggalSetor,
      pic: pic.trim(),
      nominal: parseRupiah(nominalText),
      catatan: catatan.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-lg w-full shadow-xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between shrink-0">
          <h3 className="font-bold text-base text-slate-900">Edit Setoran Tunai (Admin)</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal edit setoran"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-sm overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Brand</label>
              <select
                value={brandId}
                onChange={(e) => {
                  const nextBrandId = e.target.value;
                  setBrandId(nextBrandId);
                  const found = brands.find((b) => b.id === nextBrandId);
                  setOutletId(found?.outlets[0]?.id || '');
                }}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">Outlet</label>
              <select
                value={outletId}
                onChange={(e) => setOutletId(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              >
                {outlets.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tanggal Omset
              </label>
              <input
                type="date"
                value={tanggalOmset}
                onChange={(e) => setTanggalOmset(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm font-mono bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Tanggal Setor
              </label>
              <input
                type="date"
                value={tanggalSetor}
                onChange={(e) => setTanggalSetor(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm font-mono bg-white"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-600 mb-1">
                Nama Penyetor / PIC
              </label>
              <input
                type="text"
                value={pic}
                onChange={(e) => setPic(e.target.value)}
                required
                className="w-full h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nominal Setoran Tunai
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-xs font-semibold text-slate-400">
                Rp
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={nominalText}
                onChange={(e) => setNominalText(formatNumberInput(e.target.value))}
                required
                className="w-full h-10 pl-9 pr-3 font-mono font-bold tabular-nums text-amber-800 bg-amber-50/50 rounded-lg border border-amber-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-600 mb-1">
              Keterangan (Opsional)
            </label>
            <textarea
              rows={2}
              value={catatan}
              onChange={(e) => setCatatan(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs"
            >
              Simpan Perubahan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface WaGuideModalProps {
  guide: WaGuideState;
  onClose: () => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const WaGuideModal: React.FC<WaGuideModalProps> = ({
  guide,
  onClose,
  onShowToast,
}) => {
  if (!guide.isOpen) return null;

  const handleCopyImage = async () => {
    if (!guide.imageDataUrl) return;
    try {
      const res = await fetch(guide.imageDataUrl);
      const blob = await res.blob();
      const pngBlob = await convertImageBlobToPng(blob);
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': pngBlob })]);
      onShowToast('Gambar disalin ke clipboard. Tempel (Ctrl+V) di WhatsApp.', 'success');
    } catch {
      onShowToast('Gunakan file gambar yang sudah otomatis terunduh.', 'info');
    }
  };

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-md w-full shadow-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-emerald-600" />
            Kirim WA + Gambar Bukti
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panduan WA"
            className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-sm">
          <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-3.5 text-emerald-900 space-y-1">
            <p className="font-semibold flex items-center gap-1.5 text-xs">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              Teks laporan tersalin otomatis ke clipboard
            </p>
            <p className="text-xs text-emerald-800">
              File gambar bukti juga telah diunduh agar mudah dilampirkan di WhatsApp.
            </p>
          </div>

          {guide.imageDataUrl && (
            <div className="text-center bg-slate-50 p-3 rounded-lg border border-slate-200 space-y-2">
              <img
                src={guide.imageDataUrl}
                alt="Bukti Setor"
                className="max-h-36 mx-auto rounded-md border border-slate-200 bg-white"
              />
              <button
                type="button"
                onClick={handleCopyImage}
                className="inline-flex items-center gap-1.5 text-xs font-semibold bg-slate-900 text-white px-3 py-1.5 rounded-lg hover:bg-slate-800 transition"
              >
                <Copy className="w-3.5 h-3.5" />
                Salin Gambar ke Clipboard
              </button>
            </div>
          )}

          <ol className="list-decimal list-inside text-xs text-slate-600 space-y-1.5 bg-slate-50 p-3.5 rounded-lg border border-slate-200">
            <li>Klik tombol Buka WhatsApp Sekarang di bawah.</li>
            <li>Pilih kontak atau grup tujuan, lalu tempel teks laporan (Paste / Ctrl+V).</li>
            <li>Lampirkan file bukti yang terunduh atau tempel gambar dari clipboard, lalu kirim.</li>
          </ol>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 h-10 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
            >
              Tutup
            </button>
            <a
              href={guide.waUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="w-2/3 h-10 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Buka WhatsApp Sekarang
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

interface ConfirmModalProps {
  state: ConfirmState;
  onClose: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({ state, onClose }) => {
  if (!state.isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-slate-900/50 backdrop-blur-[2px] z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white rounded-xl border border-slate-200 max-w-sm w-full shadow-xl p-6 text-center space-y-4">
        <div className="w-11 h-11 rounded-full bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="font-bold text-base text-slate-900">{state.title}</h3>
          <p className="text-xs text-slate-500 mt-1">{state.message}</p>
        </div>
        <div className="flex gap-3 pt-1">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 h-10 rounded-lg border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              state.onConfirm?.();
              onClose();
            }}
            className="flex-1 h-10 rounded-lg bg-red-600 text-white font-semibold text-xs hover:bg-red-700"
          >
            Ya, Hapus
          </button>
        </div>
      </div>
    </div>
  );
};
