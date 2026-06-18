"use client";
import React, { useContext, useEffect, useState } from "react";
import { supabase } from "./services/supabaseClient";
import { UserDetailContext } from "@/context/UserDetailContext";

function Provider({ children }) {
  const [user, setUser] = useState(null);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        await fetchOrCreateUser(session.user);
      }
    };

    init();

    const { data: listener } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session?.user) {
          await fetchOrCreateUser(session.user);
        }
      }
    );

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const fetchOrCreateUser = async (sessionUser) => {
    if (!sessionUser?.email) return;

    try {
      const { data: existingUsers, error: selectError } = await supabase
        .from("Users")
        .select("*")
        .eq("email", sessionUser.email);

      if (selectError) {
        console.error("Select error:", selectError.message);
        return;
      }

      if (!existingUsers?.length) {
        const { data: inserted, error: insertError } = await supabase
          .from("Users")
          .insert([
            {
              name: sessionUser.user_metadata?.name || "Unknown",
              email: sessionUser.email,
              picture: sessionUser.user_metadata?.picture || "",
            },
          ])
          .select()
          .single();

        if (insertError) {
          console.error("Insert error:", insertError.message);
          return;
        }

        setUser(inserted);
      } else {
        setUser(existingUsers[0]);
      }
    } catch (err) {
      console.error("Unexpected error in fetchOrCreateUser:", err);
    }
  };

  return (
    <UserDetailContext.Provider value={{ user, setUser }}>
      {children}
    </UserDetailContext.Provider>
  );
}

export default Provider;
export const useUser = () => useContext(UserDetailContext);
