import { useState } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { Link } from 'react-router';
import { ChevronDown } from 'lucide-react';
import { faq } from 'virtual:content';

export default function FaqPage() {
  const [activeCategory, setActiveCategory] = useState(faq.categories[0].id);
  const [openItem, setOpenItem] = useState<string | null>(null);

  function toggleItem(id: string) {
    setOpenItem((prev) => (prev === id ? null : id));
  }

  return (
    <>
      <Helmet>
        <title>FAQ — Diamonday Lab-Grown Diamond Jewellery</title>
        <meta name="description" content="Answers to your questions about lab-grown diamonds, orders, shipping, returns, and payments at Diamonday." />
        <meta property="og:title" content="FAQ — Diamonday Lab-Grown Diamond Jewellery" />
        <meta property="og:description" content="Answers to your questions about lab-grown diamonds, orders, shipping, returns, and payments at Diamonday." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="py-20 px-4 text-center" style={{ background: 'var(--plum)' }}>
          <p className="text-[10px] tracking-widest uppercase mb-4" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>{faq.hero.eyebrow}</p>
          <h1 className="text-4xl font-light mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--ivory)' }}>{faq.hero.title}</h1>
          <div className="w-10 h-px mx-auto mb-5" style={{ background: 'var(--gold)' }} />
          <p className="text-sm opacity-75 max-w-md mx-auto" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>{faq.hero.subtitle}</p>
        </section>

        <section className="py-16 px-4 max-w-4xl mx-auto">
          {/* Category tabs */}
          <div className="flex flex-wrap gap-2 mb-12 justify-center">
            {faq.categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => { setActiveCategory(cat.id); setOpenItem(null); }}
                className="px-5 py-2 text-[11px] tracking-widest uppercase border transition-all"
                style={{
                  borderColor: activeCategory === cat.id ? 'var(--plum)' : 'var(--gold-border-30)',
                  background: activeCategory === cat.id ? 'var(--plum)' : 'transparent',
                  color: activeCategory === cat.id ? 'var(--gold-light)' : 'var(--plum)',
                  fontFamily: 'var(--font-sans)',
                  opacity: activeCategory === cat.id ? 1 : 0.65,
                }}
              >
                {cat.title}
              </button>
            ))}
          </div>

          {/* Active category accordion */}
          {faq.categories.map((cat) => (
            cat.id === activeCategory && (
              <div key={cat.id}>
                <h2 className="text-2xl font-light mb-8" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{cat.title}</h2>
                <div className="border-t" style={{ borderColor: 'var(--gold-border-20)' }}>
                  {cat.items.map((item) => (
                    <div key={item.id} className="border-b" style={{ borderColor: 'var(--gold-border-20)' }}>
                      <button
                        onClick={() => toggleItem(item.id)}
                        className="w-full flex items-center justify-between py-5 text-left gap-4"
                        aria-expanded={openItem === item.id}
                      >
                        <span className="text-sm font-medium leading-snug" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{item.question}</span>
                        <ChevronDown
                          size={16}
                          className="flex-shrink-0 transition-transform duration-200"
                          style={{ color: 'var(--gold)', transform: openItem === item.id ? 'rotate(180deg)' : 'rotate(0deg)' }}
                        />
                      </button>
                      {openItem === item.id && (
                        <div className="pb-5 pr-8">
                          <p className="text-sm leading-relaxed opacity-75" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{item.answer}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )
          ))}
        </section>

        {/* CTA */}
        <section className="py-16 px-4 text-center border-t" style={{ borderColor: 'var(--gold-border-20)' }}>
          <p className="text-xl font-light mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{faq.ctaTitle}</p>
          <p className="text-sm opacity-60 mb-6" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{faq.ctaBody}</p>
          <Link
            to="/contact"
            className="inline-block px-8 py-3 text-[11px] tracking-widest uppercase"
            style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
          >
            {faq.ctaBtn}
          </Link>
        </section>
      </main>
    </>
  );
}
