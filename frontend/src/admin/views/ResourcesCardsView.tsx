import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { ResourceBlog } from '../../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { ImagePickerField } from '../components/ImagePickerField';
import { RichTextEditor } from '../components/RichTextEditor';
import { TagInput } from '../components/TagInput';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/resources';

// Map API response item to local ResourceBlog
const mapApiToLocal = (item: Record<string, unknown>): ResourceBlog => ({
  id: (item.id as string) || (item._id as string) || '',
  title: (item.resourceTitle as string) || (item.title as string) || '',
  category: (item.categories as string[])?.[0] || 'Enterprise AI',
  readTime: '6 min read',
  date: (item.publishDate as string) || new Date().toISOString().split('T')[0],
  author: (item.authorName as string) || '',
  summary: (item.content as string) || '',
  content: (item.content as string) || '',
  image: (item.featuredCoverImage as string) || '',
  tags: (item.categories as string[]) || [],
});

// Extract array from various API response shapes

export const ResourcesCardsView: React.FC = () => {
  const { cmsData, updateBlogsCards } = useCMS();
  const { navigate } = useRouter();
  const [blogs, setBlogs] = useState<ResourceBlog[]>([]);
  const [editingBlog, setEditingBlog] = useState<ResourceBlog | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    readTime: '6 min read',
    date: new Date().toISOString().split('T')[0],
    summary: '',
    content: '',
    image: '',
    tags: ['Enterprise AI', 'Architecture'],
    authorName: '',
    authorRole: '',
    authorAvatar: '',
    displayOrder: 1,
  });

  // Store selected image files for FormData upload
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [authorImageFile, setAuthorImageFile] = useState<File | null>(null);

  // Fetch resources from API on mount
  const fetchResources = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const data = extractData(response.data);
      const mapped = data.map(mapApiToLocal);
      setBlogs(mapped);
      updateBlogsCards(mapped);
    } catch (err: any) {
      console.error('Failed to fetch resources:', err);
      toast.error(err.response?.data?.message || 'Failed to fetch resources');
      setBlogs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    fd.append('resourceTitle', formData.title);
    
    // Send categories as individual fields
    const categories = formData.tags || [];
    categories.forEach((cat) => {
      fd.append('categories', cat);
    });
    
    fd.append('authorName', formData.authorName);
    fd.append('authorDesignation', formData.authorRole);
    fd.append('publishDate', formData.date);
    fd.append('content', formData.content);
    fd.append('displayOrder', String(formData.displayOrder));
    
    // Only append images if new files were selected
    if (authorImageFile) {
      fd.append('authorProfileImage', authorImageFile);
    }
    if (coverImageFile) {
      fd.append('featuredCoverImage', coverImageFile);
    }
    return fd;
  };

  const buildEditFormData = (item: ResourceBlog): FormData => {
    const fd = new FormData();
    fd.append('resourceTitle', item.title);
    
    // Send categories as individual fields
    const categories = item.tags || [];
    categories.forEach((cat) => {
      fd.append('categories', cat);
    });
    
    const authorName = typeof item.author === 'object' ? (item.author as any)?.name || '' : item.author || '';
    const authorRole = typeof item.author === 'object' ? (item.author as any)?.role || '' : '';
    const authorAvatar = typeof item.author === 'object' ? (item.author as any)?.avatar || '' : '';
    
    fd.append('authorName', authorName);
    fd.append('authorDesignation', authorRole);
    fd.append('publishDate', item.date);
    fd.append('content', typeof item.content === 'string' ? item.content : item.summary || '');
    fd.append('displayOrder', '1');
    
    // Only append images if new files were selected
    if (authorImageFile) {
      fd.append('authorProfileImage', authorImageFile);
    }
    if (coverImageFile) {
      fd.append('featuredCoverImage', coverImageFile);
    }
    return fd;
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving resource...',
        success: 'Resource saved successfully',
        error: 'Failed to add resource',
      });
      await fetchResources();
      setIsAdding(false);
      setFormData({
        title: '',
        readTime: '6 min read',
        date: new Date().toISOString().split('T')[0],
        summary: '',
        content: '',
        image: '',
        tags: ['Enterprise AI', 'Architecture'],
        authorName: '',
        authorRole: '',
        authorAvatar: '',
        displayOrder: 1,
      });
      setCoverImageFile(null);
      setAuthorImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to add resource:', err);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingBlog) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingBlog);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingBlog.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating resource...',
        success: 'Resource updated successfully',
        error: 'Failed to update resource',
      });
      await fetchResources();
      setEditingBlog(null);
      setCoverImageFile(null);
      setAuthorImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: ResourceBlog) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting resource...',
        success: 'Resource deleted successfully',
        error: 'Failed to delete resource',
      });
      await fetchResources();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: ResourceBlog[]) => {
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} resources...`,
          success: `${selected.length} resources deleted successfully`,
          error: 'Failed to delete some resources',
        }
      );
      await fetchResources();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleView = (item: ResourceBlog) => {
    navigate(`/resources/${item.id}`);
  };

  const columns: ColumnDef<ResourceBlog, any>[] = [
    {
      accessorKey: 'image',
      header: 'Cover Image',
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
        <div className="max-w-md space-y-0.5">
          <p className="font-bold text-black text-xs line-clamp-1">{row.original.title}</p>
        </div>
      ),
    },
    {
      accessorKey: 'tags',
      header: 'Categories',
      cell: ({ row }) => (
        <div className="flex flex-wrap gap-1 max-w-xs">
          {(row.original.tags || []).map((t, idx) => (
            <span key={idx} className="px-2 py-0.5 rounded-md font-mono text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
              {t}
            </span>
          ))}
        </div>
      ),
    },
    {
      accessorKey: 'date',
      header: 'Publish Date',
      cell: ({ row }) => <span className="font-mono text-xs text-neutral-600">{row.original.date}</span>,
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Resources Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage technical whitepapers and research articles with calendar date picker, tags, and Rich Text Content.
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
              setEditingBlog(null);
              setCoverImageFile(null);
              setAuthorImageFile(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD RESOURCE CARD</span>
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {(isAdding || editingBlog) && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">
              {isAdding ? 'Add Resource Card' : 'Edit Resource Card'}
            </h2>
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingBlog(null);
                setCoverImageFile(null);
                setAuthorImageFile(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={isAdding ? handleAdd : handleUpdate} className="space-y-4">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                RESOURCE TITLE *
              </label>
              <input
                type="text"
                required
                value={isAdding ? formData.title : editingBlog?.title || ''}
                onChange={(e) =>
                  isAdding
                    ? setFormData({ ...formData, title: e.target.value })
                    : setEditingBlog(editingBlog ? { ...editingBlog, title: e.target.value } : null)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            {/* Manual Category Tag Input */}
            <TagInput
              label="CATEGORIES"
              tags={isAdding ? formData.tags : editingBlog?.tags || []}
              onChange={(newTags) =>
                isAdding
                  ? setFormData({ ...formData, tags: newTags })
                  : setEditingBlog(editingBlog ? { ...editingBlog, tags: newTags } : null)
              }
              placeholder="Type category and press Enter..."
              helpText="Type category and press Enter to add (e.g. AI, Cloud, Enterprise)."
            />

            {/* Author Section */}
            <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-4">
              <p className="text-xs font-mono font-bold text-neutral-800 uppercase">AUTHOR INFO</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                    AUTHOR NAME
                  </label>
                  <input
                    type="text"
                    value={isAdding ? formData.authorName : (typeof editingBlog?.author === 'object' ? (editingBlog?.author as any)?.name || '' : editingBlog?.author || '')}
                    onChange={(e) =>
                      isAdding
                        ? setFormData({ ...formData, authorName: e.target.value })
                        : setEditingBlog(editingBlog ? { ...editingBlog, author: { ...(typeof editingBlog.author === 'object' ? editingBlog.author as any : { name: editingBlog.author }), name: e.target.value } } : null)
                    }
                    placeholder="e.g. Dr. Vikram Shah"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                    AUTHOR DESIGNATION
                  </label>
                  <input
                    type="text"
                    value={isAdding ? formData.authorRole : (typeof editingBlog?.author === 'object' ? (editingBlog?.author as any)?.role || '' : '')}
                    onChange={(e) =>
                      isAdding
                        ? setFormData({ ...formData, authorRole: e.target.value })
                        : setEditingBlog(editingBlog ? { ...editingBlog, author: { ...(typeof editingBlog.author === 'object' ? editingBlog.author as any : { name: editingBlog.author }), role: e.target.value } } : null)
                    }
                    placeholder="e.g. Co-Founder & CTO"
                    className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                  />
                </div>
              </div>
              <ImagePickerField
                label="AUTHOR PROFILE IMAGE"
                value={isAdding ? formData.authorAvatar : (typeof editingBlog?.author === 'object' ? (editingBlog?.author as any)?.avatar || '' : '')}
                onChange={(url) =>
                  isAdding
                    ? setFormData({ ...formData, authorAvatar: url })
                    : setEditingBlog(editingBlog ? { ...editingBlog, author: { ...(typeof editingBlog.author === 'object' ? editingBlog.author as any : { name: editingBlog.author }), avatar: url } } : null)
                }
                onFileSelect={(file) => setAuthorImageFile(file)}
                helpText="Click Browse Image to select author photo via native file manager."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Calendar Date Picker */}
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  PUBLISH DATE (CALENDAR PICKER) *
                </label>
                <input
                  type="date"
                  required
                  value={isAdding ? formData.date : editingBlog?.date || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, date: e.target.value })
                      : setEditingBlog(editingBlog ? { ...editingBlog, date: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 cursor-pointer"
                />
              </div>

              {/* Cover Image Picker */}
              <ImagePickerField
                label="FEATURED COVER IMAGE"
                required
                value={isAdding ? formData.image : editingBlog?.image || ''}
                onChange={(url) =>
                  isAdding
                    ? setFormData({ ...formData, image: url })
                    : setEditingBlog(editingBlog ? { ...editingBlog, image: url } : null)
                }
                onFileSelect={(file) => setCoverImageFile(file)}
                helpText="Click Browse Image to select cover image via native file manager."
              />
            </div>

            {/* Single Rich Text Editor */}
            <RichTextEditor
              label="RICH TEXT CONTENT *"
              value={isAdding ? formData.content || formData.summary : (typeof editingBlog?.content === 'string' ? editingBlog.content : editingBlog?.summary || '')}
              onChange={(html) =>
                isAdding
                  ? setFormData({ ...formData, content: html, summary: html })
                  : setEditingBlog(editingBlog ? { ...editingBlog, content: html, summary: html } : null)
              }
              helpText="Full article content rendered on resource detail page."
              minHeight={250}
            />

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingBlog(null);
                  setCoverImageFile(null);
                  setAuthorImageFile(null);
                }}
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
                {isSubmitting ? 'SAVING...' : isAdding ? 'Save Resource' : 'Update Resource'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Loading State */}
      {isLoading ? (
        <div className="bg-white rounded-2xl border border-neutral-200 p-12 text-center">
          <p className="text-xs font-mono text-neutral-500">Loading resources...</p>
        </div>
      ) : (
        /* TanStack Data Table */
        <DataTable
          title="Resources & Technical Whitepapers"
          subtitle="Single source of truth for Resources page and detail views."
          data={blogs}
          columns={columns}
          searchPlaceholder="Search resources by title..."
          onEdit={(item) => {
            setEditingBlog(item);
            setIsAdding(false);
            setCoverImageFile(null);
            setAuthorImageFile(null);
          }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
          onView={handleView}
        />
      )}
    </div>
  );
};