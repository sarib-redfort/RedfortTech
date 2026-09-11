import React, { useState, useEffect } from 'react';
import { DataTable } from '../components/DataTable';
import { ColumnDef } from '@tanstack/react-table';
import { User, Mail, Phone, MessageSquare, Calendar, X } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
interface ContactMessage {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

// ---------------------------------------------------------------------------
// Extract array from API response body (reused pattern from TrustedByView)
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Map API item to ContactMessage
// ---------------------------------------------------------------------------
const mapApiToContact = (item: Record<string, unknown>): ContactMessage => ({
  id: (item.id as string) || (item._id as string) || '',
  fullName: (item.fullName as string) || (item.name as string) || '',
  email: (item.email as string) || '',
  phone: (item.phone as string) || (item.contactNumber as string) || '',
  subject: (item.subject as string) || '',
  message: (item.message as string) || '',
  createdAt: (item.createdAt as string) || (item.submittedAt as string) || '',
});

const API_BASE = '/admin/contact';

export const ContactView: React.FC = () => {
  const [contacts, setContacts] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewingContact, setViewingContact] = useState<ContactMessage | null>(null);

  // ---------------------------------------------------------------------------
  // FETCH contact messages from backend on mount
  // ---------------------------------------------------------------------------
  const fetchContacts = async () => {
    try {
      setIsLoading(true);
      const response = await adminApi.get(API_BASE);
      const rawList = extractData(response.data);
      const mapped = rawList.map(mapApiToContact);
      setContacts(mapped);
    } catch (err) {
      console.warn('ContactView fetchContacts error:', err);
      toast.error('Failed to load contact messages');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  // ---------------------------------------------------------------------------
  // DELETE a contact message (confirmation handled by DataTable)
  // ---------------------------------------------------------------------------
  const handleDelete = async (item: ContactMessage) => {
    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting message...',
        success: 'Message deleted successfully',
        error: 'Failed to delete message',
      });

      // Optimistically remove from local state
      setContacts((prev) => prev.filter((c) => c.id !== item.id));

      // Refresh list automatically
      fetchContacts();
    } catch {
      // Error toast already handled by toast.promise
    }
  };

  // ---------------------------------------------------------------------------
  // Format date for display
  // ---------------------------------------------------------------------------
  const formatDate = (dateStr: string): string => {
    if (!dateStr) return '—';
    try {
      return new Date(dateStr).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
    } catch {
      return dateStr;
    }
  };

  // ---------------------------------------------------------------------------
  // Table columns
  // ---------------------------------------------------------------------------
  const columns: ColumnDef<ContactMessage, unknown>[] = [
    {
      accessorKey: 'fullName',
      header: 'Full Name',
      cell: ({ row }) => (
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-neutral-900 flex items-center justify-center flex-shrink-0">
            <User className="w-4 h-4 text-red-500" />
          </div>
          <span className="font-bold text-black text-xs">{row.original.fullName}</span>
        </div>
      ),
    },
    {
      accessorKey: 'email',
      header: 'Email',
      cell: ({ row }) => (
        <span className="text-neutral-700 text-xs font-mono">{row.original.email}</span>
      ),
    },
    {
      accessorKey: 'phone',
      header: 'Phone',
      cell: ({ row }) => (
        <span className="text-neutral-700 text-xs font-mono">{row.original.phone || '—'}</span>
      ),
    },
    {
      accessorKey: 'subject',
      header: 'Subject',
      cell: ({ row }) => (
        <span className="px-2 py-0.5 rounded font-mono text-[10px] font-bold bg-neutral-100 text-neutral-800 border border-neutral-200 truncate max-w-[200px] inline-block">
          {row.original.subject || '—'}
        </span>
      ),
    },
    {
      accessorKey: 'createdAt',
      header: 'Created Date',
      cell: ({ row }) => (
        <span className="text-neutral-500 text-xs font-mono">{formatDate(row.original.createdAt)}</span>
      ),
    },
  ];

  // ---------------------------------------------------------------------------
  // Loading state – show skeleton (reuses existing project pattern)
  // ---------------------------------------------------------------------------
  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <div className="h-20 bg-neutral-200 rounded-2xl animate-pulse" />
        <div className="h-96 bg-neutral-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">CMS SECTION</p>
          <h1 className="text-2xl font-black text-black">Contact Messages</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            View and manage contact form submissions from the public website.
          </p>
        </div>
      </div>

      {/* DataTable – View & Delete only (no Create, no Edit) */}
      <DataTable
        title="Contact Submissions"
        subtitle="All inquiries submitted through the public contact form."
        data={contacts}
        columns={columns}
        searchPlaceholder="Search name, email, subject..."
        onView={(item) => setViewingContact(item as ContactMessage)}
        onRowClick={(item) => setViewingContact(item as ContactMessage)}
        onDelete={handleDelete}
      />

      {/* View Contact Modal (reuses existing inline modal pattern) */}
      {viewingContact && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
          style={{ backdropFilter: 'blur(6px)' }}
          onClick={() => setViewingContact(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden relative max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="p-5 border-b border-neutral-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-red-50 text-red-600">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-black font-mono uppercase">Contact Message Details</h3>
                  <p className="text-[10px] font-mono text-neutral-400 mt-0.5">Submitted via public contact form</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setViewingContact(null)}
                className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-5 space-y-4 overflow-y-auto">
              {/* Full Name */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <User className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Full Name</p>
                  <p className="text-sm font-bold text-black mt-0.5">{viewingContact.fullName}</p>
                </div>
              </div>

              {/* Email */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Email</p>
                  <p className="text-sm font-mono text-black mt-0.5 break-all">{viewingContact.email}</p>
                </div>
              </div>

              {/* Phone */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Phone</p>
                  <p className="text-sm font-mono text-black mt-0.5">{viewingContact.phone || '—'}</p>
                </div>
              </div>

              {/* Subject */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Subject</p>
                  <p className="text-sm font-bold text-black mt-0.5">{viewingContact.subject || '—'}</p>
                </div>
              </div>

              {/* Message – displayed in full, never truncated */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Message</p>
                  <p className="text-sm text-neutral-800 mt-0.5 whitespace-pre-wrap break-words leading-relaxed">
                    {viewingContact.message}
                  </p>
                </div>
              </div>

              {/* Created Date */}
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-neutral-100 text-neutral-600 flex-shrink-0">
                  <Calendar className="w-4 h-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] font-mono font-bold text-neutral-500 uppercase">Created Date</p>
                  <p className="text-sm font-mono text-black mt-0.5">{formatDate(viewingContact.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-neutral-200 bg-neutral-50 flex justify-end">
              <button
                type="button"
                onClick={() => setViewingContact(null)}
                className="px-6 py-2.5 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-black font-bold text-xs font-mono uppercase transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};