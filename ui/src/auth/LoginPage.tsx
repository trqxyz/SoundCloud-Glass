import { type MouseEvent, memo, type ReactNode, useCallback, useState } from 'react';
import { rpc, useSlice } from '../core';
import { ProfileScope } from '../core/profile';
import { RecordDisc } from '../home/Record';
import { useT } from '../i18n';
import { navigate } from '../router';
import { WindowControls } from '../shell/Titlebar';
import {
  AlertCircleIcon,
  CheckIcon,
  CopyIcon,
  OpenExternalIcon,
  RefreshIcon,
  SmartphoneIcon,
} from '../ui';
import { BrandMark } from './BrandMark';
import { KeychainCard } from './KeychainCard';
import { OfflineEntryCard } from './OfflineEntryCard';
import { oauthErrorText } from './oauthError';
import { QrLinkSheet } from './QrLinkSheet';
import './LoginPage.css';
import './OfflineEntryCard.css';

function PrimaryButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" onClick={onClick} className="au-cta">
      <span className="au-cta__label">{children}</span>
    </button>
  );
}

const LoginBody = memo(function LoginBody({
  onOpenQr,
  onOffline,
}: {
  onOpenQr: () => void;
  onOffline: () => void;
}) {
  const t = useT();
  const phase = useSlice('login.state', (s) => s?.phase ?? 'idle');
  const stage = useSlice('login.state', (s) => s?.stage ?? null);
  const url = useSlice('login.state', (s) => s?.url ?? null);
  const error = useSlice('login.state', (s) => s?.error ?? null);
  const keychain = useSlice('login.state', (s) => s?.keychain ?? null);
  const browserFailed = useSlice('login.state', (s) => s?.browserFailed ?? false);
  const callbackSlow = useSlice('login.state', (s) => s?.callbackSlow ?? false);
  const checking = useSlice('chat.status', (s) => s?.checking ?? false);
  const [copied, setCopied] = useState(false);

  const start = (plain = false) => {
    void rpc('login.start', { plain, sealed_only: false }).catch(() => {});
  };

  const retry = () => void rpc('login.retry').catch(() => {});
  const reopen = () => void rpc('login.reopen').catch(() => {});
  const cancel = () => void rpc('login.cancel').catch(() => {});

  const polling = phase === 'starting' || phase === 'waiting' || phase === 'stalled';
  const errorText = phase === 'failed' && error ? oauthErrorText(error, t) : null;

  const stepLabel = checking
    ? t('auChecking')
    : stage === 'token'
      ? t('auStepToken')
      : stage === 'extract'
        ? t('auStepProfile')
        : stage === 'finalizing'
          ? t('auStepSession')
          : t('auStepWaiting');

  if (phase === 'keychain' && keychain) {
    return (
      <KeychainCard reason={keychain} onResolved={() => start(false)} onSkip={() => start(true)} />
    );
  }

  if (errorText) {
    return (
      <div className="au-stack">
        <div className="au-err-box">
          <div className="au-err-box__ic">
            <AlertCircleIcon size={20} />
          </div>
          <div>
            <p className="au-err-box__title">{errorText.title}</p>
            <p className="au-err-box__desc">{errorText.desc}</p>
          </div>
        </div>
        <PrimaryButton onClick={retry}>
          <RefreshIcon size={15} />
          {t('auRetry')}
        </PrimaryButton>
        <OfflineEntryCard onClick={onOffline} />
      </div>
    );
  }

  if (polling) {
    return (
      <div className="au-poll">
        <div className="au-poll__spin" />
        <p className="au-poll__label">{stepLabel}</p>
        {browserFailed && <p className="au-poll__warn">{t('auBrowserFailed')}</p>}
        {callbackSlow && !browserFailed && (
          <>
            <p className="au-poll__warn">{t('auCallbackSlow')}</p>
            <button type="button" onClick={reopen} className="au-pill-btn">
              <OpenExternalIcon size={12} />
              {t('auReopenLink')}
            </button>
          </>
        )}
        {url && (
          <button
            type="button"
            onClick={() => {
              void navigator.clipboard?.writeText(url);
              setCopied(true);
              setTimeout(() => setCopied(false), 2000);
            }}
            className="au-pill-btn"
          >
            {copied ? <CheckIcon size={12} /> : <CopyIcon size={12} />}
            {copied ? t('auCopied') : t('auCopyLink')}
          </button>
        )}
        <button type="button" onClick={cancel} className="au-cancel">
          {t('cancel')}
        </button>
      </div>
    );
  }

  return (
    <div className="au-stack">
      <PrimaryButton onClick={() => start(false)}>{t('auSignIn')}</PrimaryButton>
      <button type="button" onClick={onOpenQr} className="au-qr-btn">
        <SmartphoneIcon size={14} />
        {t('qrScan')}
      </button>
      <OfflineEntryCard onClick={onOffline} />
    </div>
  );
});

export const LoginPage = memo(function LoginPage() {
  const [qrOpen, setQrOpen] = useState(false);

  const openQr = useCallback(() => setQrOpen(true), []);
  const closeQr = useCallback(() => setQrOpen(false), []);
  const enterOffline = useCallback(() => {
    void rpc('api.set_offline_bypass', { enabled: true })
      .then(() => navigate('/offline', true))
      .catch(() => {});
  }, []);

  const onDragDown = (event: MouseEvent<HTMLDivElement>) => {
    if (event.button === 0 && event.detail === 1) {
      void rpc('window.start_drag').catch(() => {});
    }
  };

  return (
    <div data-ui="page" data-page="login" className="au-page">
      <div
        className="au-drag"
        onMouseDown={onDragDown}
        onDoubleClick={() => void rpc('window.toggle_maximize').catch(() => {})}
      />
      <div className="au-win-bar">
        <WindowControls />
      </div>
      <div aria-hidden="true" className="glass-sleeve">
        <RecordDisc />
        <span />
      </div>
      <div className="au-card-wrap">
        <div className="au-card">
          <BrandMark />
          <div className="au-body">
            <ProfileScope id="login-body">
              <LoginBody onOpenQr={openQr} onOffline={enterOffline} />
            </ProfileScope>
          </div>
        </div>
      </div>
      <ProfileScope id="qr-sheet">
        <QrLinkSheet open={qrOpen} mode="pull" onClose={closeQr} />
      </ProfileScope>
    </div>
  );
});
