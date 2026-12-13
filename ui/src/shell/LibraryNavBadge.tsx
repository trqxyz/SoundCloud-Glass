import { memo } from 'react';
import { useSlice } from '../core';
import { ProfileScope } from '../core/profile';

export const LibraryNavBadge = memo(function LibraryNavBadge({
  collapsed,
}: {
  collapsed: boolean;
}) {
  const count = useSlice('ui.library_badge', (b) => b?.count ?? 0);
  const label = useSlice('ui.library_badge', (b) => b?.label ?? null);
  if (count <= 0) return null;

  return (
    <ProfileScope id="library-badge">
      {collapsed ? (
        <span
          data-ui="library-badge"
          data-count={count}
          className="sh-badge-dot"
          aria-hidden="true"
        />
      ) : (
        <span data-ui="library-badge" data-count={count} className="sh-badge-num">
          {label ?? count}
        </span>
      )}
    </ProfileScope>
  );
});
