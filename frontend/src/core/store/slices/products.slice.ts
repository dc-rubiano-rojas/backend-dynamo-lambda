import axiosClient from '@/core/config/axiosClientApi';
import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (
    { page = 1, limit = 4, category }: { page?: number; limit?: number; category?: string },
    { rejectWithValue }
  ) => {
    try {
      const params = new URLSearchParams();
      params.append('page', page.toString());
      params.append('limit', limit.toString());
      if (category) params.append('category', category);

      const res = await axiosClient.get(`/products?${params.toString()}`);
      console.log('✅ API Response:', res.data);

      if (Array.isArray(res.data?.data)) {
        return { items: res.data.data, total: res.data.total || res.data.data.length };
      }

      console.warn('⚠️ Respuesta inesperada del backend:', res.data);
      return { items: [], total: 0 };
    } catch (error: any) {
      console.error('❌ Error al obtener productos:', error);
      return rejectWithValue(
        error.response?.data?.message || 'No se pudieron cargar los productos'
      );
    }
  }
);

const productsSlice = createSlice({
  name: 'products',
  initialState: {
    items: [] as any[],
    total: 0,
    loading: false,
    error: null as string | null,
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items;
        state.total = action.payload.total;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export default productsSlice.reducer;
