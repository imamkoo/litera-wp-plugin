import {
  addDisplayNftToWallet,
  buildDisplayClaimIntent,
  claimDisplayNft,
  DisplayClaimError,
} from './displayClaim';
import { WatchAssetRequest } from './addNftToWallet';

const API = 'https://literaa.xyz';
const HOLDER = '0x181fA70024c917531b75a31499E42ad81B674512';
const DISPLAY = '0x85476A0243d985e0831B97BbDBD903eca38c3590';

const jsonResponse = (status: number, body: unknown): Response =>
  ({
    ok: status >= 200 && status < 300,
    status,
    json: async () => body,
  }) as unknown as Response;

describe('buildDisplayClaimIntent', () => {
  it('sama dengan format backend', () => {
    expect(buildDisplayClaimIntent(27, HOLDER, 1000)).toBe([
      'Litera display claim',
      'ArticleID: 27',
      `Address: ${HOLDER}`,
      'Expires: 1000',
    ].join('\n'));
  });
});

describe('claimDisplayNft', () => {
  it('menandatangani intent lalu POST ke /api/v1/relayer/display-claim', async () => {
    const signMessage = jest.fn().mockResolvedValue('0xsig');
    const fetchImpl = jest.fn().mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: { success: true, txHash: '0xabc', articleId: 27, displayTokenId: 3, displayContract: DISPLAY },
      }),
    );

    const res = await claimDisplayNft({
      apiBaseUrl: API,
      articleId: '27',
      address: HOLDER,
      signMessage,
      nowSeconds: () => 500,
      fetchImpl: fetchImpl as unknown as typeof fetch,
    });

    expect(signMessage).toHaveBeenCalledWith(buildDisplayClaimIntent(27, HOLDER, 800));
    expect(fetchImpl).toHaveBeenCalledWith(`${API}/api/v1/relayer/display-claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ articleId: 27, address: HOLDER, expiresAt: 800, signature: '0xsig' }),
    });
    expect(res).toEqual({ displayContract: DISPLAY, displayTokenId: '3' });
  });

  it('membaca payload yang tidak dibungkus data', async () => {
    const fetchImpl = jest.fn().mockResolvedValue(
      jsonResponse(200, { success: true, displayTokenId: 1, displayContract: DISPLAY }),
    );
    await expect(
      claimDisplayNft({
        apiBaseUrl: API,
        articleId: 27,
        address: HOLDER,
        signMessage: jest.fn().mockResolvedValue('0xsig'),
        nowSeconds: () => 500,
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).resolves.toEqual({ displayContract: DISPLAY, displayTokenId: '1' });
  });

  it('melempar DisplayClaimError rejected bila user menolak tanda tangan', async () => {
    await expect(
      claimDisplayNft({
        apiBaseUrl: API,
        articleId: 27,
        address: HOLDER,
        signMessage: jest.fn().mockRejectedValue({ code: 4001 }),
        nowSeconds: () => 500,
        fetchImpl: jest.fn() as unknown as typeof fetch,
      }),
    ).rejects.toMatchObject({ name: 'DisplayClaimError', code: 'rejected' });
  });

  it('meneruskan pesan error backend saat HTTP gagal', async () => {
    const fetchImpl = jest.fn().mockResolvedValue(
      jsonResponse(400, { message: 'Invalid or expired display claim signature' }),
    );
    await expect(
      claimDisplayNft({
        apiBaseUrl: API,
        articleId: 27,
        address: HOLDER,
        signMessage: jest.fn().mockResolvedValue('0xsig'),
        nowSeconds: () => 500,
        fetchImpl: fetchImpl as unknown as typeof fetch,
      }),
    ).rejects.toThrow(DisplayClaimError);
  });

  it('menolak articleId tidak valid tanpa memanggil wallet', async () => {
    const signMessage = jest.fn();
    await expect(
      claimDisplayNft({
        apiBaseUrl: API,
        articleId: 0,
        address: HOLDER,
        signMessage,
        fetchImpl: jest.fn() as unknown as typeof fetch,
      }),
    ).rejects.toThrow(DisplayClaimError);
    expect(signMessage).not.toHaveBeenCalled();
  });
});

describe('addDisplayNftToWallet', () => {
  const baseParams = () => ({
    apiBaseUrl: API,
    articleId: 27,
    address: HOLDER,
    signMessage: jest.fn().mockResolvedValue('0xsig'),
    nowSeconds: () => 500,
    fetchImpl: jest.fn().mockResolvedValue(
      jsonResponse(200, {
        success: true,
        data: { success: true, txHash: '0xabc', articleId: 27, displayTokenId: 2, displayContract: DISPLAY },
      }),
    ) as unknown as typeof fetch,
  });

  it('klaim gasless lalu meminta wallet menampilkan token ERC-721 display', async () => {
    const walletRequest = jest.fn().mockResolvedValue(true) as unknown as WatchAssetRequest;
    const res = await addDisplayNftToWallet({ ...baseParams(), walletRequest });
    expect(res).toEqual({ status: 'added', claim: { displayContract: DISPLAY, displayTokenId: '2' } });
    expect(walletRequest).toHaveBeenCalledWith({
      method: 'wallet_watchAsset',
      params: { type: 'ERC721', options: { address: DISPLAY, tokenId: '2' } },
    });
  });

  it('melaporkan claim-rejected bila tanda tangan dibatalkan', async () => {
    const walletRequest = jest.fn() as unknown as WatchAssetRequest;
    const params = { ...baseParams(), signMessage: jest.fn().mockRejectedValue({ code: 4001 }), walletRequest };
    await expect(addDisplayNftToWallet(params)).resolves.toMatchObject({ status: 'claim-rejected' });
    expect(walletRequest).not.toHaveBeenCalled();
  });

  it('melaporkan claim-failed bila backend menolak', async () => {
    const walletRequest = jest.fn() as unknown as WatchAssetRequest;
    const params = {
      ...baseParams(),
      fetchImpl: jest.fn().mockResolvedValue(jsonResponse(503, { message: 'Relayer wallet is not a display claimer' })),
      walletRequest,
    } as any;
    await expect(addDisplayNftToWallet(params)).resolves.toMatchObject({
      status: 'claim-failed',
      message: 'Relayer wallet is not a display claimer',
    });
    expect(walletRequest).not.toHaveBeenCalled();
  });

  it('mengembalikan status watchAsset wallet (mis. rejected) setelah klaim sukses', async () => {
    const walletRequest = jest.fn().mockRejectedValue({ code: 4001 }) as unknown as WatchAssetRequest;
    await expect(addDisplayNftToWallet({ ...baseParams(), walletRequest })).resolves.toMatchObject({
      status: 'rejected',
    });
  });

  it('menyertakan klaim sukses + detail error wallet saat watchAsset gagal', async () => {
    const watchError = Object.assign(new Error('An unknown RPC error occurred.'), {
      code: -1,
      cause: Object.assign(new Error('Suggested NFT is not owned by the selected account'), {
        code: -32000,
      }),
    });
    const walletRequest = jest.fn().mockRejectedValue(watchError) as unknown as WatchAssetRequest;
    const res = await addDisplayNftToWallet({ ...baseParams(), walletRequest });
    expect(res).toMatchObject({
      status: 'failed',
      claim: { displayContract: DISPLAY, displayTokenId: '2' },
      watchError: { code: -32000 },
    });
  });
});
