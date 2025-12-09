'use client';
import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/core/store';
import { fetchProducts } from '@/core/store/slices/products.slice';
import './ProductList.css';
import { syncCartToBackend } from '@/core/store/slices/cart.slice';

const categories = ['ALL', 'FUTBOL', 'RUNNING', 'GYM', 'BASKET'];

export default function ProductList() {
  const dispatch = useAppDispatch();
  const { items, loading, error, total } = useAppSelector((s) => s.products);
  const [page, setPage] = useState(1);
  const [category, setCategory] = useState<string>('ALL');
  const limit = 4;

  useEffect(() => {
    const categoryParam = category !== 'ALL' ? category : undefined;
    dispatch(fetchProducts({ page, limit, category: categoryParam }));
  }, [dispatch, page, category]);

  const totalPages = total ? Math.ceil(total / limit) : 1;

  if (loading) return <p className="status-message">⏳ Cargando productos...</p>;
  if (error) return <p className="status-message error">❌ {error}</p>;

  return (
    <div className="product-wrapper">
      <h2 className="shop-title">🛍️ Catálogo de Productos</h2>

      {/* 🔍 Filtro por categoría */}
      <div className="filter-bar">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => {
              setCategory(c);
              setPage(1);
            }}
            className={`filter-btn ${category === c ? 'active' : ''}`}
          >
            {c === 'ALL' ? 'Todos' : c}
          </button>
        ))}
      </div>

      {/* 🧩 Productos */}
      {(!items || items.length === 0) && (
        <p className="status-message empty">No hay productos disponibles.</p>
      )}
      <div className="product-grid">
        {items.map((p) => (
          <div key={p.id} className="product-card">
            <img src={p.imageUrl} alt={p.name} className="product-image" />
            <div className="product-info">
              <h3 className="product-title">{p.name}</h3>
              <p className="product-category">{p.category}</p>
              <p className="product-price">${p.price.toFixed(2)}</p>
              <button
                onClick={() => {
                  dispatch(syncCartToBackend({ ...p, quantity: 1 }));
                }}
                className="add-btn"
              >
                Agregar al carrito
              </button>

            </div>
          </div>
        ))}
      </div>

      {/* 📄 Paginación */}
      <div className="pagination">
        <button
          disabled={page === 1}
          onClick={() => setPage((prev) => prev - 1)}
          className="page-btn"
        >
          ⬅️ Anterior
        </button>
        <span className="page-info">
          Página <strong>{page}</strong> de <strong>{totalPages}</strong>
        </span>
        <button
          disabled={page === totalPages}
          onClick={() => setPage((prev) => prev + 1)}
          className="page-btn"
        >
          Siguiente ➡️
        </button>
      </div>
    </div>
  );
}
