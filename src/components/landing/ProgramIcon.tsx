import {Monitor,Code2,Languages,Camera,Video,Briefcase,Users,BookOpen,Palette,Volleyball,Shield,LayoutGrid,type LucideIcon} from 'lucide-react';
import type {ProgramCategory} from '@/lib/programLinks';
type IconKey=ProgramCategory|'resources'|'all';
type IconSize='card'|'section'|'inline'|'academic';
const symbols:Record<IconKey,{icon:LucideIcon;tone:string}>={
 'Digital Skills':{icon:Monitor,tone:'bg-sky-100 text-sky-800 border-sky-200 dark:bg-sky-950 dark:text-sky-200 dark:border-sky-800'},
 'Website Development':{icon:Code2,tone:'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950 dark:text-indigo-200 dark:border-indigo-800'},
 'Languages':{icon:Languages,tone:'bg-teal-100 text-teal-800 border-teal-200 dark:bg-teal-950 dark:text-teal-200 dark:border-teal-800'},
 'Photography':{icon:Camera,tone:'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800'},
 'Videography':{icon:Video,tone:'bg-rose-100 text-rose-800 border-rose-200 dark:bg-rose-950 dark:text-rose-200 dark:border-rose-800'},
 'Business / Financial Literacy':{icon:Briefcase,tone:'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800'},
 'Coaching & Refereeing':{icon:Users,tone:'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'},
 'Arts':{icon:Palette,tone:'bg-violet-100 text-violet-800 border-violet-200 dark:bg-violet-950 dark:text-violet-200 dark:border-violet-800'},
 'Sports (Volleyball & Basketball)':{icon:Volleyball,tone:'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-200 dark:border-emerald-800'},
 'Martial Arts (KungFu & Karate)':{icon:Shield,tone:'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'},
 resources:{icon:BookOpen,tone:'bg-amber-100 text-amber-900 border-amber-200 dark:bg-amber-950 dark:text-amber-200 dark:border-amber-800'},
 all:{icon:LayoutGrid,tone:'bg-muted text-muted-foreground border-border'},
};
const sizes={academic:{box:'h-[50px] w-[50px] rounded-full',icon:24},card:{box:'h-12 w-12 rounded-lg',icon:25},section:{box:'h-10 w-10 rounded-[8px]',icon:22},inline:{box:'h-7 w-7 rounded-md',icon:16}} as const;
export default function ProgramIcon({category,size='card'}:{category:IconKey;size?:IconSize}){
 const {icon:Icon,tone}=symbols[category],dimensions=sizes[size];
 return <span data-program-icon={category} aria-hidden="true" className={'inline-flex shrink-0 items-center justify-center border '+dimensions.box+' '+(size==='academic'?'bg-[#102440] text-amber-300 border-transparent':tone)}><Icon size={dimensions.icon} strokeWidth={1.8} aria-hidden="true" focusable="false"/></span>;
}
