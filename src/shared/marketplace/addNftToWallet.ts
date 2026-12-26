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

/** Terjemahkan error wallet (EIP-1193) menjadi hasil yang bisa ditampilkan UI. */
export function classifyWatchAssetError(error: unknown): AddNftResult {
  const code = (error as { code?: number } | null | undefined)?.code;
  if (code === 4001) return 'rejected';
  if (code === 4200 || code === -32601) return 'unsupported';
  return 'failed';
}

/**
 * Tambahkan NFT ke wallet. Tidak pernah melempar error: hasilnya diklasifikasikan
 * supaya pemanggil bisa menampilkan pesan yang tepat.
 */
export async function addNftToWallet(
  request: WatchAssetRequest,
  params: { contractAddress?: string; tokenId?: string | number; type?: WatchNftAssetType },
): Promise<AddNftResult> {
  const watchParams = buildWatchNftAssetParams(params);
  if (!watchParams) return 'invalid';

  try {
    const added = await request({ method: 'wallet_watchAsset', params: watchParams });
    return added === false ? 'failed' : 'added';
  } catch (error) {
    return classifyWatchAssetError(error);
  }
}
