'use client';
import { useCallback,useEffect,useRef,useState } from 'react';
import { useRouter } from 'next/navigation';
import { Delete, Heart, KeyRound, Sparkle } from 'lucide-react';
import { FloatingHearts, Petals } from './art';
import confetti from 'canvas-confetti';
import { useBirthdayMotion } from './birthday-motion';

const wrong = ["Oops! That's not the key to my heart.","Wrong password, Miss Cutie!","Think again, birthday girl!","Nice try, beautiful!"];
export default function LockScreen() {
  const [pin,setPin]=useState('');
  const [status,setStatus]=useState('');
  const [unlocked,setUnlocked]=useState(false);
  const [pending,setPending]=useState(false);
  const code=useRef('');
  const busy=useRef(false);
  const router=useRouter();
  const {gentle}=useBirthdayMotion();
  const press=useCallback(async (key:string)=>{
    if(busy.current) return;
    if(key==='Backspace') code.current=code.current.slice(0,-1);
    else code.current+=key;
    const value=code.current;
    setPin(value);
    setStatus('');
    if(value.length!==4) return;
    busy.current=true;
    setPending(true);
    try {
      const response=await fetch('/api/unlock',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({pin:value})});
      if(response.ok) {
        setUnlocked(true);
        setStatus('Access granted to my favourite person.');
        if(!gentle) confetti({particleCount:65,spread:80,origin:{y:.42},colors:['#e89ba7','#f8c8dc','#f4cf90']});
        setTimeout(()=>router.replace('/birthday'),850);
        return;
      }
      setStatus(response.status===429?'Too many tries. Try again in a little while.':response.status===401?wrong[Math.floor(Math.random()*wrong.length)]:'The surprise is taking a moment. Try again soon.');
    } catch {
      setStatus('The surprise is taking a moment. Try again soon.');
    }
    busy.current=false;
    code.current='';
    setPin('');
    setPending(false);
  },[router,gentle]);
  useEffect(()=>{
    const handler=(event:KeyboardEvent)=>{
      if(event.altKey||event.ctrlKey||event.metaKey) return;
      if(/^[0-9]$/.test(event.key)||event.key==='Backspace') {event.preventDefault();void press(event.key);}
    };
    window.addEventListener('keydown',handler);
    return ()=>window.removeEventListener('keydown',handler);
  },[press]);
  return <main className="lock-stage">
    <div className="stage-frame" aria-hidden="true"/><FloatingHearts/>
    <div className="garden-left"><Petals/></div>
    <aside className="dedication">
      <div className="gift-brand"><Heart size={15}/> A BIRTHDAY SURPRISE</div>
      <div className="dedication-title">A little gift,<br/><em>with love.</em></div>
    </aside>
    <section className="lock-card" aria-labelledby="lock-title">
      <div className={'lock-emblem '+(unlocked?'unlocked':'')} aria-hidden="true">
        <svg viewBox="0 0 110 112"><defs><linearGradient id="metal" x2=".75" y2="1"><stop stopColor="#ffeac0"/><stop offset=".55" stopColor="#d49658"/><stop offset="1" stopColor="#9f6536"/></linearGradient><linearGradient id="heart-pink" x2=".75" y2="1"><stop stopColor="#f5c4cf"/><stop offset=".55" stopColor="#cf7391"/><stop offset="1" stopColor="#a84968"/></linearGradient></defs>
        <path className="shackle" d="M36 49V31a19 19 0 0 1 38 0v18" fill="none" stroke="url(#metal)" strokeWidth="9"/>
        <path d="M55 102C42 93 16 76 16 56c0-20 24-27 39-10 15-17 39-10 39 10 0 20-26 37-39 46Z" fill="url(#heart-pink)" stroke="#a24e6c" strokeWidth="1.5"/>
        <path d="M31 51c-7 6-6 13-3 19" fill="none" stroke="#ffe7ef" strokeWidth="3" strokeLinecap="round" opacity=".6"/>
        <path d="M55 57a6 6 0 0 0-3 11l-2 9h10l-2-9a6 6 0 0 0-3-11Z" fill="#6d3048"/>
        </svg><Sparkle className="lock-spark left" size={14}/><Sparkle className="lock-spark right" size={20}/>
      </div>
      <div className="eyebrow lock-label"><KeyRound size={13}/> THE SECRET CODE</div>
      <h1 id="lock-title">Unlock my <em>heart.</em></h1>
      <p>Hello, beautiful! A little surprise is waiting for you.</p>
      <p className="lock-instruction">Enter the secret code to unlock something special.</p>
      <div className="pin-dots" aria-label={pin.length+' of 4 digits entered'}>{[0,1,2,3].map(i=><span key={i} className={i<pin.length?'filled':''}/>)}</div>
      <div className="keypad">{['1','2','3','4','5','6','7','8','9','','0','Backspace'].map(key=>key?<button disabled={pending} key={key} onClick={()=>void press(key)} aria-label={key==='Backspace'?'Delete digit':key}>{key==='Backspace'?<Delete size={19}/>:key}</button>:<span key="empty"/>)}</div>
      <p className="lock-status" role="status">{status}</p>
    </section>
    <span aria-hidden="true" className="stage-mark"><Heart size={15} fill="currentColor"/></span>
  </main>;
}
