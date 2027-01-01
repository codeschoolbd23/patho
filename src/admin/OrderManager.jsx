import React, { useState, useEffect } from "react";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  deleteDoc,
  query,
  orderBy,
} from "firebase/firestore";
import { db } from "../firebase/firebaseConfig";
import {
  CheckCircle2,
  Clock,
  Trash2,
  CreditCard,
  Phone,
  Hash,
} from "lucide-react";

export default function OrderManager() {
  const [orders, setOrders] = useState([]);
  const [processingId, setProcessingId] = useState(null);

  useEffect(() => {
    const q = query(
      collection(db, "pattho_orders"),
      orderBy("createdAt", "desc"),
    );
    const unsub = onSnapshot(q, (snap) => {
      setOrders(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
    });
    return () => unsub();
  }, []);

  // টাকা বুঝে পেয়ে ইউজারকে কোর্স পারমিশন দেওয়া
  const handleApproveOrder = async (order) => {
    if (!window.confirm(`${order.userName}-কে কোর্সগুলোর পারমিশন দিতে চান?`))
      return;
    setProcessingId(order.id);

    try {
      // ১. ইউজারের প্রোফাইলে কোর্সগুলো যুক্ত করে দেওয়া (arrayUnion)
      const userRef = doc(db, "pattho_users", order.userId);
      await updateDoc(userRef, {
        approvedCourses: arrayUnion(...(order.courses || [])),
      });

      // ২. অর্ডার স্ট্যাটাস approved করা
      await updateDoc(doc(db, "pattho_orders", order.id), {
        status: "approved",
      });

      alert("সফলভাবে কোর্স পারমিশন দেওয়া হয়েছে!");
    } catch (err) {
      alert("এরর: " + err.message);
    } finally {
      setProcessingId(null);
    }
  };

  const handleDeleteOrder = async (id) => {
    if (window.confirm("এই অর্ডার রেকর্ডটি মুছে ফেলতে চান?")) {
      await deleteDoc(doc(db, "pattho_orders", id));
    }
  };

  const pendingCount = orders.filter((o) => o.status === "pending").length;

  return (
    <div className="space-y-4">
      <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between">
        <div>
          <h3 className="font-bold text-slate-900 flex items-center gap-2 text-lg">
            <CreditCard className="w-5 h-5 text-emerald-600" /> পেমেন্ট ও কোর্স
            পারমিশন রিকোয়েস্ট
          </h3>
          <p className="text-xs text-slate-500">
            টাকা বুঝে পেয়ে Approve করলেই ইউজার কোর্স ব্যবহার করতে পারবে
          </p>
        </div>
        <span className="text-xs font-bold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-full">
          পেন্ডিং: {pendingCount}টি
        </span>
      </div>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-2xl border border-dashed text-center text-slate-400 text-sm">
          এখনো কোনো পেমেন্ট রিকোয়েস্ট আসেনি।
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((ord) => {
            const isPending = ord.status === "pending";
            return (
              <div
                key={ord.id}
                className={`bg-white p-5 rounded-2xl border flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isPending
                    ? "border-amber-300 ring-1 ring-amber-50"
                    : "border-slate-200"
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-slate-900 text-sm">
                      {ord.userName}
                    </span>
                    <span className="text-xs text-slate-500">
                      ({ord.userEmail})
                    </span>
                    {isPending ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-0.5 rounded-full">
                        <Clock className="w-3 h-3" /> পেন্ডিং
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                        <CheckCircle2 className="w-3 h-3" /> অনুমোদিত
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(ord.courses || []).map((c, i) => (
                      <span
                        key={i}
                        className="text-xs font-semibold bg-indigo-50 text-indigo-700 px-2.5 py-0.5 rounded-md"
                      >
                        {c}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 pt-1">
                    <span className="font-bold text-emerald-700">
                      মোট: ৳{ord.totalAmount} ({ord.paymentMethod})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5" /> {ord.senderNumber}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono font-bold text-slate-800">
                      <Hash className="w-3.5 h-3.5" /> {ord.trxId}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {isPending && (
                    <button
                      onClick={() => handleApproveOrder(ord)}
                      disabled={processingId === ord.id}
                      className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold transition"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {processingId === ord.id
                        ? "অনুমোদন হচ্ছে..."
                        : "পারমিশন দিন"}
                    </button>
                  )}
                  <button
                    onClick={() => handleDeleteOrder(ord.id)}
                    className="p-2 text-rose-600 hover:bg-rose-50 rounded-xl"
                    title="রেকর্ড মুছুন"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
