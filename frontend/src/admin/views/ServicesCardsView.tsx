import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { ServiceItem } from '../../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, X, Briefcase, CheckCircle2 } from 'lucide-react';
import { useRouter } from '../../context/RouterContext';
import { ImagePickerField } from '../components/ImagePickerField';
import { LucideIconPicker } from '../components/LucideIconPicker';
import { LucideIcon } from '../../components/LucideIcon';
import { RichTextEditor } from '../components/RichTextEditor';
import { TagInput } from '../components/TagInput';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/services';

const serviceSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  iconName: z.string().min(1, 'Lucide Icon is required'),
  content: z.string().min(10, 'Content must be at least 10 characters long'),
});

const BLANK_SERVICE: Omit<ServiceItem, 'id'> = {
  title: '',
  iconName: 'Cpu',
  image: '',
  tags: ['Enterprise', 'AI'],
  content: '',
  features: [],
  outcomes: [],
  techStack: [],
};

// Map API response item to local ServiceItem
const mapApiToLocal = (item: Record<string, unknown>): ServiceItem => ({
  id: (item.id as string) || (item._id as string) || '',
  title: (item.title as string) || '',
  iconName: (item.icon as string) || 'Cpu',
  image: (item.image as string) || '',
  tags: (item.categories as string[]) || [],
  content: (item.content as string) || '',
  features: [],
  outcomes: [],
  techStack: [],
});

// Extract array from various API response shapes

export const ServicesCardsView: React.FC = () => {
  const { cmsData, updateServicesCards } = useCMS();
  const { navigate } = useRouter();
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<Omit<ServiceItem, 'id'>>(BLANK_SERVICE);

  // Store selected image file for FormData upload
  const [imageFile, setImageFile] = useState<File | null>(null);

  // Fetch services from API on mount
  const fetchServices = async () => {
    try {
      console.log('Fetching services from:', API_BASE);
      const response = await adminApi.get(API_BASE);
      console.log('Services API response:', response.data);
      const data = extractData(response.data);
      console.log('Extracted services data:', data);
      const mapped = data.map(mapApiToLocal);
      console.log('Mapped services:', mapped);
      setServices(mapped);
      updateServicesCards(mapped);
    } catch (err: any) {
      console.error('Failed to fetch services:', err);
      console.error('Error details:', err.response?.data || err.message);
      toast.error(err.response?.data?.message || 'Failed to fetch services');
      setServices([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const buildFormData = (): FormData => {
    const fd = new FormData();
    // Only send fields accepted by backend DTO
    fd.append('title', formData.title);
    fd.append('icon', formData.iconName);
    fd.append('content', formData.content);
    
    // Send categories as individual fields with same name (standard FormData array pattern)
    const categories = formData.tags || [];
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

  const buildEditFormData = (item: ServiceItem): FormData => {
    const fd = new FormData();
    // Only send fields accepted by backend DTO
    fd.append('title', item.title);
    fd.append('icon', item.iconName);
    fd.append('content', item.content);
    
    // Send categories as individual fields with same name
    const categories = item.tags || [];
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
    if (!formData.title.trim()) return;

    try {
      serviceSchema.parse(formData);
    } catch (err: any) {
      if (err instanceof z.ZodError) {
        toast.error((err as any).errors[0].message);
        return;
      }
    }

    setIsSubmitting(true);
    try {
      const fd = buildFormData();
      console.log('Adding service with FormData:', {
        title: formData.title,
        icon: formData.iconName,
        content: formData.content.substring(0, 50) + '...',
        categories: formData.tags,
        hasImage: !!imageFile
      });
      
      await toast.promise(adminApi.post(API_BASE, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Saving service...',
        success: 'Service saved successfully',
        error: 'Failed to add service',
      });
      
      console.log('Service added successfully');
      await fetchServices();
      setIsAdding(false);
      setFormData(BLANK_SERVICE);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      console.error('Failed to add service:', err);
      console.error('Error details:', err.response?.data || err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingService) return;

    setIsSubmitting(true);
    try {
      const fd = buildEditFormData(editingService);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingService.id}`, fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      }), {
        loading: 'Updating service...',
        success: 'Service updated successfully',
        error: 'Failed to update service',
      });
      await fetchServices();
      setEditingService(null);
      setImageFile(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: ServiceItem) => {
    if (!window.confirm(`Delete "${item.title}"?`)) return;
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting service...',
        success: 'Service deleted successfully',
        error: 'Failed to delete service',
      });
      await fetchServices();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: ServiceItem[]) => {
    const idsToDelete = new Set(selected.map((s) => s.id));
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} services...`,
          success: `${selected.length} services deleted successfully`,
          error: 'Failed to delete some services',
        }
      );
      await fetchServices();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleView = (item: ServiceItem) => navigate(`/services/${item.id}`);

  const columns: ColumnDef<ServiceItem, any>[] = [
    {
      accessorKey: 'iconName',
      header: 'Icon',
      cell: ({ row }) => (
        <div className="w-9 h-9 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center">
          <LucideIcon name={row.original.iconName || 'Cpu'} className="w-4 h-4 text-red-500" />
        </div>
      ),
      enableSorting: false,
    },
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
      header: 'Service Title',
      cell: ({ row }) => (
        <div className="max-w-xs min-w-[180px]">
          <p className="font-bold text-black text-xs">{row.original.title}</p>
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
          {(!row.original.tags || row.original.tags.length === 0) && (
            <span className="text-[10px] font-mono text-neutral-400">No categories</span>
          )}
        </div>
      ),
    },
  ];

  const renderFormFields = (
    data: Omit<ServiceItem, 'id'>,
    onChangeData: (updated: Omit<ServiceItem, 'id'>) => void
  ) => (
    <div className="space-y-4">
      {/* Title */}
      <div>
        <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
          SERVICE TITLE *
        </label>
        <input
          type="text"
          required
          value={data.title}
          onChange={(e) => onChangeData({ ...data, title: e.target.value })}
          placeholder="e.g. Enterprise AI & Generative Intelligence"
          className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
        />
      </div>

      {/* Lucide Icon Picker */}
      <LucideIconPicker
        label="SERVICE ICON *"
        value={data.iconName}
        onChange={(icon) => onChangeData({ ...data, iconName: icon })}
        helpText="Search and select any Lucide icon."
      />

      {/* Featured Image */}
      <ImagePickerField
        label="FEATURED IMAGE"
        value={data.image || ''}
        onChange={(url) => onChangeData({ ...data, image: url })}
        onFileSelect={(file) => setImageFile(file)}
        helpText="Click Browse Image to open native OS file manager and select a featured image."
      />

      {/* Manual Category Tag Input */}
      <TagInput
        label="CATEGORIES"
        tags={data.tags || []}
        onChange={(newTags) => onChangeData({ ...data, tags: newTags })}
        placeholder="Type category name and press Enter..."
        helpText="Type a category (e.g. AI, Cloud, Enterprise) and press Enter. Each Service Card has its own unique categories."
      />

      {/* Rich Text Editor */}
      <RichTextEditor
        label="RICH TEXT CONTENT *"
        value={data.content || ''}
        onChange={(html) => onChangeData({ ...data, content: html })}
        helpText="Rich Text Content rendered directly on the Service Detail Page."
        minHeight={250}
      />
    </div>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Services Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage Service Cards with Lucide icons, Featured Images, Tag System, and Rich Text Content.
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
              setEditingService(null);
              setImageFile(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD SERVICE CARD</span>
          </button>
        </div>
      </div>

      {/* Add Form Modal */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Add Service Card</h2>
            <button onClick={() => { setIsAdding(false); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleAdd} className="space-y-4">
            {renderFormFields(formData, (updated) => setFormData(updated))}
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
                {isSubmitting ? 'SAVING...' : 'Save Service Card'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Form Modal */}
      {editingService && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Edit Service Card</h2>
            <button onClick={() => { setEditingService(null); setImageFile(null); }} className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form onSubmit={handleUpdate} className="space-y-4">
            {renderFormFields(editingService, (updated) => setEditingService({ ...editingService, ...updated }))}
            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => { setEditingService(null); setImageFile(null); }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? 'UPDATING...' : 'Update Service Card'}
              </button>
            </div>
          </form>
        </div>
      )}

      {isLoading ? (
        <SkeletonLoader />
      ) : services.length === 0 ? (
        <EmptyState
          title="No Service Cards Found"
          description="There are currently no service cards defined in the system."
          actionLabel="Add Service Card"
          icon={<Briefcase className="w-8 h-8" />}
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <DataTable
          title="Services Cards Registry"
          subtitle="Single source of truth for Service Cards and Detail Pages."
          data={services}
          columns={columns}
          searchPlaceholder="Search services by title..."
          onEdit={(item) => {
            setEditingService(item as ServiceItem);
            setIsAdding(false);
            setImageFile(null);
          }}
          onDelete={handleDelete}
          onBulkDelete={handleBulkDelete}
          onView={handleView}
        />
      )}
    </div>
  );
};

export const ServicesView = ServicesCardsView;