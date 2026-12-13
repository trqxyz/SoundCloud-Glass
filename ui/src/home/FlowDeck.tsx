import { memo } from 'react';
import { useSlice } from '../core';
import { ProfileScope } from '../core/profile';
import { useLayoutContextMenu } from '../player/LayoutContextMenu';
import { PlayPauseBtn } from '../player/PlayerTransport';
import { PlayerZoneBoard } from '../player/PlayerZones';
import { DeckAside } from './DeckAside';
import { DeckCover, DeckHeading, DeckIdle, DeckTitle } from './DeckCenter';
import { DeckControls, DeckSeek } from './DeckControls';
import { LyricInline } from './DeckLyrics';
import { WavePane } from './WavePane';
import { WaveSettings } from './WaveSettings';
import './FlowDeck.css';

export const FlowDeck = memo(function FlowDeck() {
  const authenticated = useSlice('ui.home_layout', (l) => l?.authenticated ?? false);
  const hasTrack = useSlice('ui.player_track', (v) => Boolean(v?.urn));
  const cinema = useSlice('settings.desktop', (s) => s?.cinemaGlass ?? false);
  const layoutMenu = useLayoutContextMenu('deck');
  if (!authenticated) return null;
  return (
    <section data-ui="soundwave" className="fl-deck">
      <ProfileScope id="home-deck">
        <div className="sc-feature">
          {hasTrack ? (
            <PlayerZoneBoard surface="deck">
              <div className="sc-recording">
                <div className="sc-byline">
                  <PlayPauseBtn />
                  <div className="sc-track-label">
                    <DeckHeading />
                    <DeckTitle onContextMenu={layoutMenu.onContextMenu} />
                  </div>
                </div>
                <DeckSeek />
                <DeckControls onContextMenu={layoutMenu.onContextMenu} />
              </div>
              {!cinema && <DeckCover />}
            </PlayerZoneBoard>
          ) : (
            <DeckIdle />
          )}
        </div>
      </ProfileScope>
      <div className="sc-browse">
        <div className="sc-stations">
          <ProfileScope id="home-wave">
            <WavePane />
          </ProfileScope>
          <WaveSettings />
        </div>
        <aside className="sc-upcoming">
          {hasTrack && (
            <>
              <ProfileScope id="home-up-next">
                <DeckAside />
              </ProfileScope>
              <LyricInline />
            </>
          )}
        </aside>
      </div>
      {layoutMenu.menu}
    </section>
  );
});
