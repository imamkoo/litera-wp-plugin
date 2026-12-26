import { getNftMarketplaceLinks } from './marketplaceLinks';

const CONTRACT = '0x753b9F10ACF325310323C86b8BdD1C5A1C00691c';

describe('getNftMarketplaceLinks', () => {
  it('mengembalikan Rarible + Polygonscan di Polygon mainnet', () => {
    const links = getNftMarketplaceLinks({ chainId: 137, contractAddress: CONTRACT, tokenId: 12 });
    expect(links.marketplace).toEqual({
      label: 'Rarible',
      url: `https://rarible.com/collection/polygon/${CONTRACT}`,
    });
    expect(links.explorer).toEqual({
      label: 'Polygonscan',
      url: `https://polygonscan.com/token/${CONTRACT}?a=12`,
    });
  });

  it('hanya memberi explorer di Amoy (Rarible tidak punya halaman testnet)', () => {
    const links = getNftMarketplaceLinks({ chainId: 80002, contractAddress: CONTRACT, tokenId: '7' });
    expect(links.marketplace).toBeNull();
    expect(links.explorer?.url).toBe(`https://amoy.polygonscan.com/token/${CONTRACT}?a=7`);
  });

  it('menolak input tidak valid tanpa membuat URL setengah jadi', () => {
    expect(getNftMarketplaceLinks({ chainId: 137, contractAddress: '0x123', tokenId: 1 })).toEqual({
      marketplace: null,
      explorer: null,
    });
    expect(getNftMarketplaceLinks({ chainId: 137, contractAddress: CONTRACT, tokenId: '1abc' })).toEqual({
      marketplace: null,
      explorer: null,
    });
  });

  it('tidak membuat link untuk chain yang tidak dikenal (mis. local 31337)', () => {
    expect(getNftMarketplaceLinks({ chainId: 31337, contractAddress: CONTRACT, tokenId: 1 })).toEqual({
      marketplace: null,
      explorer: null,
    });
  });
});
