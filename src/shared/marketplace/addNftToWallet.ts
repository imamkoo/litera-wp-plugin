/**
 * Minta wallet menampilkan satu NFT ERC-1155 lewat EIP-747 (wallet_watchAsset).
 * Banyak wallet tidak mengindeks ERC-1155 otomatis, jadi ini jalur "semi-auto"
 * yang paling andal: user cukup menyetujui prompt dari wallet-nya.
 */

export interface WatchNftAssetParams {
  type: 'ERC1155';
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
 * Susun parameter `wallet_watchAsset` untuk ERC-1155, atau null bila input tidak valid.
 * tokenId dikirim sebagai string desimal sesuai yang diharapkan wallet.
 */
export function buildWatchNftAssetParams(params: {
  contractAddress?: string;
  tokenId?: string | number;
}): WatchNftAssetParams | null {
  const { contractAddress, tokenId } = params;

  if (!contractAddress || !ADDRESS_RE.test(contractAddress)) return null;
  if (tokenId === undefined || tokenId === null) return null;

  const token = String(tokenId);
  if (!TOKEN_ID_RE.test(token)) return null;

  return { type: 'ERC1155', options: { address: contractAddress, tokenId: token } };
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
  params: { contractAddress?: string; tokenId?: string | number },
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
