import { memo, useEffect, useState } from 'react';
import { useSlice } from '../core';
import { imageProxyUrl, SafeImg } from '../ui';

export const GlassStage = memo(function GlassStage() {
  const raw = useSlice('ui.player_track', (v) => v?.coverRaw);
  const src = imageProxyUrl(raw, 't500x500');
  const [settled, setSettled] = useState<string | null>(src);
  const [loadedSrc, setLoadedSrc] = useState<string | null>(null);

  useEffect(() => {
    if (!src) {
      setSettled(null);
      setLoadedSrc(null);
    }
  }, [src]);

  useEffect(() => {
    if (!src || src === settled || loadedSrc !== src) return;
    const timer = window.setTimeout(() => {
      setSettled(src);
      setLoadedSrc(null);
    }, 480);
    return () => window.clearTimeout(timer);
  }, [src, settled, loadedSrc]);

  const transitioning = Boolean(src && src !== settled);

  return (
    <div aria-hidden="true" className="glass-stage">
      {settled && (
        <SafeImg src={settled} alt="" draggable={false} className="glass-art" data-ready="true" />
      )}
      {transitioning && src && (
        <SafeImg
          key={src}
          src={src}
          alt=""
          draggable={false}
          className="glass-art"
          data-ready={loadedSrc === src ? 'true' : undefined}
          onLoad={() => setLoadedSrc(src)}
        />
      )}
    </div>
  );
});
