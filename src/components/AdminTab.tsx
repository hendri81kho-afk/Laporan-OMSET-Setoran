import React, { useEffect, useState } from 'react';
import {
  Copy,
  CreditCard,
  Edit3,
  Eye,
  FileSpreadsheet,
  FilterX,
  Image as ImageIcon,
  KeyRound,
  Lock,
  MessageCircle,
  Pencil,
  Plus,
  Printer,
  Shuffle,
  Store,
  Trash2,
  Unlock,
  UserPlus,
} from 'lucide-react';
import type {
  AdminSubTabId,
  Brand,
  FilterMode,
  OmsetReport,
  SetoranReport,
  SupervisorAccess,
} from '../types';
import {
  copyTextFallback,
  exportReportsToExcel,
  formatRupiah,
} from '../utils/storage';
import { KiaLogo } from './KiaLogo';

interface AdminTabProps {
  brands: Brand[];
  defaultEdcs: string[];
  reports: OmsetReport[];
  setorans: SetoranReport[];
  supervisors: SupervisorAccess[];
  adminPin: string;
  defaultWaNumber: string;
  isUnlocked: boolean;
  onUnlock: () => void;
  onLock: () => void;
  onOpenOmsetDetail: (report: OmsetReport) => void;
  onOpenSetoranDetail: (setoran: SetoranReport) => void;
  onEditOmset: (report: OmsetReport) => void;
  onEditSetoran: (setoran: SetoranReport) => void;
  onDeleteReport: (id: string) => void;
  onDeleteSetoran: (id: string) => void;
  onSendOmsetWa: (report: OmsetReport, withImage: boolean) => void;
  onSendSetoranWa: (setoran: SetoranReport, withImage: boolean) => void;
  onAddSupervisor: (spv: SupervisorAccess) => void;
  onReassignSupervisor: (spvId: string, brandId: string, outletId: string) => void;
  onDeleteSupervisor: (spvId: string) => void;
  onAddBrand: (name: string) => void;
  onDeleteBrand: (brandId: string) => void;
  onAddOutlet: (brandId: string, name: string) => void;
  onDeleteOutlet: (brandId: string, outletId: string) => void;
  onAddDefaultEdc: (name: string) => void;
  onEditDefaultEdc: (index: number, newName: string) => void;
  onDeleteDefaultEdc: (index: number) => void;
  onUpdateWaNumber: (waNumber: string) => void;
  onUpdateAdminPin: (newPin: string) => void;
  onShowToast: (message: string, type?: 'success' | 'error' | 'info') => void;
}

export const AdminTab: React.FC<AdminTabProps> = ({
  brands,
  defaultEdcs,
  reports,
  setorans,
  supervisors,
  adminPin,
  defaultWaNumber,
  isUnlocked,
  onUnlock,
  onLock,
  onOpenOmsetDetail,
  onOpenSetoranDetail,
  onEditOmset,
  onEditSetoran,
  onDeleteReport,
  onDeleteSetoran,
  onSendOmsetWa,
  onSendSetoranWa,
  onAddSupervisor,
  onReassignSupervisor,
  onDeleteSupervisor,
  onAddBrand,
  onDeleteBrand,
  onAddOutlet,
  onDeleteOutlet,
  onAddDefaultEdc,
  onEditDefaultEdc,
  onDeleteDefaultEdc,
  onUpdateWaNumber,
  onUpdateAdminPin,
  onShowToast,
}) => {
  const [pinInput, setPinInput] = useState('');
  const [subTab, setSubTab] = useState<AdminSubTabId>('laporan');

  // Filter states
  const [filterMode, setFilterMode] = useState<FilterMode>('all');
  const [filterBrandId, setFilterBrandId] = useState<string>(brands[0]?.id || '');
  const [filterOutletId, setFilterOutletId] = useState<string>(brands[0]?.outlets[0]?.id || '');
  const [dateStart, setDateStart] = useState<string>('');
  const [dateEnd, setDateEnd] = useState<string>('');
  const [printTimestamp, setPrintTimestamp] = useState<string>('');

  // Supervisor form states
  const [spvName, setSpvName] = useState('');
  const [spvBrandId, setSpvBrandId] = useState<string>(brands[0]?.id || '');
  const [spvOutletId, setSpvOutletId] = useState<string>(brands[0]?.outlets[0]?.id || '');
  const [spvCode, setSpvCode] = useState('');

  // Settings form states
  const [newBrandName, setNewBrandName] = useState('');
  const [outletTargetBrandId, setOutletTargetBrandId] = useState<string>(brands[0]?.id || '');
  const [newOutletName, setNewOutletName] = useState('');
  const [newEdcName, setNewEdcName] = useState('');

  // Security & WA states
  const [waNumberInput, setWaNumberInput] = useState(defaultWaNumber);
  const [oldPin, setOldPin] = useState('');
  const [newPin, setNewPin] = useState('');

  useEffect(() => {
    setWaNumberInput(defaultWaNumber);
  }, [defaultWaNumber]);

  useEffect(() => {
    const firstBrand = brands[0];
    if (!brands.some((b) => b.id === filterBrandId) && firstBrand) {
      setFilterBrandId(firstBrand.id);
      setFilterOutletId(firstBrand.outlets[0]?.id || '');
    }
    if (!brands.some((b) => b.id === spvBrandId) && firstBrand) {
      setSpvBrandId(firstBrand.id);
      setSpvOutletId(firstBrand.outlets[0]?.id || '');
    }
    if (!brands.some((b) => b.id === outletTargetBrandId) && firstBrand) {
      setOutletTargetBrandId(firstBrand.id);
    }
  }, [brands, filterBrandId, spvBrandId, outletTargetBrandId]);

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === adminPin) {
      setPinInput('');
      onUnlock();
      onShowToast('PIN valid. Selamat datang di Panel Admin.', 'success');
    } else {
      onShowToast('PIN salah. Silakan coba lagi.', 'error');
      setPinInput('');
    }
  };

  if (!isUnlocked) {
    return (
      <div className="max-w-sm mx-auto mt-6 bg-white rounded-xl border border-slate-200 p-7">
        <div className="flex flex-col items-center text-center mb-6 space-y-3">
          <KiaLogo variant="card" showTagline />
          <div className="pt-2">
            <h1 className="text-lg font-bold text-slate-900">Otorisasi Admin</h1>
            <p className="text-sm text-slate-500 mt-1">
              Masukkan PIN untuk mengedit laporan, mengatur akses Supervisor, dan export data.
            </p>
          </div>
          <p className="text-xs text-slate-500">
            PIN Bawaan: <span className="font-mono font-semibold text-slate-800">1234</span>
          </p>
        </div>

        <form onSubmit={handlePinSubmit} className="space-y-4">
          <input
            type="password"
            maxLength={8}
            value={pinInput}
            onChange={(e) => setPinInput(e.target.value)}
            placeholder="••••"
            required
            className="w-full h-12 text-center tracking-[0.5em] text-xl font-mono font-bold rounded-lg border border-slate-300 focus:border-sky-600 focus:ring-2 focus:ring-sky-600/15 outline-none transition"
          />
          <button
            type="submit"
            className="w-full h-11 bg-[#0B2545] hover:bg-[#133561] text-white text-sm font-semibold rounded-lg transition flex items-center justify-center gap-2"
          >
            <Unlock className="w-4 h-4" />
            Buka Panel Admin
          </button>
        </form>
      </div>
    );
  }

  // Filter logic
  const filterBrandObj = brands.find((b) => b.id === filterBrandId);
  const filterOutlets = filterBrandObj?.outlets || [];

  const filteredOmset = reports.filter((r) => {
    if (filterMode === 'brand' && r.brandId !== filterBrandId) return false;
    if (filterMode === 'outlet' && r.outletId !== filterOutletId) return false;
    if (dateStart && r.tanggalOmset < dateStart) return false;
    if (dateEnd && r.tanggalOmset > dateEnd) return false;
    return true;
  });

  const filteredSetoran = setorans.filter((s) => {
    if (filterMode === 'brand' && s.brandId !== filterBrandId) return false;
    if (filterMode === 'outlet' && s.outletId !== filterOutletId) return false;
    if (dateStart && s.tanggalOmset < dateStart) return false;
    if (dateEnd && s.tanggalOmset > dateEnd) return false;
    return true;
  });

  let scopeLabel = 'Gabung Semua Brand & Outlet';
  if (filterMode === 'brand') {
    scopeLabel = `Brand: ${filterBrandObj?.name || '-'}`;
  } else if (filterMode === 'outlet') {
    const o = filterOutlets.find((x) => x.id === filterOutletId);
    scopeLabel = `${filterBrandObj?.name || ''} · ${o?.name || ''}`;
  }

  const periodeLabel =
    dateStart || dateEnd
      ? `Periode: ${dateStart || 'Awal'} s/d ${dateEnd || 'Sekarang'}`
      : 'Periode: Semua Tanggal';

  const sumTotal = filteredOmset.reduce((acc, r) => acc + r.totalOmset, 0);
  const sumCash = filteredOmset.reduce((acc, r) => acc + r.cash, 0);
  const sumEdc = filteredOmset.reduce((acc, r) => acc + r.totalEdc, 0);
  const sumSetoran = filteredSetoran.reduce((acc, s) => acc + s.nominal, 0);
  const cashPct = sumTotal > 0 ? ((sumCash / sumTotal) * 100).toFixed(1) : '0';
  const edcPct = sumTotal > 0 ? ((sumEdc / sumTotal) * 100).toFixed(1) : '0';

  const handlePrint = () => {
    setPrintTimestamp(new Date().toLocaleString('id-ID'));
    setTimeout(() => {
      window.print();
    }, 60);
  };

  const handleExportExcel = () => {
    let suffix = 'Semua_Brand';
    if (filterMode === 'brand') {
      suffix = (filterBrandObj?.name || 'Per_Brand').replace(/\s+/g, '_');
    } else if (filterMode === 'outlet') {
      const o = filterOutlets.find((x) => x.id === filterOutletId);
      suffix = (o?.name || 'Per_Outlet').replace(/\s+/g, '_');
    }

    const ok = exportReportsToExcel({
      filteredOmset,
      filteredSetoran,
      fileNameSuffix: suffix,
    });
    if (!ok) {
      onShowToast('Tidak ada data untuk di-export.', 'error');
    } else {
      onShowToast('File Excel (.xlsx) berhasil diunduh.', 'success');
    }
  };

  const handleGenerateSpvCode = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    let rnd = '';
    for (let i = 0; i < 4; i++) {
      rnd += chars[Math.floor(Math.random() * chars.length)];
    }
    setSpvCode(`SPV-${rnd}`);
  };

  const handleAddSpvSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = spvName.trim();
    const cleanCode = spvCode.trim().toUpperCase();
    if (!cleanName || !spvBrandId || !spvOutletId || !cleanCode) {
      onShowToast('Lengkapi semua data penugasan Supervisor.', 'error');
      return;
    }
    if (supervisors.some((s) => s.accessCode.toUpperCase() === cleanCode)) {
      onShowToast('Kode akses sudah digunakan Supervisor lain.', 'error');
      return;
    }

    onAddSupervisor({
      id: `spv-${Date.now()}`,
      name: cleanName,
      brandId: spvBrandId,
      outletId: spvOutletId,
      accessCode: cleanCode,
    });
    setSpvName('');
    setSpvCode('');
    onShowToast(`Akses Supervisor untuk ${cleanName} berhasil dibuat.`, 'success');
  };

  const handleAddBrandSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newBrandName.trim();
    if (!name) return;
    onAddBrand(name);
    setNewBrandName('');
  };

  const handleAddOutletSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newOutletName.trim();
    if (!outletTargetBrandId || !name) return;
    onAddOutlet(outletTargetBrandId, name);
    setNewOutletName('');
  };

  const handleAddEdcSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const name = newEdcName.trim();
    if (!name) return;
    onAddDefaultEdc(name);
    setNewEdcName('');
  };

  const handleSaveWaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = waNumberInput.replace(/[^0-9]/g, '');
    setWaNumberInput(clean);
    onUpdateWaNumber(clean);
  };

  const handleChangePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (oldPin !== adminPin) {
      onShowToast('PIN lama tidak sesuai.', 'error');
      return;
    }
    if (newPin.trim().length < 4) {
      onShowToast('PIN baru minimal 4 karakter.', 'error');
      return;
    }
    onUpdateAdminPin(newPin.trim());
    setOldPin('');
    setNewPin('');
  };

  const spvBrandObj = brands.find((b) => b.id === spvBrandId);
  const spvOutlets = spvBrandObj?.outlets || [];

  return (
    <div className="space-y-6">
      {/* Admin Header & Sub-Navigation */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 no-print">
        <div>
          <h1 className="text-lg font-bold text-slate-900">Dashboard Pusat &amp; Kontrol Admin</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kelola laporan omset, setoran tunai, hak akses Supervisor, dan master outlet.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'laporan', label: 'Data Omset & Setoran' },
              { id: 'supervisor_access', label: 'Akses Supervisor' },
              { id: 'pengaturan', label: 'Brand, Outlet & EDC' },
              { id: 'keamanan', label: 'PIN & WhatsApp' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setSubTab(item.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-semibold transition whitespace-nowrap ${
                subTab === item.id
                  ? 'bg-[#0B2545] text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {item.label}
            </button>
          ))}

          <button
            type="button"
            onClick={onLock}
            title="Kunci Panel Admin"
            className="px-3 py-2 rounded-lg text-xs font-semibold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 transition inline-flex items-center gap-1 whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            Kunci
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: LAPORAN OMSET & SETORAN */}
      {subTab === 'laporan' && (
        <div className="space-y-6">
          {/* Filter & Action Toolbar */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4 no-print">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 items-end">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Mode Tampilan
                </label>
                <select
                  value={filterMode}
                  onChange={(e) => setFilterMode(e.target.value as FilterMode)}
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium bg-white outline-none focus:border-sky-600"
                >
                  <option value="all">Gabung Semua Brand &amp; Outlet</option>
                  <option value="brand">Filter Per Brand</option>
                  <option value="outlet">Filter Per Outlet Spesifik</option>
                </select>
              </div>

              {filterMode !== 'all' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Pilih Brand
                  </label>
                  <select
                    value={filterBrandId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setFilterBrandId(nextId);
                      const found = brands.find((b) => b.id === nextId);
                      setFilterOutletId(found?.outlets[0]?.id || '');
                    }}
                    className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium bg-white outline-none focus:border-sky-600"
                  >
                    {brands.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {filterMode === 'outlet' && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                    Pilih Outlet
                  </label>
                  <select
                    value={filterOutletId}
                    onChange={(e) => setFilterOutletId(e.target.value)}
                    className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-medium bg-white outline-none focus:border-sky-600"
                  >
                    {filterOutlets.map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Dari Tanggal
                </label>
                <input
                  type="date"
                  value={dateStart}
                  onChange={(e) => setDateStart(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono bg-white outline-none focus:border-sky-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1.5">
                  Sampai Tanggal
                </label>
                <input
                  type="date"
                  value={dateEnd}
                  onChange={(e) => setDateEnd(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono bg-white outline-none focus:border-sky-600"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={() => {
                  setFilterMode('all');
                  setDateStart('');
                  setDateEnd('');
                }}
                className="text-xs font-semibold text-slate-500 hover:text-slate-900 inline-flex items-center gap-1.5"
              >
                <FilterX className="w-3.5 h-3.5" />
                Reset Filter
              </button>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="h-9 px-4 rounded-lg border border-slate-300 hover:bg-slate-50 text-slate-800 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print Laporan
                </button>
                <button
                  type="button"
                  onClick={handleExportExcel}
                  className="h-9 px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  Export Excel (.xlsx)
                </button>
              </div>
            </div>
          </div>

          {/* Printable Content */}
          <div id="printable-area" className="space-y-6">
            {/* Print-Only Header */}
            <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-4">
              <div className="flex items-end justify-between">
                <div className="space-y-2">
                  <KiaLogo variant="print" showTagline />
                  <div>
                    <h1 className="text-xl font-bold uppercase tracking-tight text-slate-900">
                      Laporan Rekapitulasi Omset &amp; Setoran Tunai
                    </h1>
                    <p className="text-xs text-slate-600 font-medium">{scopeLabel}</p>
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                  <p>{periodeLabel}</p>
                  <p>Dicetak pada: {printTimestamp || '-'}</p>
                </div>
              </div>
            </div>

            {/* 4-Column KPI Summary */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Omset
                </p>
                <p className="text-2xl font-mono font-bold tabular-nums text-slate-900 mt-1.5">
                  {formatRupiah(sumTotal)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Dari {filteredOmset.length} laporan omset
                </p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Tunai (Cash)
                </p>
                <p className="text-2xl font-mono font-bold tabular-nums text-emerald-700 mt-1.5">
                  {formatRupiah(sumCash)}
                </p>
                <p className="text-xs text-slate-500 mt-1">{cashPct}% dari total omset</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total EDC / Non-Tunai
                </p>
                <p className="text-2xl font-mono font-bold tabular-nums text-sky-700 mt-1.5">
                  {formatRupiah(sumEdc)}
                </p>
                <p className="text-xs text-slate-500 mt-1">{edcPct}% dari total omset</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-slate-200">
                <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Total Setoran Tunai
                </p>
                <p className="text-2xl font-mono font-bold tabular-nums text-amber-700 mt-1.5">
                  {formatRupiah(sumSetoran)}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Dari {filteredSetoran.length} transaksi setor
                </p>
              </div>
            </div>

            {/* Kontribusi Per Brand */}
            {filterMode === 'all' && (
              <div className="bg-white rounded-xl border border-slate-200 p-5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-3">
                  Kontribusi Per Brand
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {brands.map((b) => {
                    const bReports = filteredOmset.filter((r) => r.brandId === b.id);
                    const bTotal = bReports.reduce((acc, cur) => acc + cur.totalOmset, 0);
                    const bPct = sumTotal > 0 ? ((bTotal / sumTotal) * 100).toFixed(1) : '0';
                    return (
                      <div
                        key={b.id}
                        className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/60"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-slate-800">{b.name}</span>
                          <span className="font-mono font-semibold text-sky-700">{bPct}%</span>
                        </div>
                        <p className="text-lg font-mono font-bold tabular-nums text-slate-900 mt-1">
                          {formatRupiah(bTotal)}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {bReports.length} laporan · {b.outlets.length} outlet
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Table 1: Laporan Omset */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-bold text-sm text-slate-900">
                  1. Rincian Laporan Omset ({scopeLabel})
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 no-print">
                  Admin dapat mengedit nominal Cash, EDC Bank, Tanggal, maupun PIC secara langsung.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3 px-4 font-semibold">Tgl Omset</th>
                      <th className="py-3 px-4 font-semibold">Brand &amp; Outlet</th>
                      <th className="py-3 px-4 font-semibold">Shift / PIC</th>
                      <th className="py-3 px-4 font-semibold text-right">Cash</th>
                      <th className="py-3 px-4 font-semibold text-right">EDC Bank</th>
                      <th className="py-3 px-4 font-semibold text-right">Total Omset</th>
                      <th className="py-3 px-4 font-semibold">Keterangan</th>
                      <th className="py-3 px-4 font-semibold text-center no-print">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredOmset.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 text-center text-slate-400 text-sm">
                          Tidak ada data laporan omset pada filter ini.
                        </td>
                      </tr>
                    ) : (
                      filteredOmset.map((r) => {
                        const hasBukti = Boolean(r.buktiOmset);
                        const edcSummaryText =
                          r.edcs
                            .filter((e) => e.amount > 0)
                            .map((e) => `${e.name}: ${formatRupiah(e.amount)}`)
                            .join(' | ') || '-';

                        return (
                          <tr key={r.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-3 px-4 font-mono text-xs font-semibold text-slate-800 whitespace-nowrap">
                              {r.tanggalOmset}
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{r.outletName}</div>
                              <div className="text-xs text-sky-700 font-medium">{r.brandName}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-medium text-slate-800">{r.pic}</div>
                              <div className="text-xs text-slate-500">{r.shift}</div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono tabular-nums text-emerald-700 whitespace-nowrap">
                              {formatRupiah(r.cash)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <div className="font-mono tabular-nums text-sky-700">
                                {formatRupiah(r.totalEdc)}
                              </div>
                              <div
                                className="text-[11px] text-slate-500 max-w-[180px] truncate ml-auto"
                                title={edcSummaryText}
                              >
                                {edcSummaryText}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-slate-900 whitespace-nowrap">
                              {formatRupiah(r.totalOmset)}
                            </td>
                            <td
                              className="py-3 px-4 text-xs text-slate-600 max-w-[150px] truncate"
                              title={r.catatan}
                            >
                              {r.catatan || '-'}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap no-print">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEditOmset(r)}
                                  className="px-2 py-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                                  title="Edit Laporan Omset"
                                >
                                  <Pencil className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenOmsetDetail(r)}
                                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700"
                                  title={hasBukti ? 'Lihat Foto & Detail' : 'Lihat Detail'}
                                >
                                  {hasBukti ? (
                                    <ImageIcon className="w-3.5 h-3.5 text-sky-600" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSendOmsetWa(r, hasBukti)}
                                  className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                  title="Kirim ke WhatsApp"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteReport(r.id)}
                                  className="p-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-600"
                                  title="Hapus Laporan"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  {filteredOmset.length > 0 && (
                    <tfoot className="bg-slate-900 text-white font-semibold text-sm">
                      <tr>
                        <td colSpan={3} className="py-3.5 px-4 text-right uppercase tracking-wider text-xs">
                          Grand Total Omset
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-300 whitespace-nowrap">
                          {formatRupiah(sumCash)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums text-sky-300 whitespace-nowrap">
                          {formatRupiah(sumEdc)}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-white whitespace-nowrap">
                          {formatRupiah(sumTotal)}
                        </td>
                        <td colSpan={2} className="no-print" />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>

            {/* Table 2: Setoran Tunai */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-slate-200">
                <h2 className="font-bold text-sm text-slate-900">
                  2. Rincian Setoran Tunai &amp; Bukti Setor
                </h2>
                <p className="text-xs text-slate-500 mt-0.5 no-print">
                  Data dari Tab Setoran Tunai. Admin dapat mengedit nominal setor maupun tanggal.
                </p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-600 text-xs uppercase tracking-wider border-b border-slate-200">
                      <th className="py-3 px-4 font-semibold">Tgl Omset / Setor</th>
                      <th className="py-3 px-4 font-semibold">Brand &amp; Outlet</th>
                      <th className="py-3 px-4 font-semibold">PIC Penyetor</th>
                      <th className="py-3 px-4 font-semibold text-right">Nominal Setoran</th>
                      <th className="py-3 px-4 font-semibold">Keterangan</th>
                      <th className="py-3 px-4 font-semibold text-center no-print">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredSetoran.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-10 text-center text-slate-400 text-sm">
                          Tidak ada data setoran tunai pada filter ini.
                        </td>
                      </tr>
                    ) : (
                      filteredSetoran.map((s) => {
                        const hasBukti = Boolean(s.buktiSetor);
                        return (
                          <tr key={s.id} className="hover:bg-slate-50/70 transition">
                            <td className="py-3 px-4 whitespace-nowrap font-mono text-xs">
                              <div className="font-semibold text-slate-900">
                                Omset: {s.tanggalOmset}
                              </div>
                              <div className="text-amber-700">Setor: {s.tanggalSetor}</div>
                            </td>
                            <td className="py-3 px-4">
                              <div className="font-semibold text-slate-900">{s.outletName}</div>
                              <div className="text-xs text-sky-700 font-medium">{s.brandName}</div>
                            </td>
                            <td className="py-3 px-4 font-medium text-slate-800">{s.pic}</td>
                            <td className="py-3 px-4 text-right font-mono font-bold tabular-nums text-amber-700 whitespace-nowrap">
                              {formatRupiah(s.nominal)}
                            </td>
                            <td
                              className="py-3 px-4 text-xs text-slate-600 max-w-[160px] truncate"
                              title={s.catatan}
                            >
                              {s.catatan || '-'}
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap no-print">
                              <div className="inline-flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => onEditSetoran(s)}
                                  className="px-2 py-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700 text-xs font-semibold inline-flex items-center gap-1"
                                  title="Edit Setoran Tunai"
                                >
                                  <Edit3 className="w-3 h-3" />
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onOpenSetoranDetail(s)}
                                  className="p-1.5 rounded-md border border-slate-200 hover:bg-slate-100 text-slate-700"
                                  title="Lihat Bukti Setor"
                                >
                                  {hasBukti ? (
                                    <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
                                  ) : (
                                    <Eye className="w-3.5 h-3.5" />
                                  )}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onSendSetoranWa(s, hasBukti)}
                                  className="p-1.5 rounded-md bg-emerald-50 hover:bg-emerald-100 text-emerald-700"
                                  title="Kirim WA"
                                >
                                  <MessageCircle className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onDeleteSetoran(s.id)}
                                  className="p-1.5 rounded-md bg-red-50 hover:bg-red-100 text-red-600"
                                  title="Hapus Setoran"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                  {filteredSetoran.length > 0 && (
                    <tfoot className="bg-slate-900 text-white font-semibold text-sm">
                      <tr>
                        <td colSpan={3} className="py-3.5 px-4 text-right uppercase tracking-wider text-xs">
                          Total Setoran Tunai
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-amber-300 whitespace-nowrap">
                          {formatRupiah(sumSetoran)}
                        </td>
                        <td colSpan={2} className="no-print" />
                      </tr>
                    </tfoot>
                  )}
                </table>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 2: AKSES SUPERVISOR */}
      {subTab === 'supervisor_access' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <UserPlus className="w-4 h-4 text-sky-600" />
                Berikan Akses Supervisor
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tentukan outlet tugas dan buat Kode Akses khusus. Supervisor hanya dapat melihat outlet yang ditugaskan.
              </p>
            </div>

            <form onSubmit={handleAddSpvSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nama Supervisor
                </label>
                <input
                  type="text"
                  value={spvName}
                  onChange={(e) => setSpvName(e.target.value)}
                  placeholder="Contoh: Hendra Wijaya"
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-sky-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Brand Tugas
                </label>
                <select
                  value={spvBrandId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSpvBrandId(nextId);
                    const found = brands.find((b) => b.id === nextId);
                    setSpvOutletId(found?.outlets[0]?.id || '');
                  }}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white outline-none focus:border-sky-600"
                >
                  {brands.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Outlet Tugas
                </label>
                <select
                  value={spvOutletId}
                  onChange={(e) => setSpvOutletId(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm bg-white outline-none focus:border-sky-600"
                >
                  {spvOutlets.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Kode Akses Login
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={spvCode}
                    onChange={(e) => setSpvCode(e.target.value)}
                    placeholder="Misal: SPV-KMG"
                    required
                    className="flex-1 h-10 uppercase font-mono font-bold rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-sky-600"
                  />
                  <button
                    type="button"
                    onClick={handleGenerateSpvCode}
                    title="Acak Kode"
                    className="h-10 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg transition"
                  >
                    <Shuffle className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="w-full h-10 bg-[#0B2545] hover:bg-[#133561] text-white font-semibold rounded-lg text-sm transition"
              >
                Simpan &amp; Aktifkan Akses
              </button>
            </form>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Daftar Akses Supervisor Aktif</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Pindahkan outlet tugas, salin kode akses, atau cabut akses Supervisor kapan saja.
              </p>
            </div>

            {supervisors.length === 0 ? (
              <div className="py-10 text-center text-slate-400 text-sm border border-dashed border-slate-200 rounded-lg">
                Belum ada akses Supervisor yang dibuat.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {supervisors.map((spv) => {
                  const brand = brands.find((b) => b.id === spv.brandId);
                  const outlet = brand?.outlets.find((o) => o.id === spv.outletId);

                  return (
                    <div
                      key={spv.id}
                      className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-semibold text-slate-900">{spv.name}</span>
                          <span aria-hidden="true" className="text-slate-300">
                            ·
                          </span>
                          <span className="font-mono font-bold text-xs text-sky-700">
                            {spv.accessCode}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {brand?.name || '?'} — {outlet?.name || 'Outlet Dihapus'}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={`${spv.brandId}|${spv.outletId}`}
                          onChange={(e) => {
                            const [newBrandId, newOutletId] = e.target.value.split('|');
                            onReassignSupervisor(spv.id, newBrandId, newOutletId);
                          }}
                          title="Pindahkan Outlet Tugas"
                          className="h-8 rounded-md border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-700 outline-none focus:border-sky-600"
                        >
                          {brands.map((b) =>
                            b.outlets.map((o) => (
                              <option key={o.id} value={`${b.id}|${o.id}`}>
                                {b.name} - {o.name}
                              </option>
                            ))
                          )}
                        </select>

                        <button
                          type="button"
                          onClick={() => {
                            copyTextFallback(spv.accessCode);
                            onShowToast(`Kode ${spv.accessCode} disalin.`, 'info');
                          }}
                          title="Salin Kode Akses"
                          className="h-8 px-2.5 border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-md"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onDeleteSupervisor(spv.id)}
                          title="Cabut Akses"
                          className="h-8 px-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: KELOLA BRAND, OUTLET & EDC */}
      {subTab === 'pengaturan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Brand & Outlet */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Store className="w-4 h-4 text-sky-600" />
                Kelola Brand &amp; Outlet
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Tambah atau hapus daftar Brand serta cabang Outlet yang beroperasi.
              </p>
            </div>

            <form onSubmit={handleAddBrandSubmit} className="flex gap-2">
              <input
                type="text"
                value={newBrandName}
                onChange={(e) => setNewBrandName(e.target.value)}
                placeholder="Nama Brand Baru..."
                required
                className="flex-1 h-9 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-sky-600"
              />
              <button
                type="submit"
                className="h-9 px-4 bg-[#0B2545] hover:bg-[#133561] text-white font-semibold rounded-lg text-xs inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Brand
              </button>
            </form>

            <form
              onSubmit={handleAddOutletSubmit}
              className="flex flex-col sm:flex-row gap-2 pt-3 border-t border-slate-100"
            >
              <select
                value={outletTargetBrandId}
                onChange={(e) => setOutletTargetBrandId(e.target.value)}
                required
                className="sm:w-2/5 h-9 rounded-lg border border-slate-300 px-3 text-sm bg-white outline-none focus:border-sky-600"
              >
                {brands.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={newOutletName}
                onChange={(e) => setNewOutletName(e.target.value)}
                placeholder="Nama Outlet Baru..."
                required
                className="flex-1 h-9 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-sky-600"
              />
              <button
                type="submit"
                className="h-9 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg text-xs inline-flex items-center justify-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                Outlet
              </button>
            </form>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-80 overflow-y-auto">
              {brands.map((b) => (
                <div key={b.id} className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">{b.name}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteBrand(b.id)}
                      className="text-xs text-red-600 hover:underline font-medium"
                    >
                      Hapus Brand
                    </button>
                  </div>
                  {b.outlets.length === 0 ? (
                    <p className="text-xs text-slate-400 italic">Belum ada outlet</p>
                  ) : (
                    <div className="flex flex-wrap gap-1.5">
                      {b.outlets.map((o) => (
                        <span
                          key={o.id}
                          className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-2.5 py-1 rounded-md text-xs text-slate-700"
                        >
                          {o.name}
                          <button
                            type="button"
                            onClick={() => onDeleteOutlet(b.id, o.id)}
                            aria-label={`Hapus ${o.name}`}
                            className="text-slate-400 hover:text-red-600 font-bold"
                          >
                            &times;
                          </button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Default EDC Bank */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-5">
            <div>
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <CreditCard className="w-4 h-4 text-sky-600" />
                Daftar Default EDC Bank / QRIS
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Daftar ini muncul otomatis pada form Input Omset. Edit langsung nama EDC di bawah.
              </p>
            </div>

            <form onSubmit={handleAddEdcSubmit} className="flex gap-2">
              <input
                type="text"
                value={newEdcName}
                onChange={(e) => setNewEdcName(e.target.value)}
                placeholder="Nama Mesin EDC / E-Wallet..."
                required
                className="flex-1 h-9 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-sky-600"
              />
              <button
                type="submit"
                className="h-9 px-4 bg-sky-600 hover:bg-sky-700 text-white font-semibold rounded-lg text-xs inline-flex items-center gap-1 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                EDC
              </button>
            </form>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {defaultEdcs.map((edc, idx) => (
                <div
                  key={`${idx}-${edc}`}
                  className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 bg-slate-50/50"
                >
                  <span className="w-7 h-7 rounded-md bg-white border border-slate-200 text-slate-600 flex items-center justify-center text-xs font-mono font-semibold shrink-0">
                    {idx + 1}
                  </span>
                  <input
                    type="text"
                    defaultValue={edc}
                    onBlur={(e) => {
                      const val = e.target.value.trim();
                      if (val && val !== edc) {
                        onEditDefaultEdc(idx, val);
                      }
                    }}
                    className="flex-1 h-8 bg-white border border-slate-300 rounded-md px-3 text-sm font-medium text-slate-800 focus:border-sky-600 outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onDeleteDefaultEdc(idx)}
                    aria-label="Hapus EDC"
                    className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: KEAMANAN & WA */}
      {subTab === 'keamanan' && (
        <div className="max-w-lg mx-auto space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-emerald-600" />
              Nomor WhatsApp Tujuan Default
            </h2>
            <p className="text-xs text-slate-500">
              Opsional: Isi nomor WhatsApp Finance/Owner (misal:{' '}
              <span className="font-mono text-slate-700">6281234567890</span>) agar tombol Kirim WA langsung membuka chat tujuan. Kosongkan untuk memilih manual.
            </p>
            <form onSubmit={handleSaveWaSubmit} className="flex gap-2">
              <input
                type="text"
                value={waNumberInput}
                onChange={(e) => setWaNumberInput(e.target.value)}
                placeholder="Contoh: 6281234567890"
                className="flex-1 h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono outline-none focus:border-sky-600"
              />
              <button
                type="submit"
                className="h-10 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg text-xs whitespace-nowrap"
              >
                Simpan Nomor
              </button>
            </form>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <KeyRound className="w-4 h-4 text-amber-600" />
              Ubah PIN Keamanan Admin
            </h2>
            <p className="text-xs text-slate-500">
              Gunakan kombinasi angka yang aman untuk melindungi akses Admin.
            </p>
            <form onSubmit={handleChangePinSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Lama
                </label>
                <input
                  type="password"
                  value={oldPin}
                  onChange={(e) => setOldPin(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono outline-none focus:border-sky-600"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  PIN Baru (Min. 4 digit)
                </label>
                <input
                  type="password"
                  minLength={4}
                  maxLength={8}
                  value={newPin}
                  onChange={(e) => setNewPin(e.target.value)}
                  required
                  className="w-full h-10 rounded-lg border border-slate-300 px-3 text-sm font-mono outline-none focus:border-sky-600"
                />
              </div>
              <button
                type="submit"
                className="w-full h-10 bg-[#0B2545] hover:bg-[#133561] text-white font-semibold rounded-lg text-sm transition"
              >
                Simpan PIN Baru
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
