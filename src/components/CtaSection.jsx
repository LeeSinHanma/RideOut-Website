import ryder from '../assets/ryder/thumbs.webp';
import DownloadLink from './DownloadLink';
import Ryder from './Ryder';

export default function CtaSection() {
  return (
    <section className="closing">
      <div className="page-container">
        <div className="section-copy">
          <h2>Sa susunod na ride, <span className="is-blue">walang maiiwan.</span></h2>
          <p>On your next ride, no one gets left behind.</p>
          <DownloadLink />
        </div>
        <Ryder src={ryder} alt="Ryder giving a thumbs up" says="Ride safe!" width="458" height="640" />
      </div>
    </section>
  );
}
