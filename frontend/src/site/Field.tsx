import React from 'react';

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  hint?: string;
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string; required?: boolean }) => React.ReactNode;
}

/** Label + control + inline error, wired for screen readers. */
export const Field: React.FC<FieldProps> = ({ id, label, error, required, hint, children }) => {
  const describedBy = [error ? `${id}-error` : '', hint ? `${id}-hint` : ''].filter(Boolean).join(' ') || undefined;
  return (
    <div>
      <label htmlFor={id} className="site-label">
        {label}
        {required ? (
          <span className="text-site-red" aria-hidden="true">
            {' '}
            *
          </span>
        ) : (
          <span className="ml-1 font-normal normal-case tracking-normal text-site-muted">(optional)</span>
        )}
      </label>
      {children({ id, 'aria-invalid': !!error, 'aria-describedby': describedBy, required })}
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1.5 text-sm text-site-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-sm font-semibold text-[#b01316]">
          {error}
        </p>
      )}
    </div>
  );
};
