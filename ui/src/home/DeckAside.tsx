import { memo, useCallback } from 'react';
import { rpc, useSlice } from '../core';
import type { HomeUpNextItem } from '../core/gen/rpc';
import { useT } from '../i18n';
import { openTrackMenu } from '../menu';
import { formatTime, imageProxyUrl, TrackRating, TrackRow, VirtualList } from '../ui';

const EMPTY_ITEMS: HomeUpNextItem[] = [];
const CINEMA_LIMIT = 24;

const UpNextRow = memo(function UpNextRow({
  item,
  asListItem = true,
}: {
  item: HomeUpNextItem;
  asListItem?: boolean;
}) {
  const cover = imageProxyUrl(item.coverRaw, 't200x200');
  const duration = item.durationMs > 0 ? formatTime(item.durationMs / 1000) : '';

  const onPlay = useCallback(() => {
    void rpc('player.play_index', { index: item.queueIndex }).catch(() => {});
  }, [item.queueIndex]);

  const row = (
    <TrackRow
      dataUi="up-next-row"
      cover={cover}
      title={item.title}
      subtitle={item.artist}
      duration={duration}
      framed
      badge={<TrackRating rating={item.rating} hasVideo={item.hasVideo} />}
      onPlay={onPlay}
      onContextMenu={(e) =>
        openTrackMenu(e, { urn: item.urn, surface: 'queue', queueIndex: item.queueIndex })
      }
    />
  );

  return asListItem ? <li className="wv-item">{row}</li> : row;
});

export const DeckAside = memo(function DeckAside() {
  const t = useT();
  const cinema = useSlice('settings.desktop', (s) => s?.cinemaGlass ?? false);
  const items = useSlice('ui.home_up_next', (u) => u?.items ?? EMPTY_ITEMS);
  const getKey = useCallback((item: HomeUpNextItem) => `${item.queueIndex}:${item.urn}`, []);
  const renderRow = useCallback(
    (item: HomeUpNextItem) => <UpNextRow item={item} asListItem={false} />,
    [],
  );
  const visibleItems = cinema && items.length > CINEMA_LIMIT ? items.slice(0, CINEMA_LIMIT) : items;
  const remaining = items.length - visibleItems.length;

  return (
    <section data-ui="up-next" aria-label={t('homeUpNext')} className="dk-upnext">
      <h2 className="dk-upnext__title">{t('homeUpNext')}</h2>
      {items.length > 6 && !cinema ? (
        <VirtualList
          items={items}
          rowHeight={66}
          gap={8}
          overscan={2}
          initialCount={7}
          getKey={getKey}
          renderRow={renderRow}
          className="dk-upnext__list is-scroll"
        />
      ) : (
        <ul className={visibleItems.length > 3 ? 'dk-upnext__list is-scroll' : 'dk-upnext__list'}>
          {visibleItems.map((item) => (
            <UpNextRow key={`${item.queueIndex}:${item.urn}`} item={item} />
          ))}
          {remaining > 0 && (
            <li className="wv-item dk-upnext__more-item">
              <button
                type="button"
                className="dk-upnext__more"
                onClick={() => void rpc('ui.toggle_queue').catch(() => {})}
              >
                <span>+{remaining}</span>
                <span>{t('queue')}</span>
              </button>
            </li>
          )}
          {items.length === 0 && <li className="dk-upnext__empty">{t('homeEmptyQueue')}</li>}
        </ul>
      )}
    </section>
  );
});
