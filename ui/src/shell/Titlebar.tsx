import { type MouseEvent, memo } from 'react';
import { SoundCloudMark } from '../auth/BrandMark';
import { rpc, useSlice } from '../core';
import { ProfileScope } from '../core/profile';
import { useT } from '../i18n';
import { goBack, goForward, navigate, useCanGoBack, useCanGoForward } from '../router';
import {
  Avatar,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  FullscreenIcon,
  MaximizeIcon,
  MinimizeIcon,
  MiniPlayerIcon,
  MoonIcon,
  RefreshIcon,
  SettingsIcon,
  SidebarToggleIcon,
  SunIcon,
} from '../ui';
import { ActivityIndicator } from './ActivityIndicator';
import { GlobalSearch } from './GlobalSearch';
import { MainNav } from './Sidebar';

import './Titlebar.css';

function shouldDrag(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  return !target.closest('button, input, a, [data-ui="search"], [role="button"]');
}

const Brand = memo(function Brand() {
  const t = useT();
  return (
    <button
      type="button"
      className="soundcloud-logo"
      title={t('navHome')}
      aria-label="SoundCloud"
      onClick={() => navigate('/home')}
    >
      <SoundCloudMark />
    </button>
  );
});

const NavButtons = memo(function NavButtons() {
  const t = useT();
  const canBack = useCanGoBack();
  const canForward = useCanGoForward();

  const reload = () => {
    void rpc('themes.mark_reload')
      .catch(() => {})
      .finally(() => window.location.reload());
  };

  return (
    <div data-ui="titlebar-navigation" className="sh-nav-btns">
      <button
        type="button"
        className="shell-btn"
        disabled={!canBack}
        aria-label={t('back')}
        title={t('back')}
        onClick={goBack}
      >
        <ChevronLeftIcon size={16} />
      </button>
      <button
        type="button"
        className="shell-btn"
        disabled={!canForward}
        aria-label={t('forward')}
        title={t('forward')}
        onClick={goForward}
      >
        <ChevronRightIcon size={16} />
      </button>

      <button
        type="button"
        className="shell-btn"
        aria-label={t('reload')}
        title={t('reload')}
        onClick={reload}
      >
        <RefreshIcon size={14} />
      </button>
    </div>
  );
});

const MiniPlayerToggle = memo(function MiniPlayerToggle() {
  const t = useT();
  const open = useSlice('miniplayer.status', (s) => s?.open ?? false);
  const label = t('miniPlayer');

  return (
    <button
      type="button"
      data-ui="mini-player-toggle"
      className="shell-btn"
      aria-label={label}
      aria-pressed={open}
      title={label}
      onClick={() => void rpc('miniplayer.toggle').catch(() => {})}
    >
      <MiniPlayerIcon size={15} />
    </button>
  );
});

const SchemeToggle = memo(function SchemeToggle() {
  const t = useT();
  const scheme = useSlice('themes.look', (l) => l?.scheme ?? 'dark');
  const label = t(scheme === 'dark' ? 'navLightMode' : 'navDarkMode');

  return (
    <button
      type="button"
      data-ui="scheme-toggle"
      className="shell-btn"
      aria-label={label}
      title={label}
      onClick={() =>
        void rpc('settings.desktop_patch', {
          scheme: scheme === 'dark' ? 'white' : 'dark',
        }).catch(() => {})
      }
    >
      {scheme === 'dark' ? <SunIcon size={15} /> : <MoonIcon size={14} />}
    </button>
  );
});

export const WindowControls = memo(function WindowControls() {
  const t = useT();
  const fullscreen = useSlice('window.state', (w) => w?.fullscreen ?? false);

  return (
    <div data-ui="window-controls" className="sh-win-ctrls">
      <button
        type="button"
        className="sh-win-btn"
        aria-label={t('navFullscreen')}
        title={t('navFullscreen')}
        onClick={() =>
          void rpc('window.set_fullscreen', { fullscreen: !fullscreen }).catch(() => {})
        }
      >
        <FullscreenIcon size={13} />
      </button>
      <button
        type="button"
        className="sh-win-btn"
        aria-label={t('navMinimize')}
        title={t('navMinimize')}
        onClick={() => void rpc('window.minimize').catch(() => {})}
      >
        <MinimizeIcon size={14} />
      </button>
      <button
        type="button"
        className="sh-win-btn"
        aria-label={t('navMaximize')}
        title={t('navMaximize')}
        onClick={() => void rpc('window.toggle_maximize').catch(() => {})}
      >
        <MaximizeIcon size={12} />
      </button>
      <button
        type="button"
        className="sh-win-btn is-danger"
        aria-label={t('close')}
        title={t('close')}
        onClick={() => void rpc('window.close').catch(() => {})}
      >
        <CloseIcon size={12} />
      </button>
    </div>
  );
});

export const Titlebar = memo(function Titlebar({
  open,
  toggle,
}: {
  open: boolean;
  toggle: () => void;
}) {
  const t = useT();
  const user = useSlice('auth.session', (s) => s?.user);
  const onMouseDown = (event: MouseEvent<HTMLElement>) => {
    if (event.button === 0 && event.detail === 1 && shouldDrag(event.target)) {
      void rpc('window.start_drag').catch(() => {});
    }
  };

  const onDoubleClick = (event: MouseEvent<HTMLElement>) => {
    if (shouldDrag(event.target)) {
      void rpc('window.toggle_maximize').catch(() => {});
    }
  };

  return (
    <header
      data-ui="titlebar"
      className="sh-titlebar"
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
    >
      <div className="sh-titlebar__left">
        <button
          type="button"
          className="shell-btn"
          aria-expanded={open}
          aria-controls="quick-drawer"
          title={t('sidebarQuickAccess')}
          aria-label={t('sidebarQuickAccess')}
          onClick={toggle}
        >
          <SidebarToggleIcon collapsed={!open} size={18} />
        </button>
        <Brand />
        <NavButtons />
      </div>
      <div className="sh-titlebar__center">
        <MainNav />
        <GlobalSearch />
      </div>
      <div className="sh-titlebar__right">
        <ProfileScope id="activity-indicator">
          <ActivityIndicator />
        </ProfileScope>
        <MiniPlayerToggle />
        {user && (
          <button
            type="button"
            className="shell-btn"
            title={user.username}
            onClick={() => navigate(`/user/${encodeURIComponent(user.urn)}`)}
          >
            <Avatar src={user.avatar_url} alt={user.username} size={30} />
          </button>
        )}
        <button
          type="button"
          className="shell-btn"
          aria-label={t('navSettings')}
          title={t('navSettings')}
          onClick={() => navigate('/settings')}
        >
          <SettingsIcon size={18} />
        </button>
        <SchemeToggle />
        <WindowControls />
      </div>
    </header>
  );
});
