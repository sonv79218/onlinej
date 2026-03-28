import { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../services/firebase";
import { getUserProfile } from "../services/authService";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [role, setRole] = useState("user");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthUser(user);

      if (user) {
        const profile = await getUserProfile(user.uid);
        setRole(profile?.role || "user");
      } else {
        setRole("user");
      }

      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const value = useMemo(
    () => ({
      authUser,
      role,
      loading,
      isAdmin: role === "admin",
    }),
    [authUser, role, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
