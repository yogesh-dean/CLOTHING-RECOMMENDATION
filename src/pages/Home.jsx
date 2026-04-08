import { motion } from 'framer-motion';
import { Search, Sparkles, Shirt, Palette, CheckCircle, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import Button from '../components/Button';
import { mockProducts } from '../data/mockProducts';
import { useAppContext } from '../context/AppContext';

// For Home Page, just pull top items
const trendingProducts = mockProducts.filter(p => p.rating >= 4.8).slice(0, 5);
const recentlyViewed = mockProducts.slice(10, 14); // Mock slice

const Home = () => {
  const navigate = useNavigate();
  const { userProfile, isOnboarded } = useAppContext();

  const handleSearch = (e) => {
    e.preventDefault();
    navigate('/products');
  };

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="pb-20 pt-32 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto"
    >
      {/* Personalized Recommendations Section */}
      {isOnboarded && (
        <motion.div 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="mb-16 p-8 rounded-[2rem] bg-gradient-to-br from-gray-900 to-gray-800 text-white relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 opacity-20">
            <Sparkles size={120} className="text-primary" />
          </div>
          <div className="relative z-10">
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-primary/20 p-2 rounded-lg">
                <Sparkles size={20} className="text-primary" />
              </div>
              <h2 className="text-2xl font-bold tracking-tight">Just for You, {userProfile.name || 'User'}</h2>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
              <div>
                <p className="text-gray-400 mb-6 text-lg">Based on your skin tone and body analysis, here's what we recommend:</p>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                    <div className="bg-accent/20 p-3 rounded-xl text-accent">
                      <Palette size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 font-medium">Recommended Colors</p>
                      <div className="flex gap-2 mt-1">
                        {userProfile.recommendedColors?.map((color, i) => (
                          <div key={i} className="w-6 h-6 rounded-full border border-white/20" style={{ backgroundColor: color }} />
                        )) || <p className="font-bold">Dark Tones & Earthy Shades</p>}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10">
                    <div className="bg-blue-400/20 p-3 rounded-xl text-blue-400">
                      <Shirt size={24} />
                    </div>
                    <div>
                      <p className="text-sm text-gray-400 font-medium">Outfits for your fit</p>
                      <p className="font-bold text-white">
                        {userProfile.recommendedOutfits?.join(', ') || 'Shirts, Kurtas, & Slim Fit Tops'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col items-center justify-center bg-white/5 p-8 rounded-[2rem] border border-white/10 text-center">
                <div className="w-16 h-16 bg-primary rounded-full flex items-center justify-center text-gray-900 mb-4 shadow-lg shadow-primary/20">
                  <CheckCircle size={32} />
                </div>
                <h3 className="text-xl font-bold mb-2">Profile Analysis Syncing</h3>
                <p className="text-gray-400 mb-6 font-medium">Your catalog has been filtered to match your personalized profile.</p>
                <Button variant="primary" onClick={() => navigate('/products')} className="w-full">
                  Browse Recommendations <ArrowRight size={18} />
                </Button>
              </div>
            </div>
          </div>
        </motion.div>
      )}
      <div className="text-center max-w-3xl mx-auto mb-20">
        <motion.h1 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-5xl md:text-7xl font-bold text-gray-900 mb-6 tracking-tight leading-tight"
        >
          Discover Your <br className="hidden md:block"/> Perfect <span className="text-gradient">Style</span>
        </motion.h1>
        <motion.p 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-lg md:text-xl text-gray-500 mb-10 max-w-2xl mx-auto"
        >
          Explore the latest trends, personalized recommendations, and virtual try-ons from the comfort of your home.
        </motion.p>
        
        <motion.form 
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          onSubmit={handleSearch} 
          className="relative max-w-2xl mx-auto"
        >
          <input 
            type="text" 
            placeholder="Search for clothes, styles, brands..."
            className="w-full pl-8 pr-16 py-5 rounded-full bg-white shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-gray-100 focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent text-lg placeholder:text-gray-400 font-medium"
          />
          <button type="submit" className="absolute right-3 top-1/2 -translate-y-1/2 w-12 h-12 bg-primary rounded-full flex items-center justify-center text-gray-900 transition-colors shadow-md hover:scale-105 active:scale-95 duration-200">
            <Search size={22} />
          </button>
        </motion.form>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        viewport={{ once: true }}
        className="relative rounded-[2rem] overflow-hidden bg-gray-900 py-16 px-8 md:px-16 mb-24 flex flex-col md:flex-row items-center justify-between shadow-2xl group cursor-pointer"
        onClick={() => navigate('/products')}
      >
        <div className="absolute inset-0 bg-gradient-to-r from-gray-900 via-gray-900/90 to-transparent z-10 md:w-2/3"></div>
        <img 
          src="https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1200&q=80" 
          alt="Fashion Model" 
          className="absolute inset-0 w-full h-full object-cover object-center md:object-right opacity-60 group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-blue-900/20 mix-blend-overlay z-10"></div>
        
        <div className="relative z-20 md:max-w-xl text-white">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md px-4 py-1.5 rounded-full text-sm font-semibold mb-6 border border-white/20">
            <Sparkles size={16} className="text-accent" />
            <span style={{color: '#ffb6b9'}}>AI Powered Virtual Try-On</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold mb-6 leading-tight">See It On <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent to-white">You.</span></h2>
          <p className="text-gray-300 text-lg mb-8 font-medium">Browse our collection and our AI will virtually fit you into any outfit in seconds. Take the guesswork out of online shopping.</p>
          <Button variant="accent" onClick={(e) => { e.stopPropagation(); navigate('/products'); }} className="text-lg px-8 py-3.5 shadow-lg shadow-accent/20">
            Browse Products to Try
          </Button>
        </div>
      </motion.div>

      <div className="mb-24">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Hot Trends</h2>
            <p className="text-gray-500 font-medium">Explore the season's most loved styles.</p>
          </div>
          <button onClick={() => navigate('/products')} className="text-gray-900 font-bold hover:text-primary transition-colors flex items-center gap-1 group">
            View All 
            <span className="group-hover:translate-x-1 transition-transform">→</span>
          </button>
        </div>
        <div className="flex overflow-x-auto pb-10 gap-6 snap-x hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-1 pt-2">
          {trendingProducts.map((product) => (
            <div key={product.id} className="min-w-[280px] sm:min-w-[300px] snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

      <div className="mb-10">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 tracking-tight mb-2">Recently Viewed</h2>
            <p className="text-gray-500 font-medium">Pick up right where you left off.</p>
          </div>
        </div>
        <div className="flex overflow-x-auto pb-10 gap-6 snap-x hide-scrollbar -mx-4 px-4 sm:mx-0 sm:px-1 pt-2">
          {recentlyViewed.map((product) => (
            <div key={`recent-${product.id}`} className="min-w-[280px] sm:min-w-[300px] snap-start">
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </div>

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

export default Home;
