import { Product } from '../types';

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Phantom X Pro Smartphone 5G',
    description: 'Flagship 120Hz AMOLED display, Snapdragon 8 Gen 3, 108MP Cinematic Camera with OIS and 5000mAh battery.',
    category: 'Smartphones & Accessories',
    price: 85990,
    originalPrice: 94990,
    imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800',
    stock: 15,
    isActive: true,
    isFeatured: true,
    specs: {
      'Display': '6.8 inch 120Hz AMOLED',
      'Processor': 'Snapdragon 8 Gen 3',
      'Camera': '108MP + 50MP + 12MP',
      'Battery': '5000 mAh, 120W Fast Charge',
      'RAM/Storage': '12GB / 256GB'
    },
    createdAt: '2026-01-15'
  },
  {
    id: 'prod-2',
    name: 'SonicPulse Active Noise Cancelling Headphones',
    description: 'Immersive hi-res audio with hybrid ANC, 40-hour battery life, and ultra-comfortable memory foam cushions.',
    category: 'Audio & Headphones',
    price: 14500,
    originalPrice: 17990,
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&q=80&w=800',
    stock: 25,
    isActive: true,
    isFeatured: true,
    specs: {
      'Driver': '40mm Neodymium',
      'ANC': 'Hybrid Active Noise Cancellation (-45dB)',
      'Battery': 'Up to 40 Hours',
      'Connectivity': 'Bluetooth 5.3 & AUX 3.5mm',
      'Weight': '250g'
    },
    createdAt: '2026-01-20'
  },
  {
    id: 'prod-3',
    name: 'Apex RGB Mechanical Gaming Keyboard',
    description: 'Hot-swappable custom linear switches, per-key RGB backlighting, aircraft-grade aluminum top plate and wireless 2.4GHz.',
    category: 'Gaming Accessories',
    price: 6800,
    originalPrice: 8200,
    imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&q=80&w=800',
    stock: 30,
    isActive: true,
    isFeatured: true,
    specs: {
      'Switches': 'Custom Mechanical Red (Lubed)',
      'Layout': '80% TKL (87 Keys)',
      'Connectivity': 'Tri-Mode (Wireless 2.4G, BT 5.0, USB-C)',
      'Lighting': 'Per-Key Dynamic RGB',
      'Battery': '4000 mAh'
    },
    createdAt: '2026-02-01'
  },
  {
    id: 'prod-4',
    name: 'Nova Ultra Smartwatch Series 9',
    description: 'Always-on Retina AMOLED display, ECG monitoring, blood oxygen sensor, GPS tracker and titanium aerospace casing.',
    category: 'Smart Gadgets',
    price: 11200,
    originalPrice: 13500,
    imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=800',
    stock: 18,
    isActive: true,
    isFeatured: true,
    specs: {
      'Display': '1.95 inch AMOLED (Always-on)',
      'Water Resistance': 'IP68 / 5ATM',
      'Sensors': 'Heart Rate, SpO2, Sleep, ECG',
      'Battery Life': 'Up to 7 Days',
      'Compatibility': 'iOS & Android'
    },
    createdAt: '2026-02-05'
  },
  {
    id: 'prod-5',
    name: 'HyperDrive 7-in-1 USB-C Hub Adapter',
    description: '4K HDMI output, 100W Power Delivery, dual USB 3.0 ports, SD/MicroSD card readers in a sleek space-gray aluminum housing.',
    category: 'Computer Accessories',
    price: 3490,
    originalPrice: 4200,
    imageUrl: 'https://images.unsplash.com/photo-1541807084-5c52b6b3adef?auto=format&fit=crop&q=80&w=800',
    stock: 40,
    isActive: true,
    isFeatured: false,
    specs: {
      'Ports': 'HDMI 4K@60Hz, 2x USB 3.0, USB-C PD, SD, MicroSD',
      'Material': 'Anodized Aluminum',
      'Compatibility': 'MacBook Pro/Air, iPad Pro, Windows Laptops',
      'Weight': '85g'
    },
    createdAt: '2026-02-10'
  },
  {
    id: 'prod-6',
    name: 'AuraSmart RGB Ambient LED Light Bar',
    description: 'Music sync reactive lighting, app & voice control, 16 million colors and customizable dynamic lighting scenes for your desk setup.',
    category: 'Smart Home Devices',
    price: 4990,
    originalPrice: 5990,
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=800',
    stock: 22,
    isActive: true,
    isFeatured: false,
    specs: {
      'Control': 'Smartphone App, Alexa, Google Assistant, Manual',
      'Lighting': 'RGBIC Multi-Color',
      'Power': 'USB Powered (5V)',
      'Modes': 'Music Sync, DIY Scenes, Timer'
    },
    createdAt: '2026-02-12'
  },
  {
    id: 'prod-7',
    name: 'Zenith True Wireless Earbuds Pro',
    description: 'Spatial audio with dynamic head tracking, crystal clear mic clarity with ENC, and IPX5 sweat resistance.',
    category: 'Audio & Headphones',
    price: 5990,
    originalPrice: 7500,
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=800',
    stock: 35,
    isActive: true,
    isFeatured: true,
    specs: {
      'Driver': '11mm Dynamic Bio-Diaphragm',
      'Playtime': '8h earbuds + 32h case',
      'Charging': 'USB-C & Wireless Charging',
      'Latency': 'Ultra-low 45ms Gaming Mode'
    },
    createdAt: '2026-02-15'
  },
  {
    id: 'prod-8',
    name: 'ErgoGlow Vertical Wireless Mouse',
    description: 'Ergonomic 57-degree angle design to reduce wrist strain, adjustable 4000 DPI sensor, and silent clicking buttons.',
    category: 'Computer Accessories',
    price: 2850,
    originalPrice: 3500,
    imageUrl: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&q=80&w=800',
    stock: 28,
    isActive: true,
    isFeatured: false,
    specs: {
      'Sensor': 'Optical up to 4000 DPI',
      'Connectivity': 'Bluetooth + 2.4GHz USB Nano Receiver',
      'Battery': 'Rechargeable Li-ion',
      'Buttons': '6 Customizable buttons'
    },
    createdAt: '2026-02-18'
  }
];

export const CATEGORIES = [
  'All Products',
  'Smartphones & Accessories',
  'Audio & Headphones',
  'Computer Accessories',
  'Smart Gadgets',
  'Gaming Accessories',
  'Smart Home Devices'
];
