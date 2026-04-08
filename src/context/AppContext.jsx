import { createContext, useState, useContext, useEffect } from 'react';

const AppContext = createContext();
export const useAppContext = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  // Cart State
  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('vitonCart');
    return saved ? JSON.parse(saved) : [];
  });

  // Global State for Try-On
  const [selectedVitonProduct, setSelectedVitonProduct] = useState(null);

  // User Profile & Onboarding State
  const [userProfile, setUserProfile] = useState(() => {
    const saved = localStorage.getItem('vitonUserProfile');
    return saved ? JSON.parse(saved) : {
      name: '',
      gender: '',
      skinTone: null,
      bodyFit: null,
      recommendedColors: [],
      recommendedOutfits: []
    };
  });

  const [isOnboarded, setIsOnboarded] = useState(() => {
    return localStorage.getItem('vitonIsOnboarded') === 'true';
  });

  // Sync state to local storage safely
  useEffect(() => {
    try {
      localStorage.setItem('vitonCart', JSON.stringify(cart));
    } catch (e) {
      console.warn('LocalStorage Quota exceeded for cart', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('vitonUserProfile', JSON.stringify(userProfile));
      localStorage.setItem('vitonIsOnboarded', isOnboarded.toString());
    } catch (e) {
      console.warn('LocalStorage Quota exceeded for user profile. Image data may be too large.', e);
      // Fallback: Try to save without images if quota exceeded
      try {
        const minimalProfile = { ...userProfile, faceImage: null, bodyImage: null };
        localStorage.setItem('vitonUserProfile', JSON.stringify(minimalProfile));
      } catch (innerE) {
        console.error('Could not save even minimal profile', innerE);
      }
    }
  }, [userProfile, isOnboarded]);

  const updateProfile = (data) => {
    setUserProfile(prev => ({ ...prev, ...data }));
  };

  const completeOnboarding = () => {
    setIsOnboarded(true);
  };

  const addToCart = (product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id) => {
    setCart(prev => prev.filter(item => item.id !== id));
  };

  const clearCart = () => setCart([]);
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  return (
    <AppContext.Provider value={{ 
      cart, addToCart, removeFromCart, clearCart, cartCount,
      selectedVitonProduct, setSelectedVitonProduct,
      userProfile, updateProfile, isOnboarded, completeOnboarding
    }}>
      {children}
    </AppContext.Provider>
  );
};
