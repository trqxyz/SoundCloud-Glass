import { memo, useEffect, useState } from 'react';
import { rpc, useSlice } from '../../core';
import { useT } from '../../i18n';
import { CheckIcon, FolderIcon, Switch, WrenchIcon } from '../../ui';
import { SettingsButton, SettingsCard, SettingsRow } from '../primitives';
import { HelpCard } from './HelpCard';

const BuildCard = memo(function BuildCard() {
  const [version, setVersion] = useState('');
  useEffect(() => {
    void rpc('app.info')
      .then((info) => setVersion(info.version))
      .catch(() => {});
  }, []);
  return (
    <SettingsCard title="SoundCloud Glass" desc={version} icon={<WrenchIcon size={17} />}>
      <SettingsButton
        label="GitHub"
        onClick={() =>
          void rpc('opener.open_url', { url: 'https://github.com/trqxyz/SoundCloud-Glass' }).catch(
            () => {},
          )
        }
      />
    </SettingsCard>
  );
});
const DiagnosticsCard = memo(function DiagnosticsCard() {
  const t = useT();
  const logDir = useSlice('diag.info', (d) => d?.logDir ?? '');
  const sendReports = useSlice('settings.core', (s) => s?.sendErrorReports ?? true);
  const [copiedLog, setCopiedLog] = useState(false);

  const copyLogDir = () => {
    if (!logDir) return;
    void navigator.clipboard
      ?.writeText(logDir)
      .then(() => {
        setCopiedLog(true);
        window.setTimeout(() => setCopiedLog(false), 1600);
      })
      .catch(() => {});
  };

  return (
    <SettingsCard title={t('stDiagTitle')} desc={t('stDiagDesc')} icon={<WrenchIcon size={17} />}>
      <SettingsRow title={t('stDiagTitle')} desc={logDir || undefined}>
        <div className="set-inline-row">
          <SettingsButton
            icon={<FolderIcon size={14} />}
            label={t('stStorageLocOpen')}
            onClick={() => void rpc('diag.open_log_dir').catch(() => {})}
          />
          {logDir && (
            <SettingsButton
              tone="quiet"
              icon={copiedLog ? <CheckIcon size={12} /> : undefined}
              label={copiedLog ? t('stObsCopied') : t('sndEqCopy')}
              onClick={copyLogDir}
            />
          )}
        </div>
      </SettingsRow>
      <SettingsRow title={t('stDiagSend')} desc={t('stDiagSendDesc')}>
        <Switch
          checked={sendReports}
          label={t('stDiagSend')}
          onChange={(next) =>
            void rpc('settings.patch', { sendErrorReports: next }).catch(() => {})
          }
        />
      </SettingsRow>
    </SettingsCard>
  );
});

export const AboutSection = memo(function AboutSection() {
  return (
    <>
      <BuildCard />
      <HelpCard />

      <DiagnosticsCard />
    </>
  );
});
