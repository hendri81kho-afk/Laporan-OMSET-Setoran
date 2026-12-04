import * as XLSX from 'xlsx';
import type {
  Brand,
  MediaAttachment,
  OmsetReport,
  SetoranReport,
  SupervisorAccess,
} from '../types';

export const STORAGE_KEYS = {
  BRANDS: 'omsetpro_brands_v3',
  EDCS: 'omsetpro_edcs_v3',
  REPORTS: 'omsetpro_reports_v3',
  SETORANS: 'omsetpro_setorans_v3',
  SUPERVISORS: 'omsetpro_supervisors_v3',
  PIN: 'omsetpro_admin_pin_v3',
  WA_NUMBER: 'omsetpro_wa_number_v3',
} as const;

export interface PersistedAppState {
  brands: Brand[];
  defaultEdcs: string[];
  reports: OmsetReport[];
  setorans: SetoranReport[];
  supervisors: SupervisorAccess[];
  adminPin: string;
  defaultWaNumber: string;
}

export function getTodayIsoDate(): string {
  return new Date().toISOString().split('T')[0];
}

export function getSeedData(): PersistedAppState {
  const today = getTodayIsoDate();
  const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

  const brands: Brand[] = [
    {
      id: 'b1',
      name: 'Kopi Nusantara',
      outlets: [
        { id: 'o1', name: 'Outlet Senopati' },
        { id: 'o2', name: 'Outlet Menteng' },
        { id: 'o3', name: 'Outlet Kemang' },
      ],
    },
    {
      id: 'b2',
      name: 'Burger Bros',
      outlets: [
        { id: 'o4', name: 'Outlet Blok M' },
        { id: 'o5', name: 'Outlet Tebet' },
      ],
    },
  ];

  const defaultEdcs = ['EDC BCA', 'EDC Mandiri', 'EDC BRI', 'QRIS Statis / Dinamis'];

  const supervisors: SupervisorAccess[] = [
    {
      id: 'spv-1',
      name: 'Hendra Wijaya',
      brandId: 'b1',
      outletId: 'o1',
      accessCode: 'SPV-SNP',
    },
    {
      id: 'spv-2',
      name: 'Rina Marlina',
      brandId: 'b1',
      outletId: 'o2',
      accessCode: 'SPV-MTG',
    },
  ];

  const reports: OmsetReport[] = [
    {
      id: 'rep-101',
      tanggalOmset: today,
      brandId: 'b1',
      brandName: 'Kopi Nusantara',
      outletId: 'o1',
      outletName: 'Outlet Senopati',
      shift: 'Full Day',
      pic: 'Andi Pratama',
      cash: 3250000,
      edcs: [
        { name: 'EDC BCA', amount: 4500000 },
        { name: 'EDC Mandiri', amount: 1850000 },
        { name: 'QRIS Statis / Dinamis', amount: 2400000 },
      ],
      totalEdc: 8750000,
      totalOmset: 12000000,
      buktiOmset: null,
      catatan: 'Ramai saat jam makan siang',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'rep-102',
      tanggalOmset: today,
      brandId: 'b1',
      brandName: 'Kopi Nusantara',
      outletId: 'o2',
      outletName: 'Outlet Menteng',
      shift: 'Full Day',
      pic: 'Siti Aminah',
      cash: 2100000,
      edcs: [
        { name: 'EDC BCA', amount: 3100000 },
        { name: 'EDC BRI', amount: 900000 },
        { name: 'QRIS Statis / Dinamis', amount: 1950000 },
      ],
      totalEdc: 5950000,
      totalOmset: 8050000,
      buktiOmset: null,
      catatan: '',
      createdAt: new Date().toISOString(),
    },
  ];

  const setorans: SetoranReport[] = [
    {
      id: 'set-201',
      tanggalOmset: today,
      tanggalSetor: today,
      brandId: 'b1',
      brandName: 'Kopi Nusantara',
      outletId: 'o1',
      outletName: 'Outlet Senopati',
      pic: 'Andi Pratama',
      nominal: 3250000,
      buktiSetor: null,
      catatan: 'Setor via CDM BCA Senopati',
      createdAt: new Date().toISOString(),
    },
    {
      id: 'set-202',
      tanggalOmset: yesterday,
      tanggalSetor: today,
      brandId: 'b2',
      brandName: 'Burger Bros',
      outletId: 'o4',
      outletName: 'Outlet Blok M',
      pic: 'Rizky Ramadhan',
      nominal: 4150000,
      buktiSetor: null,
      catatan: 'Setoran pagi via teller',
      createdAt: new Date().toISOString(),
    },
  ];

  return {
    brands,
    defaultEdcs,
    reports,
    setorans,
    supervisors,
    adminPin: '1234',
    defaultWaNumber: '',
  };
}

export function loadAppData(): PersistedAppState {
  const savedBrands = localStorage.getItem(STORAGE_KEYS.BRANDS);
  const savedEdcs = localStorage.getItem(STORAGE_KEYS.EDCS);
  const savedReports = localStorage.getItem(STORAGE_KEYS.REPORTS);
  const savedSetorans = localStorage.getItem(STORAGE_KEYS.SETORANS);
  const savedSpvs = localStorage.getItem(STORAGE_KEYS.SUPERVISORS);
  const savedPin = localStorage.getItem(STORAGE_KEYS.PIN);
  const savedWa = localStorage.getItem(STORAGE_KEYS.WA_NUMBER);

  if (savedBrands && savedEdcs && savedReports) {
    try {
      return {
        brands: JSON.parse(savedBrands),
        defaultEdcs: JSON.parse(savedEdcs),
        reports: JSON.parse(savedReports),
        setorans: savedSetorans ? JSON.parse(savedSetorans) : [],
        supervisors: savedSpvs ? JSON.parse(savedSpvs) : [],
        adminPin: savedPin || '1234',
        defaultWaNumber: savedWa || '',
      };
    } catch {
      const seed = getSeedData();
      saveAppData(seed);
      return seed;
    }
  }

  const seed = getSeedData();
  saveAppData(seed);
  return seed;
}

export function saveAppData(state: PersistedAppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEYS.BRANDS, JSON.stringify(state.brands));
    localStorage.setItem(STORAGE_KEYS.EDCS, JSON.stringify(state.defaultEdcs));
    localStorage.setItem(STORAGE_KEYS.REPORTS, JSON.stringify(state.reports));
    localStorage.setItem(STORAGE_KEYS.SETORANS, JSON.stringify(state.setorans));
    localStorage.setItem(STORAGE_KEYS.SUPERVISORS, JSON.stringify(state.supervisors));
    localStorage.setItem(STORAGE_KEYS.PIN, state.adminPin);
    localStorage.setItem(STORAGE_KEYS.WA_NUMBER, state.defaultWaNumber);
    return true;
  } catch {
    return false;
  }
}

export function parseRupiah(val: string | number): number {
  if (typeof val === 'number') return val;
  if (!val) return 0;
  const cleaned = String(val).replace(/[^0-9]/g, '');
  return parseInt(cleaned, 10) || 0;
}

export function formatRupiah(num: number): string {
  const val = Number(num) || 0;
  return 'Rp ' + val.toLocaleString('id-ID');
}

export function formatNumberInput(val: string | number): string {
  return parseRupiah(val).toLocaleString('id-ID');
}

export function processSelectedMediaFile(
  file: File,
  onSuccess: (media: MediaAttachment) => void,
  onError: (message: string) => void
): void {
  const isImage = file.type.startsWith('image/');
  if (isImage) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 800;
        let width = img.width;
        let height = img.height;

        if (width > MAX_WIDTH) {
          height = Math.round((height * MAX_WIDTH) / width);
          width = MAX_WIDTH;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0, width, height);

        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.7);
        const approxKb = Math.round((compressedDataUrl.length * 3) / 4 / 1024);

        onSuccess({
          name: (file.name ? file.name.replace(/\.[^/.]+$/, '') : 'foto-bukti') + '.jpg',
          type: 'image/jpeg',
          dataUrl: compressedDataUrl,
          sizeLabel: `${approxKb} KB (Terkompresi)`,
        });
      };
      img.src = result;
    };
    reader.readAsDataURL(file);
  } else {
    if (file.size > 1.5 * 1024 * 1024) {
      onError('Ukuran file dokumen maksimal 1.5 MB agar tersimpan di browser.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result;
      if (typeof result !== 'string') return;
      const approxKb = Math.round(file.size / 1024);
      onSuccess({
        name: file.name,
        type: file.type || 'application/pdf',
        dataUrl: result,
        sizeLabel: `${approxKb} KB (Dokumen)`,
      });
    };
    reader.readAsDataURL(file);
  }
}

export function formatOmsetWhatsAppText(r: OmsetReport): string {
  const activeEdcs = r.edcs.filter((e) => e.amount > 0);
  const edcLines =
    activeEdcs.length > 0
      ? activeEdcs.map((e) => `  • ${e.name}: *${formatRupiah(e.amount)}*\n`).join('')
      : '  • Tidak ada transaksi EDC\n';

  const statusBukti = r.buktiOmset ? `Terlampir (${r.buktiOmset.name})` : 'Tidak dilampirkan';
  const ketLine = r.catatan ? `\nKeterangan:\n_${r.catatan}_\n` : '';

  return `*LAPORAN OMSET HARIAN*
━━━━━━━━━━━━━━━━━━━━
Brand: *${r.brandName}*
Outlet: *${r.outletName}*
Tgl Omset: *${r.tanggalOmset}*
Shift: ${r.shift}
Kasir/PIC: ${r.pic}
━━━━━━━━━━━━━━━━━━━━
Tunai (Cash): *${formatRupiah(r.cash)}*

Rincian EDC Bank / QRIS:
${edcLines}Total EDC: *${formatRupiah(r.totalEdc)}*
━━━━━━━━━━━━━━━━━━━━
*TOTAL OMSET: ${formatRupiah(r.totalOmset)}*
Bukti Omset: ${statusBukti}
${ketLine}━━━━━━━━━━━━━━━━━━━━
_Dikirim via KIA Multi-Outlet_`;
}

export function formatSetoranWhatsAppText(s: SetoranReport): string {
  const statusBukti = s.buktiSetor ? `Terlampir (${s.buktiSetor.name})` : 'Belum dilampirkan';
  const ketLine = s.catatan ? `\nKeterangan:\n_${s.catatan}_\n` : '';

  return `*LAPORAN SETORAN TUNAI*
━━━━━━━━━━━━━━━━━━━━
Brand: *${s.brandName}*
Outlet: *${s.outletName}*
Untuk Tgl Omset: *${s.tanggalOmset}*
Tanggal Setor: *${s.tanggalSetor}*
Penyetor/PIC: ${s.pic}
━━━━━━━━━━━━━━━━━━━━
*NOMINAL SETORAN: ${formatRupiah(s.nominal)}*
Bukti Setor: ${statusBukti}
${ketLine}━━━━━━━━━━━━━━━━━━━━
_Dikirim via KIA Multi-Outlet_`;
}

export function copyTextFallback(text: string): void {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).catch(() => {
      legacyCopy(text);
    });
    return;
  }
  legacyCopy(text);
}

function legacyCopy(text: string): void {
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  try {
    document.execCommand('copy');
  } catch {
    // ignore
  }
  document.body.removeChild(ta);
}

export function buildWaUrl(text: string, defaultWaNumber: string): string {
  const encoded = encodeURIComponent(text);
  const cleanPhone = (defaultWaNumber || '').replace(/[^0-9]/g, '');
  if (cleanPhone) {
    return `https://wa.me/${cleanPhone}?text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?text=${encoded}`;
}

function dataURLtoFile(dataUrl: string, filename: string): File {
  const arr = dataUrl.split(',');
  const mimeMatch = arr[0].match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
  const bstr = atob(arr[1]);
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new File([u8arr], filename, { type: mime });
}

export function openExternalLinkSafe(url: string): void {
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

export async function shareReportWithAttachment(params: {
  waText: string;
  buktiObj: MediaAttachment | null;
  shareTitle: string;
  withImage: boolean;
  defaultWaNumber: string;
  onSuccessToast: (msg: string) => void;
  onShowGuide: (waUrl: string, imageDataUrl: string | null) => void;
}): Promise<void> {
  const { waText, buktiObj, shareTitle, withImage, defaultWaNumber, onSuccessToast, onShowGuide } = params;
  const waUrl = buildWaUrl(waText, defaultWaNumber);

  if (!withImage || !buktiObj) {
    openExternalLinkSafe(waUrl);
    return;
  }

  try {
    const fileObj = dataURLtoFile(buktiObj.dataUrl, buktiObj.name);
    if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
      await navigator.share({
        files: [fileObj],
        title: shareTitle,
        text: waText,
      });
      onSuccessToast('Berhasil membagikan laporan dan gambar!');
      return;
    }
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') return;
  }

  copyTextFallback(waText);

  const dlLink = document.createElement('a');
  dlLink.href = buktiObj.dataUrl;
  dlLink.download = buktiObj.name;
  document.body.appendChild(dlLink);
  dlLink.click();
  document.body.removeChild(dlLink);

  onShowGuide(waUrl, buktiObj.type.startsWith('image/') ? buktiObj.dataUrl : null);
}

export function convertImageBlobToPng(blob: Blob): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Canvas context unavailable'));
        return;
      }
      ctx.drawImage(img, 0, 0);
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('Gagal konversi PNG'))), 'image/png');
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

export function exportReportsToExcel(params: {
  filteredOmset: OmsetReport[];
  filteredSetoran: SetoranReport[];
  fileNameSuffix: string;
}): boolean {
  const { filteredOmset, filteredSetoran, fileNameSuffix } = params;

  if (filteredOmset.length === 0 && filteredSetoran.length === 0) {
    return false;
  }

  const workbook = XLSX.utils.book_new();

  if (filteredOmset.length > 0) {
    const allEdcNamesSet = new Set<string>();
    filteredOmset.forEach((r) => r.edcs.forEach((e) => allEdcNamesSet.add(e.name)));
    const uniqueEdcNames = Array.from(allEdcNamesSet);

    const omsetRows = filteredOmset.map((r, index) => {
      const rowObj: Record<string, string | number> = {
        No: index + 1,
        'Tanggal Omset': r.tanggalOmset,
        Brand: r.brandName,
        Outlet: r.outletName,
        Shift: r.shift,
        'Nama Kasir': r.pic,
        'Cash (Tunai)': r.cash,
      };
      uniqueEdcNames.forEach((edcName) => {
        const found = r.edcs.find((e) => e.name === edcName);
        rowObj[edcName] = found ? found.amount : 0;
      });
      rowObj['Total EDC'] = r.totalEdc;
      rowObj['Total Omset'] = r.totalOmset;
      rowObj['Keterangan'] = r.catatan || '';
      return rowObj;
    });

    const wsOmset = XLSX.utils.json_to_sheet(omsetRows);
    XLSX.utils.book_append_sheet(workbook, wsOmset, 'Laporan Omset');
  }

  if (filteredSetoran.length > 0) {
    const setoranRows = filteredSetoran.map((s, index) => ({
      No: index + 1,
      'Untuk Tanggal Omset': s.tanggalOmset,
      'Tanggal Setor': s.tanggalSetor,
      Brand: s.brandName,
      Outlet: s.outletName,
      'Nama Penyetor': s.pic,
      'Nominal Setoran Tunai': s.nominal,
      'Status Bukti Setor': s.buktiSetor ? `Ada (${s.buktiSetor.name})` : 'Tidak Ada',
      Keterangan: s.catatan || '',
    }));
    const wsSetoran = XLSX.utils.json_to_sheet(setoranRows);
    XLSX.utils.book_append_sheet(workbook, wsSetoran, 'Setoran Tunai');
  }

  const todayStr = getTodayIsoDate();
  XLSX.writeFile(workbook, `Laporan_Omset_Setoran_${fileNameSuffix}_${todayStr}.xlsx`);
  return true;
}
