import { rpc, useSlice } from '../../core';
import { CheckIcon, PaletteIcon } from '../../ui';
import { SettingsCard } from '../primitives';

export function GlassCard() {
  const cinema = useSlice('settings.desktop', (s) => s?.cinemaGlass ?? false);
  return (
    <SettingsCard title="Liquid Glass" icon={<PaletteIcon size={17} />}>
      <div className="glass-picker">
        {(['Vinyl', 'Cinema'] as const).map((name) => {
          const selected = cinema === (name === 'Cinema');
          return (
            <button
              key={name}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                void rpc('settings.desktop_patch', {
                  cinemaGlass: name === 'Cinema',
                  scheme: 'dark',
                }).catch(() => {})
              }
            >
              <span
                aria-hidden="true"
                className={name === 'Cinema' ? 'glass-preview wide' : 'glass-preview'}
              >
                <i />
                <i />
                <i />
              </span>
              <span>
                {name} Glass {selected && <CheckIcon size={16} />}
              </span>
            </button>
          );
        })}
      </div>
    </SettingsCard>
  );
}
