import React, { useState, useEffect } from 'react';
import { Heart } from 'lucide-react';
import { useWishlist } from '../../context/WishlistContext';
import { ProductCard } from '../common/ProductCard';
import { Product } from '../../types';
import { getProducts } from '../../services/productService';

interface WishlistPageProps {
  navigate: (path: string) => void;
  onQuickView: (product: Product) => void;
}

export const WishlistPage: React.FC<WishlistPageProps> = ({ navigate, onQuickView }) => {
  const { wishlistIds } = useWishlist();
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getProducts().then((prods) => {
      setAllProducts(prods);
      setLoading(false);
    });
  }, []);

  const wishlistedProducts = allProducts.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="bg-[#FAF0E2] min-h-screen py-16 text-[#0D1B2A]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        <div className="text-center max-w-xl mx-auto mb-14">
          <p className="text-[10px] tracking-[0.28em] uppercase text-[#B08956] font-medium">
            Saved Objects
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#1E2B3A] font-normal mt-2">
            Your Wishlist
          </h1>
          <p className="text-sm text-[#6B655D] mt-3 leading-relaxed">
            Your personal edit of wall art, vessels, lighting, and dining pieces saved for your spaces.
          </p>
        </div>

        {loading ? (
          <div className="py-24 flex justify-center">
            <span className="w-7 h-7 rounded-full border border-[#1E2B3A]/20 border-t-[#1E2B3A] animate-spin" />
          </div>
        ) : wishlistedProducts.length === 0 ? (
          <div className="max-w-md mx-auto bg-[#FBF9F5] border border-[#E6E0D6] p-12 text-center">
            <Heart className="w-8 h-8 text-[#B08956] stroke-[1.3] mx-auto mb-4" />
            <h2 className="font-serif text-2xl text-[#1E2B3A]">No saved pieces yet</h2>
            <p className="text-xs text-[#726A60] mt-2 leading-relaxed">
              Tap the heart icon on any piece in our collection to curate your personal gallery here.
            </p>
            <button onClick={() => navigate('/collections')} className="pill-btn-dark mt-7 cursor-pointer">
              Explore Collection
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center justify-between mb-10 pb-4 border-b border-[#ECE6DC] text-xs text-[#6B655D]">
              <span>
                {wishlistedProducts.length} saved {wishlistedProducts.length === 1 ? 'piece' : 'pieces'}
              </span>
              <button onClick={() => navigate('/collections')} className="decorea-link-underline cursor-pointer">
                Continue Exploring
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
              {wishlistedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  navigate={navigate}
                  onQuickView={onQuickView}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
