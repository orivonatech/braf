import {useState} from 'react';
import {visitorOptOutKey,visitorStorageKey} from '@/lib/websiteVisits';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';
import Navbar from '@/components/landing/Navbar';
import Footer from '@/components/landing/Footer';

// These pages are factual interim notices, not an assertion of legal approval.
export default function LegalInformation({ kind }: { kind: 'privacy' | 'terms' }) {
  const { data = defaultSiteSettings } = useSiteSettings();
  const privacy = kind === 'privacy';
  const [optOut,setOptOut]=useState(()=>{try{return localStorage.getItem(visitorOptOutKey)==='1';}catch{return true;}});
  function toggleTracking(){try{if(optOut)localStorage.removeItem(visitorOptOutKey);else{localStorage.setItem(visitorOptOutKey,'1');localStorage.removeItem(visitorStorageKey);}setOptOut(!optOut);}catch{/* Storage unavailable. */}}
  return <div className="min-h-screen flex flex-col bg-background">
    <Navbar/>
    <main id="main-content" tabIndex={-1} className="public-motion public-page-entry flex-1 public-inner-page bg-background">
      <article className="public-reading-shell pb-6 sm:pb-8 space-y-4 text-foreground">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16}/>Back to home</Link>
        <h1 className="font-heading text-2xl sm:text-3xl font-bold">{privacy?'Privacy Policy':'Terms of Service'}</h1>
        <p role="note" className="rounded-lg border border-border bg-muted/30 p-4 text-sm">Interim information. The formal {privacy?'privacy policy':'terms of service'} is pending BRAF Ltd review and publication.</p>
        {privacy ? <>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Information requested by the platform</h2><p className="leading-relaxed text-muted-foreground public-prose">The registration form asks for your name, age, education, location, talent interests, email and password. Gender and phone number may also be provided. Talent assessment scores and account approval status are stored in your member profile and assessment records.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Account and assessment information</h2><p className="leading-relaxed text-muted-foreground public-prose">The platform uses member information for registration, account approval and talent assessment. Authorized administrators can manage registrations and view assessment records. The website links to external social platforms, which have their own privacy practices.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Website visit measurement</h2><p className="leading-relaxed text-muted-foreground public-prose">BRAF records approximate public website visits using a random browser token that changes daily (Rwanda time). This counter does not store names, account identifiers, IP address fields or page histories. The first measured public page category and a broad traffic-source category may also be recorded; raw referral URLs are not stored. Only aggregate traffic information is displayed. Browser privacy signals are respected. You can turn off this measurement in your current browser; previously counted visits remain in the totals.</p><button type="button" onClick={toggleTracking} className="border rounded-md px-3 py-2 text-sm font-semibold">{optOut?"Enable visit measurement":"Disable visit measurement"}</button></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Privacy questions</h2><p className="leading-relaxed text-muted-foreground public-prose">Contact BRAF Ltd for details about handling personal information, including questions from young participants and their parents or guardians.</p></section>
        </> : <>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Platform purpose</h2><p className="leading-relaxed text-muted-foreground public-prose">BRAF Ltd provides youth talent assessment, development information, programs and member accounts. Registration currently accepts ages 15–35; access to the member dashboard is subject to account approval.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Using the platform</h2><p className="leading-relaxed text-muted-foreground public-prose">Keep your account details secure and provide accurate registration information. Contact BRAF Ltd before joining a program if you have questions about eligibility, participation or program conditions.</p></section>
        </>}
        <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Contact BRAF Ltd</h2><a className="text-primary underline break-all" href={'mailto:'+data.contact_email}>{data.contact_email}</a></section>
      </article>
    </main>
    <Footer/>
  </div>;
}
