import { useEffect, useRef, useState } from 'react';
import { wantsLessMotion } from '../hooks/useFeel';

const hop = [
  { transform: 'none' }, { transform: 'scale(1.06, .92)', offset: 0.15 }, { transform: 'translateY(-9%) rotate(-4deg)', offset: 0.42 },
  { transform: 'scale(1.05, .94)', offset: 0.72 }, { transform: 'none' },
];

/** Ryder, who hops and says one line when clicked. */
export default function Ryder({ src, alt, says, width, height }) {
  const image = useRef(null);
  const timers = useRef([]);
  const [talking, setTalking] = useState(false);
  const [words, setWords] = useState('');
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const greet = () => {
    if (!wantsLessMotion()) image.current.animate(hop, { duration: 620, easing: 'ease-out' });
    setTalking(true);
    setWords(says);
    timers.current.forEach(clearTimeout);
    // The words stay until the bubble has faded, or it would shrink around nothing.
    timers.current = [setTimeout(() => setTalking(false), 2600), setTimeout(() => setWords(''), 3000)];
  };

  return (
    <div className="ryder">
      <button type="button" onClick={greet} aria-label={`${alt}. Say hi to Ryder`}>
        <img ref={image} src={src} alt="" width={width} height={height} loading="lazy" decoding="async" />
      </button>
      <div className={talking ? 'ryder-says is-shown' : 'ryder-says'} role="status">{words}</div>
    </div>
  );
}
