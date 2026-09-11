import React, { useState, useEffect } from 'react';
import { useCMS, TrustedByCard } from '../../context/CMSContext';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { Plus, CheckCircle2, X, ToggleLeft, ToggleRight, Building } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const API_BASE = '/admin/trusted-companies';

// Map API response item to local TrustedByCard
const mapApiToLocal = (item: Record<string, unknown>): TrustedByCard & { isActive: boolean } => ({
  id: (item.id as string) || (item._id as string) || '',
  logo: '',
  companyName: (item.companyName as string) || '',
  websiteLink: '',
  sector: (item.industrySector as string) || '',
  isActive: true,
});

// Map local data to API payload
const mapLocalToApi = (data: { companyName: string; sector?: string }): Record<string, unknown> => ({
  companyName: data.companyName,
  industrySector: data.sector || '',
});

// Extract array from API response body

export const TrustedByView: React.FC = () => {
  const { cmsData, updateTrustedByCards } = useCMS();
  const [cards, setCards] = useState<(TrustedByCard & { isActive: boolean })[]>([]);
  const [editingCard, setEditingCard] = useState<(TrustedByCard & { isActive: boolean }) | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    companyName: '',
    sector: 'Enterprise Tech',
    isActive: true,
  });

  // Fetch trusted companies from API
  const fetchCards = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      const body = response.data;
      const rawList = extractData(body);
      const mapped = rawList.map(mapApiToLocal);
      setCards(mapped);
      // Keep CMS context in sync for other components
      updateTrustedByCards(mapped as unknown as TrustedByCard[]);
    } catch (err) {
      console.warn('TrustedByView fetchCards error:', err);
    }
  };

  useEffect(() => {
    fetchCards();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.companyName.trim()) return;

    setIsSubmitting(true);
    try {
      const payload = mapLocalToApi(formData);
      const response = await toast.promise(adminApi.post(API_BASE, payload), {
        loading: 'Saving company...',
        success: 'Company saved successfully',
        error: 'Failed to add company',
      });
      
      // Optimistically add to local state
      const newCard = mapApiToLocal(response.data as Record<string, unknown>);
      setCards((prev) => [newCard, ...prev]);
      
      setIsAdding(false);
      setFormData({
        companyName: '',
        sector: 'Enterprise Tech',
        isActive: true,
      });
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      
      // Refresh in background
      fetchCards();
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateCard = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCard) return;

    setIsSubmitting(true);
    try {
      const payload = mapLocalToApi(editingCard);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingCard.id}`, payload), {
        loading: 'Updating company...',
        success: 'Company updated successfully',
        error: 'Failed to update company',
      });
      
      // Optimistically update local state
      setCards((prev) =>
        prev.map((c) => (c.id === editingCard.id ? { ...editingCard } : c))
      );
      
      setEditingCard(null);
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      
      // Refresh in background
      fetchCards();
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteCard = async (item: TrustedByCard & { isActive: boolean }) => {
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting company...',
        success: 'Company deleted successfully',
        error: 'Failed to delete company',
      });
      
      // Optimistically remove from local state
      setCards((prev) => prev.filter((c) => c.id !== item.id));
      
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
      
      // Refresh in background
      fetchCards();
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleBulkDelete = async (selected: (TrustedByCard & { isActive: boolean })[]) => {
    try {
      await toast.promise(
        Promise.all(selected.map((s) => adminApi.delete(`${API_BASE}/${s.id}`))),
        {
          loading: `Deleting ${selected.length} companies...`,
          success: `${selected.length} companies deleted successfully`,
          error: 'Failed to delete some companies',
        }
      );
      await fetchCards();
      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  const handleToggleActive = (id: string) => {
    setCards((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
    );
  };

  const columns: ColumnDef<TrustedByCard & { isActive: boolean }, unknown>[] = [
    {
      accessorKey: 'companyName',
      header: 'Company Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center flex-shrink-0">
            <Building className="w-4 h-4 text-red-500" />
          </div>
          <span className="font-bold text-black text-xs">{row.original.companyName}</span>
        </div>
      ),
    },
    {
      accessorKey: 'sector',
      header: 'Industry / Sector',
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200">
          {row.original.sector || 'Enterprise'}
        </span>
      ),
    },
    {
      accessorKey: 'isActive',
      header: 'Status',
      cell: ({ row }) => (
        <button
          onClick={() => handleToggleActive(row.original.id)}
          className="inline-flex items-center"
        >
          {row.original.isActive !== false ? (
            <span className="bg-red-50 text-red-600 border border-red-200 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold">
              ACTIVE
            </span>
          ) : (
            <span className="bg-neutral-100 text-neutral-500 border border-neutral-300 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold">
              INACTIVE
            </span>
          )}
        </button>
      ),
    },
  ];

  const renderForm = (
    onSubmit: (e: React.FormEvent) => void,
    data: { companyName: string; sector?: string; isActive: boolean },
    setData: (d: any) => void,
    submitLabel: string
  ) => (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
            COMPANY NAME *
          </label>
          <input
            type="text"
            required
            value={data.companyName}
            onChange={(e) => setData({ ...data, companyName: e.target.value })}
            placeholder="e.g. FINCORP GLOBAL"
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>

        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
            INDUSTRY / SECTOR *
          </label>
          <input
            type="text"
            required
            value={data.sector || ''}
            onChange={(e) => setData({ ...data, sector: e.target.value })}
            placeholder="e.g. Financial Services"
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
          ACTIVE STATUS
        </label>
        <button
          type="button"
          onClick={() => setData({ ...data, isActive: !data.isActive })}
          className="flex items-center gap-2 text-xs font-mono font-bold"
        >
          {data.isActive !== false ? (
            <>
              <ToggleRight className="w-5 h-5 text-red-600" />
              <span className="text-red-600">ACTIVE (VISIBLE ON HOMEPAGE)</span>
            </>
          ) : (
            <>
              <ToggleLeft className="w-5 h-5 text-neutral-400" />
              <span className="text-neutral-500">INACTIVE (HIDDEN)</span>
            </>
          )}
        </button>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => { setIsAdding(false); setEditingCard(null); }}
          className="px-5 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-700 font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'SAVING...' : submitLabel}
        </button>
      </div>
    </form>
  );

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Trusted By Cards</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            Manage enterprise partner company names and sectors displayed on the homepage.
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
            <span>ADD TRUSTED COMPANY</span>
          </button>
        </div>
      </div>

      {/* Add Form */}
      {isAdding && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Add Trusted Company</h2>
            <button
              onClick={() => setIsAdding(false)}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {renderForm(handleAddCard, formData, setFormData, 'Save Company')}
        </div>
      )}

      {/* Edit Form */}
      {editingCard && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">Edit Trusted Company</h2>
            <button
              onClick={() => setEditingCard(null)}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {renderForm(
            handleUpdateCard,
            {
              companyName: editingCard.companyName,
              sector: editingCard.sector,
              isActive: editingCard.isActive,
            },
            (d: any) => setEditingCard({ ...editingCard, ...d }),
            'Update Company'
          )}
        </div>
      )}

      {/* TanStack Table */}
      <DataTable
        title="Trusted Partners Registry"
        subtitle="Manage company name, sector, and active/inactive status."
        data={cards}
        columns={columns}
        searchPlaceholder="Search company or sector..."
        onEdit={(item) => {
          setEditingCard(item as TrustedByCard & { isActive: boolean });
          setIsAdding(false);
        }}
        onDelete={handleDeleteCard}
        onBulkDelete={handleBulkDelete}
      />
    </div>
  );
};