import proRyder from '../assets/ryder/pro.webp';

const yearly = 990;
const monthly = 149;
const saved = monthly * 12 - yearly;
const free = ['Up to 3 riders', 'Live map and group circle', 'Radio alerts and SOS', 'Ride history and achievements', 'Practice ride'];
const pro = [
  ['Up to 10 riders', 'Host the whole crew.'],
  ['Gas stops', 'Pick a nearby station and reroute the group.'],
  ['Ride stats', 'Speed graph, climb and cornering after each ride.'],
  ['Trail colors', '5 bright colors for your trail on the map.'],
  ['Longer trail', 'See 6 times farther back.'],
  ['Gold badge', 'A gold tag on your name for everyone on the ride.'],
];

export default function Plans() {
  return (
    <section id="plans" className="plans">
      <div className="page-container">
        <div className="section-copy">
          <h2>Free for the barkada. <span className="is-gold">Pro for the whole crew.</span></h2>
        </div>
        <div className="plan-grid">
          <article className="plan">
            <h3>Free</h3>
            <p className="price">₱0</p>
            <p>Everything you need for a small group.</p>
            <ul>{free.map(item => <li key={item}><span className="material-symbols-outlined" aria-hidden="true">check</span>{item}</li>)}</ul>
          </article>
          <article className="plan plan-pro">
            <img src={proRyder} alt="Ryder wearing the gold Pro visor" width="572" height="640" loading="lazy" decoding="async" />
            <h3>RideOut Pro</h3>
            <p className="price">₱{yearly}<span> a year</span></p>
            <p>Or ₱{monthly} a month. Paying yearly saves you ₱{saved}.</p>
            <ul>{pro.map(([title, text]) => <li key={title}><span className="material-symbols-outlined" aria-hidden="true">check</span><div><strong>{title}</strong>{text}</div></li>)}</ul>
          </article>
        </div>
        <p className="fine-print">Pro is a Google Play subscription. It renews automatically and you can cancel anytime. Google Play shows the final price.</p>
      </div>
    </section>
  );
}
