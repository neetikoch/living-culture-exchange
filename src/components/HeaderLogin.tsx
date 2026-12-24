"use client";
import { useEffect, useState } from "react";
import { watchUser } from "@/lib/firebase";
export default function HeaderLogin() {
  const [user, setUser] = useState<any>(null);
  useEffect(() => watchUser(setUser), []);
  if (!user) return (
    <span className="login-box shrink-0">
      <a href="/login" className="btn-outline neon-login whitespace-nowrap px-2.5 py-1">Login</a>
    </span>
  );
  return (
    <span className="login-box shrink-0">
      <a href="/profile" className="btn-outline neon-login flex items-center gap-2 whitespace-nowrap px-2.5 py-1">
        {user.photoURL && <img src={user.photoURL} alt="" className="h-5 w-5 rounded-full ring-1 ring-lantern" />}
        {(user.displayName || "Profile").split(" ")[0]}
      </a>
    </span>
  );
}
