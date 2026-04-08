import { motion } from 'framer-motion';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-6 py-2.5 rounded-full font-medium transition-all duration-300 ease-out focus:outline-none focus:ring-2 focus:ring-offset-2 flex items-center justify-center gap-2";
  
  const variants = {
    primary: "bg-primary text-gray-900 hover:bg-primary-light hover:shadow-md focus:ring-primary",
    secondary: "bg-white text-gray-800 border box-border border-gray-200 hover:border-primary focus:ring-primary",
    accent: "bg-accent text-gray-900 font-semibold hover:shadow-lg focus:ring-accent",
    ghost: "bg-transparent text-gray-600 hover:text-gray-900 hover:bg-gray-100"
  };

  return (
    <motion.button 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};
export default Button;
