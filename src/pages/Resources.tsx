import {Link,useParams,Navigate} from 'react-router-dom';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';
import PublicSeo from '@/components/landing/PublicSeo';
import SharePage from '@/components/landing/SharePage';
import {guides} from '@/lib/freeResources';
import {programLink} from '@/lib/programLinks';
export default function Resources(){
 const {slug}=useParams(),guide=guides.find(g=>g.slug===slug);
 if(slug&&!guide)return <Navigate to="/resources" replace/>;
 const seo=guide?{title:guide.title+' | BRAF Ltd',description:guide.description,path:'/resources/'+guide.slug}:{title:'Free Digital Skills Learning Resources | BRAF Ltd',description:'Free practical guides for Excel, Microsoft Word and safe internet research from BRAF Ltd in Rwanda.',path:'/resources'};
 return <div className="min-h-screen flex flex-col"><PublicSeo {...seo}/><Navbar/><main className="public-inner-page public-reading-shell flex-1 pb-8 space-y-4"><Link to={guide?'/resources':'/programs/digital-skills'} className="text-sm text-primary underline">Back to {guide?'resources':'Digital Skills'}</Link><h1 className="font-heading text-2xl sm:text-3xl font-bold">{guide?.title??'Free learning resources'}</h1><p className="text-sm leading-relaxed">{seo.description}</p>{guide?<><SharePage title={guide.title} path={seo.path}/>{guide.sections.map(([heading,body])=><section key={heading} className="border rounded-lg bg-card p-4 space-y-2"><h2 className="font-heading font-semibold text-lg">{heading}</h2><p className="public-prose leading-relaxed">{body}</p></section>)}</>:<div className="grid sm:grid-cols-2 gap-3">{guides.map(g=><Link className="border rounded-lg bg-card p-4 hover:border-primary" key={g.slug} to={'/resources/'+g.slug}><h2 className="font-heading font-semibold">{g.title}</h2><p className="text-sm mt-2">{g.description}</p></Link>)}</div>}<Link className="btn-accent inline-flex" to={programLink('Digital Skills')}>Explore Digital Skills training</Link></main><Footer/></div>;
}
