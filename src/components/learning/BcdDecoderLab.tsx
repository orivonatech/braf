import {useEffect,useState,useId,type ReactNode} from 'react';
import {Play,Pause,RotateCcw,ChevronLeft,ChevronRight} from 'lucide-react';
import {binaryCode,decodeBcd,segmentNames} from '@/lib/bcdDecoder';

const segments = [
 ['a','M258 46 H302 L310 54 L302 62 H258 L250 54 Z',280,42],
 ['b','M306 65 L314 57 V108 L306 116 L298 108 V73 Z',319,91],
 ['c','M306 124 L314 116 V167 L306 175 L298 167 V132 Z',319,150],
 ['d','M258 170 H302 L310 178 L302 186 H258 L250 178 Z',280,198],
 ['e','M254 124 L262 132 V167 L254 175 L246 167 V132 Z',240,150],
 ['f','M254 65 L262 73 V108 L254 116 L246 108 V73 Z',240,91],
 ['g','M266 108 H294 L302 116 L294 124 H266 L258 116 Z',280,119],
] as const;
const control='min-h-11 rounded-md border px-3 py-2 text-sm font-semibold focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:opacity-40';

export default function BcdDecoderLab({demonstration}:{demonstration?:ReactNode}={}){
 const [value,setValue]=useState(0),[playing,setPlaying]=useState(false);
 const diagramId=useId();
 const active=decodeBcd(value), valid=value<10;
 useEffect(()=>{
  if(!playing)return;
  const timer=window.setInterval(()=>setValue(v=>v>=9?0:v+1),1200);
  return()=>window.clearInterval(timer);
 },[playing]);
 function select(n:number){setPlaying(false);setValue(n);}
 function toggle(bit:number){setPlaying(false);setValue(v=>v^(1<<bit));}
 return <section aria-label="BCD decoder simulator" data-testid="bcd-lab-layout" className="grid grid-cols-1 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-3 sm:gap-4 items-start min-w-0">
  <div data-testid="bcd-compact-circuit" className="min-w-0 rounded-lg border bg-card p-3 space-y-2 lg:sticky lg:top-24 self-start">
   <h2 className="font-heading text-base font-semibold">Interactive circuit</h2>
   <p className="text-xs text-muted-foreground">Switch inputs or choose a digit. Green = HIGH; red = lit segment.</p>
   <div role="group" aria-label="Binary inputs" className="grid grid-cols-4 gap-1.5">
    {[3,2,1,0].map((bit,i)=>{const on=Boolean(value&(1<<bit)),name=['D','C','B','A'][i];return <button type="button" key={bit} aria-label={'Toggle input '+name} aria-pressed={on} onClick={()=>toggle(bit)} className={control+' px-1.5 py-1 text-center '+(on?'bg-emerald-100 text-emerald-950 border-emerald-600':'bg-muted text-foreground')}><span className="block text-[11px] leading-tight">{name} · {1<<bit}</span><span className="block text-xs leading-tight tabular-nums">{on?'1 HIGH':'0 LOW'}</span></button>;})}
   </div>
   <div className="rounded-lg bg-[#0b263c] p-2 text-white overflow-hidden">
    <svg viewBox="0 0 336 230" role="img" aria-labelledby={diagramId} className="block w-full max-w-[336px] mx-auto">
     <title id={diagramId}>{'Functional diagram: '+binaryCode(value)+'; '+(valid?'decimal '+value:'blank display')+'; active segments '+(active||'none')}</title>
     <rect width="336" height="230" rx="8" fill="#0b263c"/>
     <g stroke="#28475b" strokeWidth=".5">{Array.from({length:16},(_,i)=><path key={'v'+i} d={'M'+(i*22)+' 0V230'}/>)}{Array.from({length:11},(_,i)=><path key={'h'+i} d={'M0 '+(i*22)+'H336'}/>)}</g>
     <g fill="#b8e5f2" fontSize="10" textAnchor="middle"><text x="34" y="21">INPUT</text><text x="135" y="21">DECODER</text><text x="276" y="21">DISPLAY</text></g>
     <rect x="89" y="34" width="86" height="164" rx="7" fill="#153b50" stroke="#7ac4db"/>
     <text x="132" y="53" textAnchor="middle" fill="#e0f2fe" fontSize="9">VDD +5 V</text>
     <text x="132" y="105" textAnchor="middle" fill="white" fontSize="13" fontWeight="bold">CD4511B</text>
     <text x="132" y="119" textAnchor="middle" fill="#b8e5f2" fontSize="9">BCD → 7-SEG</text>
     <text x="132" y="187" textAnchor="middle" fill="#e0f2fe" fontSize="9">VSS / GND</text>
     {[3,2,1,0].map((bit,i)=>{const on=Boolean(value&(1<<bit)),y=69+i*33;return <g key={bit}><text x="12" y={y+4} fill="white" fontSize="12">{['D','C','B','A'][i]}</text><circle cx="34" cy={y} r="4" fill={on?'#7dfaa6':'#718b99'}/><path d={'M38 '+y+'H89'} stroke={on?'#7dfaa6':'#718b99'} strokeWidth="2" strokeDasharray={on?'none':'3 3'} className="motion-safe:transition-colors"/><text x="62" y={y-6} textAnchor="middle" fill="#e0f2fe" fontSize="10">{on?1:0}</text></g>;})}
     <rect x="234" y="34" width="94" height="168" rx="7" fill="#081824" stroke="#7ac4db"/>
     {segmentNames.map((s,i)=>{const y=48+i*23,on=active.includes(s);return <g key={s}><text x="181" y={y-4} fill="#e0f2fe" fontSize="8">{s}</text><path d={'M175 '+y+'h14l3 -4 4 8 4 -8 4 8 4 -4H234'} fill="none" stroke={on?'#7dfaa6':'#718b99'} strokeWidth="2" className="motion-safe:transition-colors"/><text x="222" y={y-4} fill="#e0f2fe" fontSize="8">{on?1:0}</text></g>;})}
     {segments.map(([s,d,x,y])=><g key={s}><path data-segment={s} data-active={active.includes(s)} d={d} fill={active.includes(s)?'#ff5838':'#43333a'} stroke={active.includes(s)?'#ff9270':'#6b5358'} className="motion-safe:transition-colors motion-safe:duration-200"/><text x={x} y={y} fontSize="9" fill="white" textAnchor="middle">{s}</text></g>)}
     <text x="205" y="216" textAnchor="middle" fontSize="9" fill="#b8e5f2">7 individual current-limiting resistors</text>
    </svg>
    <div className="text-center space-y-0.5 pb-1" aria-live={playing?'off':'polite'}>
     <p className="text-lg font-bold tabular-nums" data-testid="bcd-result">{binaryCode(value)} = {valid?value:'blank'}</p>
     <p className="text-xs text-emerald-200">ON: {active.split('').join(' ')||'None'}</p>
     <p className="text-xs text-slate-200">OFF: {segmentNames.filter(s=>!active.includes(s)).join(' ')||'None'}</p>
     {!valid&&<p className="text-xs text-amber-200">Invalid single-digit BCD ({value}). The CD4511B blanks all segments.</p>}
    </div>
   </div>
   <div role="group" aria-label="Select a decimal digit" className="grid grid-cols-5 gap-1.5">{Array.from({length:10},(_,n)=><button key={n} type="button" aria-pressed={value===n} aria-label={'Display digit '+n} onClick={()=>select(n)} className={control+' px-1 py-1 '+(value===n?'bg-primary text-primary-foreground':'bg-card hover:bg-muted')}>{n}</button>)}</div>
   <div className="grid grid-cols-2 gap-1.5">
    <button type="button" onClick={()=>{if(!playing&&value>9)setValue(0);setPlaying(p=>!p);}} className={control+' inline-flex items-center justify-center gap-1 px-2 bg-primary text-primary-foreground'}>{playing?<Pause size={16} aria-hidden="true"/>:<Play size={16} aria-hidden="true"/>}{playing?'Pause':'Play 0–9'}</button>
    <button type="button" onClick={()=>select(Math.max(0,value-1))} disabled={value===0} className={control+' inline-flex items-center justify-center gap-1 px-2'}><ChevronLeft size={16} aria-hidden="true"/>Previous</button>
    <button type="button" onClick={()=>select((value+1)%16)} className={control+' inline-flex items-center justify-center gap-1 px-2'}>Next<ChevronRight size={16} aria-hidden="true"/></button>
    <button type="button" onClick={()=>select(0)} className={control+' inline-flex items-center justify-center gap-1 px-2'}><RotateCcw size={16} aria-hidden="true"/>Reset</button>
   </div>
  </div>
  <div className="min-w-0 space-y-3 sm:space-y-4">
   <div className={demonstration?"grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_minmax(0,200px)] items-start gap-3":"min-w-0"}>
  <section data-testid="bcd-explanation" aria-labelledby="bcd-principle" className="min-w-0 rounded-lg border bg-card p-3 sm:p-4 space-y-3">
   <h2 id="bcd-principle" className="font-heading text-base font-semibold">Understand the working principle</h2>
   <div className="rounded-md border bg-muted/40 px-3 py-2 text-sm"><span className="block text-xs font-medium text-muted-foreground">Current circuit example</span><span className="font-semibold tabular-nums" data-testid="bcd-explanation-result">{binaryCode(value)} = {valid?value:"blank"}</span><span className="block text-xs text-muted-foreground mt-1">{valid?"Active segments: "+active.split("").join(", "):"Invalid single-digit BCD; all segments are off."}</span></div>
   <p className="text-sm leading-relaxed">Each input has a binary weight: D = 8, C = 4, B = 2 and A = 1. Add the weights of the HIGH inputs. For example, 0100 represents 4. The decoder selects b, c, f and g to produce the digit.</p>
   <p className="text-sm leading-relaxed">The CD4511B drives a common-cathode display with active-HIGH outputs. The cathode is shared and connected to ground in the usual circuit. BCD encodes a single decimal digit; 1010 through 1111 do not represent valid single-digit BCD values. The manufacturer’s 6 and 9 omit segments a and d respectively.</p>
   <p className="text-xs text-muted-foreground">Functional logic illustration, not a physical wiring schematic. Normal decoding assumes LT and BI HIGH, LE LOW, and a common-cathode LED display. A resistor per segment limits current; choose resistance for the actual components.</p>
   <h3 className="font-heading font-semibold">Practical activity</h3><p className="text-sm leading-relaxed">Predict the segments for 0100, then select it to verify. Compare 0110 and 1001. Finally enter 1010 and explain why the display is blank.</p>
   <div role="group" aria-label="Try the worked examples" className="flex flex-wrap gap-2">{[4,6,9,10].map(n=><button key={n} type="button" onClick={()=>select(n)} aria-pressed={value===n} className={control+" px-2 tabular-nums "+(value===n?"bg-primary text-primary-foreground":"bg-card hover:bg-muted")}>{binaryCode(n)}</button>)}</div>
   <a href="https://www.ti.com/product/CD4511B" target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary underline">Texas Instruments CD4511B reference</a>
  </section>
    {demonstration}
   </div>
  <section className="rounded-lg border bg-card p-3 sm:p-4 space-y-3">
   <h2 className="font-heading text-lg font-bold">BCD truth table</h2>
   <p className="text-sm text-muted-foreground">1 means a segment is on; 0 means it is off. Select a row to try its input.</p>
   <table className="w-full table-fixed text-center text-[11px] sm:text-sm tabular-nums">
    <thead><tr className="border-b"><th scope="col" className="w-[22%] py-2">DCBA</th><th scope="col" className="w-[15%]">Value</th>{segmentNames.map(s=><th scope="col" key={s}>{s}</th>)}</tr></thead>
    <tbody>{Array.from({length:16},(_,n)=><tr key={n} className={'border-b '+(n===value?'bg-primary/10 font-semibold':'')}><th scope="row"><button type="button" aria-label={'Try binary '+binaryCode(n)} aria-pressed={n===value} onClick={()=>select(n)} className="min-h-11 w-full text-primary underline focus-visible:ring-2 focus-visible:ring-primary">{binaryCode(n)}</button></th><td>{n<10?n:'Blank'}</td>{segmentNames.map(s=><td key={s}>{decodeBcd(n).includes(s)?1:0}</td>)}</tr>)}</tbody>
   </table>
  </section>
  </div>
 </section>;
}
