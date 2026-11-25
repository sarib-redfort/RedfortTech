import React, { useRef, useState } from 'react';
import { CheckCircle2, Mail, MapPin, Phone, Printer } from 'lucide-react';
import { COMPANY } from '../config';
import { CONTACT } from '../content';
import { Field } from '../Field';
import { SocialLinks } from '../Footer';
import { useSeo } from '../seo';
import { EMAIL_RE, PHONE_RE, submitContact } from '../submit';
import { Arrow, Edge, PageHero, SectionHeader } from '../ui';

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

  const shell = 'border-t-2 border-site-red bg-site-paper p-6 sm:p-10';

  if (status === 'sent') {
    return (
      <div role="status" className={`${shell} flex flex-col items-start`}>
        <CheckCircle2 className="h-12 w-12 text-site-red" strokeWidth={1.5} aria-hidden="true" />
        <h3 className="mt-5 font-display text-2xl font-bold text-s-strong">Message sent</h3>
        <p className="mt-2">
          Thanks, {values.fullName.split(' ')[0]}. Our team will reply to {values.email} within one business day.
        </p>
        <button
          type="button"
          className="site-btn site-btn-outline mt-8"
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
    <form ref={formRef} noValidate onSubmit={onSubmit} className={`${shell} space-y-5`} aria-labelledby="form-title">
      <h2 id="form-title" className="site-subtitle">
        Send us a message
      </h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field id="c-fullName" label="Full name" required error={errors.fullName}>
          {(p) => <input {...p} className="site-input !bg-white" autoComplete="name" value={values.fullName} onChange={set('fullName')} />}
        </Field>
        <Field id="c-email" label="Email" required error={errors.email}>
          {(p) => <input {...p} type="email" className="site-input !bg-white" autoComplete="email" value={values.email} onChange={set('email')} />}
        </Field>
        <Field id="c-phone" label="Phone" required error={errors.phone}>
          {(p) => <input {...p} type="tel" className="site-input !bg-white" autoComplete="tel" value={values.phone} onChange={set('phone')} />}
        </Field>
        <Field id="c-subject" label="Subject" required error={errors.subject}>
          {(p) => <input {...p} className="site-input !bg-white" value={values.subject} onChange={set('subject')} />}
        </Field>
      </div>
      <Field id="c-message" label="Message" required error={errors.message}>
        {(p) => <textarea {...p} rows={6} className="site-input !bg-white" value={values.message} onChange={set('message')} />}
      </Field>
      {status === 'error' && (
        <p role="alert" className="border-l-2 border-site-red bg-white px-4 py-3 text-sm text-[#8a0f14]">
          Your message was not sent. {serverError} You can also email{' '}
          <a className="underline" href={`mailto:${COMPANY.email}`}>
            {COMPANY.email}
          </a>
          .
        </p>
      )}
      <button type="submit" className="site-btn site-btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? 'Sending…' : 'Send message'}
        {status !== 'sending' && <Arrow />}
      </button>
    </form>
  );
};

const InfoRow: React.FC<{ icon: React.ReactNode; title: string; children: React.ReactNode }> = ({ icon, title, children }) => (
  <div className="flex gap-5 border-b border-s-line py-6 first:pt-0">
    <span className="mt-0.5 text-site-red">{icon}</span>
    <div className="min-w-0">
      <p className="text-sm font-semibold text-s-muted">{title}</p>
      <div className="mt-1.5 text-s-strong">{children}</div>
    </div>
  </div>
);

export const ContactPage: React.FC = () => {
  useSeo({
    title: 'Contact - RedFort Tech',
    description:
      'Contact RedFort Tech in Falls Church, VA: call (571) 423-0424, email info@redforttech.com, or send a message to our team.',
  });

  return (
    <>
      <PageHero
        size="short"
        scene
        slides={['2024/06/shot-handsome-businessman-explaining-project-his-colleagues-coworking-place-1024x683.jpg']}
        lines={CONTACT.heroLines as [string, string]}
        intro={CONTACT.intro}
        eyebrow="Contact RedFort Tech"
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]}
      />

      <section className="site-light relative py-24 lg:py-32">
        <Edge color="white" />
        <div className="site-container grid gap-14 lg:grid-cols-[5fr_7fr] lg:gap-20">
          <div>
            <SectionHeader title="Contact Details" />
            <address data-fade="0.15" className="mt-10 not-italic">
              <InfoRow icon={<MapPin className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />} title="Our address">
                {COMPANY.addressLines[0]}
                <br />
                {COMPANY.addressLines[1]}
              </InfoRow>
              <InfoRow icon={<Phone className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />} title="Our phones">
                <p>
                  Company Main:{' '}
                  <a href={COMPANY.phoneHref} className="font-semibold hover:text-site-red">
                    {COMPANY.phone}
                  </a>
                </p>
                <p className="mt-0.5 flex items-center gap-1.5 text-s-fg">
                  <Printer className="h-4 w-4 text-s-muted" aria-hidden="true" />
                  Company Fax: {COMPANY.fax}
                </p>
              </InfoRow>
              <InfoRow icon={<Mail className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />} title="Email address">
                <a href={`mailto:${COMPANY.email}`} className="break-all font-semibold hover:text-site-red">
                  {COMPANY.email}
                </a>
              </InfoRow>
            </address>
            <p className="mt-8 text-sm font-semibold text-s-muted">Visit us on social networks</p>
            <SocialLinks className="mt-3 [&_a]:!border-[#cfcdc7] [&_a]:!text-site-black [&_a:hover]:!text-white" />
            <p className="mt-10 leading-relaxed">{CONTACT.outro}</p>
          </div>
          <div data-fade="0.2">
            <ContactForm />
          </div>
        </div>
      </section>

      <section aria-label="Map" className="site-paper relative">
        <Edge color="paper" flip />
        <iframe
          title="Map showing RedFort Tech at 2251 Pimmit Dr, Falls Church, VA"
          src={CONTACT.mapSrc}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="block h-[28rem] w-full border-0 grayscale"
        />
      </section>
    </>
  );
};
