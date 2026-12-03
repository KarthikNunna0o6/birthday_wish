import 'server-only';

// Original, gently detuned music-box melody and arpeggiated accompaniment.
let cached: Buffer | undefined;
export function birthdayMusic() {
  if (cached) return cached;
  const rate = 22050;
  const beat = 0.62;
  const samples = new Float32Array(Math.round(32 * beat * rate));
  const chords = [[60,64,67,71],[57,60,64,67],[53,57,60,64],[55,59,62,67]];
  const melody = [76,79,81,79,72,76,79,76,74,72,69,72,76,74,71,67];
  function note(midi:number, start:number, duration:number, gain:number) {
    const frequency = 440 * 2 ** ((midi-69)/12);
    const offset = Math.round(start*rate);
    for (let i=0;i<duration*rate;i++) {
      const t=i/rate;
      const envelope=Math.min(1,t*70)*Math.exp(-t*3.4)*Math.min(1,(duration-t)*8);
      const phase=2*Math.PI*frequency*t;
      samples[(offset+i)%samples.length] += gain*envelope*(Math.sin(phase)+0.25*Math.sin(phase*2.005));
    }
  }
  for (let i=0;i<32;i++) {
    const chord=chords[Math.floor(i/8)];
    note(chord[i%4],i*beat,1.6,.15);
    if (i%2===0) note(melody[i/2],i*beat,1.8,.25);
    if (i%8===0) note(chord[0]-12,i*beat,2.2,.10);
  }
  const wav=Buffer.alloc(44+samples.length*2);
  wav.write('RIFF',0); wav.writeUInt32LE(wav.length-8,4); wav.write('WAVEfmt ',8);
  wav.writeUInt32LE(16,16); wav.writeUInt16LE(1,20); wav.writeUInt16LE(1,22);
  wav.writeUInt32LE(rate,24); wav.writeUInt32LE(rate*2,28); wav.writeUInt16LE(2,32);
  wav.writeUInt16LE(16,34); wav.write('data',36); wav.writeUInt32LE(samples.length*2,40);
  samples.forEach((sample,i)=>wav.writeInt16LE(Math.round(sample*32767),44+i*2));
  cached=wav;
  return wav;
}