/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Info } from 'lucide-react';
import { AdminTab } from './components/AdminTab';
import { KasirTab } from './components/KasirTab';
import { KiaLogo } from './components/KiaLogo';
import {
  ConfirmModal,
  DetailModal,
  EditOmsetModal,
  EditSetoranModal,
  WaGuideModal,
} from './components/Modals';
import { SetoranTab } from './components/SetoranTab';
import { SupervisorTab } from './components/SupervisorTab';
import type {
  Brand,
  ConfirmState,
  OmsetReport,
  SetoranReport,
  SupervisorAccess,
  TabId,
  ToastItem,
  WaGuideState,
} from './types';
import {
  formatOmsetWhatsAppText,
  formatRupiah,
  formatSetoranWhatsAppText,
  loadAppData,
  PersistedAppState,
  saveAppData,
  shareReportWithAttachment,
} from './utils/storage';

const NAV_ITEMS: { id: TabId; label: string }[] = [
  { id: 'kasir', label: 'Input Omset' },
  { id: 'setoran', label: 'Setoran Tunai' },
  { id: 'supervisor', label: 'Supervisor' },
  { id: 'admin', label: 'Admin Panel' },
];

export default function App() {
  const [data, setData] = useState<PersistedAppState>(() => loadAppData());
  const [activeTab, setActiveTab] = useState<TabId>('kasir');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [spvSession, setSpvSession] = useState<SupervisorAccess | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  // Modals
  const [detailReport, setDetailReport] = useState<OmsetReport | null>(null);
  const [detailSetoran, setDetailSetoran] = useState<SetoranReport | null>(null);
  const [editingReport, setEditingReport] = useState<OmsetReport | null>(null);
  const [editingSetoran, setEditingSetoran] = useState<SetoranReport | null>(null);
  const [waGuide, setWaGuide] = useState<WaGuideState>({
    isOpen: false,
    waUrl: '',
    imageDataUrl: null,
  });
  const [confirmState, setConfirmState] = useState<ConfirmState>({
    isOpen: false,
    title: '',
    message: '',
    onConfirm: null,
  });

  const showToast = useCallback(
    (message: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = `toast-${Date.now()}-${Math.random()}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3200);
    },
    []
  );

  const commitState = useCallback(
    (updater: (prev: PersistedAppState) => PersistedAppState): boolean => {
      let savedOk = false;
      setData((prev) => {
        const next = updater(prev);
        savedOk = saveAppData(next);
        if (!savedOk) {
          showToast('Penyimpanan penuh! Hapus beberapa data lama dengan foto besar.', 'error');
          return prev;
        }
        return next;
      });
      return savedOk;
    },
    [showToast]
  );

  useEffect(() => {
    saveAppData(data);
  }, [data]);

  const handleSendOmsetWa = useCallback(
    (report: OmsetReport, withImage: boolean) => {
      shareReportWithAttachment({
        waText: formatOmsetWhatsAppText(report),
        buktiObj: report.buktiOmset,
        shareTitle: `Laporan Omset ${report.outletName}`,
        withImage,
        defaultWaNumber: data.defaultWaNumber,
        onSuccessToast: (msg) => showToast(msg, 'success'),
        onShowGuide: (waUrl, imageDataUrl) =>
          setWaGuide({ isOpen: true, waUrl, imageDataUrl }),
      });
    },
    [data.defaultWaNumber, showToast]
  );

  const handleSendSetoranWa = useCallback(
    (setoran: SetoranReport, withImage: boolean) => {
      shareReportWithAttachment({
        waText: formatSetoranWhatsAppText(setoran),
        buktiObj: setoran.buktiSetor,
        shareTitle: `Setoran Tunai ${setoran.outletName}`,
        withImage,
        defaultWaNumber: data.defaultWaNumber,
        onSuccessToast: (msg) => showToast(msg, 'success'),
        onShowGuide: (waUrl, imageDataUrl) =>
          setWaGuide({ isOpen: true, waUrl, imageDataUrl }),
      });
    },
    [data.defaultWaNumber, showToast]
  );

  const handleSaveReport = (report: OmsetReport, sendWa: boolean): boolean => {
    const nextState: PersistedAppState = {
      ...data,
      reports: [report, ...data.reports],
    };
    if (!saveAppData(nextState)) {
      showToast('Penyimpanan penuh! Hapus beberapa data lama dengan foto besar.', 'error');
      return false;
    }
    setData(nextState);
    showToast(
      `Laporan Omset ${report.outletName} (${formatRupiah(report.totalOmset)}) tersimpan.`,
      'success'
    );
    if (sendWa) {
      handleSendOmsetWa(report, true);
    }
    return true;
  };

  const handleSaveSetoran = (setoran: SetoranReport, sendWa: boolean): boolean => {
    const nextState: PersistedAppState = {
      ...data,
      setorans: [setoran, ...data.setorans],
    };
    if (!saveAppData(nextState)) {
      showToast('Penyimpanan penuh! Hapus beberapa data lama dengan foto besar.', 'error');
      return false;
    }
    setData(nextState);
    showToast(
      `Setoran Tunai ${setoran.outletName} (${formatRupiah(setoran.nominal)}) tersimpan.`,
      'success'
    );
    if (sendWa) {
      handleSendSetoranWa(setoran, true);
    }
    return true;
  };

  const openConfirm = (title: string, message: string, onConfirm: () => void) => {
    setConfirmState({ isOpen: true, title, message, onConfirm });
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => {
          const styles =
            t.type === 'success'
              ? 'bg-emerald-600 text-white border-emerald-700'
              : t.type === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : 'bg-slate-900 text-white border-slate-950';

          return (
            <div
              key={t.id}
              className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-lg shadow-lg border text-xs font-semibold transition-all ${styles}`}
            >
              {t.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" />}
              {t.type === 'error' && <AlertCircle className="w-4 h-4 shrink-0" />}
              {t.type === 'info' && <Info className="w-4 h-4 shrink-0" />}
              <span className="flex-1">{t.message}</span>
            </div>
          );
        })}
      </div>

      {/* Minimalist 3-Zone Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200 no-print">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Minimalist KIA Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('kasir')}
            className="text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-600 rounded-md shrink-0"
          >
            <KiaLogo variant="header" />
          </button>

          {/* Zone 2: Clean Single-Line Navigation Links */}
          <nav
            aria-label="Navigasi Utama"
            className="flex items-center gap-4 sm:gap-7 overflow-x-auto h-full"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative h-full inline-flex items-center text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'text-[#0B2545] border-[#0284C7]'
                      : 'text-slate-500 border-transparent hover:text-slate-900'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Contextual Action */}
          <div className="hidden md:flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab(activeTab === 'kasir' ? 'setoran' : 'kasir')}
              className="px-3.5 py-2 text-xs font-semibold text-white bg-[#0B2545] hover:bg-[#133561] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {activeTab === 'kasir' ? 'Setor Tunai' : 'Catat Omset'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-grow max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {activeTab === 'kasir' && (
          <KasirTab
            brands={data.brands}
            defaultEdcs={data.defaultEdcs}
            onSaveReport={handleSaveReport}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'setoran' && (
          <SetoranTab
            brands={data.brands}
            reports={data.reports}
            onSaveSetoran={handleSaveSetoran}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'supervisor' && (
          <SupervisorTab
            brands={data.brands}
            reports={data.reports}
            setorans={data.setorans}
            supervisors={data.supervisors}
            spvSession={spvSession}
            onLogin={(spv) => setSpvSession(spv)}
            onLogout={() => setSpvSession(null)}
            onOpenOmsetDetail={(r) => {
              setDetailSetoran(null);
              setDetailReport(r);
            }}
            onOpenSetoranDetail={(s) => {
              setDetailReport(null);
              setDetailSetoran(s);
            }}
            onSendOmsetWa={handleSendOmsetWa}
            onSendSetoranWa={handleSendSetoranWa}
            onShowToast={showToast}
          />
        )}

        {activeTab === 'admin' && (
          <AdminTab
            brands={data.brands}
            defaultEdcs={data.defaultEdcs}
            reports={data.reports}
            setorans={data.setorans}
            supervisors={data.supervisors}
            adminPin={data.adminPin}
            defaultWaNumber={data.defaultWaNumber}
            isUnlocked={isAdminUnlocked}
            onUnlock={() => setIsAdminUnlocked(true)}
            onLock={() => {
              setIsAdminUnlocked(false);
              showToast('Panel Admin dikunci.', 'info');
            }}
            onOpenOmsetDetail={(r) => {
              setDetailSetoran(null);
              setDetailReport(r);
            }}
            onOpenSetoranDetail={(s) => {
              setDetailReport(null);
              setDetailSetoran(s);
            }}
            onEditOmset={(r) => setEditingReport(r)}
            onEditSetoran={(s) => setEditingSetoran(s)}
            onDeleteReport={(id) =>
              openConfirm(
                'Hapus Laporan Omset?',
                'Data omset yang dihapus tidak dapat dikembalikan.',
                () => {
                  commitState((prev) => ({
                    ...prev,
                    reports: prev.reports.filter((r) => r.id !== id),
                  }));
                  showToast('Laporan omset dihapus.', 'info');
                }
              )
            }
            onDeleteSetoran={(id) =>
              openConfirm(
                'Hapus Setoran Tunai?',
                'Data setoran tunai beserta bukti yang dihapus tidak dapat dikembalikan.',
                () => {
                  commitState((prev) => ({
                    ...prev,
                    setorans: prev.setorans.filter((s) => s.id !== id),
                  }));
                  showToast('Setoran tunai dihapus.', 'info');
                }
              )
            }
            onSendOmsetWa={handleSendOmsetWa}
            onSendSetoranWa={handleSendSetoranWa}
            onAddSupervisor={(spv) =>
              commitState((prev) => ({
                ...prev,
                supervisors: [...prev.supervisors, spv],
              }))
            }
            onReassignSupervisor={(spvId, brandId, outletId) => {
              commitState((prev) => ({
                ...prev,
                supervisors: prev.supervisors.map((s) =>
                  s.id === spvId ? { ...s, brandId, outletId } : s
                ),
              }));
              showToast('Penugasan outlet Supervisor diperbarui.', 'success');
            }}
            onDeleteSupervisor={(spvId) =>
              openConfirm(
                'Cabut Akses Supervisor?',
                'Supervisor tidak akan dapat masuk lagi menggunakan kode ini.',
                () => {
                  commitState((prev) => ({
                    ...prev,
                    supervisors: prev.supervisors.filter((s) => s.id !== spvId),
                  }));
                  showToast('Akses Supervisor dicabut.', 'info');
                }
              )
            }
            onAddBrand={(name) => {
              const newBrand: Brand = {
                id: `b-${Date.now()}`,
                name,
                outlets: [],
              };
              commitState((prev) => ({
                ...prev,
                brands: [...prev.brands, newBrand],
              }));
              showToast(`Brand "${name}" ditambahkan.`, 'success');
            }}
            onDeleteBrand={(brandId) => {
              if (data.brands.length <= 1) {
                showToast('Minimal harus tersisa 1 Brand.', 'error');
                return;
              }
              openConfirm(
                'Hapus Brand?',
                'Semua outlet di bawah brand ini akan ikut terhapus dari daftar.',
                () => {
                  commitState((prev) => ({
                    ...prev,
                    brands: prev.brands.filter((b) => b.id !== brandId),
                  }));
                  showToast('Brand berhasil dihapus.', 'info');
                }
              );
            }}
            onAddOutlet={(brandId, name) => {
              commitState((prev) => ({
                ...prev,
                brands: prev.brands.map((b) =>
                  b.id === brandId
                    ? { ...b, outlets: [...b.outlets, { id: `o-${Date.now()}`, name }] }
                    : b
                ),
              }));
              showToast(`Outlet "${name}" ditambahkan.`, 'success');
            }}
            onDeleteOutlet={(brandId, outletId) => {
              commitState((prev) => ({
                ...prev,
                brands: prev.brands.map((b) =>
                  b.id === brandId
                    ? { ...b, outlets: b.outlets.filter((o) => o.id !== outletId) }
                    : b
                ),
              }));
              showToast('Outlet dihapus.', 'info');
            }}
            onAddDefaultEdc={(name) => {
              commitState((prev) => ({
                ...prev,
                defaultEdcs: [...prev.defaultEdcs, name],
              }));
              showToast(`EDC "${name}" ditambahkan.`, 'success');
            }}
            onEditDefaultEdc={(index, newName) => {
              commitState((prev) => ({
                ...prev,
                defaultEdcs: prev.defaultEdcs.map((item, idx) => (idx === index ? newName : item)),
              }));
              showToast('Nama EDC diperbarui.', 'success');
            }}
            onDeleteDefaultEdc={(index) => {
              if (data.defaultEdcs.length <= 1) {
                showToast('Minimal harus ada 1 metode EDC.', 'error');
                return;
              }
              commitState((prev) => ({
                ...prev,
                defaultEdcs: prev.defaultEdcs.filter((_, idx) => idx !== index),
              }));
              showToast('Metode EDC dihapus.', 'info');
            }}
            onUpdateWaNumber={(waNumber) => {
              commitState((prev) => ({ ...prev, defaultWaNumber: waNumber }));
              showToast(
                waNumber
                  ? `Nomor WA tujuan (${waNumber}) disimpan.`
                  : 'Nomor WA dikosongkan (pilih manual saat kirim).',
                'success'
              );
            }}
            onUpdateAdminPin={(newPin) => {
              commitState((prev) => ({ ...prev, adminPin: newPin }));
              showToast('PIN Admin berhasil diperbarui.', 'success');
            }}
            onShowToast={showToast}
          />
        )}
      </main>

      {/* Modals */}
      <DetailModal
        report={detailReport}
        setoran={detailSetoran}
        onClose={() => {
          setDetailReport(null);
          setDetailSetoran(null);
        }}
        onSendOmsetWa={handleSendOmsetWa}
        onSendSetoranWa={handleSendSetoranWa}
      />

      <EditOmsetModal
        report={editingReport}
        brands={data.brands}
        onClose={() => setEditingReport(null)}
        onSave={(updated) => {
          commitState((prev) => ({
            ...prev,
            reports: prev.reports.map((r) => (r.id === updated.id ? updated : r)),
          }));
          setEditingReport(null);
          showToast('Perubahan laporan omset berhasil disimpan.', 'success');
        }}
      />

      <EditSetoranModal
        setoran={editingSetoran}
        brands={data.brands}
        onClose={() => setEditingSetoran(null)}
        onSave={(updated) => {
          commitState((prev) => ({
            ...prev,
            setorans: prev.setorans.map((s) => (s.id === updated.id ? updated : s)),
          }));
          setEditingSetoran(null);
          showToast('Perubahan setoran tunai berhasil disimpan.', 'success');
        }}
      />

      <WaGuideModal
        guide={waGuide}
        onClose={() => setWaGuide((prev) => ({ ...prev, isOpen: false }))}
        onShowToast={showToast}
      />

      <ConfirmModal
        state={confirmState}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
