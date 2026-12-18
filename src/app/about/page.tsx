import Link from "next/link";
import { ArrowUpRight, Code2, Compass, Github, ShieldCheck, Sparkles, Users } from "lucide-react";

export const metadata = { title: "About Kyamzz Snippet" };

const values = [
  { icon: Code2, title: "Share useful code", text: "Publish small solutions, helper functions, configurations, and examples that other developers can learn from." },
  { icon: Compass, title: "Discover ideas", text: "Explore snippets by language and topic, then open the full code when something fits your project." },
  { icon: ShieldCheck, title: "Safer by design", text: "Submitted code is displayed as text. It is not executed by this website, and public/private visibility controls who can view it." },
  { icon: Users, title: "Built for the community", text: "A simple place for developers at every experience level to exchange practical knowledge." }
];

export default function AboutPage() {
  return (
    <div className="page-wrap about-page">
      <section className="about-hero">
        <div className="eyebrow"><Sparkles size={14} /> ABOUT THE PROJECT</div>
        <h1 className="page-title">A small place<br />for <span>good code.</span></h1>
        <p className="page-intro">Kyamzz Snippet is a code-sharing space created by <strong>Kyamz Devs</strong>. It helps developers collect useful pieces of code, discover ideas from others, and share what they have learned.</p>
        <div className="about-byline"><span className="about-mark"><Code2 size={20} /></span><span><strong>Kyamz Devs</strong><small>Creator & project maintainer</small></span></div>
      </section>

      <section className="about-section">
        <div className="eyebrow">WHY WE BUILT IT</div>
        <h2>Keep the useful things <span>within reach.</span></h2>
        <p>Developers often solve little problems every day: a formatting helper, a reusable component, a query, or a configuration that saves time. Those solutions can get lost in old projects and scattered notes. Kyamzz Snippet gives them one organized home.</p>
        <p>Browse public snippets, search by language, open the full source, copy it into your own work, or download it as a file. If you sign in with GitHub, you can publish and manage your own snippets.</p>
      </section>

      <section className="about-values">
        {values.map(({ icon: Icon, title, text }) => <article className="about-value" key={title}><span><Icon size={19} /></span><h3>{title}</h3><p>{text}</p></article>)}
      </section>

      <section className="about-section about-privacy">
        <div className="eyebrow">A NOTE ON TRUST & SAFETY</div>
        <h2>Your code stays <span>your code.</span></h2>
        <p>Code snippets are rendered as escaped text rather than executed in visitors' browsers. Public snippets can be discovered by everyone; private snippets are intended to be visible only to their owner. Always review code before using it in your own project.</p>
      </section>

      <section className="about-cta">
        <div><div className="eyebrow">READY WHEN YOU ARE</div><h2>Have something useful to share?</h2><p>Sign in with GitHub and publish your first snippet.</p></div>
        <Link href="/create" className="about-cta-button">Create a snippet <ArrowUpRight size={16} /></Link>
      </section>
      <div className="about-github"><Github size={15} /><span>Built by Kyamz Devs · Kyamzz Snippet</span></div>
    </div>
  );
}
