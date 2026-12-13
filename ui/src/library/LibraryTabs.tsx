import { useT } from '../i18n';
import { NavLink } from '../router';
export function LibraryTabs() {
  const t = useT();
  return (
    <nav aria-label={t('navLibrary')} className="soundcloud-tabs">
      {(
        [
          ['likes', 'quickLikes'],
          ['playlists', 'quickPlaylists'],
          ['following', 'quickFollowing'],
          ['history', 'quickHistory'],
          ['superlikes', 'quickSuperlikes'],
          ['stats', 'libStatsTitle'],
          ['dislikes', 'libDislikesTitle'],
        ] as const
      ).map(([id, label]) => (
        <NavLink key={id} to={`/library/${id}`}>
          {t(label)}
        </NavLink>
      ))}
    </nav>
  );
}
