import {useState} from 'react';
import {Eye,EyeOff,LockKeyhole} from 'lucide-react';
type Props={id:string;value:string;onChange:(value:string)=>void;autoComplete:'current-password'|'new-password';invalid?:boolean;required?:boolean;describedBy?:string;placeholder?:string};
export default function PasswordField({id,value,onChange,autoComplete,invalid,required,describedBy,placeholder}:Props){
 const [visible,setVisible]=useState(false);
 return <div className="auth-input-wrap"><LockKeyhole className="auth-input-icon" size={17} aria-hidden="true"/><input id={id} type={visible?'text':'password'} autoComplete={autoComplete} value={value} onChange={e=>onChange(e.target.value)} required={required} aria-invalid={invalid||undefined} aria-describedby={describedBy} placeholder={placeholder} className="auth-input auth-input-icon-space auth-password-input"/><button className="auth-password-toggle" type="button" aria-label={visible?'Hide password':'Show password'} aria-controls={id} onClick={()=>setVisible(v=>!v)}>{visible?<EyeOff size={19} aria-hidden="true"/>:<Eye size={19} aria-hidden="true"/>}</button></div>;
}
