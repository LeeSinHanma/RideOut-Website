import { useRef, useState } from 'react';
import { useSeen, wantsLessMotion } from '../hooks/useFeel';
import path from '../assets/v38/screen_path.webp';
import badges from '../assets/v38/screen_badges.webp';
import story from '../assets/v38/story_card.webp';

const kept = [
  { id: 'road', title: 'The road you really rode', text: 'Your actual path, drawn on the ride and saved in your history.' },
  { id: 'numbers', title: 'The numbers', text: 'Distance, time, average speed and top speed.' },
  { id: 'story', title: 'The story', text: 'Turn a photo into a ride story card to save or share.' },
  { id: 'badges', title: 'The bragging rights', text: '20 achievements to earn, from Rookie Rider to Road Legend.' },
];

export default function AfterRide() {
  const phones = useRef(null);
  const [shown, setShown] = useState('road');
  useSeen(phones);

  const pick = id => {
    setShown(id);
    // On a narrow screen the phones sit above the list, so bring them back if they have scrolled away.
    const stacked = !window.matchMedia('(min-width: 900px)').matches;
    if (stacked && phones.current.getBoundingClientRect().top < 72) phones.current.scrollIntoView({ behavior: wantsLessMotion() ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <section id="after" className="after-ride">
      <div className="page-container">
        <div className="section-copy"><h2>The ride ends. <span className="is-green">The road stays.</span></h2></div>
        <div ref={phones} className="after-phones" data-shown={shown}>
          <div className="phone-frame" onClick={() => setShown(shown === 'road' ? 'numbers' : 'road')}>
            <div className="phone-screen">
              <img src={path} alt="Ride summary showing the path ridden from Las Piñas to Tagaytay, 41.7 km in 1 hour 12 minutes" loading="lazy" decoding="async" width="720" height="1624" />
              <span className="phone-mark" />
            </div>
          </div>
          <div className="phone-frame" onClick={() => setShown('badges')}>
            <div className="phone-screen"><img src={badges} alt="Rider Achievements screen with 11 of 20 achievements earned" loading="lazy" decoding="async" width="720" height="1624" /></div>
          </div>
          <img className="story-card" src={story} alt="Ride story card for the Sunday Breakfast Ride, with four riders on a road above a lake" loading="lazy" decoding="async" width="540" height="960" />
        </div>
        <ul className="kept">
          {kept.map(({ id, title, text }) => (
            <li key={id}>
              <button type="button" aria-pressed={id === shown} onClick={() => pick(id)} onPointerEnter={event => { if (event.pointerType === 'mouse') setShown(id); }}>
                <strong>{title}</strong>{text}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
