import React from 'react';
import { Link } from 'react-router-dom';
import type { Category } from '../types/product';

interface CategoryCardProps {
  category: Category;
}

export const CategoryCard: React.FC<CategoryCardProps> = ({ category }) => {
  return (
    <Link
      to={`/shop?category=${encodeURIComponent(category.slug)}`}
      className="group relative overflow-hidden rounded-2xl border border-[#E8DFD3] bg-[#F8F5F0]"
    >
      <div className="aspect-[4/3] overflow-hidden">
        <img
          src={
            category.image_url ||
            'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80'
          }
          alt={category.name}
          className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
        />
      </div>
      <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/80 via-[#171717]/20 to-transparent" />
      <div className="absolute bottom-3 left-4 right-4 text-[#FFFFFF]">
        <h3 className="font-editorial text-lg font-semibold">{category.name}</h3>
        <p className="text-xs text-[#E8DFD3]">
          {category.product_count ?? 0} Produk
        </p>
      </div>
    </Link>
  );
};
