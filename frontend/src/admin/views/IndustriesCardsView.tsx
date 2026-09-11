import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Industry } from '../../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { ImagePickerField } from '../components/ImagePickerField';
import { RichTextEditor } from '../components/RichTextEditor';
import { TagInput } from '../components/TagInput';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData, stripHtml } from '../../utils/api';

const API_BASE = '/admin/industries';

// Map API response item to local Industry
const mapApiToLocal = (item: Record<string, unknown>): Industry => ({
  id: (item.id as string) || (item._id as string) || '',
  name: (item.title as string) || '',
  icon: 'Building2',
  tagline: (item.tagline as string) || '',
  description: (item.content as string) || '',
  challengesSolved: [],
  keySolutions: [],
  stats: { value: '', label: '' },
  image: (item.image as string) || '',
  categories: (item.categories as string[]) || [],
  tags: (item.categories as string[]) || [],
});

// Extract array from various API response shapes

export const IndustriesCardsView: React.FC = () => {
  const { cmsData, updateIndustriesCards } = useCMS();
  const { navigate } = useRouter();
  const [industries, setIndustries] = useState<Industry[]>([]);
  const [editingIndustry, setEditingIndustry] = useState<Industry | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const BLANK_FORM = {
    name: '',
    icon: 'Building2',
    tagline: 'High-Performance Vertical Solutions',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    description: '',
    tags: ['Enterprise', 'Architecture'],
    categories: ['Enterprise', 'Architecture'],
  };

  const [formData, setFormData] = useState(BLANK_FORM);

  // Store selected image file for FormData upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch industries from API on mount
  const fetchIndustries = async () => {
    try {
      console.log('Fetching industries from:', API_BASE);
      const response = await adminApi.get(API_BASE);
      console.log('Industries API response:', response.data);
      const data = extractData(response.data);
      console.log('Extracted industries data:', data);
      const mapped = data.map(mapApiToLocal);
      console.log('Mapped industries:', mapped);
      setIndustries(mapped);
      updateIndustriesCards(mapped);
    } catch (err: any) {
      console.error('Failed to fetch industries:', err);
      console.error('Error details:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to fetch industries');
      setIndustries([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchIndustries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    // Only send fields accepted by backend DTO
    fd.append('title', formData.name);
    fd.append('content', formData.description);
    
    // Send categories as individual fields with same name (standard FormData array pattern)
    const categories = formData.tags || formData.categories || [];
    console.log('Building FormData with categories:', categories);
    categories.forEach((cat) => {
      fd.append('categories', cat);
    });
    
    // Only append image if a new file was selected
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const buildEditFormData = (item: Industry): FormData => {
    const fd = new FormData();
    // Only send fields accepted by backend DTO
    fd.append('title', item.name);
    fd.append('content', item.description);
    
    // Send categories as individual fields with same name
    const categories = item.tags || item.categories || [];
    console.log('Building Edit FormData with categories:', categories);
    categories.forEach((cat) => {
      fd.append('categories', cat);
    });
    
    // Only append image if a new file was selected
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      console.log('Adding industry with FormData:', {
        title: formData.name,
        tagline: formData.tagline,
        content: formData.description.substring(0, 50) + '...',
        categories: formData.tags || formData.categories,
        hasImage: !!imageFile
      });
      
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving industry...',
        success: 'Industry saved successfully',
        error: 'Failed to add industry',
      });
      
      console.log('Industry added successfully');
      await fetchIndustries();
      setIsAdding(false);
      setFormData(BLANK_FORM);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to add industry:', err);
      console.error('Error details:', err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingIndustry) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingIndustry);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingIndustry.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating industry...',
        success: 'Industry updated successfully',
        error: 'Failed to update industry',
      });
      await fetchIndustries();
      setEditingIndustry(null);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: Industry) => {
    if (!window.confirm(`Delete "${item.name}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting industry...',
        success: 'Industry deleted successfully',
        error: 'Failed to delete industry',
      });
      await fetchIndustries();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: Industry[]) => {
    const idsToDelete = new Set(selected.map((s) => s.id));
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} industries...`,
          success: `${selected.length} industries deleted successfully`,
          error: 'Failed to delete some industries',
        }
      );
      await fetchIndustries();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleView = (item: Industry) => navigate(`/industries/${item.id}`);


  const columns: ColumnDef<Industry, any>[] = [
    {
      accessorKey: 'image',
      header: 'Featured Image',
      cell: ({ row }) => (
        <div className="w-12 h-10 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200 flex-shrink-0">
          {row.original.image ? (
            <img src={row.original.image} alt={row.original.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[9px] font-mono text-neutral-400">NO IMG</span>
          )}
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'name',
      header: 'Industry Name & Description',
      cell: ({ row }) => (
        <div className="max-w-md space-y-0.5">
          <p className="font-bold text-black text-xs">{row.original.name}</p>
          <p className="text-[11px] text-neutral-500 line-clamp-1">{stripHtml(row.original.description)}</p>
        </div>
      ),
    },
    {
      accessorKey: 'tags',
      header: 'Categories / Tags',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(row.original.tags || row.original.categories || []).map((t, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
              {t}
            </span>
          ))}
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
          <h1 className="text-2xl font-black text-black">Industries Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage industry vertical cards, images, headings, categories, and Rich Text content.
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
            onClick={() => { setIsAdding(true); setEditingIndustry(null); setImageFile(null); }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD INDUSTRY CARD</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Add Industry Card</h2>
            <button onClick={() => { setIsAdding(false); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleAdd} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">INDUSTRY NAME *</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Financial Services"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <ImagePickerField
                label="INDUSTRY FEATURED IMAGE"
                required
                value={formData.image}
                onChange={(url) => setFormData({ ...formData, image: url })}
                onFileSelect={(file) => setImageFile(file)}
                helpText="Industry vertical card visual asset."
              />
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">TAGLINE</label>
              <input
                type="text"
                value={formData.tagline}
                onChange={(e) => setFormData({ ...formData, tagline: e.target.value })}
                placeholder="e.g. High-Scale Industry Systems"
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <TagInput
              label="CATEGORIES"
              tags={formData.tags || []}
              onChange={(newTags) => setFormData({ ...formData, tags: newTags })}
              placeholder="Type category and press Enter..."
              helpText="Type category name and press Enter."
            />

            <RichTextEditor
              label="DESCRIPTION *"
              value={formData.description}
              onChange={(html) => setFormData({ ...formData, description: html })}
              helpText="Rich text description displayed on the Industry card and detail page."
              minHeight={180}
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => { setIsAdding(false); setImageFile(null); }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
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
      {editingIndustry && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Edit Industry Card</h2>
            <button onClick={() => { setEditingIndustry(null); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">INDUSTRY NAME *</label>
                <input
                  type="text"
                  required
                  value={editingIndustry.name}
                  onChange={(e) => setEditingIndustry({ ...editingIndustry, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">TAGLINE</label>
                <input
                  type="text"
                  value={editingIndustry.tagline}
                  onChange={(e) => setEditingIndustry({ ...editingIndustry, tagline: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <ImagePickerField
              label="INDUSTRY FEATURED IMAGE"
              required
              value={editingIndustry.image}
              onChange={(url) => setEditingIndustry({ ...editingIndustry, image: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Industry vertical card visual asset."
            />

            <TagInput
              label="CATEGORIES"
              tags={editingIndustry.tags || editingIndustry.categories || []}
              onChange={(newTags) => setEditingIndustry({ ...editingIndustry, tags: newTags, categories: newTags })}
              placeholder="Type category and press Enter..."
              helpText="Type category name and press Enter."
            />

            <RichTextEditor
              label="DESCRIPTION *"
              value={editingIndustry.description}
              onChange={(html) => setEditingIndustry({ ...editingIndustry, description: html })}
              helpText="Rich text description displayed on the Industry card and detail page."
              minHeight={180}
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => { setEditingIndustry(null); setImageFile(null); }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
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
          <p className="text-xs font-mono text-neutral-500">Loading industries...</p>
        </div>
      ) : (
        /* TanStack Data Table */
        <DataTable
          title="Industries Registry"
          subtitle="Manage industry vertical cards on homepage and detail views."
          data={industries}
          columns={columns}
          searchPlaceholder="Search industries by name or description..."
          onEdit={(item) => { setEditingIndustry(item as Industry); setIsAdding(false); setImageFile(null); }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
          onView={handleView}
        />
      )}
    </div>
  );
};

export const IndustriesView = IndustriesCardsView;