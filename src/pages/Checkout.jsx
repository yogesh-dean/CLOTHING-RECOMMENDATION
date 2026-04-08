import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, ChevronRight, CreditCard, ShoppingBag } from 'lucide-react';
import Button from '../components/Button';
import { useAppContext } from '../context/AppContext';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, cartCount, clearCart } = useAppContext();
  const [isSuccess, setIsSuccess] = useState(false);

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const shipping = subtotal > 0 ? 150 : 0;
  const total = subtotal + shipping;

  const handlePlaceOrder = (e) => {
    e.preventDefault();
    setIsSuccess(true);
    setTimeout(() => {
      clearCart();
      navigate('/home');
    }, 3000);
  };

  if (isSuccess) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen flex flex-col items-center justify-center p-4"
      >
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="text-green-500 mb-6"
        >
          <CheckCircle2 size={120} />
        </motion.div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4 tracking-tight text-center">Order Confirmed!</h1>
        <p className="text-gray-500 text-lg mb-8 text-center max-w-md">Thank you for your purchase. We've sent a confirmation email to you with the order details.</p>
        <Button onClick={() => navigate('/home')} className="px-8 py-3 text-lg font-bold shadow-xl shadow-primary/30">
          Continue Shopping
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="pt-28 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto bg-gray-50/50 min-h-screen">
      <div className="mb-10 lg:hidden">
        <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Checkout</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-10 lg:gap-16">
        
        {/* Left Form */}
        <div className="w-full lg:w-3/5">
          <form onSubmit={handlePlaceOrder}>
            
            {/* Contact */}
            <section className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 mb-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Contact Information</h2>
                <span className="text-sm text-gray-500">Already have an account? <a href="/login" className="text-primary font-bold hover:underline">Log in</a></span>
              </div>
              <div className="space-y-4">
                <input 
                  type="email" 
                  placeholder="Email or mobile phone number" 
                  required
                  className="w-full border border-gray-200 p-4 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent font-medium text-gray-800 placeholder:text-gray-400" 
                />
                <label className="flex items-center gap-3 cursor-pointer mt-4">
                  <input type="checkbox" className="w-5 h-5 rounded border-gray-300 text-primary focus:ring-primary" />
                  <span className="text-sm font-medium text-gray-700">Email me with news and offers</span>
                </label>
              </div>
            </section>

            {/* Delivery */}
            <section className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 mb-8">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Delivery Address</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input required type="text" placeholder="First name" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none" />
                <input required type="text" placeholder="Last name" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none" />
                <input required type="text" placeholder="Address" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none md:col-span-2" />
                <input required type="text" placeholder="Apartment, suite, etc. (optional)" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none md:col-span-2" />
                <input required type="text" placeholder="City" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none" />
                <input required type="text" placeholder="Postal code" className="w-full border border-gray-200 p-4 rounded-xl font-medium focus:ring-2 focus:ring-primary outline-none" />
              </div>
            </section>

            {/* Payment */}
            <section className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 mb-10">
              <h2 className="text-xl font-bold text-gray-900 mb-6">Payment</h2>
              <p className="text-sm text-gray-500 mb-4 font-medium block">All transactions are secure and encrypted.</p>
              
              <div className="border border-gray-200 rounded-xl overflow-hidden font-medium text-gray-800">
                <label className="flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" name="payment" defaultChecked className="w-5 h-5 text-primary border-gray-300 focus:ring-primary text-primary" />
                  <span className="ml-4 flex-1">Credit Card</span>
                  <div className="flex gap-2">
                    <div className="w-10 h-6 bg-gray-200 rounded flex items-center justify-center"><CreditCard size={14} className="text-gray-500"/></div>
                  </div>
                </label>
                
                <div className="p-4 bg-gray-50 border-b border-gray-200 space-y-4">
                  <input type="text" placeholder="Card number" className="w-full border border-gray-300 p-3.5 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white" />
                  <div className="grid grid-cols-2 gap-4">
                    <input type="text" placeholder="Expiration date (MM/YY)" className="w-full border border-gray-300 p-3.5 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white" />
                    <input type="text" placeholder="Security code" className="w-full border border-gray-300 p-3.5 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white" />
                  </div>
                  <input type="text" placeholder="Name on card" className="w-full border border-gray-300 p-3.5 rounded-lg focus:ring-2 focus:ring-primary outline-none bg-white" />
                </div>

                <label className="flex items-center p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" name="payment" className="w-5 h-5 text-primary border-gray-300 focus:ring-primary text-primary" />
                  <span className="ml-4 font-bold text-blue-900 italic">PayPal</span>
                </label>
                
                <label className="flex items-center p-4 cursor-pointer hover:bg-gray-50 transition-colors">
                  <input type="radio" name="payment" className="w-5 h-5 text-primary border-gray-300 focus:ring-primary text-primary" />
                  <span className="ml-4">Cash on Delivery (COD)</span>
                </label>
              </div>
            </section>

            <Button type="submit" className="w-full py-5 text-xl font-bold shadow-xl shadow-primary/30 hover:-translate-y-1">
              Place Order ₹{total.toLocaleString('en-IN')}
            </Button>
          </form>
        </div>

        {/* Right Summary */}
        <div className="w-full lg:w-2/5">
          <div className="bg-white p-6 md:p-8 rounded-[2rem] shadow-sm border border-gray-100 sticky top-28">
            <h2 className="text-xl font-bold text-gray-900 mb-8 flex items-center gap-2">
              <ShoppingBag size={24} />
              Order Summary
              <span className="ml-auto bg-gray-100 text-gray-600 text-sm py-1 px-3 rounded-full font-semibold">{cartCount} items</span>
            </h2>
            
            <div className="space-y-6 mb-8 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
              {cart.length === 0 ? (
                <p className="text-center text-gray-500 py-4 font-medium">Your cart is empty.</p>
              ) : (
                cart.map((item, idx) => (
                  <div key={`${item.id}-${idx}`} className="flex gap-4">
                    <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0 border border-gray-100">
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      <span className="absolute top-0 right-0 bg-gray-900/80 backdrop-blur-sm text-white w-6 h-6 flex items-center justify-center rounded-bl-xl text-xs font-bold">
                        {item.quantity}
                      </span>
                    </div>
                    <div className="flex-1 flex flex-col justify-center">
                      <h4 className="font-bold text-gray-900 text-sm md:text-base leading-tight mb-1">{item.name}</h4>
                      <p className="text-xs text-gray-500 font-medium mb-1">M / Black</p>
                      <span className="font-bold text-gray-900 text-sm">₹{(item.price * item.quantity).toLocaleString('en-IN')}</span>
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="space-y-4 border-t border-gray-100 pt-6 font-medium text-gray-600">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span className="text-gray-900 font-bold">₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span>Shipping</span>
                <span className="text-gray-900 font-bold">{shipping > 0 ? `₹${shipping.toLocaleString('en-IN')}` : 'Free'}</span>
              </div>
              <div className="flex justify-between">
                <span>Taxes</span>
                <span className="text-gray-900 font-bold">₹0.00</span>
              </div>
              
              <div className="border-t border-gray-100 pt-6 mt-4 flex justify-between items-center text-xl">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-extrabold text-gray-900">₹{total.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Checkout;
