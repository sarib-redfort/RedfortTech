/**
 * Form submissions go to the existing backend endpoint POST /public/contact
 * (fields: fullName, email, phone, subject, message — all required), so they
 * appear under Contact in the admin CMS. No backend change was needed.
 */
const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1').replace(/\/+$/, '');

export interface ContactPayload {
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

export async function submitContact(payload: ContactPayload): Promise<void> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}/public/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new Error('Could not reach the server. Check your connection and try again.');
  }
  if (!res.ok) {
    let msg = `The server rejected the request (${res.status}).`;
    try {
      const body = await res.json();
      const m = body?.message;
      if (Array.isArray(m)) msg = m.join(' ');
      else if (typeof m === 'string') msg = m;
    } catch {
      /* non-JSON error body */
    }
    throw new Error(msg);
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PHONE_RE = /^[+()\-.\s\d]{7,20}$/;
