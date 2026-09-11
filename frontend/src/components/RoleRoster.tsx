import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useGsapAnimations } from '../hooks/useGsapAnimations';
import { publicApi } from '../utils/axios';
import { extractData, extractListItems, str } from '../utils/api';

interface Practice {
  id: string;
  title: string;
  roles: string[];
}

/**
 * The bench, stated in full.
 *
 * For a staffing business the most persuasive thing on the page is the depth
 * and specificity of the roster — a visitor scans for the role they need to
 * fill. Every role is taken from the published services, so this section adds
 * no content of its own and stays in step with the CMS.
 */
export const RoleRoster: React.FC = () => {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  useGsapAnimations(sectionRef);
  const [practices, setPractices] = useState<Practice[]>([]);

  useEffect(() => {
    let cancelled = false;

    publicApi
      .get('/public/services')
      .then((response) => {
        if (cancelled) return;
        setPractices(
          extractData(response.data)
            .filter((s) => s.isActive !== false)
            .map((s) => ({
              id: str(s.id),
              title: str(s.title),
              roles: extractListItems(str(s.content)),
            }))
            .filter((p) => p.roles.length > 0)
        );
      })
      .catch(() => {
        /* Nothing to show without published services. */
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (practices.length === 0) return null;

  const totalRoles = practices.reduce((sum, p) => sum + p.roles.length, 0);

  return (
    <section
      id="role-roster"
      aria-labelledby="roster-heading"
      className="on-dark bg-brand-black text-brand-white"
    >
      <div className="rf-container rf-section">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="rf-section-head">
            <h2 id="roster-heading" className="text-h2 font-extrabold text-brand-white">
              {totalRoles} roles you can hire from us
            </h2>
            <p className="rf-measure mt-4 text-lead text-onblack-muted">
              Across {practices.length} practices. Find the role you are missing and we will send
              matched profiles.
            </p>
          </div>

          <Link href="/contact" className="rf-btn rf-btn-primary shrink-0">
            Request profiles
          </Link>
        </div>

        {/* Grouped by practice so the list stays scannable rather than becoming
            one undifferentiated wall of job titles. */}
        <div
          data-reveal-group
          className="mt-12 grid gap-x-10 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
        >
          {practices.map((practice) => (
            <div key={practice.id}>
              <h3 className="border-b-2 border-brand-red pb-3 text-h4 font-bold text-brand-white">
                {/* inline-flex with a minimum height keeps the tap target at
                    or above the 24px guideline. */}
                <Link
                  href={`/services/${practice.id}`}
                  className="inline-flex min-h-6 items-center hover:text-brand-red"
                >
                  {practice.title}
                </Link>
              </h3>

              <ul className="mt-4 space-y-2.5">
                {practice.roles.map((role) => (
                  <li key={role} className="text-small text-onblack-muted">
                    {role}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
