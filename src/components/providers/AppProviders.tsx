"use client";

import React from "react";
import { MotionConfig } from "framer-motion";
import { ThemeProvider } from "@/components/providers/ThemeProvider";
import { PlatformProvider } from "@/state/PlatformContext";

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <PlatformProvider>{children}</PlatformProvider>
      </MotionConfig>
    </ThemeProvider>
  );
}
