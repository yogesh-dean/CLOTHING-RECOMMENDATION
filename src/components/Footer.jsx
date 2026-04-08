const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-12">
          <div className="col-span-1 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center">
                <span className="text-gray-900 font-bold text-xl">V</span>
              </div>
              <span className="text-xl font-bold tracking-tight text-gray-900">VitonStore</span>
            </div>
            <p className="text-sm text-gray-500 leading-relaxed">
              Experience the future of fashion with our AI-powered Virtual Try-On technology. Find your perfect style without leaving home.
            </p>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Shop</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="#" className="hover:text-primary transition-colors">Men's Collection</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Women's Collection</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">New Arrivals</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Sales & Offers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Support</h4>
            <ul className="space-y-4 text-sm text-gray-500">
              <li><a href="#" className="hover:text-primary transition-colors">Help Center</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Track Order</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Returns & Refunds</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Contact Us</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-gray-900 mb-6">Newsletter</h4>
            <p className="text-sm text-gray-500 mb-4">Subscribe to get special offers, free giveaways, and updates.</p>
            <div className="flex">
              <input type="email" placeholder="Enter your email" className="bg-gray-50 border border-gray-200 text-gray-900 text-sm rounded-l-lg focus:ring-primary focus:border-primary block w-full p-2.5 outline-none" />
              <button className="bg-gray-900 text-white px-4 rounded-r-lg text-sm font-medium hover:bg-gray-800 transition-colors">Subscribe</button>
            </div>
          </div>
        </div>
        <div className="border-t border-gray-100 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-400">© 2026 VitonStore. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};
export default Footer;
