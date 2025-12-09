'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import { useAppDispatch, useAppSelector } from '@/core/store';
import { loginThunk } from '../application/auth.slice';
import './LoginForm.css';

export default function LoginForm() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { loading, error, token } = useAppSelector((s) => s.auth);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  useEffect(() => {
    if (token) {
      const timer = setTimeout(() => router.push('/shop'), 800);
      return () => clearTimeout(timer);
    }
  }, [token, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(loginThunk({ email, password }));
  };

  return (
    <div className="login-container">
      <motion.div
        className="login-card"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
      >
        <h1 className="login-title">Iniciar sesión</h1>
        <p className="login-subtitle">Bienvenido de nuevo 🌿</p>

        <form onSubmit={handleSubmit} className="login-form">
          <label className="login-label">
            Correo
            <input
              type="email"
              className="login-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tu@correo.com"
              required
            />
          </label>

          <label className="login-label">
            Contraseña
            <input
              type="password"
              className="login-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="********"
              required
            />
          </label>

          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            disabled={loading}
            type="submit"
            className={`login-button ${loading ? 'disabled' : ''}`}
          >
            {loading ? 'Iniciando...' : 'Entrar'}
          </motion.button>

          {error && <p className="login-error">{error}</p>}
          {token && <p className="login-success">✅ Sesión iniciada correctamente</p>}
        </form>

        <p className="login-footer">
          ¿No tienes cuenta?{' '}
          <a href="/register" className="login-link">
            Regístrate aquí
          </a>
        </p>
      </motion.div>
    </div>
  );
}
