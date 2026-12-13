import { memo } from 'react';
import type { ChatFailureAction } from '../../core/gen/rpc';
import { useT } from '../../i18n';
import { navigate } from '../../router';
import { RotateCcwIcon } from '../../ui';

export const FailureAction = memo(function FailureAction({
  action,
  onRetry,
  compact = false,
}: {
  action: ChatFailureAction | null;
  onRetry: () => void;
  compact?: boolean;
}) {
  const t = useT();
  if (!action) return null;

  if (action === 'star') return null;

  if (action === 'storage') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          navigate('/chats/storage');
        }}
        className={compact ? 'ch-fail-act is-compact' : 'ch-fail-act'}
      >
        <span>{t('chMedRowStorage')}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onRetry();
      }}
      className={compact ? 'ch-fail-act is-compact' : 'ch-fail-act'}
    >
      <RotateCcwIcon size={11} />
      <span>{t('chMedTrayRetry')}</span>
    </button>
  );
});
