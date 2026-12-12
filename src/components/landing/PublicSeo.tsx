import {Helmet} from 'react-helmet-async';
import {siteOrigin} from '@/lib/publicSeo';
export default function PublicSeo({title,description,path,image,noindex=false}:{title:string;description:string;path:string;image?:string;noindex?:boolean}){
 const url=siteOrigin+path,photo=image??siteOrigin+'/images/braf-og.jpeg';
 return <Helmet><title>{title}</title><meta name="description" content={description}/><meta name="robots" content={noindex?'noindex,follow':'index,follow'}/><link rel="canonical" href={url}/><meta property="og:title" content={title}/><meta property="og:description" content={description}/><meta property="og:url" content={url}/><meta property="og:image" content={photo}/><meta name="twitter:title" content={title}/><meta name="twitter:description" content={description}/><meta name="twitter:image" content={photo}/></Helmet>;
}
