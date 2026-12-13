import { memo } from 'react';
import { useT } from '../i18n';
import { ChatsIcon } from '../ui';

export const EmptyThread = memo(function EmptyThread() {
  const t = useT();
  return (
    <div className="ch-empty-thread">
      <ChatsIcon size={32} />
      <p>{t('chPick')}</p>
    </div>
  );
});
