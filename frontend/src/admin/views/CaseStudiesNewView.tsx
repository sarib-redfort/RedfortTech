import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { ImagePickerField } from '../components/ImagePickerField';
import { RichTextEditor } from '../components/RichTextEditor';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/case-studies';

interface CaseStudyNew {
  id: string;
  title: string;
  role: string;
  image: string;
  content: string;
  isActive: boolean;
  createdAt?: string;
}

// Extract array from various API response shapes

// Map API response to local type
const mapApiToLocal = (item: Record<string, unknown>): CaseStudyNew => ({
  id: (item.id as string) || (item._id as string) || '',
  title: (item.title as string) || '',
  role: (item.role as string) || '',
  image: (item.image as string) || '',
  content: (item.content as string) || '',
  isActive: (item.isActive as boolean) ?? true,
  createdAt: (item.createdAt as string) || (item.updatedAt as string) || '',
});

export const CaseStudiesNewView: React.FC = () => {
  const [studies, setStudies] = useState<CaseStudyNew[]>([]);
  const [editingStudy, setEditingStudy] = useState<CaseStudyNew | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    role: '',
    image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
    content: '',
    isActive: true,
  });

  // Store selected image file for FormData upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch case studies from API
  const fetchStudies = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      console.log('CaseStudies API response:', response.data);
      const data = extractData(response.data);
      console.log('CaseStudies extracted data:', data);
      const mapped = data.map(mapApiToLocal);
      console.log('CaseStudies mapped:', mapped);
      setStudies(mapped);
    } catch (err) {
      console.error('CaseStudies fetch error:', err);
      toast.error('Failed to fetch case studies');
      setStudies([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStudies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append('title', formData.title);
    fd.append('role', formData.role);
    fd.append('content', formData.content);
    fd.append('isActive', String(formData.isActive));
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const buildEditFormData = (item: CaseStudyNew): FormData => {
    const fd = new FormData();
    fd.append('title', item.title);
    fd.append('role', item.role);
    fd.append('content', item.content);
    fd.append('isActive', String(item.isActive));
    if (imageFile) {
      fd.append('image', imageFile);
    }
    return fd;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.role.trim()) return;

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving case study...',
        success: 'Case study saved successfully',
        error: 'Failed to add case study',
      });
      await fetchStudies();
      setIsAdding(false);
      setFormData({
        title: '',
        role: '',
        image: 'https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=800&q=80',
        content: '',
        isActive: true,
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
    if (!editingStudy) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingStudy);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingStudy.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating case study...',
        success: 'Case study updated successfully',
        error: 'Failed to update case study',
      });
      await fetchStudies();
      setEditingStudy(null);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: CaseStudyNew) => {
    if (!window.confirm(`Delete case study "${item.title}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting case study...',
        success: 'Case study deleted successfully',
        error: 'Failed to delete case study',
      });
      await fetchStudies();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: CaseStudyNew[]) => {
    const idsToDelete = new Set(selected.map((s) => s.id));
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} case studies...`,
          success: `${selected.length} case studies deleted successfully`,
          error: 'Failed to delete some case studies',
        }
      );
      await fetchStudies();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const columns: ColumnDef<CaseStudyNew, any>[] = [
    {
      accessorKey: 'image',
      header: 'Featured Image',
      cell: ({ row }) => (
        <div className="w-12 h-10 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200 flex-shrink-0">
          {row.original.image ? (
            <img src={row.original.image} alt={row.original.title} className="w-full h-full object-cover" />
          ) : (
            <span className="text-[9px] font-mono text-neutral-400">NO IMG</span>
          )}
        </div>
      ),
      enableSorting: false,
    },
    {
      accessorKey: 'title',
      header: 'Title',
      cell: ({ row }) => (
        <div className="max-w-md">
          <p className="font-bold text-black text-xs">{row.original.title}</p>
        </div>
      ),
    },
    {
      accessorKey: 'role',
      header: 'Role',
      cell: ({ row }) => (
        <span className="px-2.5 py-1 rounded-md font-mono text-[10px] font-bold bg-neutral-100 text-black border border-neutral-200">
          {row.original.role}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created Date',
      cell: ({ row }) => (
        <span className="font-mono text-xs text-neutral-600">
          {row.original.createdAt ? new Date(row.original.createdAt).toLocaleDateString() : 'N/A'}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Case Studies</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage case study cards with titles, roles, featured images, and rich text content.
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
              setEditingStudy(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD CASE STUDY</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">Add Case Study</h2>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. Enterprise AI Transformation"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  ROLE *
                </label>
                <input
                  type="text"
                  required
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  placeholder="e.g. Chief Technology Officer"
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <ImagePickerField
              label="FEATURED IMAGE"
              required
              value={formData.image}
              onChange={(url) => setFormData({ ...formData, image: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Featured visual asset for case study card."
            />

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                CONTENT *
              </label>
              <RichTextEditor
                value={formData.content}
                onChange={(html) => setFormData({ ...formData, content: html })}
                helpText="Rich text content for the case study."
                minHeight={250}
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setImageFile(null);
                }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'SAVING...' : 'Save Case Study'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form */}
      {editingStudy && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">Edit Case Study</h2>
            <button
              onClick={() => {
                setEditingStudy(null);
                setImageFile(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={editingStudy.title}
                  onChange={(e) => setEditingStudy({ ...editingStudy, title: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  ROLE *
                </label>
                <input
                  type="text"
                  required
                  value={editingStudy.role}
                  onChange={(e) => setEditingStudy({ ...editingStudy, role: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <ImagePickerField
              label="FEATURED IMAGE"
              required
              value={editingStudy.image}
              onChange={(url) => setEditingStudy({ ...editingStudy, image: url })}
              onFileSelect={(file) => setImageFile(file)}
              helpText="Featured visual asset for case study card."
            />

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                CONTENT *
              </label>
              <RichTextEditor
                value={editingStudy.content}
                onChange={(html) => setEditingStudy({ ...editingStudy, content: html })}
                helpText="Rich text content for the case study."
                minHeight={250}
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setEditingStudy(null);
                  setImageFile(null);
                }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'UPDATING...' : 'Update Case Study'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
          <p className="text-xs font-mono text-neutral-500">Loading case studies...</p>
        </div>
      ) : (
        /* TanStack Data Table */
        <DataTable
          title="Case Studies Registry"
          subtitle="Manage case study cards with rich text content."
          data={studies}
          columns={columns}
          searchPlaceholder="Search case studies by title or role..."
          onEdit={(item) => {
            setEditingStudy(item as CaseStudyNew);
            setIsAdding(false);
          }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
        />
      )}
    </div>
  );
};