import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { CategoryGrid } from './components/CategoryGrid';
import { ProductList } from './components/ProductList';
import { SpecialOfferBanner } from './components/SpecialOfferBanner';
import { WhyChooseUs } from './components/WhyChooseUs';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { ProductDetailModal } from './components/ProductDetailModal';
import { AdminManagerModal } from './components/AdminManagerModal';
import { InfoPagesModal } from './components/InfoPagesModal';
import { Footer } from './components/Footer';
import { UserAuthModal } from './components/UserAuthModal';
import { INITIAL_PRODUCTS } from './data/products';
import { ActivePage, CartItem, Order, Product, AdminUser, BannerAd, UserAccount } from './types';
import { ShoppingBag, X, ExternalLink } from 'lucide-react';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, deleteDoc, updateDoc, getDoc, onSnapshot } from 'firebase/firestore';
import { cleanFirestoreData } from './utils/firestoreHelper';
import {
  getCachedAccessToken,
  loadGoogleSheetsConfig,
  appendOrderToGoogleSheet,
  appendLoginToGoogleSheet,
  initGoogleAuth,
} from './services/googleSheetsService';

export default function App() {
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  
  // User Accounts with localStorage persistence
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('bozro_buy_current_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && parsed.cart) {
          setCart(parsed.cart);
        }
        return parsed;
      }
    } catch {
      // ignore
    }
    return null;
  });

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('bozro_buy_current_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('bozro_buy_current_user');
      }
    } catch {
      // ignore
    }
  }, [currentUser]);

  const [isUserAuthOpen, setIsUserAuthOpen] = useState(false);

  const [adminUsers, setAdminUsers] = useState<AdminUser[]>([]);
  const [users, setUsers] = useState<UserAccount[]>([]);
  const [bannerAds, setBannerAds] = useState<BannerAd[]>([
    {
      id: 'ad-1',
      title: 'Mega Tech Festival - Extra 15% Off with bKash',
      imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200',
      targetUrl: '',
      isActive: true,
    },
  ]);

  // Dark Theme state
  const [isDarkTheme, setIsDarkTheme] = useState(false);
  
  // Dynamic Contact info & Socials with localStorage fallback for persistent settings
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

  const [contactPhone, setContactPhone] = useState(cachedInitialSettings?.contactPhone || '+880 1888-999888');
  const [contactEmail, setContactEmail] = useState(cachedInitialSettings?.contactEmail || 'support@bozrobuy.com');
  const [contactLocation, setContactLocation] = useState(cachedInitialSettings?.contactLocation || 'Gulshan-2, Dhaka-1212, Bangladesh');
  const [whatsappUrl, setWhatsappUrl] = useState(cachedInitialSettings?.whatsappUrl || 'https://wa.me/8801888999888');
  const [facebookUrl, setFacebookUrl] = useState(cachedInitialSettings?.facebookUrl || 'https://facebook.com/bozrobuy');
  const [instagramUrl, setInstagramUrl] = useState(cachedInitialSettings?.instagramUrl || 'https://instagram.com/bozrobuy');

  const [selectedCategory, setSelectedCategory] = useState<string>('All Products');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedProductForModal, setSelectedProductForModal] = useState<Product | null>(null);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  // Load products, orders, admin users, ads, and site settings from Firestore on mount & live sync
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

        const userSnap = await getDocs(collection(db, 'users'));
        if (!userSnap.empty) {
          const loadedUsers: UserAccount[] = [];
          userSnap.forEach((docSnap) => {
            loadedUsers.push(docSnap.data() as UserAccount);
          });
          setUsers(loadedUsers);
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
            // ignore localStorage quota/write errors
          }
        }
      } catch (err) {
        console.warn('Notice: Firestore initial data loading / offline state:', err);
      }
    }
    loadFirebaseData();

    // Real-time synchronization for products and settings across devices
    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (!snapshot.empty) {
        const loadedProducts: Product[] = [];
        snapshot.forEach((docSnap) => {
          loadedProducts.push(docSnap.data() as Product);
        });
        setProducts(loadedProducts);
      }
    }, (err) => {
      console.warn('Products live sync warning:', err);
    });

    const unsubSettings = onSnapshot(doc(db, 'settings', 'site'), (docSnap) => {
      if (docSnap.exists()) {
        const s = docSnap.data();
        if (s.contactPhone) setContactPhone(s.contactPhone);
        if (s.contactEmail) setContactEmail(s.contactEmail);
        if (s.contactLocation) setContactLocation(s.contactLocation);
        if (s.whatsappUrl) setWhatsappUrl(s.whatsappUrl);
        if (s.facebookUrl) setFacebookUrl(s.facebookUrl);
        if (s.instagramUrl) setInstagramUrl(s.instagramUrl);
      }
    }, (err) => {
      console.warn('Settings live sync warning:', err);
    });

    return () => {
      unsubProducts();
      unsubSettings();
    };
  }, []);

  // When currentUser logs in, load their cart from Firestore
  useEffect(() => {
    if (currentUser && currentUser.cart) {
      setCart(currentUser.cart);
    }
  }, [currentUser]);

  // When cart changes and user is logged in, save cart to Firestore user doc
  useEffect(() => {
    async function saveUserCart() {
      if (currentUser) {
        try {
          await updateDoc(doc(db, 'users', currentUser.uid), cleanFirestoreData({ cart }));
        } catch (err) {
          // If doc doesn't exist yet, setDoc
          try {
            await setDoc(doc(db, 'users', currentUser.uid), cleanFirestoreData({ ...currentUser, cart }), { merge: true });
          } catch (e) {
            console.error('Error saving user cart:', e);
          }
        }
      }
    }
    saveUserCart();
  }, [cart, currentUser]);

  const handleToggleDarkTheme = () => {
    setIsDarkTheme(!isDarkTheme);
  };

  // Product CRUD handlers with Firestore sync
  const handleAddProduct = async (productData: Omit<Product, 'id' | 'createdAt'>) => {
    const id = 'prod-' + Date.now();
    const newProduct: Product = {
      ...productData,
      id,
      createdAt: new Date().toISOString().split('T')[0],
    };

    setProducts([newProduct, ...products]);
    try {
      await setDoc(doc(db, 'products', id), cleanFirestoreData(newProduct));
    } catch (err) {
      console.error('Error saving product:', err);
    }
  };

  const handleUpdateProduct = async (updatedProduct: Product) => {
    setProducts(products.map((p) => (p.id === updatedProduct.id ? updatedProduct : p)));
    try {
      await setDoc(doc(db, 'products', updatedProduct.id), cleanFirestoreData(updatedProduct), { merge: true });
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
      await setDoc(doc(db, 'adminUsers', newAdmin.userId), cleanFirestoreData(newAdmin));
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

  const handleUpdateUser = async (updatedUser: UserAccount) => {
    setUsers(users.map((u) => (u.uid === updatedUser.uid ? updatedUser : u)));
    try {
      await setDoc(doc(db, 'users', updatedUser.uid), cleanFirestoreData(updatedUser), { merge: true });
    } catch (err) {
      console.error('Error updating user:', err);
    }
  };

  const handleDeleteUser = async (uid: string) => {
    setUsers(users.filter((u) => u.uid !== uid));
    try {
      await deleteDoc(doc(db, 'users', uid));
    } catch (err) {
      console.error('Error deleting user:', err);
    }
  };

  const handleSaveBannerAd = async (newAd: BannerAd) => {
    setBannerAds([newAd, ...bannerAds]);
    try {
      await setDoc(doc(db, 'bannerAds', newAd.id), cleanFirestoreData(newAd));
    } catch (err) {
      console.error('Error saving banner ad to Firestore:', err);
    }
  };

  const handleUpdateBannerAd = async (updatedAd: BannerAd) => {
    setBannerAds(bannerAds.map((ad) => (ad.id === updatedAd.id ? updatedAd : ad)));
    try {
      await setDoc(doc(db, 'bannerAds', updatedAd.id), cleanFirestoreData(updatedAd), { merge: true });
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
    // 1. Update React state immediately
    setContactPhone(newSettings.contactPhone);
    setContactEmail(newSettings.contactEmail);
    setContactLocation(newSettings.contactLocation);
    setWhatsappUrl(newSettings.whatsappUrl);
    setFacebookUrl(newSettings.facebookUrl);
    setInstagramUrl(newSettings.instagramUrl);

    // 2. Persist to localStorage immediately
    try {
      localStorage.setItem('bozro_buy_site_settings', JSON.stringify(newSettings));
    } catch (e) {
      console.warn('localStorage cache write warning:', e);
    }

    // 3. Persist to Firestore settings/site document
    try {
      await setDoc(doc(db, 'settings', 'site'), cleanFirestoreData(newSettings), { merge: true });
    } catch (err) {
      console.error('Error saving site settings to Firestore:', err);
      // State and local storage remain safely saved
    }
  };

  // Cart actions
  const handleAddToCart = (product: Product) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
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
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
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
      await setDoc(doc(db, 'orders', newOrder.id), cleanFirestoreData(newOrder));
    } catch (err) {
      console.error('Error saving order:', err);
    }

    // Auto-sync order to Google Sheet 'order list' if authorized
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
        await appendLoginToGoogleSheet(token, config.spreadsheetId, user, method);
      }
    } catch (sheetErr) {
      console.warn('Google Sheet auto-append login warning:', sheetErr);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order['status']) => {
    setOrders(orders.map((o) => (o.id === orderId ? { ...o, status } : o)));
    try {
      await updateDoc(doc(db, 'orders', orderId), { status });
    } catch (err) {
      console.error('Error updating order status:', err);
    }
  };

  const featuredProduct = products[0] || INITIAL_PRODUCTS[0];

  return (
    <div className={`min-h-screen font-sans selection:bg-indigo-500 selection:text-white flex flex-col justify-between relative overflow-x-hidden ${
      isDarkTheme ? 'dark bg-slate-950 text-slate-100' : 'bg-gradient-to-br from-[#f8fafc] via-[#f1f5f9] to-[#fce7f3]/40 text-slate-900'
    }`}>
      {/* Ambient glowing pastel background orbs */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-300/20 dark:bg-indigo-900/10 rounded-full blur-3xl pointer-events-none -z-10 animate-glow" />
      <div className="absolute top-1/3 right-10 w-[450px] h-[450px] bg-pink-300/20 dark:bg-purple-900/10 rounded-full blur-3xl pointer-events-none -z-10 animate-glow" style={{ animationDelay: '2s' }} />
      <div className="absolute bottom-1/4 left-10 w-[550px] h-[550px] bg-purple-300/15 dark:bg-blue-900/10 rounded-full blur-3xl pointer-events-none -z-10 animate-glow" style={{ animationDelay: '4s' }} />

      <div className={isDarkTheme ? 'bg-slate-950 text-slate-100' : ''}>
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

        {/* Banner Ads Display */}
        {activePage === 'home' && bannerAds.filter(a => a.isActive).map(ad => (
          <div key={ad.id} className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
            <div 
              onClick={() => ad.targetUrl && window.open(ad.targetUrl, '_blank')}
              className={`relative rounded-3xl overflow-hidden shadow-xl p-6 sm:p-8 flex items-center justify-between text-white cursor-pointer group ${
                ad.targetUrl ? 'hover:scale-[1.01] transition-transform' : ''
              }`}
            >
              <div className="absolute inset-0 z-0">
                <img src={ad.imageUrl} alt={ad.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                <div className="absolute inset-0 bg-gradient-to-r from-slate-950/90 via-indigo-950/80 to-transparent" />
              </div>
              <div className="relative z-10 max-w-xl space-y-2">
                <span className="bg-pink-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider">
                  Special Announcement
                </span>
                <h3 className="text-xl sm:text-2xl font-black">{ad.title}</h3>
                {ad.targetUrl && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-300 group-hover:underline">
                    Explore Offer <ExternalLink className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}

        {/* Main Content Router */}
        {activePage === 'home' && (
          <main>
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

            {/* Featured Section */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className={`text-3xl font-black tracking-tight ${isDarkTheme ? 'text-white' : 'text-slate-900'}`}>
                    Featured Tech & Gadgets
                  </h2>
                  <p className={`mt-1 text-sm ${isDarkTheme ? 'text-slate-400' : 'text-slate-600'}`}>
                    Hand-picked premium technology with top ratings in BDT.
                  </p>
                </div>
                <button
                  onClick={() => setActivePage('shop')}
                  className="px-5 py-2.5 rounded-2xl bg-indigo-50 text-indigo-600 font-bold text-sm hover:bg-indigo-100 transition-colors"
                >
                  View All Products →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {products.filter((p) => p.isFeatured).slice(0, 4).map((product) => (
                  <div key={product.id} className={`group rounded-3xl border shadow-sm hover:shadow-2xl transition-all duration-300 flex flex-col overflow-hidden relative ${
                    isDarkTheme ? 'bg-slate-900 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-900'
                  }`}>
                    <div className="absolute top-4 left-4 z-10">
                      <span className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[11px] font-black px-3 py-1 rounded-full shadow-md">
                        FEATURED
                      </span>
                    </div>

                    <div
                      onClick={() => setSelectedProductForModal(product)}
                      className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                    >
                      <img
                        src={product.imageUrl}
                        alt={product.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-xs text-slate-400 font-medium mb-1">{product.category}</p>
                        <h3
                          onClick={() => setSelectedProductForModal(product)}
                          className={`text-lg font-bold cursor-pointer transition-colors line-clamp-1 ${
                            isDarkTheme ? 'text-white hover:text-indigo-400' : 'text-slate-900 hover:text-indigo-600'
                          }`}
                        >
                          {product.name}
                        </h3>
                      </div>

                      <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                        <span className={`text-xl font-black ${isDarkTheme ? 'text-white' : 'text-slate-900'}`}>
                          ৳{product.price.toLocaleString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleAddToCart(product)}
                            className="px-3 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md hover:bg-indigo-700 transition-colors"
                          >
                            Add to Cart
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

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
          <div className="py-12">
            <SpecialOfferBanner setActivePage={setActivePage} />
            <ProductList
              products={products.filter((p) => p.originalPrice && p.originalPrice > p.price)}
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
            users={users}
            onUpdateUser={handleUpdateUser}
            onDeleteUser={handleDeleteUser}
          />
        )}

        {['about', 'contact', 'policy', 'terms', 'shipping'].includes(activePage) && (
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

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onProceedToCheckout={() => setIsCheckoutOpen(true)}
      />

      {/* Checkout Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cart={cart}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={selectedProductForModal}
        onClose={() => setSelectedProductForModal(null)}
        onAddToCart={handleAddToCart}
        onBuyNow={handleBuyNow}
      />

      {/* User Auth Modal */}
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
