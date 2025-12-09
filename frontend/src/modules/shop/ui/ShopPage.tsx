'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/core/store';
import { logout } from '@/modules/auth/application/auth.slice';
import { clearToast } from '@/core/store/slices/cart.slice';
import CartView from '@/modules/shop/ui/CartView';
import ProductList from '@/modules/shop/ui/ProductList';
import './ShopPage.css';
import withAuth from '@/core/auth/withAuth'; // 👈 Importa el protector

function ShopPage() {
  const [view, setView] = useState<'products' | 'cart'>('products');
  const dispatch = useAppDispatch();
  const router = useRouter();

  // 👇 Trae el toast global del slice del carrito
  const { toast } = useAppSelector((s) => s.cart);

  const handleLogout = () => {
    dispatch(logout());
    router.push('/login');
  };

  // ⏱️ Auto-oculta el toast después de 2.5 segundos
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        dispatch(clearToast());
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [toast, dispatch]);

  return (
    <main className="shop-page">
      {/* ✅ TOAST GLOBAL */}
      {toast && (
        <div className="toast-global">
          {toast}
        </div>
      )}

      <header className="shop-header">
        <div className="shop-tabs">
          <button
            onClick={() => setView('products')}
            className={`shop-tab ${view === 'products' ? 'active' : ''}`}
          >
            🛍️ Ver productos
          </button>
          <button
            onClick={() => setView('cart')}
            className={`shop-tab ${view === 'cart' ? 'active' : ''}`}
          >
            🛒 Ver carrito
          </button>
        </div>

        <button onClick={handleLogout} className="logout-btn">
          🚪 Cerrar sesión
        </button>
      </header>

      <section className="shop-content">
        {view === 'products' ? <ProductList /> : <CartView />}
      </section>
    </main>
  );
}

export default withAuth(ShopPage);
