import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Save, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { adminApi } from '../../utils/axios';
import toast from 'react-hot-toast';
import { extractOne } from '../../utils/api';

interface ServicesPageApiResponse {
  title?: string;
  description?: string;
}

export const ServicesPageView: React.FC = () => {
  const { cmsData, updateServicesPage } = useCMS();
  const [formData, setFormData] = useState(cmsData.servicesPage);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasExistingRecord, setHasExistingRecord] = useState(false);

  // ---------------------------------------------------------------------------
  // FETCH existing services page data on mount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    const fetchServicesPage = async () => {
      try {
        setIsLoading(true);
        const response = await adminApi.get<ServicesPageApiResponse>('/admin/services/page');
        if (!cancelled && response.data) {
          // This endpoint wraps the record in { success, message, data }.
          const record = (extractOne(response.data) ?? {}) as ServicesPageApiResponse;
          const { title, description } = record;
          if (title || description) {
            // Backend returns 'title', but CMS uses 'heading'
            const updatedFormData = {
              heading: title || formData.heading,
              description: description || formData.description,
            };
            setFormData(updatedFormData);
            updateServicesPage(updatedFormData);
            setHasExistingRecord(true);
          }
        }
      } catch (err: any) {
        // Check if it's a 404 (record doesn't exist) or other error
        if (err.response?.status === 404) {
          // Record doesn't exist yet – this is expected for first-time setup
          console.log('Services Page: No existing record found (404)');
          setHasExistingRecord(false);
        } else {
          // Other error (network, server error, etc.) – log but don't crash
          console.warn('Services Page GET error (assuming no record exists):', err.response?.data || err.message);
          // Assume record does NOT exist to be safe (use POST instead of PATCH)
          setHasExistingRecord(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchServicesPage();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------------------------------------------------------
  // SAVE - Try PATCH first, fallback to POST if record doesn't exist
  // ---------------------------------------------------------------------------
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSaving(true);
    setSavedSuccess(false);

    try {
      // Service Page has NO image - send JSON, not FormData
      // CMS uses 'heading', but backend expects 'title'
      const payload = {
        title: formData.heading,
        description: formData.description,
      };

      // Log the payload to verify only title and description are sent
      console.log('Services Page - Saving payload:', payload);
      console.log('Services Page - Has existing record:', hasExistingRecord);

      // Try PATCH first (works for existing records)
      try {
        console.log('Services Page - Attempting PATCH /admin/services/page');
        await adminApi.patch('/admin/services/page', payload);
        console.log('Services Page - PATCH succeeded');
        toast.success('Services Page updated successfully!');
        setHasExistingRecord(true);
      } catch (patchErr: any) {
        console.log('Services Page - PATCH failed:', patchErr.response?.status, patchErr.response?.data);
        // If PATCH fails with 404, the record doesn't exist yet, try POST
        if (patchErr.response?.status === 404) {
          console.log('Services Page - PATCH returned 404, trying POST...');
          await adminApi.post('/admin/services/page', payload);
          console.log('Services Page - POST succeeded');
          toast.success('Services Page created successfully!');
          setHasExistingRecord(true);
        } else {
          // Other error (400, 500, etc.) - throw to outer catch
          console.error('Services Page - PATCH failed with non-404 error:', patchErr.response?.data);
          throw patchErr;
        }
      }

      // Update local context on success
      updateServicesPage(formData);

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Services Page save error:', err);
      // Show actual backend error message
      const backendMessage = err.response?.data?.message;
      const errorMessage = backendMessage || err.message || 'Failed to save services page. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  // ---------------------------------------------------------------------------
  // Loading state – show skeleton
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-8 pb-12">
        <div className="h-20 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="h-64 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="h-48 bg-neutral-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-8 pb-12">
      {/* Top Header & Save Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">PAGE EDITING</p>
          <h1 className="text-2xl font-black text-black">Services Page</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage heading and description for the Services Page.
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
            {isSaving ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? 'SAVING...' : 'SAVE SERVICES PAGE'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6 text-black shadow-sm">
        {/* Services Page Heading */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            SERVICES PAGE HEADING *
          </label>
          <input
            type="text"
            required
            value={formData.heading}
            onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
            placeholder="e.g. End-to-End Enterprise Technology Engineering"
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* Services Page Description */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            SERVICES PAGE DESCRIPTION *
          </label>
          <textarea
            rows={4}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Describe your services..."
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* Info Note */}
        <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-600 flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>Service Cards are managed separately in the "Services Cards" section.</span>
        </div>
      </div>
    </form>
  );
};