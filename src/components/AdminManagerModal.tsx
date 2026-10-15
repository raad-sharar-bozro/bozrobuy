import React, { useState, useEffect, useRef } from 'react';
import { Plus, Trash2, Edit2, ShieldAlert, Package, CheckCircle2, ArrowLeft, Lock, Unlock, Save, Settings, Users, Link as LinkIcon, Megaphone, Download, Upload, MapPin, FileSpreadsheet, ExternalLink, RefreshCw, Check, AlertCircle, LogOut, Loader2 } from 'lucide-react';
import { Product, Order, AdminUser, BannerAd, ActivePage, UserAccount } from '../types';
import { CATEGORIES } from '../data/products';
import {
  GoogleSheetsConfig,
  loadGoogleSheetsConfig,
  saveGoogleSheetsConfig,
  signInWithGoogle,
  signOutGoogle,
  getCachedAccessToken,
  getCachedGoogleUser,
  createBozroBuySpreadsheet,
  syncAllOrdersToGoogleSheet,
  DEFAULT_ADMIN_GOOGLE_EMAIL,
} from '../services/googleSheetsService';

interface AdminManagerModalProps {
  products: Product[];
  onAddProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: Order['status']) => void;
  setActivePage: (page: ActivePage) => void;
  contactPhone: string;
  contactEmail: string;
  contactLocation: string;
  whatsappUrl: string;
  facebookUrl: string;
  instagramUrl: string;
  onSaveSiteSettings: (settings: {
    contactPhone: string;
    contactEmail: string;
    contactLocation: string;
    whatsappUrl: string;
    facebookUrl: string;
    instagramUrl: string;
  }) => Promise<void> | void;
  adminUsers: AdminUser[];
  onAddAdminUser: (admin: AdminUser) => void;
  onDeleteAdminUser: (userId: string) => void;
  bannerAds: BannerAd[];
  onSaveBannerAd: (ad: BannerAd) => void;
  onUpdateBannerAd: (ad: BannerAd) => void;
  onDeleteBannerAd: (id: string) => void;
  users: UserAccount[];
  onUpdateUser: (user: UserAccount) => void;
  onDeleteUser: (uid: string) => void;
}

export const AdminManagerModal: React.FC<AdminManagerModalProps> = ({
  products,
  onAddProduct,
  onUpdateProduct,
  onDeleteProduct,
  orders,
  onUpdateOrderStatus,
  setActivePage,
  contactPhone,
  contactEmail,
  contactLocation,
  whatsappUrl,
  facebookUrl,
  instagramUrl,
  onSaveSiteSettings,
  adminUsers,
  onAddAdminUser,
  onDeleteAdminUser,
  bannerAds,
  onSaveBannerAd,
  onUpdateBannerAd,
  onDeleteBannerAd,
  users,
  onUpdateUser,
  onDeleteUser,
}) => {
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [userIdInput, setUserIdInput] = useState('');
  const [pinInput, setPinInput] = useState('');
  const [loginError, setLoginError] = useState(false);
  const [isUnlocking, setIsUnlocking] = useState(false);

  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'sheets' | 'settings' | 'admins' | 'ads' | 'users'>('products');
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Google Sheets state
  const [sheetsConfig, setSheetsConfig] = useState<GoogleSheetsConfig | null>(null);
  const [googleUserEmail, setGoogleUserEmail] = useState<string | null>(null);
  const [isConnectingGoogle, setIsConnectingGoogle] = useState(false);
  const [isCreatingSheet, setIsCreatingSheet] = useState(false);
  const [isSyncingOrders, setIsSyncingOrders] = useState(false);
  const [syncStatusMsg, setSyncStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [confirmSyncModalOpen, setConfirmSyncModalOpen] = useState(false);
  const [customSheetIdInput, setCustomSheetIdInput] = useState('');
  const [isSavingCustomSheet, setIsSavingCustomSheet] = useState(false);

  // Form state for add/edit product
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[1]);
  const [price, setPrice] = useState('');
  const [originalPrice, setOriginalPrice] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [stock, setStock] = useState('20');
  const [buyNowUrl, setBuyNowUrl] = useState('');

  // Ad edit state
  const [editingAd, setEditingAd] = useState<BannerAd | null>(null);
  const [isAddingAd, setIsAddingAd] = useState(false);
  const [adTitle, setAdTitle] = useState('');
  const [adImage, setAdImage] = useState('');
  const [adTarget, setAdTarget] = useState('');

  // Settings form state
  const [phoneInput, setPhoneInput] = useState(contactPhone);
  const [emailInput, setEmailInput] = useState(contactEmail);
  const [locationInput, setLocationInput] = useState(contactLocation);
  const [whatsappInput, setWhatsappInput] = useState(whatsappUrl);
  const [facebookInput, setFacebookInput] = useState(facebookUrl);
  const [instagramInput, setInstagramInput] = useState(instagramUrl);
  const [settingsSaved, setSettingsSaved] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  const isSettingsDirty = useRef(false);

  useEffect(() => {
    // Only update from parent props if user hasn't started typing changes
    if (!isSettingsDirty.current) {
      setPhoneInput(contactPhone);
      setEmailInput(contactEmail);
      setLocationInput(contactLocation);
      setWhatsappInput(whatsappUrl);
      setFacebookInput(facebookUrl);
      setInstagramInput(instagramUrl);
    }
  }, [contactPhone, contactEmail, contactLocation, whatsappUrl, facebookUrl, instagramUrl]);

  useEffect(() => {
    loadGoogleSheetsConfig().then((cfg) => {
      if (cfg) {
        setSheetsConfig(cfg);
        setCustomSheetIdInput(cfg.spreadsheetId);
      }
    });
    const gUser = getCachedGoogleUser();
    if (gUser?.email) {
      setGoogleUserEmail(gUser.email);
    }
  }, []);

  const handleConnectGoogle = async (targetEmail: string = DEFAULT_ADMIN_GOOGLE_EMAIL) => {
    setIsConnectingGoogle(true);
    setSyncStatusMsg(null);
    try {
      const { user, accessToken } = await signInWithGoogle(targetEmail);
      setGoogleUserEmail(user.email || targetEmail);
      // If we don't have a spreadsheet yet, automatically create one!
      let currentCfg = sheetsConfig;
      if (!currentCfg?.spreadsheetId) {
        setIsCreatingSheet(true);
        currentCfg = await createBozroBuySpreadsheet(accessToken, user.email || targetEmail);
        setSheetsConfig(currentCfg);
        setCustomSheetIdInput(currentCfg.spreadsheetId);
        setIsCreatingSheet(false);

        // Auto-sync existing orders right away into the new sheet
        if (orders.length > 0) {
          try {
            await syncAllOrdersToGoogleSheet(accessToken, currentCfg.spreadsheetId, orders);
          } catch (syncErr) {
            console.warn('Initial orders sync warning:', syncErr);
          }
        }

        setSyncStatusMsg({
          type: 'success',
          text: `Google Sheets (2nd Space) successfully bound to ${user.email}! Spreadsheet "${currentCfg.spreadsheetTitle}" created with "order list" and "customer logins" tabs. All orders synced!`,
        });
      } else {
        setSyncStatusMsg({
          type: 'success',
          text: `Google Account (${user.email}) connected as 2nd Space successfully!`,
        });
      }
    } catch (err: any) {
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.message?.includes('popup-closed-by-user') ||
        err?.code === 'auth/cancelled-popup-request'
      ) {
        // User closed or cancelled the popup dialog.
        return;
      }
      console.error('Failed to connect Google Sheets:', err);
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Failed to authenticate with Google. Please allow popups in your browser.',
      });
    } finally {
      setIsConnectingGoogle(false);
      setIsCreatingSheet(false);
    }
  };

  const handleCreateNewSheet = async () => {
    const token = getCachedAccessToken();
    if (!token) {
      await handleConnectGoogle();
      return;
    }
    setIsCreatingSheet(true);
    setSyncStatusMsg(null);
    try {
      const cfg = await createBozroBuySpreadsheet(token, googleUserEmail || 'Admin');
      setSheetsConfig(cfg);
      setCustomSheetIdInput(cfg.spreadsheetId);
      setSyncStatusMsg({
        type: 'success',
        text: `New spreadsheet created successfully: "${cfg.spreadsheetTitle}".`,
      });
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Failed to create spreadsheet.',
      });
    } finally {
      setIsCreatingSheet(false);
    }
  };

  const handleSaveCustomSheetId = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSheetIdInput.trim()) return;
    setIsSavingCustomSheet(true);
    try {
      const id = customSheetIdInput.trim();
      const updatedCfg: GoogleSheetsConfig = {
        spreadsheetId: id,
        spreadsheetUrl: `https://docs.google.com/spreadsheets/d/${id}/edit`,
        spreadsheetTitle: sheetsConfig?.spreadsheetTitle || 'Custom Bozro Buy Google Sheet',
        orderSheetName: 'order list',
        loginSheetName: 'customer logins',
        connectedEmail: googleUserEmail || sheetsConfig?.connectedEmail || 'Admin',
        connectedAt: sheetsConfig?.connectedAt || new Date().toISOString(),
        lastSyncedAt: new Date().toISOString(),
        totalOrdersSynced: sheetsConfig?.totalOrdersSynced || 0,
        totalLoginsSynced: sheetsConfig?.totalLoginsSynced || 0,
      };
      await saveGoogleSheetsConfig(updatedCfg);
      setSheetsConfig(updatedCfg);
      setSyncStatusMsg({
        type: 'success',
        text: 'Custom Google Spreadsheet ID linked successfully!',
      });
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Failed to link custom spreadsheet.',
      });
    } finally {
      setIsSavingCustomSheet(false);
    }
  };

  const handleExecuteSyncOrders = async () => {
    setConfirmSyncModalOpen(false);
    const token = getCachedAccessToken();
    if (!token) {
      alert('Please connect your Google Account first to authorize syncing.');
      await handleConnectGoogle();
      return;
    }
    if (!sheetsConfig?.spreadsheetId) {
      alert('No spreadsheet connected. Please create or link a spreadsheet first.');
      return;
    }

    setIsSyncingOrders(true);
    setSyncStatusMsg(null);
    try {
      const result = await syncAllOrdersToGoogleSheet(token, sheetsConfig.spreadsheetId, orders);
      if (result.success) {
        const updatedCfg = {
          ...sheetsConfig,
          lastSyncedAt: new Date().toISOString(),
          totalOrdersSynced: orders.length,
        };
        await saveGoogleSheetsConfig(updatedCfg);
        setSheetsConfig(updatedCfg);
        setSyncStatusMsg({
          type: 'success',
          text: `Successfully synced all ${result.count} orders to Google Sheet "order list"!`,
        });
      } else {
        setSyncStatusMsg({
          type: 'error',
          text: `Sync error: ${result.error}`,
        });
      }
    } catch (err: any) {
      setSyncStatusMsg({
        type: 'error',
        text: err.message || 'Error executing Google Sheets order sync.',
      });
    } finally {
      setIsSyncingOrders(false);
    }
  };

  const handleDisconnectGoogle = async () => {
    if (confirm('Are you sure you want to disconnect Google Sheets from this browser session?')) {
      await signOutGoogle();
      setGoogleUserEmail(null);
      setSyncStatusMsg({
        type: 'success',
        text: 'Google account disconnected from session.',
      });
    }
  };

  // New admin user state
  const [newAdminId, setNewAdminId] = useState('');
  const [newAdminPin, setNewAdminPin] = useState('');
  const [newAdminName, setNewAdminName] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const isValid =
      (userIdInput === '9320' && pinInput === '880') ||
      adminUsers.some((u) => u.userId === userIdInput && u.pin === pinInput);

    if (isValid) {
      setIsUnlocking(true);
      setTimeout(() => {
        setIsAdminLoggedIn(true);
        setIsUnlocking(false);
      }, 800);
    } else {
      setLoginError(true);
    }
  };

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setName('');
    setDescription('');
    setCategory(CATEGORIES[1]);
    setPrice('');
    setOriginalPrice('');
    setImageUrl('');
    setStock('20');
    setBuyNowUrl('');
    setIsAddingProduct(true);
  };

  const handleOpenEdit = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setDescription(p.description);
    setCategory(p.category);
    setPrice(p.price.toString());
    setOriginalPrice(p.originalPrice ? p.originalPrice.toString() : '');
    setImageUrl(p.imageUrl);
    setStock(p.stock.toString());
    setBuyNowUrl(p.buyNowUrl || '');
    setIsAddingProduct(true);
  };

  // Direct image file upload handler (converts file to Base64)
  const handleImageFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !price || !imageUrl) {
      alert('Please fill in name, price and image URL or uploaded file.');
      return;
    }

    if (editingProduct) {
      onUpdateProduct({
        ...editingProduct,
        name,
        description,
        category,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        imageUrl,
        stock: Number(stock),
        buyNowUrl: buyNowUrl.trim() !== '' ? buyNowUrl : undefined,
      });
    } else {
      onAddProduct({
        name,
        description,
        category,
        price: Number(price),
        originalPrice: originalPrice ? Number(originalPrice) : undefined,
        imageUrl,
        stock: Number(stock),
        buyNowUrl: buyNowUrl.trim() !== '' ? buyNowUrl : undefined,
        isActive: true,
        isFeatured: false,
        specs: { 'Warranty': '1 Year Official', 'Origin': 'Imported' },
      });
    }

    setIsAddingProduct(false);
    setEditingProduct(null);
  };

  const cleanUrl = (input: string, prefix: string = 'https://') => {
    const trimmed = input.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    return `${prefix}${trimmed}`;
  };

  const cleanWhatsApp = (input: string) => {
    const trimmed = input.trim();
    if (!trimmed) return '';
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) return trimmed;
    const cleanDigits = trimmed.replace(/[^0-9]/g, '');
    if (cleanDigits.startsWith('880')) {
      return `https://wa.me/${cleanDigits}`;
    } else if (cleanDigits.startsWith('01')) {
      return `https://wa.me/88${cleanDigits}`;
    }
    return `https://wa.me/${cleanDigits}`;
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingSettings(true);
    setSettingsError(null);
    setSettingsSaved(false);

    try {
      const formattedWhatsapp = whatsappInput ? cleanWhatsApp(whatsappInput) : '';
      const formattedFacebook = facebookInput ? cleanUrl(facebookInput) : '';
      const formattedInstagram = instagramInput ? cleanUrl(instagramInput) : '';

      await onSaveSiteSettings({
        contactPhone: phoneInput.trim(),
        contactEmail: emailInput.trim(),
        contactLocation: locationInput.trim(),
        whatsappUrl: formattedWhatsapp,
        facebookUrl: formattedFacebook,
        instagramUrl: formattedInstagram,
      });

      if (formattedWhatsapp) setWhatsappInput(formattedWhatsapp);
      if (formattedFacebook) setFacebookInput(formattedFacebook);
      if (formattedInstagram) setInstagramInput(formattedInstagram);

      isSettingsDirty.current = false;
      setSettingsSaved(true);
      setTimeout(() => setSettingsSaved(false), 5000);
    } catch (err: any) {
      console.error('Failed to save settings:', err);
      setSettingsError(err?.message || 'Failed to save settings to Firestore.');
    } finally {
      setIsSavingSettings(false);
    }
  };

  const handleCreateAdmin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAdminId || !newAdminPin || !newAdminName) return;
    onAddAdminUser({
      userId: newAdminId,
      pin: newAdminPin,
      name: newAdminName,
    });
    setNewAdminId('');
    setNewAdminPin('');
    setNewAdminName('');
    alert('New admin user created successfully!');
  };

  const handleSaveAd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adTitle || !adImage) return;

    if (editingAd) {
      onUpdateBannerAd({
        ...editingAd,
        title: adTitle,
        imageUrl: adImage,
        targetUrl: adTarget,
      });
      setEditingAd(null);
    } else {
      const newAd: BannerAd = {
        id: 'ad-' + Date.now(),
        title: adTitle,
        imageUrl: adImage,
        targetUrl: adTarget,
        isActive: true,
      };
      onSaveBannerAd(newAd);
    }

    setAdTitle('');
    setAdImage('');
    setAdTarget('');
    setIsAddingAd(false);
  };

  const handleOpenEditAd = (ad: BannerAd) => {
    setEditingAd(ad);
    setAdTitle(ad.title);
    setAdImage(ad.imageUrl);
    setAdTarget(ad.targetUrl);
    setIsAddingAd(true);
  };

  const handleDownloadSourcePackage = () => {
    const dataObj = {
      app: 'Bozro Buy Admin Source Backup',
      version: '2.5.0',
      exportedAt: new Date().toISOString(),
      productsCount: products.length,
      ordersCount: orders.length,
      adminUsersCount: adminUsers.length + 1,
      contactPhone,
      contactEmail,
      contactLocation,
      whatsappUrl,
      facebookUrl,
      instagramUrl,
    };
    const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'bozro-buy-admin-source-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!isAdminLoggedIn) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-3xl p-8 shadow-2xl border border-slate-100 space-y-6 relative overflow-hidden">
          {isUnlocking && (
            <div className="absolute inset-0 bg-indigo-600/95 backdrop-blur-md flex flex-col items-center justify-center text-white z-20 transition-all animate-fadeIn">
              <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center animate-bounce mb-4">
                <Unlock className="w-10 h-10 text-emerald-300" />
              </div>
              <h2 className="text-xl font-black tracking-wider">Access Granted</h2>
              <p className="text-xs text-indigo-200 mt-1">Decrypting secure admin vault...</p>
            </div>
          )}

          <div className="text-center space-y-2">
            <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <Lock className="w-8 h-8" />
            </div>
            <h1 className="text-2xl font-black text-slate-900">Admin Portal</h1>
            <p className="text-xs text-slate-500">Secure management authentication required.</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Admin User ID</label>
              <input
                type="text"
                required
                placeholder="Enter Admin ID"
                value={userIdInput}
                onChange={(e) => setUserIdInput(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Secret PIN</label>
              <input
                type="password"
                required
                placeholder="Enter PIN"
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-bold"
              />
            </div>

            {loginError && (
              <p className="text-xs font-bold text-pink-600 text-center">Incorrect User ID or Secret PIN.</p>
            )}

            <button
              type="submit"
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-xl hover:shadow-indigo-500/30 transition-all"
            >
              Secure Login
            </button>
          </form>

          <div className="text-center pt-2">
            <button
              onClick={() => setActivePage('home')}
              className="text-xs font-semibold text-slate-500 hover:text-indigo-600"
            >
              ← Return to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <button
            onClick={() => setActivePage('home')}
            className="inline-flex items-center gap-2 text-xs font-bold text-indigo-600 mb-2 hover:underline"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Storefront
          </button>
          <h1 className="text-3xl font-black text-slate-900">Admin Control Center</h1>
          <p className="text-sm text-slate-500">Manage products, custom links, banner ads, social links, location, and multi-admin access.</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setActiveTab('products')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'products' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border'
            }`}
          >
            Products ({products.length})
          </button>
          <button
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all ${
              activeTab === 'orders' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border hover:bg-slate-50'
            }`}
          >
            Orders ({orders.length})
          </button>
          <button
            onClick={() => setActiveTab('sheets')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'sheets' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border hover:bg-slate-50'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" /> Google Sheets
          </button>
          <button
            onClick={() => setActiveTab('ads')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'ads' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border'
            }`}
          >
            <Megaphone className="w-3.5 h-3.5" /> Ad Placement ({bannerAds.length})
          </button>
          <button
            onClick={() => setActiveTab('admins')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'admins' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Admins ({adminUsers.length + 1})
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'users' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border'
            }`}
          >
            <Users className="w-3.5 h-3.5" /> Users & Carts ({users.filter(u => !u.isApproved).length > 0 ? `${users.filter(u => !u.isApproved).length} Pending` : users.length})
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all flex items-center gap-1.5 ${
              activeTab === 'settings' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-700 border'
            }`}
          >
            <Settings className="w-3.5 h-3.5" /> Settings & Location
          </button>
          <button
            onClick={handleDownloadSourcePackage}
            className="px-4 py-2.5 rounded-xl font-bold text-xs bg-emerald-600 text-white shadow-md hover:bg-emerald-700 transition-all flex items-center gap-1.5"
            title="Download Admin Source Backup"
          >
            <Download className="w-3.5 h-3.5" /> Export Package
          </button>
        </div>
      </div>

      {activeTab === 'products' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-bold text-slate-800">Product & Buy Now Link Manager</h2>
            <button
              onClick={handleOpenAdd}
              className="px-5 py-2.5 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-bold text-sm shadow-md hover:scale-105 transition-all flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add New Product
            </button>
          </div>

          {/* Add / Edit Modal Form */}
          {isAddingProduct && (
            <div className="bg-white p-6 sm:p-8 rounded-3xl border border-indigo-100 shadow-xl mb-8 space-y-4 animate-scaleUp">
              <h3 className="text-lg font-bold text-slate-900">
                {editingProduct ? 'Edit Product & Buy Now Link' : 'Add New Tech Product'}
              </h3>
              <form onSubmit={handleSaveProduct} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Product Name *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  >
                    {CATEGORIES.filter((c) => c !== 'All Products').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Price (BDT ৳) *</label>
                  <input
                    type="number"
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Original Price (BDT ৳)</label>
                  <input
                    type="number"
                    value={originalPrice}
                    onChange={(e) => setOriginalPrice(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 space-y-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase">Product Image (URL or File Upload) *</label>
                  <div className="flex flex-col sm:flex-row gap-3 items-center">
                    <input
                      type="url"
                      placeholder="https://images.unsplash.com/..."
                      value={imageUrl.startsWith('data:') ? '' : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                    />
                    <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                      <label className="cursor-pointer px-4 py-2.5 bg-indigo-50 text-indigo-600 rounded-xl font-bold text-xs border border-indigo-200 hover:bg-indigo-100 transition-all flex items-center gap-2">
                        <Upload className="w-4 h-4" />
                        <span>Upload File</span>
                        <input type="file" accept="image/*" onChange={handleImageFileChange} className="hidden" />
                      </label>
                    </div>
                  </div>
                  {imageUrl && (
                    <div className="flex items-center gap-3 pt-2">
                      <img src={imageUrl} alt="Preview" className="w-16 h-16 object-cover rounded-xl border border-slate-200 shadow-sm" />
                      <span className="text-xs text-emerald-600 font-bold">✓ Image loaded successfully</span>
                    </div>
                  )}
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center gap-1.5">
                    <LinkIcon className="w-3.5 h-3.5 text-indigo-600" /> Custom "Buy Now" Link (Optional External Link / WhatsApp / Affiliate)
                  </label>
                  <input
                    type="url"
                    placeholder="https://wa.me/... or https://affiliate-link.com"
                    value={buyNowUrl}
                    onChange={(e) => setBuyNowUrl(e.target.value)}
                    className="w-full bg-indigo-50/50 border border-indigo-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                  />
                </div>

                <div className="sm:col-span-2 flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddingProduct(false);
                      setEditingProduct(null);
                    }}
                    className="px-5 py-2.5 rounded-xl bg-slate-200 text-slate-700 font-bold text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-md"
                  >
                    {editingProduct ? 'Update Product' : 'Save Product'}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Products table */}
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                    <th className="p-4">Product</th>
                    <th className="p-4">Category</th>
                    <th className="p-4">Price</th>
                    <th className="p-4">Custom Buy Now Link</th>
                    <th className="p-4">Stock</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {products.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50/50">
                      <td className="p-4 flex items-center gap-3">
                        <img src={p.imageUrl} alt={p.name} className="w-12 h-12 object-cover rounded-xl" />
                        <div>
                          <p className="font-bold text-slate-900">{p.name}</p>
                          <p className="text-xs text-slate-400 font-mono">ID: {p.id}</p>
                        </div>
                      </td>
                      <td className="p-4 text-slate-600 font-medium">{p.category}</td>
                      <td className="p-4 font-black text-indigo-600">৳{p.price.toLocaleString()}</td>
                      <td className="p-4">
                        {p.buyNowUrl ? (
                          <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full truncate max-w-[200px]" title={p.buyNowUrl}>
                            <LinkIcon className="w-3 h-3 shrink-0" /> {p.buyNowUrl}
                          </span>
                        ) : (
                          <span className="text-xs text-slate-400 italic">Default Checkout</span>
                        )}
                      </td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                          p.stock > 5 ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>
                          {p.stock} units
                        </span>
                      </td>
                      <td className="p-4 text-right flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleOpenEdit(p)}
                          className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
                          title="Edit Product"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteProduct(p.id)}
                          className="p-2 rounded-xl text-slate-400 hover:text-pink-600 hover:bg-pink-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'orders' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Customer Orders</h2>
              <p className="text-xs text-slate-500">Live order records with automated Google Sheets synchronization.</p>
            </div>

            {sheetsConfig?.spreadsheetId ? (
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={sheetsConfig.spreadsheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs border border-emerald-200 flex items-center gap-1.5 transition-all"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Open "order list" Sheet <ExternalLink className="w-3.5 h-3.5" />
                </a>
                <button
                  type="button"
                  onClick={() => setConfirmSyncModalOpen(true)}
                  disabled={isSyncingOrders}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                >
                  {isSyncingOrders ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  Sync All ({orders.length}) to Sheet
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab('sheets')}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs border border-slate-200 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Connect Google Sheets
              </button>
            )}
          </div>

          {orders.length > 0 ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs font-bold text-slate-500 uppercase">
                      <th className="p-4">Order ID</th>
                      <th className="p-4">Customer</th>
                      <th className="p-4">Items</th>
                      <th className="p-4">Payment & TrxID</th>
                      <th className="p-4">Total</th>
                      <th className="p-4">Status</th>
                      <th className="p-4 text-right">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {orders.map((order) => (
                      <tr key={order.id} className="hover:bg-slate-50/50">
                        <td className="p-4 font-mono font-bold text-indigo-600">{order.id}</td>
                        <td className="p-4">
                          <p className="font-bold text-slate-900">{order.customerName}</p>
                          <p className="text-xs text-slate-500">{order.phone} • {order.address}</p>
                        </td>
                        <td className="p-4">
                          <span className="text-xs font-semibold text-slate-700">
                            {order.items.reduce((s, i) => s + i.quantity, 0)} items
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="uppercase text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
                            {order.paymentMethod}
                          </span>
                          {order.transactionId && (
                            <p className="text-[11px] font-mono text-slate-500 mt-1">Trx: {order.transactionId}</p>
                          )}
                        </td>
                        <td className="p-4 font-black text-slate-900">৳{order.totalAmount.toLocaleString()}</td>
                        <td className="p-4">
                          <select
                            value={order.status}
                            onChange={(e) => onUpdateOrderStatus(order.id, e.target.value as any)}
                            className="text-xs font-bold bg-slate-100 border border-slate-200 rounded-xl px-3 py-1.5 focus:outline-none"
                          >
                            <option value="Pending">Pending</option>
                            <option value="Processing">Processing</option>
                            <option value="Shipped">Shipped</option>
                            <option value="Delivered">Delivered</option>
                          </select>
                        </td>
                        <td className="p-4 text-right text-xs text-slate-400 font-mono">{order.createdAt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <p className="text-lg font-bold text-slate-800">No customer orders yet</p>
            </div>
          )}
        </div>
      )}

      {activeTab === 'sheets' && (
        <div className="space-y-6">
          {/* Dual Space Architecture Banner */}
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 text-white border border-indigo-900/40 shadow-lg space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase tracking-widest text-indigo-400 bg-indigo-950/80 border border-indigo-800/60 px-2.5 py-1 rounded-full">
                  Architecture Overview
                </span>
                <h3 className="text-lg font-black text-white mt-1.5 flex items-center gap-2">
                  <FileSpreadsheet className="w-5 h-5 text-emerald-400" />
                  Dual-Space Data Storage & Live Synchronization
                </h3>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
                <span className="text-slate-300">Default Bound ID:</span>
                <span className="text-emerald-300 font-bold">{DEFAULT_ADMIN_GOOGLE_EMAIL}</span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-500/20 text-indigo-300 flex items-center justify-center font-bold text-xs shrink-0">
                  1st
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Primary Space: Firebase Firestore</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    Connected & active. Powers real-time catalog, user carts, customer accounts, and order processing.
                  </p>
                </div>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center font-bold text-xs shrink-0">
                  2nd
                </div>
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">2nd Space: Google Sheets (Cloud Spreadsheet)</h4>
                  <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">
                    Dedicated spreadsheet with <strong>"order list"</strong> and <strong>"customer logins"</strong> tabs, bound to {DEFAULT_ADMIN_GOOGLE_EMAIL}.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <FileSpreadsheet className="w-6 h-6 text-emerald-600" />
                Google Sheets Live Synchronization
              </h2>
              <p className="text-xs text-slate-500">
                Connected Google Sheets automatically tracks customer orders in the <span className="font-semibold text-emerald-700">"order list"</span> sheet and customer logins in the <span className="font-semibold text-indigo-700">"customer logins"</span> sheet.
              </p>
            </div>

            {googleUserEmail ? (
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-semibold text-emerald-700">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  Connected: {googleUserEmail}
                </div>
                <button
                  type="button"
                  onClick={handleDisconnectGoogle}
                  className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:text-red-600 hover:bg-red-50 flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" /> Disconnect
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => handleConnectGoogle(DEFAULT_ADMIN_GOOGLE_EMAIL)}
                disabled={isConnectingGoogle}
                className="px-5 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md flex items-center gap-2 transition-all cursor-pointer disabled:opacity-50"
              >
                {isConnectingGoogle ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                )}
                Authorize {DEFAULT_ADMIN_GOOGLE_EMAIL}
              </button>
            )}
          </div>

          {syncStatusMsg && (
            <div
              className={`p-4 rounded-2xl text-xs font-semibold flex items-center justify-between border ${
                syncStatusMsg.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-red-50 border-red-200 text-red-800'
              }`}
            >
              <div className="flex items-center gap-2">
                {syncStatusMsg.type === 'success' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                )}
                <span>{syncStatusMsg.text}</span>
              </div>
              <button
                type="button"
                onClick={() => setSyncStatusMsg(null)}
                className="text-slate-400 hover:text-slate-600 font-bold ml-2 cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Connected Spreadsheet Card */}
          {sheetsConfig?.spreadsheetId ? (
            <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-500 text-white flex items-center justify-center shadow-md">
                    <FileSpreadsheet className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{sheetsConfig.spreadsheetTitle}</h3>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 text-[10px] font-bold">
                        ACTIVE
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 font-mono mt-0.5">ID: {sheetsConfig.spreadsheetId}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={sheetsConfig.spreadsheetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all"
                  >
                    Open in Google Sheets <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setConfirmSyncModalOpen(true)}
                    disabled={isSyncingOrders}
                    className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {isSyncingOrders ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <RefreshCw className="w-3.5 h-3.5" />
                    )}
                    Sync All ({orders.length}) Orders Now
                  </button>
                </div>
              </div>

              {/* Two Sheets Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Sheet 1: Order List */}
                <div className="bg-emerald-50/40 rounded-2xl p-5 border border-emerald-100/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-emerald-500"></span>
                      <h4 className="font-bold text-sm text-slate-800">1st Sheet: "order list"</h4>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100/80 px-2 py-0.5 rounded-md">
                      Auto Orders Sync
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Captures every customer order with complete tracking details, timestamps, customer phone, address, product breakdown, and payment transaction information.
                  </p>
                  <div className="bg-white/80 rounded-xl p-3 border border-emerald-100 text-[11px] text-slate-600 space-y-1">
                    <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Columns Tracked in Google Sheet:</p>
                    <p className="leading-relaxed">
                      Track/Order ID • Order Date & Time (BDT) • Customer Name • Phone Number • Location (Inside/Outside Dhaka) • Full Address • Product Names • Total Quantity • Items Breakdown & Price • Subtotal • Shipping Cost • Total Amount • Payment Method • Payment Info / TrxID • Order Status
                    </p>
                  </div>
                </div>

                {/* Sheet 2: Customer Logins */}
                <div className="bg-indigo-50/40 rounded-2xl p-5 border border-indigo-100/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-indigo-500"></span>
                      <h4 className="font-bold text-sm text-slate-800">2nd Sheet: "customer logins"</h4>
                    </div>
                    <span className="text-[11px] font-bold text-indigo-700 bg-indigo-100/80 px-2 py-0.5 rounded-md">
                      Auto Auth Sync
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">
                    Records every customer login and account creation event when users access their accounts via Google or email portal.
                  </p>
                  <div className="bg-white/80 rounded-xl p-3 border border-indigo-100 text-[11px] text-slate-600 space-y-1">
                    <p className="font-bold text-slate-700 uppercase tracking-wider text-[10px]">Columns Tracked in Google Sheet:</p>
                    <p className="leading-relaxed">
                      Login Timestamp (BDT) • Customer UID • Customer Name • Email Address • Phone Number • Auth Method (Google / Email) • Registration Date • Device Platform / Browser
                    </p>
                  </div>
                </div>
              </div>

              {/* Extra Tools */}
              <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleCreateNewSheet}
                  disabled={isCreatingSheet}
                  className="text-xs font-bold text-indigo-600 hover:text-indigo-800 hover:underline flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {isCreatingSheet && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  Create Another New Bozro Buy Spreadsheet
                </button>

                <form onSubmit={handleSaveCustomSheetId} className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Paste another Spreadsheet ID..."
                    value={customSheetIdInput}
                    onChange={(e) => setCustomSheetIdInput(e.target.value)}
                    className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs w-64 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                  />
                  <button
                    type="submit"
                    disabled={isSavingCustomSheet}
                    className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs cursor-pointer disabled:opacity-50"
                  >
                    {isSavingCustomSheet ? 'Saving...' : 'Link ID'}
                  </button>
                </form>
              </div>
            </div>
          ) : (
            /* Not yet created */
            <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-sm text-center max-w-2xl mx-auto space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                <FileSpreadsheet className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-bold">
                  <span>Default Account: {DEFAULT_ADMIN_GOOGLE_EMAIL}</span>
                </div>
                <h3 className="text-xl font-bold text-slate-900">Bind Google Sheets (2nd Space) for Store Records</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Automatically initializes a Google Spreadsheet under <strong>{DEFAULT_ADMIN_GOOGLE_EMAIL}</strong> containing the <strong>"order list"</strong> sheet for all orders and <strong>"customer logins"</strong> sheet for member logins.
                </p>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => handleConnectGoogle(DEFAULT_ADMIN_GOOGLE_EMAIL)}
                  disabled={isConnectingGoogle || isCreatingSheet}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-lg hover:shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                >
                  {isConnectingGoogle || isCreatingSheet ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Plus className="w-4 h-4" />
                  )}
                  Bind {DEFAULT_ADMIN_GOOGLE_EMAIL} & Create Spreadsheet
                </button>
              </div>

              <div className="pt-6 border-t border-slate-100">
                <p className="text-xs text-slate-400 mb-2">Already have an existing Google Sheet?</p>
                <form onSubmit={handleSaveCustomSheetId} className="flex max-w-md mx-auto items-center gap-2">
                  <input
                    type="text"
                    required
                    placeholder="Enter existing Google Spreadsheet ID..."
                    value={customSheetIdInput}
                    onChange={(e) => setCustomSheetIdInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  />
                  <button
                    type="submit"
                    disabled={isSavingCustomSheet}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs cursor-pointer"
                  >
                    Link Sheet
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'ads' && (
        <div className="max-w-3xl bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Website Ad Placement Manager</h2>
              <p className="text-xs text-slate-500">Create, edit, and delete promotional banner ads displayed across the homepage.</p>
            </div>
            <button
              onClick={() => {
                setEditingAd(null);
                setAdTitle('');
                setAdImage('');
                setAdTarget('');
                setIsAddingAd(true);
              }}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 text-white font-bold text-xs shadow-md hover:bg-indigo-700 transition-all flex items-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Ad Banner
            </button>
          </div>

          {isAddingAd && (
            <form onSubmit={handleSaveAd} className="bg-slate-50 p-6 rounded-2xl border border-indigo-100 space-y-4 animate-scaleUp">
              <h3 className="text-sm font-bold text-slate-900">{editingAd ? 'Edit Banner Ad' : 'New Banner Ad'}</h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Ad Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Eid Mega Tech Festival"
                  value={adTitle}
                  onChange={(e) => setAdTitle(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Banner Image URL *</label>
                <input
                  type="url"
                  required
                  placeholder="https://images.unsplash.com/..."
                  value={adImage}
                  onChange={(e) => setAdImage(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Target Link URL (Optional)</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={adTarget}
                  onChange={(e) => setAdTarget(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-4 py-2.5 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddingAd(false)}
                  className="px-4 py-2 rounded-xl bg-slate-200 text-slate-700 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-xs font-bold shadow-md"
                >
                  {editingAd ? 'Update Ad' : 'Publish Ad'}
                </button>
              </div>
            </form>
          )}

          <div className="space-y-3 pt-2">
            {bannerAds.map((ad) => (
              <div key={ad.id} className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <img src={ad.imageUrl} alt={ad.title} className="w-14 h-14 object-cover rounded-xl" />
                  <div>
                    <p className="text-sm font-bold text-slate-800">{ad.title}</p>
                    <p className="text-xs text-slate-400 truncate max-w-sm">{ad.targetUrl || 'No target link'}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleOpenEditAd(ad)}
                    className="p-2 rounded-xl text-slate-500 hover:text-indigo-600 hover:bg-white transition-colors"
                    title="Edit Ad"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onDeleteBannerAd(ad.id)}
                    className="p-2 rounded-xl text-slate-400 hover:text-pink-600 hover:bg-white transition-colors"
                    title="Delete Ad"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'admins' && (
        <div className="max-w-2xl bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Multi-Admin Accounts Manager</h2>
          <p className="text-xs text-slate-500">Create additional Admin User IDs and PIN codes for trusted team members.</p>

          <form onSubmit={handleCreateAdmin} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Admin Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Senior Manager"
                value={newAdminName}
                onChange={(e) => setNewAdminName(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">New User ID *</label>
              <input
                type="text"
                required
                placeholder="e.g. 7788"
                value={newAdminId}
                onChange={(e) => setNewAdminId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-bold"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Secret PIN *</label>
              <input
                type="password"
                required
                placeholder="e.g. 1234"
                value={newAdminPin}
                onChange={(e) => setNewAdminPin(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm font-mono font-bold"
              />
            </div>

            <button
              type="submit"
              className="px-6 py-3.5 rounded-xl bg-indigo-600 text-white font-bold text-sm shadow-md hover:bg-indigo-700 transition-all"
            >
              Create New Admin Account
            </button>
          </form>

          <div className="pt-4 border-t border-slate-200">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Authorized Administrators ({adminUsers.length + 1})</h3>
            <div className="space-y-2">
              <div className="flex justify-between items-center p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100 text-xs">
                <div>
                  <span className="font-bold text-indigo-900 block">Default Super Admin</span>
                  <span className="font-mono text-indigo-600">ID: 9320</span>
                </div>
                <span className="text-slate-400 italic">Protected</span>
              </div>
              {adminUsers.map((adm) => (
                <div key={adm.userId} className="flex justify-between items-center p-3 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
                  <div>
                    <span className="font-bold text-slate-800 block">{adm.name}</span>
                    <span className="font-mono text-slate-600">ID: {adm.userId}</span>
                  </div>
                  <button
                    onClick={() => onDeleteAdminUser(adm.userId)}
                    className="p-2 rounded-xl text-slate-400 hover:text-pink-600 hover:bg-white transition-colors"
                    title="Delete Admin"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl bg-white rounded-3xl p-8 border border-slate-200 shadow-sm space-y-6">
          <h2 className="text-xl font-bold text-slate-900">Website Settings, Contact & Location</h2>
          <p className="text-xs text-slate-500">Update contact phone number, support email, headquarters location, and footer social links.</p>

          <form onSubmit={handleSaveSettings} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Contact Phone Number</label>
              <input
                type="text"
                required
                value={phoneInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setPhoneInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Support Email Address</label>
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setEmailInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-indigo-600" /> Headquarters Location Name / Address
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Gulshan Avenue, Dhaka, Bangladesh"
                value={locationInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setLocationInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-0.5">This address will be displayed on the Contact Us page and throughout store headers/footers.</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">WhatsApp Chat Link or Phone Number</label>
              <input
                type="text"
                placeholder="e.g. 01888999888 or https://wa.me/8801888999888"
                value={whatsappInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setWhatsappInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <p className="text-[11px] text-slate-400 mt-1">Enter your WhatsApp number (e.g. 01888999888) or link. Automatically connects visitors to your WhatsApp chat.</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Facebook Page Link</label>
              <input
                type="text"
                placeholder="e.g. https://facebook.com/bozrobuy"
                value={facebookInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setFacebookInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase mb-1">Instagram Profile Link</label>
              <input
                type="text"
                placeholder="e.g. https://instagram.com/bozrobuy"
                value={instagramInput}
                onChange={(e) => {
                  isSettingsDirty.current = true;
                  setInstagramInput(e.target.value);
                }}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {settingsError && (
              <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{settingsError}</span>
              </div>
            )}

            {settingsSaved && (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2 animate-fadeIn">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Settings and headquarters location updated successfully & saved to Firebase! Changes are live across the site.</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isSavingSettings}
              className="px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition-all flex items-center gap-2 disabled:opacity-50 cursor-pointer"
            >
              {isSavingSettings ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Saving Settings & Location...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" /> Save Settings & Location
                </>
              )}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'users' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Customer Accounts & Cart Insights</h2>
              <p className="text-xs text-slate-500">Approve customer registrations, verify email accounts, and inspect active cart products per user.</p>
            </div>
            <div className="px-3 py-1 bg-indigo-50 text-indigo-700 rounded-xl text-xs font-bold">
              Total Registered: {users.length}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-slate-100 shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100 text-[11px] font-black uppercase text-slate-400">
                    <th className="p-4">Customer Info</th>
                    <th className="p-4">Contact</th>
                    <th className="p-4">Approval Status</th>
                    <th className="p-4">Active Cart Items</th>
                    <th className="p-4 text-right">Admin Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {users.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-slate-400 text-xs">No registered customer accounts found.</td>
                    </tr>
                  ) : (
                    users.map((u) => (
                      <tr key={u.uid} className="hover:bg-slate-50/50 transition-colors">
                        <td className="p-4">
                          <p className="font-bold text-slate-900">{u.name}</p>
                          <p className="text-xs text-slate-500">{u.email}</p>
                          <p className="text-[10px] text-slate-400 font-mono">UID: {u.uid}</p>
                        </td>
                        <td className="p-4 text-xs text-slate-600 font-mono">{u.phone}</td>
                        <td className="p-4">
                          <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${
                            u.isApproved ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${u.isApproved ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                            {u.isApproved ? 'Approved' : 'Pending Verification'}
                          </span>
                        </td>
                        <td className="p-4">
                          {u.cart && u.cart.length > 0 ? (
                            <div className="space-y-1">
                              <span className="inline-block px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded text-xs font-bold mb-1">
                                {u.cart.reduce((sum, item) => sum + item.quantity, 0)} items total
                              </span>
                              {u.cart.map((item, idx) => (
                                <div key={idx} className="text-[11px] text-slate-600 flex items-center gap-1">
                                  <span>• {item.product.name} (Qty: {item.quantity}) - ৳{item.product.price * item.quantity}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <span className="text-xs text-slate-400 italic">Cart is empty</span>
                          )}
                        </td>
                        <td className="p-4 text-right space-x-2">
                          {u.isApproved ? (
                            <button
                              onClick={() => onUpdateUser({ ...u, isApproved: false })}
                              className="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 font-bold text-xs hover:bg-amber-100 transition-colors cursor-pointer"
                            >
                              Revoke
                            </button>
                          ) : (
                            <button
                              onClick={() => onUpdateUser({ ...u, isApproved: true })}
                              className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white font-bold text-xs hover:bg-emerald-700 transition-colors shadow-sm cursor-pointer"
                            >
                              Approve
                            </button>
                          )}
                          <button
                            onClick={() => onDeleteUser(u.uid)}
                            className="p-1.5 rounded-xl bg-pink-50 text-pink-600 hover:bg-pink-100 transition-colors cursor-pointer"
                            title="Delete User Account"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal for Google Sheets Sync (Mandatory for Workspace operations) */}
      {confirmSyncModalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm"
            onClick={() => setConfirmSyncModalOpen(false)}
          />
          <div className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 z-10 space-y-4 animate-scaleUp">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-slate-900">Sync with Google Sheets?</h3>
                <p className="text-xs text-slate-500">Google Workspace Data Update</p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed">
              Are you sure you want to sync all <strong className="text-slate-900">{orders.length} orders</strong> to the <strong className="text-emerald-700">"order list"</strong> sheet? This will refresh your Google Sheet with the latest customer names, products, locations, payment info, and tracking IDs from the store.
            </p>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmSyncModalOpen(false)}
                className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleExecuteSyncOrders}
                className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-md transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" /> Confirm & Sync to Sheet
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
