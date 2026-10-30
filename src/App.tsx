import React from 'react';
import { AuthProvider } from './context/AuthContext';
import { ShopProvider } from './context/ShopContext';
import { AnnouncementBar } from './components/AnnouncementBar';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { TrustBar } from './components/TrustBar';
import { CategoryGrid } from './components/CategoryGrid';
import { CatalogSection } from './components/CatalogSection';
import { OlfactoryStory } from './components/OlfactoryStory';
import { Footer } from './components/Footer';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { OrderSuccessModal } from './components/OrderSuccessModal';
import { WishlistModal } from './components/WishlistModal';
import { AuthModal } from './components/AuthModal';
import { OrderEmailPreviewModal } from './components/OrderEmailPreviewModal';
import { OrderHistoryModal } from './components/OrderHistoryModal';
import { AdminVaultModal } from './components/AdminVaultModal';
import { UserProfileModal } from './components/UserProfileModal';
import { FloatingCartButton } from './components/FloatingCartButton';
import { ToastContainer } from './components/ToastContainer';

export default function App() {
  return (
    <AuthProvider>
      <ShopProvider>
        <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 flex flex-col font-sans selection:bg-[#d4af37]/30 selection:text-amber-200 w-full max-w-full overflow-x-hidden relative">
          <AnnouncementBar />
          <Navbar />
          <main className="flex-1 w-full max-w-full overflow-x-hidden">
            <HeroSection />
            <TrustBar />
            <CategoryGrid />
            <CatalogSection />
            <OlfactoryStory />
          </main>
          <Footer />

          {/* Interactive Modals and Drawers */}
          <QuickViewModal />
          <CartDrawer />
          <CheckoutModal />
          <OrderSuccessModal />
          <WishlistModal />
          <AuthModal />
          <UserProfileModal />
          <OrderEmailPreviewModal />
          <OrderHistoryModal />
          <AdminVaultModal />
          <FloatingCartButton />
          <ToastContainer />
        </div>
      </ShopProvider>
    </AuthProvider>
  );
}
