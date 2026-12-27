import React, { useState, useEffect, useRef } from 'react';
import {
  Upload,
  Plus,
  Trash2,
  Edit2,
  ExternalLink,
  Image as ImageIcon,
  Check,
  RotateCcw,
  X,
} from 'lucide-react';
import { Product, ProductVariant } from '../../types';
import {
  getAllProducts,
  saveProduct,
  deleteProduct,
  resetCatalogueToDefaults,
} from '../../services/productService';
import { useCurrency } from '../../context/CurrencyContext';
import { PlantImage } from '../../utils/imageFallback';

interface DeCoreaStudioPageProps {
  navigate: (path: string) => void;
}

const STUDIO_CATEGORIES = [
  { slug: 'wall-art', label: 'Wall Art' },
  { slug: 'mirrors', label: 'Mirrors' },
  { slug: 'vases', label: 'Vases & Vessels' },
  { slug: 'lanterns', label: 'Lanterns' },
  { slug: 'candles', label: 'Candles & Fragrance' },
  { slug: 'sculptures', label: 'Sculptures & Centerpieces' },
  { slug: 'lighting', label: 'Lighting & Lamps' },
  { slug: 'dining', label: 'Dining & Serveware' },
  { slug: 'glassware', label: 'Glassware' },
  { slug: 'tea-coffee', label: 'Tea & Coffee' },
  { slug: 'table-linen', label: 'Table Linen' },
  { slug: 'textiles', label: 'Textiles & Rugs' },
  { slug: 'gifting', label: 'Gifting' },
  { slug: 'corporate-gifting', label: 'Corporate Gifting' },
];

export const DeCoreaStudioPage: React.FC<DeCoreaStudioPageProps> = ({ navigate }) => {
  const { formatPrice } = useCurrency();
  const [products, setProducts] = useState<Product[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Form State
  const [name, setName] = useState('');
  const [category, setCategory] = useState('wall-art');
  const [subCategory, setSubCategory] = useState('');
  const [price, setPrice] = useState('12000');
  const [compareAtPrice, setCompareAtPrice] = useState('');
  const [stock, setStock] = useState('10');
  const [material, setMaterial] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [images, setImages] = useState<string[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([
    { size: 'Standard', price: 12000 },
  ]);
  const [featured, setFeatured] = useState(true);
  const [newArrival, setNewArrival] = useState(true);

  const load = () => getAllProducts().then(setProducts);

  useEffect(() => {
    load();
    window.addEventListener('b4p_store_data_changed', load);
    return () => window.removeEventListener('b4p_store_data_changed', load);
  }, []);

  const flash = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const resetForm = () => {
    setEditingId(null);
    setName('');
    setCategory('wall-art');
    setSubCategory('');
    setPrice('12000');
    setCompareAtPrice('');
    setStock('10');
    setMaterial('');
    setShortDescription('');
    setDescription('');
    setImageUrlInput('');
    setImages([]);
    setVariants([{ size: 'Standard', price: 12000 }]);
    setFeatured(true);
    setNewArrival(true);
  };

  const handleFileUpload = (files: FileList | null) => {
    if (!files) return;
    Array.from(files).forEach((file) => {
      if (!file.type.startsWith('image/')) return;
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          // Compress softly onto a canvas so localStorage stays fast & capacious
          const img = new Image();
          img.onload = () => {
            const max = 900;
            const scale = Math.min(1, max / Math.max(img.width, img.height));
            const canvas = document.createElement('canvas');
            canvas.width = Math.round(img.width * scale);
            canvas.height = Math.round(img.height * scale);
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
              setImages((prev) => [...prev, canvas.toDataURL('image/jpeg', 0.82)]);
            } else {
              setImages((prev) => [...prev, reader.result as string]);
            }
          };
          img.src = reader.result;
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const handleAddImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [...prev, trimmed]);
    setImageUrlInput('');
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const basePrice = Number(price) || 0;
    const validVariants = variants
      .filter((v) => v.size.trim())
      .map((v) => ({ ...v, price: Number(v.price) || basePrice }));

    await saveProduct({
      id: editingId || undefined,
      name: name.trim(),
      category,
      subCategory: subCategory.trim() || STUDIO_CATEGORIES.find((c) => c.slug === category)?.label,
      price: validVariants[0]?.price || basePrice,
      compareAtPrice: compareAtPrice ? Number(compareAtPrice) : undefined,
      stock: Number(stock) || 10,
      material: material.trim() || undefined,
      shortDescription: shortDescription.trim(),
      description: description.trim() || shortDescription.trim(),
      images: images.length > 0 ? images : undefined,
      variants: validVariants.length > 0 ? validVariants : [{ size: 'Standard', price: basePrice }],
      plantSize: validVariants[0]?.size || 'Standard',
      featured,
      newArrival,
      active: true,
    });
    flash(editingId ? 'Product updated in storefront' : 'New piece published to DeCorea');
    resetForm();
  };

  const startEdit = (p: Product) => {
    setEditingId(p.id);
    setName(p.name);
    setCategory(p.category);
    setSubCategory(p.subCategory || '');
    setPrice(String(p.price));
    setCompareAtPrice(p.compareAtPrice ? String(p.compareAtPrice) : '');
    setStock(String(p.stock));
    setMaterial(p.material || '');
    setShortDescription(p.shortDescription || '');
    setDescription(p.description || '');
    setImages(p.images || []);
    setVariants(
      p.variants && p.variants.length > 0
        ? p.variants
        : [{ size: p.plantSize || 'Standard', price: p.price }]
    );
    setFeatured(Boolean(p.featured));
    setNewArrival(Boolean(p.newArrival));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="bg-[#FBF9F5] min-h-screen text-[#1B1917] pb-24">
      {/* Header */}
      <section className="bg-[#1E2B3A] text-white py-12 px-6">
        <div className="max-w-[1440px] mx-auto flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-[10px] tracking-[0.28em] uppercase text-[#D4BA92]">
              DeCorea Curator Studio
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-normal mt-2">
              Upload &amp; Manage Collection
            </h1>
            <p className="text-sm text-white/75 mt-2 max-w-xl font-light">
              Publish new wall art, home decor, dining sets, lighting, and textiles directly to the storefront. All changes persist instantaneously in your browser.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={async () => {
                await resetCatalogueToDefaults();
                flash('Default DeCorea catalog restored');
              }}
              className="px-4 py-2.5 border border-white/30 text-white text-[11px] tracking-[0.14em] uppercase hover:border-[#D4BA92] hover:text-[#D4BA92] inline-flex items-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset Demo Catalog
            </button>
            <button
              type="button"
              onClick={() => navigate('/collections')}
              className="px-5 py-2.5 bg-[#D4BA92] text-[#1E2B3A] text-[11px] font-medium tracking-[0.14em] uppercase hover:bg-white inline-flex items-center gap-2 cursor-pointer"
            >
              <span>View Live Store</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {toast && (
        <div className="fixed bottom-6 right-6 z-[150] bg-[#1E2B3A] text-white px-5 py-3 shadow-2xl text-xs tracking-[0.1em] uppercase flex items-center gap-2 animate-fadeIn">
          <Check className="w-4 h-4 text-[#D4BA92]" />
          <span>{toast}</span>
        </div>
      )}

      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        {/* Upload / Edit Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-5 bg-white border border-[#E6E0D6] p-6 sm:p-8 space-y-5 lg:sticky lg:top-24"
        >
          <div className="flex items-center justify-between border-b border-[#ECE6DC] pb-4">
            <h2 className="font-serif text-2xl text-[#1E2B3A]">
              {editingId ? 'Edit Piece' : 'Add New Piece'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-[11px] uppercase tracking-[0.14em] text-[#726A60] hover:text-[#1E2B3A]"
              >
                Cancel Edit
              </button>
            )}
          </div>

          {/* Product Photos Dropzone */}
          <div>
            <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-2">
              Product Photography
            </label>
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileUpload(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className="border border-dashed border-[#CBBFA9] bg-[#FBF9F5] hover:border-[#1E2B3A] transition-colors p-5 text-center cursor-pointer"
            >
              <Upload className="w-5 h-5 mx-auto text-[#B08956]" />
              <p className="text-xs text-[#3B352E] mt-2">
                Click or drag images here to upload
              </p>
              <p className="text-[10px] text-[#8E867B] mt-0.5">JPG, PNG, WebP — resized automatically</p>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                onChange={(e) => handleFileUpload(e.target.files)}
              />
            </div>

            <div className="mt-2.5 flex gap-2">
              <input
                type="url"
                value={imageUrlInput}
                onChange={(e) => setImageUrlInput(e.target.value)}
                placeholder="Or paste an image URL..."
                className="flex-1 h-10 px-3 border border-[#DDD6CA] text-xs focus:outline-none focus:border-[#1E2B3A]"
              />
              <button
                type="button"
                onClick={handleAddImageUrl}
                className="px-4 h-10 bg-[#F3EFE8] hover:bg-[#E6E0D6] text-[11px] uppercase tracking-[0.12em] text-[#1E2B3A]"
              >
                Add
              </button>
            </div>

            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-2 mt-3">
                {images.map((src, i) => (
                  <div key={i} className="relative aspect-square bg-[#F5F2EC] overflow-hidden group">
                    <img src={src} alt="" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((_, idx) => idx !== i))}
                      className="absolute top-1 right-1 bg-[#1E2B3A]/85 text-white p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      aria-label="Remove image"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
              Product Title *
            </label>
            <input
              required
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Veranda Fluted Brass Wall Sconce"
              className="w-full h-11 px-3.5 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
                Collection
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full h-11 px-3 border border-[#DDD6CA] text-sm bg-white focus:outline-none focus:border-[#1E2B3A]"
              >
                {STUDIO_CATEGORIES.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
                Material / Craft
              </label>
              <input
                type="text"
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                placeholder="e.g. Solid Brass, Linen"
                className="w-full h-11 px-3.5 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
                MRP (₹) *
              </label>
              <input
                required
                type="number"
                min={0}
                value={price}
                onChange={(e) => {
                  setPrice(e.target.value);
                  setVariants((prev) =>
                    prev.length ? [{ ...prev[0], price: Number(e.target.value) || 0 }, ...prev.slice(1)] : prev
                  );
                }}
                className="w-full h-11 px-3 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
                Compare At
              </label>
              <input
                type="number"
                min={0}
                value={compareAtPrice}
                onChange={(e) => setCompareAtPrice(e.target.value)}
                placeholder="Optional"
                className="w-full h-11 px-3 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
              />
            </div>
            <div>
              <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
                Stock
              </label>
              <input
                type="number"
                min={0}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="w-full h-11 px-3 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
              />
            </div>
          </div>

          {/* Size Variants */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[10px] tracking-[0.18em] uppercase text-[#5C554B]">
                Sizes / Variants
              </label>
              <button
                type="button"
                onClick={() => setVariants((prev) => [...prev, { size: '', price: Number(price) || 0 }])}
                className="text-[10px] uppercase tracking-[0.14em] text-[#B08956] hover:text-[#1E2B3A] inline-flex items-center gap-1"
              >
                <Plus className="w-3 h-3" /> Add Size
              </button>
            </div>
            <div className="space-y-2">
              {variants.map((v, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={v.size}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, idx) => (idx === i ? { ...row, size: e.target.value } : row))
                      )
                    }
                    placeholder="e.g. 31 cm / 24 × 36 in"
                    className="flex-1 h-10 px-3 border border-[#DDD6CA] text-xs"
                  />
                  <input
                    type="number"
                    value={v.price}
                    onChange={(e) =>
                      setVariants((prev) =>
                        prev.map((row, idx) => (idx === i ? { ...row, price: Number(e.target.value) } : row))
                      )
                    }
                    placeholder="Price ₹"
                    className="w-28 h-10 px-3 border border-[#DDD6CA] text-xs"
                  />
                  {variants.length > 1 && (
                    <button
                      type="button"
                      onClick={() => setVariants((prev) => prev.filter((_, idx) => idx !== i))}
                      className="px-2 text-[#8E867B] hover:text-rose-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
              Short Summary
            </label>
            <input
              type="text"
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="One-line refined description..."
              className="w-full h-11 px-3.5 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
            />
          </div>

          <div>
            <label className="block text-[10px] tracking-[0.18em] uppercase text-[#5C554B] mb-1.5">
              Full Story &amp; Dimensions
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Craft provenance, dimensions, styling notes..."
              className="w-full p-3.5 border border-[#DDD6CA] text-sm focus:outline-none focus:border-[#1E2B3A]"
            />
          </div>

          <div className="flex items-center gap-6 text-xs text-[#3B352E]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="accent-[#1E2B3A]"
              />
              Featured on Home
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={newArrival}
                onChange={(e) => setNewArrival(e.target.checked)}
                className="accent-[#1E2B3A]"
              />
              New Arrival Badge
            </label>
          </div>

          <button type="submit" className="w-full pill-btn-dark h-12 cursor-pointer">
            {editingId ? 'Save Changes' : 'Publish to Storefront'}
          </button>
        </form>

        {/* Live Catalog Table */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-[#1E2B3A]">
              Live Catalog ({products.length} Pieces)
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {products.map((p) => (
              <div
                key={p.id}
                className="bg-white border border-[#E6E0D6] p-3.5 flex items-center gap-3.5 group"
              >
                <button
                  type="button"
                  onClick={() => navigate(`/product/${p.slug}`)}
                  className="w-20 h-20 bg-[#F5F2EC] shrink-0 overflow-hidden cursor-pointer"
                >
                  {p.images?.[0] ? (
                    <PlantImage src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="w-5 h-5 m-auto text-[#9B9388]" />
                  )}
                </button>
                <div className="min-w-0 flex-1">
                  <p className="text-[9px] tracking-[0.16em] uppercase text-[#B08956]">
                    {p.category.replace('-', ' ')}
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate(`/product/${p.slug}`)}
                    className="font-serif text-lg text-[#1B1917] hover:text-[#B08956] truncate block text-left w-full cursor-pointer"
                  >
                    {p.name}
                  </button>
                  <p className="text-xs text-[#4A443D] mt-0.5">
                    {formatPrice(p.price)} · <span className="text-[#8E867B]">Stock: {p.stock}</span>
                  </p>
                  <div className="mt-2 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startEdit(p)}
                      className="text-[11px] text-[#1E2B3A] hover:text-[#B08956] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Edit2 className="w-3 h-3" /> Edit
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteProduct(p.id);
                        flash('Piece removed');
                      }}
                      className="text-[11px] text-rose-700 hover:text-rose-900 inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
