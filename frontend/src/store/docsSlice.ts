import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import api from "@/lib/api";
import { User } from "./authSlice";

export interface DocShare {
  id: number;
  user: User;
  role: "viewer" | "editor";
  created_at: string;
}

export interface DocItem {
  id: string;
  title: string;
  owner: User;
  role: "owner" | "editor" | "viewer";
  created_at: string;
  updated_at: string;
  content?: string;
  shares?: DocShare[];
}

interface DocsState {
  owned: DocItem[];
  shared: DocItem[];
  activeDoc: DocItem | null;
  loading: boolean;
  saveStatus: "idle" | "saving" | "saved" | "error";
  error: string | null;
}

const initialState: DocsState = {
  owned: [],
  shared: [],
  activeDoc: null,
  loading: false,
  saveStatus: "idle",
  error: null,
};

export const fetchDocs = createAsyncThunk("docs/fetchAll", async (_, { rejectWithValue }) => {
  try {
    const { data } = await api.get("/docs/");
    return data as { owned: DocItem[]; shared: DocItem[] };
  } catch (err: any) {
    return rejectWithValue(err.response?.data?.detail || "Failed to load documents.");
  }
});

export const createDoc = createAsyncThunk(
  "docs/create",
  async (title: string = "Untitled Document", { rejectWithValue }) => {
    try {
      const { data } = await api.post("/docs/", { title, content: "" });
      return data as DocItem;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to create document.");
    }
  }
);

export const uploadDoc = createAsyncThunk(
  "docs/upload",
  async (file: File, { rejectWithValue }) => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const { data } = await api.post("/docs/upload/", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data as DocItem;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "File upload failed.");
    }
  }
);

export const fetchDocDetail = createAsyncThunk(
  "docs/fetchDetail",
  async (id: string, { rejectWithValue }) => {
    try {
      const { data } = await api.get(`/docs/${id}/`);
      return data as DocItem;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Unable to open document.");
    }
  }
);

export const updateDoc = createAsyncThunk(
  "docs/update",
  async (
    payload: { id: string; title?: string; content?: string },
    { rejectWithValue }
  ) => {
    try {
      const { id, ...body } = payload;
      const { data } = await api.patch(`/docs/${id}/`, body);
      return data as DocItem;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to save changes.");
    }
  }
);

export const deleteDoc = createAsyncThunk(
  "docs/delete",
  async (id: string, { rejectWithValue }) => {
    try {
      await api.delete(`/docs/${id}/`);
      return id;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to delete document.");
    }
  }
);

export const shareDoc = createAsyncThunk(
  "docs/share",
  async (
    payload: { id: string; email: string; role: "viewer" | "editor" },
    { rejectWithValue }
  ) => {
    try {
      const { data } = await api.post(`/docs/${payload.id}/shares/`, {
        email: payload.email,
        role: payload.role,
      });
      return data as DocShare;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to share document.");
    }
  }
);

export const revokeShare = createAsyncThunk(
  "docs/revokeShare",
  async (payload: { docId: string; shareId: number }, { rejectWithValue }) => {
    try {
      await api.delete(`/docs/${payload.docId}/shares/${payload.shareId}/`);
      return payload.shareId;
    } catch (err: any) {
      return rejectWithValue(err.response?.data?.detail || "Failed to revoke access.");
    }
  }
);

const docsSlice = createSlice({
  name: "docs",
  initialState,
  reducers: {
    clearActiveDoc(state) {
      state.activeDoc = null;
      state.saveStatus = "idle";
      state.error = null;
    },
    setSaveStatus(state, action) {
      state.saveStatus = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchDocs.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchDocs.fulfilled, (s, a) => {
        s.loading = false;
        s.owned = a.payload.owned;
        s.shared = a.payload.shared;
      })
      .addCase(fetchDocs.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })

      .addCase(createDoc.fulfilled, (s, a) => { s.owned.unshift(a.payload); })
      .addCase(uploadDoc.fulfilled, (s, a) => { s.owned.unshift(a.payload); })

      .addCase(fetchDocDetail.pending, (s) => { s.loading = true; s.error = null; })
      .addCase(fetchDocDetail.fulfilled, (s, a) => {
        s.loading = false;
        s.activeDoc = a.payload;
        s.saveStatus = "saved";
      })
      .addCase(fetchDocDetail.rejected, (s, a) => { s.loading = false; s.error = a.payload as string; })

      .addCase(updateDoc.pending, (s) => { s.saveStatus = "saving"; })
      .addCase(updateDoc.fulfilled, (s, a) => {
        s.saveStatus = "saved";
        if (s.activeDoc && s.activeDoc.id === a.payload.id) {
          s.activeDoc = { ...s.activeDoc, title: a.payload.title, updated_at: a.payload.updated_at };
        }
      })
      .addCase(updateDoc.rejected, (s) => { s.saveStatus = "error"; })

      .addCase(deleteDoc.fulfilled, (s, a) => {
        s.owned = s.owned.filter((d) => d.id !== a.payload);
      })

      .addCase(shareDoc.fulfilled, (s, a) => {
        if (s.activeDoc) {
          const existing = s.activeDoc.shares || [];
          const idx = existing.findIndex((sh) => sh.id === a.payload.id);
          if (idx >= 0) existing[idx] = a.payload;
          else existing.push(a.payload);
          s.activeDoc.shares = [...existing];
        }
      })
      .addCase(revokeShare.fulfilled, (s, a) => {
        if (s.activeDoc?.shares) {
          s.activeDoc.shares = s.activeDoc.shares.filter((sh) => sh.id !== a.payload);
        }
      });
  },
});

export const { clearActiveDoc, setSaveStatus } = docsSlice.actions;
export default docsSlice.reducer;
