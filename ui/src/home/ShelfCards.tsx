import { memo, useCallback } from 'react';
import { rpc, useSlice } from '../core';
import type { HomeShelfItem, HomeShelfKind } from '../core/gen/rpc';
import { useT } from '../i18n';
import { openPlaylistMenu, openTrackMenu } from '../menu';
import { navigate } from '../router';
import {
  Card,
  CheckIcon,
  formatCount,
  formatRelativeAge,
  HeartIcon,
  imageProxyUrl,
  SuperHeart,
  TrackRating,
} from '../ui';
import './ShelfCards.css';

const RemoveAction = memo(function RemoveAction({
  urn,
  kind,
}: {
  urn: string;
  kind: 'like' | 'superlike' | 'playlist';
}) {
  const t = useT();
  const label = kind === 'superlike' ? t('homeRemoveSuperlike') : t('homeRemoveLiked');
  const onClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (kind === 'superlike') {
        void rpc('library.superlike', { urn, on: false }).catch(() => {});
      } else if (kind === 'playlist') {
        void rpc('library.like_playlist', { urn, on: false }).catch(() => {});
      } else {
        void rpc('library.like', { urn, on: false }).catch(() => {});
      }
    },
    [urn, kind],
  );

  return (
    <button
      type="button"
      data-scheme="dark"
      aria-label={label}
      title={label}
      onClick={onClick}
      className="hs-act"
    >
      {kind === 'superlike' ? <SuperHeart size={12} /> : <HeartIcon size={12} filled />}
    </button>
  );
});

export const TrackShelfCard = memo(function TrackShelfCard({
  item,
  shelf,
  removes,
}: {
  item: HomeShelfItem;
  shelf: HomeShelfKind;
  removes?: 'like' | 'superlike';
}) {
  const active = useSlice('player.now', (n) => n?.track === item.urn);
  const playing = useSlice('player.now', (n) => Boolean(n?.playing && n.track === item.urn));
  const cover = imageProxyUrl(item.coverRaw, 't300x300');

  const onOpen = useCallback(() => {
    void rpc('ui.home_play_shelf', { shelf, urn: item.urn }).catch(() => {});
  }, [shelf, item.urn]);

  return (
    <Card
      size="sm"
      dataUi="shelf-card"
      scrollKey={item.urn}
      cover={cover}
      title={item.title}
      subtitle={item.subtitle}
      active={active}
      playing={playing}
      onOpen={onOpen}
      onContextMenu={(e) => openTrackMenu(e, { urn: item.urn, surface: 'home' })}
      bottomLeft={<TrackRating rating={item.rating} hasVideo={item.hasVideo} onArt />}
      action={removes ? <RemoveAction urn={item.urn} kind={removes} /> : undefined}
    />
  );
});

export const ReleaseShelfCard = memo(function ReleaseShelfCard({ item }: { item: HomeShelfItem }) {
  const t = useT();
  const active = useSlice('player.now', (n) => n?.track === item.urn);
  const playing = useSlice('player.now', (n) => Boolean(n?.playing && n.track === item.urn));
  const cover = imageProxyUrl(item.coverRaw, 't300x300');
  const age = formatRelativeAge(item.age);

  const onOpen = useCallback(() => {
    void rpc('ui.home_play_shelf', { shelf: 'releases', urn: item.urn }).catch(() => {});
  }, [item.urn]);

  return (
    <Card
      size="sm"
      dataUi="shelf-card"
      scrollKey={item.urn}
      cover={cover}
      title={item.title}
      subtitle={item.subtitle}
      active={active}
      playing={playing}
      dimmed={item.heard && !active}
      onOpen={onOpen}
      onContextMenu={(e) => openTrackMenu(e, { urn: item.urn, surface: 'home' })}
      topLeft={
        item.heard ? (
          <span data-scheme="dark" title={t('homeReleaseHeard')} className="hs-heard">
            <CheckIcon size={10} />
          </span>
        ) : (
          <span
            role="img"
            aria-label={t('homeReleaseNew')}
            title={t('homeReleaseNew')}
            className="hs-new-dot"
          />
        )
      }
      bottomLeft={
        age ? (
          <span data-scheme="dark" className="hs-age">
            {age}
          </span>
        ) : undefined
      }
      bottomRight={<TrackRating rating={item.rating} hasVideo={item.hasVideo} onArt />}
    />
  );
});

export const ArtistShelfCard = memo(function ArtistShelfCard({ item }: { item: HomeShelfItem }) {
  const t = useT();
  const cover = imageProxyUrl(item.coverRaw, 't300x300');
  const subtitle =
    item.count != null ? t('homeFollowers', { value: formatCount(item.count) }) : undefined;

  const onOpen = useCallback(() => {
    navigate(`/user/${encodeURIComponent(item.urn)}`);
  }, [item.urn]);

  return (
    <Card
      size="sm"
      dataUi="shelf-card"
      scrollKey={item.urn}
      round
      cover={cover}
      title={item.title}
      subtitle={subtitle}
      showPlayOverlay={false}
      onOpen={onOpen}
    />
  );
});

export const PlaylistShelfCard = memo(function PlaylistShelfCard({
  item,
}: {
  item: HomeShelfItem;
}) {
  const cover = imageProxyUrl(item.coverRaw, 't300x300');

  const onOpen = useCallback(() => {
    navigate(`/playlist/${encodeURIComponent(item.urn)}`);
  }, [item.urn]);

  return (
    <Card
      size="sm"
      dataUi="shelf-card"
      scrollKey={item.urn}
      cover={cover}
      title={item.title}
      subtitle={item.subtitle || undefined}
      showPlayOverlay={false}
      onOpen={onOpen}
      onContextMenu={(e) => openPlaylistMenu(e, item.urn)}
      action={<RemoveAction urn={item.urn} kind="playlist" />}
    />
  );
});
