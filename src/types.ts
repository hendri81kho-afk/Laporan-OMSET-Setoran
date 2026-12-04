export type TabId = 'kasir' | 'setoran' | 'supervisor' | 'admin';

export type AdminSubTabId = 'laporan' | 'supervisor_access' | 'pengaturan' | 'keamanan';

export type FilterMode = 'all' | 'brand' | 'outlet';

export interface Outlet {
  id: string;
  name: string;
}

export interface Brand {
  id: string;
  name: string;
  outlets: Outlet[];
}

export interface EdcEntry {
  name: string;
  amount: number;
}

export interface MediaAttachment {
  name: string;
  type: string;
  dataUrl: string;
  sizeLabel: string;
}

export interface OmsetReport {
  id: string;
  tanggalOmset: string;
  brandId: string;
  brandName: string;
  outletId: string;
  outletName: string;
  shift: string;
  pic: string;
  cash: number;
  edcs: EdcEntry[];
  totalEdc: number;
  totalOmset: number;
  buktiOmset: MediaAttachment | null;
  catatan: string;
  createdAt: string;
}

export interface SetoranReport {
  id: string;
  tanggalOmset: string;
  tanggalSetor: string;
  brandId: string;
  brandName: string;
  outletId: string;
  outletName: string;
  pic: string;
  nominal: number;
  buktiSetor: MediaAttachment | null;
  catatan: string;
  createdAt: string;
}

export interface SupervisorAccess {
  id: string;
  name: string;
  brandId: string;
  outletId: string;
  accessCode: string;
}

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export interface WaGuideState {
  isOpen: boolean;
  waUrl: string;
  imageDataUrl: string | null;
}

export interface ConfirmState {
  isOpen: boolean;
  title: string;
  message: string;
  onConfirm: (() => void) | null;
}
