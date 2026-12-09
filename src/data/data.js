export const categories = [
  "Women's Bags", "Men's Bags", "Sneakers", "Heels & Sandals", 
  "T-shirts", "Jeans & Trousers", "Vintage Shirts", "Jewelry & Accessories", 
  "Perfumes", "Home Accessories", "Fashion Combos", "Fabrics"
];

export const products = [
  { id: 1, name: "Vintage Leather Tote", price: 45000, category: "Women's Bags", image: "https://images.unsplash.com/photo-1584916201218-f4242ceb4809?auto=format&fit=crop&q=80&w=800", isNew: true, isBestSeller: true },
  { id: 2, name: "Classic White Sneakers", price: 35000, category: "Sneakers", image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&q=80&w=800", isNew: true, isBestSeller: false },
  { id: 3, name: "Oud Wood Perfume", price: 25000, category: "Perfumes", image: "https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&q=80&w=800", isNew: false, isBestSeller: true },
  { id: 4, name: "Minimalist Gold Watch", price: 60000, category: "Jewelry & Accessories", image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800", isNew: false, isBestSeller: false },
  { id: 5, name: "Oversized Vintage Denim", price: 28000, category: "Vintage Shirts", image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&q=80&w=800", isNew: true, isBestSeller: false },
  { id: 6, name: "Silk Ankara Fabric", price: 15000, category: "Fabrics", image: "https://images.unsplash.com/photo-1605371924599-2d0365da1ae0?auto=format&fit=crop&q=80&w=800", isNew: false, isBestSeller: true },
];

export const WA = "2349134186826"; // Replace with real StoreroomNG number later

export const naira = (amount) => {
  return new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 }).format(amount);
};