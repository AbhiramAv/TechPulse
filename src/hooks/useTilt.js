import { useEffect } from 'react';

export function useTilt(ref) {
  useEffect(() => {
    const card = ref.current;
    if (!card) return;

    let targetRX = 0, targetRY = 0;
    let currentRX = 0, currentRY = 0;
    let hovering = false;
    let raf = null;

    function tick() {
      const lerpF = hovering ? 0.12 : 0.08;
      currentRX += (targetRX - currentRX) * lerpF;
      currentRY += (targetRY - currentRY) * lerpF;
      const done = Math.abs(targetRX - currentRX) < 0.01
                && Math.abs(targetRY - currentRY) < 0.01;
      if (done) {
        card.style.transform = hovering
          ? `perspective(900px) rotateX(${targetRX}deg) rotateY(${targetRY}deg) scale(1.018)`
          : '';
        raf = null;
      } else {
        card.style.transform = `perspective(900px) rotateX(${currentRX}deg) rotateY(${currentRY}deg) scale(${hovering ? 1.018 : 1})`;
        raf = requestAnimationFrame(tick);
      }
    }

    function onEnter() { hovering = true; }

    function onMove(e) {
      const r = card.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      targetRX = -((y / r.height - 0.5) * 2) * 9;
      targetRY =  ((x / r.width  - 0.5) * 2) * 9;
      card.style.setProperty('--sx', `${(x / r.width)  * 100}%`);
      card.style.setProperty('--sy', `${(y / r.height) * 100}%`);
      if (!raf) tick();
    }

    function onLeave() {
      hovering = false;
      targetRX = 0; targetRY = 0;
      if (!raf) tick();
    }

    card.addEventListener('mouseenter', onEnter);
    card.addEventListener('mousemove', onMove);
    card.addEventListener('mouseleave', onLeave);

    return () => {
      card.removeEventListener('mouseenter', onEnter);
      card.removeEventListener('mousemove', onMove);
      card.removeEventListener('mouseleave', onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [ref]);
}
