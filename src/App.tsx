import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategoryGrid } from './components/CategoryGrid';
import { ProductList } from './components/ProductList';
import { ProductCard } from './components/ProductCard';
import { SpecialOfferBanner } from './components/SpecialOfferBanner';
import { WhyChooseUs } from './components/WhyChooseUs';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AdminManagerModal } from './components/AdminManagerModal';
import { InfoPagesModal } from './components/InfoPagesModal';
import { Footer } from './components/Footer';
import { UserAuthModal } from './components/UserAuthModal';
import {
  ScrollProgressBar,
  CursorAmbientGlow,
  RevealOnScroll,
} from './components/MotionEffects';
import { INITIAL_PRODUCTS } from './data/products';
import {
  ActivePage,
  CartItem,
  Order,
  Product,
  AdminUser,
  BannerAd,
  UserAccount,
} from './types';
import { ArrowRight, ExternalLink } from 'lucide-react';
import { db } from './firebase';
import {
  collection,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  getDoc,
} from 'firebase/firestore';
import {
  getCachedAccessToken,
  loadGoogleSheetsConfig,
  appendOrderToGoogleSheet,
  appendLoginToGoogleSheet,
} from './services/googleSheetsService';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);

  // User Accounts
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [isUserAuthOpen, setIsUserAuthOpen] = useState(false);

  // Admin accounts & Banner ads
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [bannerAds, setBannerAds] = useState<BannerAd[]>([
    {
      id: 'ad-1',
      title: 'Mega Tech Festival — Extra 15% Off with bKash',
      imageUrl:
        'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200',
      targetUrl: '',
      isActive: false,
    },
  ]);

  // Signature obsidian-emerald dark theme by default (persisted to localStorage)
  const [isDarkTheme, setIsDarkTheme] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('bozro_buy_theme');
      if (saved === 'light') return false;
      if (saved === 'dark') return true;
    } catch {
      // ignore storage errors
    }
    return true;
  });

  const getInitialSiteSettings = () => {
    try {
      const saved = localStorage.getItem('bozro_buy_site_settings');
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore JSON parse error
    }
    return null;
  };
  const cachedInitialSettings = getInitialSiteSettings();

  const [contactPhone, setContactPhone] = useState(
    cachedInitialSettings?.contactPhone || '+880 1888-999888'
  );
  const [contactEmail, setContactEmail] = useState(
    cachedInitialSettings?.contactEmail || 'support@bozrobuy.com'
  );
  const [contactLocation, setContactLocation] = useState(
    cachedInitialSettings?.contactLocation || 'Gulshan-2, Dhaka-1212, Bangladesh'
  );
  const [whatsappUrl, setWhatsappUrl] = useState(
    cachedInitialSettings?.whatsappUrl || 'https://wa.me/8801888999888'
  );
  const [facebookUrl, setFacebookUrl] = useState(
    cachedInitialSettings?.facebookUrl || 'https://facebook.com/bozrobuy'
  );
  const [instagramUrl, setInstagramUrl] = useState(
    cachedInitialSettings?.instagramUrl || 'https://instagram.com/bozrobuy'
  );

  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductForModal, setSelectedProductForModal] =
    useState<Product | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Load products, orders, admin users, ads, and site settings from Firestore
  useEffect(() => {
    async function loadFirebaseData() {
      try {
        const prodSnap = await getDocs(collection(db, 'products'));
        if (!prodSnap.empty) {
          const loadedProducts: Product[] = [];
          prodSnap.forEach((docSnap) => {
            loadedProducts.push(docSnap.data() as Product);
          });
          setProducts(loadedProducts);
        } else {
          for (const p of INITIAL_PRODUCTS) {
            await setDoc(doc(db, 'products', p.id), p);
          }
        }

        const orderSnap = await getDocs(collection(db, 'orders'));
        if (!orderSnap.empty) {
          const loadedOrders: Order[] = [];
          orderSnap.forEach((docSnap) => {
            loadedOrders.push(docSnap.data() as Order);
          });
          setOrders(loadedOrders);
        }

        const adminSnap = await getDocs(collection(db, 'adminUsers'));
        if (!adminSnap.empty) {
          const loadedAdmins: AdminUser[] = [];
          adminSnap.forEach((docSnap) => {
            loadedAdmins.push(docSnap.data() as AdminUser);
          });
          setAdminUsers(loadedAdmins);
        }

        const adsSnap = await getDocs(collection(db, 'bannerAds'));
        if (!adsSnap.empty) {
          const loadedAds: BannerAd[] = [];
          adsSnap.forEach((docSnap) => {
            loadedAds.push(docSnap.data() as BannerAd);
          });
          setBannerAds(loadedAds);
        }

        const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
        if (settingsSnap.exists()) {
          const s = settingsSnap.data();
          if (s.contactPhone) setContactPhone(s.contactPhone);
          if (s.contactEmail) setContactEmail(s.contactEmail);
          if (s.contactLocation) setContactLocation(s.contactLocation);
          if (s.whatsappUrl) setWhatsappUrl(s.whatsappUrl);
          if (s.facebookUrl) setFacebookUrl(s.facebookUrl);
          if (s.instagramUrl) setInstagramUrl(s.instagramUrl);
          try {
            localStorage.setItem('bozro_buy_site_settings', JSON.stringify(s));
          } catch {
            // ignore storage errors
          }
        }
      } catch (err) {
        console.warn('Notice: Firestore initial data loading / offline state:', err);
      }
    }
    loadFirebaseData();
  }, []);

  useEffect(() => {
    if (currentUser && currentUser.cart) {
      setCart(currentUser.cart);
    }
  }, [currentUser]);

  useEffect(() => {
    async function saveUserCart() {
      if (currentUser) {
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), { cart });
        } catch {
          try {
            await setDoc(
              doc(db, 'users', currentUser.uid),
              { ...currentUser, cart },
              { merge: true }
            );
          } catch (e) {
            console.error('Error saving user cart:', e);
          }
        }
      }
    }
    saveUserCart();
  }, [cart, currentUser]);

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkTheme) {
      root.classList.add('dark');
      root.classList.remove('theme-light');
    } else {
      root.classList.remove('dark');
      root.classList.add('theme-light');
    }
    try {
      localStorage.setItem('bozro_buy_theme', isDarkTheme ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [isDarkTheme]);

  const handleToggleDarkTheme = () => {
    setIsDarkTheme((prev) => !prev);
  };

  // Product CRUD handlers with Firestore sync
  const handleAddProduct = async (
    productData: Omit<Product, 'id' | 'createdAt'>
  ) => {
    const id = 'prod-' + Date.now();
    const newProduct: Product = {
      ...productData,
      id,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setProducts([newProduct, ...products]);
    try {
      await setDoc(doc(db, 'products', id), newProduct);
    } catch (err) {
      console.error('Error saving product:', err);
    }
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    setProducts(
      products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
    try {
      await updateDoc(doc(db, 'products', updatedProduct.id), {
        ...updatedProduct,
      });
    } catch (err) {
      console.error('Error updating product:', err);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    setProducts(products.filter((p) => p.id !== id));
    try {
      await deleteDoc(doc(db, 'products', id));
    } catch (err) {
      console.error('Error deleting product:', err);
    }
  };

  const handleAddAdminUser = async (newAdmin: AdminUser) => {
    setAdminUsers([...adminUsers, newAdmin]);
    try {
      await setDoc(doc(db, 'adminUsers', newAdmin.userId), newAdmin);
    } catch (err) {
      console.error('Error saving admin user:', err);
    }
  };

  const handleDeleteAdminUser = async (userId: string) => {
    setAdminUsers(adminUsers.filter((u) => u.userId !== userId));
    try {
      await deleteDoc(doc(db, 'adminUsers', userId));
    } catch (err) {
      console.error('Error deleting admin user:', err);
    }
  };

  const handleSaveBannerAd = async (newAd: BannerAd) => {
    setBannerAds([newAd, ...bannerAds]);
    try {
      await setDoc(doc(db, 'bannerAds', newAd.id), newAd);
    } catch (err) {
      console.error('Error saving banner ad to Firestore:', err);
    }
  };

  const handleUpdateBannerAd = async (updatedAd: BannerAd) => {
    setBannerAds(
      bannerAds.map((ad) => (ad.id === updatedAd.id ? updatedAd : ad))
    );
    try {
      await setDoc(doc(db, 'bannerAds', updatedAd.id), updatedAd, {
        merge: true,
      });
    } catch (err) {
      console.error('Error updating banner ad in Firestore:', err);
    }
  };

  const handleDeleteBannerAd = async (id: string) => {
    setBannerAds(bannerAds.filter((ad) => ad.id !== id));
    try {
      await deleteDoc(doc(db, 'bannerAds', id));
    } catch (err) {
      console.error('Error deleting banner ad from Firestore:', err);
    }
  };

  const handleSaveSiteSettings = async (newSettings: {
    contactPhone: string;
    contactEmail: string;
    contactLocation: string;
    whatsappUrl: string;
    facebookUrl: string;
    instagramUrl: string;
  }) => {
    setContactPhone(newSettings.contactPhone);
    setContactEmail(newSettings.contactEmail);
    setContactLocation(newSettings.contactLocation);
    setWhatsappUrl(newSettings.whatsappUrl);
    setFacebookUrl(newSettings.facebookUrl);
    setInstagramUrl(newSettings.instagramUrl);

    try {
      localStorage.setItem(
        'bozro_buy_site_settings',
        JSON.stringify(newSettings)
      );
    } catch (e) {
      console.warn('localStorage cache write warning:', e);
    }

    try {
      await setDoc(doc(db, 'settings', 'site'), newSettings, { merge: true });
    } catch (err) {
      console.error('Error saving site settings to Firestore:', err);
    }
  };

  // Cart actions
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
    setIsCartOpen(true);
  };

  const handleBuyNow = (product: Product) => {
    if (product.buyNowUrl && product.buyNowUrl.trim() !== '') {
      window.open(product.buyNowUrl, '_blank');
      return;
    }
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [{ product, quantity: 1 }];
    });
    setIsCheckoutOpen(true);
  };

  const handleUpdateQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const handleRemoveItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleOrderPlaced = async (newOrder: Order) => {
    setOrders([newOrder, ...orders]);
    setCart([]);
    try {
      await setDoc(doc(db, 'orders', newOrder.id), newOrder);
    } catch (err) {
      console.error('Error saving order:', err);
    }

    try {
      const token = getCachedAccessToken();
      const config = await loadGoogleSheetsConfig();
      if (token && config?.spreadsheetId) {
        await appendOrderToGoogleSheet(token, config.spreadsheetId, newOrder);
      }
    } catch (sheetErr) {
      console.warn('Google Sheet auto-append order warning:', sheetErr);
    }
  };

  const handleUserLoginEvent = async (user: UserAccount, method: string) => {
    try {
      const token = getCachedAccessToken();
      const config = await loadGoogleSheetsConfig();
      if (token && config?.spreadsheetId) {
        await appendLoginToGoogleSheet(
          token,
          config.spreadsheetId,
          user,
          method
        );
      }
    } catch (sheetErr) {
      console.warn('Google Sheet auto-append login warning:', sheetErr);
    }
  };

  const handleUpdateOrderStatus = async (
    orderId: string,
    status: Order['status']
  ) => {
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status } : o)));
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  const featuredProduct = products[0] || INITIAL_PRODUCTS[0];
  const featuredGridProducts = products.filter((p) => p.isFeatured).slice(0, 4);

  return (
    <div
      className={`min-h-screen font-sans flex flex-col justify-between relative overflow-x-clip noise-overlay pb-24 md:pb-0 transition-colors duration-300 ${
        isDarkTheme ? 'dark text-[#eef5f0]' : 'theme-light text-[#0b2217]'
      }`}
    >
      {/* Top Scroll Progress Bar */}
      <ScrollProgressBar />

      {/* Smooth Mouse-Tracking Ambient Emerald Glow */}
      <CursorAmbientGlow />

      <div>
        <Navbar
          activePage={activePage}
          setActivePage={setActivePage}
          cart={cart}
          setIsCartOpen={setIsCartOpen}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          products={products}
          onSelectProduct={(p) => setSelectedProductForModal(p)}
          isDarkTheme={isDarkTheme}
          onToggleDarkTheme={handleToggleDarkTheme}
          setIsUserAuthOpen={setIsUserAuthOpen}
          currentUser={currentUser}
        />

        {/* Active Banner Ads */}
        {activePage === 'home' &&
          bannerAds
            .filter((a) => a.isActive)
            .map((ad) => (
              <div
                key={ad.id}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 relative z-10"
              >
                <div
                  onClick={() => ad.targetUrl && window.open(ad.targetUrl, '_blank')}
                  className={`relative rounded-[26px] overflow-hidden liquid-glass p-6 sm:p-8 flex items-center justify-between text-white group ${
                    ad.targetUrl ? 'cursor-pointer hover:border-[#c6f362]/45' : ''
                  }`}
                >
                  <div className="absolute inset-0 z-0">
                    <img
                      src={ad.imageUrl}
                      alt={ad.title}
                      className="w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#06120c] via-[#0a2116]/85 to-transparent" />
                  </div>
                  <div className="relative z-10 max-w-xl space-y-2">
                    <span className="bg-[#c6f362] text-[#07150e] text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-wider">
                      Special Announcement
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white">
                      {ad.title}
                    </h3>
                    {ad.targetUrl && (
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#c6f362] group-hover:underline">
                        Explore Offer <ExternalLink className="w-3.5 h-3.5" />
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

        {/* Main Content Router */}
        {activePage === 'home' && (
          <main className="relative z-10">
            <Hero
              setActivePage={setActivePage}
              featuredProduct={featuredProduct}
              onSelectProduct={(p) => setSelectedProductForModal(p)}
              products={products}
            />

            <CategoryGrid
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              setActivePage={setActivePage}
            />

            {/* Featured Liquid-Glass Showcase Grid */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-16">
              <RevealOnScroll className="flex items-center justify-between gap-4 mb-10">
                <div className="flex items-center gap-4 flex-1">
                  <h2 className="text-2xl sm:text-3xl font-black text-[#0b2217] dark:text-white tracking-tight whitespace-nowrap">
                    Featured Gadgets
                  </h2>
                  <div className="hidden sm:block h-px flex-1 bg-gradient-to-r from-[#5a8f1b]/40 via-[#0b2217]/10 dark:from-[#c6f362]/45 dark:via-white/10 to-transparent" />
                </div>

                <button
                  onClick={() => setActivePage('shop')}
                  className="flex items-center gap-2.5 text-xs sm:text-sm font-bold text-[#1e3d2d] hover:text-[#3d7012] dark:text-[#dce8e0] dark:hover:text-[#c6f362] transition-colors group shrink-0 cursor-pointer"
                >
                  <span className="hidden sm:inline">View All Products</span>
                  <span className="w-7 h-7 rounded-full bg-[#c6f362] text-[#07150e] flex items-center justify-center group-hover:translate-x-1 transition-transform shadow-[0_0_16px_rgba(198,243,98,0.45)]">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </button>
              </RevealOnScroll>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
                {featuredGridProducts.map((product, idx) => (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, y: 26 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.12 }}
                    transition={{
                      duration: 0.55,
                      delay: idx * 0.08,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                  >
                    <ProductCard
                      product={product}
                      onAddToCart={handleAddToCart}
                      onBuyNow={handleBuyNow}
                      onSelectProduct={(p) => setSelectedProductForModal(p)}
                    />
                  </motion.div>
                ))}
              </div>
            </section>

            <SpecialOfferBanner setActivePage={setActivePage} />
            <WhyChooseUs />
          </main>
        )}

        {activePage === 'shop' && (
          <ProductList
            products={products}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
            onSelectProduct={(p) => setSelectedProductForModal(p)}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />
        )}

        {activePage === 'categories' && (
          <CategoryGrid
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            setActivePage={setActivePage}
          />
        )}

        {activePage === 'deals' && (
          <div className="py-8 relative z-10">
            <SpecialOfferBanner setActivePage={setActivePage} />
            <ProductList
              products={products.filter(
                (p) => p.originalPrice && p.originalPrice > p.price
              )}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              onAddToCart={handleAddToCart}
              onBuyNow={handleBuyNow}
              onSelectProduct={(p) => setSelectedProductForModal(p)}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
            />
          </div>
        )}

        {activePage === 'admin' && (
          <AdminManagerModal
            products={products}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            setActivePage={setActivePage}
            contactPhone={contactPhone}
            contactEmail={contactEmail}
            contactLocation={contactLocation}
            whatsappUrl={whatsappUrl}
            facebookUrl={facebookUrl}
            instagramUrl={instagramUrl}
            onSaveSiteSettings={handleSaveSiteSettings}
            adminUsers={adminUsers}
            onAddAdminUser={handleAddAdminUser}
            onDeleteAdminUser={handleDeleteAdminUser}
            bannerAds={bannerAds}
            onSaveBannerAd={handleSaveBannerAd}
            onUpdateBannerAd={handleUpdateBannerAd}
            onDeleteBannerAd={handleDeleteBannerAd}
          />
        )}

        {['about', 'contact', 'policy', 'terms', 'shipping'].includes(
          activePage
        ) && (
          <InfoPagesModal
            activePage={activePage}
            setActivePage={setActivePage}
            contactPhone={contactPhone}
            contactEmail={contactEmail}
            contactLocation={contactLocation}
          />
        )}
      </div>

      <Footer
        setActivePage={setActivePage}
        contactPhone={contactPhone}
        contactEmail={contactEmail}
        contactLocation={contactLocation}
        whatsappUrl={whatsappUrl}
        facebookUrl={facebookUrl}
        instagramUrl={instagramUrl}
      />

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onOrderPlaced={handleOrderPlaced}
      />

      <ProductDetailModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      <UserAuthModal
        isOpen={isUserAuthOpen}
        onClose={() => setIsUserAuthOpen(false)}
        currentUser={currentUser}
        setCurrentUser={setCurrentUser}
        onLoginEvent={handleUserLoginEvent}
      />
    </div>
  );
}
