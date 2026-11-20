import React, { useRef, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Printer } from 'lucide-react';
import { COMPANY } from '../config';
import { CONTACT } from '../content';
import { Field } from '../Field';
import { SocialLinks } from '../Footer';
import { useSeo } from '../seo';
import { EMAIL_RE, PHONE_RE, submitContact } from '../submit';
import { BG, PageHero } from '../ui';

type Values = { fullName: string; email: string; phone: string; subject: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;

const validate = (v: Values): Errors => {
  const e: Errors = {};
  if (!v.fullName.trim()) e.fullName = 'Enter your full name.';
  if (!v.email.trim()) e.email = 'Enter your email address.';
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'Enter an email address like name@agency.gov.';
  if (!v.phone.trim()) e.phone = 'Enter a phone number so we can call you back.';
  else if (!PHONE_RE.test(v.phone.trim())) e.phone = 'Use digits, spaces, +, ( ) or - only.';
  if (!v.subject.trim()) e.subject = 'Enter a subject.';
  if (v.message.trim().length < 10) e.message = 'Write at least 10 characters.';
  return e;
};

/** Defect 2: the source Contact page had no form. */
const ContactForm: React.FC = () => {
  const [values, setValues] = useState<Values>({ fullName: '', email: '', phone: '', subject: '', message: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const formRef = useRef<HTMLFormElement>(null);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate(values);
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#c-${first}`)?.focus();
      return;
    }
    setStatus('sending');
    setServerError('');
    try {
      await submitContact({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: values.subject.trim(),
        message: values.message.trim(),
      });
      setStatus('sent');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div role="status" className="flex flex-col items-start border border-site-line bg-white p-8">
        <CheckCircle2 className="h-10 w-10 text-green-700" aria-hidden="true" />
        <h3 className="mt-4 font-mont text-xl font-bold text-site-ink">Message sent</h3>
        <p className="mt-2">
          Thanks, {values.fullName.split(' ')[0]}. Our team will reply to {values.email} within one business day.
        </p>
        <button
          type="button"
          className="site-btn mt-6"
          onClick={() => {
            setValues({ fullName: '', email: '', phone: '', subject: '', message: '' });
            setStatus('idle');
          }}
        >
          Send another message
        </button>
      </div>
    );
  }

  return (
    <form ref={formRef} noValidate onSubmit={onSubmit} className="space-y-5 border border-site-line bg-white p-6 sm:p-8" aria-labelledby="form-title">
      <h2 id="form-title" className="font-mont text-2xl font-bold !text-site-navy">
        Send us a message
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-fullName" label="Full name" required error={errors.fullName}>
          {(p) => <input {...p} className="site-input" autoComplete="name" value={values.fullName} onChange={set('fullName')} />}
        </Field>
        <Field id="c-email" label="Email" required error={errors.email}>
          {(p) => <input {...p} type="email" className="site-input" autoComplete="email" value={values.email} onChange={set('email')} />}
        </Field>
        <Field id="c-phone" label="Phone" required error={errors.phone}>
          {(p) => <input {...p} type="tel" className="site-input" autoComplete="tel" value={values.phone} onChange={set('phone')} />}
        </Field>
        <Field id="c-subject" label="Subject" required error={errors.subject}>
          {(p) => <input {...p} className="site-input" value={values.subject} onChange={set('subject')} />}
        </Field>
      </div>
      <Field id="c-message" label="Message" required error={errors.message}>
        {(p) => <textarea {...p} rows={6} className="site-input" value={values.message} onChange={set('message')} />}
      </Field>
      {status === 'error' && (
        <p role="alert" className="border-l-4 border-site-red bg-red-50 px-4 py-3 text-sm text-[#8a0f14]">
          Your message was not sent. {serverError} You can also email{' '}
          <a className="underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          .
        </p>
      )}
      <button type="submit" className="site-btn site-btn-solid w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
};

export const ContactPage: React.FC = () => {
  useSeo({
    title: 'Contact - RedFort Tech',
    description:
      'Contact RedFort Tech in Falls Church, VA: call (571) 423-0424, email info@redforttech.com, or send a message to our team.',
  });

  return (
    <>
      <PageHero
        variant="split"
        slides={['2019/04/ContactTitle.png']}
        lines={CONTACT.heroLines as [string, string]}
        intro={CONTACT.intro}
        backdrop="#2c2e3d"
        overlay={0.35}
        size="short"
        eyebrow="Contact RedFort Tech"
        waveTo={BG.gray}
      />

      <section className="bg-site-gray py-16 md:py-20">
        <div className="site-container grid gap-10 lg:grid-cols-[2fr_3fr]">
          <div>
            <h2 className="site-h2 !text-site-navy">Contact Details</h2>
            <span className="site-rule mt-5" aria-hidden="true" />
            <address className="mt-8 space-y-6 not-italic">
              <div className="flex gap-4">
                <MapPin className="mt-1 h-5 w-5 shrink-0 text-site-red" aria-hidden="true" />
                <div>
                  <p className="font-mont text-xs font-bold uppercase tracking-wider text-site-ink">Our address</p>
                  <p className="mt-1">
                    {COMPANY.addressLines[0]}
                    <br />
                    {COMPANY.addressLines[1]}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <Phone className="mt-1 h-5 w-5 shrink-0 text-site-red" aria-hidden="true" />
                <div>
                  <p className="font-mont text-xs font-bold uppercase tracking-wider text-site-ink">Our phones</p>
                  <p className="mt-1">
                    Company Main:{' '}
                    <a href={COMPANY.phoneHref} className="text-site-ink underline-offset-2 hover:underline">
                      {COMPANY.phone}
                    </a>
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Printer className="h-4 w-4 text-site-muted" aria-hidden="true" />
                    Company Fax: {COMPANY.fax}
                  </p>
                </div>
              </div>
              <div className="flex gap-4">
                <Mail className="mt-1 h-5 w-5 shrink-0 text-site-red" aria-hidden="true" />
                <div>
                  <p className="font-mont text-xs font-bold uppercase tracking-wider text-site-ink">Email address</p>
                  <a href={`mailto:${COMPANY.email}`} className="mt-1 inline-block text-site-ink underline-offset-2 hover:underline">
                    {COMPANY.email}
                  </a>
                </div>
              </div>
            </address>
            <p className="mt-8 font-mont text-xs font-bold uppercase tracking-wider text-site-ink">Visit us on social networks</p>
            <div className="mt-2 inline-block bg-site-header">
              <SocialLinks />
            </div>
            <p className="mt-8 leading-relaxed">{CONTACT.outro}</p>
          </div>
          <ContactForm />
        </div>
      </section>

      <section aria-label="Map">
        <iframe
          title="Map showing RedFort Tech at 2251 Pimmit Dr, Falls Church, VA"
          src={CONTACT.mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[26rem] w-full border-0"
        />
      </section>
    </>
  );
};
