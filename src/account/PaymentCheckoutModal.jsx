import React, { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import { X, CreditCard, CheckCircle2, Phone, Hash } from "lucide-react";

export default function PaymentCheckoutModal({
  isOpen,
  onClose,
  cartItems = [],
  user,
  userProfile,
  onOrderSuccess,
}) {
  const [method, setMethod] = useState("bKash");
  const [senderNumber, setSenderNumber] = useState(
    userProfile?.mobileNumber || "",
  );
  const [trxId, setTrxId] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen || !user) return null;

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0,
  );

  // আপনার মার্চেন্ট/পার্সোনাল পেমেন্ট নম্বরগুলো এখানে সেট করুন
  const paymentNumbers = {
    bKash: "01700-000000 (Personal - Send Money)",
    Nagad: "01800-000000 (Personal - Send Money)",
    Rocket: "01900-000000 (Personal - Send Money)",
  };

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!senderNumber.trim() || !trxId.trim()) return;

    setSubmitting(true);
    try {
      await addDoc(collection(db, "pattho_orders"), {
        userId: user.uid,
        userName: userProfile?.name || user.email.split("@")[0],
        userEmail: user.email,
        courses: cartItems.map((c) => c.name),
        totalAmount,
        paymentMethod: method,
        senderNumber: senderNumber.trim(),
        trxId: trxId.trim().toUpperCase(),
        status: "pending", // অ্যাডমিন টাকা চেক করে approved করলে পারমিশন পাবে
        createdAt: serverTimestamp(),
      });

      setTrxId("");
      alert(
        "পেমেন্ট তথ্য জমা হয়েছে! অ্যাডমিন টাকা যাচাই করে অনুমোদন দিলেই কোর্সটি চালু হয়ে যাবে।",
      );
      if (onOrderSuccess) onOrderSuccess();
      onClose();
    } catch (err) {
      alert("অর্ডার জমা দিতে সমস্যা হয়েছে: " + err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white max-w-md w-full rounded-2xl p-6 shadow-xl space-y-5 my-8 relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 text-slate-400 hover:text-slate-600"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2.5 border-b pb-3">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-bold text-slate-900">
              কোর্স পেমেন্ট সম্পন্ন করুন
            </h3>
            <p className="text-xs text-slate-500">
              মোট প্রদেয়: ৳{totalAmount} টাকা
            </p>
          </div>
        </div>

        {/* নির্বাচিত কোর্সসমূহ */}
        <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-1">
          <p className="text-xs font-bold text-slate-500">
            নির্বাচিত কোর্স ({cartItems.length}টি):
          </p>
          {cartItems.map((item) => (
            <div
              key={item.id}
              className="flex justify-between text-xs font-semibold text-slate-800"
            >
              <span>• {item.name}</span>
              <span>৳{item.price || 0}</span>
            </div>
          ))}
        </div>

        {/* পেমেন্ট মেথড নির্বাচন */}
        <div>
          <p className="text-xs font-bold text-slate-600 mb-2">
            পেমেন্ট মাধ্যম বেছে নিন:
          </p>
          <div className="grid grid-cols-3 gap-2">
            {["bKash", "Nagad", "Rocket"].map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setMethod(m)}
                className={`py-2 rounded-xl text-xs font-bold border transition ${
                  method === m
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-white text-slate-700 border-slate-200 hover:border-indigo-300"
                }`}
              >
                {m}
              </button>
            ))}
          </div>

          <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            <p className="font-semibold">
              নিচের নম্বরে ৳{totalAmount} Send Money করুন:
            </p>
            <p className="font-mono font-bold text-sm mt-0.5 text-slate-900">
              {paymentNumbers[method]}
            </p>
          </div>
        </div>

        {/* TrxID ও সেন্ডার নম্বর ফর্ম */}
        <form onSubmit={handleSubmitOrder} className="space-y-3">
          <div className="relative">
            <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="tel"
              required
              placeholder="যে নম্বর থেকে টাকা পাঠিয়েছেন (01XXXXXXXXX)"
              value={senderNumber}
              onChange={(e) => setSenderNumber(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="relative">
            <Hash className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              required
              placeholder="Transaction ID (TrxID) লিখুন..."
              value={trxId}
              onChange={(e) => setTrxId(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm uppercase outline-none focus:border-indigo-500"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-semibold text-sm flex items-center justify-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            {submitting ? "জমা হচ্ছে..." : "পেমেন্ট কনফার্ম করুন"}
          </button>
        </form>
      </div>
    </div>
  );
}
