import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Save, CheckCircle2, Loader2 } from 'lucide-react';
import { adminApi } from '../../utils/axios';
import toast from 'react-hot-toast';
import { extractOne } from '../../utils/api';

interface CaseStudiesPageApiResponse {
  title?: string;
  description?: string;
}

const API_BASE = '/admin/case-studies/page';

export const CaseStudiesPageView: React.FC = () => {
  const { cmsData, updateCaseStudiesPage } = useCMS();
  const [formData, setFormData] = useState(cmsData.caseStudiesPage);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Load the saved record so the form never shows stale placeholder copy.
  useEffect(() => {
    let cancelled = false;

    const fetchPage = async () => {
      try {
        const response = await adminApi.get(API_BASE);
        if (cancelled) return;

        const record = (extractOne(response.data) ?? {}) as CaseStudiesPageApiResponse;
        const { title, description } = record;
        if (title || description) {
          // The API stores 'title'; the CMS context calls it 'heading'.
          const loaded = {
            heading: title || formData.heading,
            description: description || formData.description,
          };
          setFormData(loaded);
          updateCaseStudiesPage(loaded);
        }
      } catch (err: any) {
        // A 404 simply means the record has not been created yet.
        if (err.response?.status !== 404) {
          console.warn('Case Studies Page GET error:', err.response?.data || err.message);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchPage();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const payload = {
      title: formData.heading,
      description: formData.description,
    };

    try {
      // PATCH updates the existing record; a 404 means we still need to create it.
      try {
        await adminApi.patch(API_BASE, payload);
        toast.success('Case Studies Page updated successfully!');
      } catch (patchErr: any) {
        if (patchErr.response?.status === 404) {
          await adminApi.post(API_BASE, payload);
          toast.success('Case Studies Page created successfully!');
        } else {
          throw patchErr;
        }
      }

      updateCaseStudiesPage(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      const message =
        err.response?.data?.message || err.message || 'Failed to save case studies page.';
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-20 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="h-64 bg-neutral-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-12">
      {/* Top Header & Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Case Studies Page</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage heading and description for the Case Studies Page.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedSuccess && (
            <span className="text-xs font-bold text-red-600 font-mono flex items-center gap-1.5 bg-red-50 px-3 py-2 rounded-xl border border-red-200 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-red-600" />
              <span>SAVED SUCCESSFULLY!</span>
            </span>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-3 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'SAVING...' : 'SAVE CASE STUDIES PAGE'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6 text-black shadow-sm">
        {/* Case Studies Page Heading */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            CASE STUDIES PAGE HEADING
          </label>
          <input
            type="text"
            required
            value={formData.heading}
            onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* Case Studies Page Description */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            CASE STUDIES PAGE DESCRIPTION
          </label>
          <textarea
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>
      </div>
    </form>
  );
};
