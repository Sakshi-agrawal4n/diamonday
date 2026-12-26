import { seven_moods } from 'virtual:content';
import { Link } from 'react-router';
import { Helmet } from '@dr.pogodin/react-helmet';
import { motion } from 'motion/react';

export default function SevenMoodsPage() {
  return (
    <>
      <Helmet>
        <title>Seven Moods — Diamonday</title>
        <meta name="description" content="Explore the Seven Moods of Diamonday — curated diamond jewellery collections for every facet of the modern Indian woman." />
      </Helmet>

      <main style={{ background: 'var(--ivory)' }}>
        {/* Header */}
        <section
          className="py-20 md:py-28 text-center border-b"
          style={{ borderColor: 'var(--gold-border-20)' }}
        >
          <div className="max-w-2xl mx-auto px-6">
            <p
              className="text-[11px] tracking-widest uppercase mb-3 opacity-60"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              Editorial Collections
            </p>
            <h1
              className="text-5xl md:text-7xl font-light mb-5"
              style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
            >
              Seven Moods
            </h1>
            <p
              className="text-sm leading-relaxed opacity-70"
              style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
            >
              Every woman contains multitudes. We designed a collection for each one.
            </p>
          </div>
        </section>

        {/* Mood grid */}
        <section className="max-w-[1400px] mx-auto px-6 py-16 md:py-24">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {seven_moods.MOODS.map((mood, i) => (
              <motion.div
                key={mood.slug}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.07 }}
              >
                <Link
                  to={`/shop?mood=${mood.slug}`}
                  className="group block border transition-all duration-300 hover:shadow-lg"
                  style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}
                >
                  <div className="p-8 md:p-10">
                    <p
                      className="text-[11px] tracking-widest uppercase mb-3 opacity-60"
                      style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                    >
                      {mood.tagline}
                    </p>
                    <h2
                      className="text-3xl md:text-4xl font-light mb-4 group-hover:opacity-70 transition-opacity"
                      style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}
                    >
                      {mood.label}
                    </h2>
                    <p
                      className="text-sm leading-relaxed opacity-70 mb-6"
                      style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                    >
                      {mood.description}
                    </p>
                    <span
                      className="text-xs tracking-widest uppercase border-b pb-0.5 transition-colors group-hover:opacity-70"
                      style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)', borderColor: 'var(--gold)' }}
                    >
                      Explore
                    </span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
