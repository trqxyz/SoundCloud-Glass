import { memo, useCallback } from 'react';
import { rpc, useConnectionStatus, useSlice } from '../core';
import type { AbLoop } from '../core/gen/rpc';
import { useT } from '../i18n';
import { Seek } from '../ui';

type SeekTrack = {
  urn: string | null;

  durationSec: number;
};

type SeekPlayback = {
  playing: boolean;
  abLoop: AbLoop | null;
};

function sameSeekTrack(a: SeekTrack, b: SeekTrack): boolean {
  return a.urn === b.urn && a.durationSec === b.durationSec;
}

function sameAb(a: AbLoop | null, b: AbLoop | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.a === b.a && (a.b ?? null) === (b.b ?? null);
}

function samePlayback(a: SeekPlayback, b: SeekPlayback): boolean {
  return a.playing === b.playing && sameAb(a.abLoop, b.abLoop);
}

export const PlayerSeek = memo(function PlayerSeek() {
  const t = useT();
  const connection = useConnectionStatus();
  const track = useSlice(
    'ui.player_track',
    (v): SeekTrack => ({
      urn: v?.urn ?? null,

      durationSec: v && v.durationMs > 0 ? v.durationMs / 1000 : 0,
    }),
    sameSeekTrack,
  );
  const playback = useSlice(
    'player.now',
    (now): SeekPlayback => ({
      playing: now?.playing ?? false,
      abLoop: now?.abLoop ?? null,
    }),
    samePlayback,
  );

  const onSeek = useCallback((pos: number) => {
    void rpc('player.seek', { pos }).catch(() => {});
  }, []);

  const disconnected = connection === 'disconnected';

  return (
    <Seek
      variant="bar"
      liveClock
      playing={playback.playing}
      durationSec={track.durationSec}
      disabled={disconnected || !track.urn}
      disconnected={disconnected}
      abLoop={playback.abLoop}
      showTimes
      timesLayout="inline"
      toggleRemaining
      dataUi="player-seek"
      ariaLabel={t('seek')}
      onSeek={onSeek}
    />
  );
});
