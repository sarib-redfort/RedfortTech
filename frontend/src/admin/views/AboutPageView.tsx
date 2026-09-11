import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Save, CheckCircle2, AlertCircle, Loader2 } from 'lucide-react';
import { ImagePickerField } from '../components/ImagePickerField';
import { adminApi } from '../../utils/axios';
import toast from 'react-hot-toast';
import { extractOne } from '../../utils/api';

interface AboutPageApiResponse {
  aboutHeading?: string;
  aboutDescription?: string;
  missionHeading?: string;
  missionDescription?: string;
  image?: string;
}

export const AboutPageView: React.FC = () => {
  const { cmsData, updateAboutPage } = useCMS();
  const [formData, setFormData] = useState(cmsData.aboutPage);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [hasExistingRecord, setHasExistingRecord] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  // ---------------------------------------------------------------------------
  // FETCH existing about page data on mount
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let cancelled = false;

    const fetchAboutPage = async () => {
      try {
        setIsLoading(true);
        const response = await adminApi.get<AboutPageApiResponse>('/admin/about-page');
        if (!cancelled && response.data) {
          // This endpoint wraps the record in { success, message, data }.
          const record = (extractOne(response.data) ?? {}) as AboutPageApiResponse;
          const { aboutHeading, aboutDescription, missionHeading, missionDescription, image } = record;
          if (aboutHeading || aboutDescription || missionHeading || missionDescription) {
            const updatedFormData = {
              heading: aboutHeading || formData.heading,
              description: aboutDescription || formData.description,
              missionHeading: missionHeading || formData.missionHeading,
              missionDescription: missionDescription || formData.missionDescription,
              missionImage: image || formData.missionImage,
            };
            setFormData(updatedFormData);
            updateAboutPage(updatedFormData);
            setHasExistingRecord(true);
          }
        }
      } catch (err: any) {
        if (err.response?.status === 404) {
          console.log('About Page: No existing record found (404)');
          setHasExistingRecord(false);
        } else {
          console.warn('About Page GET error (assuming no record exists):', err.response?.data || err.message);
          setHasExistingRecord(false);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    fetchAboutPage();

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
      // About Page has an image - use FormData
      const fd = new FormData();
      fd.append('aboutHeading', formData.heading);
      fd.append('aboutDescription', formData.description);
      fd.append('missionHeading', formData.missionHeading);
      fd.append('missionDescription', formData.missionDescription);
      
      // Only append image if a new file was selected
      if (imageFile) {
        fd.append('image', imageFile);
      }

      console.log('About Page - Saving with FormData');
      console.log('About Page - Has existing record:', hasExistingRecord);

      // Try PATCH first (works for existing records)
      try {
        console.log('About Page - Attempting PATCH /admin/about-page');
        await adminApi.patch('/admin/about-page', fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
        });
        console.log('About Page - PATCH succeeded');
        toast.success('About Page updated successfully!');
        setHasExistingRecord(true);
      } catch (patchErr: any) {
        console.log('About Page - PATCH failed:', patchErr.response?.status, patchErr.response?.data);
        // If PATCH fails with 404, the record doesn't exist yet, try POST
        if (patchErr.response?.status === 404) {
          console.log('About Page - PATCH returned 404, trying POST...');
          await adminApi.post('/admin/about-page', fd, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          console.log('About Page - POST succeeded');
          toast.success('About Page created successfully!');
          setHasExistingRecord(true);
        } else {
          console.error('About Page - PATCH failed with non-404 error:', patchErr.response?.data);
          throw patchErr;
        }
      }

      // Update local context on success
      updateAboutPage(formData);
      setImageFile(null);

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('About Page save error:', err);
      const backendMessage = err.response?.data?.message;
      const errorMessage = backendMessage || err.message || 'Failed to save about page. Please try again.';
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
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">About Page</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage heading, description, mission heading, mission description, and mission image for the About Page.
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
            <span>{isSaving ? 'SAVING...' : 'SAVE ABOUT PAGE'}</span>
          </button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-6 text-black shadow-sm">
        {/* About Page Heading */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            ABOUT PAGE HEADING
          </label>
          <input
            type="text"
            required
            value={formData.heading}
            onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* About Page Description */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            ABOUT PAGE DESCRIPTION
          </label>
          <textarea
            rows={3}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* Our Mission Heading */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            OUR MISSION HEADING
          </label>
          <input
            type="text"
            required
            value={formData.missionHeading}
            onChange={(e) => setFormData({ ...formData, missionHeading: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        {/* Our Mission Description */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-2">
            OUR MISSION DESCRIPTION
          </label>
          <textarea
            rows={4}
            required
            value={formData.missionDescription}
            onChange={(e) => setFormData({ ...formData, missionDescription: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 focus:bg-white"
          />
        </div>

        <ImagePickerField
          label="OUR MISSION IMAGE"
          required
          value={formData.missionImage}
          onChange={(url) => setFormData({ ...formData, missionImage: url })}
          onFileSelect={(file) => setImageFile(file)}
          helpText="Primary visual for Our Mission block on About Page."
        />

        {/* Info Note */}
        <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs text-neutral-600 flex items-center gap-2 font-mono">
          <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
          <span>About Cards are managed separately in the "About Cards" section.</span>
        </div>
      </div>
    </form>
  );
};