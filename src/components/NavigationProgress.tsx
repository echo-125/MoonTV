'use client';

import { Loader2 } from 'lucide-react';
import { usePathname, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';

const NAVIGATION_START_EVENT = 'moontv:navigation-start';
const SAFETY_TIMEOUT_MS = 12_000;
const SLOW_HINT_DELAY_MS = 320;

export function triggerNavigationProgress() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(NAVIGATION_START_EVENT));
  }
}

function NavigationProgressInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentUrl = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;

  const [active, setActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showSlowHint, setShowSlowHint] = useState(false);

  const trickleTimerRef = useRef<number | null>(null);
  const hideTimerRef = useRef<number | null>(null);
  const slowTimerRef = useRef<number | null>(null);
  const safetyTimerRef = useRef<number | null>(null);
  const currentUrlRef = useRef(currentUrl);
  const navigatingRef = useRef(false);

  const clearTimers = useCallback(() => {
    if (trickleTimerRef.current !== null) {
      window.clearInterval(trickleTimerRef.current);
      trickleTimerRef.current = null;
    }
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
    if (slowTimerRef.current !== null) {
      window.clearTimeout(slowTimerRef.current);
      slowTimerRef.current = null;
    }
    if (safetyTimerRef.current !== null) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const finish = useCallback(() => {
    if (!navigatingRef.current) return;
    navigatingRef.current = false;
    clearTimers();
    setShowSlowHint(false);
    setProgress(100);
    hideTimerRef.current = window.setTimeout(() => {
      setActive(false);
      setProgress(0);
    }, 180);
  }, [clearTimers]);

  const start = useCallback(() => {
    clearTimers();
    navigatingRef.current = true;
    setActive(true);
    setShowSlowHint(false);
    setProgress(18);

    trickleTimerRef.current = window.setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) return prev;
        const step = prev < 50 ? 12 : prev < 75 ? 6 : 2;
        return Math.min(88, prev + step);
      });
    }, 240);

    slowTimerRef.current = window.setTimeout(() => {
      if (navigatingRef.current) setShowSlowHint(true);
    }, SLOW_HINT_DELAY_MS);

    safetyTimerRef.current = window.setTimeout(() => {
      finish();
    }, SAFETY_TIMEOUT_MS);
  }, [clearTimers, finish]);

  // 路由真正切换完成后收起进度条
  useEffect(() => {
    if (currentUrlRef.current !== currentUrl) {
      currentUrlRef.current = currentUrl;
      finish();
    }
  }, [currentUrl, finish]);

  useEffect(() => {
    const handleDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target as HTMLElement | null;
      const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
      if (!anchor) return;
      if (anchor.target && anchor.target !== '_self') return;
      if (anchor.hasAttribute('download')) return;

      const rawHref = anchor.getAttribute('href') || '';
      if (!rawHref || rawHref.startsWith('#')) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;

      const nextUrl = `${url.pathname}${url.search}`;
      if (nextUrl === currentUrlRef.current) return;

      start();
    };

    const handleCustomStart = () => start();

    document.addEventListener('click', handleDocumentClick, true);
    window.addEventListener(NAVIGATION_START_EVENT, handleCustomStart);
    return () => {
      document.removeEventListener('click', handleDocumentClick, true);
      window.removeEventListener(NAVIGATION_START_EVENT, handleCustomStart);
      clearTimers();
    };
  }, [clearTimers, start]);

  if (!active) return null;

  return (
    <>
      <div
        aria-hidden='true'
        className='pointer-events-none fixed inset-x-0 top-0 z-[9999] h-[3px] bg-transparent'
      >
        <div
          className='h-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.75)] transition-[width] duration-200 ease-out'
          style={{ width: `${progress}%` }}
        />
      </div>
      {showSlowHint && (
        <div
          role='status'
          aria-live='polite'
          className='pointer-events-none fixed left-1/2 top-3 z-[9999] flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-green-500/30 bg-white/90 px-3 py-1 text-xs font-medium text-gray-700 shadow-md backdrop-blur dark:bg-gray-900/90 dark:text-gray-200'
        >
          <Loader2 className='h-3.5 w-3.5 animate-spin text-green-500' />
          <span>页面加载中…</span>
        </div>
      )}
    </>
  );
}

export function NavigationProgress() {
  return (
    <Suspense fallback={null}>
      <NavigationProgressInner />
    </Suspense>
  );
}
