"use client";

import React, { createContext, useState, useEffect } from "react";
import { supabase } from "@/app/services/supabaseClient";

export const UserDetailContext = createContext(null);

export function UserDetailProvider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const getUser = async () => {
      const { data: authData, error: authError } = await supabase.auth.getUser();
      const user = authData?.user;

      if (authError) {
        console.error("Auth error:", authError);
        return;
      }

      if (user?.email) {
        const { data, error } = await supabase
          .from("Users")
          .select("*")
          .eq("email", user.email)
          .single();

        if (error) {
          console.error("Error fetching user from Users table:", error);
        } else {
          setUser(data);
        }
      }
    };

    getUser();
  }, []);

  return (
    <UserDetailContext.Provider value={{ user, setUser }}>
      {children}
    </UserDetailContext.Provider>
  );
}
