import { memo, useMemo } from 'react';
import { rpc, useSlice } from '../core';
import { useT } from '../i18n';
import { Switch } from '../ui';
import { EffectCanvas } from './EffectCanvas';
import { EffectsManual } from './EffectsManual';
import { EffectTiles } from './EffectTiles';
import { ExpandBtn } from './ExpandBtn';
import { type EffectVisualScene, QUIET_EFFECT_SCENE, TEASER_EFFECT_SCENE } from './effectScene';
import './sound-effects.css';

const LiveEffect = memo(function LiveEffect({ locked }: { locked: boolean }) {
  const enabled = useSlice('sound.effects', (s) => s?.enabled ?? false);
  const reverb = useSlice('sound.effects', (s) => s?.reverb ?? 0);
  const room = useSlice('sound.effects', (s) => s?.room ?? 0.5);
  const eightD = useSlice('sound.effects', (s) => s?.eightD ?? false);
  const eightDHz = useSlice('sound.effects', (s) => s?.eightDHz ?? 0.15);
  const bassDb = useSlice('sound.effects', (s) => s?.bassDb ?? 0);
  const rate = useSlice('player.now', (s) => s?.rate ?? 1);

  const scene = useMemo<EffectVisualScene>(() => {
    if (locked) return TEASER_EFFECT_SCENE;
    return enabled ? { reverb, room, eightD, eightDHz, bassDb, rate } : QUIET_EFFECT_SCENE;
  }, [locked, enabled, reverb, room, eightD, eightDHz, bassDb, rate]);

  return (
    <div data-ui="sound-live" className="sound-live">
      <EffectCanvas scene={scene} className="sound-fx-canvas" />
    </div>
  );
});

export const EffectsSection = memo(function EffectsSection({ full }: { full: boolean }) {
  const t = useT();
  const locked = useSlice('sound.effects', (s) => s?.locked ?? false);
  const enabled = useSlice('sound.effects', (s) => s?.enabled ?? false);

  if (locked) return null;
  return (
    <section className="sound-col" aria-label={t('sndFxTitle')}>
      <div className="sound-col__head">
        <span className="sound-label">{t('sndFxTitle')}</span>
        <ExpandBtn full={full} section="effects" />
        <span className="sound-col__gap" />
        {full && (
          <Switch
            checked={enabled && !locked}
            disabled={locked}
            label={t('sndFxToggle')}
            onChange={() => void rpc('sound.toggle_effects').catch(() => {})}
          />
        )}
      </div>
      {full && <LiveEffect locked={locked} />}
      <EffectTiles locked={locked} full={full} />
      {full && <EffectsManual locked={locked} />}
    </section>
  );
});
