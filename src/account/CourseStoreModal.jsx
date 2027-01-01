import React, { useState } from "react";
import {
  X,
  ShoppingCart,
  Plus,
  Trash2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import PaymentCheckoutModal from "./PaymentCheckoutModal";

export default function CourseStoreModal({
  isOpen,
  onClose,
  categories = [],
  user,
  userProfile,
  onNeedLogin,
}) {
  const [cart, setCart] = useState([]);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  if (!isOpen) return null;

  const approvedCourses = Array.isArray(userProfile?.approvedCourses)
    ? userProfile.approvedCourses
    : [];

  // ইউজার স্টোরে 'সকল বিভাগ' দেখাবে না, শুধু নির্দিষ্ট বিভাগগুলো দেখাবে
  const sortedCategories = [...categories]
    .filter((cat) => !cat.name.includes("সকল বিভাগ"))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  const addToCart = (cat) => {
    if (!cart.some((item) => item.id === cat.id)) {
      setCart([...cart, cat]);
    }
  };

  const removeFromCart = (id) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + (Number(item.price) || 0),
    0,
  );

  const handleProceedPayment = () => {
    if (!user) {
      onClose();
      onNeedLogin();
      return;
    }
    setIsCheckoutOpen(true);
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        <div className="bg-white max-w-3xl w-full rounded-2xl p-6 shadow-xl space-y-6 my-8 relative">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                কোর্স ও শ্রেণি স্টোর
              </h2>
              <p className="text-xs text-slate-500">
                পছন্দের কোর্স Cart-এ যোগ করে পেমেন্ট সম্পন্ন করো
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            <div className="md:col-span-7 space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {sortedCategories.map((cat) => {
                const isApproved = approvedCourses.includes(cat.name);
                const inCart = cart.some((item) => item.id === cat.id);

                return (
                  <div
                    key={cat.id}
                    className="p-3.5 rounded-xl border border-slate-200 flex items-center justify-between gap-3 bg-slate-50/50"
                  >
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">
                        {cat.name}
                      </h4>
                      <span className="text-xs font-bold text-indigo-600">
                        {Number(cat.price) > 0
                          ? `৳${cat.price} টাকা`
                          : "ফ্রি কোর্স"}
                      </span>
                    </div>

                    {isApproved ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-1.5 rounded-lg">
                        <CheckCircle2 className="w-3.5 h-3.5" /> কেনা আছে
                      </span>
                    ) : inCart ? (
                      <button
                        type="button"
                        onClick={() => removeFromCart(cat.id)}
                        className="text-xs font-semibold bg-amber-100 text-amber-800 px-3 py-1.5 rounded-lg"
                      >
                        Cart-এ যুক্ত
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(cat)}
                        className="inline-flex items-center gap-1 text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg"
                      >
                        <Plus className="w-3.5 h-3.5" /> Cart-এ নিন
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="md:col-span-5 bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col justify-between">
              <div>
                <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-2.5 mb-3">
                  <ShoppingCart className="w-4 h-4 text-indigo-600" /> তোমার
                  কার্ট ({cart.length}টি)
                </h3>

                {cart.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">
                    কার্টে এখনো কোনো কোর্স যোগ করা হয়নি।
                  </p>
                ) : (
                  <div className="space-y-2 max-h-44 overflow-y-auto">
                    {cart.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white p-2.5 rounded-lg border flex items-center justify-between text-xs"
                      >
                        <span className="font-semibold text-slate-800 truncate pr-2">
                          {item.name}
                        </span>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="font-bold text-indigo-600">
                            ৳{item.price || 0}
                          </span>
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-rose-500 hover:text-rose-700"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {cart.length > 0 && (
                <div className="pt-3 border-t mt-4 space-y-3">
                  <div className="flex justify-between font-bold text-sm text-slate-900">
                    <span>সর্বমোট ফি:</span>
                    <span>৳{totalPrice}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleProceedPayment}
                    className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                  >
                    পেমেন্ট করুন <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <PaymentCheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        cartItems={cart}
        user={user}
        userProfile={userProfile}
        onOrderSuccess={() => {
          setCart([]);
          onClose();
        }}
      />
    </>
  );
}
