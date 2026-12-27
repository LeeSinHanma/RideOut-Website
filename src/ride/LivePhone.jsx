import { useCallback, useRef, useState } from 'react';
import MapCanvas from './MapCanvas';
import { cameraAt, drawMap, easeInOut, easeOut, lerp, pointAt, progress, rider } from './map';
import arrivedBanner from '../assets/v38/arrived_banner.webp';
import fabs from '../assets/v38/fabs.webp';
import headerArrived from '../assets/v38/header_arrived.webp';
import headerGuest from '../assets/v38/header_guest.webp';
import headerLobby from '../assets/v38/header_lobby.webp';
import headerRide from '../assets/v38/header_ride.webp';
import lobby1 from '../assets/v38/lobby1.webp';
import lobby2 from '../assets/v38/lobby2.webp';
import lobby3 from '../assets/v38/lobby3.webp';
import lobby4 from '../assets/v38/lobby4.webp';
import radioBanner from '../assets/v38/radio_banner.webp';
import radioSheet from '../assets/v38/radio_sheet.webp';
import ridersSheet from '../assets/v38/sheet_ride.webp';
import sosBanner from '../assets/v38/sos_banner.webp';
import straggler from '../assets/v38/straggler.webp';

// Real pieces of the app's v38 screen: picture, then x, y and width on a 1170 x 2532 screen.
const layers = {
  headerRide: [headerRide, 0, 80, 1170],
  headerGuest: [headerGuest, 0, 80, 1170],
  headerArrived: [headerArrived, 0, 73, 1170],
  headerLobby: [headerLobby, 0, 80, 1170],
  fabs: [fabs, 806, 1347, 332],
  riders: [ridersSheet, 0, 1945, 1170],
  lobby1: [lobby1, 0, 1034, 1170],
  lobby2: [lobby2, 0, 1034, 1170],
  lobby3: [lobby3, 0, 1034, 1170],
  lobby4: [lobby4, 0, 1034, 1170],
  straggler: [straggler, 0, 514, 1170, 'drop'],
  radioBanner: [radioBanner, 0, 272, 1170, 'drop'],
  sosBanner: [sosBanner, 0, 280, 1170, 'drop'],
  arrivedBanner: [arrivedBanner, 0, 487, 1170, 'drop'],
  radioSheet: [radioSheet, 0, 1165, 1170, 'rise'],
};
const riding = ['headerRide', 'fabs', 'riders'];
const FINISH = 3350;
const BREAKDOWN = 1560;

// Each scene says how long it runs, which layers show at a given second, and how the map looks.
const scenes = {
  behind: {
    length: 8.5, still: 3.5,
    show: t => [...riding, t > 1.5 && t < 6.2 && 'straggler'],
    map(t) {
      const lead = 820 + 70 * t;
      const gap = 190 * easeInOut(progress(t, 0.6, 1.7)) * (1 - easeInOut(progress(t, 5.6, 1.5)));
      const out = gap >= 94;
      const riders = [rider('maya', lead), rider('jun', lead - 86), rider('leo', lead - 172), rider(out ? 'rinaOut' : 'rina', lead - 258 - gap)];
      const wide = easeInOut(progress(t, 0.8, 1)) * (1 - easeInOut(progress(t, 6, 1)));
      return { camera: cameraAt(lead - 115 - 30 * wide), zoom: lerp(1.5, 1.12, wide), ax: 0.46, ay: 0.5, riders, circle: { p: riders[0].p, r: 352, color: out ? '#F59E0B' : '#FBBF24' } };
    },
  },
  gas: {
    length: 8, still: 4,
    show: t => [t < 2.5 ? 'headerGuest' : 'headerRide', 'fabs', 'riders', t > 0.5 && t < 2.1 && 'radioSheet', t > 2.8 && t < 7.6 && 'radioBanner'],
    tap: t => t > 1.45 && t < 2.05,
    owner: t => (t < 2.5 ? 'Jun’s phone' : 'Everyone else’s phone'),
    map(t) {
      const lead = 1130 + 40 * t;
      const riders = ['maya', 'jun', 'leo', 'rina'].map((name, i) => rider(name, lead - i * 86));
      return { camera: cameraAt(lead - 130), zoom: 1.4, ax: 0.46, ay: 0.55, riders };
    },
  },
  sos: {
    length: 8, still: 5,
    show: t => [...riding, t > 0.6 && t < 7.6 && 'sosBanner'],
    map(t) {
      const back = easeInOut(progress(t, 1.8, 2.4));
      const riders = [
        rider('leo', lerp(1900, BREAKDOWN + 262, back)), rider('maya', lerp(1800, BREAKDOWN + 178, back)),
        rider('jun', lerp(1730, BREAKDOWN + 90, back)), rider('rinaOut', BREAKDOWN),
      ];
      return { camera: cameraAt(BREAKDOWN + lerp(40, 85, back), 60), zoom: lerp(1.7, 1.5, back), ax: 0.44, ay: 0.58, riders, trails: false, pulse: { p: pointAt(BREAKDOWN), t } };
    },
  },
  arrived: {
    length: 8, still: 5,
    show: t => [t < 2 ? 'headerRide' : 'headerArrived', 'fabs', 'riders', t > 2.4 && t < 7.6 && 'arrivedBanner'],
    map(t) {
      const near = easeOut(progress(t, 0, 2.6));
      const riders = ['maya', 'jun', 'leo', 'rina'].map((name, i) => rider(name, FINISH + 4 - lerp(330 + i * 86, 14 + i * 72, near)));
      return { camera: cameraAt(FINISH - 100, 40), zoom: 1.42, ax: 0.46, ay: 0.6, riders, destination: FINISH + 46, circle: { p: pointAt(FINISH - 100), r: 180, color: '#22C55E' } };
    },
  },
  lobby: {
    length: 7, still: 4,
    show: t => ['headerLobby', t < 0.9 ? 'lobby1' : t < 1.6 ? 'lobby2' : t < 2.3 ? 'lobby3' : 'lobby4'],
    map: () => ({ camera: cameraAt(500), zoom: 1.3, ay: 0.32 }),
  },
};

export default function LivePhone({ scene, label, onEnd }) {
  const { length, still, show, map, tap, owner } = scenes[scene];
  const start = useRef(null);
  const ended = useRef(false);
  const describe = t => JSON.stringify([show(t).filter(Boolean), Boolean(tap?.(t)), owner?.(t) ?? '']);
  const initial = describe(window.matchMedia('(prefers-reduced-motion: reduce)').matches ? still : 0);
  const [view, setView] = useState(initial);
  const [visible, tapping, phoneOwner] = JSON.parse(view);

  const draw = useCallback((context, W, H, seconds) => {
    const paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    start.current ??= seconds;
    let t = paused ? still : seconds - start.current;
    if (t >= length) {
      if (onEnd && !ended.current) { ended.current = true; onEnd(); }
      start.current = seconds;
      t = 0;
    }
    const unit = W / 585;
    const options = map(t);
    drawMap(context, W, H, { markerScale: 0.68 * unit, ...options, zoom: options.zoom * unit });
    setView(JSON.stringify([show(t).filter(Boolean), Boolean(tap?.(t)), owner?.(t) ?? '']));
  }, [length, still, show, map, tap, owner, onEnd]);

  return (
    <div className="live-phone">
      <div className="phone-frame" role="img" aria-label={label}>
        <div className="phone-screen">
          <MapCanvas draw={draw} still={still} className="phone-map" />
          <span className="phone-clock">9:30</span>
          {Object.entries(layers).filter(([name]) => scene === 'lobby' ? /obby/.test(name) : !/obby/.test(name)).map(([name, [src, x, y, width, motion]]) => (
            <img key={name} src={src} alt="" decoding="async" data-motion={motion} className={visible.includes(name) ? 'phone-layer is-shown' : 'phone-layer'}
              style={{ left: `${x / 11.7}%`, top: `${y / 25.32}%`, width: `${width / 11.7}%` }} />
          ))}
          <span className={tapping ? 'phone-tap is-shown' : 'phone-tap'} />
        </div>
      </div>
      {owner && <p className="phone-owner">{phoneOwner}</p>}
    </div>
  );
}
