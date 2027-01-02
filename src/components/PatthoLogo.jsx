import React, { useEffect } from "react";

const SVG_NS = ["http:/", "www.w3.org", "2000", "svg"].join("/");

// ১. হেডারের জন্য লম্বা ও প্রিমিয়াম পেন্সিল 'P'
const BRAND_PENCIL_P_SVG = `<svg xmlns="${SVG_NS}" viewBox="0 0 52 72" fill="none">
  <defs>
    <linearGradient id="brandLoop" x1="18" y1="12" x2="48" y2="38" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E1B4B" />
      <stop offset="50%" stop-color="#4F46E5" />
      <stop offset="100%" stop-color="#7C3AED" />
    </linearGradient>
    <linearGradient id="brandBody" x1="16" y1="8" x2="24" y2="56" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#1E1B4B" />
      <stop offset="55%" stop-color="#4338CA" />
      <stop offset="100%" stop-color="#6D28D9" />
    </linearGradient>
    <linearGradient id="brandGold" x1="16" y1="4" x2="24" y2="12" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FDE68A" />
      <stop offset="50%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
    <linearGradient id="brandNib" x1="16" y1="54" x2="24" y2="68" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FCD34D" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
  </defs>

  <path
    d="M23 14.5H36.5C43.2 14.5 47.2 18.2 46 24.5C44.8 30.8 39.2 34.5 32.5 34.5H19.5"
    stroke="url(#brandLoop)"
    stroke-width="6.4"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <g transform="rotate(11 21 36)">
    <rect x="17.5" y="4" width="7" height="5" rx="1.8" fill="url(#brandGold)" />
    <rect x="17.5" y="9" width="7" height="2" fill="#E2E8F0" />
    <rect x="17.5" y="11" width="7" height="44" fill="url(#brandBody)" />
    <line x1="21" y1="11.5" x2="21" y2="55" stroke="#A5B4FC" stroke-width="0.9" stroke-opacity="0.65" />
    <polygon points="17.5,55 24.5,55 21,67.5" fill="url(#brandNib)" />
    <polygon points="19.7,62.8 22.3,62.8 21,67.5" fill="#0F172A" />
  </g>
</svg>`;

// ২. ব্রাউজার ট্যাবের জন্য স্মার্ট, শার্প ও গ্লসি ফ্যাভিকন আইকন
const SMART_FAVICON_SVG = `<svg xmlns="${SVG_NS}" viewBox="0 0 64 64" fill="none">
  <defs>
    <linearGradient id="smartBg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#0F172A" />
      <stop offset="45%" stop-color="#312E81" />
      <stop offset="100%" stop-color="#6D28D9" />
    </linearGradient>
    <linearGradient id="smartGold" x1="18" y1="6" x2="30" y2="58" gradientUnits="userSpaceOnUse">
      <stop offset="0%" stop-color="#FEF08A" />
      <stop offset="50%" stop-color="#F59E0B" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>
  </defs>

  <!-- স্মার্ট ডার্ক-ইন্ডিগো ব্যাকগ্রাউন্ড ও সূক্ষ্ম ইনার বর্ডার -->
  <rect width="64" height="64" rx="16" fill="url(#smartBg)" />
  <rect x="1.5" y="1.5" width="61" height="61" rx="14.5" stroke="white" stroke-opacity="0.15" stroke-width="1.5" />

  <!-- স্মার্ট জ্যামিতিক 'P' কার্ভ -->
  <path
    d="M27 17H40C47.2 17 51.5 21.2 50.2 28C48.9 34.8 43.2 39 36 39H23.5"
    stroke="white"
    stroke-width="7"
    stroke-linecap="round"
    stroke-linejoin="round"
  />

  <!-- শার্প পেন্সিল দণ্ড (সোনালি ক্যাপ ও নিবসহ) -->
  <g transform="rotate(11 23 34)">
    <rect x="19" y="5" width="8" height="5.5" rx="2" fill="url(#smartGold)" />
    <rect x="19" y="10.5" width="8" height="2.2" fill="#94A3B8" />
    <rect x="19" y="12.7" width="8" height="34.3" fill="white" />
    <polygon points="19,47 27,47 23,59.5" fill="url(#smartGold)" />
    <polygon points="21.5,55 24.5,55 23,59.5" fill="#0F172A" />
  </g>
</svg>`;

const HEADER_ICON_URI = `data:image/svg+xml;utf8,${encodeURIComponent(BRAND_PENCIL_P_SVG)}`;
const FAVICON_URI = `data:image/svg+xml;utf8,${encodeURIComponent(SMART_FAVICON_SVG)}`;

export default function PatthoLogo() {
  useEffect(() => {
    // ব্রাউজার ট্যাবে 'Pattho' আগে দেখাবে
    document.title = "Pattho | পাঠ্য";

    // স্মার্ট ফ্যাভিকন আপডেট
    let link = document.querySelector("link[rel~='icon']");
    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }
    link.type = "image/svg+xml";
    link.href = FAVICON_URI;
  }, []);

  return (
    <div className="inline-flex items-center select-none group py-0.5">
      <img
        src={HEADER_ICON_URI}
        alt="P"
        className="w-8 h-11 object-contain group-hover:scale-105 transition-transform duration-200 shrink-0"
      />

      <div className="flex flex-col justify-center -ml-1">
        <span className="text-[25px] leading-none font-black italic tracking-tight bg-gradient-to-r from-indigo-950 via-indigo-600 to-violet-600 bg-clip-text text-transparent pr-1.5">
          attho
        </span>

        <div className="flex items-center gap-1.5 mt-1 pl-0.5">
          <span className="h-[1.5px] w-3 rounded-full bg-gradient-to-r from-indigo-600 to-violet-500" />
          <span className="text-[11px] leading-none font-bold text-slate-600 tracking-widest">
            পাঠ্য
          </span>
          <span className="h-[1.5px] w-3 rounded-full bg-gradient-to-r from-violet-500 to-transparent" />
        </div>
      </div>
    </div>
  );
}
