export default function Faq({ onPrivacyClick }) {
  const questions = [
    ['Who is RideOut for?', 'Any group that travels together: motorcycle and scooter riders, cyclists and car convoys. If you ride with friends, it’s for you.'],
    ['Does everyone in the group need the app?', 'Yes. Each rider installs RideOut and joins with the ride code. They can sign in as a guest if they don’t want to make an account.'],
    ['Is it on iPhone?', 'Not yet. The iPhone version is in the works, and we plan to release it in 2027. For now, RideOut is for Android phones, through Google Play.'],
    ['Does it work without signal?', 'The live map needs internet and GPS. If you lose signal, RideOut saves your location updates and sends them when you’re back online, so your group may see you a little late.'],
    ['Who can see where I am?', <>RideOut shares your location during a ride so your group can see you, even when the app is in the background. Our <a href="/privacy" onClick={onPrivacyClick}>privacy policy</a> explains what is collected and how it’s used.</>],
    ['Can I try it without a group?', 'Yes. Practice with Ryder runs a pretend ride on the live map. No real ride starts and nobody is notified.'],
    ['Is it safe to use while riding?', 'Set up your ride before you leave and mount your phone where you can glance at it. Pull over whenever you need to use the screen.'],
  ];
  return (
    <section id="faq" className="faq">
      <div className="page-container">
        <div className="section-copy"><h2>Before you ride</h2></div>
        <div>{questions.map(([question, answer]) => (
          <details key={question}>
            <summary>{question}<span className="material-symbols-outlined" aria-hidden="true">expand_more</span></summary>
            <p>{answer}</p>
          </details>
        ))}</div>
      </div>
    </section>
  );
}
