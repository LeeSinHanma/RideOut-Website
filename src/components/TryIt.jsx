import { useCallback, useRef, useState } from 'react';
import LivePhone from '../ride/LivePhone';

const moments = [
  { id: 'behind', title: 'Someone falls behind', color: 'amber', text: 'When a rider drops outside the group’s circle, you get an alert with their name and how far back they are.', sound: ['/audio/separation-alert.mp3', 'Hear the alert'] },
  { id: 'gas', button: 'radio', title: 'Someone needs gas', color: 'amber', text: 'Open the radio, tap Gas Stop, and the whole group knows. There are buttons for hazards, regrouping, rest stops and heavy rain too.' },
  { id: 'hungry', title: 'Someone gets hungry', color: 'amber', text: 'Anyone can hold the map to ask for a stop. When the Ride Master approves, the whole group is rerouted there.' },
  { id: 'sos', button: 'sos', title: 'Someone gets a flat', color: 'red', text: 'Send an SOS or breakdown alert. Your group sees what’s wrong and exactly where you are.', sound: ['/audio/sos-alert.mp3', 'Hear the SOS siren'] },
  { id: 'arrived', title: 'Everyone arrives', color: 'green', text: 'RideOut checks riders in as they reach the destination, so you know kumpleto kayo.' },
];

function SoundButton({ src, label }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    if (playing) audio.current.pause();
    else { audio.current.currentTime = 0; audio.current.play().catch(() => setPlaying(false)); }
  };
  return (
    <button type="button" className={playing ? 'text-link is-playing' : 'text-link'} onClick={toggle}>
      <span className="material-symbols-outlined" aria-hidden="true">{playing ? 'stop' : 'volume_up'}</span>{playing ? 'Stop' : label}
      <audio ref={audio} src={src} preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)} />
    </button>
  );
}

export default function TryIt() {
  const [index, setIndex] = useState(0);
  const [run, setRun] = useState(0);
  // The phone moves through the moments by itself until someone picks one.
  const [picked, setPicked] = useState(false);
  const next = useCallback(() => setIndex(i => (i + 1) % moments.length), []);
  const pick = i => { setPicked(true); setIndex(i); setRun(n => n + 1); };
  const moment = moments[index];

  return (
    <section id="try-it" className="try-it">
      <div className="page-container">
        <div className="section-copy">
          <h2>May nahuhuli? <span className="is-amber">Alam mo agad.</span></h2>
          <p>Pick a moment, or press the SOS and radio buttons on the phone, and see what your group sees.</p>
        </div>
        <div className="moments" role="group" aria-label="Moments from a ride">
          {moments.map((item, i) => (
            <div key={item.id} className="moment" data-color={item.color} data-active={i === index}>
              <button type="button" aria-pressed={i === index} onClick={() => pick(i)}>{item.title}</button>
              <div className="moment-more" inert={i !== index}>
                <div>
                  <p>{item.text}</p>
                  {item.sound && <SoundButton src={item.sound[0]} label={item.sound[1]} />}
                </div>
              </div>
            </div>
          ))}
        </div>
        <LivePhone scene={moment.id} run={run} onEnd={picked ? undefined : next} hint={!picked}
          onTap={() => pick((index + 1) % moments.length)} onButton={name => pick(moments.findIndex(item => item.button === name))}
          label={`RideOut’s live map. ${moment.title}: ${moment.text}`} />
      </div>
    </section>
  );
}
