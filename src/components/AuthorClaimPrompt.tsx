import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { LITERA_ORIGIN } from '../config';

interface AuthorClaimPromptProps {
  articleUrl: string;
  /**
   * `card` dipakai saat artikel belum ber-NFT (satu-satunya jalan bagi penulis),
   * `banner` dipakai di bawah kartu widget yang sudah terbit.
   */
  variant?: 'card' | 'banner';
}

interface ClaimStatus {
  claimed: boolean;
  walletMasked: string | null;
}

const CLAIM_NONCE_KEY = 'litera_claim_nonce';
const CLAIM_DISMISS_KEY = 'litera_claim_dismissed';

function domainOf(articleUrl: string): string {
  try {
    return new URL(articleUrl).hostname.replace(/^www\./i, '').toLowerCase();
  } catch {
    return '';
  }
}

function isMobileDevice(): boolean {
  if (typeof window === 'undefined') return false;
  const ua = navigator.userAgent || '';
  return /android|iphone|ipad|ipod|mobile/i.test(ua) || window.innerWidth <= 768;
}

function openClaimPopup(domain: string, articleUrl: string): boolean {
  const nonce = Math.random().toString(36).slice(2, 12) + Date.now().toString(36);
  try {
    sessionStorage.setItem(CLAIM_NONCE_KEY, nonce);
  } catch (e) {}

  const claimUrl = `${LITERA_ORIGIN}/widget-auth?${new URLSearchParams({
    article: articleUrl,
    domain,
    action: 'claim',
    state: nonce,
  }).toString()}`;

  if (isMobileDevice()) {
    window.location.href = claimUrl;
    return true;
  }

  const w = Math.max(380, Math.min(460, window.innerWidth - 40));
  const h = Math.max(560, Math.min(760, window.innerHeight - 60));
  const left = window.screenX + (window.outerWidth - w) / 2;
  const top = window.screenY + (window.outerHeight - h) / 2;
  const popup = window.open(
    claimUrl,
    'litera-author-claim',
    `width=${w},height=${h},left=${left},top=${top}`,
  );
  return Boolean(popup);
}

/**
 * Tautan klaim penulis. Muncul hanya bila domain belum punya wallet penulis
 * terdaftar, sehingga pembaca tidak terganggu.
 *
 * Penting: klaim TIDAK pernah memblokir mint pembaca. Bila creator belum
 * diklaim, sistem memakai publisher sebagai creator (lihat backend
 * `AuthorClaimService.resolveCreatorForIntent`).
 */
const AuthorClaimPrompt: React.FC<AuthorClaimPromptProps> = ({ articleUrl, variant = 'banner' }) => {
  const domain = useMemo(() => domainOf(articleUrl), [articleUrl]);
  const [status, setStatus] = useState<ClaimStatus | null>(null);
  const [justClaimed, setJustClaimed] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [popupBlocked, setPopupBlocked] = useState(false);

  const markClaimed = useCallback(
    (walletMasked?: string | null) => {
      setStatus({ claimed: true, walletMasked: walletMasked || null });
      setJustClaimed(walletMasked || 'wallet Anda');
      try {
        localStorage.setItem(`${CLAIM_DISMISS_KEY}:${domain}`, '0');
      } catch (e) {}
    },
    [domain],
  );

  // Status publik domain (tanpa data pribadi). Kegagalan jaringan tidak boleh
  // menyembunyikan tautan klaim: anggap belum diklaim.
  useEffect(() => {
    if (!domain) return;
    let cancelled = false;
    fetch(`${LITERA_ORIGIN}/api/v1/author-claims/status?domain=${encodeURIComponent(domain)}`, {
      credentials: 'omit',
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (cancelled || !json) return;
        const data = json.data ?? json;
        setStatus({ claimed: Boolean(data?.claimed), walletMasked: data?.walletMasked ?? null });
      })
      .catch(() => {
        if (!cancelled) setStatus({ claimed: false, walletMasked: null });
      });
    return () => {
      cancelled = true;
    };
  }, [domain]);

  // Hasil klaim dari popup (desktop) atau redirect (mobile).
  useEffect(() => {
    if (!domain) return;
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== LITERA_ORIGIN) return;
      const data = event.data;
      if (!data || data.type !== 'LITERA_CLAIM_RESULT') return;
      if (data.ok) {
        markClaimed(data.walletMasked);
        setNotice(null);
      } else {
        setNotice(typeof data.error === 'string' && data.error ? data.error : 'Klaim gagal. Coba lagi.');
      }
    };
    window.addEventListener('message', onMessage);

    let url: URL | null = null;
    try {
      url = new URL(window.location.href);
    } catch (e) {}
    const claimParam = url?.searchParams.get('lite_claim');
    if (url && claimParam) {
      if (claimParam === 'ok') {
        markClaimed(url.searchParams.get('lite_wallet'));
      } else {
        setNotice('Klaim belum berhasil. Buka tautan klaim untuk mencoba lagi.');
      }
      url.searchParams.delete('lite_claim');
      url.searchParams.delete('lite_wallet');
      url.searchParams.delete('lite_state');
      window.history.replaceState({}, document.title, url.toString());
    }

    return () => window.removeEventListener('message', onMessage);
  }, [domain, markClaimed]);

  const handleClaimClick = () => {
    setPopupBlocked(false);
    setNotice(null);
    const opened = openClaimPopup(domain, articleUrl);
    if (!opened) setPopupBlocked(true);
  };

  const handleDismiss = () => {
    setJustClaimed(null);
    try {
      localStorage.setItem(`${CLAIM_DISMISS_KEY}:${domain}`, '1');
    } catch (e) {}
  };

  if (!domain) return null;

  if (status?.claimed) {
    if (!justClaimed) return null;
    return (
      <div
        className="flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-left dark:border-emerald-900/50 dark:bg-emerald-950/30"
        role="status"
        aria-live="polite"
      >
        <svg className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M5 13l4 4L19 7" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-emerald-800 dark:text-emerald-300">Wallet penulis terdaftar</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-emerald-700/90 dark:text-emerald-400/80">
            Reward artikel berikutnya di domain ini dikirim ke {justClaimed}.
          </p>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Tutup konfirmasi klaim"
          className="shrink-0 rounded-md p-1 text-emerald-600 transition-colors hover:bg-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 dark:text-emerald-400 dark:hover:bg-emerald-900/40"
        >
          <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>
    );
  }

  const wrapperClass =
    variant === 'card'
      ? 'mt-3 rounded-xl border border-slate-200 bg-white/70 px-4 py-3.5 text-left dark:border-slate-700 dark:bg-slate-900/60'
      : 'mt-3 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-3 text-left dark:border-slate-700/60 dark:bg-slate-900/40';

  return (
    <div className={wrapperClass}>
      <div className="flex items-start gap-2.5">
        <svg className="mt-0.5 h-4 w-4 shrink-0 text-[#d07954]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">Apakah Anda penulis artikel ini?</p>
          <p className="mt-0.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
            Hubungkan wallet Anda agar reward penulisan masuk ke wallet Anda, bukan ke publisher. Anda perlu
            kode klaim dari admin Litera. Klaim tidak pernah menghalangi pembaca mencetak NFT.
          </p>
          <button
            type="button"
            onClick={handleClaimClick}
            className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-[#d07954] px-3 py-1.5 text-[11px] font-bold text-white shadow-sm transition-colors hover:bg-[#b86644] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d07954] focus-visible:ring-offset-1 motion-reduce:transition-none"
          >
            Saya penulis artikel ini
            <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
            </svg>
          </button>
          <p className="mt-1.5 text-[10px] text-slate-400 dark:text-slate-500">
            Belum punya kode? Hubungi admin Litera.
          </p>
          {popupBlocked && (
            <p className="mt-2 text-[11px] font-semibold text-amber-700 dark:text-amber-400">
              Popup diblokir browser. Izinkan popup untuk literaa.xyz lalu coba lagi.
            </p>
          )}
          {notice && (
            <p className="mt-2 text-[11px] font-semibold text-rose-600 dark:text-rose-400" role="alert">
              {notice}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AuthorClaimPrompt;
