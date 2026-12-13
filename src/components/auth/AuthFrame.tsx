import type {ReactNode} from 'react';
import {Link} from 'react-router-dom';
import {ArrowLeft} from 'lucide-react';
import './auth.css';
export default function AuthFrame({title,subtitle,wide=false,children}:{title:string;subtitle:string;wide?:boolean;children:ReactNode}){
 return <main className="auth-page"><div className={'auth-shell'+(wide?' auth-shell-wide':'')}><Link to="/" className="auth-back"><ArrowLeft size={16} aria-hidden="true"/>Back to website</Link><section className="auth-panel" aria-labelledby="auth-title"><header className="auth-header"><Link to="/" className="font-heading text-2xl font-bold text-foreground" aria-label="BRAF Ltd home"><span className="text-accent">B</span>RAF Ltd</Link><h1 id="auth-title" className="font-heading text-xl font-bold text-foreground">{title}</h1><p className="text-sm text-muted-foreground">{subtitle}</p></header>{children}</section><p className="auth-copyright">© {new Date().getFullYear()} BRAF Ltd. All rights reserved.</p></div></main>;
}
