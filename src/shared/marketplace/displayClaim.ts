/**
 * Klaim edisi tampilan ERC-721 (LiteraDisplay) secara gasless.
 *
 * Holder menandatangani intent (tanpa transaksi, tanpa POL), backend memanggil
 * `claimFor(articleId, holder)` dan membayar gas dari relayer project, lalu wallet
 * diminta menampilkan token ERC-721 hasil klaim lewat `wallet_watchAsset`.
 */
import {
  addNftToWalletDetailed,
  AddNftResult,
  WatchAssetErrorInfo,
  WatchAssetRequest,
} from './addNftToWallet';

export const DISPLAY_CLAIM_SIGNATURE_TTL_SECONDS = 300;

/** Harus sama persis dengan DisplayClaimService.buildDisplayClaimIntent di backend. */
export function buildDisplayClaimIntent(articleId: number, address: string, expiresAt: number): string {
  return [
    'Litera display claim',
    `ArticleID: ${articleId}`,
    `Address: ${address}`,
    `Expires: ${expiresAt}`,
  ].join('\n');
}

export interface DisplayClaimApiResponse {
  success?: boolean;
  data?: {
    success?: boolean;
    txHash?: string | null;
    articleId?: number;
    displayTokenId?: number | null;
    displayContract?: string;
    alreadyClaimed?: boolean;
  };
  /** Bila interceptor axios tidak membungkus ulang respons (mis. backend langsung). */
  txHash?: string | null;
  articleId?: number;
  displayTokenId?: number | null;
  displayContract?: string;
  alreadyClaimed?: boolean;
}

export interface DisplayClaimResult {
  displayContract: string;
  displayTokenId: string;
}

export class DisplayClaimError extends Error {
  constructor(message: string, public readonly code: 'rejected' | 'failed') {
    super(message);
    this.name = 'DisplayClaimError';
  }
}

export interface ClaimDisplayParams {
  apiBaseUrl: string;
  articleId: number | string;
  address: string;
  signMessage: (message: string) => Promise<string>;
  nowSeconds?: () => number;
  fetchImpl?: typeof fetch;
}

function unwrapDisplayResponse(body: DisplayClaimApiResponse) {
  return body?.data && typeof body.data === 'object' ? body.data : body;
}

/**
 * Minta backend mengklaim token display ERC-721 untuk `address`.
 * Melempar DisplayClaimError('rejected') bila user menolak tanda tangan wallet.
 */
export async function claimDisplayNft(params: ClaimDisplayParams): Promise<DisplayClaimResult> {
  const articleId = Number(params.articleId);
  if (!Number.isSafeInteger(articleId) || articleId <= 0) {
    throw new DisplayClaimError('ID NFT tidak valid.', 'failed');
  }
  const now = params.nowSeconds || (() => Math.floor(Date.now() / 1000));
  const expiresAt = now() + DISPLAY_CLAIM_SIGNATURE_TTL_SECONDS;
  const message = buildDisplayClaimIntent(articleId, params.address, expiresAt);

  let signature: string;
  try {
    signature = await params.signMessage(message);
  } catch (error) {
    const code = (error as { code?: number } | null)?.code;
    if (code === 4001) {
      throw new DisplayClaimError('Permintaan tanda tangan dibatalkan di wallet.', 'rejected');
    }
    throw new DisplayClaimError('Gagal meminta tanda tangan wallet.', 'failed');
  }

  const fetchImpl = params.fetchImpl || fetch;
  let res: Response;
  try {
    res = await fetchImpl(`${params.apiBaseUrl}/api/v1/relayer/display-claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articleId, address: params.address, expiresAt, signature }),
    });
  } catch {
    throw new DisplayClaimError('Tidak dapat menghubungi server Litera.', 'failed');
  }

  let body: DisplayClaimApiResponse = {};
  try {
    body = (await res.json()) as DisplayClaimApiResponse;
  } catch {
    // respons tanpa JSON
  }

  if (!res.ok) {
    const raw =
      (body as { message?: string | string[]; error?: string }).message ||
      (body as { error?: string }).error ||
      `HTTP ${res.status}`;
    const msg = Array.isArray(raw) ? raw.join(', ') : String(raw);
    throw new DisplayClaimError(msg, 'failed');
  }

  const payload = unwrapDisplayResponse(body);
  const displayContract = payload.displayContract || '';
  const displayTokenId =
    payload.displayTokenId !== null && payload.displayTokenId !== undefined
      ? String(payload.displayTokenId)
      : '';
  if (!displayContract || !displayTokenId) {
    throw new DisplayClaimError('Server tidak mengembalikan token tampilan.', 'failed');
  }
  return { displayContract, displayTokenId };
}

export interface AddDisplayToWalletParams extends ClaimDisplayParams {
  walletRequest: WatchAssetRequest;
}

export type AddDisplayToWalletResult =
  | { status: 'added'; claim: DisplayClaimResult }
  | {
      status: Exclude<AddNftResult, 'added'> | 'claim-rejected' | 'claim-failed';
      message?: string;
      /** Klaim sudah sukses on-chain (token sudah dimiliki) walau watchAsset gagal. */
      claim?: DisplayClaimResult;
      /** Detail error asli wallet saat watchAsset gagal. */
      watchError?: WatchAssetErrorInfo;
    };

/**
 * Alur tombol "Tambahkan ke Wallet":
 * 1. klaim display ERC-721 secara gasless (holder tanda tangan, relayer bayar gas)
 * 2. minta wallet menampilkan token ERC-721 tersebut via EIP-747
 */
export async function addDisplayNftToWallet(
  params: AddDisplayToWalletParams,
): Promise<AddDisplayToWalletResult> {
  let claim: DisplayClaimResult;
  try {
    claim = await claimDisplayNft(params);
  } catch (error) {
    if (error instanceof DisplayClaimError) {
      return {
        status: error.code === 'rejected' ? 'claim-rejected' : 'claim-failed',
        message: error.message,
      };
    }
    return { status: 'claim-failed', message: 'Klaim NFT tampilan gagal.' };
  }

  const watchAttempt = await addNftToWalletDetailed(params.walletRequest, {
    contractAddress: claim.displayContract,
    tokenId: claim.displayTokenId,
    type: 'ERC721',
  });

  if (watchAttempt.result === 'added') {
    return { status: 'added', claim };
  }
  return { status: watchAttempt.result, claim, watchError: watchAttempt.error };
}
