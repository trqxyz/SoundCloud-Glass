import { memo, useCallback } from 'react';
import { rpc, useSlice } from '../core';
import { useT } from '../i18n';
import { Modal, SuperHeart, usePerfGates } from '../ui';
import { SlotPicker } from './SlotPicker';
import './SuperlikeLimitHost.css';

export const SuperlikeLimitHost = memo(function SuperlikeLimitHost() {
  const t = useT();

  const perf = usePerfGates();
  const view = useSlice('ui.superlike_limit', (v) => v);

  const onClose = useCallback(() => {
    void rpc('ui.superlike_limit_close').catch(() => {});
  }, []);

  const onPick = useCallback((fromUrn: string) => {
    void rpc('ui.superlike_limit_pick', { fromUrn }).catch(() => {});
  }, []);

  if (!view?.open) return null;

  return (
    <Modal open={view.open} onClose={onClose} closeLabel={t('close')} width={460}>
      <div className="sl-limit" data-ui="superlike-limit">
        {perf.glow && <span aria-hidden="true" className="sl-limit__bloom" />}
        <div className="sl-limit__head">
          <SuperHeart size={52} />
          <h2 className="sl-limit__title">{t('libSuperKicker')}</h2>
          <p className="sl-limit__body">
            {t('libSuperUsedOf', { used: view.used, limit: view.limit })}
          </p>
        </div>

        <SlotPicker
          slots={view.slots}
          toFree={view.toFree}
          loading={view.loading}
          busyUrn={view.busyUrn ?? null}
          onPick={onPick}
        />
      </div>
    </Modal>
  );
});
