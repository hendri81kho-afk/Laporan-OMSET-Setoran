import React, { useState } from 'react';
import {
  Eye,
  Image as ImageIcon,
  Lock,
  LogIn,
  LogOut,
  MessageCircle,
  ShieldCheck,
} from 'lucide-react';
import type {
  Brand,
  OmsetReport,
  SetoranReport,
  SupervisorAccess,
} from '../types';
import { formatRupiah } from '../utils/storage';
import { KiaLogo } from './KiaLogo';

interface SupervisorTabProps {
  brands: Brand[];
  reports: OmsetReport[];
  setorans: SetoranReport[];
  supervisors: SupervisorAccess[];
  spvSession: SupervisorAccess | null;
  onLogin: (spv: SupervisorAccess) => void;
  onLogout: () => void;
  onOpenOmsetDetail: (report: OmsetReport) => void;
  onOpenSetoranDetail: (setoran: SetoranReport) => void;
  onSendOmsetWa: (report: OmsetReport, withImage: boolean) => void;
  onSendSetoranWa: (setoran: SetoranReport, withImage: boolean) => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const SupervisorTab: React.FC<SupervisorTabProps> = ({
  brands,
  reports,
  setorans,
  supervisors,
  spvSession,
  onLogin,
  onLogout,
  onOpenOmsetDetail,
  onOpenSetoranDetail,
  onSendOmsetWa,
  onSendSetoranWa,
  onShowToast,
}) => {
  const [accessCodeInput, setAccessCodeInput] = useState('');
  const [viewMode, setViewMode] = useState<'omset' | 'setoran'>('omset');

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const code = accessCodeInput.trim().toUpperCase();
    if (!code) return;

    const foundSpv = supervisors.find((s) => s.accessCode.toUpperCase() === code);
    if (!foundSpv) {
      onShowToast('Kode akses tidak valid atau belum didaftarkan oleh Admin.', 'error');
      return;
    }

    const brand = brands.find((b) => b.id === foundSpv.brandId);
    const outlet = brand?.outlets.find((o) => o.id === foundSpv.outletId);
    if (!brand || !outlet) {
      onShowToast('Outlet penugasan sudah tidak aktif. Hubungi Admin.', 'error');
      return;
    }

    setAccessCodeInput('');
    onLogin(foundSpv);
    onShowToast(`Selamat datang, ${foundSpv.name} (${outlet.name})`, 'success');
  };

  if (!spvSession) {
    return (
      <div className="max-w-md mx-auto mt-6 bg-white rounded-xl border border-slate-200 p-7">
        <div className="flex flex-col items-center text-center mb-6 space-y-3">
          <KiaLogo variant="card" showTagline />
          <div className="pt-2">
            <h1 className="text-lg font-bold text-slate-900">Portal Supervisor Outlet</h1>
            <p className="text-sm text-slate-500 mt-1">
              Masukkan Kode Akses Supervisor yang diberikan Admin untuk melihat laporan outlet bertugas.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            Kode bawaan: <span className="font-mono font-semibold text-slate-800">SPV-SNP</span>{' '}
            atau <span className="font-mono font-semibold text-slate-800">SPV-MTG</span>
          </p>
        </div>

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Kode Akses Supervisor
            </label>
            <input
              type="text"
              value={accessCodeInput}
              onChange={(e) => setAccessCodeInput(e.target.value)}
              placeholder="SPV-XXX"
              required
              className="w-full h-11 text-center uppercase tracking-widest font-mono text-base font-bold rounded-lg border border-slate-300 bg-white px-3.5 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
            />
          </div>
          <button
            type="submit"
            className="w-full h-11 bg-[#0B2545] hover:bg-[#133561] text-white text-sm font-semibold rounded-lg transition flex items-center justify-center gap-2"
          >
            <LogIn className="w-4 h-4" />
            Masuk ke Outlet Bertugas
          </button>
        </form>
      </div>
    );
  }

  const activeSpv = supervisors.find((s) => s.id === spvSession.id) || spvSession;
  const brand = brands.find((b) => b.id === activeSpv.brandId);
  const outlet = brand?.outlets.find((o) => o.id === activeSpv.outletId);

  if (!brand || !outlet) {
    return (
      <div className="max-w-md mx-auto bg-white rounded-xl border border-slate-200 p-6 text-center space-y-4">
        <p className="text-sm text-slate-600">Outlet penugasan tidak ditemukan.</p>
        <button
          type="button"
          onClick={onLogout}
          className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
        >
          Keluar
        </button>
      </div>
    );
  }

  const outletReports = reports.filter((r) => r.outletId === outlet.id);
  const outletSetorans = setorans.filter((s) => s.outletId === outlet.id);

  const sumTotal = outletReports.reduce((acc, r) => acc + r.totalOmset, 0);
  const sumCash = outletReports.reduce((acc, r) => acc + r.cash, 0);
  const sumEdc = outletReports.reduce((acc, r) => acc + r.totalEdc, 0);
  const sumSetoran = outletSetorans.reduce((acc, s) => acc + s.nominal, 0);

  return (
    <div className="space-y-6">
      {/* Header Outlet Terkunci */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-lg bg-slate-100 text-[#0B2545] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-sky-700">{brand.name}</span>
              <span aria-hidden="true">·</span>
              <span>PIC SPV: {activeSpv.name}</span>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1">
                <Lock className="w-3 h-3" /> Akses 1 Outlet
              </span>
            </div>
            <h1 className="text-xl font-bold text-slate-900 mt-0.5">{outlet.name}</h1>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="h-9 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 self-start sm:self-center whitespace-nowrap"
        >
          <LogOut className="w-3.5 h-3.5" />
          Keluar
        </button>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Omset Outlet
          </p>
          <p className="text-2xl font-mono font-bold tabular-nums text-slate-900 mt-1.5">
            {formatRupiah(sumTotal)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Tunai (Cash)
          </p>
          <p className="text-2xl font-mono font-bold tabular-nums text-emerald-700 mt-1.5">
            {formatRupiah(sumCash)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Non-Tunai (EDC)
          </p>
          <p className="text-2xl font-mono font-bold tabular-nums text-sky-700 mt-1.5">
            {formatRupiah(sumEdc)}
          </p>
        </div>
        <div className="bg-white p-5 rounded-xl border border-slate-200">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Total Setoran Tunai
          </p>
          <p className="text-2xl font-mono font-bold tabular-nums text-amber-700 mt-1.5">
            {formatRupiah(sumSetoran)}
          </p>
        </div>
      </div>

      {/* Segmented View Switcher */}
      <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
        <button
          type="button"
          onClick={() => setViewMode('omset')}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition whitespace-nowrap ${
            viewMode === 'omset'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Laporan Omset ({outletReports.length})
        </button>
        <button
          type="button"
          onClick={() => setViewMode('setoran')}
          className={`px-4 py-2 rounded-md text-xs font-semibold transition whitespace-nowrap ${
            viewMode === 'setoran'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          Riwayat Setoran Tunai ({outletSetorans.length})
        </button>
      </div>

      {/* Data Table */}
      {viewMode === 'omset' ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-sm text-slate-900">Laporan Omset Terkirim</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan data omset khusus outlet ini (Read-Only).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold">Tgl Omset</th>
                  <th className="py-3 px-4 font-semibold">PIC / Shift</th>
                  <th className="py-3 px-4 font-semibold text-right">Cash</th>
                  <th className="py-3 px-4 font-semibold text-right">EDC / QRIS</th>
                  <th className="py-3 px-4 font-semibold text-right">Total Omset</th>
                  <th className="py-3 px-4 font-semibold">Keterangan</th>
                  <th className="py-3 px-4 font-semibold text-center">Detail &amp; WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {outletReports.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="py-10 text-center text-slate-400 text-sm">
                      Belum ada laporan omset untuk outlet ini.
                    </td>
                  </tr>
                ) : (
                  outletReports.map((r) => {
                    const hasBukti = Boolean(r.buktiOmset);
                    return (
                      <tr key={r.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                          {r.tanggalOmset}
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-900">{r.pic}</div>
                          <div className="text-xs text-slate-500">{r.shift}</div>
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                          {formatRupiah(r.cash)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono tabular-nums text-sky-700 whitespace-nowrap">
                          {formatRupiah(r.totalEdc)}
                        </td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 whitespace-nowrap">
                          {formatRupiah(r.totalOmset)}
                        </td>
                        <td
                          className="py-3 px-4 text-xs text-slate-600 max-w-[160px] truncate"
                          title={r.catatan}
                        >
                          {r.catatan || '-'}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenOmsetDetail(r)}
                              className="px-2.5 py-1.5 rounded-md text-xs font-semibold border border-slate-200 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1"
                            >
                              {hasBukti ? (
                                <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                              {hasBukti ? 'Foto' : 'Rincian'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onSendOmsetWa(r, hasBukti)}
                              aria-label="Kirim ke WhatsApp"
                              className="p-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-200">
            <h2 className="font-bold text-sm text-slate-900">Riwayat Setoran Tunai Terkirim</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Menampilkan data setoran tunai khusus outlet ini (Read-Only).
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                  <th className="py-3 px-4 font-semibold">Tgl Omset / Setor</th>
                  <th className="py-3 px-4 font-semibold">PIC Penyetor</th>
                  <th className="py-3 px-4 font-semibold text-right">Nominal Setoran</th>
                  <th className="py-3 px-4 font-semibold">Keterangan</th>
                  <th className="py-3 px-4 font-semibold text-center">Bukti &amp; WA</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {outletSetorans.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-slate-400 text-sm">
                      Belum ada riwayat setoran tunai untuk outlet ini.
                    </td>
                  </tr>
                ) : (
                  outletSetorans.map((s) => {
                    const hasBukti = Boolean(s.buktiSetor);
                    return (
                      <tr key={s.id} className="hover:bg-slate-50/70 transition">
                        <td className="py-3 px-4 whitespace-nowrap font-mono text-xs">
                          <div className="font-semibold text-slate-900">Omset: {s.tanggalOmset}</div>
                          <div className="text-amber-700">Setor: {s.tanggalSetor}</div>
                        </td>
                        <td className="py-3 px-4 font-medium text-slate-800">{s.pic}</td>
                        <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-amber-700 whitespace-nowrap">
                          {formatRupiah(s.nominal)}
                        </td>
                        <td
                          className="py-3 px-4 text-xs text-slate-600 max-w-[180px] truncate"
                          title={s.catatan}
                        >
                          {s.catatan || '-'}
                        </td>
                        <td className="py-3 px-4 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => onOpenSetoranDetail(s)}
                              className="px-2.5 py-1.5 rounded-md text-xs font-semibold border border-slate-200 hover:bg-slate-100 text-slate-700 inline-flex items-center gap-1"
                            >
                              {hasBukti ? (
                                <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                              ) : (
                                <Eye className="w-3.5 h-3.5" />
                              )}
                              {hasBukti ? 'Bukti' : 'Detail'}
                            </button>
                            <button
                              type="button"
                              onClick={() => onSendSetoranWa(s, hasBukti)}
                              aria-label="Kirim ke WhatsApp"
                              className="p-1.5 rounded-md bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
