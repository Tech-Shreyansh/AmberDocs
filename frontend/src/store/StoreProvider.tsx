"use client";

import { useEffect } from "react";
import { Provider } from "react-redux";
import { store } from "./store";
import { fetchMe } from "./authSlice";

export default function StoreProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    store.dispatch(fetchMe());
  }, []);

  return <Provider store={store}>{children}</Provider>;
}