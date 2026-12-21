import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/api";

export interface User {
  id: number;
  email: string;
  name: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  initialized: boolean;
  error: string | null;
}

const initialState: AuthState = {
  user: null,
  loading: false,
  initialized: false,
  error: null,
};

export const loginUser = createAsyncThunk(
  "auth/login",
  async (payload: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const { data } = await api.post("/auth/login/", payload);
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      return data.user as User;
    } catch (err: any) {
      const msg =
        err.response?.data?.non_field_errors?.[0] ||
        err.response?.data?.detail ||
        "Invalid email or password.";
      return rejectWithValue(msg);
    }
  }
);

export const registerUser = createAsyncThunk(
  "auth/register",
  async (
    payload: { email: string; password: string; name: string },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post("/auth/register/", payload);
      localStorage.setItem("access_token", data.access);
      localStorage.setItem("refresh_token", data.refresh);
      return data.user as User;
    } catch (err: any) {
      const msg =
        err.response?.data?.email?.[0] ||
        err.response?.data?.password?.[0] ||
        err.response?.data?.detail ||
        "Registration failed.";
      return rejectWithValue(msg);
    }
  }
);

export const fetchMe = createAsyncThunk("auth/me", async (_, { rejectWithValue }) => {
  try {
    const token = localStorage.getItem("access_token");
    if (!token) return rejectWithValue("No token");
    const { data } = await api.get("/auth/me/");
    return data as User;
  } catch {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    return rejectWithValue("Session expired");
  }
});

export const logoutUser = createAsyncThunk("auth/logout", async () => {
  const refresh = localStorage.getItem("refresh_token");
  try {
    if (refresh) await api.post("/auth/logout/", { refresh });
  } catch {
    // ignore network errors on logout
  } finally {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearAuthError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loginUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.initialized = true; })
      .addCase(loginUser.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })

      .addCase(registerUser.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(registerUser.fulfilled, (s, a) => { s.loading = false; s.user = a.payload; s.initialized = true; })
      .addCase(registerUser.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })

      .addCase(fetchMe.fulfilled, (s, a) => { s.user = a.payload; s.initialized = true; })
      .addCase(fetchMe.rejected, (s) => { s.user = null; s.initialized = true; })

      .addCase(logoutUser.fulfilled, (s) => { s.user = null; });
  },
});

export const { clearAuthError } = authSlice.actions;
export default authSlice.reducer;
