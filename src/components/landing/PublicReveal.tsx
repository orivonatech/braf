import type {ReactNode} from 'react';
// Visitors should see the content immediately; no entrance or scroll-triggered reveal.
export default function PublicReveal({children}:{children:ReactNode}){return <>{children}</>;}
