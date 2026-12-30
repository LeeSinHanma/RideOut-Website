import hand from '../assets/ryder/hand.svg';

/** Ryder's gloved hand, with its fingertip at `at`: the left and top of the spot it presses on a phone's screen. */
export default function RyderHand({ at: [left, top], state = '' }) {
  return <span className={`phone-hand ${state}`} style={{ left, top }}><img src={hand} alt="" /></span>;
}
