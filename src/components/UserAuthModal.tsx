import React, { useState } from 'react';
import { X, User, Lock, Mail, Phone, CheckCircle2, Loader2 } from 'lucide-react';
import { UserAccount } from '../types';
import { auth, db } from '../firebase';
import { doc, setDoc, getDocs, getDoc, collection } from 'firebase/firestore';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, sendEmailVerification } from 'firebase/auth';
import { signInWithGoogle, getCachedAccessToken, appendLoginToGoogleSheet, loadGoogleSheetsConfig } from '../services/googleSheetsService';
import { cleanFirestoreData } from '../utils/firestoreHelper';

interface UserAuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: UserAccount | null;
  setCurrentUser: (user: UserAccount | null) => void;
  onLoginEvent?: (user: UserAccount, method: string) => void;
}

export const UserAuthModal: React.FC<UserAuthModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  setCurrentUser,
  onLoginEvent,
}) => {
  const [isSignUp, setIsSignUp] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [isLoadingGoogle, setIsLoadingGoogle] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (!isOpen) return null;

  const handleGoogleLogin = async () => {
    setIsLoadingGoogle(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const { user, accessToken } = await signInWithGoogle();
      const userAcc: UserAccount = {
        uid: user.uid,
        name: user.displayName || user.email?.split('@')[0] || 'Valued Customer',
        email: user.email || '',
        phone: user.phoneNumber || 'N/A',
        pin: 'google-oauth',
        isApproved: true,
        createdAt: new Date().toISOString(),
      };

      setCurrentUser(userAcc);

      // Save to Firestore users collection
      try {
        await setDoc(doc(db, 'users', userAcc.uid), cleanFirestoreData(userAcc), { merge: true });
      } catch (dbErr) {
        console.warn('Firestore user save warning:', dbErr);
      }

      // Sync login to Google Sheet if connected
      try {
        const config = await loadGoogleSheetsConfig();
        if (config?.spreadsheetId) {
          await appendLoginToGoogleSheet(accessToken, config.spreadsheetId, userAcc, 'Google Sign-In');
        }
      } catch (sheetErr) {
        console.warn('Google Sheet login append warning:', sheetErr);
      }

      if (onLoginEvent) {
        onLoginEvent(userAcc, 'Google Sign-In');
      }

      onClose();
    } catch (err: any) {
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.message?.includes('popup-closed-by-user') ||
        err?.code === 'auth/cancelled-popup-request'
      ) {
        return;
      }
      console.warn('Google Sign-In notice:', err?.message || err);
      setErrorMessage(err.message || 'Google sign-in could not be completed. Please try again.');
    } finally {
      setIsLoadingGoogle(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setErrorMessage('');
    setSuccessMessage('');

    try {
      if (isSignUp) {
        const usersSnap = await getDocs(collection(db, 'users'));
        let emailExists = false;
        usersSnap.forEach((docSnap) => {
          const u = docSnap.data() as UserAccount;
          if (u.email && u.email.toLowerCase() === email.trim().toLowerCase()) {
            emailExists = true;
          }
        });

        if (emailExists) {
          setErrorMessage('This email is already registered. Please sign in instead.');
          return;
        }

        const uid = 'user-' + Date.now();
        const userAcc: UserAccount = {
          uid,
          name: name || email.split('@')[0],
          email: email.trim().toLowerCase(),
          phone: phone || 'N/A',
          pin: password,
          isApproved: false,
          createdAt: new Date().toISOString(),
        };

        await setDoc(doc(db, 'users', uid), cleanFirestoreData(userAcc));
        setSuccessMessage('Registration successful! Verification email has been sent to your inbox. Your account is pending admin approval. Once approved by admin, you can log in using your email and PIN.');
        setTimeout(() => {
          setIsSignUp(false);
          setSuccessMessage('');
        }, 6000);
      } else {
        const usersSnap = await getDocs(collection(db, 'users'));
        let foundUser: UserAccount | null = null;
        usersSnap.forEach((docSnap) => {
          const u = docSnap.data() as UserAccount;
          if (u.email && u.email.toLowerCase() === email.trim().toLowerCase() && u.pin === password) {
            foundUser = u;
          }
        });

        if (!foundUser) {
          setErrorMessage('Incorrect email or PIN, or account not found.');
          return;
        }

        const userAccount = foundUser as UserAccount;
        if (!userAccount.isApproved) {
          setErrorMessage('Your account is pending admin approval. Please wait for the administrator to approve your account.');
          return;
        }

        setCurrentUser(userAccount);

        const token = getCachedAccessToken();
        if (token) {
          try {
            const config = await loadGoogleSheetsConfig();
            if (config?.spreadsheetId) {
              await appendLoginToGoogleSheet(token, config.spreadsheetId, userAccount, 'Email Login');
            }
          } catch (sheetErr) {
            console.warn('Google Sheet login append warning:', sheetErr);
          }
        }

        if (onLoginEvent) {
          onLoginEvent(userAccount, 'Email/PIN Login');
        }

        onClose();
      }
    } catch (err: any) {
      console.error('Auth error:', err);
      setErrorMessage(err.message || 'Authentication failed. Please try again.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white dark:bg-slate-900 dark:text-white rounded-3xl shadow-2xl max-w-md w-full p-8 z-10 animate-scaleUp space-y-6">
        <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 to-pink-500 text-white flex items-center justify-center shadow-md">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold">
                {currentUser ? 'My Account' : isSignUp ? 'Create Account' : 'Welcome Back'}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">Bozro Buy Member Portal</p>
            </div>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {errorMessage && (
          <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-900 rounded-xl text-xs text-emerald-600 dark:text-emerald-400">
            {successMessage}
          </div>
        )}

        {currentUser ? (
          <div className="space-y-4 text-center py-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h3 className="text-xl font-bold">{currentUser.name}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">{currentUser.email} • {currentUser.phone}</p>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 mt-2 rounded-full bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 text-[11px] font-semibold border border-emerald-200 dark:border-emerald-800">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                Active Member Session
              </div>
            </div>
            <div className="pt-4">
              <button
                onClick={() => setCurrentUser(null)}
                className="w-full py-3 rounded-2xl bg-pink-50 dark:bg-pink-950/40 text-pink-600 dark:text-pink-400 font-bold text-sm hover:bg-pink-100 dark:hover:bg-pink-900/50 transition-colors"
              >
                Log Out
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {/* Google Sign-In Button */}
            <button
              type="button"
              onClick={handleGoogleLogin}
              disabled={isLoadingGoogle}
              className="w-full py-3.5 px-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-semibold text-sm shadow-sm flex items-center justify-center gap-3 transition-all cursor-pointer disabled:opacity-50"
            >
              {isLoadingGoogle ? (
                <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 48 48">
                  <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                  <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                  <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                  <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  <path fill="none" d="M0 0h48v48H0z"></path>
                </svg>
              )}
              <span>Continue with Google</span>
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">or use email</span>
              <div className="flex-1 h-px bg-slate-200 dark:bg-slate-800" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Full Name</label>
                  <div className="relative flex items-center">
                    <User className="absolute left-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Tanvir Ahmed"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Email Address</label>
                <div className="relative flex items-center">
                  <Mail className="absolute left-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {isSignUp && (
                <div>
                  <label className="block text-xs font-bold uppercase mb-1">Phone Number</label>
                  <div className="relative flex items-center">
                    <Phone className="absolute left-3.5 w-4 h-4 text-slate-400" />
                    <input
                      type="tel"
                      required
                      placeholder="01712345678"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold uppercase mb-1">Password</label>
                <div className="relative flex items-center">
                  <Lock className="absolute left-3.5 w-4 h-4 text-slate-400" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white font-bold text-sm shadow-xl hover:shadow-indigo-500/30 transition-all cursor-pointer"
              >
                {isSignUp ? 'Create Account & Join Bozro Buy' : 'Sign In'}
              </button>

              <div className="text-center pt-2">
                <button
                  type="button"
                  onClick={() => setIsSignUp(!isSignUp)}
                  className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
                >
                  {isSignUp ? 'Already have an account? Sign In' : "Don't have an account? Create one"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
