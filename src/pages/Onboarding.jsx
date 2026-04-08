import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Camera, User, Upload, CheckCircle2, Loader2, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Onboarding = () => {
  const navigate = useNavigate();
  const { updateProfile, completeOnboarding } = useAppContext();
  const [step, setStep] = useState(1);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [onboardingData, setOnboardingData] = useState({
    gender: '',
    faceImage: null,
    bodyImage: null
  });

  const handleGenderSelect = (gender) => {
    setOnboardingData({ ...onboardingData, gender });
    setStep(2);
  };

  const handleFileUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setOnboardingData(prev => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const startAnalysis = async () => {
    setIsAnalyzing(true);
    // Simulate complex AI analysis
    await new Promise(resolve => setTimeout(resolve, 3000));
    
    // Mock results based on gender with 10-color palettes
    const recommendations = onboardingData.gender === 'male' 
      ? {
          recommendedColors: ['#1e3a8a', '#1e40af', '#1e1b4b', '#064e3b', '#065f46', '#451a03', '#7c2d12', '#111827', '#3730a3', '#4338ca'],
          recommendedOutfits: ['Slim Fit Shirt', 'Graphic T-shirt', 'Denim Jacket', 'Tailored Blazer', 'Classic Kurta', 'Polo T-Shirt', 'Cargo Pants']
        }
      : {
          recommendedColors: ['#9d174d', '#be185d', '#831843', '#1e40af', '#3730a3', '#4c1d95', '#064e3b', '#065f46', '#db2777', '#ec4899'],
          recommendedOutfits: ['Floral Frock', 'Stylish Kurta', 'Evening Gown', 'Casual Top', 'Midi Dress', 'Ribbed Top', 'Palazzo']
        };

    updateProfile({
      ...onboardingData,
      ...recommendations,
      skinTone: 'Analyzed',
      bodyFit: 'Analyzed'
    });
    
    setIsAnalyzing(false);
    setStep(4);
  };

  const handleFinish = () => {
    completeOnboarding();
    navigate('/home');
  };

  const containerVariants = {
    hidden: { opacity: 0, x: 20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.5 } },
    exit: { opacity: 0, x: -20, transition: { duration: 0.3 } }
  };

  return (
    <div className="min-h-screen pt-20 pb-12 bg-gray-50 flex items-center justify-center overflow-x-hidden">
      <div className="max-w-2xl w-full mx-4">
        {/* Progress Bar */}
        <div className="mb-12 flex justify-between items-center relative px-2">
          <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 -translate-y-1/2 rounded-full"></div>
          <motion.div 
            className="absolute top-1/2 left-0 h-1 bg-primary -z-10 -translate-y-1/2 rounded-full"
            initial={{ width: '0%' }}
            animate={{ width: `${(step - 1) * 33.33}%` }}
          ></motion.div>
          {[1, 2, 3, 4].map((i) => (
            <div 
              key={i} 
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${
                step >= i ? 'bg-primary text-gray-900 scale-110 shadow-lg' : 'bg-white text-gray-400 border border-gray-200'
              }`}
            >
              {step > i ? <CheckCircle2 className="w-6 h-6" /> : i}
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {/* Step 1: Gender */}
          {step === 1 && (
            <motion.div 
              key="step1"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass p-8 rounded-3xl text-center"
            >
              <h2 className="text-3xl font-bold mb-2">Welcome!</h2>
              <p className="text-gray-600 mb-8">Select your gender to personalize your experience</p>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <motion.button
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleGenderSelect('male')}
                  className="p-8 rounded-2xl bg-white border-2 border-transparent hover:border-primary transition-all shadow-sm group"
                >
                  <div className="w-20 h-20 mx-auto bg-blue-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                    <User className="w-10 h-10 text-blue-500 group-hover:text-gray-900" />
                  </div>
                  <span className="text-xl font-bold text-gray-800">Male</span>
                </motion.button>
                
                <motion.button
                  whileHover={{ scale: 1.03, y: -5 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => handleGenderSelect('female')}
                  className="p-8 rounded-2xl bg-white border-2 border-transparent hover:border-primary transition-all shadow-sm group"
                >
                  <div className="w-20 h-20 mx-auto bg-pink-50 rounded-full flex items-center justify-center mb-4 group-hover:bg-primary transition-colors">
                    <User className="w-10 h-10 text-pink-500 group-hover:text-gray-900" />
                  </div>
                  <span className="text-xl font-bold text-gray-800">Female</span>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* Step 2: Skin Tone */}
          {step === 2 && (
            <motion.div 
              key="step2"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass p-8 rounded-3xl text-center"
            >
              <h2 className="text-3xl font-bold mb-2">Skin Tone Analysis</h2>
              <p className="text-gray-600 mb-8">Upload a close-up photo of your face for accurate color matching</p>
              
              <div className="relative max-w-sm mx-auto aspect-square rounded-3xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden bg-white/50 group hover:border-primary transition-colors cursor-pointer">
                {onboardingData.faceImage ? (
                  <img src={onboardingData.faceImage} className="w-full h-full object-cover" alt="Face" />
                ) : (
                  <>
                    <Camera className="w-16 h-16 text-gray-400 mb-4 group-hover:text-primary transition-colors" />
                    <p className="text-gray-500 font-medium px-4 text-center">Take a selfie or click to upload</p>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'faceImage')}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
              </div>
              
              <div className="flex justify-between mt-10">
                <Button variant="secondary" onClick={() => setStep(1)}><ChevronLeft className="w-5 h-5" /> Back</Button>
                <Button 
                  disabled={!onboardingData.faceImage}
                  onClick={() => setStep(3)}
                >
                  Next Step <ChevronRight className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 3: Body Format */}
          {step === 3 && (
            <motion.div 
              key="step3"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass p-8 rounded-3xl text-center"
            >
              <h2 className="text-3xl font-bold mb-2">Body Measurement</h2>
              <p className="text-gray-600 mb-8">Upload a full-body forward-facing photo to detect your fit</p>
              
              <div className="relative max-w-sm mx-auto aspect-[3/4] rounded-3xl border-2 border-dashed border-gray-300 flex flex-col items-center justify-center overflow-hidden bg-white/50 group hover:border-primary transition-colors cursor-pointer">
                {onboardingData.bodyImage ? (
                  <div className="relative w-full h-full">
                    <img src={onboardingData.bodyImage} className="w-full h-full object-cover" alt="Body" />
                    {isAnalyzing && (
                      <motion.div 
                        animate={{ top: ['0%', '100%', '0%'] }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                        className="absolute left-0 right-0 h-1 bg-primary shadow-lg shadow-primary/50 z-20"
                      ></motion.div>
                    )}
                  </div>
                ) : (
                  <>
                    <Upload className="w-16 h-16 text-gray-400 mb-4 group-hover:text-primary transition-colors" />
                    <p className="text-gray-500 font-medium px-4 text-center">Portrait photo (Full Body)</p>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => handleFileUpload(e, 'bodyImage')}
                  className="absolute inset-0 opacity-0 cursor-pointer" 
                />
              </div>

              {isAnalyzing && (
                <div className="mt-6 flex items-center justify-center gap-3 text-primary font-bold animate-pulse">
                  <Loader2 className="w-6 h-6 animate-spin" />
                  Analyzing Measurements...
                </div>
              )}
              
              <div className="flex justify-between mt-10">
                <Button variant="secondary" onClick={() => setStep(2)}><ChevronLeft className="w-5 h-5" /> Back</Button>
                <Button 
                  disabled={!onboardingData.bodyImage || isAnalyzing}
                  onClick={startAnalysis}
                  className="min-w-[160px]"
                >
                  {isAnalyzing ? "Processing..." : "Complete Setup"}
                </Button>
              </div>
            </motion.div>
          )}

          {/* Step 4: Success */}
          {step === 4 && (
            <motion.div 
              key="step4"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="glass p-8 rounded-3xl text-center"
            >
              <div className="w-24 h-24 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-6">
                <CheckCircle2 className="w-14 h-14 text-green-500" />
              </div>
              <h2 className="text-4xl font-bold mb-4">All Set!</h2>
              <p className="text-gray-600 mb-8 text-lg">We've personalized your catalog based on your skin tone and body fit.</p>
              
              <div className="mb-10 p-6 bg-white/50 rounded-2xl border border-white inline-block">
                <div className="flex items-center gap-2 text-primary font-bold mb-2">
                  <Sparkles className="w-5 h-5" />
                  Quick Summary
                </div>
                <p className="text-gray-700 font-medium">Suitable Colors: <span className="text-gray-900 font-bold">Dark Tones & Earthy Shads</span></p>
                <p className="text-gray-700 font-medium">Recommended Fit: <span className="text-gray-900 font-bold">Tailored & Slim</span></p>
              </div>

              <Button onClick={handleFinish} className="w-full py-4 text-xl">
                Go to Homepage
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default Onboarding;
