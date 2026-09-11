import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { EngagementModel } from '../../types';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/engagement-models';

const mapApiToLocal = (item: Record<string, unknown>): EngagementModel => ({
  id: (item.id as string) || '',
  title: (item.title as string) || '',
  badge: (item.badge as string) || '',
  description: (item.description as string) || '',
  bestFor: (item.bestFor as string) || '',
  deliverables: Array.isArray(item.deliverables) ? (item.deliverables as string[]) : [],
  pricingStructure: (item.pricingStructure as string) || '',
  keyBenefit: (item.keyBenefit as string) || '',
  idealTeamSize: (item.idealTeamSize as string) || '',
});

const toPayload = (model: Omit<EngagementModel, 'id'>) => ({
  title: model.title,
  badge: model.badge,
  description: model.description,
  bestFor: model.bestFor,
  deliverables: model.deliverables,
  pricingStructure: model.pricingStructure,
  keyBenefit: model.keyBenefit,
  idealTeamSize: model.idealTeamSize,
});

export const EngagementModelsView: React.FC = () => {
  const { updateEngagementModelsCards } = useCMS();
  const [models, setModels] = useState<EngagementModel[]>([]);
  const [editingModel, setEditingModel] = useState<EngagementModel | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState<Omit<EngagementModel, 'id'>>({
    title: '',
    badge: 'TURNKEY',
    description: '',
    bestFor: 'Rapid execution with defined scope',
    deliverables: ['Production Deploy', 'SLA Warranty'],
    pricingStructure: 'Fixed Price / Milestone',
    keyBenefit: 'Contractually Guaranteed Delivery',
    idealTeamSize: '4-8 Engineers',
  });

  const fetchModels = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const mapped = extractData(response.data).map(mapApiToLocal);
      setModels(mapped);
      // Keep the CMS context in sync for the public-facing components.
      updateEngagementModelsCards(mapped);
    } catch (err) {
      console.warn('EngagementModelsView fetchModels error:', err);
    }
  };

  useEffect(() => {
    fetchModels();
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
      await toast.promise(
        adminApi.post(API_BASE, { ...toPayload(formData), displayOrder: models.length }),
        {
          loading: 'Saving engagement model...',
          success: 'Engagement model saved successfully',
          error: 'Failed to add engagement model',
        }
      );
      setIsAdding(false);
      setFormData({
        title: '',
        badge: 'TURNKEY',
        description: '',
        bestFor: 'Rapid execution with defined scope',
        deliverables: ['Production Deploy', 'SLA Warranty'],
        pricingStructure: 'Fixed Price / Milestone',
        keyBenefit: 'Contractually Guaranteed Delivery',
        idealTeamSize: '4-8 Engineers',
      });
      flashSaved();
      await fetchModels();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingModel) return;

    setIsSubmitting(true);
    try {
      await toast.promise(
        adminApi.patch(`${API_BASE}/${editingModel.id}`, toPayload(editingModel)),
        {
          loading: 'Updating engagement model...',
          success: 'Engagement model updated successfully',
          error: 'Failed to update engagement model',
        }
      );
      setEditingModel(null);
      flashSaved();
      await fetchModels();
    } catch {
      // toast.promise already surfaced the error
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (item: EngagementModel) => {
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting engagement model...',
        success: 'Engagement model deleted successfully',
        error: 'Failed to delete engagement model',
      });
      await fetchModels();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const handleBulkDelete = async (selected: EngagementModel[]) => {
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} engagement models...`,
          success: 'Engagement models deleted successfully',
          error: 'Failed to delete engagement models',
        }
      );
      await fetchModels();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const columns: ColumnDef<EngagementModel, any>[] = [
    {
      accessorKey: 'badge',
      header: 'Badge',
      cell: ({ row }) => (
        <span className="px-2.5 py-1 rounded bg-red-600 text-white font-mono text-[10px] font-bold">
          {row.original.badge}
        </span>
      ),
    },
    {
      accessorKey: 'title',
      header: 'Title & Summary',
      cell: ({ row }) => (
        <div className="max-w-xs space-y-0.5">
          <p className="font-bold text-black text-xs">{row.original.title}</p>
          <p className="text-[11px] text-neutral-500 line-clamp-1">{row.original.description}</p>
        </div>
      ),
    },
    {
      accessorKey: 'pricingStructure',
      header: 'Pricing Structure',
      cell: ({ row }) => <span className="font-mono text-xs text-neutral-700">{row.original.pricingStructure}</span>,
    },
    {
      accessorKey: 'bestFor',
      header: 'Best For',
      cell: ({ row }) => <span className="font-mono text-xs text-neutral-600">{row.original.bestFor}</span>,
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Engagement Models Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage enterprise partnership structures, pricing frameworks, and deliverables.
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
              setEditingModel(null);
            }}
            className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            <span>ADD MODEL CARD</span>
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {(isAdding || editingModel) && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-black font-mono uppercase text-red-600">
              {isAdding ? 'Add Engagement Model' : 'Edit Engagement Model'}
            </h2>
            <button
              onClick={() => {
                setIsAdding(false);
                setEditingModel(null);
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
                  TITLE *
                </label>
                <input
                  type="text"
                  required
                  value={isAdding ? formData.title : editingModel?.title || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, title: e.target.value })
                      : setEditingModel(editingModel ? { ...editingModel, title: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  BADGE
                </label>
                <input
                  type="text"
                  value={isAdding ? formData.badge : editingModel?.badge || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, badge: e.target.value })
                      : setEditingModel(editingModel ? { ...editingModel, badge: e.target.value } : null)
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
                value={isAdding ? formData.description : editingModel?.description || ''}
                onChange={(e) =>
                  isAdding
                    ? setFormData({ ...formData, description: e.target.value })
                    : setEditingModel(editingModel ? { ...editingModel, description: e.target.value } : null)
                }
                className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  BEST FOR
                </label>
                <input
                  type="text"
                  value={isAdding ? formData.bestFor : editingModel?.bestFor || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, bestFor: e.target.value })
                      : setEditingModel(editingModel ? { ...editingModel, bestFor: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>

              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  PRICING STRUCTURE
                </label>
                <input
                  type="text"
                  value={isAdding ? formData.pricingStructure : editingModel?.pricingStructure || ''}
                  onChange={(e) =>
                    isAdding
                      ? setFormData({ ...formData, pricingStructure: e.target.value })
                      : setEditingModel(editingModel ? { ...editingModel, pricingStructure: e.target.value } : null)
                  }
                  className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setIsAdding(false);
                  setEditingModel(null);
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
                {isAdding ? 'Save Model' : 'Update Model'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* TanStack Table */}
      <DataTable
        title="Engagement Models Registry"
        subtitle="Manage partnership and engagement model cards."
        data={models}
        columns={columns}
        searchPlaceholder="Search models by title or pricing..."
        onEdit={(item) => {
          setEditingModel(item);
          setIsAdding(false);
        }}
        onDelete={handleDelete}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
};
