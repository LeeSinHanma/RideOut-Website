import LivePhone from '../ride/LivePhone';
import home from '../assets/v38/screen_home.webp';
import plan from '../assets/v38/screen_plan.webp';
import ryder from '../assets/ryder/ready.webp';

const steps = [
  { title: 'Start a ride', text: 'Or join a friend’s ride with their code.', image: home, alt: 'RideOut home screen with Start a ride and Join buttons, and Practice with Ryder below' },
  { title: 'Pick the route', text: 'Set the start and destination, then compare routes, with or without tolls.', image: plan, alt: 'Route preview from SM Southmall to Tagaytay Picnic Grove with two routes to choose from' },
  { title: 'Share the code', text: 'Your group joins, and everyone is on the same map.' },
];

export default function GetStarted() {
  return (
    <section id="start" className="get-started">
      <div className="page-container">
        <div className="section-copy">
          <h2>Isang code lang, <span className="is-blue">sama-sama na.</span></h2>
          <p>Set it up at the meetup, before anyone starts their engine.</p>
        </div>
        <ol className="steps">
          {steps.map(step => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
              <div className="step-phone">
                {step.image
                  ? <div className="phone-frame"><div className="phone-screen"><img src={step.image} alt={step.alt} loading="lazy" decoding="async" width="720" height="1624" /></div></div>
                  : <LivePhone scene="lobby" label="RideOut lobby with the ride code TARA26 and four riders joining" />}
              </div>
            </li>
          ))}
        </ol>
        <div className="practice">
          <img src={ryder} alt="Ryder, a sloth in a motorcycle helmet" width="406" height="640" loading="lazy" decoding="async" />
          <div>
            <h3>First time? Practice with Ryder.</h3>
            <p>Ryder walks you through a pretend ride on the live map. No real ride starts, and nobody is notified.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
