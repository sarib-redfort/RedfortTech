import React, { useState, useEffect } from 'react';
import { useCMS } from '../../context/CMSContext';
import { Plus, Trash2, Edit2, Save, X, HelpCircle, Search } from 'lucide-react';
import { z } from 'zod';
import { toast } from 'react-hot-toast';
import { SkeletonLoader } from '../components/SkeletonLoader';
import { EmptyState } from '../components/EmptyState';
import { adminApi } from '../../utils/axios';
import { extractData, str } from '../../utils/api';
import { publicApi } from '../../utils/axios';

const API_BASE = '/admin/faqs';

const faqSchema = z.object({
  name: z.string().min(2, 'FAQ Name must be at least 2 characters long'),
  question: z.string().min(3, 'Question must be at least 3 characters long'),
  answer: z.string().min(5, 'Answer must be at least 5 characters long'),
});

interface FAQFormData {
  name: string;
  question: string;
  answer: string;
  page: string;
  targetType?: string;
  serviceCardId?: string;
  categories: string[];
}

interface FAQRecord {
  id: string;
  name: string;
  question: string;
  answer: string;
  page: string;
  targetType?: string;
  serviceCardId?: string;
  categories: string[];
}

const emptyForm = (): FAQFormData => ({
  name: '',
  question: '',
  answer: '',
  page: 'home',
  targetType: undefined,
  serviceCardId: undefined,
  categories: [],
});

// Map API response item to local FAQRecord
const mapApiToLocal = (item: Record<string, unknown>): FAQRecord => ({
  id: (item.id as string) || (item._id as string) || '',
  name: (item.faqName as string) || '',
  question: (item.question as string) || '',
  answer: (item.answer as string) || '',
  page: (item.targetPage as string) || 'home',
  targetType: undefined,
  serviceCardId: undefined,
  categories: [],
});

// Map local FAQ data to API payload
const mapLocalToApi = (data: FAQFormData | FAQRecord): Record<string, unknown> => ({
  faqName: data.name,
  question: data.question,
  answer: data.answer,
  targetPage: data.page || 'home',
});

// Extract array from various API response shapes

export const FAQView: React.FC = () => {
  const { updateFaqs } = useCMS();
  const [faqs, setFaqs] = useState<FAQRecord[]>([]);
  const [editingFaq, setEditingFaq] = useState<FAQRecord | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPageFilter, setSelectedPageFilter] = useState('all');

  // Read from the published services rather than the CMS context copy: the
  // ids stored against a FAQ have to match live service records, and the
  // context list is only populated once an admin has saved a service.
  const [serviceCards, setServiceCards] = useState<{ id: string; title: string }[]>([]);

  useEffect(() => {
    let cancelled = false;
    publicApi
      .get('/public/services')
      .then((response) => {
        if (cancelled) return;
        setServiceCards(
          extractData(response.data).map((item) => ({
            id: str(item.id),
            title: str(item.title),
          }))
        );
      })
      .catch(() => {
        if (!cancelled) setServiceCards([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const [formData, setFormData] = useState<FAQFormData>(emptyForm());

  // Fetch FAQs from API on mount
  const fetchFaqs = async () => {
    try {
      setIsLoading(true);
      const response = await adminApi.get(API_BASE);
      const data = extractData(response.data);
      const mapped = data.map(mapApiToLocal);
      setFaqs(mapped);
      // Keep CMS context in sync for other components
      updateFaqs(mapped as unknown as never[]);
    } catch {
      toast.error('Failed to fetch FAQs');
      setFaqs([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchFaqs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const validateForm = (data: FAQFormData | FAQRecord): boolean => {
    try {
      faqSchema.parse({ name: data.name, question: data.question, answer: data.answer });
      return true;
    } catch (err) {
      if (err instanceof z.ZodError) {
        toast.error(err.issues[0].message);
      }
      return false;
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm(formData)) return;

    setIsSubmitting(true);
    try {
      const payload = mapLocalToApi(formData);
      await toast.promise(adminApi.post(API_BASE, payload), {
        loading: 'Saving FAQ...',
        success: 'FAQ saved successfully',
        error: 'Failed to add FAQ',
      });
      await fetchFaqs();
      setIsAdding(false);
      setFormData(emptyForm());
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq || !validateForm(editingFaq)) return;

    setIsSubmitting(true);
    try {
      const payload = mapLocalToApi(editingFaq);
      await toast.promise(adminApi.patch(`${API_BASE}/${editingFaq.id}`, payload), {
        loading: 'Updating FAQ...',
        success: 'FAQ updated successfully',
        error: 'Failed to update FAQ',
      });
      await fetchFaqs();
      setEditingFaq(null);
    } catch {
      // Error toast already handled by toast.promise
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this FAQ entry?')) {
      try {
        await toast.promise(adminApi.delete(`${API_BASE}/${id}`), {
          loading: 'Deleting FAQ...',
          success: 'FAQ deleted successfully',
          error: 'Failed to delete FAQ',
        });
        await fetchFaqs();
      } catch {
        // Error toast already handled by toast.promise
      }
    }
  };

  const filteredFaqs = faqs.filter((faq) => {
    const matchesSearch =
      (faq.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedPageFilter === 'all') return true;
    if (selectedPageFilter === 'service-card') return faq.targetType === 'service-card';
    if (selectedPageFilter === 'service-page') return faq.targetType === 'service-page' || faq.page === 'services';
    return faq.page === selectedPageFilter;
  });

  /* ------------------------------------------------------------------ */
  /* Form fields — rendered inline for both Add and Edit modals           */
  /* ------------------------------------------------------------------ */
  const renderFormFields = (
    data: FAQFormData | FAQRecord,
    onChange: (updated: FAQFormData | FAQRecord) => void
  ) => {
    const selectedFaqTarget =
      data.targetType === 'service-card'
        ? 'service-card'
        : data.targetType === 'service-page'
        ? 'services'
        : data.page || 'home';

    return (
      <div className="space-y-4">
        {/* Name */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
            FAQ NAME *
          </label>
          <input
            type="text"
            required
            value={data.name || ''}
            onChange={(e) => onChange({ ...data, name: e.target.value })}
            placeholder="e.g. Enterprise Security FAQ"
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>

        {/* Question */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
            QUESTION *
          </label>
          <input
            type="text"
            required
            value={data.question}
            onChange={(e) => onChange({ ...data, question: e.target.value })}
            placeholder="e.g. How does RedFort ensure data privacy?"
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>

        {/* Answer */}
        <div>
          <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
            ANSWER *
          </label>
          <textarea
            rows={4}
            required
            value={data.answer}
            onChange={(e) => onChange({ ...data, answer: e.target.value })}
            placeholder="Detailed answer text..."
            className="w-full px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
          />
        </div>

        {/* Page / Target Selection */}
        <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                ASSIGN TO PAGE / TARGET *
              </label>
              <select
                value={selectedFaqTarget}
                onChange={(e) => {
                  const val = e.target.value;
                  if (val === 'service-card') {
                    onChange({
                      ...data,
                      page: 'services',
                      targetType: 'service-card',
                      serviceCardId: serviceCards[0]?.id || '',
                    });
                  } else if (val === 'services') {
                    onChange({
                      ...data,
                      page: 'services',
                      targetType: 'service-page',
                      serviceCardId: undefined,
                    });
                  } else {
                    onChange({
                      ...data,
                      page: val,
                      targetType: undefined,
                      serviceCardId: undefined,
                    });
                  }
                }}
                className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
              >
                <option value="home">Homepage</option>
                <option value="about">About</option>
                <option value="services">Services</option>
                <option value="industries">Industries</option>
                <option value="case-studies">Case Studies</option>
                <option value="resources">Resources</option>
                <option value="contact">Contact</option>
                <option value="service-card">Service Card</option>
              </select>
            </div>

            {/* Service Card picker — only when Service Card is selected */}
            {data.targetType === 'service-card' && (
              <div>
                <label className="block text-xs font-mono font-bold text-neutral-800 uppercase mb-1">
                  SELECT SERVICE CARD *
                </label>
                <select
                  required
                  value={data.serviceCardId || ''}
                  onChange={(e) => onChange({ ...data, serviceCardId: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl bg-white border border-neutral-300 text-black text-xs font-medium focus:outline-none focus:border-red-600"
                >
                  <option value="" disabled>-- Select Service Card --</option>
                  {serviceCards.map((sc) => (
                    <option key={sc.id} value={sc.id}>
                      {sc.title}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  /* ------------------------------------------------------------------ */
  /* Render                                                               */
  /* ------------------------------------------------------------------ */
  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">ENTERPRISE CMS</p>
          <h1 className="text-2xl font-black text-black">FAQ Manager</h1>
          <p className="text-xs text-neutral-600 mt-1">
            Single source of truth for all website and service FAQs.
          </p>
        </div>

        <button
          onClick={() => {
            setFormData(emptyForm());
            setIsAdding(true);
            setEditingFaq(null);
          }}
          className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs font-mono uppercase tracking-wider transition-all duration-300 shadow-lg shadow-red-600/30 flex items-center gap-2 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>ADD NEW FAQ</span>
        </button>
      </div>

      {/* Search Bar & Page Dropdown */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-white p-4 rounded-2xl border border-neutral-200 shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search FAQs by name, question, or answer..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs focus:outline-none focus:border-red-600 font-medium"
          />
        </div>

        <div className="w-full sm:w-64">
          <select
            value={selectedPageFilter}
            onChange={(e) => setSelectedPageFilter(e.target.value)}
            className="w-full px-4 py-2 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono font-bold focus:outline-none focus:border-red-600"
          >
            <option value="all">All Pages & Targets</option>
            <option value="home">Homepage</option>
            <option value="about">About</option>
            <option value="services">Services</option>
            <option value="industries">Industries</option>
            <option value="case-studies">Case Studies</option>
            <option value="resources">Resources</option>
            <option value="contact">Contact</option>
            <option value="service-page">Service</option>
            <option value="service-card">Service Card</option>
          </select>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {(isAdding || editingFaq) && (
        <div className="bg-white rounded-2xl border-2 border-red-600 p-6 shadow-xl space-y-4 animate-fadeIn">
          <div className="flex items-center justify-between pb-3 border-b border-neutral-200">
            <h2 className="text-base font-bold text-red-600 font-mono uppercase">
              {isAdding ? 'Add FAQ Entry' : 'Edit FAQ Entry'}
            </h2>
            <button
              onClick={() => { setIsAdding(false); setEditingFaq(null); }}
              className="p-1 rounded-lg hover:bg-neutral-100 text-neutral-500"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={isAdding ? handleAdd : handleUpdate} className="space-y-4">
            {isAdding
              ? renderFormFields(formData, (updated) => setFormData(updated as FAQFormData))
              : renderFormFields(editingFaq!, (updated) => setEditingFaq({ ...editingFaq!, ...updated }))}

            <div className="flex justify-end gap-3 pt-2 border-t border-neutral-200">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => { setIsAdding(false); setEditingFaq(null); }}
                className="px-4 py-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-black text-xs font-mono font-bold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                CANCEL
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-6 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{isSubmitting ? 'SAVING...' : 'SAVE FAQ'}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Table / List */}
      {isLoading ? (
        <SkeletonLoader />
      ) : filteredFaqs.length === 0 ? (
        <EmptyState
          title="No FAQs Found"
          description="There are currently no FAQs matching your search or page filter."
          actionLabel="Add New FAQ"
          icon={<HelpCircle className="w-8 h-8" />}
          onAction={() => setIsAdding(true)}
        />
      ) : (
        <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-neutral-900 text-white font-mono uppercase text-[11px] border-b border-neutral-800">
                  <th className="py-3.5 px-4 w-44">FAQ NAME</th>
                  <th className="py-3.5 px-4 min-w-[220px]">QUESTION & ANSWER</th>
                  <th className="py-3.5 px-4 w-48">TARGET MAPPING</th>
                  <th className="py-3.5 px-4 w-28 text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredFaqs.map((faq) => (
                  <tr key={faq.id} className="hover:bg-neutral-50 transition-colors group">
                    <td className="py-4 px-4 font-bold text-black text-xs">
                      {faq.name || 'FAQ Item'}
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-bold text-black text-xs group-hover:text-red-600 transition-colors">
                        {faq.question}
                      </p>
                      <p className="text-[11px] text-neutral-500 line-clamp-2 mt-0.5">{faq.answer}</p>
                    </td>

                    <td className="py-4 px-4 font-mono text-[11px]">
                      {faq.targetType === 'service-card' ? (
                        <span className="bg-red-50 text-red-700 border border-red-200 px-2.5 py-1 rounded-md font-bold block">
                          {serviceCards.find((sc) => sc.id === faq.serviceCardId)?.title || 'Service Card'}
                        </span>
                      ) : (
                        <span className="bg-neutral-100 text-neutral-800 border border-neutral-200 px-2.5 py-1 rounded-md font-bold block capitalize">
                          Page: {faq.page || 'Services'}
                        </span>
                      )}
                    </td>

                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => setEditingFaq(faq)}
                          className="p-1.5 rounded-lg hover:bg-neutral-200 text-neutral-700 hover:text-black transition-colors"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(faq.id)}
                          className="p-1.5 rounded-lg hover:bg-red-50 text-neutral-400 hover:text-red-600 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};