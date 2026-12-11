import { motion, useReducedMotion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { GraduationCap, BookOpen, Handshake, ArrowRight } from 'lucide-react';
import photoPresentation from '@/assets/photo-presentation.jpg';
import photoClassroom from '@/assets/photo-classroom.jpg';
import photoStudents from '@/assets/photo-students.jpg';

const community=[
 {title:'Young talents',role:'Learners and innovators',image:photoStudents,icon:GraduationCap,description:'Discover your interests, develop practical skills and build confidence through learning and creative projects.',label:'Explore programs',to:'/programs'},
 {title:'Educators and mentors',role:'Learning and guidance',image:photoClassroom,icon:BookOpen,description:'Share knowledge, encourage curiosity and support young people as they develop their abilities.',label:'How BRAF works',to:'/#solution'},
 {title:'Partners and businesses',role:'Collaboration and opportunity',image:photoPresentation,icon:Handshake,description:'Explore ways to support practical training, innovation and preparation for future opportunities.',label:'Partner with BRAF',to:'/#partnerships'},
];
export default function CommunitySection(){
 const reduced=useReducedMotion();
 return <section id="community" aria-labelledby="community-heading" className="public-section bg-background scroll-mt-16">
  <div className="container mx-auto px-4 sm:px-6 lg:px-8">
   <header className="text-center max-w-2xl mx-auto mb-3 sm:mb-4">
    <h2 id="community-heading" className="font-heading font-bold text-xl sm:text-2xl text-center text-foreground">Our Community</h2>
    <p className="text-sm sm:text-base text-muted-foreground mt-1 leading-relaxed">Connecting young talents, educators and partners through learning, creativity and opportunity.</p>
   </header>
   <div className="grid md:grid-cols-3 gap-3">
    {community.map((item,i)=><motion.article key={item.title}
      initial={reduced?false:{opacity:0,y:12}}
      whileInView={{opacity:1,y:0}}
      viewport={{once:true,amount:0.15}}
      transition={{duration:reduced?0:0.3,delay:reduced?0:i*0.08}}
      className="group bg-card rounded-lg border border-border overflow-hidden flex flex-col min-w-0 transition-colors hover:border-accent/70">
     <div className="aspect-[16/9] max-h-44 overflow-hidden"><img src={item.image} alt="" loading="lazy" decoding="async" className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:group-hover:scale-[1.025]"/></div>
     <div className="p-4 flex flex-col flex-1 gap-2">
      <div className="flex items-center gap-3"><span className="shrink-0 w-9 h-9 rounded-full bg-accent/15 text-foreground grid place-items-center"><item.icon size={20} aria-hidden="true"/></span><div className="min-w-0"><h3 className="font-heading font-semibold text-base text-foreground">{item.title}</h3><p className="text-xs text-muted-foreground">{item.role}</p></div></div>
      <p className="text-sm text-muted-foreground leading-relaxed flex-1">{item.description}</p>
      <Link to={item.to} className="border-t border-border pt-2 inline-flex items-center gap-2 text-sm text-primary font-semibold hover:underline">{item.label}<ArrowRight size={15} aria-hidden="true"/></Link>
     </div>
    </motion.article>)}
   </div>
  </div>
 </section>;
}
