import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Register = () => {
  const navigate = useNavigate();
  const { updateProfile } = useAppContext();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    // Update global state with registration info
    updateProfile({ 
      name: formData.name, 
      email: formData.email 
    });
    
    console.log("Registered:", formData);
    navigate('/login');
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gray-50 bg-[url('https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&q=80')] bg-cover bg-center overflow-hidden">
      {/* Overlay gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-secondary/60 to-primary/60 backdrop-blur-[2px] z-0"></div>
      
      {/* Animated Blobs */}
      <motion.div 
        animate={{ 
          scale: [1, 1.2, 1],
          x: [0, 50, 0],
          y: [0, 30, 0]
        }}
        transition={{ duration: 10, repeat: Infinity }}
        className="absolute top-1/4 right-1/4 w-80 h-80 bg-secondary rounded-full mix-blend-multiply filter blur-3xl opacity-60"
      ></motion.div>
      <motion.div 
        animate={{ 
          scale: [1, 1.3, 1],
          x: [0, -40, 0],
          y: [0, -20, 0]
        }}
        transition={{ duration: 12, repeat: Infinity, delay: 1 }}
        className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-primary rounded-full mix-blend-multiply filter blur-3xl opacity-60"
      ></motion.div>
      
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass w-full max-w-lg mx-4 p-8 rounded-3xl shadow-2xl relative z-10 border border-white/40 max-h-[90vh] overflow-y-auto custom-scrollbar"
      >
        <div className="text-center mb-8">
          <motion.div 
            initial={{ rotate: -10 }}
            animate={{ rotate: 0 }}
            className="w-14 h-14 mx-auto rounded-2xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center mb-4 shadow-xl shadow-primary/20 rotate-3"
          >
            <span className="text-gray-900 font-black text-3xl">V</span>
          </motion.div>
          <h2 className="text-3xl font-bold text-gray-900 mb-2 tracking-tight">Create Account</h2>
          <p className="text-gray-600 font-medium">Join us for a personalized fashion experience</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <User className="h-5 w-5 text-gray-400" />
              </div>
              <input 
                name="name"
                type="text" 
                value={formData.name}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
                placeholder="Full Name"
                required
              />
            </div>
            
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-gray-400" />
              </div>
              <input 
                name="email"
                type="email" 
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
                placeholder="Email address"
                required
              />
            </div>
          </div>
          
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input 
              name="password"
              type="password" 
              value={formData.password}
              onChange={handleChange}
              className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
              placeholder="Create Password"
              required
            />
          </div>

          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Lock className="h-5 w-5 text-gray-400" />
            </div>
            <input 
              name="confirmPassword"
              type="password" 
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full pl-12 pr-4 py-3 bg-white/70 border border-white/50 focus:bg-white focus:border-primary focus:ring-2 focus:ring-primary/20 rounded-xl outline-none transition-all placeholder:text-gray-400 text-gray-800 font-medium"
              placeholder="Confirm Password"
              required
            />
          </div>

          <Button type="submit" className="w-full py-4 text-lg shadow-lg shadow-primary/30 mt-4 group">
            Register Now
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300/40"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-3 text-gray-500 font-medium bg-transparent backdrop-blur-3xl rounded-full">Or register with</span>
            </div>
          </div>

          <Button type="button" variant="secondary" className="w-full py-3 bg-white/90 hover:bg-white border-transparent shadow-sm">
            <img src="https://www.svgrepo.com/show/475656/google-color.svg" alt="Google" className="w-5 h-5 mr-2" />
            Sign up with Google
          </Button>

          <p className="text-center text-gray-600 text-sm mt-6 font-medium">
            Already have an account? <button type="button" onClick={() => navigate('/login')} className="font-bold text-gray-900 hover:text-primary transition-colors hover:underline">Sign in</button>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Register;
