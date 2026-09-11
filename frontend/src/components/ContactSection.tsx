import React, { useState, useRef } from 'react';
import apiClient from '../utils/axios';
import { AlertCircle, Check, Mail, MapPin, Phone } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { useGsapAnimations } from '../hooks/useGsapAnimations';

/** Field definitions drive both the markup and the error wiring. */
// Ordered so the four inputs fill the two-column grid exactly; with the
// previous order the email row left an empty half.
const FIELDS = [
  { name: 'fullName', label: 'Full name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email address', type: 'email', autoComplete: 'email' },
  { name: 'contactNumber', label: 'Contact number', type: 'tel', autoComplete: 'tel' },
  { name: 'subject', label: 'Subject', type: 'text', autoComplete: 'off' },
] as const;

interface ContactSectionProps {
  /** On the contact page this block is the page's main heading. */
  headingLevel?: 'h1' | 'h2';
}

export const ContactSection: React.FC<ContactSectionProps> = ({ headingLevel = 'h2' }) => {
  const Heading = headingLevel;
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const { cmsData } = useCMS();

  const heading = cmsData.contactPage?.heading || 'Get In Touch With Our Architects';
  const description = cmsData.contactPage?.description || '';
  const email = cmsData.settings?.email || '';
  const phone = cmsData.settings?.phone || '';
  const address = cmsData.settings?.address || '';

  const [formData, setFormData] = useState({
    fullName: '',
    contactNumber: '',
    email: '',
    subject: '',
    message: '',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [apiError, setApiError] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState('');

  const validate = (data = formData) => {
    const newErrors: Record<string, string> = {};

    if (!data.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }

    const phoneDigits = data.contactNumber.replace(/\D/g, '');
    if (!data.contactNumber.trim()) {
      newErrors.contactNumber = 'Contact Number is required.';
    } else if (phoneDigits.length < 7 || phoneDigits.length > 15) {
      newErrors.contactNumber = 'Please enter a valid contact number (7-15 digits).';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!data.email.trim()) {
      newErrors.email = 'Email Address is required.';
    } else if (!emailRegex.test(data.email.trim())) {
      newErrors.email = 'Please enter a valid email address.';
    }

    if (!data.subject.trim()) {
      newErrors.subject = 'Subject is required.';
    }

    if (!data.message.trim()) {
      newErrors.message = 'Message is required.';
    }

    return newErrors;
  };

  const handleChange = (field: string, value: string) => {
    const updated = { ...formData, [field]: value };
    setFormData(updated);
    if (touched[field]) {
      setErrors(validate(updated));
    }
  };

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(validate());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setApiError(null);
    setTouched({
      fullName: true,
      contactNumber: true,
      email: true,
      subject: true,
      message: true,
    });
    const validationErrors = validate();
    if (Object.keys(validationErrors).length === 0) {
      setIsSubmitting(true);
      try {
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.contactNumber.trim(),
          subject: formData.subject.trim(),
          message: formData.message.trim(),
        };
        await apiClient.post('/public/contact', payload);
        setSubmittedName(formData.fullName.trim());
        setSubmitted(true);
        setErrors({});
        setFormData({ fullName: '', contactNumber: '', email: '', subject: '', message: '' });
        setTouched({});
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message ||
          err?.response?.data?.error ||
          'Failed to submit your request. Please try again later.';
        setApiError(errorMessage);
      } finally {
        setIsSubmitting(false);
      }
    } else {
      setErrors(validationErrors);
    }
  };

  const showError = (field: string) => touched[field] && errors[field];

  const contactDetails = [
    { value: email, href: `mailto:${email}`, Icon: Mail, label: 'Email' },
    { value: phone, href: `tel:${phone.replace(/[^+\d]/g, '')}`, Icon: Phone, label: 'Phone' },
    { value: address, href: undefined, Icon: MapPin, label: 'Address' },
  ].filter((d) => Boolean(d.value));

  return (
    <section
      id="contact-section"
      aria-labelledby="contact-heading"
      className="on-dark rf-section bg-brand-black text-brand-white"
    >
      <div className="rf-container" ref={sectionRef}>
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Invitation and contact details */}
          <div className="lg:col-span-5">
            <div className="rf-section-head">
              <Heading id="contact-heading" className="text-h1 font-extrabold text-brand-white">
                {heading}
              </Heading>
            </div>

            {description && (
              <p className="rf-measure mt-6 text-lead text-onblack-muted">{description}</p>
            )}

            {contactDetails.length > 0 && (
              <dl className="mt-10 space-y-5 border-t border-onblack-line pt-8">
                {contactDetails.map(({ value, href, Icon, label }) => (
                  <div key={label} className="flex items-start gap-4">
                    <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand-red" aria-hidden="true" />
                    <div>
                      <dt className="text-micro text-onblack-muted">{label}</dt>
                      <dd className="mt-0.5 text-brand-white">
                        {href ? (
                          <a href={href} className="inline-flex min-h-7 items-center rounded-xs hover:underline">
                            {value}
                          </a>
                        ) : (
                          value
                        )}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
            )}
          </div>

          {/* Form */}
          <div className="lg:col-span-7">
            {submitted ? (
              <div className="rounded-sm border border-onblack-line p-8">
                <Check className="h-8 w-8 text-brand-red" aria-hidden="true" />
                <h3 className="mt-4 text-h3 font-bold text-brand-white">
                  Thanks{submittedName ? `, ${submittedName}` : ''} — your message is in.
                </h3>
                <p className="mt-2 text-onblack-muted">
                  A member of the team will reply to the address you gave us.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="rf-btn rf-btn-onblack mt-6"
                >
                  Send another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="rounded-sm border border-onblack-line p-6 sm:p-8">
                {apiError && (
                  <p
                    role="alert"
                    className="mb-6 flex items-start gap-2 rounded-sm border border-brand-red p-3 text-small text-brand-white"
                  >
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-brand-red" aria-hidden="true" />
                    <span>{apiError}</span>
                  </p>
                )}

                <div className="grid gap-5 sm:grid-cols-2">
                  {FIELDS.map((field) => (
                    <div key={field.name}>
                      <label htmlFor={field.name} className="rf-label text-onblack-muted">
                        {field.label}
                      </label>
                      <input
                        id={field.name}
                        name={field.name}
                        type={field.type}
                        autoComplete={field.autoComplete}
                        required
                        value={formData[field.name]}
                        onChange={(e) => handleChange(field.name, e.target.value)}
                        onBlur={() => handleBlur(field.name)}
                        aria-invalid={showError(field.name) ? true : undefined}
                        aria-describedby={showError(field.name) ? `${field.name}-error` : undefined}
                        className="rf-input"
                      />
                      {showError(field.name) && (
                        <p id={`${field.name}-error`} className="rf-field-error">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{errors[field.name]}</span>
                        </p>
                      )}
                    </div>
                  ))}

                  <div className="sm:col-span-2">
                    <label htmlFor="message" className="rf-label text-onblack-muted">
                      Message
                    </label>
                    <textarea
                      id="message"
                      name="message"
                      rows={5}
                      required
                      value={formData.message}
                      onChange={(e) => handleChange('message', e.target.value)}
                      onBlur={() => handleBlur('message')}
                      aria-invalid={showError('message') ? true : undefined}
                      aria-describedby={showError('message') ? 'message-error' : undefined}
                      className="rf-input resize-y"
                    />
                    {showError('message') && (
                      <p id="message-error" className="rf-field-error">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.message}</span>
                      </p>
                    )}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rf-btn rf-btn-primary mt-7 w-full sm:w-auto"
                >
                  {isSubmitting ? 'Sending…' : 'Send message'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
