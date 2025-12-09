'use client';
import { useAppDispatch, useAppSelector } from '@/core/store';
import { removeFromCart, clearCart } from '@/core/store/slices/cart.slice';
import axiosClientApi from '@/core/config/axiosClientApi';
import './CartView.css';
import { useState } from 'react';

export default function CartView() {
  const dispatch = useAppDispatch();
  const { items } = useAppSelector((s) => s.cart);
  const [toast, setToast] = useState<string | null>(null);
  const [email, setEmail] = useState('camilo@example.com'); // temporal

  const handleCheckout = async () => {
    try {
      if (!items.length) return;
      const emaillocal = localStorage.getItem('email') || ''; // Simula usuario logueado

      await axiosClientApi.post(
        '/checkout',
        { items, email: emaillocal },
        {
          headers: { 'x-user-id': emaillocal },
        }
      );
      console.log('====================================');
      console.log('Checkout exitoso!');
      console.log('====================================');

      dispatch(clearCart());
      alert('✅ Compra realizada con éxito')
      setTimeout(() => setToast(null), 2500);
    } catch (error) {
      console.error(error);
      setToast('❌ Error al procesar la compra');
      setTimeout(() => setToast(null), 2500);
    }
  };

  if (!items.length)
    return <p className="cart-empty">Tu carrito está vacío 🛒</p>;

  const total = items.reduce((acc, item) => acc + item.price * item.quantity, 0);

  return (
    <div className="cart-container">
      {toast && <div className="toast">{toast}</div>}
      <h2 className="cart-title">🛍️ Tu carrito</h2>

      <div className="cart-list">
        {items.map((item) => (
          <div key={item.id} className="cart-item">
            <div className="cart-info">
              <h3>{item.name}</h3>
              <p className="cart-quantity">Cantidad: {item.quantity}</p>
            </div>
            <div className="cart-actions">
              <span className="cart-price">
                ${(item.price * item.quantity).toFixed(2)}
              </span>
              <button
                onClick={() => dispatch(removeFromCart(item.id))}
                className="remove-btn"
              >
                ✖
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="cart-footer">
        <div className="cart-total">
          <span>Total:</span>
          <strong>${total.toFixed(2)}</strong>
        </div>
        <button onClick={handleCheckout} className="checkout-btn">
          💳 Pagar ahora
        </button>
      </div>
    </div>
  );
}
