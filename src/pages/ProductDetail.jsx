import { useState } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Star, ShieldCheck, ArrowRight, Sparkles, ShoppingBag } from 'lucide-react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import { mockProducts } from '../data/mockProducts';

const ProductDetail = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart, userProfile, setSelectedVitonProduct } = useAppContext();
  
  // Use product passed via state, or lookup by ID from URL params
  const fallbackProduct = mockProducts.find(p => p.id === parseInt(id));
  const product = location.state?.product || fallbackProduct;

  const [selectedSize, setSelectedSize] = useState('M');
  const [selectedColor, setSelectedColor] = useState('black');
  
  if (!product) {
    return <div className="min-h-screen pt-40 text-center text-2xl font-bold">Product not found.</div>;
  }

  // Calculate Match Score
  const calculateMatchScore = () => {
    let score = 75; // Initial base score
    
    // Category match
    if (userProfile.gender) {
      const userCat = userProfile.gender.toLowerCase() === 'male' ? 'Men' : 'Women';
      if (product.category === userCat) score += 10;
      
      // Type match
      const isRecommended = userProfile.recommendedOutfits?.some(fit => 
        product.type.toLowerCase().includes(fit.toLowerCase()) || 
        fit.toLowerCase().includes(product.type.toLowerCase())
      );
      if (isRecommended) score += 10;
    } else {
      // Add a small boost for popularity if no user data yet
      score += Math.floor(product.rating * 2);
    }
    
    // Add some random variety for "flavor"
    score += (product.id % 5);
    
    return Math.min(score, 99);
  };

  const matchScore = calculateMatchScore();

  // Get similar products by type/category
  const similarProducts = mockProducts
    .filter(p => p.type === product.type && p.id !== product.id)
    .slice(0, 4);

  const sizes = ['S', 'M', 'L', 'XL'];
  const colors = [
    { name: 'black', hex: '#111827' },
    { name: 'white', hex: '#F9FAFB' },
    { name: 'blue', hex: '#a8d8ea' },
  ];

  const handleTryOn = () => {
    setSelectedVitonProduct(product);
    navigate('/viton');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col lg:flex-row gap-12 mb-20">
        
        {/* Image Gallery */}
        <div className="w-full lg:w-1/2 flex flex-col gap-4">
          <motion.div 
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-full aspect-[4/5] md:aspect-square bg-gray-100 rounded-[2rem] overflow-hidden"
          >
            <img src={product.image} alt={product.name} className="w-full h-full object-cover object-center" />
          </motion.div>
          <div className="flex gap-4 overflow-x-auto hide-scrollbar pb-2">
            {[1, 2, 3].map((i) => (
              <div key={i} className={`w-20 h-20 md:w-24 md:h-24 rounded-xl flex-shrink-0 cursor-pointer border-2 overflow-hidden ${i === 1 ? 'border-primary' : 'border-transparent'}`}>
                <img src={product.image} alt="" className="w-full h-full object-cover opacity-80 hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>

        {/* Product Info */}
        <div className="w-full lg:w-1/2 flex flex-col">
          <div className="pe-5 mb-8 border-b border-gray-100 pb-8 relative">
            <span className="text-primary font-bold tracking-wider text-sm uppercase mb-2 block">{product.brand} • {product.category}</span>
            <h1 className="text-3xl md:text-5xl font-bold text-gray-900 mb-4 tracking-tight">{product.name}</h1>
            
            <div className="flex items-center gap-4 mb-6">
              <div className="flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star key={star} size={18} className={star <= Math.floor(product.rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"} />
                ))}
              </div>
              <span className="text-gray-600 font-medium">{product.rating} ({product.reviews} Reviews)</span>
            </div>

            <div className="flex items-end gap-3 mb-6">
              <span className="text-4xl font-extrabold text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
              {product.originalPrice && (
                <span className="text-xl text-gray-400 line-through mb-1">₹{product.originalPrice.toLocaleString('en-IN')}</span>
              )}
            </div>
            
            {/* PERSONALIZED MATCH SCORE */}
            {matchScore && (
              <motion.div 
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="mt-8 bg-gradient-to-br from-gray-900 to-gray-800 p-6 rounded-3xl shadow-xl border border-white/10 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-4 opacity-10" style={{ pointerEvents: 'none' }}>
                  <Sparkles size={80} className="text-primary" />
                </div>
                <div className="relative z-10 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Sparkles size={18} className="text-primary" />
                      <span className="text-primary font-bold text-sm uppercase tracking-wider">Style Analysis</span>
                    </div>
                    <h3 className="text-2xl font-bold text-white">Your Match Score</h3>
                    <p className="text-gray-400 text-sm font-medium mt-1">Based on your skin tone & body fit analysis</p>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md px-6 py-4 rounded-2xl border border-white/10 text-center">
                    <span className="text-4xl font-black text-primary">{matchScore}%</span>
                  </div>
                </div>
              </motion.div>
            )}

            {/* AI TRY ON BUTTON */}
            <div className="mt-4 bg-gradient-soft p-1 rounded-2xl shadow-lg shadow-primary/10">
              <button 
                onClick={handleTryOn}
                className="w-full bg-white/90 backdrop-blur-sm rounded-xl p-4 flex items-center justify-between group hover:shadow-xl transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Sparkles className="text-accent" size={24} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-bold text-gray-900">AI Virtual Try-On</h3>
                    <p className="text-sm text-gray-500 font-medium tracking-tight">Visualize this outfit on your profile instantly</p>
                  </div>
                </div>
                <ArrowRight className="text-gray-400 group-hover:text-accent group-hover:translate-x-1 transition-all" />
              </button>
            </div>
          </div>

          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-gray-900">Select Size</h3>
              <a href="#" className="text-sm text-primary font-semibold hover:underline">Size Guide</a>
            </div>
            <div className="flex flex-wrap gap-3">
              {sizes.map((size) => (
                <button 
                  key={size}
                  onClick={() => setSelectedSize(size)}
                  className={`w-14 h-14 rounded-2xl flex items-center justify-center font-bold text-lg transition-all ${
                    selectedSize === size 
                      ? 'bg-gray-900 text-white shadow-lg shadow-gray-900/30' 
                      : 'bg-white border border-gray-200 text-gray-700 hover:border-gray-900'
                  }`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-10">
            <h3 className="font-bold text-gray-900 mb-4">Available Colors</h3>
            <div className="flex gap-4">
              {colors.map((color) => (
                <button 
                  key={color.name}
                  onClick={() => setSelectedColor(color.name)}
                  className={`w-10 h-10 rounded-full border-2 transition-all p-0.5 ${
                    selectedColor === color.name ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <div className="w-full h-full rounded-full border border-gray-200" style={{ backgroundColor: color.hex }}></div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-10">
            <Button 
              variant="secondary" 
              className="flex-1 py-4 text-lg font-bold" 
              onClick={() => addToCart(product)}
            >
              <ShoppingBag size={20} className="mr-2" />
              Add to Cart
            </Button>
            <Button 
              className="flex-1 py-4 text-lg font-bold shadow-xl shadow-primary/30 hover:-translate-y-1"
              onClick={() => { addToCart(product); navigate('/checkout'); }}
            >
              Buy it Now
            </Button>
          </div>

          <div className="prose prose-gray max-w-none text-gray-600">
            <p>
              Premium quality materials crafted for maximum comfort and unparalleled style. 
              This item features a relaxed fit perfect for everyday wear. Machine washable.
            </p>
            <ul className="mt-4 space-y-2">
              <li className="flex items-center gap-2 font-medium"><ShieldCheck size={18} className="text-secondary" /> 100% Authentic Quality</li>
              <li className="flex items-center gap-2 font-medium"><ShieldCheck size={18} className="text-secondary" /> 30-Day Easy Returns</li>
              <li className="flex items-center gap-2 font-medium"><ShieldCheck size={18} className="text-secondary" /> Secure Checkout</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <div className="mt-20 border-t border-gray-100 pt-16">
          <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-8">Similar Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {similarProducts.map((p) => (
              <ProductCard key={`similar-${p.id}`} product={p} />
            ))}
          </div>
        </div>
      )}
      
      <style jsx="true">{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </motion.div>
  );
};

export default ProductDetail;
