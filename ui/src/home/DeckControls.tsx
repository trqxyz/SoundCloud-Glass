import {
  type MouseEventHandler,
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { rpc, useConnectionStatus, usePageVisible, useSlice } from '../core';
import type { AbLoop } from '../core/gen/rpc';
import { useT } from '../i18n';
import { PlayerTransportRow, PlayerZone } from '../player/PlayerZones';
import { Seek } from '../ui';
import './DeckControls.css';

const DECK_BARS = 156;
let cachedDeckBars: { urn: string; bars: number[] } | null = null;

type SeekTrack = {
  urn: string | null;
  isLocal: boolean;
  durationSec: number;
};

type SeekPlayback = {
  playing: boolean;
  abLoop: AbLoop | null;
};

function sameTrack(a: SeekTrack, b: SeekTrack): boolean {
  return a.urn === b.urn && a.isLocal === b.isLocal && a.durationSec === b.durationSec;
}

function sameAb(a: AbLoop | null, b: AbLoop | null): boolean {
  if (a === b) return true;
  if (!a || !b) return false;
  return a.a === b.a && (a.b ?? null) === (b.b ?? null);
}

function samePlayback(a: SeekPlayback, b: SeekPlayback): boolean {
  return a.playing === b.playing && sameAb(a.abLoop, b.abLoop);
}

function fallbackBars(seedText: string): number[] {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i += 1) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619);
  }
  const bars: number[] = [];
  for (let i = 0; i < DECK_BARS; i += 1) {
    seed = Math.imul(seed ^ (seed >>> 15), 2246822519);
    const wave = Math.sin((i / DECK_BARS) * Math.PI);
    const jitter = ((seed >>> 0) % 1000) / 1000;
    bars.push(0.18 + wave * 0.44 + jitter * 0.34);
  }
  return bars;
}

export const DeckSeek = memo(function DeckSeek() {
  const t = useT();
  const connection = useConnectionStatus();
  const track = useSlice(
    'ui.player_track',
    (v): SeekTrack => ({
      urn: v?.urn ?? null,
      isLocal: v?.isLocal ?? false,
      durationSec: v && v.durationMs > 0 ? v.durationMs / 1000 : 0,
    }),
    sameTrack,
  );
  const playback = useSlice(
    'player.now',
    (n): SeekPlayback => ({
      playing: n?.playing ?? false,
      abLoop: n?.abLoop ?? null,
    }),
    samePlayback,
  );
  const visible = usePageVisible();
  const [loaded, setLoaded] = useState<{ urn: string; bars: number[] } | null>(() =>
    track.urn && cachedDeckBars?.urn === track.urn ? cachedDeckBars : null,
  );
  const loadedUrnRef = useRef<string | null>(
    track.urn && cachedDeckBars?.urn === track.urn ? track.urn : null,
  );
  const fallback = useMemo(() => (track.urn ? fallbackBars(track.urn) : undefined), [track.urn]);

  useEffect(() => {
    const urn = track.urn;
    if (!visible || !urn || track.isLocal || loadedUrnRef.current === urn) return;
    if (cachedDeckBars?.urn === urn) {
      loadedUrnRef.current = urn;
      setLoaded(cachedDeckBars);
      return;
    }
    let alive = true;
    void rpc('waveform.bars', { urn, count: DECK_BARS })
      .then((res) => {
        if (alive && res && res.bars.length > 0) {
          cachedDeckBars = { urn, bars: res.bars };
          loadedUrnRef.current = urn;
          setLoaded(cachedDeckBars);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [track.urn, track.isLocal, visible]);

  const bars = track.urn && loaded?.urn === track.urn ? loaded.bars : fallback;

  const onSeek = useCallback((pos: number) => {
    void rpc('player.seek', { pos }).catch(() => {});
  }, []);
  const disconnected = connection === 'disconnected';

  return (
    <div data-ui="deck-seek" className="dk-seek">
      <Seek
        variant="waveform"
        bars={bars}
        liveClock
        playing={playback.playing}
        durationSec={track.durationSec}
        disabled={disconnected || !track.urn}
        disconnected={disconnected}
        abLoop={playback.abLoop}
        showTimes
        timesLayout="below"
        dataUi="deck-seek-bar"
        ariaLabel={t('seek')}
        onSeek={onSeek}
        className="dk-seek__capsule"
      />
    </div>
  );
});

export const DeckControls = memo(function DeckControls({
  onContextMenu,
}: {
  onContextMenu?: MouseEventHandler;
}) {
  return (
    <div
      data-ui="deck-controls"
      data-fit="tray"
      className="deck-round dk-controls"
      onContextMenu={onContextMenu}
    >
      <div className="dk-controls__transport">
        <PlayerTransportRow surface="deck" />
      </div>
      <div data-ui="deck-tray" className="dk-controls__tray">
        <PlayerZone surface="deck" zone="left" className="dk-controls__group" />
        <PlayerZone surface="deck" zone="right" className="dk-controls__group" />
      </div>
    </div>
  );
});
