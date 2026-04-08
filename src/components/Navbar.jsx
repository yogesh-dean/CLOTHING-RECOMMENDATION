import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, ShoppingBag, User, Menu, X } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { motion, AnimatePresence } from 'framer-motion';

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const { cartCount, selectedVitonProduct, userProfile } = useAppContext();
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const showToast = (message) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(''), 3000);
  };

  const handleVitonClick = (e) => {
    e.preventDefault();
    if (selectedVitonProduct) {
      navigate('/viton');
    } else {
      showToast('Please select a product to Try-On first.');
      navigate('/products');
    }
    setIsMobileMenuOpen(false);
  };

  return (
    <nav className={`fixed w-full z-50 transition-all duration-300 ${isScrolled ? 'glass py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
              <span className="text-gray-900 font-bold text-xl">V</span>
            </div>
            <span className="text-xl font-bold tracking-tight text-gray-900">VitonStore</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-8">
            <Link to="/products?category=Men" className="text-gray-600 hover:text-primary transition-colors font-medium">Men</Link>
            <Link to="/products?category=Women" className="text-gray-600 hover:text-primary transition-colors font-medium">Women</Link>
          </div>

          <div className="hidden md:flex items-center gap-5">
            <button onClick={() => navigate('/products')} className="text-gray-600 hover:text-primary transition-colors">
              <Search size={20} />
            </button>
            <button onClick={() => navigate('/checkout')} className="text-gray-600 hover:text-primary transition-colors relative">
              <ShoppingBag size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
            
            {userProfile.name ? (
              <button onClick={() => navigate('/profile')} className="text-gray-900 font-bold flex items-center gap-2 px-3 py-1.5 bg-gray-100 rounded-full hover:bg-gray-200 transition-all border border-gray-200">
                <div className="w-6 h-6 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                  <User size={14} />
                </div>
                <span className="text-sm">{userProfile.name}</span>
              </button>
            ) : (
              <Link to="/login" className="text-primary font-bold hover:underline transition-all">
                Login / Register
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-gray-600 hover:text-primary">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
      
      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden glass absolute top-full left-0 w-full rounded-b-2xl shadow-lg border-t-0 p-4 flex flex-col gap-4"
          >
            <Link to="/products?category=Men" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-800 font-medium px-4 py-2 hover:bg-gray-50 rounded-lg">Men</Link>
            <Link to="/products?category=Women" onClick={() => setIsMobileMenuOpen(false)} className="text-gray-800 font-medium px-4 py-2 hover:bg-gray-50 rounded-lg">Women</Link>
            <div className="flex items-center gap-6 px-4 py-2 border-t border-gray-100 mt-2 pt-4">
              <button onClick={() => {navigate('/checkout'); setIsMobileMenuOpen(false);}} className="relative text-gray-800">
                <ShoppingBag size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-accent text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
              
              {userProfile.name ? (
                <button onClick={() => {navigate('/profile'); setIsMobileMenuOpen(false);}} className="text-gray-900 font-bold flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                    <User size={18} />
                  </div>
                  <span>{userProfile.name}</span>
                </button>
              ) : (
                <button onClick={() => {navigate('/login'); setIsMobileMenuOpen(false);}} className="text-primary font-bold text-sm">
                  Login / Register
                </button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: 50, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-10 left-1/2 -translateX-1/2 bg-gray-900 text-white px-6 py-3 rounded-full shadow-2xl font-medium text-sm flex items-center gap-3 z-50 w-max max-w-[90vw]"
          >
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
            {toastMessage}
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;
