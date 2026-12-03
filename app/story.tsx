'use client';

import { useEffect,useLayoutEffect,useRef,useState } from 'react';
import type { CSSProperties } from 'react';
import { AnimatePresence,motion } from 'motion/react';
import { Camera, ChevronLeft, ChevronRight, Heart, Music2, Pause, Play, Sparkles, Volume2, VolumeX } from 'lucide-react';
import confetti from 'canvas-confetti';
import { useBirthdayMotion } from './birthday-motion';
import type { Birthday } from '@/lib/birthday';
import { FloatingHearts, Petals, Photo } from './art';

type Props={config:Birthday;initial:number;photos:(string|null)[];portrait:string|null;beach:string|null;finalePhoto:string|null;music:string;temporaryMusic:boolean};

function celebrate(finale=false) {
  const palette=['#e89ba7','#f8c8dc','#edc27d','#e8ddf8'];
  [0.25,0.75].forEach((x,i)=>confetti({
    particleCount:finale?75:32,spread:finale?120:68,startVelocity:finale?33:22,
    origin:{x,y:finale?.36+i*.16:.65},colors:palette,
  }));
}

export default function Story(props:Props) {
  const {config:c,initial,music}=props;
  const [index,setIndex]=useState(initial);
  const [visibleIndex,setVisibleIndex]=useState(initial);
  const [round,setRound]=useState(0);
  const [playing,setPlaying]=useState(false);
  const [muted,setMuted]=useState(false);
  const [volume,setVolume]=useState(c.music.volume);
  const [soundPanel,setSoundPanel]=useState(false);
  const [audioError,setAudioError]=useState(false);
  const player=useRef<HTMLAudioElement>(null);
  const chapter=useRef<HTMLElement>(null);
  const previousVisible=useRef(initial);
  useEffect(()=>{
    function pop() {
      const path=window.location.pathname.split('/').filter(Boolean)[0];
      setIndex(Math.max(0,c.chapters.indexOf(path)));
    }
    window.addEventListener('popstate',pop);
    return ()=>window.removeEventListener('popstate',pop);
  },[c.chapters]);
  useLayoutEffect(()=>{
    if(previousVisible.current===visibleIndex) return;
    previousVisible.current=visibleIndex;
    window.scrollTo(0,0);
    chapter.current?.focus({preventScroll:true});
  },[visibleIndex]);
  useEffect(()=>{
    if(player.current) player.current.volume=volume;
  },[volume]);
  function go(next:number) {
    if(next<0||next>=c.chapters.length) return;
    window.history.pushState(null,'','/'+c.chapters[next]);
    setIndex(next);
  }
  async function toggleMusic() {
    const audio=player.current;
    if(!audio) return;
    setAudioError(false);
    if(!audio.paused) audio.pause();
    else {
      try {await audio.play();}
      catch {setAudioError(true);setSoundPanel(true);}
    }
  }
  function chime() {
    if(!playing||muted||volume===0) return;
    const context=new AudioContext();
    if(context.state==='suspended') void context.resume();
    [523.25,659.25,783.99].forEach((note,i)=>{
      const start=context.currentTime+i*.08;
      const bell=context.createOscillator();
      const gain=context.createGain();
      bell.type='sine';
      bell.frequency.value=note;
      gain.gain.setValueAtTime(volume*.09,start);
      gain.gain.exponentialRampToValueAtTime(.001,start+.34);
      bell.connect(gain).connect(context.destination);
      bell.start(start);
      bell.stop(start+.35);
      if(i===2) bell.onended=()=>void context.close();
    });
  }
  const theme={...Object.fromEntries(Object.entries(c.theme).map(([key,value])=>['--'+key,value]))} as CSSProperties;
  return <div className={'story-shell '+c.chapters[visibleIndex]} style={theme}>
    <audio ref={player} src={music} preload="none" loop muted={muted} onPlay={()=>setPlaying(true)} onPause={()=>setPlaying(false)} onError={()=>setAudioError(true)}/>
    <FloatingHearts/>
    {(visibleIndex===0||visibleIndex===3)&&<div className="chapter-flowers"><Petals/></div>}
    <header className="story-header"><span className="story-brand"><Heart size={17} fill="currentColor"/> Dear {c.nickname}, <em>With Love</em></span><time dateTime={c.celebrationDate}>{new Intl.DateTimeFormat('en-GB',{dateStyle:'long',timeZone:'UTC'}).format(new Date(c.celebrationDate))}</time></header>
    <main className="chapter-main" ref={chapter} tabIndex={-1} aria-label={c.titles[visibleIndex]}>
      <AnimatePresence mode="wait">
        <motion.section className="chapter-body" key={index+'-'+round} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-8}} transition={{duration:.27}}>
          <Chapter {...props} index={index} onEnter={setVisibleIndex} next={()=>go(index+1)} restart={()=>{setRound(round+1);go(0);}} chime={chime}/>
        </motion.section>
      </AnimatePresence>
    </main>
    <footer className="story-footer">
      <button className="nav-button" onClick={()=>go(index-1)} disabled={index===0}><ChevronLeft size={18}/> Previous</button>
      <nav className="progress" aria-label="Chapter progress">{c.chapters.map((slug,i)=><button key={slug} aria-label={c.titles[i]} aria-current={i===index?'step':undefined} onClick={()=>go(i)}><Heart size={12} fill={i<=index?'currentColor':'none'}/></button>)}</nav>
      <button className="nav-button next" onClick={()=>go(index+1)} disabled={index===c.chapters.length-1}>Next <ChevronRight size={18}/></button>
    </footer>
    <div className="music-controls">
      {soundPanel&&<div className="sound-panel"><strong>{c.music.name}</strong>{props.temporaryMusic&&<p className="track-note">Temporary instrumental</p>}<label>Volume <input type="range" min="0" max="1" step=".01" value={volume} onChange={e=>setVolume(Number(e.target.value))}/></label><button className="mini" onClick={()=>setMuted(!muted)}>{muted?<VolumeX size={17}/>:<Volume2 size={17}/>} {muted?'Unmute':'Mute'}</button>{audioError&&<p role="status">Music is unavailable right now.</p>}</div>}
      <button className="sound-button" aria-label={playing?'Pause music':'Play music'} onClick={()=>void toggleMusic()}>{playing?<Pause size={17}/>:<Play size={17}/>}</button>
      <button className="sound-button" aria-label="Music settings" aria-expanded={soundPanel} onClick={()=>setSoundPanel(!soundPanel)}><Music2 size={17}/></button>
    </div>
  </div>;
}

function Chapter({index,config:c,photos,portrait,beach,finalePhoto,next,restart,chime,onEnter}:Props&{index:number;onEnter:(index:number)=>void;next:()=>void;restart:()=>void;chime:()=>void}) {
  useLayoutEffect(()=>onEnter(index),[index,onEnter]);
  const {gentle,ready}=useBirthdayMotion();
  const [revealed,setRevealed]=useState(false);
  const [opening,setOpening]=useState(false);
  useEffect(()=>{
    if(!opening) return;
    const timer=window.setTimeout(()=>setRevealed(true),330);
    return ()=>clearTimeout(timer);
  },[opening]);
  const [flipped,setFlipped]=useState<number[]>([]);
  const [activePhoto,setActivePhoto]=useState<number|null>(null);
  useEffect(()=>{
    if(!ready||gentle) return;
    if(index===0) {celebrate();return;}
    if(index!==9) return;
    celebrate(true);
    const fireworks=window.setInterval(()=>celebrate(true),2300);
    const stop=window.setTimeout(()=>clearInterval(fireworks),7200);
    return ()=>{clearInterval(fireworks);clearTimeout(stop);};
  },[index,gentle,ready]);
  function reveal(sound=false) {
    setRevealed(true);
    if(!gentle) celebrate();
    if(sound) chime();
  }
  const finaleImage = finalePhoto ?? photos.find(Boolean) ?? portrait;
  const photoLabel=(i:number)=>c.captions[i] ?? 'Another favourite moment.';
  switch(index) {
    case 0:return <div className="welcome-grid">
      <div className="welcome-copy"><span className="eyebrow"><Sparkles size={15}/> Happy birthday, {c.name}</span><h1>{c.welcome[0]}</h1><p className="hand">{c.welcome[1]}</p><p className="news">{c.welcome[2]}</p><button className="primary" onClick={next}>Your surprise has just begun.</button></div>
      <div className="portrait-wrap"><div className="balloons" aria-hidden="true"><i/><i/><i/></div><figure className="polaroid hero-photo"><Photo src={portrait} label="Birthday photograph" priority/><figcaption>{c.nickname} at {c.age} <Heart size={16}/></figcaption></figure></div>
    </div>;
    case 1:return <><h1>{c.giftHeading}</h1>
      <div className={'gift-scene '+(revealed?'gift-revealed':'')}>
        <div className="gift-card-slot" aria-hidden={!revealed}>
          <p className="note hand gift-card">{c.gift}</p>
          <span className="gift-shimmer" aria-hidden="true">
            <Heart size={13}/><Sparkles size={15}/><Heart size={10}/>
          </span>
        </div>
        <button className={'gift-box art-button '+(revealed?'opened':'')} aria-label="Open the gift" disabled={revealed} onClick={()=>reveal()}>
          <span className="gift-opening"/>
          <span className="gift-base"/>
          <span className="gift-lid"><i/><b/></span>
          <Heart className="gift-heart" fill="currentColor" size={65}/>
        </button>
      </div>
      {revealed?<button className="primary gift-next" onClick={next}>There’s more!</button>:<p className="tap-note">Tap the ribbon to open</p>}</>;
    case 2:return <><p className="hand lead">{c.wishLead}</p><h1>Make a wish!</h1>
      <div className={'cake '+(revealed?'candles-out':'')} aria-hidden="true">
        <div className="candles">
          {[0,1,2,3,4].map(i=>(
            <div className="candle" key={i}>
              <span className="candle-wick"/>
              <span className="candle-flame"><span/></span>
              <svg className="candle-smoke" viewBox="0 0 32 46" fill="none">
                <path d="M16 44c-9-10 10-12 5-22S4 14 12 3"/>
                <path d="M16 43c2-7 13-13 7-21S9 14 15 4"/>
              </svg>
            </div>
          ))}
        </div>
        <div className="cake-tier top-tier"/>
        <div className="cake-tier bottom-tier"/>
        <div className="cake-stand"/>
      </div>
      {revealed?<div role="status"><p className="hand">{c.wish[0]}</p><p>{c.wish[1]}</p></div>:<button className="primary" onClick={()=>reveal(true)}>Blow out the candles</button>}</>;
    case 3:return <><h1>My Favourite Gallery</h1><div className="gallery">{photos.map((src,i)=><button className="polaroid" key={i} onClick={()=>setActivePhoto(i)} aria-label={'View photo '+(i+1)}><Photo src={src} label={src ? photoLabel(i) : 'Photo '+(i+1)}/><span>{photoLabel(i)}</span></button>)}</div>
      {activePhoto!==null&&<Lightbox photos={photos} current={activePhoto} change={setActivePhoto} label={photoLabel}/>}</>;
    case 4:return <div className="memory-grid"><div className="memory-copy"><p className="hand lead">{c.memory.heading}</p><h1>{c.memory.place}</h1>{c.memory.paragraphs.map((p,i)=><motion.p key={p} initial={{opacity:0}} animate={{opacity:1}} transition={{delay:i*.22,duration:.45}}>{p}</motion.p>)}</div><div className="memory-art"><div className="sun"/><div className="sea"/><figure className="polaroid"><Photo src={beach} label="Antharvedhi photograph"/><figcaption>Antharvedhi</figcaption></figure></div></div>;
    case 5:return <><h1>The Smile Department</h1><Games copy={c.games}/></>;
    case 6:return <><h1>Reasons you are special</h1><div className="reasons">{c.reasons.map((reason,i)=>{
      const open=flipped.includes(i);
      return <button className={'reason '+(open?'flipped':'')} aria-pressed={open} aria-label={open?reason:'Reveal reason '+(i+1)} key={reason} onClick={()=>setFlipped(open?flipped.filter(value=>value!==i):[...flipped,i])}><span className="reason-inner"><span className="reason-front"><Heart size={27}/><span>Open me</span></span><span className="reason-back">{reason}</span></span></button>;
    })}</div></>;
    case 7:return <><h1>A letter for you</h1>{revealed?<article className="letter-paper">{c.letter.map(p=><p key={p}>{p}</p>)}</article>:<><button className={'envelope art-button '+(opening?'opening':'')} aria-label="Open the envelope" disabled={opening} onClick={()=>{if(gentle)setRevealed(true);else setOpening(true);}}><Heart size={37} fill="currentColor"/></button><button className="primary" onClick={()=>setRevealed(true)}>Read the full letter</button></>}</>;
    case 8:return <div className="promise-copy"><Heart size={55} strokeWidth={1}/><h1>A little promise</h1><p className="hand">{c.promise[0]}</p><p className="hand">{c.promise[1]}</p><button className="primary" onClick={next}>One last surprise…</button></div>;
    case 9:return <div className="finale-copy">
      <Sparkles size={32}/><h1>{c.finale[0]}</h1><p>{c.finale[1]}</p>
      <figure className="polaroid finale-photo">
        {finaleImage?<button className="finale-photo-button" aria-label="Enlarge finale photo" onClick={()=>setActivePhoto(0)}>
          <Photo src={finaleImage} label="Finale photograph"/>
        </button>:<Photo src={null} label="Finale photograph"/>}
        <figcaption>Dear {c.nickname} <Heart size={14}/></figcaption>
      </figure>
      {activePhoto!==null&&finaleImage&&<Lightbox photos={[finaleImage]} current={0} change={setActivePhoto} label={()=>'Finale photograph'}/>}
      <p>{c.finale[2]}</p><p className="hand">{c.finale[3]}</p><button className="primary" onClick={restart}>Relive Your Surprise</button>
    </div>;
  }
}

function Lightbox({photos,current,change,label}:{photos:(string|null)[];current:number;change:(i:number|null)=>void;label:(i:number)=>string}) {
  const dialog=useRef<HTMLDialogElement>(null);
  useEffect(()=>{dialog.current?.showModal();},[]);
  const canBrowse = photos.length > 1;
  function move(step:number) {if(canBrowse) change((current+step+photos.length)%photos.length);}
  return <dialog ref={dialog} className={canBrowse?"lightbox":"lightbox lightbox-single"} aria-label={label(current)} onCancel={event=>{event.preventDefault();change(null);}} onClick={e=>{if(e.target===dialog.current)change(null);}} onKeyDown={e=>{if(e.key==='ArrowLeft')move(-1);if(e.key==='ArrowRight')move(1);}}>
    <div className="lightbox-content"><button className="mini close-photo" onClick={()=>change(null)}>Close</button><Photo src={photos[current]} key={current} label={photos[current] ? label(current) : 'Photo '+(current+1)} priority/>{canBrowse&&<div className="lightbox-caption"><button className="mini" onClick={()=>move(-1)} aria-label="Previous photo"><ChevronLeft size={19}/></button><span><Camera size={16}/> {label(current)}</span><button className="mini" onClick={()=>move(1)} aria-label="Next photo"><ChevronRight size={19}/></button></div>}</div>
  </dialog>;
}

function Games({copy}:{copy:Birthday['games']}) {
  const {gentle}=useBirthdayMotion();
  const [running,setRunning]=useState(false);
  const [cuteness,setCuteness]=useState(0);
  const [answer,setAnswer]=useState<number|null>(null);
  const [caught,setCaught]=useState(0);
  useEffect(()=>{
    if(!running) return;
    const start=performance.now();
    let frame=0;
    function tick(now:number) {
      const elapsed=now-start;
      const value=elapsed<=600?Math.round(elapsed/6):Math.min(999,100+Math.round((elapsed-600)*.7));
      setCuteness(value);
      if(value<999) frame=requestAnimationFrame(tick);
      else setRunning(false);
    }
    frame=requestAnimationFrame(tick);
    return ()=>cancelAnimationFrame(frame);
  },[running]);
  const options=['Very cute','Extremely cute','Illegally cute'];
  const answers=copy.answers;
  return <div className="games">
    <section><h2>Official Cuteness Test</h2><div className="meter" role="progressbar" aria-label="Cuteness" aria-valuemin={0} aria-valuemax={999} aria-valuenow={cuteness}><span style={{width:Math.min(100,cuteness)+'%'}}/></div><b>{cuteness}%</b><button className="mini" disabled={running} onClick={()=>{setCuteness(0);setRunning(true);}}>Run the test</button>{cuteness===999&&<p role="status">ERROR: Too much cuteness detected!</p>}</section>
    <section><h2>How cute are you?</h2><div className="answers">{options.map((label,i)=><button className="mini" key={label} aria-pressed={answer===i} onClick={()=>setAnswer(i)}>{label}</button>)}</div>{answer!==null&&<p role="status">{answers[answer]}</p>}</section>
    <section><h2>Catch My Hearts</h2><p aria-live="polite">{caught} of 10 hearts</p>{caught===10?<><p role="status">{copy.hearts}</p><button className="mini" onClick={()=>setCaught(0)}>Play again</button></>:<div className="heart-field"><button aria-label="Catch a heart" className="catch-heart" style={{left:(6+(caught*37)%68)+'%',top:(8+(caught*23)%47)+'%'}} onClick={()=>{setCaught(caught+1);if(caught===9&&!gentle)celebrate();}}><Heart size={33} fill="currentColor"/></button></div>}</section>
  </div>;
}
