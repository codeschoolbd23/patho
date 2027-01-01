import React, { useState } from "react";
import { X } from "lucide-react";
import Login from "./Login";
import CreateAccount from "./CreateAccount";

export default function AccountModal({ isOpen, onClose }) {
  const [mode, setMode] = useState("login"); // 'login' | 'create'

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        {mode === "login" ? (
          <Login
            onSuccess={onClose}
            onSwitchToCreate={() => setMode("create")}
          />
        ) : (
          <CreateAccount
            onSuccess={onClose}
            onSwitchToLogin={() => setMode("login")}
          />
        )}
      </div>
    </div>
  );
}
