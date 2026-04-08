import { motion } from 'framer-motion';
import { Camera, User, Upload, CheckCircle2, ChevronLeft, Save, Palette, Shirt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Profile = () => {
  const navigate = useNavigate();
  const { userProfile, updateProfile } = useAppContext();
  const [isSaving, setIsSaving] = useState(false);
  const [profileData, setProfileData] = useState({
    name: userProfile.name || '',
    gender: userProfile.gender || '',
    faceImage: userProfile.faceImage || null,
    bodyImage: userProfile.bodyImage || null
  });

  const handleFileUpload = (e, field) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfileData(prev => ({ ...prev, [field]: reader.result }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Simulate re-analysis if images changed
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const recommendations = profileData.gender === 'male' 
      ? {
          recommendedColors: ['#1e3a8a', '#1e40af', '#1e1b4b', '#064e3b', '#065f46', '#451a03', '#7c2d12', '#111827', '#3730a3', '#4338ca'],
          recommendedOutfits: ['Slim Fit Shirt', 'Graphic T-shirt', 'Denim Jacket', 'Tailored Blazer', 'Classic Kurta', 'Polo T-Shirt', 'Cargo Pants']
        }
      : {
          recommendedColors: ['#9d174d', '#be185d', '#831843', '#1e40af', '#3730a3', '#4c1d95', '#064e3b', '#065f46', '#db2777', '#ec4899'],
          recommendedOutfits: ['Floral Frock', 'Stylish Kurta', 'Evening Gown', 'Casual Top', 'Midi Dress', 'Ribbed Top', 'Palazzo']
        };

    updateProfile({
      ...profileData,
      ...recommendations
    });
    
    setIsSaving(false);
    alert('Profile updated successfully!');
  };

  return (
    <div className="min-h-screen pt-32 pb-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-8">
          <button onClick={() => navigate(-1)} className="p-2 rounded-full bg-white shadow-sm hover:bg-gray-100 transition-colors">
            <ChevronLeft size={24} />
          </button>
          <h1 className="text-4xl font-bold tracking-tight text-gray-900">Manage Profile</h1>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column: Basic Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass p-6 rounded-3xl shadow-sm border border-white/40">
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <User size={20} className="text-primary" />
                Basic Info
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-1">Display Name</label>
                  <input 
                    type="text" 
                    value={profileData.name}
                    onChange={(e) => setProfileData({...profileData, name: e.target.value})}
                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-primary focus:border-transparent outline-none transition-all"
                    placeholder="Your Name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">Gender</label>
                  <div className="flex gap-2">
                    {['male', 'female'].map((g) => (
                      <button
                        key={g}
                        onClick={() => setProfileData({...profileData, gender: g})}
                        className={`flex-1 py-2 rounded-xl border-2 transition-all capitalize font-bold ${
                          profileData.gender === g 
                          ? 'bg-primary/10 border-primary text-gray-900' 
                          : 'bg-white border-gray-100 text-gray-500 hover:border-gray-300'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="glass p-6 rounded-3xl shadow-sm border border-white/40 bg-white/50 text-gray-900">
              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Palette size={20} className="text-primary" />
                Color Recommendations
              </h2>
              <p className="text-gray-500 text-xs mb-4 font-medium italic">Based on your skin tone, these 10 colors bring out your best features:</p>
              <div className="grid grid-cols-5 gap-3 mb-8">
                {userProfile.recommendedColors?.map((color, i) => (
                  <motion.div 
                    key={i}
                    whileHover={{ scale: 1.1, y: -2 }}
                    className="aspect-square rounded-lg border border-gray-200 shadow-sm cursor-help relative group"
                    style={{ backgroundColor: color }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-50">
                      {color}
                    </div>
                  </motion.div>
                ))}
              </div>

              <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
                <Shirt size={20} className="text-secondary" />
                Outfit Suggestions
              </h2>
              <div className="flex flex-col gap-3">
                {userProfile.recommendedOutfits?.map((fit, i) => (
                  <div key={i} className="flex items-center gap-3 text-gray-700 font-bold">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                      <CheckCircle2 size={16} />
                    </div>
                    <span>{fit}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Image Updates */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass p-8 rounded-3xl shadow-sm border border-white/40">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold">Your Visual Data</h2>
                  <p className="text-gray-500 text-sm font-medium">Verified images for AI Style Analysis</p>
                </div>
                <Button 
                  onClick={handleSave} 
                  disabled={isSaving}
                  className="px-8 shadow-lg shadow-primary/20"
                >
                  {isSaving ? 'Syncing...' : 'Update Analysis'}
                  {!isSaving && <Save size={18} />}
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Face Image */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Camera size={16} /> Skin Analysis Photo
                    </label>
                    {profileData.faceImage && <span className="text-[10px] font-bold text-green-500 uppercase">Verified</span>}
                  </div>
                  <div className="relative aspect-square rounded-[2rem] border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col items-center justify-center overflow-hidden group hover:border-primary transition-all cursor-pointer">
                    {profileData.faceImage ? (
                      <img src={profileData.faceImage} className="w-full h-full object-cover" alt="Face" />
                    ) : (
                      <div className="text-center p-4">
                        <Upload size={32} className="mx-auto text-gray-300 mb-2" />
                        <p className="text-xs text-gray-400">Upload face photo</p>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'faceImage')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                       <span className="bg-white text-gray-900 px-4 py-2 rounded-full text-xs font-bold">Change Image</span>
                    </div>
                  </div>
                </div>

                {/* Body Image */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-gray-700 flex items-center gap-2">
                      <Shirt size={16} /> Body Frame Photo
                    </label>
                    {profileData.bodyImage && <span className="text-[10px] font-bold text-green-500 uppercase">Verified</span>}
                  </div>
                  <div className="relative aspect-[3/4] rounded-[2rem] border-2 border-dashed border-gray-200 bg-gray-50/50 flex flex-col items-center justify-center overflow-hidden group hover:border-primary transition-all cursor-pointer">
                    {profileData.bodyImage ? (
                      <img src={profileData.bodyImage} className="w-full h-full object-cover" alt="Body" />
                    ) : (
                      <div className="text-center p-4">
                        <Upload size={32} className="mx-auto text-gray-300 mb-2" />
                        <p className="text-xs text-gray-400">Upload full body photo</p>
                      </div>
                    )}
                    <input 
                      type="file" 
                      accept="image/*"
                      onChange={(e) => handleFileUpload(e, 'bodyImage')}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                       <span className="bg-white text-gray-900 px-4 py-2 rounded-full text-xs font-bold">Change Image</span>
                    </div>
                  </div>
                </div>
              </div>

              <p className="mt-8 p-4 bg-primary/5 rounded-2xl text-xs text-gray-600 leading-relaxed">
                <span className="font-bold text-gray-900 block mb-1 underline">Note:</span> 
                Updating these images will re-analyze your skin tone and body measurements. This ensures that the clothing recommendations in your catalog stay accurate to your current preferences.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
