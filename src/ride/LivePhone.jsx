import { useCallback, useRef, useState } from 'react';
import MapCanvas from './MapCanvas';
import RyderHand from './RyderHand';
import { wantsLessMotion } from '../hooks/useFeel';
import { cameraAt, drawMap, easeInOut, easeOut, lerp, pointAt, progress, rider, stopRoad, stopSpot } from './map';
import headerArrived from '../assets/v38/header_arrived.webp';
import headerLobby from '../assets/v38/header_lobby.webp';
import lobby1 from '../assets/v38/lobby1.webp';
import lobby2 from '../assets/v38/lobby2.webp';
import lobby3 from '../assets/v38/lobby3.webp';
import lobby4 from '../assets/v38/lobby4.webp';
import radioBanner from '../assets/v38/radio_banner.webp';
import ridersSheet from '../assets/v38/sheet_ride.webp';
import sosBanner from '../assets/v38/sos_banner.webp';
import straggler from '../assets/v38/straggler.webp';
import arrivedBanner from '../assets/v41/arrived_banner.webp';
import askSheet from '../assets/v41/ask_sheet.webp';
import fabs from '../assets/v41/fabs.webp';
import headerRide from '../assets/v41/header_ride.webp';
import headerStop from '../assets/v41/header_stop.webp';
import radioSheet from '../assets/v41/radio_sheet.webp';
import requestBanner from '../assets/v41/request_banner.webp';
import guestSheet from '../assets/v41/sheet_guest.webp';

// Real pieces of the app's v41 screen: picture, then x, y and width on a 1170 x 2532 screen.
// Pieces that look the same as in v38 still come from that folder.
const layers = {
  headerRide: [headerRide, 0, 80, 1170],
  headerStop: [headerStop, 0, 83, 1170],
  headerArrived: [headerArrived, 0, 73, 1170],
  headerLobby: [headerLobby, 0, 80, 1170],
  fabs: [fabs, 974, 1179, 164],
  riders: [ridersSheet, 0, 1945, 1170],
  guestRiders: [guestSheet, 0, 1945, 1170],
  lobby1: [lobby1, 0, 1034, 1170],
  lobby2: [lobby2, 0, 1034, 1170],
  lobby3: [lobby3, 0, 1034, 1170],
  lobby4: [lobby4, 0, 1034, 1170],
  straggler: [straggler, 0, 493, 1170, 'drop'],
  radioBanner: [radioBanner, 0, 485, 1170, 'drop'],
  sosBanner: [sosBanner, 0, 493, 1170, 'drop'],
  requestBanner: [requestBanner, 1, 499, 1168, 'drop'],
  arrivedBanner: [arrivedBanner, 0, 430, 1170, 'drop'],
  radioSheet: [radioSheet, 0, 1165, 1170, 'rise'],
  askSheet: [askSheet, 0, 1254, 1170, 'rise'],
};
const riding = ['headerRide', 'fabs', 'riders'];
const FINISH = 3350;
const BREAKDOWN = 1560;
// In the hungry scene: where the first rider starts, where the new road turns off, and when the stop is approved.
const HUNGRY = 2833;
const TURN_OFF = 3089;
const APPROVED = 6.4;

// Each scene says how long it runs, which layers show at a given second, and how the map looks.
// `hands` are presses by Ryder's glove: where, and when it comes in, presses, lifts and leaves.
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
    show: t => ['headerRide', 'fabs', t < 2.5 ? 'guestRiders' : 'riders', t > 0.5 && t < 2.1 && 'radioSheet', t > 2.8 && t < 7.6 && 'radioBanner'],
    hands: [{ at: ['31%', '69.6%'], times: [0.95, 1.5, 1.85, 2.15] }],
    owner: t => (t < 2.5 ? 'Jun’s phone' : 'Everyone else’s phone'),
    map(t) {
      const lead = 1130 + 40 * t;
      const riders = ['maya', 'jun', 'leo', 'rina'].map((name, i) => rider(name, lead - i * 86));
      return { camera: cameraAt(lead - 130), zoom: 1.4, ax: 0.46, ay: 0.55, riders };
    },
  },
  hungry: {
    length: 12, still: 5.5,
    show: t => [t < APPROVED ? 'headerRide' : 'headerStop', 'fabs', t < 4.5 ? 'guestRiders' : 'riders', t > 1.7 && t < 3.9 && 'askSheet', t > 4.8 && t < APPROVED && 'requestBanner'],
    hands: [
      { at: ['75.7%', '36%'], times: [0.35, 0.9, 1.85, 2.15] },
      { at: ['52.8%', '94.1%'], times: [2.6, 3.4, 3.7, 4] },
      { at: ['72.3%', '25.7%'], times: [5.3, 6.1, 6.35, 6.7] },
    ],
    owner: t => (t < 4.5 ? 'Jun’s phone' : 'Ride Master’s phone'),
    map(t) {
      const lead = HUNGRY + 36 * t;
      const riders = ['maya', 'jun', 'leo', 'rina'].map((name, i) => rider(name, lead - i * 78, { road: stopRoad }));
      const approved = t >= APPROVED;
      const lines = approved
        ? [{ alpha: 1 - progress(t, APPROVED, 0.5) }, { road: stopRoad, to: lerp(TURN_OFF, stopRoad.length, 0.35 * easeInOut(progress(t, APPROVED, 0.9))) }]
        : [{}];
      const stop = t > 3.9 && { p: stopSpot, name: 'Lomi ni Tita', color: approved ? '#22C55E' : '#F59E0B', size: 1.35 + 0.45 * (approved ? 1 - easeOut(progress(t, APPROVED, 0.5)) : 0) };
      const [x] = cameraAt(lead, 170, stopRoad);
      return { camera: [x + 85, pointAt(lead, stopRoad)[1]], zoom: 1, ax: 0.47, ay: 0.66, markers: 0.5, riders, lines, stop, circle: approved && { p: stopSpot, r: 140 * easeOut(progress(t, APPROVED, 0.5)), color: '#F59E0B' } };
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

// Buttons on the app's screen that people can really press: x, y, width and height, measured like the layers.
const buttons = {
  sos: { text: 'SOS button on the phone', box: [976, 1498, 160, 168] },
  radio: { text: 'Radio button on the phone', box: [976, 1666, 160, 168] },
};
// What shows at a given second, as text, so React only draws again when it changes.
const lookAt = ({ show, hands = [] }, t) => JSON.stringify([
  show(t).filter(Boolean),
  hands.map(({ times: [comes, presses, lifts, leaves] }) => (t < comes || t > leaves ? '' : t > presses && t < lifts ? 'is-shown is-down' : 'is-shown')),
]);
const middleOf = element => { const box = element.getBoundingClientRect(); return { x: box.left + box.width / 2, y: box.top + box.height / 2 }; };

function Scene({ scene, label, onEnd, onOwner }) {
  const { length, still, map, owner, hands } = scenes[scene];
  const start = useRef(null);
  const ended = useRef(false);
  const [look, setLook] = useState(() => lookAt(scenes[scene], wantsLessMotion() ? still : 0));
  const [visible, presses] = JSON.parse(look);

  const draw = useCallback((context, W, H, seconds) => {
    start.current ??= seconds;
    let t = wantsLessMotion() ? still : seconds - start.current;
    if (t >= length) {
      if (onEnd && !ended.current) { ended.current = true; onEnd(); }
      start.current = seconds;
      t = 0;
    }
    const unit = W / 585;
    const options = map(t);
    drawMap(context, W, H, { ...options, markerScale: (options.markers ?? 0.68) * unit, zoom: options.zoom * unit });
    setLook(lookAt(scenes[scene], t));
    onOwner(owner?.(t) ?? '');
  }, [scene, length, still, map, owner, onEnd, onOwner]);

  return (
    <>
      <div className="phone-picture" role="img" aria-label={label}>
        <MapCanvas draw={draw} still={still} className="phone-map" />
        <span className="phone-clock">9:30</span>
        {Object.entries(layers).filter(([name]) => scene === 'lobby' ? /obby/.test(name) : !/obby/.test(name)).map(([name, [src, x, y, width, motion]]) => (
          <img key={name} src={src} alt="" decoding="async" data-motion={motion} className={visible.includes(name) ? 'phone-layer is-shown' : 'phone-layer'}
            style={{ left: `${x / 11.7}%`, top: `${y / 25.32}%`, width: `${width / 11.7}%` }} />
        ))}
      </div>
      {hands?.map(({ at }, i) => <RyderHand key={at.join()} at={at} state={presses[i]} />)}
    </>
  );
}

/**
 * A phone playing one scene. A new `run` plays the scene again from the start.
 * `onTap` runs when the screen is touched, and `onButton(name)` when one of the app's buttons is.
 */
export default function LivePhone({ scene, run = 0, label, onEnd, onTap, onButton, hint }) {
  const [owner, setOwner] = useState('');
  const [touch, setTouch] = useState(null);

  const touched = event => {
    const button = event.target.closest('button');
    const box = event.currentTarget.getBoundingClientRect();
    // A press from the keyboard or a screen reader has no spot of its own, so mark the middle.
    const spot = event.detail ? { x: event.clientX, y: event.clientY } : middleOf(button ?? event.currentTarget);
    setTouch({ id: event.timeStamp, left: `${((spot.x - box.left) / box.width) * 100}%`, top: `${((spot.y - box.top) / box.height) * 100}%` });
    if (button) onButton(button.dataset.button);
    else onTap();
  };

  return (
    <div className="live-phone">
      <div className="phone-frame">
        <div className={onTap ? 'phone-screen can-tap' : 'phone-screen'} onClick={onTap && touched}>
          <Scene key={`${scene}-${run}`} scene={scene} label={label} onEnd={onEnd} onOwner={setOwner} />
          {onButton && Object.entries(buttons).map(([name, { text, box: [x, y, width, height] }]) => (
            <button key={name} type="button" className={hint ? 'phone-button is-hinting' : 'phone-button'} data-button={name} aria-label={text}
              style={{ left: `${x / 11.7}%`, top: `${y / 25.32}%`, width: `${width / 11.7}%`, height: `${height / 25.32}%` }} />
          ))}
          {touch && <span key={touch.id} className="phone-touch" style={{ left: touch.left, top: touch.top }} />}
        </div>
      </div>
      {owner && <p className="phone-owner">{owner}</p>}
    </div>
  );
}
