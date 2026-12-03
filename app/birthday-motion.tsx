'use client';

import {createContext,useContext,useEffect,useState} from 'react';
import type {ReactNode} from 'react';
import {MotionConfig} from 'motion/react';

type Preference = 'system' | 'full' | 'gentle';
const key = 'birthday-motion';
const MotionPreference = createContext({
  preference:'system' as Preference,
  gentle:false,
  ready:false,
  setPreference:(_preference:Preference)=>{},
});

export function useBirthdayMotion() {
  return useContext(MotionPreference);
}

export function BirthdayMotion({children}:{children:ReactNode}) {
  const [preference,select]=useState<Preference>('system');
  const [systemReduced,setSystemReduced]=useState(false);
  const [ready,setReady]=useState(false);
  const gentle=preference==='gentle'||(preference==='system'&&systemReduced);

  useEffect(()=>{
    try {
      const saved=localStorage.getItem(key);
      if(saved==='full'||saved==='gentle') select(saved);
    } catch {
      // Private browser contexts can deny storage access.
    }
    const query=window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync=()=>setSystemReduced(query.matches);
    sync();
    setReady(true);
    if(query.addEventListener) query.addEventListener('change',sync);
    else query.addListener(sync);
    return ()=>{
      if(query.removeEventListener) query.removeEventListener('change',sync);
      else query.removeListener(sync);
    };
  },[]);

  useEffect(()=>{
    if(ready) document.documentElement.dataset.birthdayMotion=gentle?'gentle':'full';
  },[gentle,ready]);

  function setPreference(value:Preference) {
    select(value);
    try {localStorage.setItem(key,value);} catch {
      // The current visit can still use the selected setting.
    }
  }

  return <MotionPreference.Provider value={{preference,gentle,ready,setPreference}}>
    <MotionConfig reducedMotion={ready?(gentle?'always':'never'):'user'}>
      {children}
      <label className="motion-preference">
        <span>Effects</span>
        <select value={preference} onChange={event=>setPreference(event.target.value as Preference)}>
          <option value="system">System default</option>
          <option value="full">Full effects</option>
          <option value="gentle">Gentle effects</option>
        </select>
      </label>
    </MotionConfig>
  </MotionPreference.Provider>;
}
