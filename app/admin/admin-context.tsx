"use client";

import { createContext, useContext } from "react";

export type AdminLanguage = "ar" | "en";

type AdminShellValue = {
  language: AdminLanguage;
  isArabic: boolean;
  setLanguage: (language: AdminLanguage) => void;
};

export const AdminShellContext = createContext<AdminShellValue | null>(null);

export function useAdminShell(): AdminShellValue {
  const ctx = useContext(AdminShellContext);
  if (!ctx) {
    throw new Error("useAdminShell must be used inside the admin shell layout.");
  }
  return ctx;
}
