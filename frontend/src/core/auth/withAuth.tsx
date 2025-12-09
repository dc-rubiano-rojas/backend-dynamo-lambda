'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import './withAuth.css';

export default function withAuth<P>(WrappedComponent: React.ComponentType<P>) {
  return function ProtectedRoute(props: P) {
    const router = useRouter();
    const [checking, setChecking] = useState(true);

    useEffect(() => {
      const token = localStorage.getItem('token');
      if (!token) {
        router.replace('/login');
      } else {
        setTimeout(() => setChecking(false), 1000); // pequeño delay visual
      }
    }, [router]);

    if (checking)
      return (
        <div className="auth-loading">
          <div className="spinner"></div>
          <p className="loading-text">🔒 Verificando sesión...</p>
        </div>
      );

    return <WrappedComponent {...props} />;
  };
}
