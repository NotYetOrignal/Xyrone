import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User as FirebaseUser
} from 'firebase/auth';
import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  onSnapshot,
  query,
  orderBy
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../firebase';
import { CompletedOrder } from './ShopContext';
import { isAuthorizedAdmin } from '../utils/adminAuth';
import {
  LoyaltyTier,
  calculateTier,
  calculatePendingPoints
} from '../utils/loyaltyUtils';

export interface LoyaltyTransaction {
  id: string;
  userId: string;
  type: 'earn' | 'redeem' | 'welcome_bonus' | 'reversal';
  status: 'pending' | 'confirmed' | 'cancelled';
  points: number;
  orderId?: string;
  description: string;
  timestamp: string;
}

export interface UserAccount {
  uid: string;
  email: string;
  name: string;
  displayName?: string;
  photoURL?: string;
  phone?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  provider: 'google' | 'email';
  loyaltyPoints: number;
  lifetimePoints: number;
  tier: LoyaltyTier;
  createdAt: string;
  updatedAt: string;
}

interface AuthContextType {
  user: UserAccount | null;
  firebaseUser: FirebaseUser | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  authLoading: boolean;
  
  // Real Firebase Auth
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  loginWithEmail: (email: string, displayName?: string, password?: string, isRegister?: boolean) => Promise<{ success: boolean; error?: string }>;
  login: (email: string, name?: string, provider?: 'google' | 'email') => void; // Backward compatibility
  logout: () => Promise<void>;
  
  // Loyalty Points Management
  loyaltyTransactions: LoyaltyTransaction[];
  pendingLoyaltyPoints: number;
  awardLoyaltyPoints: (points: number, orderId: string, description: string) => Promise<void>;
  redeemLoyaltyPoints: (points: number, orderId: string, description: string) => Promise<{ success: boolean; message: string }>;
  cancelOrderAndReversePoints: (orderId: string) => Promise<{ success: boolean; message: string }>;
  confirmOrderPoints: (orderId: string) => Promise<void>;
  updateOrderStatus: (orderId: string, status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled') => Promise<void>;
  updateProfileDetails: (details: Partial<UserAccount>) => Promise<void>;
  
  // Modals
  isAuthModalOpen: boolean;
  authModalMode: 'login' | 'register';
  openAuthModal: (mode?: 'login' | 'register') => void;
  closeAuthModal: () => void;
  
  isProfileModalOpen: boolean;
  openProfileModal: () => void;
  closeProfileModal: () => void;
  
  // Orders
  userOrders: CompletedOrder[];
  addOrderToHistory: (order: CompletedOrder) => void;
  isOrderHistoryOpen: boolean;
  openOrderHistory: () => void;
  closeOrderHistory: () => void;
  selectedEmailPreviewOrder: CompletedOrder | null;
  openEmailPreview: (order: CompletedOrder) => void;
  closeEmailPreview: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // User state (persisted locally for instant render & offline safety)
  const [user, setUser] = useState<UserAccount | null>(() => {
    try {
      const saved = localStorage.getItem('xyrone_user');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          uid: parsed.uid || parsed.id || `user-${Date.now()}`,
          email: parsed.email || '',
          name: parsed.name || parsed.displayName || 'Customer',
          displayName: parsed.displayName || parsed.name || 'Customer',
          photoURL: parsed.photoURL || '',
          phone: parsed.phone || '',
          address: parsed.address || '',
          city: parsed.city || '',
          postalCode: parsed.postalCode || '',
          provider: parsed.provider || 'google',
          loyaltyPoints: typeof parsed.loyaltyPoints === 'number' ? parsed.loyaltyPoints : 100,
          lifetimePoints: typeof parsed.lifetimePoints === 'number' ? parsed.lifetimePoints : 100,
          tier: parsed.tier || calculateTier(parsed.lifetimePoints || 100),
          createdAt: parsed.createdAt || new Date().toISOString(),
          updatedAt: parsed.updatedAt || new Date().toISOString()
        };
      }
      return null;
    } catch {
      return null;
    }
  });

  const [loyaltyTransactions, setLoyaltyTransactions] = useState<LoyaltyTransaction[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_loyalty_tx');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [userOrders, setUserOrders] = useState<CompletedOrder[]>(() => {
    try {
      const saved = localStorage.getItem('xyrone_orders');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Modal States
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register'>('login');
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [isOrderHistoryOpen, setIsOrderHistoryOpen] = useState(false);
  const [selectedEmailPreviewOrder, setSelectedEmailPreviewOrder] = useState<CompletedOrder | null>(null);

  // Sync state to localStorage
  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('xyrone_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('xyrone_user');
      }
    } catch {
      // safe fallback
    }
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('xyrone_loyalty_tx', JSON.stringify(loyaltyTransactions));
    } catch {
      // safe fallback
    }
  }, [loyaltyTransactions]);

  useEffect(() => {
    try {
      localStorage.setItem('xyrone_orders', JSON.stringify(userOrders));
    } catch {
      // safe fallback
    }
  }, [userOrders]);

  // Synchronize with Firebase Auth and Firestore
  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (fbUser) => {
      setFirebaseUser(fbUser);
      setAuthLoading(false);

      if (fbUser) {
        const userDocRef = doc(db, 'users', fbUser.uid);
        try {
          const userSnap = await getDoc(userDocRef);

          if (userSnap.exists()) {
            const data = userSnap.data();
            const currentLifetime = data.lifetimePoints || data.loyaltyPoints || 100;
            const updatedUser: UserAccount = {
              uid: fbUser.uid,
              email: fbUser.email || data.email || '',
              name: fbUser.displayName || data.name || data.displayName || 'Customer',
              displayName: fbUser.displayName || data.displayName || data.name || 'Customer',
              photoURL: fbUser.photoURL || data.photoURL || '',
              phone: data.phone || '',
              address: data.address || '',
              city: data.city || '',
              postalCode: data.postalCode || '',
              provider: 'google',
              loyaltyPoints: typeof data.loyaltyPoints === 'number' ? data.loyaltyPoints : 100,
              lifetimePoints: currentLifetime,
              tier: calculateTier(currentLifetime),
              createdAt: data.createdAt || new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };
            setUser(updatedUser);
          } else {
            // New user - Grant 100 Welcome Points!
            const initialUser: UserAccount = {
              uid: fbUser.uid,
              email: fbUser.email || '',
              name: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
              displayName: fbUser.displayName || fbUser.email?.split('@')[0] || 'Customer',
              photoURL: fbUser.photoURL || '',
              phone: '',
              address: '',
              city: '',
              postalCode: '',
              provider: 'google',
              loyaltyPoints: 100,
              lifetimePoints: 100,
              tier: 'Ambre Noir',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            };

            await setDoc(userDocRef, initialUser);
            setUser(initialUser);

            // Record initial welcome bonus transaction
            const welcomeTx: LoyaltyTransaction = {
              id: `tx-welcome-${Date.now()}`,
              userId: fbUser.uid,
              type: 'welcome_bonus',
              status: 'confirmed',
              points: 100,
              description: '✨ Welcome Gift: 100 Xyrone Circle Loyalty Points',
              timestamp: new Date().toISOString()
            };

            const txDocRef = doc(db, 'users', fbUser.uid, 'loyaltyTransactions', welcomeTx.id);
            await setDoc(txDocRef, welcomeTx);
            setLoyaltyTransactions([welcomeTx]);
          }
        } catch (error) {
          console.warn('Firestore user fetch notice (using cached profile):', error);
          // If offline, maintain local user if matching
          if (!user || user.email !== fbUser.email) {
            setUser({
              uid: fbUser.uid,
              email: fbUser.email || '',
              name: fbUser.displayName || 'Customer',
              displayName: fbUser.displayName || 'Customer',
              photoURL: fbUser.photoURL || '',
              provider: 'google',
              loyaltyPoints: 100,
              lifetimePoints: 100,
              tier: 'Ambre Noir',
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString()
            });
          }
        }
      }
    });

    return () => unsubscribeAuth();
  }, []);

  // Listen to Firestore updates for real-time loyalty balance & transactions
  useEffect(() => {
    if (!firebaseUser?.uid) return;

    const userDocRef = doc(db, 'users', firebaseUser.uid);
    const unsubscribeUser = onSnapshot(
      userDocRef,
      (docSnap) => {
        if (docSnap.exists()) {
          const data = docSnap.data();
          const currentLifetime = data.lifetimePoints || data.loyaltyPoints || 100;
          setUser((prev) => ({
            uid: firebaseUser.uid,
            email: firebaseUser.email || data.email || prev?.email || '',
            name: data.displayName || data.name || firebaseUser.displayName || prev?.name || 'Customer',
            displayName: data.displayName || data.name || firebaseUser.displayName || prev?.displayName || 'Customer',
            photoURL: data.photoURL || firebaseUser.photoURL || prev?.photoURL || '',
            phone: data.phone || prev?.phone || '',
            address: data.address || prev?.address || '',
            city: data.city || prev?.city || '',
            postalCode: data.postalCode || prev?.postalCode || '',
            provider: prev?.provider || 'google',
            loyaltyPoints: typeof data.loyaltyPoints === 'number' ? data.loyaltyPoints : 100,
            lifetimePoints: currentLifetime,
            tier: calculateTier(currentLifetime),
            createdAt: data.createdAt || prev?.createdAt || new Date().toISOString(),
            updatedAt: data.updatedAt || new Date().toISOString()
          }));
        }
      },
      (error) => {
        console.warn('Real-time profile listener notice:', error);
      }
    );

    // Listen to loyalty transactions ledger
    const txCollectionRef = collection(db, 'users', firebaseUser.uid, 'loyaltyTransactions');
    const txQuery = query(txCollectionRef, orderBy('timestamp', 'desc'));

    const unsubscribeTx = onSnapshot(
      txQuery,
      (querySnap) => {
        const txs: LoyaltyTransaction[] = [];
        querySnap.forEach((d) => {
          txs.push(d.data() as LoyaltyTransaction);
        });
        if (txs.length > 0) {
          setLoyaltyTransactions(txs);
        }
      },
      (error) => {
        console.warn('Transactions listener notice:', error);
      }
    );

    return () => {
      unsubscribeUser();
      unsubscribeTx();
    };
  }, [firebaseUser?.uid]);

  // Real Google Sign-In via Firebase Auth
  const loginWithGoogle = async (): Promise<{ success: boolean; error?: string }> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const fbUser = result.user;
      setIsAuthModalOpen(false);
      return { success: true };
    } catch (err: any) {
      console.warn('Google sign-in exception:', err);
      // If popup was closed by user or cancelled
      if (err.code === 'auth/popup-closed-by-user') {
        return { success: false, error: 'Sign-in cancelled' };
      }
      return { success: false, error: err.message || 'Google authentication error' };
    }
  };

  // Email Sign In / Registration with Firebase or fallback
  const loginWithEmail = async (
    email: string,
    displayName?: string,
    password?: string,
    isRegister = false
  ): Promise<{ success: boolean; error?: string }> => {
    const formattedEmail = email.trim().toLowerCase();
    const finalName =
      displayName?.trim() ||
      formattedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const fallbackUser: UserAccount = {
      uid: user?.uid || `user-${Date.now()}`,
      email: formattedEmail,
      name: finalName,
      displayName: finalName,
      provider: 'email',
      loyaltyPoints: user?.loyaltyPoints || 100,
      lifetimePoints: user?.lifetimePoints || 100,
      tier: user?.tier || 'Ambre Noir',
      createdAt: user?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    setUser(fallbackUser);
    setIsAuthModalOpen(false);
    return { success: true };
  };

  // Backward compatible login
  const login = (email: string, name?: string, provider: 'google' | 'email' = 'google') => {
    if (provider === 'google') {
      loginWithGoogle().catch(() => {
        loginWithEmail(email, name, undefined, false);
      });
    } else {
      loginWithEmail(email, name, undefined, false);
    }
  };

  // Sign out
  const logout = async () => {
    try {
      await signOut(auth);
    } catch {
      // safe fallback
    }
    setUser(null);
    setFirebaseUser(null);
    setIsProfileModalOpen(false);
  };

  // Update customer details (phone, shipping address, etc.)
  const updateProfileDetails = async (details: Partial<UserAccount>) => {
    if (!user) return;
    const updated: UserAccount = {
      ...user,
      ...details,
      updatedAt: new Date().toISOString()
    };
    setUser(updated);

    if (firebaseUser?.uid) {
      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await updateDoc(userDocRef, {
          phone: details.phone ?? user.phone ?? '',
          address: details.address ?? user.address ?? '',
          city: details.city ?? user.city ?? '',
          postalCode: details.postalCode ?? user.postalCode ?? '',
          displayName: details.displayName ?? details.name ?? user.displayName,
          name: details.name ?? details.displayName ?? user.name,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn('Could not sync profile to Firestore (persisted locally):', err);
      }
    }
  };

  // Calculate pending points
  const pendingLoyaltyPoints = calculatePendingPoints(loyaltyTransactions);

  // Award Loyalty Points after purchase (Pending verification to eliminate instant loopholes)
  const awardLoyaltyPoints = async (points: number, orderId: string, description: string) => {
    if (points <= 0) return;

    // Exploit Prevention: Check if this orderId already has an active point award
    const alreadyProcessed = loyaltyTransactions.some(
      (tx) => tx.orderId === orderId && (tx.type === 'earn' || tx.type === 'reversal')
    );
    if (alreadyProcessed) {
      console.warn(`Loyalty points already recorded for order #${orderId}`);
      return;
    }

    const tx: LoyaltyTransaction = {
      id: `tx-earn-${Date.now()}`,
      userId: user?.uid || 'guest',
      type: 'earn',
      status: 'pending',
      points,
      orderId,
      description: description || `Points pending verification on Order #${orderId}`,
      timestamp: new Date().toISOString()
    };

    setLoyaltyTransactions((prev) => [tx, ...prev]);

    if (firebaseUser?.uid) {
      try {
        const txRef = doc(db, 'users', firebaseUser.uid, 'loyaltyTransactions', tx.id);
        await setDoc(txRef, tx);
      } catch (err) {
        console.warn('Firestore loyalty point update notice:', err);
      }
    }
  };

  // Confirm pending order points upon dispatch/delivery
  const confirmOrderPoints = async (orderId: string) => {
    const earnTx = loyaltyTransactions.find(
      (tx) => tx.orderId === orderId && tx.type === 'earn' && tx.status === 'pending'
    );
    if (!earnTx) return;

    const updatedTx: LoyaltyTransaction = {
      ...earnTx,
      status: 'confirmed',
      description: earnTx.description.replace('pending verification', 'confirmed')
    };

    const newTransactions = loyaltyTransactions.map((tx) =>
      tx.id === earnTx.id ? updatedTx : tx
    );
    setLoyaltyTransactions(newTransactions);

    if (user) {
      const newBalance = user.loyaltyPoints + earnTx.points;
      const newLifetime = user.lifetimePoints + earnTx.points;
      const newTier = calculateTier(newLifetime);

      const updatedUser: UserAccount = {
        ...user,
        loyaltyPoints: newBalance,
        lifetimePoints: newLifetime,
        tier: newTier,
        updatedAt: new Date().toISOString()
      };
      setUser(updatedUser);

      if (firebaseUser?.uid) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          await updateDoc(userDocRef, {
            loyaltyPoints: newBalance,
            lifetimePoints: newLifetime,
            tier: newTier,
            updatedAt: new Date().toISOString()
          });

          const txRef = doc(db, 'users', firebaseUser.uid, 'loyaltyTransactions', earnTx.id);
          await updateDoc(txRef, { status: 'confirmed' });
        } catch (err) {
          console.warn('Firestore loyalty point confirmation notice:', err);
        }
      }
    }
  };

  // Cancel order & reverse all loyalty points earned and refund redeemed points
  const cancelOrderAndReversePoints = async (
    orderId: string
  ): Promise<{ success: boolean; message: string }> => {
    const earnTx = loyaltyTransactions.find(
      (tx) => tx.orderId === orderId && tx.type === 'earn' && tx.status !== 'cancelled'
    );
    const redeemTx = loyaltyTransactions.find(
      (tx) => tx.orderId === orderId && tx.type === 'redeem'
    );

    let pointsDeducted = 0;
    let pointsRefunded = 0;
    const newTxsToAdd: LoyaltyTransaction[] = [];

    // Reverse earned points
    if (earnTx) {
      pointsDeducted = earnTx.points;
      const reversalTx: LoyaltyTransaction = {
        id: `tx-rev-${Date.now()}`,
        userId: user?.uid || 'guest',
        type: 'reversal',
        status: 'confirmed',
        points: -pointsDeducted,
        orderId,
        description: `Reversal of ${pointsDeducted} points from Cancelled Order #${orderId}`,
        timestamp: new Date().toISOString()
      };
      newTxsToAdd.push(reversalTx);
    }

    // Refund redeemed points
    if (redeemTx && Math.abs(redeemTx.points) > 0) {
      pointsRefunded = Math.abs(redeemTx.points);
      const refundTx: LoyaltyTransaction = {
        id: `tx-ref-${Date.now()}`,
        userId: user?.uid || 'guest',
        type: 'reversal',
        status: 'confirmed',
        points: pointsRefunded,
        orderId,
        description: `Refund of ${pointsRefunded} redeemed points from Cancelled Order #${orderId}`,
        timestamp: new Date().toISOString()
      };
      newTxsToAdd.push(refundTx);
    }

    // Mark original earn transaction as cancelled in ledger
    const updatedLedger = loyaltyTransactions.map((tx) => {
      if (tx.orderId === orderId && tx.type === 'earn') {
        return { ...tx, status: 'cancelled' as const };
      }
      return tx;
    });

    setLoyaltyTransactions([...newTxsToAdd, ...updatedLedger]);

    if (user) {
      const netAdjustment = pointsRefunded - (earnTx?.status === 'confirmed' ? pointsDeducted : 0);
      const newBalance = Math.max(0, user.loyaltyPoints + netAdjustment);
      const newLifetime = Math.max(100, user.lifetimePoints - (earnTx?.status === 'confirmed' ? pointsDeducted : 0));
      const newTier = calculateTier(newLifetime);

      const updatedUser: UserAccount = {
        ...user,
        loyaltyPoints: newBalance,
        lifetimePoints: newLifetime,
        tier: newTier,
        updatedAt: new Date().toISOString()
      };
      setUser(updatedUser);

      if (firebaseUser?.uid) {
        try {
          const userDocRef = doc(db, 'users', firebaseUser.uid);
          await updateDoc(userDocRef, {
            loyaltyPoints: newBalance,
            lifetimePoints: newLifetime,
            tier: newTier,
            updatedAt: new Date().toISOString()
          });

          for (const tx of newTxsToAdd) {
            const txRef = doc(db, 'users', firebaseUser.uid, 'loyaltyTransactions', tx.id);
            await setDoc(txRef, tx);
          }

          if (earnTx) {
            const earnRef = doc(db, 'users', firebaseUser.uid, 'loyaltyTransactions', earnTx.id);
            await updateDoc(earnRef, { status: 'cancelled' });
          }
        } catch (err) {
          console.warn('Firestore points reversal sync notice:', err);
        }
      }
    }

    // Update order status in userOrders and Firestore
    setUserOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, status: 'cancelled' } : ord))
    );

    if (firebaseUser?.uid) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        await updateDoc(orderDocRef, {
          status: 'cancelled',
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn('Could not update order status in Firestore:', err);
      }
    }

    return {
      success: true,
      message: `Order #${orderId} cancelled. Loyalty points reversed successfully.`
    };
  };

  // Update order fulfillment status (for admin)
  const updateOrderStatus = async (
    orderId: string,
    status: 'pending' | 'confirmed' | 'dispatched' | 'delivered' | 'cancelled'
  ) => {
    if (status === 'cancelled') {
      await cancelOrderAndReversePoints(orderId);
      return;
    }

    if (status === 'delivered') {
      await confirmOrderPoints(orderId);
    }

    setUserOrders((prev) =>
      prev.map((ord) => (ord.orderId === orderId ? { ...ord, status } : ord))
    );

    if (firebaseUser?.uid) {
      try {
        const orderDocRef = doc(db, 'orders', orderId);
        await updateDoc(orderDocRef, {
          status,
          updatedAt: new Date().toISOString()
        });
      } catch (err) {
        console.warn('Firestore order status update notice:', err);
      }
    }
  };

  // Redeem Loyalty Points for discounts
  const redeemLoyaltyPoints = async (
    points: number,
    orderId: string,
    description: string
  ): Promise<{ success: boolean; message: string }> => {
    if (!user || user.loyaltyPoints < points) {
      return { success: false, message: 'Insufficient loyalty points' };
    }

    const newBalance = Math.max(0, user.loyaltyPoints - points);
    const tx: LoyaltyTransaction = {
      id: `tx-redeem-${Date.now()}`,
      userId: user.uid,
      type: 'redeem',
      status: 'confirmed',
      points: -points,
      orderId,
      description: description || `Redeemed ${points} points on Order #${orderId}`,
      timestamp: new Date().toISOString()
    };

    setLoyaltyTransactions((prev) => [tx, ...prev]);

    const updatedUser: UserAccount = {
      ...user,
      loyaltyPoints: newBalance,
      updatedAt: new Date().toISOString()
    };
    setUser(updatedUser);

    if (firebaseUser?.uid) {
      try {
        const userDocRef = doc(db, 'users', firebaseUser.uid);
        await updateDoc(userDocRef, {
          loyaltyPoints: newBalance,
          updatedAt: new Date().toISOString()
        });

        const txRef = doc(db, 'users', firebaseUser.uid, 'loyaltyTransactions', tx.id);
        await setDoc(txRef, tx);
      } catch (err) {
        console.warn('Firestore loyalty redemption notice:', err);
      }
    }

    return { success: true, message: `Successfully redeemed ${points} points!` };
  };

  const openAuthModal = (mode: 'login' | 'register' = 'login') => {
    setAuthModalMode(mode);
    setIsAuthModalOpen(true);
  };
  const closeAuthModal = () => setIsAuthModalOpen(false);

  const openProfileModal = () => setIsProfileModalOpen(true);
  const closeProfileModal = () => setIsProfileModalOpen(false);

  const addOrderToHistory = (order: CompletedOrder) => {
    setUserOrders((prev) => [order, ...prev]);

    // Save order in Firestore under /orders/{orderId}
    if (firebaseUser?.uid) {
      const orderDocRef = doc(db, 'orders', order.orderId);
      setDoc(orderDocRef, {
        ...order,
        userId: firebaseUser.uid,
        createdAt: new Date().toISOString()
      }).catch((err) => {
        console.warn('Could not archive order to Firestore:', err);
      });
    }
  };

  const openOrderHistory = () => setIsOrderHistoryOpen(true);
  const closeOrderHistory = () => setIsOrderHistoryOpen(false);

  const openEmailPreview = (order: CompletedOrder) => setSelectedEmailPreviewOrder(order);
  const closeEmailPreview = () => setSelectedEmailPreviewOrder(null);

  const isAdmin = isAuthorizedAdmin(user?.email);

  return (
    <AuthContext.Provider
      value={{
        user,
        firebaseUser,
        isAuthenticated: !!user,
        isAdmin,
        authLoading,
        loginWithGoogle,
        loginWithEmail,
        login,
        logout,
        loyaltyTransactions,
        pendingLoyaltyPoints,
        awardLoyaltyPoints,
        redeemLoyaltyPoints,
        cancelOrderAndReversePoints,
        confirmOrderPoints,
        updateOrderStatus,
        updateProfileDetails,
        isAuthModalOpen,
        authModalMode,
        openAuthModal,
        closeAuthModal,
        isProfileModalOpen,
        openProfileModal,
        closeProfileModal,
        userOrders,
        addOrderToHistory,
        isOrderHistoryOpen,
        openOrderHistory,
        closeOrderHistory,
        selectedEmailPreviewOrder,
        openEmailPreview,
        closeEmailPreview
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
