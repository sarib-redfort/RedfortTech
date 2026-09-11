import React, { useState, useEffect } from 'react';
import { useCMS, WhyChooseUsCard } from '../../context/CMSContext';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/why-choose-us';

const mapApiToLocal = (item: Record<string, unknown>): WhyChooseUsCard => ({
  id: (item.id as string) || '',
  icon: (item.icon as string) || 'Lock',
  title: (item.title as string) || '',
  description: (item.description as string) || '',
});

export const WhyChooseUsView: React.FC = () => {
  const { updateWhyChooseUsCards } = useCMS();
  const [cards, setCards] = useState<WhyChooseUsCard[]>([]);
  const [editingCard, setEditingCard] = useState<WhyChooseUsCard | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<Omit<WhyChooseUsCard, 'id'>>({
    icon: 'Lock',
    title: '',
    description: '',
  });

  const fetchCards = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const mapped = extractData(response.data).map(mapApiToLocal);
      setCards(mapped);
      // Keep the CMS context in sync for the public-facing components.
      updateWhyChooseUsCards(mapped);
    } catch (err) {
      console.warn('WhyChooseUsView fetchCards error:', err);
    }
  };

  useEffect(() => {
    fetchCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const flashSaved = () => {
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim()) return;

    setIsSubmitting(true);
    try {
      await toast.promise(adminApi.post(API_BASE, { ...formData, displayOrder: cards.length }), {
        loading: 'Saving pillar...',
        success: 'Pillar saved successfully',
        error: 'Failed to add pillar',
      });
      setIsAdding(false);
      setFormData({ icon: 'Lock', title: '', description: '' });
      flashSaved();
      await fetchCards();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    setIsSubmitting(true);
    try {
      await toast.promise(
        adminApi.patch(`${API_BASE}/${editingCard.id}`, {
          icon: editingCard.icon,
          title: editingCard.title,
          description: editingCard.description,
        }),
        {
          loading: 'Updating pillar...',
          success: 'Pillar updated successfully',
          error: 'Failed to update pillar',
        }
      );
      setEditingCard(null);
      flashSaved();
      await fetchCards();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: WhyChooseUsCard) => {
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting pillar...',
        success: 'Pillar deleted successfully',
        error: 'Failed to delete pillar',
      });
      await fetchCards();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const handleBulkDelete = async (selected: WhyChooseUsCard[]) => {
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} pillars...`,
          success: 'Pillars deleted successfully',
          error: 'Failed to delete pillars',
        }
      );
      await fetchCards();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const columns: ColumnDef<WhyChooseUsCard, any>[] = [
    {
      accessorKey: 'icon',
      header: 'Icon',
      cell: ({ row }) => (
        <span className="px-2.5 py-1 rounded bg-red-50 text-red-600 font-mono text-xs font-bold border border-red-200">
          {row.original.icon}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Pillar Title',
      cell: ({ row }) => <span className="font-bold text-black text-xs">{row.original.title}</span>,
    },
    {
      accessorKey: 'description',
      header: 'Description',
      cell: ({ row }) => (
        <p className="text-xs text-neutral-600 max-w-md line-clamp-2">{row.original.description}</p>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Why Choose Us Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage pillar cards highlighting key engineering differentiators and guarantees.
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
              setEditingCard(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD PILLAR CARD</span>
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {(isAdding || editingCard) && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">
              {isAdding ? 'Add Pillar Card' : 'Edit Pillar Card'}
            </h2>
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingCard(null);
              }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={isAdding ? handleAdd : handleUpdate} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  PILLAR TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={isAdding ? formData.title : editingCard?.title || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, title: e.target.value })
                      : setEditingCard(editingCard ? { ...editingCard, title: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  ICON NAME
                </label>
                <input
                  type="text"
                  value={isAdding ? formData.icon : editingCard?.icon || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, icon: e.target.value })
                      : setEditingCard(editingCard ? { ...editingCard, icon: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                DESCRIPTION *
              </label>
              <textarea
                rows={3}
                required
                value={isAdding ? formData.description : editingCard?.description || ''}
                onChange={(e) =>
                  isAdding
                    ? setFormData({ ...formData, description: e.target.value })
                    : setEditingCard(editingCard ? { ...editingCard, description: e.target.value } : null)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingCard(null);
                }}
                className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isAdding ? 'Save Card' : 'Update Card'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TanStack Table */}
      <DataTable
        title="Why Choose Us Pillars Registry"
        subtitle="Manage key differentiators and pillars."
        data={cards}
        columns={columns}
        searchPlaceholder="Search pillars by title or description..."
        onEdit={(item) => {
          setEditingCard(item);
          setIsAdding(false);
        }}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
};
