import { useState } from 'react';
import Ryder from './Ryder';
import proRyder from '../assets/ryder/pro.webp';
import oneChip from '../assets/chips/prochip1.webp';
import fiveChips from '../assets/chips/prochip5.webp';
import tenChips from '../assets/chips/prochip10.webp';

const yearly = 990;
const monthly = 149;
const saved = monthly * 12 - yearly;
const free = ['Up to 3 riders', 'Live map and group circle', '1 stop on the way', 'Radio alerts and SOS', 'Ride history and achievements', 'Practice ride'];
const pro = [
  ['Up to 10 riders', 'Host the whole crew.'],
  ['Gas stops', 'Pick a nearby station and reroute the group.'],
  ['3 stops', 'Plan up to 3 stops on the way, not just 1.'],
  ['Trail colors', '5 bright colors for your trail on the map.'],
  ['Longer trail', 'See 6 times farther back.'],
  ['Ride stats', 'Your average and top speed right after the ride.'],
  ['Gold badge', 'A gold tag on your name for everyone on the ride.'],
];

const billing = {
  yearly: { label: 'Yearly', price: yearly, unit: 'a year', other: `Or ₱${monthly} a month.` },
  monthly: { label: 'Monthly', price: monthly, unit: 'a month', other: `Or ₱${yearly} a year.` },
};

const packs = [
  { chips: 1, price: 49, picture: oneChip },
  { chips: 5, price: 199, picture: fiveChips },
  { chips: 10, price: 349, picture: tenChips },
];
const chipFacts = [
  ['One chip, one Pro ride', 'Up to 10 riders, 3 stops, gas stops, ride stats and trail colors, for everyone on it.'],
  ['Anyone can chip in', 'Any rider on the ride with an account can use theirs, not just the Ride Master.'],
  ['No chip wasted', 'Chips don’t expire, and yours comes back if the ride closes before it starts.'],
];

function ProChips() {
  const [pack, setPack] = useState(packs[1]);
  const { chips, price, picture } = pack;

  return (
    <article className="plan plan-chips">
      <img key={chips} src={picture} alt="" width="360" height="338" loading="lazy" decoding="async" />
      <div className="chip-pack">
        <h3>Pro Chips</h3>
        <p className="price" aria-live="polite"><span key={chips} className="price-now">₱{price}<small> for {chips === 1 ? '1 ride' : `${chips} rides`}</small></span></p>
        <p>{chips > 1 && `₱${(price / chips).toFixed(2)} a ride. `}Pay once, no subscription.</p>
        <fieldset className="billing">
          <legend className="sr-only">Show the price of a pack</legend>
          {packs.map(item => (
            <label key={item.chips}><input type="radio" name="chips" value={item.chips} checked={item === pack} onChange={() => setPack(item)} className="sr-only" /><span>{item.chips === 1 ? '1 chip' : `${item.chips} chips`}</span></label>
          ))}
        </fieldset>
      </div>
      <ul>{chipFacts.map(([title, text]) => <li key={title}><span className="material-symbols-outlined" aria-hidden="true">check</span><div><strong>{title}</strong>{text}</div></li>)}</ul>
    </article>
  );
}

export default function Plans() {
  const [pay, setPay] = useState('yearly');
  const { price, unit, other } = billing[pay];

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
            <Ryder src={proRyder} alt="Ryder wearing the gold Pro visor" says="Para sa buong crew!" width="572" height="640" />
            <h3>RideOut Pro</h3>
            <p className="price" aria-live="polite"><span key={pay} className="price-now">₱{price}<small> {unit}</small></span></p>
            <p>{other} Paying yearly saves you ₱{saved}.</p>
            <fieldset className="billing">
              <legend className="sr-only">Show the Pro price</legend>
              {Object.entries(billing).map(([id, { label }]) => (
                <label key={id}><input type="radio" name="billing" value={id} checked={pay === id} onChange={() => setPay(id)} className="sr-only" /><span>{label}</span></label>
              ))}
            </fieldset>
            <ul>{pro.map(([title, text]) => <li key={title}><span className="material-symbols-outlined" aria-hidden="true">check</span><div><strong>{title}</strong>{text}</div></li>)}</ul>
          </article>
          <ProChips />
        </div>
        <p className="fine-print">Pro is a Google Play subscription. It renews automatically and you can cancel anytime. Pro Chips are one-time purchases. Google Play shows the final price.</p>
      </div>
    </section>
  );
}
