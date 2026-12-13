import {useId} from 'react';
import {topicDiagrams} from '@/lib/topicDiagrams';
// Four-node diagrams with distinct conceptual topologies and readable, wrapped labels.
const layouts:Record<string,readonly [number,number][]>={
 exchange:[[12,12],[204,12],[204,112],[12,112]],
 layers:[[108,8],[108,78],[108,148],[108,218]],
 scope:[[12,12],[204,12],[204,112],[12,112]],
 compare:[[12,8],[204,8],[108,108],[108,208]],
 branch:[[108,8],[108,88],[12,188],[204,188]],
 cycle:[[12,12],[204,12],[204,112],[12,112]],
 hub:[[12,12],[204,12],[12,112],[204,112]],
 timeline:[[12,12],[204,12],[12,112],[204,112]],
 pipeline:[[12,12],[204,12],[204,112],[12,112]],
 tree:[[108,8],[12,98],[204,98],[12,188]],
 matrix:[[12,12],[204,12],[12,112],[204,112]]
};
const boxWidth=176,boxHeight=62;
function wrap(value:string,limit=23){const words=value.split(' ');const lines:string[]=[];let line='';for(const word of words){if(line&&line.length+word.length+1>limit){lines.push(line);line=word;}else line+=(line?' ':'')+word;}if(line)lines.push(line);return lines.flatMap(s=>s.length>limit?Array.from({length:Math.ceil(s.length/limit)},(_,i)=>s.slice(i*limit,(i+1)*limit)):[s]);}
export default function TopicDiagram({name,stage,label}:{name:string;stage:number;label?:string}){
 const id=useId().replace(/:/g,''),spec=topicDiagrams[name];
 if(!spec)return null;
 const positions=layouts[spec.layout]??layouts.matrix, height=Math.max(...positions.map(p=>p[1]))+boxHeight+12;
 const active=spec.nodes.length===4?Math.min(3,Math.round(stage*3/2)):stage;
 const marker=id+'-arrow';
 const edgePath=(from:number,to:number)=>{
  const [x,y]=positions[from],[tx,ty]=positions[to],cx=x+boxWidth/2,cy=y+boxHeight/2,dx=tx+boxWidth/2,dy=ty+boxHeight/2;
  const horizontal=Math.abs(dx-cx)>Math.abs(dy-cy);
  if(horizontal){const sign=dx>cx?1:-1,start=cx+sign*boxWidth/2,end=dx-sign*boxWidth/2;return `M${start} ${cy} H${(start+end)/2} V${dy} H${end}`;}
  const sign=dy>cy?1:-1,start=cy+sign*boxHeight/2,end=dy-sign*boxHeight/2;return `M${cx} ${start} V${(start+end)/2} H${dx} V${end}`;
 };
 return <figure data-diagram-id={name} className="mx-auto w-full max-w-[360px] rounded-md border bg-[#f8fafc] p-2 min-w-0 text-slate-900">
 <svg viewBox={`0 0 392 ${height}`} role="img" aria-labelledby={id} className="block w-full h-auto"><title id={id}>{label??name} — original instructional illustration</title><defs><marker id={marker} markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="#64748b"/></marker></defs>
 {spec.edges.map((e,i)=><path key={i} d={edgePath(e.from,e.to)} fill="none" stroke="#64748b" strokeWidth="1.5" markerEnd={`url(#${marker})`}/>)}
 {spec.nodes.map((node,i)=>{const [x,y]=positions[i],isActive=i===active;return <g key={i}><rect x={x} y={y} width={boxWidth} height={boxHeight} rx="5" fill={isActive?'#fef3c7':'#ffffff'} stroke={isActive?'#b45309':'#94a3b8'} strokeWidth={isActive?2:1}/><text x={x+9} y={y+14} fontSize="12" fill="#334155" fontWeight="700">{wrap(node.title,23).slice(0,2).map((line,n)=><tspan key={n} x={x+9} dy={n?12:0}>{line}</tspan>)}</text><text x={x+9} y={y+39} fontSize="11" fill="#475569">{wrap(node.detail,25).slice(0,2).map((line,n)=><tspan key={n} x={x+9} dy={n?11:0}>{line}</tspan>)}</text></g>;})}
 </svg>
 {spec.edges.length>0&&<figcaption className="text-xs text-slate-700 pt-1.5 border-t"><details><summary className="cursor-pointer font-medium min-h-8 flex items-center">Diagram relationships</summary><div className="grid gap-1 pb-1">{spec.edges.map((e,i)=><span key={i}>{spec.nodes[e.from].title} → {spec.nodes[e.to].title}: {e.label}</span>)}</div></details></figcaption>}
 </figure>;
}
