import React, { useEffect, useRef, useState } from 'react';
import './App.css';
import LiteraWidget from './components/LiteraWidget';
import AuthorClaimPrompt from './components/AuthorClaimPrompt';
import { useReadContract, useAccount } from 'wagmi';
import { contractABI, contractAddress, activeChainId, activeNetworkName } from './shared/contracts/ContractConfig';
import { openWeb3ModalSafe } from './web3modal-lazy';
import { normalizeUrl } from './shared/utils/urlNormalizer';
import { pickEffectiveTokenId } from './shared/utils/tokenPrecedence';
import packageJson from '../package.json';

const WIDGET_VERSION: string = (packageJson as any).version || '1.4.75';

const PoweredByLitera: React.FC = () => (
  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', marginTop: '14px', opacity: 0.7 }}>
    <svg viewBox="0 0 200 200" style={{ width: '11px', height: '11px', flexShrink: 0 }}>
      <circle cx="100" cy="100" r="100" fill="#F04E37" />
      <text x="100" y="135" fill="#FFFFFF" fontSize="110" fontFamily="Georgia, serif" fontStyle="italic" fontWeight="bold" textAnchor="middle">L</text>
    </svg>
    <span style={{ fontSize: '10px', fontWeight: 600, color: '#64748b', letterSpacing: '0.02em' }}>v{WIDGET_VERSION} • Powered by Litera</span>
  </div>
);

interface ResolveResult {
  tokenId: number;
  generation: 'v2' | 'legacy';
  contract: string;
}

function App() {
  const { isConnected, chainId } = useAccount();
  const [permalink, setPermalink] = useState<string>('');
  const [articleTitle, setArticleTitle] = useState<string>('Litera Digital Asset');

  // Use dynamic chain ID from config instead of hardcoded Amoy
  const EXPECTED_CHAIN_ID = activeChainId;

  const [rawPermalink, setRawPermalink] = useState<string>('');
  const [resolvedData, setResolvedData] = useState<ResolveResult | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolveAttempted, setResolveAttempted] = useState(false);
  const [resolveError, setResolveError] = useState<string | null>(null);
  const [hintTokenId, setHintTokenId] = useState(0);
  const [hintHash, setHintHash] = useState('');
  const [hintGeneration, setHintGeneration] = useState<'' | 'v2' | 'legacy'>('');
  const resolvedHintRef = useRef('');
  const resolvedUrlRef = useRef('');

  const syncArticle = () => {
    let nextRawUrl = '';
    let nextTitle = '';
    let nextTokenId = 0;
    let nextHash = '';
    let nextGeneration: '' | 'v2' | 'legacy' = '';

    if (typeof (window as any).myReactPluginData !== 'undefined') {
      if ((window as any).myReactPluginData.permalink) {
        nextRawUrl = (window as any).myReactPluginData.permalink;
      }
      if ((window as any).myReactPluginData.title) {
        nextTitle = (window as any).myReactPluginData.title;
      }
      nextTokenId = Number((window as any).myReactPluginData.tokenId) || 0;
      nextHash = (window as any).myReactPluginData.contentHash || '';
      const gen = (window as any).myReactPluginData.generation;
      nextGeneration = gen === 'legacy' ? 'legacy' : gen === 'v2' ? 'v2' : '';
    }

    setHintTokenId(nextTokenId > 0 ? nextTokenId : 0);
    setHintHash(typeof nextHash === 'string' ? nextHash : '');
    setHintGeneration(nextGeneration);

    if (!nextRawUrl) {
      const canonical = typeof document !== 'undefined'
        ? document.querySelector('link[rel="canonical"]')?.getAttribute('href')
        : null;
      nextRawUrl = canonical || window.location.href;
    }
    if (!nextTitle) {
      nextTitle = document.title || 'Litera Digital Asset';
    }

    if (nextRawUrl) {
      const normalized = normalizeUrl(nextRawUrl);
      setRawPermalink((prev) => (prev !== nextRawUrl ? nextRawUrl : prev));
      setPermalink((prev) => {
        if (prev !== normalized) {
          setResolvedData(null);
          setResolveError(null);
          setResolveAttempted(false);
          setPermalinkTimedOut(false);
          return normalized;
        }
        return prev;
      });
      if (nextTitle) {
        setArticleTitle(nextTitle);
      }
    }
  };

  useEffect(() => {
    syncArticle();

    const handleArticleChange = (event: Event) => {
      const detail = (event as CustomEvent<{
        permalink: string;
        title: string;
        tokenId?: number;
        contentHash?: string;
        generation?: 'v2' | 'legacy';
      }>).detail;

      if (detail && detail.permalink) {
        setRawPermalink(detail.permalink);
        setPermalink(normalizeUrl(detail.permalink));
        if (detail.title) setArticleTitle(detail.title);
        setHintTokenId(Number(detail.tokenId) > 0 ? Number(detail.tokenId) : 0);
        setHintHash(detail.contentHash || '');
        setHintGeneration(detail.generation === 'legacy' ? 'legacy' : detail.generation === 'v2' ? 'v2' : '');
        setResolvedData(null);
        setResolveError(null);
        setResolveAttempted(false);
        setPermalinkTimedOut(false);
      } else {
        syncArticle();
      }
    };

    const handleSpaNavigation = () => {
      setTimeout(syncArticle, 50);
    };

    window.addEventListener('litera:article-change', handleArticleChange);
    window.addEventListener('popstate', handleSpaNavigation);

    return () => {
      window.removeEventListener('litera:article-change', handleArticleChange);
      window.removeEventListener('popstate', handleSpaNavigation);
    };
  }, []);

  // Variasi URL toleran www / non-www untuk lookup ganda
  const altPermalink = React.useMemo(() => {
    if (!permalink) return '';
    try {
      const u = new URL(permalink);
      if (u.hostname.startsWith('www.')) {
        return `${u.protocol}//${u.hostname.slice(4)}${u.port ? ':' + u.port : ''}${u.pathname}${u.search}`;
      } else {
        return `${u.protocol}//www.${u.hostname}${u.port ? ':' + u.port : ''}${u.pathname}${u.search}`;
      }
    } catch {
      return '';
    }
  }, [permalink]);

  // tokenId / content hash dari atribut embed = identitas permanen, URL tidak dipakai.
  const hasHint = hintTokenId > 0 || !!hintHash;

  // 1. On-chain lookup berdasarkan URL yang sudah dinormalisasi
  const { data: tokenIdRaw, isLoading: isPrimaryLoading, isFetching: isPrimaryFetching, status: primaryStatus } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'getIdFromArticleURL',
    args: [permalink],
    chainId: EXPECTED_CHAIN_ID,
    query: {
      enabled: !!permalink && !hasHint,
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 3,
      retryDelay: 1000,
    }
  });

  // 1b. On-chain lookup toleran untuk variasi URL (www / non-www) jika URL utama belum match
  const { data: altTokenIdRaw, isLoading: isAltLoading, isFetching: isAltFetching, status: altStatus } = useReadContract({
    address: contractAddress,
    abi: contractABI,
    functionName: 'getIdFromArticleURL',
    args: [altPermalink],
    chainId: EXPECTED_CHAIN_ID,
    query: {
      enabled: !!altPermalink && !hasHint && (!tokenIdRaw || Number(tokenIdRaw) === 0),
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      retry: 2,
    }
  });

  const [permalinkTimedOut, setPermalinkTimedOut] = useState(false);
  useEffect(() => {
    if (permalink) {
      setPermalinkTimedOut(false);
      return;
    }
    const t = setTimeout(() => setPermalinkTimedOut(true), 4000);
    return () => clearTimeout(t);
  }, [permalink]);

  // Hitung tokenId efektif: backend resolver (alias) didahulukan, lalu on-chain.
  const primaryId = tokenIdRaw ? Number(tokenIdRaw) : 0;
  const altId = altTokenIdRaw ? Number(altTokenIdRaw) : 0;
  const tokenId = pickEffectiveTokenId({
    backendTokenId: resolvedData?.tokenId,
    primaryTokenId: primaryId,
    altTokenId: altId,
  });

  const isOnChainLoading = !hasHint && (
    (isPrimaryLoading || isPrimaryFetching || (primaryStatus as string) === 'pending') ||
    (primaryId === 0 && !!altPermalink && (isAltLoading || isAltFetching || (altStatus as string) === 'pending'))
  );
  const isChainDone = hasHint || (!isOnChainLoading && (primaryStatus as string) !== 'pending');

  // 0. Sinkronkan dan selesaikan data artikel
  useEffect(() => {
    let cancelled = false;

    if (!rawPermalink && !hasHint) return;

    // Hint permanen (tokenId/hash dari embed): backend resolver jadi satu sumber kebenaran.
    if (hasHint) {
      const hintKey = hintTokenId > 0
        ? `id:${hintTokenId}:${hintGeneration}`
        : `hash:${hintHash.trim().toLowerCase()}`;

      if (resolvedHintRef.current === hintKey) {
        setIsResolving(false);
        setResolveError(null);
        setResolveAttempted(true);
        return;
      }
      if (hintTokenId > 0 && resolvedData && resolvedData.tokenId !== hintTokenId) {
        setResolvedData(null);
        setResolveError(null);
        setResolveAttempted(false);
        return;
      }

      setIsResolving(true);
      setResolveError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      const query = hintTokenId > 0
        ? `tokenId=${hintTokenId}${hintGeneration ? `&generation=${hintGeneration}` : ''}`
        : `hash=${encodeURIComponent(hintHash)}`;

      fetch(`https://literaa.xyz/api/v1/articles/resolve?${query}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
      })
        .then(async (response) => (response.ok ? response.json() : null))
        .then((data) => {
          if (cancelled) return;
          if (data && data.success && data.data?.tokenId > 0) {
            resolvedHintRef.current = hintKey;
            setResolvedData(data.data);
            setResolveError(null);
          } else {
            setResolveError('Artikel dengan tokenId/hash ini tidak ditemukan');
          }
        })
        .catch((err: any) => {
          if (cancelled) return;
          setResolveError(`Network error: ${err.message || 'timeout'}`);
        })
        .finally(() => {
          clearTimeout(timeoutId);
          if (!cancelled) {
            setIsResolving(false);
            setResolveAttempted(true);
          }
        });

      return () => {
        cancelled = true;
        clearTimeout(timeoutId);
        controller.abort();
      };
    }

    // Backend resolver tetap dipanggil sekali per URL: alias DB adalah sumber
    // kebenaran utama dan dapat memaku URL ke token yang benar meski mapping
    // on-chain tertimpa mint duplikat. Hasil on-chain menjadi fallback.
    const urlKey = `url:${rawPermalink}`;
    if (!isOnChainLoading && rawPermalink && resolvedUrlRef.current !== urlKey) {
      resolvedUrlRef.current = urlKey;
      setIsResolving(true);
      setResolveError(null);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 6000);
      let completed = false;

      const fetchResolveEndpoint = async () => {
        try {
          // 1. Coba rawPermalink
          let response = await fetch(
            `https://literaa.xyz/api/v1/articles/resolve?url=${encodeURIComponent(rawPermalink)}`,
            { method: 'GET', headers: { 'Content-Type': 'application/json' }, signal: controller.signal }
          );

          let data = response.ok ? await response.json() : null;

          // 2. Jika tidak ditemukan, coba altPermalink (variasi www / non-www)
          if ((!data || !data.success || !data.data?.tokenId) && altPermalink) {
            const altRes = await fetch(
              `https://literaa.xyz/api/v1/articles/resolve?url=${encodeURIComponent(altPermalink)}`,
              { method: 'GET', headers: { 'Content-Type': 'application/json' }, signal: controller.signal }
            );
            if (altRes.ok) {
              const altData = await altRes.json();
              if (altData.success && altData.data?.tokenId > 0) {
                data = altData;
                response = altRes;
              }
            }
          }

          clearTimeout(timeoutId);
          if (cancelled) return;

          if (data && data.success && data.data?.tokenId > 0) {
            setResolvedData(data.data);
          } else {
            setResolveError('Article not found in Litera registry');
          }
        } catch (err: any) {
          clearTimeout(timeoutId);
          if (cancelled) return;
          setResolveError(`Network error: ${err.message || 'timeout'}`);
        } finally {
          completed = true;
          if (!cancelled) {
            setIsResolving(false);
            setResolveAttempted(true);
          }
        }
      };

      fetchResolveEndpoint();

      return () => {
        cancelled = true;
        controller.abort();
        // Permintaan yang belum selesai boleh diulang setelah state on-chain stabil.
        if (!completed) resolvedUrlRef.current = '';
      };
    }
  }, [isOnChainLoading, tokenId, rawPermalink, altPermalink, hasHint, hintTokenId, hintHash, hintGeneration, resolvedData]);



  if (isConnected && chainId && chainId !== EXPECTED_CHAIN_ID) {
    return (
      <div className="App">
        <div className="relative flex flex-col items-center p-8 bg-red-50/80 dark:bg-slate-900/80 backdrop-blur-xl border border-red-200 dark:border-red-900/50 rounded-3xl shadow-[0_0_40px_-10px_rgba(239,68,68,0.3)] my-8 overflow-hidden transition-colors duration-500">
          <div className="absolute inset-0 bg-gradient-to-b from-red-500/5 to-transparent dark:from-red-500/10"></div>
          <div className="relative z-10 flex flex-col items-center">
            <div className="w-14 h-14 mb-5 bg-red-100 dark:bg-red-950/50 rounded-2xl flex items-center justify-center text-red-600 dark:text-red-400 shadow-inner border border-red-200 dark:border-red-900/30">
              <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
            <p className="text-red-600 dark:text-red-400 font-bold mb-2 uppercase tracking-[0.15em] text-sm">Wrong Network Detected</p>
            <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 text-center max-w-xs leading-relaxed">Please switch to <span className="font-bold text-slate-800 dark:text-slate-200">{activeNetworkName}</span> to use the Litera widget.</p>
            <button
              onClick={() => openWeb3ModalSafe({ view: 'Networks' })}
              className="group relative flex items-center justify-center py-3 px-6 rounded-2xl bg-red-600 dark:bg-red-500/20 text-white dark:text-red-400 font-bold hover:scale-[1.02] transition-all duration-300 shadow-xl overflow-hidden mt-2 z-10 border border-transparent dark:border-red-500/30"
            >
              <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-red-500/20 to-orange-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <span className="relative z-10 flex items-center gap-2">
                <svg className="w-5 h-5 opacity-80" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4"></path></svg>
                Switch Network
              </span>
            </button>
          </div>
        </div>
        <PoweredByLitera />
      </div>
    );
  }

  // Jika on-chain selesai dan menghasilkan tokenId === 0, tapi backend fallback /resolve belum selesai mencoba:
  const isWaitingFallback = isChainDone && tokenId === 0 && !resolveAttempted && !resolvedData;

  // 3. State "Loading Skeleton" — tampil saat on-chain ATAU fallback resolve masih mencari token
  if ((isOnChainLoading || isResolving || isWaitingFallback || (!permalink && !permalinkTimedOut)) && tokenId === 0 && !resolvedData) {
    return (
      <div className="App">
        <div className="relative flex flex-col justify-center items-center py-12 px-6 bg-white/70 dark:bg-slate-950/70 backdrop-blur-2xl rounded-3xl border border-slate-200 dark:border-white/5 shadow-2xl dark:shadow-[0_0_50px_-15px_rgba(0,0,0,0.5)] my-8 overflow-hidden text-center transition-colors duration-500">
           <div className="absolute inset-0 bg-gradient-to-tr from-blue-500/10 via-transparent to-indigo-500/10 dark:from-blue-500/5 dark:to-indigo-500/5"></div>
           <div className="animate-pulse flex flex-col items-center space-y-6 relative z-10">
              <div className="relative flex items-center justify-center">
                 <div className="absolute inset-0 bg-blue-500 rounded-full blur-xl opacity-30 animate-pulse"></div>
                 <div className="h-16 w-16 bg-slate-50 dark:bg-slate-900 rounded-2xl flex items-center justify-center border border-slate-200 dark:border-slate-800 shadow-inner">
                   <div className="h-6 w-6 bg-blue-500 rounded-full animate-ping"></div>
                 </div>
              </div>
           </div>
        </div>
        <PoweredByLitera />
      </div>
    );
  }

  // 3b. State "Gagal Memuat" - permalink tidak pernah terisi setelah timeout.
  // Terpisah dari "Not Published" karena ini bukan status artikel di Litera,
  // melainkan widget gagal membaca URL artikel dari halaman (loader/extension
  // browser/race condition), jadi tombol "Coba Lagi" lebih tepat daripada
  // menyesatkan pembaca dengan pesan "belum diterbitkan sebagai NFT".
  if (!permalink && permalinkTimedOut) {
    return (
      <div className="App">
        <div className="flex justify-center items-center p-6 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 my-8 shadow-sm transition-colors duration-500">
           <div className="flex items-center gap-3">
             <svg className="w-5 h-5 text-slate-500 dark:text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
             <p className="text-slate-700 dark:text-slate-200 font-semibold text-sm tracking-wide">Widget Litera gagal memuat halaman ini.</p>
             <button
               onClick={() => window.location.reload()}
               className="ml-2 shrink-0 text-xs font-bold text-[#d07954] hover:underline"
             >
               Coba Lagi
             </button>
           </div>
        </div>
        <PoweredByLitera />
      </div>
    );
  }

  // 4. State "Not Published" - HANYA jika on-chain DAN fallback resolve SUDAH selesai dan terbukti tidak ada NFT
  if (isChainDone && !isResolving && resolveAttempted && tokenId === 0 && !resolvedData) {
    return (
      <div className="App">
        <div className="flex flex-col p-6 bg-slate-100 dark:bg-slate-800 rounded-2xl border border-slate-300 dark:border-slate-600 my-8 shadow-sm transition-colors duration-500">
           <div className="flex items-start gap-3">
             <svg className="w-5 h-5 mt-0.5 text-slate-600 dark:text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path></svg>
             <div>
               <p className="text-slate-700 dark:text-slate-200 font-semibold text-sm tracking-wide">Artikel ini belum diterbitkan sebagai NFT di Litera.</p>
               <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">Pembaca belum bisa mencetak NFT sampai publisher mendaftarkan artikel ini di Litera.</p>
             </div>
           </div>
           <AuthorClaimPrompt articleUrl={permalink} variant="card" />
        </div>
        <PoweredByLitera />
      </div>
    );
  }

  // 5. State "Published" - Gunakan resolvedData jika ada (legacy), atau tokenId (v2)
  const finalTokenId = resolvedData ? resolvedData.tokenId : tokenId;
  const generation = resolvedData ? resolvedData.generation : 'v2';
  
  return (
    <div className="App fade-in transition-opacity duration-500">
      <LiteraWidget 
        tokenId={finalTokenId} 
        articleTitle={articleTitle} 
        articleUrl={permalink}
        generation={generation}
        contractAddress={resolvedData?.contract}
      />
    </div>
  );
}

export default App;
