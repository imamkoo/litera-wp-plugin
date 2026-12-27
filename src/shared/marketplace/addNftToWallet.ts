/**
 * Minta wallet menampilkan satu NFT lewat EIP-747 (wallet_watchAsset).
 * Banyak wallet tidak mengindeks ERC-1155 otomatis (Rabby bahkan menolak tipe
 * ERC1155), jadi untuk NFT Literasi kita memakai edisi tampilan ERC-721
 * (LiteraDisplay) yang diterima wallet. Tipe ERC1155 tetap dipertahankan untuk
 * kompatibilitas/legacy.
 */

export type WatchNftAssetType = 'ERC721' | 'ERC1155';

export interface WatchNftAssetParams {
  type: WatchNftAssetType;
  options: {
    address: string;
    tokenId: string;
  };
}

export interface WatchAssetRequest {
  (args: { method: 'wallet_watchAsset'; params: WatchNftAssetParams }): Promise<unknown>;
}

export type AddNftResult = 'added' | 'rejected' | 'unsupported' | 'failed' | 'invalid';

/** Detail error asli dari wallet (setelah membuka bungkus viem/wagmi). */
export interface WatchAssetErrorInfo {
  code?: number;
  name?: string;
  message?: string;
  /** Saran singkat sesuai penyebab yang dikenali. */
  hint?: string;
}

export interface AddNftAttempt {
  result: AddNftResult;
  error?: WatchAssetErrorInfo;
}

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const TOKEN_ID_RE = /^\d+$/;

/**
 * Susun parameter `wallet_watchAsset`, atau null bila input tidak valid.
 * tokenId dikirim sebagai string desimal sesuai yang diharapkan wallet.
 */
export function buildWatchNftAssetParams(params: {
  contractAddress?: string;
  tokenId?: string | number;
  type?: WatchNftAssetType;
}): WatchNftAssetParams | null {
  const { contractAddress, tokenId } = params;
  const type: WatchNftAssetType = params.type || 'ERC721';

  if (!contractAddress || !ADDRESS_RE.test(contractAddress)) return null;
  if (tokenId === undefined || tokenId === null) return null;

  const token = String(tokenId);
  if (!TOKEN_ID_RE.test(token)) return null;

  return { type, options: { address: contractAddress, tokenId: token } };
}

interface RawWalletError {
  code?: unknown;
  message?: unknown;
  shortMessage?: unknown;
  details?: unknown;
  name?: unknown;
  cause?: unknown;
}

const asRawError = (error: unknown): RawWalletError | null =>
  error && typeof error === 'object' ? (error as RawWalletError) : null;

/**
 * Ambil kode & pesan error asli dari provider.
 *
 * `walletClient.request` (viem) membungkus error provider menjadi
 * `UnknownRpcError` dengan `code: -1` dan error asli ada di rantai `cause`.
 * Tanpa menelusuri `cause`, semua penolakan terlihat sama ('failed').
 */
export function extractWatchAssetError(error: unknown): WatchAssetErrorInfo {
  const seen: unknown[] = [];
  let current: unknown = error;
  let code: number | undefined;
  let message: string | undefined;

  while (current && typeof current === 'object' && !seen.includes(current)) {
    seen.push(current);
    const raw = current as RawWalletError;

    // Error terdalam (cause) adalah error asli provider; bungkus luar viem
    // hanya berisi pesan generik "An unknown RPC error occurred".
    if (typeof raw.code === 'number' && raw.code !== -1) {
      code = raw.code;
    }
    for (const candidate of [raw.details, raw.message, raw.shortMessage]) {
      if (typeof candidate === 'string' && candidate.trim()) {
        message = candidate.trim();
        break;
      }
    }
    current = raw.cause;
  }

  const name =
    error && typeof error === 'object' && typeof (error as RawWalletError).name === 'string'
      ? String((error as RawWalletError).name)
      : undefined;

  return { code, name, message };
}

function hintFor(code: number | undefined, message: string | undefined): string | undefined {
  const lower = (message || '').toLowerCase();
  if (code === -32000 && lower.includes('not owned by the selected account')) {
    return 'Akun yang sedang dipilih di wallet bukan pemilik NFT ini. Pilih akun pemilik di wallet (ekstensi), pastikan jaringan Polygon aktif, lalu coba lagi.';
  }
  if (lower.includes('not owned by the selected account')) {
    return 'Akun yang sedang dipilih di wallet bukan pemilik NFT ini. Pilih akun pemilik di wallet (ekstensi), pastikan jaringan Polygon aktif, lalu coba lagi.';
  }
  if (code === -32002 || lower.includes('unable to verify ownership')) {
    return 'Wallet gagal memverifikasi kepemilikan. Pastikan jaringan Polygon aktif di wallet dan tidak ada pemblokir/RPC yang gagal.';
  }
  if (lower.includes('does not match received type')) {
    return 'Kontrak tidak dianggap ERC-721 oleh wallet. Pastikan memakai kontrak LiteraDisplay.';
  }
  if (code === -32602) {
    return 'Wallet menolak format parameter NFT. Coba import manual atau perbarui wallet.';
  }
  if (lower.includes('already') || lower.includes('duplicate')) {
    return 'NFT ini mungkin sudah tercatat di wallet. Cek tab NFT wallet.';
  }
  if (lower.includes('not supported') || lower.includes('unsupported')) {
    return 'Wallet ini belum mendukung penambahan NFT otomatis (Rabby/Coinbase/mobile belum mendukung ERC-721 watchAsset). Import manual dengan kontrak + token ID.';
  }
  return undefined;
}

/**
 * Terjemahkan error wallet (EIP-1193 / viem) menjadi hasil yang bisa ditampilkan UI.
 */
export function classifyWatchAssetError(error: unknown): AddNftResult {
  const info = extractWatchAssetError(error);
  if (info.code === 4001) return 'rejected';
  if (info.code === 4200 || info.code === -32601) return 'unsupported';
  const lower = (info.message || '').toLowerCase();
  if (lower.includes('method not found') || lower.includes('not supported')) return 'unsupported';
  return 'failed';
}

/**
 * Seperti `addNftToWallet`, tetapi juga mengembalikan detail error asli wallet
 * supaya UI bisa menjelaskan penyebab dan menawarkan import manual.
 */
export async function addNftToWalletDetailed(
  request: WatchAssetRequest,
  params: { contractAddress?: string; tokenId?: string | number; type?: WatchNftAssetType },
): Promise<AddNftAttempt> {
  const watchParams = buildWatchNftAssetParams(params);
  if (!watchParams) return { result: 'invalid' };

  try {
    const added = await request({ method: 'wallet_watchAsset', params: watchParams });
    if (added === false) {
      return {
        result: 'failed',
        error: {
          message: 'Wallet mengembalikan false tanpa alasan.',
          hint: 'Wallet menolak menampilkan NFT. Import manual dengan kontrak + token ID.',
        },
      };
    }
    return { result: 'added' };
  } catch (error) {
    const info = extractWatchAssetError(error);
    const result = classifyWatchAssetError(error);
    const hint =
      result === 'rejected'
        ? undefined
        : result === 'unsupported'
          ? 'Wallet ini belum mendukung penambahan NFT otomatis. Import manual dengan kontrak + token ID.'
          : hintFor(info.code, info.message) ||
            'Wallet menolak menampilkan NFT. Import manual dengan kontrak + token ID.';
    return {
      result,
      error: { code: info.code, name: info.name, message: info.message, hint },
    };
  }
}

/**
 * Tambahkan NFT ke wallet. Tidak pernah melempar error: hasilnya diklasifikasikan
 * supaya pemanggil bisa menampilkan pesan yang tepat.
 */
export async function addNftToWallet(
  request: WatchAssetRequest,
  params: { contractAddress?: string; tokenId?: string | number; type?: WatchNftAssetType },
): Promise<AddNftResult> {
  const attempt = await addNftToWalletDetailed(request, params);
  return attempt.result;
}
