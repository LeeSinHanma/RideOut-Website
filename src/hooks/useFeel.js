import { useEffect } from 'react';

export const wantsLessMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Every phone on the page leans toward the mouse. Touch screens and reduced motion leave them flat. */
export function usePhoneTilt() {
  useEffect(() => {
    const root = document.documentElement;
    let phone;
    const rest = () => {
      phone?.style.removeProperty('--tilt-x');
      phone?.style.removeProperty('--tilt-y');
      phone = undefined;
    };
    const move = event => {
      const over = event.pointerType === 'mouse' && !wantsLessMotion() ? event.target.closest('.phone-frame') : null;
      if (over !== phone) rest();
      if (!over) return;
      phone = over;
      const box = over.getBoundingClientRect();
      phone.style.setProperty('--tilt-x', `${(0.5 - (event.clientY - box.top) / box.height) * 7}deg`);
      phone.style.setProperty('--tilt-y', `${((event.clientX - box.left) / box.width - 0.5) * 10}deg`);
    };
    root.addEventListener('pointermove', move);
    root.addEventListener('pointerleave', rest);
    return () => {
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', rest);
    };
  }, []);
}

/** Marks `ref` with data-seen once its top is well onto the screen, however tall it is, so its entrance can play. */
export function useSeen(ref) {
  useEffect(() => {
    const element = ref.current;
    const view = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      element.dataset.seen = '';
      view.disconnect();
    }, { rootMargin: '0px 0px -25% 0px' });
    view.observe(element);
    return () => view.disconnect();
  }, [ref]);
}
