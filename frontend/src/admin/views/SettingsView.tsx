import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Save, CheckCircle2, Loader2 } from 'lucide-react';
import { ImagePickerField } from '../components/ImagePickerField';
import { adminApi } from '../../utils/axios';
import toast from 'react-hot-toast';
import { extractOne } from '../../utils/api';

const API_BASE = '/admin/settings';

/** The API stores social links and SEO flat; the CMS context nests them. */
const apiToForm = (record: Record<string, any>) => ({
  companyName: record.companyName ?? '',
  logo: record.logo ?? '',
  favicon: record.favicon ?? '',
  email: record.email ?? '',
  phone: record.phone ?? '',
  address: record.address ?? '',
  socialLinks: {
    linkedin: record.linkedinUrl ?? '',
    twitter: record.twitterUrl ?? '',
    github: record.githubUrl ?? '',
  },
  seo: {
    title: record.seoTitle ?? '',
    description: record.seoDescription ?? '',
  },
});

const formToApi = (form: ReturnType<typeof apiToForm>) => ({
  companyName: form.companyName,
  logo: form.logo,
  favicon: form.favicon,
  email: form.email,
  phone: form.phone,
  address: form.address,
  linkedinUrl: form.socialLinks.linkedin,
  twitterUrl: form.socialLinks.twitter,
  githubUrl: form.socialLinks.github,
  seoTitle: form.seo.title,
  seoDescription: form.seo.description,
});

export const SettingsView: React.FC = () => {
  const { cmsData, updateSettings } = useCMS();
  const [formData, setFormData] = useState(cmsData.settings);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    let cancelled = false;

    const fetchSettings = async () => {
      try {
        const response = await adminApi.get(API_BASE);
        if (cancelled) return;

        const record = extractOne(response.data);
        if (record) {
          const loaded = apiToForm(record);
          setFormData(loaded);
          updateSettings(loaded);
        }
      } catch (err: any) {
        // A 404 means settings have not been saved yet — keep the defaults.
        if (err.response?.status !== 404) {
          console.warn('Settings GET error:', err.response?.data || err.message);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    fetchSettings();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const payload = formToApi(formData);

    try {
      // PATCH updates the singleton; a 404 means it has to be created first.
      try {
        await adminApi.patch(API_BASE, payload);
        toast.success('Settings updated successfully!');
      } catch (patchErr: any) {
        if (patchErr.response?.status === 404) {
          await adminApi.post(API_BASE, payload);
          toast.success('Settings saved successfully!');
        } else {
          throw patchErr;
        }
      }

      updateSettings(formData);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      const message = err.response?.data?.message || err.message || 'Failed to save settings.';
      toast.error(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <div className="h-20 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="h-96 bg-neutral-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CONFIGURATION</p>
          <h1 className="text-2xl font-black text-black">Website Settings</h1>
          <p className="text-xs text-neutral-600 mt-1">
            Global metadata, enterprise contact information, social links, and SEO tags.
          </p>
        </div>

        <div className="flex items-center gap-3">
          {savedSuccess && (
            <span className="text-xs font-bold text-red-600 font-mono flex items-center gap-1.5 bg-red-50 px-3 py-2 rounded-xl border border-red-200 animate-fadeIn">
              <CheckCircle2 className="w-4 h-4 text-red-600" />
              <span>SAVED!</span>
            </span>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="px-6 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            <span>{isSaving ? 'SAVING...' : 'SAVE SETTINGS'}</span>
          </button>
        </div>
      </div>

      {/* General Settings */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 text-black shadow-sm">
        <h2 className="text-sm font-bold text-black font-mono uppercase border-b border-neutral-100 pb-3 text-red-600">
          General Identity
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">COMPANY NAME</label>
            <input
              type="text"
              required
              value={formData.companyName}
              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">LOGO TEXT / BRAND</label>
            <input
              type="text"
              required
              value={formData.logo}
              onChange={(e) => setFormData({ ...formData, logo: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
            />
          </div>

          <ImagePickerField
            label="FAVICON ASSET"
            value={formData.favicon}
            onChange={(url) => setFormData({ ...formData, favicon: url })}
            helpText="Browser tab icon asset from Media Library."
          />
        </div>
      </div>

      {/* Contact Settings */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 text-black shadow-sm">
        <h2 className="text-sm font-bold text-black font-mono uppercase border-b border-neutral-100 pb-3 text-red-600">
          Enterprise Contact Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">OFFICIAL EMAIL</label>
            <input
              type="email"
              required
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">PHONE NUMBER</label>
            <input
              type="text"
              required
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">HEADQUARTERS ADDRESS</label>
          <input
            type="text"
            required
            value={formData.address}
            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>
      </div>

      {/* Social Links */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 text-black shadow-sm">
        <h2 className="text-sm font-bold text-black font-mono uppercase border-b border-neutral-100 pb-3 text-red-600">
          Social Links
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">LINKEDIN URL</label>
            <input
              type="url"
              value={formData.socialLinks.linkedin}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, linkedin: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">TWITTER / X URL</label>
            <input
              type="url"
              value={formData.socialLinks.twitter}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, twitter: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
          </div>

          <div>
            <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">GITHUB URL</label>
            <input
              type="url"
              value={formData.socialLinks.github}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  socialLinks: { ...formData.socialLinks, github: e.target.value },
                })
              }
              className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
          </div>
        </div>
      </div>

      {/* SEO Meta */}
      <div className="bg-white rounded-2xl border border-neutral-200 p-6 space-y-4 text-black shadow-sm">
        <h2 className="text-sm font-bold text-black font-mono uppercase border-b border-neutral-100 pb-3 text-red-600">
          SEO Meta Tags
        </h2>

        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">META TITLE</label>
          <input
            type="text"
            required
            value={formData.seo.title}
            onChange={(e) =>
              setFormData({
                ...formData,
                seo: { ...formData.seo, title: e.target.value },
              })
            }
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>

        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">META DESCRIPTION</label>
          <textarea
            rows={3}
            required
            value={formData.seo.description}
            onChange={(e) =>
              setFormData({
                ...formData,
                seo: { ...formData.seo, description: e.target.value },
              })
            }
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>
      </div>
    </form>
  );
};
