import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Testimonial } from '../../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X, Star } from 'lucide-react';
import { ImagePickerField } from '../components/ImagePickerField';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/testimonials';

// Map API response item to local Testimonial
const mapApiToLocal = (item: Record<string, unknown>): Testimonial => ({
  id: (item.id as string) || (item._id as string) || '',
  quote: (item.review as string) || (item.quote as string) || '',
  author: (item.name as string) || '',
  role: (item.designation as string) || '',
  company: (item.company as string) || '',
  avatar: (item.image as string) || '',
  rating: (item.rating as number) || 5,
  impactMetric: '',
  badgeText: (item.badgeText as string) || '',
});

// Extract array from various API response shapes

export const TestimonialsView: React.FC = () => {
  const { cmsData, updateTestimonialsCards } = useCMS();
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [editingItem, setEditingItem] = useState<Testimonial | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    author: '',
    role: 'Chief Technology Officer',
    company: 'Enterprise Client',
    quote: '',
    rating: 5,
    badgeText: '',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
  });

  // Store selected image file for FormData upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch testimonials from API on mount
  const fetchTestimonials = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const data = extractData(response.data);
      const mapped = data.map(mapApiToLocal);
      setTestimonials(mapped);
      updateTestimonialsCards(mapped);
    } catch {
      toast.error('Failed to fetch testimonials');
      setTestimonials([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTestimonials();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append('name', formData.author);
    fd.append('designation', formData.role);
    fd.append('company', formData.company);
    fd.append('review', formData.quote);
    fd.append('rating', String(formData.rating));
    fd.append('badgeText', formData.badgeText);
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const buildEditFormData = (item: Testimonial): FormData => {
    const fd = new FormData();
    fd.append('name', item.author);
    fd.append('designation', item.role);
    fd.append('company', item.company);
    fd.append('review', item.quote);
    fd.append('rating', String(item.rating));
    fd.append('badgeText', item.badgeText || '');
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.author.trim() || !formData.quote.trim()) return;
    if (formData.rating < 1 || formData.rating > 5) return;

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving testimonial...',
        success: 'Testimonial saved successfully',
        error: 'Failed to add testimonial',
      });
      await fetchTestimonials();
      setIsAdding(false);
      setFormData({
        author: '',
        role: 'Chief Technology Officer',
        company: 'Enterprise Client',
        quote: '',
        rating: 5,
        badgeText: '',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
      });
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    if (editingItem.rating < 1 || editingItem.rating > 5) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingItem);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingItem.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating testimonial...',
        success: 'Testimonial updated successfully',
        error: 'Failed to update testimonial',
      });
      await fetchTestimonials();
      setEditingItem(null);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: Testimonial) => {
    if (!window.confirm(`Delete testimonial from "${item.author}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting testimonial...',
        success: 'Testimonial deleted successfully',
        error: 'Failed to delete testimonial',
      });
      await fetchTestimonials();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: Testimonial[]) => {
    const idsToDelete = new Set(selected.map((s) => s.id));
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} testimonials...`,
          success: `${selected.length} testimonials deleted successfully`,
          error: 'Failed to delete some testimonials',
        }
      );
      await fetchTestimonials();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const columns: ColumnDef<Testimonial, any>[] = [
    {
      accessorKey: 'avatar',
      header: 'Avatar',
      cell: ({ row }) => (
        <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-100 border border-neutral-200 flex-shrink-0">
          <img src={row.original.avatar} alt={row.original.author} className="w-full h-full object-cover" />
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'author',
      header: 'Client Author',
      cell: ({ row }) => (
        <div>
          <p className="font-bold text-black text-xs">{row.original.author}</p>
          <p className="text-[11px] text-neutral-500">{row.original.role}, {row.original.company}</p>
        </div>
      ),
    },
    {
      accessorKey: 'quote',
      header: 'Testimonial Quote',
      cell: ({ row }) => <p className="text-xs text-neutral-600 max-w-md line-clamp-2 italic">"{row.original.quote}"</p>,
    },
    {
      accessorKey: 'rating',
      header: 'Rating',
      cell: ({ row }) => (
        <div className="flex items-center gap-0.5 text-red-600 font-mono text-xs">
          <Star className="w-3.5 h-3.5 fill-red-600" />
          <span>{row.original.rating || 5}.0</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Testimonials Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage executive client testimonials, ratings, and quotes displayed on the website.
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
            onClick={() => {
              setIsAdding(true);
              setEditingItem(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD TESTIMONIAL</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">Add Testimonial</h2>
            <button
              onClick={() => {
                setIsAdding(false);
                setImageFile(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  CLIENT NAME *
                </label>
                <input
                  type="text"
                  required
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  DESIGNATION
                </label>
                <input
                  type="text"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  COMPANY
                </label>
                <input
                  type="text"
                  value={formData.company}
                  onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  RATING (1-5) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  required
                  value={formData.rating}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(5, parseInt(e.target.value) || 1));
                    setFormData({ ...formData, rating: val });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  BADGE TEXT
                </label>
                <input
                  type="text"
                  value={formData.badgeText}
                  onChange={(e) => setFormData({ ...formData, badgeText: e.target.value })}
                  placeholder="e.g. Verified Enterprise Client"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                REVIEW / QUOTE *
              </label>
              <textarea
                rows={3}
                required
                value={formData.quote}
                onChange={(e) => setFormData({ ...formData, quote: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <ImagePickerField
              label="CLIENT AVATAR IMAGE"
              value={formData.avatar}
              onChange={(url) => setFormData({ ...formData, avatar: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Executive client photo from Media Library."
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setIsAdding(false);
                  setImageFile(null);
                }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'SAVING...' : 'Save Card'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editingItem && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">Edit Testimonial</h2>
            <button
              onClick={() => {
                setEditingItem(null);
                setImageFile(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  CLIENT NAME *
                </label>
                <input
                  type="text"
                  required
                  value={editingItem.author}
                  onChange={(e) => setEditingItem({ ...editingItem, author: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  DESIGNATION
                </label>
                <input
                  type="text"
                  value={editingItem.role}
                  onChange={(e) => setEditingItem({ ...editingItem, role: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  COMPANY
                </label>
                <input
                  type="text"
                  value={editingItem.company}
                  onChange={(e) => setEditingItem({ ...editingItem, company: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  RATING (1-5) *
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  required
                  value={editingItem.rating}
                  onChange={(e) => {
                    const val = Math.max(1, Math.min(5, parseInt(e.target.value) || 1));
                    setEditingItem({ ...editingItem, rating: val });
                  }}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  BADGE TEXT
                </label>
                <input
                  type="text"
                  value={editingItem.badgeText || ''}
                  onChange={(e) => setEditingItem({ ...editingItem, badgeText: e.target.value })}
                  placeholder="e.g. Verified Enterprise Client"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                REVIEW / QUOTE *
              </label>
              <textarea
                rows={3}
                required
                value={editingItem.quote}
                onChange={(e) => setEditingItem({ ...editingItem, quote: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <ImagePickerField
              label="CLIENT AVATAR IMAGE"
              value={editingItem.avatar}
              onChange={(url) => setEditingItem({ ...editingItem, avatar: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Executive client photo from Media Library."
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setEditingItem(null);
                  setImageFile(null);
                }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'UPDATING...' : 'Update Card'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
          <p className="text-xs font-mono text-neutral-500">Loading testimonials...</p>
        </div>
      ) : (
        /* TanStack Table */
        <DataTable
          title="Testimonials Registry"
          subtitle="Manage client review cards."
          data={testimonials}
          columns={columns}
          searchPlaceholder="Search testimonials by client or quote..."
          onEdit={(item) => {
            setEditingItem(item as Testimonial);
            setIsAdding(false);
            setImageFile(null);
          }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
        />
      )}
    </div>
  );
};