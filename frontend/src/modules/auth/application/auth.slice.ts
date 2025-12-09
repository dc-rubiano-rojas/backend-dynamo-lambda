"use client";
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { loginApi, registerApi } from "../api/auth.api";
import { redirect } from "next/navigation";

// ============================
// 🔹 Estado inicial
// ============================
interface AuthState {
  token: string | null;
  user: { name: string; email: string } | null;
  loading: boolean;
  error: string | null;
}

const initialState: AuthState = {
  token:
    typeof window !== "undefined"
      ? localStorage.getItem("token") || null
      : null,
  user: null,
  loading: false,
  error: null,
};

// ============================
// 🔹 Thunk: Registro
// ============================
export const registerThunk = createAsyncThunk(
  "auth/register",
  async (
    {
      name,
      email,
      password,
    }: { name: string; email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await registerApi(name, email, password);
      alert("Usuario registrado con exito!");
      return res; // el backend puede devolver { message: 'ok' } o el usuario
    } catch (err: any) {
      console.error("❌ Error en registro:", err);
      return rejectWithValue(
        err.response?.data?.message || "Error al registrarse"
      );
    }
  }
);

// ============================
// 🔹 Thunk: Login
// ============================
export const loginThunk = createAsyncThunk(
  "auth/login",
  async (
    { email, password }: { email: string; password: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await loginApi(email, password);
      console.log("====================================");
      console.log("res loginApi: ", res);
      console.log("====================================");

      if (!res?.token) {
        throw new Error("El servidor no devolvió un token");
      }

      // Guardamos token en localStorage para persistencia
      if (typeof window !== "undefined") {
        localStorage.setItem("token", res.token);
        localStorage.setItem("email", email);
      }

      return res; // { token, user: { name, email } }
    } catch (err: any) {
      console.error("❌ Error en login:", err);
      return rejectWithValue(
        err.response?.data?.message || "Credenciales inválidas"
      );
    }
  }
);

// ============================
// 🔹 Slice principal
// ============================
const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    logout: (state) => {
      state.token = null;
      state.user = null;
      if (typeof window !== "undefined") {
        localStorage.removeItem("token");
      }
    },
  },
  extraReducers: (builder) => {
    // --- LOGIN ---
    builder
      .addCase(loginThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user || null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });

    // --- REGISTRO ---
    builder
      .addCase(registerThunk.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerThunk.fulfilled, (state) => {
        state.loading = false;
      })
      .addCase(registerThunk.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { logout } = authSlice.actions;
export default authSlice.reducer;
