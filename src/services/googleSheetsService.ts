import { GoogleAuthProvider, signInWithPopup, onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Order, UserAccount } from '../types';

export const GOOGLE_SHEETS_SCOPES = [
  'https://www.googleapis.com/auth/spreadsheets',
  'https://www.googleapis.com/auth/drive.file',
];

export interface GoogleSheetsConfig {
  spreadsheetId: string;
  spreadsheetUrl: string;
  spreadsheetTitle: string;
  orderSheetName: string;
  loginSheetName: string;
  connectedEmail: string;
  connectedAt: string;
  lastSyncedAt?: string;
  totalOrdersSynced: number;
  totalLoginsSynced: number;
}

export const DEFAULT_ADMIN_GOOGLE_EMAIL = 'raadshararbozro@gmail.com';

// In-memory token storage (per Google Workspace security requirements)
let cachedAccessToken: string | null = null;
let cachedGoogleUser: User | null = null;
let isSigningIn = false;

const createGoogleProvider = (loginHint?: string) => {
  const prov = new GoogleAuthProvider();
  GOOGLE_SHEETS_SCOPES.forEach((scope) => prov.addScope(scope));
  prov.setCustomParameters({
    login_hint: loginHint || DEFAULT_ADMIN_GOOGLE_EMAIL,
    prompt: 'select_account',
  });
  return prov;
};

/**
 * Initialize Google Auth state listener.
 */
export const initGoogleAuth = (
  onSuccess?: (user: User, token: string) => void,
  onFailure?: () => void
) => {
  return onAuthStateChanged(auth, async (user: User | null) => {
    if (user) {
      cachedGoogleUser = user;
      if (cachedAccessToken) {
        if (onSuccess) onSuccess(user, cachedAccessToken);
      } else if (!isSigningIn) {
        if (onFailure) onFailure();
      }
    } else {
      cachedAccessToken = null;
      cachedGoogleUser = null;
      if (onFailure) onFailure();
    }
  });
};

/**
 * Interactive Sign-In with Google popup to obtain Google Workspace access token.
 * Default bound to raadshararbozro@gmail.com.
 */
export const signInWithGoogle = async (loginHint?: string): Promise<{ user: User; accessToken: string }> => {
  try {
    isSigningIn = true;
    const provider = createGoogleProvider(loginHint || DEFAULT_ADMIN_GOOGLE_EMAIL);
    const result = await signInWithPopup(auth, provider);
    const credential = GoogleAuthProvider.credentialFromResult(result);
    if (!credential?.accessToken) {
      throw new Error('Failed to obtain Google access token. Please verify popup permissions.');
    }
    cachedAccessToken = credential.accessToken;
    cachedGoogleUser = result.user;
    return { user: result.user, accessToken: cachedAccessToken };
  } finally {
    isSigningIn = false;
  }
};

export const getCachedAccessToken = (): string | null => cachedAccessToken;
export const getCachedGoogleUser = (): User | null => cachedGoogleUser;

export const signOutGoogle = async (): Promise<void> => {
  cachedAccessToken = null;
  cachedGoogleUser = null;
  await signOut(auth);
};

const LOCAL_STORAGE_KEY = 'bozro_buy_google_sheets_config';
let cachedSheetsConfig: GoogleSheetsConfig | null = null;

/**
 * Load Google Sheets configuration with resilient local cache and offline fallback.
 */
export const loadGoogleSheetsConfig = async (): Promise<GoogleSheetsConfig | null> => {
  // 1. Check in-memory cache
  if (cachedSheetsConfig) {
    return cachedSheetsConfig;
  }

  // 2. Check localStorage for immediate offline availability
  try {
    const localRaw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (localRaw) {
      cachedSheetsConfig = JSON.parse(localRaw);
    }
  } catch {
    // Ignore localStorage read errors
  }

  // 3. Attempt Firestore fetch with graceful offline fallback
  try {
    const snap = await getDoc(doc(db, 'settings', 'googleSheets'));
    if (snap.exists()) {
      const remoteConfig = snap.data() as GoogleSheetsConfig;
      cachedSheetsConfig = remoteConfig;
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(remoteConfig));
      } catch {
        // Ignore localStorage write errors
      }
      return remoteConfig;
    }
  } catch (err: any) {
    // Graceful offline handling: If Firestore client is offline or network is disconnected,
    // log as warning and use cached configuration without throwing errors.
    console.warn('Notice: Firestore offline or initializing, using local Google Sheets config:', err?.message || err);
  }

  return cachedSheetsConfig;
};

/**
 * Save Google Sheets configuration to both local storage and Firestore.
 */
export const saveGoogleSheetsConfig = async (config: GoogleSheetsConfig): Promise<void> => {
  cachedSheetsConfig = config;
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // Ignore localStorage write errors
  }

  try {
    await setDoc(doc(db, 'settings', 'googleSheets'), config);
  } catch (err: any) {
    console.warn('Notice: Could not persist Google Sheets config to Firestore (saved locally in browser):', err?.message || err);
  }
};

/**
 * Order list headers for Google Sheets
 */
export const ORDER_LIST_HEADERS = [
  'Track / Order ID',
  'Order Date & Time (BDT)',
  'Customer Name',
  'Phone Number',
  'Delivery Location',
  'Full Delivery Address',
  'Product Names',
  'Total Quantity',
  'Items Breakdown & Pricing',
  'Subtotal (৳)',
  'Shipping Cost (৳)',
  'Total Amount (৳)',
  'Payment Method',
  'Payment Info / TrxID',
  'Order Status',
];

/**
 * Customer login logs headers for Google Sheets
 */
export const CUSTOMER_LOGIN_HEADERS = [
  'Login Timestamp (BDT)',
  'Customer UID',
  'Customer Name',
  'Email Address',
  'Phone Number',
  'Login / Auth Method',
  'Account Created At',
  'Platform / Browser Details',
];

/**
 * Creates a brand new Google Spreadsheet with "order list" and "customer logins" tabs.
 */
export const createBozroBuySpreadsheet = async (
  accessToken: string,
  userEmail: string
): Promise<GoogleSheetsConfig> => {
  const title = `Bozro Buy - Official Store Records (${new Date().toLocaleDateString('en-GB')})`;

  // 1. Create Spreadsheet with two sheets
  const createRes = await fetch('https://sheets.googleapis.com/v4/spreadsheets', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      properties: {
        title,
      },
      sheets: [
        {
          properties: {
            title: 'order list',
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
        {
          properties: {
            title: 'customer logins',
            gridProperties: {
              frozenRowCount: 1,
            },
          },
        },
      ],
    }),
  });

  if (!createRes.ok) {
    const errorText = await createRes.text();
    throw new Error(`Google Sheets creation failed: ${createRes.status} ${errorText}`);
  }

  const createdData = await createRes.json();
  const spreadsheetId = createdData.spreadsheetId;
  const spreadsheetUrl = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;

  // 2. Populate Header row in "order list"
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'order list'!A1:O1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: "'order list'!A1:O1",
        majorDimension: 'ROWS',
        values: [ORDER_LIST_HEADERS],
      }),
    }
  );

  // 3. Populate Header row in "customer logins"
  await fetch(
    `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'customer logins'!A1:H1?valueInputOption=USER_ENTERED`,
    {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        range: "'customer logins'!A1:H1",
        majorDimension: 'ROWS',
        values: [CUSTOMER_LOGIN_HEADERS],
      }),
    }
  );

  // 4. Style header rows (background color, bold, wrap text)
  try {
    await fetch(`https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}:batchUpdate`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        requests: [
          {
            repeatCell: {
              range: {
                sheetId: createdData.sheets[0].properties.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.28, green: 0.35, blue: 0.92 }, // Indigo
                  textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                  horizontalAlignment: 'CENTER',
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
            },
          },
          {
            repeatCell: {
              range: {
                sheetId: createdData.sheets[1].properties.sheetId,
                startRowIndex: 0,
                endRowIndex: 1,
              },
              cell: {
                userEnteredFormat: {
                  backgroundColor: { red: 0.1, green: 0.6, blue: 0.4 }, // Emerald green
                  textFormat: { bold: true, foregroundColor: { red: 1, green: 1, blue: 1 } },
                  horizontalAlignment: 'CENTER',
                },
              },
              fields: 'userEnteredFormat(backgroundColor,textFormat,horizontalAlignment)',
            },
          },
        ],
      }),
    });
  } catch (formatErr) {
    console.warn('Could not apply header styling to Google Sheet:', formatErr);
  }

  const config: GoogleSheetsConfig = {
    spreadsheetId,
    spreadsheetUrl,
    spreadsheetTitle: title,
    orderSheetName: 'order list',
    loginSheetName: 'customer logins',
    connectedEmail: userEmail,
    connectedAt: new Date().toISOString(),
    lastSyncedAt: new Date().toISOString(),
    totalOrdersSynced: 0,
    totalLoginsSynced: 0,
  };

  await saveGoogleSheetsConfig(config);
  return config;
};

/**
 * Format order object into a Google Sheet row.
 */
export const formatOrderToRow = (order: Order): (string | number)[] => {
  const dateFormatted = new Date(order.createdAt).toLocaleString('en-US', {
    timeZone: 'Asia/Dhaka',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  const locationFormatted =
    order.area === 'dhaka' ? 'Inside Dhaka (৳80)' : 'Outside Dhaka (৳150)';

  const productNames = order.items.map((i) => i.product.name).join(', ');
  const totalQuantity = order.items.reduce((sum, i) => sum + i.quantity, 0);
  const itemsBreakdown = order.items
    .map((i) => `${i.product.name} (x${i.quantity} @ ৳${i.product.price})`)
    .join(' | ');

  const subtotal = order.items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const paymentMethodLabel =
    order.paymentMethod === 'bkash'
      ? 'bKash Mobile Wallet'
      : order.paymentMethod === 'nagad'
      ? 'Nagad Mobile Wallet'
      : 'Cash On Delivery (COD)';

  const paymentInfo =
    order.paymentMethod === 'cod'
      ? 'Cash On Delivery'
      : order.transactionId || 'TrxID Pending';

  return [
    order.id, // Track / Order ID
    dateFormatted, // Order Date & Time
    order.customerName, // Customer Name
    order.phone, // Phone Number
    locationFormatted, // Delivery Location
    order.address, // Full Delivery Address
    productNames, // Product Names
    totalQuantity, // Total Quantity
    itemsBreakdown, // Items Breakdown
    subtotal, // Subtotal
    order.shippingCost, // Shipping Cost
    order.totalAmount, // Total Amount
    paymentMethodLabel, // Payment Method
    paymentInfo, // Payment Info / TrxID
    order.status, // Order Status
  ];
};

/**
 * Append a newly placed order to the Google Sheet.
 */
export const appendOrderToGoogleSheet = async (
  accessToken: string,
  spreadsheetId: string,
  order: Order
): Promise<boolean> => {
  try {
    const row = formatOrderToRow(order);
    const range = encodeURIComponent("'order list'!A1");
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: "'order list'!A1",
          majorDimension: 'ROWS',
          values: [row],
        }),
      }
    );

    if (!res.ok) {
      console.warn('Failed to append order to Google Sheet:', await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Error appending order to Google Sheet:', err);
    return false;
  }
};

/**
 * Append a customer login event to the Google Sheet.
 */
export const appendLoginToGoogleSheet = async (
  accessToken: string,
  spreadsheetId: string,
  user: { uid: string; name: string; email: string; phone?: string; createdAt?: string },
  authMethod: string = 'User Login'
): Promise<boolean> => {
  try {
    const timestampFormatted = new Date().toLocaleString('en-US', {
      timeZone: 'Asia/Dhaka',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    const userAgent = navigator.userAgent;
    const isMobile = /Mobile|Android|iPhone/i.test(userAgent);
    const platformLabel = isMobile ? 'Mobile Browser' : 'Desktop Browser';

    const row = [
      timestampFormatted,
      user.uid,
      user.name || 'Anonymous User',
      user.email || 'N/A',
      user.phone || 'N/A',
      authMethod,
      user.createdAt
        ? new Date(user.createdAt).toLocaleString('en-US', { timeZone: 'Asia/Dhaka' })
        : timestampFormatted,
      `${platformLabel} (${navigator.platform || 'Web'})`,
    ];

    const range = encodeURIComponent("'customer logins'!A1");
    const res = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}:append?valueInputOption=USER_ENTERED`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: "'customer logins'!A1",
          majorDimension: 'ROWS',
          values: [row],
        }),
      }
    );

    if (!res.ok) {
      console.warn('Failed to append login to Google Sheet:', await res.text());
      return false;
    }
    return true;
  } catch (err) {
    console.warn('Error appending login to Google Sheet:', err);
    return false;
  }
};

/**
 * Sync all orders to Google Sheet (overwrites or appends missing rows).
 */
export const syncAllOrdersToGoogleSheet = async (
  accessToken: string,
  spreadsheetId: string,
  orders: Order[]
): Promise<{ success: boolean; count: number; error?: string }> => {
  try {
    // 1. Ensure header is in place
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'order list'!A1:O1?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: "'order list'!A1:O1",
          majorDimension: 'ROWS',
          values: [ORDER_LIST_HEADERS],
        }),
      }
    );

    if (orders.length === 0) {
      return { success: true, count: 0 };
    }

    // 2. Clear old data rows from A2 onwards to avoid duplicates on full sync
    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/'order list'!A2:O500:clear`,
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
      }
    );

    // 3. Batch write all orders
    const rows = orders.map((o) => formatOrderToRow(o));
    const range = encodeURIComponent("'order list'!A2");
    const appendRes = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${range}?valueInputOption=USER_ENTERED`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          range: "'order list'!A2",
          majorDimension: 'ROWS',
          values: rows,
        }),
      }
    );

    if (!appendRes.ok) {
      const errTxt = await appendRes.text();
      return { success: false, count: 0, error: errTxt };
    }

    return { success: true, count: orders.length };
  } catch (err: any) {
    return { success: false, count: 0, error: err.message || 'Unknown error' };
  }
};
