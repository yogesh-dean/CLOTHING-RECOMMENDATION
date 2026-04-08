import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, ImageIcon, Sparkles, Loader2, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Viton = () => {
  const navigate = useNavigate();
  const { selectedVitonProduct } = useAppContext();
  
  const [userImage, setUserImage] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [resultImage, setResultImage] = useState(null);

  // If no product was selected, we show a friendly alert state
  if (!selectedVitonProduct) {
    return (
      <div className="pt-40 pb-20 px-4 sm:px-6 lg:px-8 max-w-3xl mx-auto min-h-[80vh] text-center">
        <div className="w-24 h-24 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle className="text-red-400" size={48} />
        </div>
        <h1 className="text-3xl font-bold text-gray-900 mb-4">No Product Selected</h1>
        <p className="text-gray-500 mb-8 text-lg">You haven't selected an item to Try-On yet. Please browse our collection and select a product first.</p>
        <Button onClick={() => navigate('/products')} className="px-8 py-3.5 text-lg shadow-lg">
          Browse Products
        </Button>
      </div>
    );
  }

  const handleImageUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserImage(event.target.result);
        setResultImage(null);
      };
      reader.readAsDataURL(e.target.files[0]);
    }
  };

  const handleGenerate = () => {
    setIsGenerating(true);
    setTimeout(() => {
      setIsGenerating(false);
      // Dummy generated result image (could be dynamically mapped based on product if API existed)
      setResultImage('https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80'); 
    }, 3000);
  };

  const garmentImage = selectedVitonProduct.image;

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto min-h-[90vh]">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 bg-accent/20 px-4 py-1.5 rounded-full text-sm font-bold text-accent mb-4 border border-accent/20">
          <Sparkles size={16} />
          AI Powered Try-On
        </div>
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 tracking-tight mb-4">See It Before You Buy It</h1>
        <p className="text-gray-500 max-w-2xl mx-auto text-lg divide-x">
          You are trying on: <span className="font-bold text-gray-800 ml-2">{selectedVitonProduct.name}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        
        {/* Left: Garment & Result */}
        <div className="bg-white rounded-[2rem] p-6 lg:p-10 shadow-sm border border-gray-100 flex flex-col items-center justify-center relative overflow-hidden">
          <div className="absolute top-6 left-6 z-10">
            <span className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-full font-bold text-sm shadow-sm border border-gray-100">
              {resultImage ? 'Result' : 'Selected Garment'}
            </span>
          </div>

          <AnimatePresence mode="wait">
            {!resultImage && !isGenerating && (
              <motion.div 
                key="garment"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-lg border border-gray-100 relative group"
              >
                <img src={garmentImage} alt={selectedVitonProduct.name} className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900/60 to-transparent flex items-end p-6">
                  <div className="text-white">
                    <p className="font-medium opacity-80 text-sm mb-1">{selectedVitonProduct.brand}</p>
                    <h3 className="font-bold text-xl">{selectedVitonProduct.name}</h3>
                  </div>
                </div>
              </motion.div>
            )}

            {isGenerating && (
              <motion.div 
                key="loading"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="flex flex-col items-center justify-center h-[500px]"
              >
                <div className="relative">
                  <div className="w-24 h-24 rounded-full border-4 border-gray-100 border-t-primary animate-spin"></div>
                  <Sparkles className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-primary" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mt-8 mb-2">Analyzing Fit...</h3>
                <p className="text-gray-500 font-medium">Applying garment to your image</p>
                <div className="w-64 h-2 bg-gray-100 rounded-full mt-6 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: "100%" }}
                    transition={{ duration: 3, ease: "easeInOut" }}
                    className="h-full bg-primary"
                  />
                </div>
              </motion.div>
            )}

            {resultImage && (
              <motion.div 
                key="result"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-full max-w-sm aspect-[3/4] rounded-2xl overflow-hidden shadow-2xl shadow-primary/20 border-4 border-white relative"
              >
                <img src={resultImage} alt="Try-On Result" className="w-full h-full object-cover object-center" />
                <div className="absolute top-4 right-4 bg-green-500 text-white rounded-full p-2 shadow-lg">
                  <CheckCircle size={24} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Upload & Actions */}
        <div className="flex flex-col gap-6">
          <div className="bg-white rounded-[2rem] p-6 lg:p-10 shadow-sm border border-gray-100 flex-1 flex flex-col justify-center">
            
            <h3 className="text-2xl font-bold text-gray-900 mb-6 tracking-tight">Your Image</h3>
            
            <label className={`
              relative flex flex-col items-center justify-center w-full h-80 border-2 border-dashed rounded-3xl cursor-pointer transition-all duration-300 overflow-hidden
              ${userImage ? 'border-primary bg-primary/5' : 'border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300'}
            `}>
              {userImage ? (
                <>
                  <img src={userImage} alt="Uploaded" className="w-full h-full object-cover opacity-60" />
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white opacity-0 hover:opacity-100 transition-opacity">
                    <Upload size={32} className="mb-2" />
                    <span className="font-medium">Change Image</span>
                  </div>
                </>
              ) : (
                <div className="flex flex-col items-center justify-center pt-5 pb-6 text-gray-500 group">
                  <div className="w-16 h-16 bg-white shadow-sm rounded-full flex items-center justify-center mb-4 group-hover:scale-110 group-hover:shadow-md transition-all">
                    <ImageIcon size={28} className="text-primary" />
                  </div>
                  <p className="mb-2 text-lg font-bold text-gray-900">Click to upload photo</p>
                  <p className="text-xs text-gray-400 font-medium tracking-wide uppercase">SVG, PNG, JPG or WEBP</p>
                </div>
              )}
              <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
            </label>

            <div className="mt-10">
              {!resultImage ? (
                <Button 
                  onClick={handleGenerate} 
                  disabled={!userImage || isGenerating}
                  className={`w-full py-4 text-lg shadow-xl ${!userImage || isGenerating ? 'opacity-50 cursor-not-allowed' : 'shadow-primary/30 hover:-translate-y-1'}`}
                >
                  {isGenerating ? (
                    <>
                      <Loader2 className="animate-spin mr-2" size={24} />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles size={24} className="mr-2" />
                      Generate Try-On
                    </>
                  )}
                </Button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-4">
                  <Button 
                    variant="secondary"
                    onClick={() => {
                      setResultImage(null);
                      setUserImage(null);
                    }} 
                    className="flex-1 py-4 font-bold hover:shadow-md"
                  >
                    Try Another Photo
                  </Button>
                  <Button 
                    onClick={() => {
                      navigate(`/product/${selectedVitonProduct.id}`);
                    }}
                    className="flex-1 py-4 font-bold shadow-xl shadow-primary/30 hover:-translate-y-1"
                  >
                    Back to Product
                    <ArrowRight size={20} className="ml-2" />
                  </Button>
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Viton;
