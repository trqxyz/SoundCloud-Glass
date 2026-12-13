import { lazy, memo, Suspense, useEffect, useRef, useState } from 'react';
import { bindScrollSync, useSlice } from '../core';
import { ProfileScope } from '../core/profile';
import { useT } from '../i18n';
import { NowPlayingBar } from '../player/NowPlayingBar';
import { usePathname } from '../router';
import { TrackColumnsSync } from '../ui';
import { AmbientGlow, CoverTint, PageGlow, WallpaperLayer } from './BackgroundLayers';
import { GlassStage } from './GlassStage';
import { loginPage } from './lazyPages';
import { BackToTop, PageOutlet } from './PageOutlet';
import { ShellRuntime } from './ShellRuntime';
import { Sidebar } from './Sidebar';
import { ThemeRuntime } from './ThemeRuntime';
import { Titlebar } from './Titlebar';
import { ToastHost } from './ToastHost';
import './AppShell.css';
import './Glass.css';

const ChatDock = lazy(() => import('../chat/ChatDock').then((m) => ({ default: m.ChatDock })));
const DeferredShellHosts = lazy(() => import('./DeferredShellHosts'));

const ScrollGuard = memo(function ScrollGuard({
  mainRef,
}: {
  mainRef: React.RefObject<HTMLElement | null>;
}) {
  const pathname = usePathname();
  const prevPathRef = useRef<string | null>(null);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    if (prevPathRef.current !== null && prevPathRef.current !== pathname) {
      main.scrollTop = 0;
    }
    prevPathRef.current = pathname;
    if (pathname === '/') return;
    return bindScrollSync(main, 'pageTop', pathname);
  }, [pathname, mainRef]);

  useEffect(() => {
    const main = mainRef.current;
    if (!main) return;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const clear = () => {
      if (timer !== null) {
        clearTimeout(timer);
        timer = null;
      }
      if (main.hasAttribute('data-scrolling')) main.removeAttribute('data-scrolling');
    };
    const onScroll = () => {
      if (!main.hasAttribute('data-scrolling')) main.setAttribute('data-scrolling', '1');
      if (timer !== null) clearTimeout(timer);
      timer = setTimeout(clear, 120);
    };
    main.addEventListener('scroll', onScroll, { passive: true });
    main.addEventListener('pointermove', clear, { passive: true });
    main.addEventListener('pointerdown', clear, { passive: true });
    return () => {
      main.removeEventListener('scroll', onScroll);
      main.removeEventListener('pointermove', clear);
      main.removeEventListener('pointerdown', clear);
      if (timer !== null) clearTimeout(timer);
    };
  }, [mainRef]);

  return null;
});

function useAfterPaint(immediate: boolean): boolean {
  const [ready, setReady] = useState(immediate);
  useEffect(() => {
    if (ready) return;
    if (immediate) {
      setReady(true);
      return;
    }
    let raf2 = 0;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        timer = setTimeout(() => setReady(true), 50);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      if (raf2 !== 0) cancelAnimationFrame(raf2);
      if (timer !== null) clearTimeout(timer);
    };
  }, [immediate, ready]);
  return ready;
}

export const AppShell = memo(function AppShell() {
  const pathname = usePathname();
  const t = useT();
  const [drawer, setDrawer] = useState(false);
  useEffect(() => {
    if (!drawer) return;
    function dismiss(e: KeyboardEvent) {
      if (e.key === 'Escape') setDrawer(false);
    }
    window.addEventListener('keydown', dismiss);
    return () => window.removeEventListener('keydown', dismiss);
  }, [drawer]);
  useEffect(() => {
    if (pathname) setDrawer(false);
  }, [pathname]);
  const cinema = useSlice('settings.desktop', (s) => s?.cinemaGlass ?? false);
  const hasWall = useSlice('wallpaper.state', (w) => Boolean(w?.url));
  const authLoaded = useSlice('auth.session', (s) => s !== undefined);
  const authenticated = useSlice('auth.session', (s) => s?.loggedIn ?? false);
  const offlineBypass = useSlice('api.hosts', (h) => h?.offlineBypass ?? false);
  const deckVisible = useSlice('ui.home_layout', (l) => (l ? l.blocks.includes('river') : true));
  const immediatePanels = useSlice('ui.shell', (s) => Boolean(s?.queueOpen || s?.shortcutsOpen));
  const lyricsOpen = useSlice('ui.lyrics_panel', (p) => Boolean(p?.open));
  const chatDockOpen = useSlice('ui.chat_dock', (d) => Boolean(d?.dockOpen));
  const hostsReady = useAfterPaint(immediatePanels || lyricsOpen || chatDockOpen);
  const showLogin = authLoaded && !authenticated && !offlineBypass;
  const loggedInShell = authLoaded && !showLogin;
  const onHome = /^\/home\/?$/.test(pathname) && deckVisible && authenticated;
  const onMoments = /^\/moments\/?$/.test(pathname);
  const hasTrack = useSlice('player.now', (n) => Boolean(n?.track));
  const [heroVisible, setHeroVisible] = useState(true);
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!onHome || !hasTrack) {
      setHeroVisible(true);
      return;
    }
    const main = mainRef.current;
    if (!main || typeof IntersectionObserver === 'undefined') return;
    let observer: IntersectionObserver | null = null;
    const attach = () => {
      const hero = main.querySelector('.dk-controls__transport');
      if (!hero) return false;
      observer?.disconnect();
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          // Leave a dead band around the edge so small scroll reversals don't flicker.
          if (entry.intersectionRatio < 0.1) setHeroVisible(false);
          else if (entry.intersectionRatio >= 0.55) setHeroVisible(true);
        },
        { root: main, threshold: [0.1, 0.55] },
      );
      observer.observe(hero);
      return true;
    };
    if (!attach()) {
      const mo = new MutationObserver(() => {
        if (attach()) mo.disconnect();
      });
      mo.observe(main, { childList: true, subtree: true });
      return () => {
        mo.disconnect();
        observer?.disconnect();
      };
    }
    return () => {
      observer?.disconnect();
    };
  }, [onHome, hasTrack]);

  const hideNowPlaying = (onHome || onMoments) && !hasTrack;
  const isChats = /^\/chats(?:\/(?!storage(?:\/|$)).*)?$/.test(pathname);
  const mainClass = [
    'sh-main',
    hideNowPlaying && 'is-deck',
    onMoments && !hideNowPlaying && 'is-moments',
    isChats && 'is-fixed',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      data-ui="app"
      data-glass={cinema ? 'cinema' : 'vinyl'}
      data-home={onHome}
      data-wall={!showLogin && hasWall ? '' : undefined}
      className="sh-app"
    >
      <ThemeRuntime />
      {(!hasWall || showLogin) && <GlassStage />}
      <TrackColumnsSync />
      <ShellRuntime />

      {!authLoaded ? null : showLogin ? (
        <Suspense fallback={null}>
          <ProfileScope id="login-page">
            {(() => {
              const Login = loginPage.sync() ?? loginPage.Component;
              return <Login />;
            })()}
          </ProfileScope>
        </Suspense>
      ) : (
        <>
          <div className="under-lyrics">
            <WallpaperLayer />
            {hasWall && (
              <>
                <CoverTint />
                <PageGlow />
                <AmbientGlow />
              </>
            )}

            <ProfileScope id="titlebar">
              <Titlebar open={drawer} toggle={() => setDrawer((v) => !v)} />
            </ProfileScope>

            <div className="sh-body">
              {drawer && (
                <>
                  <button
                    type="button"
                    aria-label={t('close')}
                    className="drawer-scrim"
                    onClick={() => setDrawer(false)}
                  />
                  <ProfileScope id="sidebar">
                    <Sidebar />
                  </ProfileScope>
                </>
              )}
              <main ref={mainRef} data-ui="main" className={mainClass}>
                <ScrollGuard mainRef={mainRef} />
                <ProfileScope id="page-outlet">
                  <PageOutlet />
                </ProfileScope>
              </main>
              {hostsReady && (
                <Suspense fallback={null}>
                  <ChatDock />
                </Suspense>
              )}
              <BackToTop target={mainRef} />
            </div>
          </div>

          {!hideNowPlaying && (
            <ProfileScope id="now-playing">
              <NowPlayingBar tucked={onHome && heroVisible} />
            </ProfileScope>
          )}
        </>
      )}

      <ProfileScope id="toast-host">
        <ToastHost />
      </ProfileScope>
      {hostsReady && (
        <Suspense fallback={null}>
          <DeferredShellHosts loggedInShell={loggedInShell} authenticated={authenticated} />
        </Suspense>
      )}
      <div id="portal-root" />
    </div>
  );
});
