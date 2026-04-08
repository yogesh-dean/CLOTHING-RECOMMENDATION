import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock } from 'lucide-react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Login = () => {
  const navigate = useNavigate();
  const { userProfile, updateProfile, isOnboarded } = useAppContext();

  const handleLogin = (e) => {
    e.preventDefault();
    
    // For demo purposes, if name is missing, set a placeholder so Navbar updates
    if (!userProfile.name) {
      updateProfile({ name: 'User' });
    }

    if (isOnboarded) {
      navigate('/home');
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 bg-[url('https://images.unsplash.com/photo-1558591710-4b4a1ae0f04d?auto=format&fit=crop&q=80')] bg-cover bg-center overflow-hidden">
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/60 to-secondary/60 backdrop-blur-[2px] z-0"></div>
      
      {/* Blobs */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-pulse"></div>
      <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-accent rounded-full mix-blend-multiply filter blur-2xl opacity-70 animate-pulse" style={{animationDelay: '1s'}}></div>
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass w-full max-w-md mx-4 p-8 rounded-3xl shadow-2xl relative z-10 border border-white/40"
      >
        <div className="text-center mb-8">
          <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center mb-4 shadow-lg shadow-primary/20">
            <span className="text-gray-900 font-extrabold text-2xl">V</span>
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Welcome Back</h2>
          <p className="text-gray-600 font-medium">Enter your details to access your account</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Mail className="h-5 w-5 text-gray-400" />
            </div>
            <input 
              type="email" 
              className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
              placeholder="Email address"
              required
            />
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input 
              type="password" 
              className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
              placeholder="Password"
              required
            />
          </div>

          <div className="flex items-center justify-between text-sm px-1">
            <label className="flex items-center text-gray-700 font-medium cursor-pointer">
              <input type="checkbox" className="mr-2 rounded border-gray-300 text-primary focus:ring-primary" />
              Remember me
            </label>
            <a href="#" className="font-bold text-gray-800 hover:text-primary transition-colors">Forgot password?</a>
          </div>

          <Button type="submit" className="w-full py-3.5 text-lg shadow-lg shadow-primary/30 mt-2 hover:-translate-y-0.5">
            Sign In
          </Button>

          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300/40"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 text-gray-500 font-medium bg-transparent backdrop-blur-3xl rounded-full">Or continue with</span>
            </div>
          </div>

          <Button type="button" variant="secondary" className="w-full py-3 bg-white/90 hover:bg-white border-transparent shadow-sm">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5 mr-1" />
            Sign in with Google
          </Button>

          <p className="text-center text-gray-600 text-sm mt-8 font-medium">
            Don't have an account? <button type="button" onClick={() => navigate('/register')} className="font-bold text-gray-900 hover:text-primary transition-colors hover:underline">Sign up</button>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
