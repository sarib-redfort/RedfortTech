import React, { useMemo, useRef, useState } from 'react';
import { CheckCircle2, Heart, Trash2 } from 'lucide-react';
import { COMPANY, media } from '../config';
import { Field } from '../Field';
import { quote, useQuote, useWishlist, wishlist } from '../lists';
import { useSeo } from '../seo';
import { EMAIL_RE, PHONE_RE, submitContact } from '../submit';
import { Arrow, Edge, PageHeader as Header } from '../ui';

type Values = { fullName: string; email: string; phone: string; organization: string; notes: string };
type Errors = Partial<Record<keyof Values | 'items', string>>;

const PageHeader: React.FC<{ title: string; intro: string }> = ({ title, intro }) => (
  <Header title={title} intro={intro} crumbs={[{ label: 'Home', href: '/' }, { label: 'Shop', href: '/shop/' }, { label: title }]} />
);

/** Defect 3: replaces the broken [yith_ywraq_request_quote] shortcode. Also serves /cart/ and /checkout/. */
export const RequestQuotePage: React.FC = () => {
  useSeo({ title: 'Request a Quote - RedFort Tech', description: 'Send RedFort Technologies a quote request for products and services.', noindex: true });
  const items = useQuote();
  const [values, setValues] = useState<Values>({ fullName: '', email: '', phone: '', organization: '', notes: '' });
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [serverError, setServerError] = useState('');
  const [sentCount, setSentCount] = useState(0);
  const formRef = useRef<HTMLFormElement>(null);
  const total = useMemo(() => items.reduce((n, i) => n + i.qty, 0), [items]);

  const set = (k: keyof Values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (!values.fullName.trim()) errs.fullName = 'Enter your full name.';
    if (!values.email.trim()) errs.email = 'Enter your email address.';
    else if (!EMAIL_RE.test(values.email.trim())) errs.email = 'Enter an email address like name@agency.gov.';
    if (!values.phone.trim()) errs.phone = 'Enter a phone number.';
    else if (!PHONE_RE.test(values.phone.trim())) errs.phone = 'Use digits, spaces, +, ( ) or - only.';
    if (!items.length && values.notes.trim().length < 10) errs.notes = 'Your list is empty — describe what you need (at least 10 characters).';
    setErrors(errs);
    const first = Object.keys(errs)[0];
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`#q-${first}`)?.focus();
      return;
    }

    const lines = items.map((i) => `- ${i.sku} × ${i.qty}${i.name !== i.sku ? ` — ${i.name}` : ''}`);
    const message = [
      values.organization.trim() && `Organization: ${values.organization.trim()}`,
      items.length ? `Items (${items.length} lines, ${total} units):\n${lines.join('\n')}` : 'Items: none listed',
      values.notes.trim() && `Notes:\n${values.notes.trim()}`,
    ]
      .filter(Boolean)
      .join('\n\n');

    setStatus('sending');
    setServerError('');
    try {
      await submitContact({
        fullName: values.fullName.trim(),
        email: values.email.trim(),
        phone: values.phone.trim(),
        subject: `Quote request — ${items.length} item${items.length === 1 ? '' : 's'}`,
        message,
      });
      setSentCount(items.length);
      quote.clear();
      setStatus('sent');
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Something went wrong.');
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <>
        <PageHeader title="Request a Quote" intro="Thank you." />
        <section className="site-light relative py-20">
          <Edge color="white" />
          <div role="status" className="site-container max-w-2xl text-center">
            <CheckCircle2 className="mx-auto h-14 w-14 text-site-red" aria-hidden="true" />
            <h2 className="site-subtitle mt-5">Quote request sent</h2>
            <p className="mt-3">
              We received your request{sentCount ? ` for ${sentCount} product${sentCount === 1 ? '' : 's'}` : ''}. Our team will reply to{' '}
              <strong>{values.email}</strong> with pricing and availability within one business day.
            </p>
            <a href="/shop/" className="site-btn site-btn-dark mt-8">
              Continue browsing <Arrow />
            </a>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageHeader
        title="Request a Quote"
        intro="Prices are quoted per order. List the products you need, add your details, and our team will reply with pricing and availability."
      />
      <section className="site-light relative py-16 md:py-20">
        <Edge color="white" />
        <div className="site-container grid gap-10 lg:grid-cols-[3fr_2fr]">
          <div>
            <h2 className="site-subtitle">
              Your list{' '}
              <span className="text-base font-semibold tracking-normal text-s-muted">
                ({items.length} product{items.length === 1 ? '' : 's'}, {total} unit{total === 1 ? '' : 's'})
              </span>
            </h2>
            {items.length === 0 ? (
              <div className="mt-6 border border-dashed border-s-line-strong px-6 py-12 text-center">
                <p className="font-semibold text-s-strong">Your quote list is empty.</p>
                <p className="mt-2 text-s-muted">Add products from the shop, or describe what you need in the form.</p>
                <a href="/shop/" className="site-btn site-btn-dark mt-6">
                  Browse products
                </a>
              </div>
            ) : (
              <ul className="mt-6 divide-y divide-s-line border-y border-s-line">
                {items.map((i) => (
                  <li key={i.slug} className="flex flex-wrap items-center gap-4 py-4">
                    <div className="min-w-0 flex-1">
                      <a href={`/product/${i.slug}/`} className="font-display text-[0.9375rem] font-bold text-s-strong hover:text-site-red">
                        {i.sku}
                      </a>
                      {i.name !== i.sku && <p className="truncate text-sm text-s-muted">{i.name}</p>}
                    </div>
                    <label className="flex items-center gap-2 text-sm">
                      <span className="sr-only">Quantity of {i.sku}</span>
                      <span aria-hidden="true" className="text-s-muted">
                        Qty
                      </span>
                      <input
                        type="number"
                        min={1}
                        max={9999}
                        inputMode="numeric"
                        value={i.qty}
                        onChange={(e) => quote.setQty(i.slug, Number(e.target.value))}
                        className="site-input !min-h-10 !w-20 text-center"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => quote.remove(i.slug)}
                      className="flex h-10 w-10 items-center justify-center text-s-muted hover:bg-s-surface hover:text-site-red"
                      aria-label={`Remove ${i.sku}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <form ref={formRef} noValidate onSubmit={onSubmit} className="h-fit space-y-5 border-t-2 border-site-red bg-site-paper p-6 sm:p-8" aria-labelledby="quote-form-title">
            <h2 id="quote-form-title" className="site-subtitle">
              Your details
            </h2>
            <Field id="q-fullName" label="Full name" required error={errors.fullName}>
              {(p) => <input {...p} className="site-input" autoComplete="name" value={values.fullName} onChange={set('fullName')} />}
            </Field>
            <Field id="q-email" label="Email" required error={errors.email}>
              {(p) => <input {...p} type="email" className="site-input" autoComplete="email" value={values.email} onChange={set('email')} />}
            </Field>
            <Field id="q-phone" label="Phone" required error={errors.phone}>
              {(p) => <input {...p} type="tel" className="site-input" autoComplete="tel" value={values.phone} onChange={set('phone')} />}
            </Field>
            <Field id="q-organization" label="Agency / organization" error={errors.organization}>
              {(p) => <input {...p} className="site-input" autoComplete="organization" value={values.organization} onChange={set('organization')} />}
            </Field>
            <Field
              id="q-notes"
              label="Notes"
              required={items.length === 0}
              error={errors.notes}
              hint="Delivery address, deadline, contract vehicle (e.g. GSA MAS), or items not in the catalog."
            >
              {(p) => <textarea {...p} rows={5} className="site-input" value={values.notes} onChange={set('notes')} />}
            </Field>
            {status === 'error' && (
              <p role="alert" className="border border-site-red/40 bg-[#fdf2f2] px-4 py-3 text-sm text-[#8a0f14]">
                Your request was not sent. {serverError} Your list is kept — try again, or email{' '}
                <a className="underline" href={`mailto:${COMPANY.email}`}>
                  {COMPANY.email}
                </a>
                .
              </p>
            )}
            <button type="submit" className="site-btn site-btn-primary w-full" disabled={status === 'sending'}>
              {status === 'sending' ? 'Sending…' : 'Send quote request'}
            </button>
          </form>
        </div>
      </section>
    </>
  );
};

/** Defect 3: /wishlist/ printed a raw shortcode on the source. */
export const WishlistPage: React.FC = () => {
  useSeo({ title: 'Wishlist - RedFort Tech', description: 'Products you saved on RedFort Tech.', noindex: true });
  const items = useWishlist();
  return (
    <>
      <PageHeader title="Wishlist" intro="Products you saved on this device. Move them to a quote request when you’re ready." />
      <section className="site-light relative py-16 md:py-20">
        <Edge color="white" />
        <div className="site-container">
          {items.length === 0 ? (
            <div className="border border-dashed border-s-line-strong px-6 py-16 text-center">
              <Heart className="mx-auto h-10 w-10 text-s-muted" aria-hidden="true" />
              <p className="mt-4 font-semibold text-s-strong">Your wishlist is empty.</p>
              <p className="mt-1 text-s-muted">Tap the heart on any product to save it here.</p>
              <a href="/shop/" className="site-btn site-btn-dark mt-6">
                Browse products
              </a>
            </div>
          ) : (
            <>
              <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <p className="text-s-muted">
                  {items.length} saved product{items.length === 1 ? '' : 's'}
                </p>
                <button
                  type="button"
                  className="site-btn site-btn-dark"
                  onClick={() => items.forEach((i) => quote.add({ slug: i.slug, sku: i.sku, name: i.name }))}
                >
                  Add all to quote
                </button>
              </div>
              <ul className="divide-y divide-s-line border-y border-s-line">
                {items.map((i) => (
                  <li key={i.slug} className="flex flex-wrap items-center gap-4 py-4">
                    <div className="h-20 w-20 shrink-0 overflow-hidden border border-s-line bg-white p-1">
                      {i.thumb && <img src={media(i.thumb)} alt="" loading="lazy" className="h-full w-full object-contain" />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <a href={`/product/${i.slug}/`} className="font-display text-[0.9375rem] font-bold text-s-strong hover:text-site-red">
                        {i.sku}
                      </a>
                      {i.name !== i.sku && <p className="line-clamp-2 text-sm text-s-muted">{i.name}</p>}
                    </div>
                    <button type="button" className="site-btn site-btn-outline site-btn-sm" onClick={() => quote.add({ slug: i.slug, sku: i.sku, name: i.name })}>
                      Add to quote
                    </button>
                    <button
                      type="button"
                      onClick={() => wishlist.remove(i.slug)}
                      className="flex h-10 w-10 items-center justify-center text-s-muted hover:bg-s-surface hover:text-site-red"
                      aria-label={`Remove ${i.sku} from wishlist`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </section>
    </>
  );
};
