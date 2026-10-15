export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice?: number;
  imageUrl: string;
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  specs: { [key: string]: string };
  buyNowUrl?: string; // Custom external Buy Now link per product
  createdAt: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  customerName: string;
  phone: string;
  address: string;
  area: 'dhaka' | 'outside_dhaka';
  shippingCost: number;
  paymentMethod: 'bkash' | 'nagad' | 'cod';
  transactionId?: string;
  totalAmount: number;
  status: 'Pending' | 'Processing' | 'Shipped' | 'Delivered';
  createdAt: string;
}

export interface UserAccount {
  uid: string;
  name: string;
  email: string;
  phone: string;
  pin: string;
  isApproved: boolean;
  cart?: CartItem[];
  createdAt: string;
}

export interface AdminUser {
  userId: string;
  pin: string;
  name: string;
}

export interface BannerAd {
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  isActive: boolean;
}

export type ActivePage = 'home' | 'shop' | 'categories' | 'deals' | 'about' | 'contact' | 'admin' | 'policy' | 'terms' | 'shipping';
