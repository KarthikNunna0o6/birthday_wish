import { Heart, Sparkles } from 'lucide-react';
import { useBirthdayMotion } from './birthday-motion';
import { useEffect, useRef, type CSSProperties } from 'react';

export function Petals() {
  return <svg className="petals" viewBox="0 0 420 760" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="petal"><stop stopColor="#fff2ee"/><stop offset=".53" stopColor="#f4b9c7"/><stop offset="1" stopColor="#c96080"/></radialGradient>
      <linearGradient id="leaf"><stop stopColor="#a2a284"/><stop offset="1" stopColor="#535e4c"/></linearGradient>
      <g id="bloom">
        {Array.from({length:9},(_,i)=><ellipse key={i} cx="0" cy="-22" rx="18" ry="28" transform={`rotate(${i*40})`} fill="url(#petal)" stroke="#b95a762e"/>)}
        {Array.from({length:7},(_,i)=><ellipse key={i} cx="0" cy="-12" rx="11" ry="17" transform={`rotate(${i*51+10})`} fill="url(#petal)" stroke="#b95a7644"/>)}
        <circle r="7" fill="#ac5166"/>
        {Array.from({length:12},(_,i)=><circle key={i} cx="0" cy="-6" r="1.45" transform={`rotate(${i*30})`} fill="#ecd29a"/>)}
      </g>
      <path id="sprig" d="M0 0 Q-20 -58 -65 -53 Q-61 -6 0 0Z" fill="url(#leaf)" stroke="#62725c"/>
    </defs>
    <g stroke="#788267" strokeWidth="2">
      <path d="M6 754Q194 530 158 145M7 752Q116 507 77 339M15 752Q183 633 274 436M14 743Q182 517 281 222M20 750Q90 408 37 251"/>
    </g>
    {[[93,563,14],[119,484,167],[161,337,-12],[154,412,150],[203,376,178],[217,523,160],[64,637,163],[52,438,-7],[124,641,177],[251,475,175],[135,559,160],[69,500,2]].map(([x,y,r],i)=><use key={i} href="#sprig" transform={`translate(${x} ${y}) rotate(${r}) scale(${i%2?.8:1})`}/>)}
    {[[156,155,1.12],[76,337,.83],[284,224,.84],[273,432,.65],[40,254,.56],[117,420,.50],[199,312,.42],[58,550,.58],[219,564,.36],[117,604,.38]].map(([x,y,s],i)=><use key={i} href="#bloom" transform={`translate(${x} ${y}) rotate(${i*23}) scale(${s})`}/>)}
    <path d="M46 671C-47 613 12 589 47 670C111 590 153 640 48 673Q106 695 123 754M46 670Q79 714 41 756" stroke="#a34d6f" strokeWidth="14" opacity=".75"/>
    <path d="M46 671C-47 613 12 589 47 670C111 590 153 640 48 673Q106 695 123 754M46 670Q79 714 41 756" stroke="#eab1c4" strokeWidth="5" opacity=".85"/>
  </svg>;
}

const heartPositions = [8, 16, 27, 39, 57, 68, 79, 91];
const heartDurations = [8.4, 11.2, 6.8, 10.6, 7.5, 11.8, 9.3, 8.8];
const heartDepths = [-22, 14, -9, 23, -15, 8, -28, 17];

export function FloatingHearts() {
  const layer = useRef<HTMLDivElement>(null);
  const {gentle}=useBirthdayMotion();

  useEffect(() => {
    const element = layer.current;
    if (!element||gentle) return;
    const desktopMotion = window.matchMedia('(hover: hover) and (pointer: fine)');
    let frame = 0;
    let offsetX = 0;
    let offsetY = 0;

    function update() {
      frame = 0;
      element?.style.setProperty('--heart-pointer-x', offsetX + 'px');
      element?.style.setProperty('--heart-pointer-y', offsetY + 'px');
    }

    function queueUpdate() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse') return;
      offsetX = (event.clientX / window.innerWidth - .5) * 9;
      offsetY = (event.clientY / window.innerHeight - .5) * 7;
      queueUpdate();
    }

    function reset() {
      offsetX = 0;
      offsetY = 0;
      queueUpdate();
    }

    function leave(event: PointerEvent) {
      if (!event.relatedTarget) reset();
    }

    function detach() {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerout', leave);
      window.removeEventListener('blur', reset);
      window.cancelAnimationFrame(frame);
      frame = 0;
      element?.style.removeProperty('--heart-pointer-x');
      element?.style.removeProperty('--heart-pointer-y');
    }

    function sync() {
      detach();
      if (!desktopMotion.matches) return;
      window.addEventListener('pointermove', move, {passive:true});
      window.addEventListener('pointerout', leave, {passive:true});
      window.addEventListener('blur', reset);
    }

    sync();
    if(desktopMotion.addEventListener) desktopMotion.addEventListener('change', sync);
    else desktopMotion.addListener(sync);
    return () => {
      detach();
      if(desktopMotion.removeEventListener) desktopMotion.removeEventListener('change', sync);
      else desktopMotion.removeListener(sync);
    };
  }, [gentle]);

  return <div ref={layer} className="floaters" aria-hidden="true">
    {heartPositions.map((x, i) => {
      const depth = heartDepths[i];
      const style = {
        left: x + '%',
        top: (12 + (i * 29) % 78) + '%',
        '--heart-duration': heartDurations[i] + 's',
        '--heart-delay': -(i * 1.3 + .4) + 's',
        '--heart-depth': depth + 'px',
        '--heart-scale': 1 + depth / 550,
        '--heart-opacity': .42 + depth / 460,
        '--heart-parallax': .88 + depth / 100,
        '--heart-drift': (i % 2 === 0 ? -1 : 1) * (3 + i % 3) + 'px',
      } as CSSProperties;
      return <span className="floater" key={x} style={style}><Heart size={11 + i % 4 * 5}/></span>;
    })}
  </div>;
}

export function Photo({src,label,priority=false}:{src:string|null;label:string;priority?:boolean}) {
  return src ? <img src={src} alt={label} loading={priority?'eager':'lazy'} decoding="async"/> : <div className="photo-placeholder"><Sparkles size={22}/><span>{label} placeholder</span></div>;
}
