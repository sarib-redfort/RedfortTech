import React, { useState, useEffect } from 'react';
import { useCMS, AboutCard } from '../../context/CMSContext';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { ImagePickerField } from '../components/ImagePickerField';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData, stripHtml } from '../../utils/api';

const API_BASE = '/admin/about-cards';

// Map API response item to local AboutCard
const mapApiToLocal = (item: Record<string, unknown>): AboutCard => ({
  id: (item.id as string) || (item._id as string) || '',
  image: (item.image as string) || '',
  heading: (item.heading as string) || '',
  description: (item.description as string) || '',
});

// Extract array from various API response shapes

export const AboutCardsView: React.FC = () => {
  const { cmsData, updateAboutCards } = useCMS();
  const [cards, setCards] = useState<AboutCard[]>([]);
  const [editingCard, setEditingCard] = useState<AboutCard | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BLANK: Omit<AboutCard, 'id'> = {
    image: '',
    heading: '',
    description: '',
  };

  const [formData, setFormData] = useState<Omit<AboutCard, 'id'>>(BLANK);

  // Store selected image file for FormData upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch about cards from API on mount
  const fetchCards = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const data = extractData(response.data);
      const mapped = data.map(mapApiToLocal);
      setCards(mapped);
      updateAboutCards(mapped);
    } catch (err: any) {
      console.error('Failed to fetch about cards:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch about cards');
      setCards([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append('heading', formData.heading);
    fd.append('description', formData.description);
    fd.append('displayOrder', '1');
    
    // Only append image if a new file was selected
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const buildEditFormData = (item: AboutCard): FormData => {
    const fd = new FormData();
    fd.append('heading', item.heading);
    fd.append('description', item.description);
    fd.append('displayOrder', '1');
    
    // Only append image if a new file was selected
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.heading.trim()) return;

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving about card...',
        success: 'About card saved successfully',
        error: 'Failed to add about card',
      });
      await fetchCards();
      setIsAdding(false);
      setFormData(BLANK);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to add about card:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingCard);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingCard.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating about card...',
        success: 'About card updated successfully',
        error: 'Failed to update about card',
      });
      await fetchCards();
      setEditingCard(null);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: AboutCard) => {
    if (!window.confirm(`Delete "${item.heading}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting about card...',
        success: 'About card deleted successfully',
        error: 'Failed to delete about card',
      });
      await fetchCards();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: AboutCard[]) => {
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} about cards...`,
          success: `${selected.length} about cards deleted successfully`,
          error: 'Failed to delete some about cards',
        }
      );
      await fetchCards();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };


  const columns: ColumnDef<AboutCard, any>[] = [
    {
      accessorKey: 'image',
      header: 'Avatar / Photo',
      cell: ({ row }) => (
        <div className="w-10 h-10 rounded-full overflow-hidden bg-neutral-100 border border-neutral-200 flex-shrink-0">
          {row.original.image ? (
            <img src={row.original.image} alt={row.original.heading} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[9px] font-mono text-neutral-400">NO IMG</span>
          )}
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'heading',
      header: 'Heading / Name',
      cell: ({ row }) => <span className="font-bold text-black text-xs">{row.original.heading}</span>,
    },
    {
      accessorKey: 'description',
      header: 'Description / Bio',
      cell: ({ row }) => (
        <p className="text-xs text-neutral-600 max-w-md line-clamp-2">{stripHtml(row.original.description)}</p>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">About Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Add, edit, or delete leadership & technical team profile cards displayed on the About Page.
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
            onClick={() => { setIsAdding(true); setEditingCard(null); setImageFile(null); }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD ABOUT CARD</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Add About Card</h2>
            <button onClick={() => { setIsAdding(false); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleAddSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">HEADING / NAME *</label>
              <input
                type="text"
                required
                value={formData.heading}
                onChange={(e) => setFormData({ ...formData, heading: e.target.value })}
                placeholder="e.g. Dr. Vikram Shah"
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                DESCRIPTION / BIO *
              </label>
              <textarea
                rows={4}
                required
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Brief bio for the team member..."
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <ImagePickerField
              label="MEMBER / CARD IMAGE"
              required
              value={formData.image}
              onChange={(url) => setFormData({ ...formData, image: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Executive avatar or card image asset."
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setImageFile(null); }}
                disabled={isSubmitting}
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
      {editingCard && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Edit About Card</h2>
            <button onClick={() => { setEditingCard(null); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">HEADING / NAME *</label>
              <input
                type="text"
                required
                value={editingCard.heading}
                onChange={(e) => setEditingCard({ ...editingCard, heading: e.target.value })}
                placeholder="e.g. Dr. Vikram Shah"
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                DESCRIPTION / BIO *
              </label>
              <textarea
                rows={4}
                required
                value={editingCard.description}
                onChange={(e) => setEditingCard({ ...editingCard, description: e.target.value })}
                placeholder="Brief bio for the team member..."
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <ImagePickerField
              label="MEMBER / CARD IMAGE"
              required
              value={editingCard.image}
              onChange={(url) => setEditingCard({ ...editingCard, image: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Executive avatar or card image asset."
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => { setEditingCard(null); setImageFile(null); }}
                disabled={isSubmitting}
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
          <p className="text-xs font-mono text-neutral-500">Loading about cards...</p>
        </div>
      ) : (
        /* TanStack Table */
        <DataTable
          title="About Team Registry"
          subtitle="Manage leadership and team profiles on the About page."
          data={cards}
          columns={columns}
          searchPlaceholder="Search team members by name or bio..."
          onEdit={(item) => { setEditingCard(item); setIsAdding(false); setImageFile(null); }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
        />
      )}
    </div>
  );
};