import React from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase/firebaseConfig";
import { LogOut } from "lucide-react";

export default function LogoutButton({ onAfterLogout, className = "" }) {
  const handleLogout = async () => {
    await signOut(auth);
    if (onAfterLogout) onAfterLogout();
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className={`inline-flex items-center gap-1.5 text-xs font-semibold bg-rose-50 hover:bg-rose-100 text-rose-700 px-3.5 py-2.5 rounded-xl transition ${className}`}
    >
      <LogOut className="w-4 h-4" /> লগআউট
    </button>
  );
}
