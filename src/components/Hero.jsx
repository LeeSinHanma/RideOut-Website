import { useCallback, useRef, useState } from 'react';
import MapCanvas from '../ride/MapCanvas';
import { cameraAt, clamp, drawMap, easeInOut, lerp, progress, rider } from '../ride/map';
import { wantsLessMotion } from '../hooks/useFeel';
import straggler from '../assets/v38/straggler.webp';
import DownloadLink from './DownloadLink';

const LOOP = 14;
const RIDE = 100;
const pack = ['maya', 'jun', 'leo', 'rina'];

export default function Hero() {
  const [alert, setAlert] = useState(false);
  const section = useRef(null);
  // What the mouse and taps are doing to the map. It changes every frame, so it stays out of React.
  const feel = useRef({ clock: 0, sway: [0, 0], swayTo: [0, 0], grow: [0, 0, 0, 0], over: -1, calls: [], taps: [] });

  const draw = useCallback((context, W, H, seconds, ratio) => {
    const now = feel.current;
    const step = clamp((seconds - now.clock) * 9);
    now.clock = seconds;
    now.sway = now.sway.map((value, i) => lerp(value, now.swayTo[i], step * 0.45));
    now.grow = now.grow.map((value, i) => lerp(value, now.over === i ? 0.16 : 0, step));
    now.calls = now.calls.filter(call => seconds - call.at < 1.4);
    now.taps = now.taps.filter(tap => seconds - tap.at < 0.7);

    const wide = W / ratio >= 900;
    const size = Math.min(1.45, Math.max(1, W / ratio / 430));
    // On short screens the pack shrinks, so the alert never covers the first rider.
    const fit = Math.min(1, Math.max(0.7, H / ratio / 728));
    const wideAy = Math.max(0.5, (110 + 311 * fit) / (H / ratio));
    const t = seconds % LOOP;
    const lead = 700 + 42 * (seconds % RIDE);
    const space = wide ? 78 : 66;
    const gap = (wide ? 120 : 72) * easeInOut(progress(t, 3, 2)) * (1 - easeInOut(progress(t, 9, 2)));
    const out = gap >= (wide ? 72 : 44);
    const riders = pack.map((name, i) => {
      const call = now.calls.find(item => item.rider === i && seconds >= item.at);
      return rider(name === 'rina' && out ? 'rinaOut' : name, lead - i * space - (i === 3 ? gap : 0), {
        grow: now.grow[i], hop: call ? 0.16 * Math.sin(Math.PI * progress(seconds, call.at, 0.4)) : 0,
      });
    });
    const rings = [
      ...now.calls.filter(call => seconds >= call.at).map(call => ({ p: riders[call.rider].p, r: call.first ? 150 : 62, u: progress(seconds, call.at, call.first ? 1.1 : 0.7) })),
      ...now.taps.map(tap => ({ p: tap.p, r: 34, u: progress(seconds, tap.at, 0.7) })),
    ];
    const drawn = drawMap(context, W, H, {
      camera: cameraAt(lead - 1.9 * space), zoom: (wide ? 1.3 * fit : 0.86 * size) * ratio, markerScale: (wide ? 0.58 * fit : 0.33 * size) * ratio,
      ax: (wide ? 0.74 : 0.5) + (now.sway[0] * ratio) / W, ay: (wide ? wideAy : 0.74) + (now.sway[1] * ratio) / H, riders, rings,
      circle: { p: riders[0].p, r: wide ? 306 : 242, color: out ? '#F59E0B' : '#38BDF8' },
    });
    now.toMap = (x, y) => drawn.toMap(x * ratio, y * ratio);
    now.riderAt = (x, y) => {
      const spot = drawn.spots.findLast(item => x * ratio >= item.x && x * ratio <= item.x + item.w && y * ratio >= item.y && y * ratio <= item.y + item.h);
      return spot ? pack.findIndex(name => spot.name.startsWith(name)) : -1;
    };
    setAlert(out);
  }, []);

  const spotOf = event => {
    const box = section.current.querySelector('canvas').getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top, box];
  };
  const onText = event => event.target.closest('a, button, h1, p');
  const move = event => {
    if (event.pointerType !== 'mouse' || wantsLessMotion() || !feel.current.riderAt) return;
    const [x, y, box] = spotOf(event);
    feel.current.swayTo = [(0.5 - x / box.width) * 26, (0.5 - y / box.height) * 18];
    feel.current.over = onText(event) ? -1 : feel.current.riderAt(x, y);
    section.current.style.cursor = feel.current.over >= 0 ? 'pointer' : '';
  };
  const leave = () => { Object.assign(feel.current, { swayTo: [0, 0], over: -1 }); };
  // Tap a rider and the rest of the group answers, like a radio check. Tap the map and it marks the spot.
  const tap = event => {
    const now = feel.current;
    if (onText(event) || wantsLessMotion() || !now.riderAt) return;
    const [x, y] = spotOf(event);
    if (y < 0) return;
    const caller = now.riderAt(x, y);
    if (caller < 0) { now.taps.push({ p: now.toMap(x, y), at: now.clock }); return; }
    const others = pack.map((_, i) => i).filter(i => i !== caller).sort((a, b) => Math.abs(a - caller) - Math.abs(b - caller));
    now.calls = [{ rider: caller, at: now.clock, first: true }, ...others.map((i, n) => ({ rider: i, at: now.clock + 0.4 + n * 0.16 }))];
  };

  return (
    <section ref={section} className="hero" onPointerMove={move} onPointerLeave={leave} onClick={tap}>
      <MapCanvas draw={draw} still={6} className="hero-map" />
      <div className="hero-shade" aria-hidden="true" />
      <img src={straggler} alt="" className={alert ? 'hero-alert is-shown' : 'hero-alert'} />
      <div className="page-container hero-copy">
        <h1>Never lose your pack.</h1>
        <p>See every rider live on one map. Know who fell behind, call a gas stop, and get help fast.</p>
        <div className="hero-actions">
          <DownloadLink />
          <a href="#video" className="text-link hero-video-link" onClick={() => document.querySelector('#video video').play().catch(() => {})}><span className="material-symbols-outlined" aria-hidden="true">play_arrow</span>Watch the video</a>
        </div>
        <p className="fine-print">Free for up to 3 riders. For Android.</p>
      </div>
    </section>
  );
}
