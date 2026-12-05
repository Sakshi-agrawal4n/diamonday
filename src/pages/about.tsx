import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { Diamond, Award, Leaf, MapPin, TrendingUp } from 'lucide-react';
import { about } from 'virtual:content';

function PillarIcon({ index }: { index: number }) {
  const icons = [
    <Diamond size={20} />,
    <Award size={20} />,
    <Leaf size={20} />,
    <MapPin size={20} />,
    <TrendingUp size={20} />,
  ];
  return icons[index % icons.length];
}

export default function AboutPage() {
  return (
    <>
      <Helmet>
        <title>About Diamonday — Lab-Grown Diamond Jewellery, Made in India</title>
        <meta name="description" content="Diamonday was founded on the belief that every woman deserves to wear diamonds. Discover our story, our craft, and our commitment to ethical, lab-grown diamond jewellery." />
        <meta property="og:title" content="About Diamonday — Lab-Grown Diamond Jewellery, Made in India" />
        <meta property="og:description" content="Diamonday was founded on the belief that every woman deserves to wear diamonds. Discover our story, our craft, and our commitment to ethical, lab-grown diamond jewellery." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="py-24 px-4 text-center" style={{ background: 'var(--plum)' }}>
          <p className="text-[10px] tracking-widest uppercase mb-4" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>{about.hero.eyebrow}</p>
          <h1 className="text-4xl md:text-5xl font-light mb-5 max-w-2xl mx-auto leading-tight" style={{ fontFamily: 'var(--font-heading)', color: 'var(--ivory)' }}>
            {about.hero.title}
          </h1>
          <div className="w-12 h-px mx-auto mb-6" style={{ background: 'var(--gold)' }} />
          <p className="text-sm max-w-xl mx-auto leading-relaxed opacity-80" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>
            {about.hero.subtitle}
          </p>
        </section>

        {/* Mission */}
        <section className="py-20 px-4 max-w-3xl mx-auto">
          <h2 className="text-3xl font-light text-center mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{about.mission.title}</h2>
          <div className="w-10 h-px mx-auto mb-10" style={{ background: 'var(--gold)' }} />
          <div className="space-y-5">
            {about.mission.body.map((p) => (
              <p key={p.id} className="text-sm leading-relaxed opacity-80" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                {p.text}
              </p>
            ))}
          </div>
        </section>

        {/* Pillars */}
        <section className="py-20 px-4" style={{ background: 'var(--pearl)' }}>
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-light text-center mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{about.pillarsTitle}</h2>
            <div className="w-10 h-px mx-auto mb-12" style={{ background: 'var(--gold)' }} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {about.pillars.map((pillar, i) => (
                <div key={pillar.id} className="p-7 border" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--ivory)' }}>
                  <div className="w-10 h-10 flex items-center justify-center mb-4 border" style={{ borderColor: 'var(--gold-border-30)', color: 'var(--gold)' }}>
                    <PillarIcon index={i} />
                  </div>
                  <h3 className="text-base font-medium mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{pillar.title}</h3>
                  <p className="text-xs leading-relaxed opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{pillar.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="py-20 px-4 max-w-3xl mx-auto text-center">
          <h2 className="text-3xl font-light mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{about.teamTitle}</h2>
          <div className="w-10 h-px mx-auto mb-8" style={{ background: 'var(--gold)' }} />
          <p className="text-sm leading-relaxed opacity-75" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{about.teamBody}</p>
        </section>

        {/* CTA */}
        <section className="py-20 px-4 text-center" style={{ background: 'var(--plum)' }}>
          <h2 className="text-3xl font-light mb-3" style={{ fontFamily: 'var(--font-heading)', color: 'var(--ivory)' }}>{about.ctaTitle}</h2>
          <p className="text-sm opacity-70 mb-8" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>{about.ctaBody}</p>
          <Link
            to="/shop"
            className="inline-block px-10 py-4 text-[11px] tracking-widest uppercase"
            style={{ background: 'var(--gold)', color: 'var(--plum)', fontFamily: 'var(--font-sans)' }}
          >
            {about.ctaBtn}
          </Link>
        </section>
      </main>
    </>
  );
}
