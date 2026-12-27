import { useCallback, useState } from 'react';
import MapCanvas from '../ride/MapCanvas';
import { cameraAt, drawMap, easeInOut, progress, rider } from '../ride/map';
import straggler from '../assets/v38/straggler.webp';
import DownloadLink from './DownloadLink';

const LOOP = 14;
const RIDE = 100;

export default function Hero() {
  const [alert, setAlert] = useState(false);

  const draw = useCallback((context, W, H, seconds, ratio) => {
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
    const riders = [
      rider('maya', lead), rider('jun', lead - space), rider('leo', lead - 2 * space),
      rider(out ? 'rinaOut' : 'rina', lead - 3 * space - gap),
    ];
    drawMap(context, W, H, {
      camera: cameraAt(lead - 1.9 * space), zoom: (wide ? 1.3 * fit : 0.86 * size) * ratio, markerScale: (wide ? 0.58 * fit : 0.33 * size) * ratio,
      ax: wide ? 0.74 : 0.5, ay: wide ? wideAy : 0.74, riders,
      circle: { p: riders[0].p, r: wide ? 306 : 242, color: out ? '#F59E0B' : '#38BDF8' },
    });
    setAlert(out);
  }, []);

  return (
    <section className="hero">
      <MapCanvas draw={draw} still={6} className="hero-map" />
      <div className="hero-shade" aria-hidden="true" />
      <img src={straggler} alt="" className={alert ? 'hero-alert is-shown' : 'hero-alert'} />
      <div className="page-container hero-copy">
        <h1>Never lose your pack.</h1>
        <p>See every rider live on one map. Know who fell behind, call a gas stop, and get help fast.</p>
        <div className="hero-actions">
          <DownloadLink />
          <a href="#video" className="text-link hero-video-link"><span className="material-symbols-outlined" aria-hidden="true">play_arrow</span>Watch the video</a>
        </div>
        <p className="fine-print">Free for up to 3 riders. For Android.</p>
      </div>
    </section>
  );
}
