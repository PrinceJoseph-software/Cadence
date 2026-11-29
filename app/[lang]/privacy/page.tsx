import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { CadenceLogo } from '@/components/brand/CadenceLogo';
import { REPO_URL } from '@/lib/site';

const EFFECTIVE = '29 November 2026';

export const metadata: Metadata = {
  title: { absolute: 'Privacy policy · Cadence' },
  description:
    'How Cadence handles your data: conversations are analysed in your browser and never uploaded; no accounts, ads, analytics or cookies.',
  alternates: { canonical: '/privacy' },
};

function Section({ id, title, children }: { id: string; title: string; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-20">
      <h2 className="font-display text-lg font-semibold text-slate-950 mt-10">{title}</h2>
      <div className="mt-3 space-y-3 text-[15px] text-slate-700 leading-relaxed">{children}</div>
    </section>
  );
}

export default async function PrivacyPage({ params }: { params: Promise<{ lang: string }> }) {
  // The policy is published in English only, at one address.
  const { lang } = await params;
  if (lang !== 'en') redirect('/privacy');

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      <header className="bg-white border-b border-[#E4E7EC] px-6 lg:px-10 h-14 flex items-center justify-between">
        <Link href="/" dir="ltr">
          <CadenceLogo size="md" />
        </Link>
        <Link href="/workbench" className="text-xs font-medium px-4 py-2 rounded-lg bg-slate-950 text-white hover:bg-slate-800">
          Open Workbench
        </Link>
      </header>
      <main className="max-w-3xl mx-auto px-6 py-12 lg:py-16">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-slate-600">Effective {EFFECTIVE}</p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-slate-950">Privacy policy</h1>

        <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5 text-[15px] text-emerald-950 leading-relaxed">
          <p className="font-semibold">The short version</p>
          <ul className="mt-2 list-disc ps-5 space-y-1">
            <li>Conversations you paste or import are analysed <strong>in your browser</strong>. They are not uploaded, stored or seen by anyone.</li>
            <li>There are <strong>no accounts, no ads, no analytics and no cookies</strong>.</li>
            <li>Your language and display preference are saved on your own device so the app remembers them.</li>
            <li>The only time a conversation reaches a server is when you (or your own software) call the API, and then it is processed in memory and not kept.</li>
          </ul>
        </div>

        <nav aria-label="Contents" className="mt-8 text-sm">
          <ol className="list-decimal ps-5 space-y-1 text-blue-700">
            <li><a href="#who">Who this policy covers</a></li>
            <li><a href="#workbench">The website and workbench</a></li>
            <li><a href="#device">What is stored on your device</a></li>
            <li><a href="#api">The API</a></li>
            <li><a href="#hosting">Hosting and server logs</a></li>
            <li><a href="#others">Other people in your conversations</a></li>
            <li><a href="#rights">Your rights</a></li>
            <li><a href="#children">Children</a></li>
            <li><a href="#self-host">Self-hosted copies</a></li>
            <li><a href="#changes">Changes and contact</a></li>
          </ol>
        </nav>

        <Section id="who" title="1. Who this policy covers">
          <p>
            Cadence is open-source software (Apache-2.0) made by PrinceJoseph-software. This policy covers the official
            Cadence website and app. Anyone can run their own copy of Cadence; a copy run by someone else is covered by
            that operator&apos;s policy (see section 9).
          </p>
        </Section>

        <Section id="workbench" title="2. The website and workbench">
          <p>
            When you paste, upload or type a conversation into the workbench, the analysis code runs entirely inside
            your browser. The text of your conversation is not sent to our servers or to anyone else, and it is gone
            when you close or reload the page unless you export it yourself (for example as a <code>.cadence.json</code> file).
          </p>
          <p>
            We do not use analytics, advertising, tracking pixels, fingerprinting or third-party scripts. Fonts are
            served from our own domain, so loading the site does not contact Google or any other font provider.
          </p>
        </Section>

        <Section id="device" title="3. What is stored on your device">
          <p>Cadence uses your browser&apos;s local storage, not cookies, for two preferences:</p>
          <ul className="list-disc ps-5 space-y-1">
            <li><code>cadence.language</code>: the interface language you chose.</li>
            <li><code>cadence.complexity_mode</code>: whether you prefer the Simple or Advanced view.</li>
          </ul>
          <p>
            If you install Cadence as an app, a service worker keeps a copy of the app&apos;s own files (pages, scripts,
            icons) so it works offline. It never stores your conversations. You can remove all of this at any time by
            clearing the site&apos;s data in your browser settings or uninstalling the app.
          </p>
        </Section>

        <Section id="api" title="4. The API">
          <p>
            Cadence also offers a REST API (<code>/api/v1/…</code>) for developers, and the workbench&apos;s API playground
            can send a request to it when you press its run button. When the API is called, the conversation in the
            request is processed in the server&apos;s memory to compute the response and is then discarded. Request
            bodies are not logged or stored; error logs never include message text.
          </p>
        </Section>

        <Section id="hosting" title="5. Hosting and server logs">
          <p>
            Like every website, the server or hosting provider that delivers Cadence automatically receives technical
            information needed to deliver a page: your IP address, the page requested, the time, and your browser&apos;s
            user-agent string. This information is used only to deliver the site, keep it secure and prevent abuse (for
            example rate limiting), and is kept for a short period by the hosting provider according to its own
            retention policy. We do not combine it with anything else or use it to identify you.
          </p>
        </Section>

        <Section id="others" title="6. Other people in your conversations">
          <p>
            Conversations usually include messages written by other people. Because the workbench runs on your own
            device, their messages are not shared with us. Please only import conversations you are entitled to use,
            respect the other people in them, and do not use Cadence&apos;s output to make decisions with legal or
            similarly significant effects on anyone. Cadence&apos;s readings are estimates, not facts about a person.
          </p>
        </Section>

        <Section id="rights" title="7. Your rights">
          <p>
            Depending on where you live (for example under the EU and UK GDPR or California&apos;s CCPA), you have rights to
            access, correct, delete or object to the processing of your personal data. Because Cadence does not store your
            conversations or create accounts, we hold no personal data about you that could be accessed or deleted;
            everything Cadence keeps is on your own device and under your control. If you have a question or concern,
            contact us (section 10) or your local data-protection authority.
          </p>
        </Section>

        <Section id="children" title="8. Children">
          <p>Cadence is not directed at children under 13 and does not knowingly collect any information from them.</p>
        </Section>

        <Section id="self-host" title="9. Self-hosted copies">
          <p>
            If you run your own copy of Cadence, you are responsible for how it handles data. The optional Python
            reference service stores messages in a database you configure and provides an erasure endpoint. See{' '}
            <a className="text-blue-700 underline" href={`${REPO_URL}/blob/main/docs/PRIVACY.md`}>docs/PRIVACY.md</a> for
            the technical details and recommendations for operators.
          </p>
        </Section>

        <Section id="changes" title="10. Changes and contact">
          <p>
            If this policy changes, the new version will be published on this page with a new effective date, and the
            history is visible in the public repository. For privacy questions, open an issue on{' '}
            <a className="text-blue-700 underline" href={`${REPO_URL}/issues`}>GitHub</a>. To report a security problem
            privately, follow the{' '}
            <a className="text-blue-700 underline" href={`${REPO_URL}/blob/main/SECURITY.md`}>security policy</a>.
          </p>
        </Section>
      </main>
    </div>
  );
}
