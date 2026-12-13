import { rpc, useSlice } from '../../core';
import { useT } from '../../i18n';
import { CheckIcon, PaletteIcon } from '../../ui';
import { SettingsCard } from '../primitives';

export function GlassCard() {
  const t = useT();
  const cinema = useSlice('settings.desktop', (s) => s?.cinemaGlass ?? false);
  const modes = [
    { id: 'vinyl', cinema: false, label: t('apGlassVinyl') },
    { id: 'cinema', cinema: true, label: t('apGlassCinema') },
  ] as const;

  return (
    <SettingsCard
      title={t('apGlassTitle')}
      desc={t('apGlassDesc')}
      icon={<PaletteIcon size={17} />}
    >
      <div className="glass-picker">
        {modes.map((mode) => {
          const selected = cinema === mode.cinema;
          return (
            <button
              key={mode.id}
              type="button"
              aria-pressed={selected}
              onClick={() =>
                void rpc('settings.desktop_patch', {
                  cinemaGlass: mode.cinema,
                }).catch(() => {})
              }
            >
              <span
                aria-hidden="true"
                className={mode.cinema ? 'glass-preview wide' : 'glass-preview'}
              >
                <i />
                <i />
                {!mode.cinema && <i />}
              </span>
              <span>
                {mode.label} {selected && <CheckIcon size={16} />}
              </span>
            </button>
          );
        })}
      </div>
    </SettingsCard>
  );
}
