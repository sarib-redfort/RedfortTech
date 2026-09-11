import React, { useState, useRef, useEffect } from 'react';
import { useCMS, MediaItem } from '../../context/CMSContext';
import { Upload, Trash2, Search, Copy, Check, Eye, X, AlertCircle, Loader2, Link as LinkIcon, Grid3X3, List } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { adminApi } from '../../utils/axios';
import { extractData } from '../../utils/api';

const SUPPORTED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/svg+xml', 'image/webp'];
const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.svg', '.webp'];
const MAX_SIZE_MB = 10;
const API_BASE = '/admin/media';

const formatSize = (bytes: number): string => {
  if (!bytes) return '—';
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
};

const mapApiToLocal = (item: Record<string, unknown>): MediaItem => ({
  id: (item.id as string) || '',
  url: (item.url as string) || '',
  name: (item.name as string) || 'Untitled',
  uploadedAt: ((item.createdAt as string) || '').split('T')[0] || '',
  size: formatSize((item.bytes as number) || 0),
});

export const MediaLibraryView: React.FC = () => {
  const { addMediaItem, deleteMediaItem } = useCMS();
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [isLoadingLibrary, setIsLoadingLibrary] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<MediaItem | null>(null);
  const [isUrlMode, setIsUrlMode] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dropZoneRef = useRef<HTMLDivElement>(null);

  const fetchMedia = async () => {
    try {
      const response = await adminApi.get(API_BASE);
      setMediaItems(extractData(response.data).map(mapApiToLocal));
    } catch (err) {
      console.warn('MediaLibraryView fetchMedia error:', err);
      toast.error('Failed to load media library');
    } finally {
      setIsLoadingLibrary(false);
    }
  };

  useEffect(() => {
    fetchMedia();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const filteredMedia = mediaItems.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.url.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const validateFile = (file: File): string | null => {
    if (!SUPPORTED_TYPES.includes(file.type)) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!SUPPORTED_EXTENSIONS.includes(`.${ext}`)) {
        return `Unsupported file type. Accepted: JPG, JPEG, PNG, SVG, WEBP`;
      }
    }
    const sizeMB = file.size / 1024 / 1024;
    if (sizeMB > MAX_SIZE_MB) {
      return `File too large. Max ${MAX_SIZE_MB}MB (uploaded: ${sizeMB.toFixed(1)}MB)`;
    }
    return null;
  };

  /** Upload to Cloudinary via the API so the asset is shared, not browser-local. */
  const processFile = async (file: File) => {
    setUploadError(null);
    const err = validateFile(file);
    if (err) {
      setUploadError(err);
      toast.error(err);
      return;
    }

    setIsUploading(true);
    try {
      const payload = new FormData();
      payload.append('file', file);
      payload.append('name', file.name);

      const response = await toast.promise(
        adminApi.post(`${API_BASE}/upload`, payload, {
          headers: { 'Content-Type': 'multipart/form-data' },
        }),
        {
          loading: `Uploading "${file.name}"...`,
          success: `"${file.name}" uploaded successfully!`,
          error: 'Upload failed. Please try again.',
        }
      );

      const created = (response.data as any)?.data;
      if (created) addMediaItem(mapApiToLocal(created));
      await fetchMedia();
    } catch (uploadErr: any) {
      const message =
        uploadErr?.response?.data?.message || 'Upload failed. Please try again.';
      setUploadError(Array.isArray(message) ? message.join(', ') : message);
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  const handleAddUrl = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl.trim()) return;

    try {
      await toast.promise(
        adminApi.post(API_BASE, {
          url: newUrl.trim(),
          name: newName.trim() || `image_${Date.now()}.jpg`,
        }),
        {
          loading: 'Adding image...',
          success: 'Image URL added to library!',
          error: 'Failed to add image URL',
        }
      );
      setNewUrl('');
      setNewName('');
      setIsUrlMode(false);
      await fetchMedia();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const handleDelete = async (item: MediaItem) => {
    if (!window.confirm(`Delete "${item.name}" from media library? This cannot be undone.`)) return;

    try {
      await toast.promise(adminApi.delete(`${API_BASE}/${item.id}`), {
        loading: 'Deleting image...',
        success: 'Image deleted from library',
        error: 'Failed to delete image',
      });
      deleteMediaItem(item.id);
      await fetchMedia();
    } catch {
      // toast.promise already surfaced the error
    }
  };

  const copyToClipboard = (url: string, id: string) => {
    navigator.clipboard.writeText(url).then(() => {
      setCopiedId(id);
      toast.success('URL copied to clipboard!');
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const handleDragLeave = (e: React.DragEvent) => {
    if (!dropZoneRef.current?.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-neutral-200 sticky top-0 bg-neutral-100 z-10 py-3">
        <div>
          <p className="text-xs font-mono font-bold text-red-600 uppercase tracking-widest">ASSETS</p>
          <h1 className="text-2xl font-black text-black">Media Library</h1>
          <p className="text-xs text-neutral-600 mt-0.5">
            {mediaItems.length} image{mediaItems.length !== 1 ? 's' : ''} stored · Upload, preview, manage and copy asset URLs
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative w-full sm:w-56">
            <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search images..."
              className="w-full pl-9 pr-8 py-2 rounded-xl bg-white border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
            {searchTerm && (
              <button type="button" onClick={() => setSearchTerm('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-black">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* View toggle */}
          <div className="flex items-center bg-white border border-neutral-300 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 transition-colors ${viewMode === 'grid' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'}`}
            >
              <Grid3X3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 transition-colors ${viewMode === 'list' ? 'bg-black text-white' : 'text-neutral-500 hover:text-black'}`}
            >
              <List className="w-3.5 h-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setIsUrlMode(!isUrlMode)}
            className="px-3 py-2 rounded-xl bg-black hover:bg-neutral-800 text-white text-xs font-mono font-bold uppercase flex items-center gap-2"
          >
            <LinkIcon className="w-3.5 h-3.5 text-red-400" />
            <span>ADD URL</span>
          </button>

          <label className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-mono font-bold uppercase cursor-pointer flex items-center gap-2 shadow-sm transition-colors select-none">
            {isUploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
            <span>{isUploading ? 'UPLOADING…' : 'UPLOAD IMAGE'}</span>
            <input
              ref={fileInputRef}
              type="file"
              accept=".jpg,.jpeg,.png,.svg,.webp,image/jpeg,image/jpg,image/png,image/svg+xml,image/webp"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
        </div>
      </div>

      {/* Upload Status */}
      {uploadError && (
        <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-mono font-bold">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span className="flex-1">{uploadError}</span>
          <button type="button" onClick={() => setUploadError(null)}>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Add URL Form */}
      {isUrlMode && (
        <div className="bg-white rounded-2xl border border-neutral-200 p-5 shadow-sm">
          <p className="text-xs font-mono font-bold text-red-600 uppercase mb-4 flex items-center gap-2">
            <LinkIcon className="w-3.5 h-3.5" />
            ADD IMAGE BY EXTERNAL URL
          </p>
          <form onSubmit={handleAddUrl} className="flex flex-col sm:flex-row gap-3">
            <input
              type="url"
              required
              autoFocus
              placeholder="https://images.example.com/photo.jpg"
              value={newUrl}
              onChange={(e) => setNewUrl(e.target.value)}
              className="flex-1 px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
            <input
              type="text"
              placeholder="Image name (optional)"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full sm:w-52 px-4 py-2.5 rounded-xl bg-neutral-50 border border-neutral-300 text-black text-xs font-mono focus:outline-none focus:border-red-600"
            />
            <div className="flex gap-2">
              <button type="submit" className="px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs uppercase whitespace-nowrap">
                ADD TO LIBRARY
              </button>
              <button
                type="button"
                onClick={() => { setIsUrlMode(false); setNewUrl(''); setNewName(''); }}
                className="px-4 py-2.5 rounded-xl bg-neutral-200 hover:bg-neutral-300 text-black font-mono font-bold text-xs uppercase"
              >
                CANCEL
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Drag & Drop Drop Zone + Library */}
      <div
        ref={dropZoneRef}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`relative min-h-[200px] rounded-2xl transition-all ${isDragging ? 'ring-4 ring-red-600/50 bg-red-50' : ''}`}
      >
        {isDragging && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-red-50/95 rounded-2xl border-2 border-dashed border-red-600 pointer-events-none">
            <Upload className="w-14 h-14 text-red-600 mb-3" />
            <p className="text-xl font-black font-mono text-red-700 uppercase tracking-wide">DROP TO UPLOAD</p>
            <p className="text-xs text-red-500 font-mono mt-2">JPG, JPEG, PNG, SVG, WEBP · Max {MAX_SIZE_MB}MB</p>
          </div>
        )}

        {isLoadingLibrary ? (
          <div className="h-64 rounded-2xl bg-neutral-200 animate-pulse" />
        ) : filteredMedia.length === 0 ? (
          /* Empty State */
          <label className="flex flex-col items-center justify-center h-64 border-2 border-dashed border-neutral-300 rounded-2xl bg-white cursor-pointer hover:border-red-600 hover:bg-red-50/20 transition-all group">
            <Upload className="w-10 h-10 text-neutral-300 group-hover:text-red-600 transition-colors mb-3" />
            <p className="text-sm font-mono font-bold text-neutral-600 uppercase group-hover:text-red-700">
              {searchTerm ? 'No Images Found' : 'Library Empty'}
            </p>
            <p className="text-xs text-neutral-400 font-mono mt-1">
              {searchTerm ? `No results for "${searchTerm}"` : 'Drag & drop an image here or click to upload'}
            </p>
            <p className="text-[10px] text-neutral-300 font-mono mt-2">JPG, JPEG, PNG, SVG, WEBP · Max {MAX_SIZE_MB}MB</p>
            <input
              type="file"
              accept=".jpg,.jpeg,.png,.svg,.webp,image/jpeg,image/jpg,image/png,image/svg+xml,image/webp"
              onChange={handleFileInput}
              className="hidden"
            />
          </label>
        ) : viewMode === 'grid' ? (
          /* Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {/* Upload tile */}
            <label className="group border-2 border-dashed border-neutral-300 rounded-xl flex flex-col items-center justify-center cursor-pointer h-48 bg-white hover:border-red-600 hover:bg-red-50/20 transition-all select-none">
              <Upload className="w-7 h-7 text-neutral-300 group-hover:text-red-600 transition-colors mb-2" />
              <span className="text-[11px] font-mono font-bold text-neutral-400 group-hover:text-red-600 uppercase transition-colors">Upload New</span>
              <span className="text-[9px] font-mono text-neutral-300 mt-1">or drag & drop</span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.svg,.webp,image/jpeg,image/jpg,image/png,image/svg+xml,image/webp"
                onChange={handleFileInput}
                className="hidden"
              />
            </label>

            {filteredMedia.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-neutral-200 overflow-hidden hover:border-red-600 hover:shadow-md transition-all shadow-sm group flex flex-col"
              >
                {/* Thumbnail */}
                <div className="relative h-36 bg-neutral-900 overflow-hidden">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    onError={(e) => { (e.target as HTMLImageElement).style.opacity = '0.3'; }}
                  />
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                    <button
                      type="button"
                      onClick={() => setPreviewImage(item)}
                      className="p-2 rounded-lg bg-white/90 hover:bg-white text-black shadow-lg transition-all hover:scale-110"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => copyToClipboard(item.url, item.id)}
                      className="p-2 rounded-lg bg-red-600 hover:bg-red-500 text-white shadow-lg transition-all hover:scale-110"
                      title="Copy URL"
                    >
                      {copiedId === item.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Footer */}
                <div className="p-2.5 bg-white flex-1 flex flex-col justify-between">
                  <p className="text-[11px] font-bold text-black truncate" title={item.name}>{item.name}</p>
                  <div className="flex items-center justify-between mt-1.5">
                    <span className="text-[9px] font-mono text-neutral-400">{item.size || item.uploadedAt}</span>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      className="text-neutral-300 hover:text-red-600 transition-colors p-0.5"
                      title="Delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* List */
          <div className="bg-white rounded-2xl border border-neutral-200 overflow-hidden shadow-sm divide-y divide-neutral-100">
            {filteredMedia.map((item) => (
              <div key={item.id} className="flex items-center gap-4 p-4 hover:bg-neutral-50 transition-colors group">
                <div className="w-16 h-16 rounded-xl bg-neutral-200 overflow-hidden flex-shrink-0 border border-neutral-200">
                  <img
                    src={item.url}
                    alt={item.name}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-black truncate">{item.name}</p>
                  <p className="text-[11px] font-mono text-neutral-400 truncate mt-0.5">{item.url.slice(0, 80)}{item.url.length > 80 ? '…' : ''}</p>
                  <p className="text-[10px] font-mono text-neutral-300 mt-0.5">{item.uploadedAt}{item.size ? ` · ${item.size}` : ''}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => setPreviewImage(item)}
                    className="p-2 rounded-lg bg-neutral-100 hover:bg-neutral-200 text-neutral-600 transition-colors"
                    title="Preview"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(item.url, item.id)}
                    className="p-2 rounded-lg bg-neutral-100 hover:bg-red-100 text-neutral-600 hover:text-red-600 transition-colors"
                    title="Copy URL"
                  >
                    {copiedId === item.id ? <Check className="w-4 h-4 text-green-600" /> : <Copy className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    className="p-2 rounded-lg bg-neutral-100 hover:bg-red-100 text-neutral-600 hover:text-red-600 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 z-50 bg-black/90 flex flex-col items-center justify-center p-4"
          style={{ backdropFilter: 'blur(6px)' }}
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-2xl max-w-3xl w-full shadow-2xl overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-neutral-200 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-black font-mono truncate">{previewImage.name}</h3>
                <p className="text-[10px] font-mono text-neutral-400 mt-0.5">{previewImage.uploadedAt}{previewImage.size ? ` · ${previewImage.size}` : ''}</p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-2 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-black transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-neutral-900 flex items-center justify-center" style={{ maxHeight: '60vh' }}>
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-w-full object-contain"
                style={{ maxHeight: '60vh' }}
              />
            </div>

            <div className="p-4 flex items-center justify-between gap-4 bg-white">
              <p className="text-[11px] font-mono text-neutral-400 truncate flex-1">{previewImage.url.slice(0, 80)}{previewImage.url.length > 80 ? '…' : ''}</p>
              <button
                type="button"
                onClick={() => copyToClipboard(previewImage.url, previewImage.id)}
                className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-mono font-bold text-xs flex items-center gap-2 flex-shrink-0 transition-colors"
              >
                {copiedId === previewImage.id ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>COPY URL</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
