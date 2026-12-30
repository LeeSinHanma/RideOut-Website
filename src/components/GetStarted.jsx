import { useEffect, useRef, useState } from 'react';
import LivePhone from '../ride/LivePhone';
import { useSeen, wantsLessMotion } from '../hooks/useFeel';
import RyderHand from '../ride/RyderHand';
import Ryder from './Ryder';
import home from '../assets/v38/screen_home.webp';
import plan from '../assets/v41/screen_plan.webp';
import ryder from '../assets/ryder/ready.webp';

// `tap` is where the app's own button sits on the picture.
const steps = [
  { title: 'Start a ride', text: 'Or join a friend’s ride with their code.', image: home, alt: 'RideOut home screen with Start a ride and Join buttons, and Practice with Ryder below', tap: ['33%', '66.4%'], press: 'Press Start a ride and go to step 2' },
  { title: 'Pick the route', text: 'Set the start and destination, then tap + to add a stop on the way. Take the tolls or skip them.', image: plan, alt: 'Route preview from SM Southmall to Tagaytay Picnic Grove with one stop at Nuvali', tap: ['65%', '94%'], press: 'Press Use This Route and go to step 3' },
  { title: 'Share the code', text: 'Your group joins, and everyone is on the same map.' },
];

export default function GetStarted() {
  const list = useRef(null);
  const timers = useRef([]);
  const [pressed, setPressed] = useState(-1);
  const [current, setCurrent] = useState(-1);
  // Each new number plays the riders joining again.
  const [joins, setJoins] = useState(0);
  useSeen(list);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Pressing a phone runs the route line to the next step, where that phone picks up.
  const press = i => {
    const [from, to] = [list.current.children[i], list.current.children[i + 1]];
    const still = wantsLessMotion();
    const wide = window.matchMedia('(min-width: 900px)').matches;
    timers.current.forEach(clearTimeout);
    setPressed(i);
    setCurrent(i);
    if (!still) from.animate([{ backgroundSize: wide ? '0% 100%' : '100% 0%' }, { backgroundSize: '100% 100%' }], { duration: 650, delay: 200, fill: 'backwards', easing: 'ease-in-out', pseudoElement: '::before' });
    timers.current = [
      setTimeout(() => setPressed(-1), 450),
      setTimeout(() => {
        setCurrent(i + 1);
        if (i + 1 === steps.length - 1) setJoins(n => n + 1);
        if (!wide) to.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'start' });
      }, still ? 0 : 800),
      setTimeout(() => setCurrent(-1), 3200),
    ];
  };

  return (
    <section id="start" className="get-started">
      <div className="page-container">
        <div className="section-copy">
          <h2>Isang code lang, <span className="is-blue">sama-sama na.</span></h2>
          <p>Set it up at the meetup, before anyone starts their engine.</p>
        </div>
        <ol ref={list} className="steps">
          {steps.map((step, i) => (
            <li key={step.title} data-current={i === current || undefined}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <div className="step-phone">
                {step.image
                  ? (
                    <button type="button" className="phone-frame" aria-label={step.press} aria-describedby={`step-${i}`} onClick={() => press(i)}>
                      <span className="phone-screen">
                        <img id={`step-${i}`} src={step.image} alt={step.alt} loading="lazy" decoding="async" width="720" height="1624" />
                        <RyderHand at={step.tap} state={pressed === i ? 'is-shown is-down' : ''} />
                      </span>
                    </button>
                  )
                  : <LivePhone scene="lobby" run={joins} onTap={() => setJoins(n => n + 1)} label="RideOut lobby with the ride code TARA26 and four riders joining" />}
              </div>
            </li>
          ))}
        </ol>
        <div className="practice">
          <Ryder src={ryder} alt="Ryder, a sloth in a motorcycle helmet" says="Tara, practice muna tayo!" width="406" height="640" />
          <div>
            <h3>First time? Practice with Ryder.</h3>
            <p>Ryder walks you through a pretend ride on the live map. No real ride starts, and nobody is notified.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
