'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { registerThunk } from '../application/auth.slice';
import { useAppDispatch, useAppSelector } from '@/core/store';
import './RegisterForm.css';

export default function RegisterForm() {
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);
  const [form, setForm] = useState({ name: '', email: '', password: '' });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch(registerThunk(form));
  };

  return (
    <div className="register-container">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="register-card"
      >
        <h1 className="register-title">Crear cuenta</h1>
        <p className="register-subtitle">Únete a nuestra comunidad 🌿</p>

        <form onSubmit={handleSubmit} className="register-form">
          <label className="register-label">
            Nombre
            <input
              type="text"
              className="register-input"
              placeholder="Tu nombre"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
          </label>

          <label className="register-label">
            Correo
            <input
              type="email"
              className="register-input"
              placeholder="tu@correo.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
            />
          </label>

          <label className="register-label">
            Contraseña
            <input
              type="password"
              className="register-input"
              placeholder="********"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              required
            />
          </label>

          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            disabled={loading}
            type="submit"
            className={`register-button ${loading ? 'disabled' : ''}`}
          >
            {loading ? 'Registrando...' : 'Registrar'}
          </motion.button>

          {error && <p className="register-error">{error}</p>}
        </form>

        <p className="register-footer">
          ¿Ya tienes cuenta?{' '}
          <a href="/login" className="register-link">
            Inicia sesión aquí
          </a>
        </p>
      </motion.div>
    </div>
  );
}
