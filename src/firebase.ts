import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
const dbId = (firebaseConfig as any).firestoreDatabaseId || 'ai-studio-bozrobuy-3eeb536a-b6ec-4551-bb95-1af66a566487';
export const db = getFirestore(app, dbId);
export const auth = getAuth(app);
export default app;

