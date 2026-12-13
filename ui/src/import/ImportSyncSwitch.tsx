import { memo, useState } from 'react';
import { rpc, useSlice } from '../core';
import type { ImportFailureCode, ImportHistoryEntry } from '../core/gen/rpc';
import { useT } from '../i18n';
import { LoaderIcon, Switch } from '../ui';
import { ImportSyncReconnect } from './ImportSyncReconnect';
import { ImportSyncStatus } from './ImportSyncStatus';
import { ERR_KEY } from './importFormat';
import './ImportSync.css';

export const ImportSyncSwitch = memo(function ImportSyncSwitch({
  history,
}: {
  history: ImportHistoryEntry;
}) {
  const t = useT();
  const premium = useSlice('import.sync', (s) => s?.premium ?? false);
  const entry = useSlice(
    'import.sync',
    (s) => s?.entries.find((item) => item.id === history.id) ?? null,
  );
  const enabling = useSlice('import.sync', (s) => s?.enabling === history.id);
  const [askToken, setAskToken] = useState(false);
  const [errorCode, setErrorCode] = useState<ImportFailureCode | null>(null);

  if (!history.sync) return null;

  const on = entry?.enabled === true;
  if (!premium && !on) return null;

  const turnOn = async (token?: string) => {
    setErrorCode(null);
    const code = await rpc('import.sync_enable', {
      historyId: history.id,
      ...(token ? { token } : {}),
    }).catch(() => 'unknown' as ImportFailureCode);
    if (code === 'ym_token_invalid' && !token) {
      setAskToken(true);
      return;
    }
    setAskToken(false);
    if (code) setErrorCode(code);
  };

  const toggle = () => {
    if (on) {
      void rpc('import.sync_disable', { id: history.id }).catch(() => {});
    } else {
      void turnOn();
    }
  };

  return (
    <div className="imp-sync-sw">
      <div className="imp-sync-sw__row">
        <span className="imp-sync-sw__label">
          <span>{t('impSyncKeep')}</span>
        </span>
        {enabling && <LoaderIcon size={14} className="sw-spin imp-sync-sw__spin" />}

        <Switch checked={on} disabled={enabling} label={t('impSyncKeep')} onChange={toggle} />
      </div>
      {askToken && <ImportSyncReconnect onSubmit={(token) => void turnOn(token)} />}
      {errorCode && <p className="imp-sync-err">{t(ERR_KEY[errorCode] ?? 'impErrUnknown')}</p>}
      {entry && on && <ImportSyncStatus entry={entry} />}
    </div>
  );
});
