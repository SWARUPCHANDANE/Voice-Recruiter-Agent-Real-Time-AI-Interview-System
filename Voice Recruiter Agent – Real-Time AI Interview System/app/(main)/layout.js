"use client";
import React from "react";
import DashboardProvider from "./provider";
import { Toaster } from "sonner";

function DashboardLayout({ children }) {
  return (
    <div className="bg-secondary">
      <DashboardProvider>
          <div className="p-10">{children}</div>
        <Toaster richColors position="top-center" /> 
      </DashboardProvider>
    </div>
  );
}

export default DashboardLayout;
