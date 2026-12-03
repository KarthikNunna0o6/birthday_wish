'use client';

import { useEffect, useRef } from 'react';
import { useBirthdayMotion } from './birthday-motion';

const directions = [[1,0],[-1,0],[0,-1],[0,1],[1,-1],[-1,1],[1,1],[-1,-1]];
const tones = ['#eca0b8','#f6b9c9','#e690ae','#f4b3aa'];
const petalCount = 26;
const edge = 100;
const seed = (index:number, salt:number) => {
  const fraction = Math.sin((index + 1) * 71.39 + (salt + 1) * 39.17) * 43758.5453;
  return fraction - Math.floor(fraction);
};

export function WindPetals() {
  const layer = useRef<HTMLDivElement>(null);
  const {gentle,ready}=useBirthdayMotion();

  useEffect(() => {
    const element = layer.current;
    if (!element||!ready||gentle) return;
    const petals = Array.from(element.querySelectorAll<HTMLElement>('.wind-petal'));
    const supportsDepth = typeof CSS !== 'undefined' && CSS.supports('perspective','1px') && CSS.supports('transform-style','preserve-3d');
    const lowCapacity = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4;
    const compact = window.matchMedia('(max-width: 720px)');
    const flights = petals.map((_, index) => ({
      progress:seed(index,0),
      trip:0,
      duration:19 + seed(index,1) * 14,
      depth:seed(index,2),
      phase:seed(index,3) * Math.PI * 2,
      spin:.9 + seed(index,4) * 1.45,
    }));
    let width = window.innerWidth;
    let height = window.innerHeight;
    let last = 0;
    let elapsed = 0;
    let frame = 0;

    function resize() {
      width = window.innerWidth;
      height = window.innerHeight;
    }

    function animate(now:number) {
      const seconds = last ? Math.min((now - last) / 1000, .05) : 0;
      last = now;
      elapsed += seconds;
      const count = compact.matches ? (lowCapacity ? 10 : 13) : (lowCapacity ? 18 : petalCount);
      const shorterSide = Math.min(width,height);
      for (let i = 0; i < count; i++) {
        const flight = flights[i];
        flight.progress += seconds / flight.duration;
        if (flight.progress >= 1) {
          flight.progress -= 1;
          flight.trip++;
          flight.duration = 19 + seed(i,flight.trip + 10) * 14;
        }
        const [dx,dy] = directions[(i + flight.trip * 3) % directions.length];
        const t = flight.progress;
        const lane = seed(i,flight.trip + 6);
        const envelope = Math.sin(Math.PI * t);
        const phase = flight.phase + t * (i % 4 === 0 ? 19 : 11);
        const curl = shorterSide * (i % 4 === 0 ? .17 : .08) * envelope;
        const across = Math.sin(phase) * curl;
        const along = Math.cos(phase) * curl * .8;
        const x = (dx ? (dx > 0 ? t : 1 - t) * (width + 2 * edge) - edge : width * lane)
          + dy * across + dx * along;
        const y = (dy ? (dy > 0 ? t : 1 - t) * (height + 2 * edge) - edge : height * lane)
          - dx * across + dy * along;
        const depth = flight.depth + .15 * Math.sin(phase * .74);
        const flutter = flight.phase + elapsed * flight.spin;
        const center = Math.max(0,1 - Math.abs(x / width - .5) * 2);
        const petal = petals[i];
        petal.style.transform = supportsDepth ? `translate3d(${x}px,${y}px,${-85 + depth * 125}px) rotateX(${Math.sin(flutter) * 56}deg) rotateY(${Math.cos(flutter * .74) * 62}deg) rotateZ(${35 * Math.sin(phase) + flutter * 24}deg) scale(${.52 + depth * .56})`
          : `translate(${x}px,${y}px) rotate(${35 * Math.sin(phase) + flutter * 24}deg) scale(${.52 + depth * .56})`;
        petal.style.opacity = String(.64 + depth * .22 - center * .18);
      }
      frame = window.requestAnimationFrame(animate);
    }

    function sync() {
      window.cancelAnimationFrame(frame);
      last = 0;
      if (!document.hidden) frame = window.requestAnimationFrame(animate);
    }

    window.addEventListener('resize',resize,{passive:true});
    document.addEventListener('visibilitychange',sync);
    sync();
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('resize',resize);
      document.removeEventListener('visibilitychange',sync);
    };
  }, [gentle,ready]);

  return <div className="wind-petals" ref={layer} aria-hidden="true">
    <svg className="wind-petal-defs" width="0" height="0">
      <defs>
        <path id="wind-petal-shape" d="M12 28C10 24 2 21 2 13 1 7 5 3 11 3 16 3 21 0 26 4 32 8 28 15 23 20 19 24 14 25 12 28Z"/>
        <linearGradient id="wind-petal-light" x1="0" x2=".85" y1="0" y2="1" gradientUnits="objectBoundingBox">
          <stop stopColor="#fff3f0" stopOpacity=".9"/>
          <stop offset=".41" stopColor="#fff0e9" stopOpacity=".19"/>
          <stop offset=".85" stopColor="#b74573" stopOpacity=".35"/>
          <stop offset="1" stopColor="#992d59" stopOpacity=".58"/>
        </linearGradient>
      </defs>
    </svg>
    {Array.from({length:petalCount},(_,i)=>(
      <span className="wind-petal" key={i} style={{color:tones[i % tones.length]}}>
        <svg viewBox="0 0 32 30" width="29" height="27" fill="none">
          <use href="#wind-petal-shape" fill="currentColor"/>
          <use href="#wind-petal-shape" fill="url(#wind-petal-light)"/>
          <path d="M15 25c-3-5-7-7-9-12m10 11c1-6 6-8 9-13M15 22c-1-5-3-8-4-11" stroke="#fff2e9" strokeOpacity=".43" strokeWidth=".46" strokeLinecap="round"/>
          <path d="M4 9c1.5-4 7-5.5 11-2" stroke="#fff8f5" strokeOpacity=".65" strokeWidth=".7" strokeLinecap="round"/>
        </svg>
      </span>
    ))}
  </div>;
}
