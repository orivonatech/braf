import {useState} from 'react';
import {Film} from 'lucide-react';

const videoUrl='/images/Bibary.mp4';

export default function BcdVideoDemonstration(){
 const [failed,setFailed]=useState(false);
 return <section aria-labelledby="bcd-video-heading" className="min-w-0 rounded-xl border bg-card p-3 sm:p-4 space-y-3">
  <header className="flex items-center gap-2">
   <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-900 dark:bg-amber-950 dark:text-amber-200"><Film size={21} strokeWidth={1.8} aria-hidden="true"/></span>
   <div className="min-w-0"><h2 id="bcd-video-heading" className="font-heading font-semibold text-base leading-snug">Video demonstration</h2><p className="text-xs text-muted-foreground">10 seconds · Watch and explore</p></div>
  </header>
  {failed?<div role="alert" className="rounded-md border bg-muted/50 p-3 text-sm space-y-2"><p>Unable to play the video in this browser.</p><a href={videoUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center min-h-11 font-semibold text-primary underline">Open original MP4</a></div>:<div className="rounded-lg bg-[#0b1726] p-2 flex justify-center">
   <video aria-label="Binary to 7-segment display video demonstration" data-testid="bcd-demonstration-video" controls playsInline preload="metadata" width={720} height={1280} onError={()=>setFailed(true)} className="block w-full max-w-[248px] h-auto aspect-[9/16] rounded-md bg-black object-contain">
    <source src={videoUrl} type="video/mp4"/>
    Your browser does not support embedded video. <a href={videoUrl}>Open original MP4</a>.
   </video>
  </div>}
  <p className="text-sm leading-relaxed text-muted-foreground">Watch the demonstration, then use the circuit simulator to explore how binary inputs determine the display.</p>
 </section>;
}
