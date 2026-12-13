import { useT } from '../i18n';
export function OfflineEntryCard({ onClick }: { onClick: () => void }) {
  const t = useT();
  return (
    <button
      type="button"
      onClick={onClick}
      className="au-offline"
      title={t('auContinueOfflineDesc')}
    >
      {t('auContinueOffline')}
    </button>
  );
}
