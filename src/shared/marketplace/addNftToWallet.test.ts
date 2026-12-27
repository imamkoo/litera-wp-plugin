import {
  addNftToWallet,
  addNftToWalletDetailed,
  buildWatchNftAssetParams,
  classifyWatchAssetError,
  extractWatchAssetError,
  WatchAssetRequest,
} from './addNftToWallet';

const CONTRACT = '0x753b9F10ACF325310323C86b8BdD1C5A1C00691c';
const DISPLAY = '0x85476A0243d985e0831B97BbDBD903eca38c3590';

describe('buildWatchNftAssetParams', () => {
  it('default menyusun parameter ERC-721 dengan tokenId string', () => {
    expect(buildWatchNftAssetParams({ contractAddress: DISPLAY, tokenId: 1 })).toEqual({
      type: 'ERC721',
      options: { address: DISPLAY, tokenId: '1' },
    });
  });

  it('tetap mendukung ERC1155 untuk kompatibilitas', () => {
    expect(buildWatchNftAssetParams({ contractAddress: CONTRACT, tokenId: 17, type: 'ERC1155' })).toEqual({
      type: 'ERC1155',
      options: { address: CONTRACT, tokenId: '17' },
    });
  });

  it('mendukung tokenId besar', () => {
    const big = '123456789012345678901234567890';
    expect(buildWatchNftAssetParams({ contractAddress: DISPLAY, tokenId: big })?.options.tokenId).toBe(big);
  });

  it('menolak input tidak valid', () => {
    expect(buildWatchNftAssetParams({ contractAddress: '0x123', tokenId: 1 })).toBeNull();
    expect(buildWatchNftAssetParams({ contractAddress: DISPLAY, tokenId: '1abc' })).toBeNull();
    expect(buildWatchNftAssetParams({ contractAddress: DISPLAY })).toBeNull();
    expect(buildWatchNftAssetParams({ contractAddress: DISPLAY, tokenId: -1 })).toBeNull();
  });
});

describe('classifyWatchAssetError', () => {
  it('memetakan kode EIP-1193 yang dikenal', () => {
    expect(classifyWatchAssetError({ code: 4001 })).toBe('rejected');
    expect(classifyWatchAssetError({ code: 4200 })).toBe('unsupported');
    expect(classifyWatchAssetError({ code: -32601 })).toBe('unsupported');
    expect(classifyWatchAssetError({ code: -32000 })).toBe('failed');
    expect(classifyWatchAssetError(new Error('boom'))).toBe('failed');
    expect(classifyWatchAssetError(null)).toBe('failed');
  });
});

describe('addNftToWallet', () => {
  it('memanggil wallet_watchAsset ERC-721 secara default dan melaporkan sukses', async () => {
    const request = jest.fn().mockResolvedValue(true) as unknown as WatchAssetRequest;
    await expect(addNftToWallet(request, { contractAddress: DISPLAY, tokenId: 5 })).resolves.toBe('added');
    expect(request).toHaveBeenCalledWith({
      method: 'wallet_watchAsset',
      params: { type: 'ERC721', options: { address: DISPLAY, tokenId: '5' } },
    });
  });

  it('memanggil wallet_watchAsset ERC1155 bila diminta', async () => {
    const request = jest.fn().mockResolvedValue(true) as unknown as WatchAssetRequest;
    await expect(
      addNftToWallet(request, { contractAddress: CONTRACT, tokenId: 5, type: 'ERC1155' }),
    ).resolves.toBe('added');
    expect(request).toHaveBeenCalledWith({
      method: 'wallet_watchAsset',
      params: { type: 'ERC1155', options: { address: CONTRACT, tokenId: '5' } },
    });
  });

  it('melaporkan gagal bila wallet mengembalikan false', async () => {
    const request = jest.fn().mockResolvedValue(false) as unknown as WatchAssetRequest;
    await expect(addNftToWallet(request, { contractAddress: DISPLAY, tokenId: 5 })).resolves.toBe('failed');
  });

  it('tidak memanggil wallet untuk input tidak valid', async () => {
    const request = jest.fn() as unknown as WatchAssetRequest;
    await expect(addNftToWallet(request, { contractAddress: '0x123', tokenId: 5 })).resolves.toBe('invalid');
    expect(request).not.toHaveBeenCalled();
  });

  it('mengklasifikasikan penolakan user', async () => {
    const request = jest.fn().mockRejectedValue({ code: 4001 }) as unknown as WatchAssetRequest;
    await expect(addNftToWallet(request, { contractAddress: DISPLAY, tokenId: 5 })).resolves.toBe('rejected');
  });
});

describe('extractWatchAssetError', () => {
  it('membuka bungkus viem (code -1, cause asli ada di dalam)', () => {
    const wrapped = Object.assign(new Error('An unknown RPC error occurred.'), {
      code: -1,
      name: 'UnknownRpcError',
      cause: Object.assign(new Error('Suggested NFT is not owned by the selected account'), {
        code: -32000,
      }),
    });
    expect(extractWatchAssetError(wrapped)).toMatchObject({
      code: -32000,
      message: 'Suggested NFT is not owned by the selected account',
    });
  });

  it('meneruskan kode & pesan provider tanpa bungkus', () => {
    expect(
      extractWatchAssetError({
        code: -32002,
        message:
          'Unable to verify ownership. Possibly because the standard is not supported or the user\'s currently selected network does not match the chain of the asset in question.',
      }),
    ).toMatchObject({ code: -32002 });
  });

  it('tidak menganggap code -1 sebagai kode asli', () => {
    expect(extractWatchAssetError({ code: -1, message: 'boom' })).toEqual({
      code: undefined,
      name: undefined,
      message: 'boom',
    });
  });
});

describe('addNftToWalletDetailed', () => {
  it('mengembalikan saran saat akun terpilih bukan pemilik', async () => {
    const error = Object.assign(new Error('An unknown RPC error occurred.'), {
      code: -1,
      cause: Object.assign(new Error('Suggested NFT is not owned by the selected account'), {
        code: -32000,
      }),
    });
    const request = jest.fn().mockRejectedValue(error) as unknown as WatchAssetRequest;
    const attempt = await addNftToWalletDetailed(request, { contractAddress: DISPLAY, tokenId: 5 });
    expect(attempt.result).toBe('failed');
    expect(attempt.error?.code).toBe(-32000);
    expect(attempt.error?.hint).toMatch(/bukan pemilik NFT ini/);
  });

  it('menandai unsupported untuk pesan method not found', async () => {
    const request = jest.fn().mockRejectedValue(new Error('Method not found')) as unknown as WatchAssetRequest;
    const attempt = await addNftToWalletDetailed(request, { contractAddress: DISPLAY, tokenId: 5 });
    expect(attempt.result).toBe('unsupported');
    expect(attempt.error?.hint).toMatch(/belum mendukung/);
  });

  it('tidak mengarang error saat wallet mengembalikan false', async () => {
    const request = jest.fn().mockResolvedValue(false) as unknown as WatchAssetRequest;
    const attempt = await addNftToWalletDetailed(request, { contractAddress: DISPLAY, tokenId: 5 });
    expect(attempt.result).toBe('failed');
    expect(attempt.error?.message).toMatch(/false/);
  });

  it('meneruskan detail penolakan user tanpa saran import manual', async () => {
    const request = jest.fn().mockRejectedValue({ code: 4001, message: 'User denied' }) as unknown as WatchAssetRequest;
    const attempt = await addNftToWalletDetailed(request, { contractAddress: DISPLAY, tokenId: 5 });
    expect(attempt.result).toBe('rejected');
    expect(attempt.error?.code).toBe(4001);
    expect(attempt.error?.hint).toBeUndefined();
  });
});
