import hscIctData from "./hsc_ict.json";
import sscBanglaData from "./ssc_bangla.json"; // চাইলে একই ফরম্যাটে বানিয়ে নিন

export const JSON_SOURCES = {
  "hsc_ict.json": {
    label: "HSC ICT (hsc_ict.json)",
    data: hscIctData,
  },
  "ssc_bangla.json": {
    label: "SSC বাংলা সহপাঠ (ssc_bangla.json)",
    data: sscBanglaData,
  },
};
