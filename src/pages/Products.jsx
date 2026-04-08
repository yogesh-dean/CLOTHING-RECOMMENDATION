import { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Filter, Search, SlidersHorizontal, ChevronDown } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import { mockProducts } from '../data/mockProducts';
import { useAppContext } from '../context/AppContext';

const Products = () => {
  const { userProfile } = useAppContext();
  const location = useLocation();
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  // Extract query params for initial category pre-fill
  const searchParams = new URLSearchParams(location.search);
  const initialCategory = searchParams.get('category');

  // Filter States
  const [searchQuery, setSearchQuery] = useState('');
  // Use user's gender as default category if no category is in URL
  const [selectedCategories, setSelectedCategories] = useState(() => {
    if (initialCategory) return [initialCategory];
    if (userProfile.gender) {
      // Map 'male' -> 'Men', 'female' -> 'Women'
      const cat = userProfile.gender.toLowerCase() === 'male' ? 'Men' : 'Women';
      return [cat];
    }
    return [];
  });
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [selectedBrands, setSelectedBrands] = useState([]);
  const [maxPrice, setMaxPrice] = useState(5000);
  const [sortBy, setSortBy] = useState('popularity'); // popularity, priceLow, priceHigh, newest

  // Update categories if URL changes
  useEffect(() => {
    const cat = new URLSearchParams(location.search).get('category');
    if (cat) {
      setSelectedCategories([cat]);
      setIsLoading(true);
      setTimeout(() => setIsLoading(false), 400); // Simulate network latency
    } else {
      setSelectedCategories([]);
    }
  }, [location.search]);

  // Derived options for filters based on dataset
  const allTypes = useMemo(() => Array.from(new Set(mockProducts.map(p => p.type))), []);
  const allBrands = useMemo(() => Array.from(new Set(mockProducts.map(p => p.brand))), []);

  // Filter handlers
  const toggleArrayItem = (array, setArray, item) => {
    if (array.includes(item)) {
      setArray(array.filter(i => i !== item));
    } else {
      setArray([...array, item]);
    }
  };

  // Main Filtering Logic
  const filteredProducts = useMemo(() => {
    let result = [...mockProducts];

    // Search filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q));
    }

    // Category Filter
    if (selectedCategories.length > 0) {
      result = result.filter(p => selectedCategories.includes(p.category));
    }

    // Type Filter
    if (selectedTypes.length > 0) {
      result = result.filter(p => selectedTypes.includes(p.type));
    }

    // Brand Filter
    if (selectedBrands.length > 0) {
      result = result.filter(p => selectedBrands.includes(p.brand));
    }

    // Price Filter
    result = result.filter(p => p.price <= maxPrice);

    // Sorting
    switch (sortBy) {
      case 'priceLow':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'priceHigh':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'newest':
        result.sort((a, b) => (a.isNew === b.isNew) ? 0 : a.isNew ? -1 : 1);
        break;
      case 'popularity':
      default:
        result.sort((a, b) => b.rating - a.rating);
        break;
    }

    return result;
  }, [searchQuery, selectedCategories, selectedTypes, selectedBrands, maxPrice, sortBy]);

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 tracking-tight">Collection</h1>
          <p className="text-gray-500 mt-2">Showing {filteredProducts.length} products</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-grow md:flex-grow-0 min-w-[200px] md:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
            <input 
              type="text" 
              placeholder="Search products..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-medium"
            />
          </div>
          
          <div className="relative hidden md:block">
            <select 
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="appearance-none bg-white border border-gray-200 text-gray-700 py-2.5 pl-4 pr-10 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer font-medium"
            >
              <option value="popularity">Sort by: Popularity</option>
              <option value="priceLow">Price: Low to High</option>
              <option value="priceHigh">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500 pointer-events-none" />
          </div>

          <button 
            className="md:hidden bg-gray-100 p-2.5 rounded-xl text-gray-700 hover:bg-gray-200 transition-colors"
            onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
          >
            <SlidersHorizontal size={20} />
          </button>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-8 relative">
        {/* Sidebar Filters */}
        <motion.aside 
          className={`${isMobileFiltersOpen ? 'block' : 'hidden'} md:block w-full md:w-64 flex-shrink-0`}
        >
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 md:sticky md:top-28">
            <div className="flex items-center gap-2 font-bold text-gray-900 mb-6 pb-4 border-b border-gray-100">
              <Filter size={20} className="text-primary" />
              Filters
            </div>
            
            {/* Category Filter */}
            <div className="mb-6">
              <h3 className="font-bold text-gray-900 mb-4">Category</h3>
              <div className="space-y-3">
                {['Men', 'Women'].map(val => (
                  <label key={val} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={selectedCategories.includes(val)}
                      onChange={() => toggleArrayItem(selectedCategories, setSelectedCategories, val)}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer" 
                    />
                    <span className="text-gray-600 group-hover:text-primary font-medium transition-colors">{val}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Type Filter */}
            <div className="mb-6">
              <h3 className="font-bold text-gray-900 mb-4">Product Type</h3>
              <div className="space-y-3">
                {allTypes.map(val => (
                  <label key={val} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={selectedTypes.includes(val)}
                      onChange={() => toggleArrayItem(selectedTypes, setSelectedTypes, val)}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer" 
                    />
                    <span className="text-gray-600 group-hover:text-primary font-medium transition-colors">{val}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Price Filter */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-gray-900">Max Price</h3>
                <span className="text-sm font-bold text-primary">₹{maxPrice}</span>
              </div>
              <input 
                type="range" 
                min="200" 
                max="5000" 
                step="100"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-full accent-primary cursor-pointer" 
              />
              <div className="flex justify-between text-xs text-gray-400 mt-2 font-medium">
                <span>₹200</span>
                <span>₹5000</span>
              </div>
            </div>

            {/* Brand Filter */}
            <div>
              <h3 className="font-bold text-gray-900 mb-4">Brand</h3>
              <div className="space-y-3 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                {allBrands.map(val => (
                  <label key={val} className="flex items-center gap-3 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      checked={selectedBrands.includes(val)}
                      onChange={() => toggleArrayItem(selectedBrands, setSelectedBrands, val)}
                      className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary cursor-pointer" 
                    />
                    <span className="text-gray-600 group-hover:text-primary font-medium transition-colors">{val}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <button 
              className="mt-8 text-sm font-bold text-gray-500 hover:text-gray-900 underline w-full text-center"
              onClick={() => {
                setSelectedCategories([]);
                setSelectedTypes([]);
                setSelectedBrands([]);
                setMaxPrice(5000);
                setSearchQuery('');
              }}
            >
              Clear All Filters
            </button>
          </div>
        </motion.aside>

        {/* Product Grid */}
        <div className="flex-1">
          {isLoading ? (
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
               {[1, 2, 3, 4, 5, 6].map(sk => (
                 <div key={sk} className="h-80 bg-white rounded-2xl border border-gray-100 overflow-hidden shrink-0 animate-pulse">
                   <div className="h-3/4 bg-gray-200"></div>
                   <div className="p-4 space-y-3">
                     <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                     <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                   </div>
                 </div>
               ))}
             </div>
          ) : filteredProducts.length === 0 ? (
             <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
               <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                 <Search className="text-gray-400" size={24} />
               </div>
               <h3 className="text-xl font-bold text-gray-900 mb-2">No products found</h3>
               <p className="text-gray-500">Try adjusting your filters or search criteria.</p>
             </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
      
      <style jsx="true">{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #f1f1f1;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #cbd5e1;
          border-radius: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #94a3b8;
        }
      `}</style>
    </div>
  );
};

export default Products;
