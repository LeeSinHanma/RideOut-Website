import ryder from '../assets/ryder/thumbs.webp';
import DownloadLink from './DownloadLink';

export default function CtaSection() {
  return (
    <section className="closing">
      <div className="page-container">
        <div className="section-copy">
          <h2>Sa susunod na ride, <span className="is-blue">walang maiiwan.</span></h2>
          <p>On your next ride, no one gets left behind.</p>
          <DownloadLink />
        </div>
        <img src={ryder} alt="Ryder giving a thumbs up" width="458" height="640" loading="lazy" decoding="async" />
      </div>
    </section>
  );
}
