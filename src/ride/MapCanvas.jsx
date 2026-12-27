import { useEffect, useRef } from 'react';
import { loadMarkers } from './map';

/**
 * A canvas that calls `draw(context, width, height, seconds, pixelRatio)` every frame.
 * It rests while off screen, and shows one still frame for people who prefer less motion.
 */
export default function MapCanvas({ draw, still = 0, className }) {
  const canvasRef = useRef(null);
  const drawRef = useRef(draw);
  useEffect(() => { drawRef.current = draw; }, [draw]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d', { alpha: false });
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame; let visible = false; let elapsed = 0; let last; let ratio = 1;

    const paint = () => {
      if (canvas.width && canvas.height) drawRef.current(context, canvas.width, canvas.height, reduced.matches ? still : elapsed, ratio);
    };
    const tick = now => {
      // A pause longer than a few frames is time spent off screen, so don't jump ahead.
      elapsed += Math.min(0.05, (now - (last ?? now)) / 1000);
      last = now;
      paint();
      frame = requestAnimationFrame(tick);
    };
    const update = () => {
      cancelAnimationFrame(frame);
      last = undefined;
      if (reduced.matches) paint();
      else if (visible) frame = requestAnimationFrame(tick);
    };
    const resize = new ResizeObserver(() => {
      ratio = Math.min(window.devicePixelRatio || 1, canvas.clientWidth > 700 ? 1.5 : 2);
      canvas.width = Math.round(canvas.clientWidth * ratio);
      canvas.height = Math.round(canvas.clientHeight * ratio);
      paint();
    });
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); });
    resize.observe(canvas);
    view.observe(canvas);
    reduced.addEventListener('change', update);
    loadMarkers().then(paint);
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      view.disconnect();
      reduced.removeEventListener('change', update);
    };
  }, [still]);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
