import {
  addNftToWallet,
  buildWatchNftAssetParams,
  classifyWatchAssetError,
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
