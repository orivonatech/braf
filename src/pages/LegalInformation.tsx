import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSiteSettings, defaultSiteSettings } from '@/hooks/useSiteSettings';
import Footer from '@/components/landing/Footer';

// These pages are factual interim notices, not an assertion of legal approval.
export default function LegalInformation({ kind }: { kind: 'privacy' | 'terms' }) {
  const { data = defaultSiteSettings } = useSiteSettings();
  const privacy = kind === 'privacy';
  return <>
    <main className="min-h-[60vh] bg-background">
      <article className="max-w-3xl mx-auto px-4 py-10 sm:py-14 space-y-5 text-foreground">
        <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={16}/>Back to home</Link>
        <h1 className="font-heading text-3xl font-bold">{privacy?'Privacy Policy':'Terms of Service'}</h1>
        <p role="note" className="rounded-lg border border-border bg-muted/30 p-4 text-sm">Interim information. The formal {privacy?'privacy policy':'terms of service'} is pending BRAF Ltd review and publication.</p>
        {privacy ? <>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Information requested by the platform</h2><p className="leading-relaxed text-muted-foreground">The registration form asks for your name, age, education, location, talent interests, email and password. Gender and phone number may also be provided. Talent assessment scores and account approval status are stored in your member profile and assessment records.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Account and assessment information</h2><p className="leading-relaxed text-muted-foreground">The platform uses member information for registration, account approval and talent assessment. Authorized administrators can manage registrations and view assessment records. The website links to external social platforms, which have their own privacy practices.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Privacy questions</h2><p className="leading-relaxed text-muted-foreground">Contact BRAF Ltd for details about handling personal information, including questions from young participants and their parents or guardians.</p></section>
        </> : <>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Platform purpose</h2><p className="leading-relaxed text-muted-foreground">BRAF Ltd provides youth talent assessment, development information, programs and member accounts. Registration currently accepts ages 15–35; access to the member dashboard is subject to account approval.</p></section>
          <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Using the platform</h2><p className="leading-relaxed text-muted-foreground">Keep your account details secure and provide accurate registration information. Contact BRAF Ltd before joining a program if you have questions about eligibility, participation or program conditions.</p></section>
        </>}
        <section className="space-y-2"><h2 className="font-heading text-xl font-semibold">Contact BRAF Ltd</h2><a className="text-primary underline break-all" href={'mailto:'+data.contact_email}>{data.contact_email}</a></section>
      </article>
    </main>
    <Footer/>
  </>;
}
