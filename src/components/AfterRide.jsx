import path from '../assets/v38/screen_path.webp';
import badges from '../assets/v38/screen_badges.webp';

const kept = [
  ['The road you really rode', 'Your actual path, drawn on the ride and saved in your history.'],
  ['The numbers', 'Distance, time, average speed and top speed.'],
  ['The story', 'Turn a photo into a ride story card to save or share.'],
  ['The bragging rights', '20 achievements to earn, from Rookie Rider to Road Legend.'],
];

export default function AfterRide() {
  return (
    <section id="after" className="after-ride">
      <div className="page-container">
        <div className="after-phones">
          <div className="phone-frame"><div className="phone-screen"><img src={path} alt="Ride summary showing the path ridden from Las Piñas to Tagaytay, 41.7 km in 1 hour 12 minutes" loading="lazy" decoding="async" width="720" height="1624" /></div></div>
          <div className="phone-frame"><div className="phone-screen"><img src={badges} alt="Rider Achievements screen with 11 of 20 achievements earned" loading="lazy" decoding="async" width="720" height="1624" /></div></div>
        </div>
        <div className="section-copy">
          <h2>The ride ends. <span className="is-green">The road stays.</span></h2>
          <dl>
            {kept.map(([title, text]) => <div key={title}><dt>{title}</dt><dd>{text}</dd></div>)}
          </dl>
        </div>
      </div>
    </section>
  );
}
