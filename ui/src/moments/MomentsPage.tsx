import { memo, useCallback, useEffect } from 'react';
import { rpc, useSlice } from '../core';
import { ProfileScope } from '../core/profile';
import { useT } from '../i18n';
import {
  Empty,
  MomentsIcon,
  RefreshIcon,
  Skeleton,
  UserIcon,
  WaveGenreFilter,
  WaveHideListenedToggle,
  WaveLanguageFilter,
} from '../ui';
import { MomentsBackdrop } from './MomentsBackdrop';
import { MomentsStage } from './MomentsStage';
import './Moments.css';

const MomentsTopBar = memo(function MomentsTopBar() {
  const t = useT();
  return (
    <header className="mo-top">
      <div className="mo-top__left">
        <h1 className="mo-top__title">{t('moTitle')}</h1>
      </div>
      <div className="mo-top__filters" data-no-drag="">
        <WaveHideListenedToggle />
        <WaveGenreFilter />
        <WaveLanguageFilter />
      </div>
    </header>
  );
});

let pendingStartUrn: string | null = null;

export function setPendingMomentStart(urn: string | null) {
  pendingStartUrn = urn;
}

export const MomentsPage = memo(function MomentsPage() {
  const t = useT();
  const data = useSlice('ui.moments', (v) => v);

  useEffect(() => {
    const startUrn = pendingStartUrn ?? new URLSearchParams(window.location.search).get('start');
    pendingStartUrn = null;
    void rpc('ui.moments_mount', { mounted: true, startUrn: startUrn || undefined }).catch(
      () => {},
    );
    return () => {
      void rpc('ui.moments_mount', { mounted: false }).catch(() => {});
    };
  }, []);

  const onStep = useCallback((delta: -1 | 1) => {
    void rpc('ui.moments_step', { delta }).catch(() => {});
  }, []);

  const onToggle = useCallback(() => {
    void rpc('ui.moments_toggle').catch(() => {});
  }, []);

  const onReload = useCallback(() => {
    void rpc('ui.moments_reload').catch(() => {});
  }, []);

  return (
    <ProfileScope id="moments-page">
      <div data-ui="moments" className="mo-page">
        {data?.current && <MomentsBackdrop />}
        <MomentsTopBar />
        <div className="mo-body">
          {!data || data.status === 'loading' ? (
            <div className="mo-loading">
              <Skeleton className="mo-loading__art" radius={28} />
              <div className="mo-loading__copy">
                <Skeleton width="84%" height={36} radius={12} />
                <Skeleton width="44%" height={18} radius={8} />
                <Skeleton width="100%" height={64} radius={12} />
                <Skeleton width={196} height={44} radius={999} />
              </div>
            </div>
          ) : data.status === 'loggedOut' ? (
            <div data-ui="moments-empty" className="mo-empty">
              <Empty
                icon={<UserIcon size={26} />}
                title={t('moSignInTitle')}
                actionLabel={t('signIn')}
                onAction={() =>
                  void rpc('login.start', { plain: false, sealed_only: false }).catch(() => {})
                }
              />
            </div>
          ) : data.status === 'error' ? (
            <div data-ui="moments-empty" className="mo-empty">
              <Empty
                icon={<MomentsIcon size={26} />}
                title={t('moErrorTitle')}
                actionLabel={t('retry')}
                actionIcon={<RefreshIcon size={14} />}
                onAction={onReload}
              />
            </div>
          ) : data.status === 'empty' || !data.current ? (
            <div data-ui="moments-empty" className="mo-empty">
              <section className="mo-wait" role="status">
                <div className="mo-sample" aria-hidden="true">
                  {[
                    6, 12, 18, 10, 8, 14, 25, 33, 19, 11, 18, 29, 44, 38, 20, 25, 14, 10, 16, 27,
                    22, 12, 6, 11, 7,
                  ].map((height, i) => (
                    <i key={i} style={{ height, animationDelay: `${i * 18}ms` }} />
                  ))}
                </div>
                <h2>{t('moWaitingTitle')}</h2>
                <p>{t('moWaitingDesc')}</p>
                <button type="button" onClick={onReload}>
                  <RefreshIcon size={15} />
                  {t('retry')}
                </button>
              </section>
            </div>
          ) : (
            <MomentsStage
              current={data.current}
              next={data.next}
              rail={data.rail}
              direction={data.direction}
              canPrev={data.canPrev}
              canNext={data.canNext}
              onStep={onStep}
              onToggle={onToggle}
            />
          )}
        </div>
      </div>
    </ProfileScope>
  );
});
