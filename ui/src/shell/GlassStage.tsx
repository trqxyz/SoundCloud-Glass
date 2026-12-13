import { memo } from 'react';
import { useSlice } from '../core';
import { imageProxyUrl, SafeImg } from '../ui';

export const GlassStage = memo(function GlassStage() {
  const raw = useSlice('ui.player_track', (v) => v?.coverRaw);
  const src = imageProxyUrl(raw, 't500x500');
  return (
    <div aria-hidden="true" className="glass-stage">
      <SafeImg
        key={src}
        src={src}
        alt=""
        draggable={false}
        className="glass-art"
        onLoad={(e) => {
          e.currentTarget.dataset.ready = 'true';
        }}
      />
    </div>
  );
});
