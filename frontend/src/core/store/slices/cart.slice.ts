'use client';
import axiosClientApi from "@/core/config/axiosClientApi";
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  imageUrl?: string;
  category?: string;
}

interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
  toast: string | null; // ✅ NUEVO: manejo de mensajes globales
}

const initialState: CartState = {
  items: [],
  loading: false,
  error: null,
  toast: null,
};

// 🟢 Obtener carrito del backend al cargar
export const fetchCartFromBackend = createAsyncThunk(
  "cart/fetchCartFromBackend",
  async (_, { rejectWithValue }) => {
    try {
      const email = localStorage.getItem("email") || "guest@example.com";
      const res = await axiosClientApi.get(`/cart/items`, {
        headers: { "x-user-id": email },
      });

      if (res.data && Array.isArray(res.data)) {
        console.log("🛒 Carrito cargado desde backend:", res.data);
        return res.data;
      } else {
        console.warn("⚠️ Respuesta inesperada del backend:", res.data);
        return [];
      }
    } catch (error: any) {
      console.error("❌ Error al obtener carrito:", error);
      return rejectWithValue("Error al obtener el carrito del backend");
    }
  }
);

// 🟢 Agregar producto al carrito y sincronizar con backend
export const syncCartToBackend = createAsyncThunk(
  "cart/syncCartToBackend",
  async (item: CartItem, { rejectWithValue }) => {
    try {
      if (!item || !item.id) {
        console.warn("⚠️ syncCartToBackend recibió un item inválido:", item);
        return rejectWithValue("Item inválido");
      }
      const emaillocal = localStorage.getItem("email") || "";

      await axiosClientApi.post(
        "/cart/items",
        {
          productId: item.id,
          quantity: item.quantity,
        },
        {
          headers: { "x-user-id": emaillocal },
        }
      );

      console.log("✅ Producto sincronizado con backend");
      return item;
    } catch (error: any) {
      console.error("❌ Error al sincronizar carrito:", error);
      return rejectWithValue(
        error.response?.data?.message ||
          "Error al sincronizar el producto con el backend"
      );
    }
  }
);

// 🔴 Eliminar producto del carrito y sincronizar con backend
export const removeFromCart = createAsyncThunk(
  "cart/removeFromCart",
  async (productId: string, { rejectWithValue }) => {
    if (!productId) {
      console.warn("⚠️ removeFromCart recibió un productId inválido:", productId);
      return rejectWithValue("ID de producto inválido");
    }

    try {
      const emaillocal = localStorage.getItem("email") || "";
      const response = await axiosClientApi.delete(`/cart/items/${productId}`, {
        headers: { "x-user-id": emaillocal },
        timeout: 5000,
      });

      console.log("🗑️ Producto eliminado del backend:", response.data);
      return productId;
    } catch (error: any) {
      let message = "Error al eliminar el producto del backend";

      if (error.code === "ECONNABORTED") {
        message = "⏱ Tiempo de espera agotado al conectar con el servidor";
      } else if (error.response?.status === 404) {
        message = "❌ El producto no se encontró en el carrito";
      } else if (error.response?.status === 500) {
        message = "💥 Error interno del servidor al eliminar el producto";
      } else if (error.message?.includes("Network Error")) {
        message = "🌐 Error de red: verifica tu conexión";
      } else if (error.response?.data?.message) {
        message = error.response.data.message;
      }

      console.error("❌ Error detallado al eliminar del carrito:", error);
      return rejectWithValue(message);
    }
  }
);

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    clearCart: (state) => {
      state.items = [];
      state.toast = "🧹 Carrito limpiado correctamente";
    },
    setCartItems: (state, action) => {
      state.items = action.payload || [];
    },
    // ✅ Nuevo: permite mostrar o limpiar mensajes globales
    setToast: (state, action) => {
      state.toast = action.payload;
    },
    clearToast: (state) => {
      state.toast = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // 🟢 FETCH CART
      .addCase(fetchCartFromBackend.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCartFromBackend.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload || [];
      })
      .addCase(fetchCartFromBackend.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.toast = "❌ Error al cargar el carrito";
      })

      // 🟩 ADD TO CART
      .addCase(syncCartToBackend.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(syncCartToBackend.fulfilled, (state, action) => {
        state.loading = false;
        const exists = state.items.find((i) => i.id === action.payload.id);
        if (exists) {
          exists.quantity += action.payload.quantity;
        } else {
          state.items.push(action.payload);
        }
        state.toast = `✅ ${action.payload.name} agregado al carrito`;
      })
      .addCase(syncCartToBackend.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.toast = "❌ No se pudo agregar el producto al carrito";
      })

      // 🟥 REMOVE FROM CART
      .addCase(removeFromCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = state.items.filter((item) => item.id !== action.payload);
        state.toast = "🗑️ Producto eliminado del carrito";
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.toast = "❌ No se pudo eliminar el producto";
      });
  },
});

export const { clearCart, setCartItems, setToast, clearToast } = cartSlice.actions;
export default cartSlice.reducer;
