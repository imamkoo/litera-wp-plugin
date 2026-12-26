/**
 * Satu sumber URL marketplace/explorer untuk NFT Litera.
 * Tambah/ubah marketplace di sini saja; komponen lain cukup membaca hasilnya.
 */

export interface NftLink {
  label: string;
  url: string;
}

export interface NftMarketplaceLinks {
  marketplace: NftLink | null;
  explorer: NftLink | null;
}

const POLYGON_MAINNET_CHAIN_ID = 137;
const POLYGON_AMOY_CHAIN_ID = 80002;

const ADDRESS_RE = /^0x[a-fA-F0-9]{40}$/;
const TOKEN_ID_RE = /^\d+$/;

const EMPTY: NftMarketplaceLinks = { marketplace: null, explorer: null };

/**
 * Bangun link marketplace + explorer untuk satu token ERC-1155.
 * Rarible hanya tersedia untuk Polygon mainnet; testnet memakai explorer saja.
 * Rarible diarahkan ke halaman koleksi, bukan halaman token: halaman token
 * hanya ada untuk token yang sudah terindeks Rarible (banyak token Litera 404).
 */
export function getNftMarketplaceLinks(params: {
  chainId?: number;
  contractAddress?: string;
  tokenId?: string | number;
}): NftMarketplaceLinks {
  const { chainId, contractAddress, tokenId } = params;

  if (!contractAddress || !ADDRESS_RE.test(contractAddress)) return EMPTY;
  if (tokenId === undefined || tokenId === null) return EMPTY;

  const token = String(tokenId);
  if (!TOKEN_ID_RE.test(token)) return EMPTY;

  if (chainId === POLYGON_MAINNET_CHAIN_ID) {
    return {
      marketplace: {
        label: 'Rarible',
        url: `https://rarible.com/collection/polygon/${contractAddress}`,
      },
      explorer: {
        label: 'Polygonscan',
        url: `https://polygonscan.com/token/${contractAddress}?a=${token}`,
      },
    };
  }

  if (chainId === POLYGON_AMOY_CHAIN_ID) {
    return {
      marketplace: null,
      explorer: {
        label: 'Polygonscan',
        url: `https://amoy.polygonscan.com/token/${contractAddress}?a=${token}`,
      },
    };
  }

  return EMPTY;
}
