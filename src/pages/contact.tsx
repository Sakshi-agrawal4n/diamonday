import { useState, type FormEvent } from 'react';
import { Helmet } from '@dr.pogodin/react-helmet';
import { CheckCircle, Mail, MessageSquare, Clock, MapPin } from 'lucide-react';
import { contact } from 'virtual:content';

type FormStatus = 'idle' | 'sending' | 'success' | 'error';

function DetailIcon({ index }: { index: number }) {
  const icons = [
    <Mail size={16} />,
    <MessageSquare size={16} />,
    <Clock size={16} />,
    <MapPin size={16} />,
  ];
  return icons[index % icons.length];
}

export default function ContactPage() {
  const [status, setStatus] = useState<FormStatus>('idle');
  const [errorMsg, setErrorMsg] = useState('');

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const formData = new FormData(form);
    if (formData.get('_gotcha')) return;

    const name = String(formData.get('name') ?? '').trim();
    const email = String(formData.get('email') ?? '').trim();
    const topic = String(formData.get('topic') ?? '');
    const phone = String(formData.get('phone') ?? '').trim();
    const message = String(formData.get('message') ?? '').trim();

    setStatus('sending');
    setErrorMsg('');

    try {
      const res = await fetch('/api/contact/contact-us', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          conversation: {
            messages_attributes: [{ body: message || 'New contact form submission' }],
            data: {
              __gd_contact_form_title: 'Contact Diamonday',
              'Topic': topic,
              'Phone': phone || 'Not provided',
            },
          },
          user: { email, name },
        }),
      });
      const json = await res.json();
      if (json.success) {
        setStatus('success');
        form.reset();
      } else {
        throw new Error(json.error || 'Something went wrong.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMsg(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    }
  }

  return (
    <>
      <Helmet>
        <title>Contact Us — Diamonday</title>
        <meta name="description" content="Get in touch with the Diamonday team. Questions about orders, custom jewellery, or anything else — we're here to help." />
        <meta property="og:title" content="Contact Us — Diamonday" />
        <meta property="og:description" content="Get in touch with the Diamonday team. Questions about orders, custom jewellery, or anything else — we're here to help." />
        <meta property="og:type" content="website" />
      </Helmet>

      <main>
        {/* Hero */}
        <section className="py-20 px-4 text-center" style={{ background: 'var(--plum)' }}>
          <p className="text-[10px] tracking-widest uppercase mb-4" style={{ fontFamily: 'var(--font-sans)', color: 'var(--gold)' }}>{contact.hero.eyebrow}</p>
          <h1 className="text-4xl font-light mb-4" style={{ fontFamily: 'var(--font-heading)', color: 'var(--ivory)' }}>{contact.hero.title}</h1>
          <div className="w-10 h-px mx-auto mb-5" style={{ background: 'var(--gold)' }} />
          <p className="text-sm opacity-75 max-w-md mx-auto" style={{ fontFamily: 'var(--font-sans)', color: 'var(--ivory)' }}>{contact.hero.subtitle}</p>
        </section>

        <section className="py-20 px-4 max-w-5xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_340px] gap-12">
            {/* Form */}
            <div>
              <h2 className="text-2xl font-light mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{contact.formTitle}</h2>
              <p className="text-xs opacity-60 mb-8" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{contact.formSubtitle}</p>

              {status === 'success' ? (
                <div className="border p-10 text-center" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <CheckCircle size={36} className="mx-auto mb-4" style={{ color: 'hsl(var(--success))' }} />
                  <p className="text-xl font-light mb-2" style={{ fontFamily: 'var(--font-heading)', color: 'var(--plum)' }}>{contact.successTitle}</p>
                  <p className="text-sm opacity-70" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }} role="status">{contact.successBody}</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  {/* Honeypot */}
                  <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" style={{ position: 'absolute', left: '-9999px' }} aria-hidden="true" />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                        Full Name <span className="opacity-70">*</span>
                      </label>
                      <input
                        name="name" required placeholder="Priya Sharma"
                        className="w-full px-4 py-3 text-sm border outline-none"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--gold-border-30)'; }}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                        Email <span className="opacity-70">*</span>
                      </label>
                      <input
                        name="email" type="email" required placeholder="you@email.com"
                        className="w-full px-4 py-3 text-sm border outline-none"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--gold-border-30)'; }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Phone</label>
                      <input
                        name="phone" type="tel" placeholder="+91 98765 43210"
                        className="w-full px-4 py-3 text-sm border outline-none"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                        onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
                        onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--gold-border-30)'; }}
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>Topic</label>
                      <select
                        name="topic"
                        className="w-full px-4 py-3 text-sm border outline-none appearance-none"
                        style={{ borderColor: 'var(--gold-border-30)', background: 'var(--ivory)', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                      >
                        {contact.topicOptions.map((opt) => (
                          <option key={opt}>{opt}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] tracking-widest uppercase mb-1.5 opacity-60" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>
                      Message <span className="opacity-70">*</span>
                    </label>
                    <textarea
                      name="message" required rows={5} placeholder="Tell us how we can help…"
                      className="w-full px-4 py-3 text-sm border outline-none resize-none"
                      style={{ borderColor: 'var(--gold-border-30)', background: 'transparent', fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}
                      onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--gold)'; }}
                      onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--gold-border-30)'; }}
                    />
                  </div>

                  {status === 'error' && (
                    <p className="text-xs" style={{ color: 'hsl(var(--destructive))', fontFamily: 'var(--font-sans)' }} role="alert">{errorMsg}</p>
                  )}

                  <button
                    type="submit" disabled={status === 'sending'}
                    className="w-full py-4 text-[12px] tracking-widest uppercase disabled:opacity-50 transition-opacity"
                    style={{ background: 'var(--plum)', color: 'var(--gold-light)', fontFamily: 'var(--font-sans)' }}
                  >
                    {status === 'sending' ? 'Sending…' : 'Send Message'}
                  </button>
                </form>
              )}
            </div>

            {/* Contact details */}
            <div className="space-y-4">
              {contact.details.map((detail, i) => (
                <div key={detail.id} className="flex items-start gap-4 p-5 border" style={{ borderColor: 'var(--gold-border-20)', background: 'var(--pearl)' }}>
                  <div className="w-9 h-9 flex items-center justify-center flex-shrink-0 border" style={{ borderColor: 'var(--gold-border-30)', color: 'var(--gold)' }}>
                    <DetailIcon index={i} />
                  </div>
                  <div>
                    <p className="text-[10px] tracking-widest uppercase opacity-50 mb-0.5" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{detail.label}</p>
                    <p className="text-sm" style={{ fontFamily: 'var(--font-sans)', color: 'var(--plum)' }}>{detail.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
