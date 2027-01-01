export const PYTHON_PROGRAMS = [
  {
    id: 1,
    title: "দুটি সংখ্যার যোগফল নির্ণয়",
    category: "বেসিক ইনপুট-আউটপুট",
    description:
      "পাইথনে দুটি চলক (Variable) নিয়ে তাদের মান যোগ (+) অপারেটরের মাধ্যমে নির্ণয় করা যায় এবং print() ফাংশন দিয়ে ফলাফল দেখানো হয়।",
    code: 'num1 = 25\nnum2 = 35\nsum_result = num1 + num2\n\nprint("Prothom Songkha:", num1)\nprint("Ditiyo Songkha:", num2)\nprint("Total Sum =", sum_result)',
  },
  {
    id: 2,
    title: "ত্রিভুজের ক্ষেত্রফল নির্ণয়",
    category: "গাণিতিক সমস্যা",
    description:
      "ভূমি (base) এবং উচ্চতা (height) জানা থাকলে ত্রিভুজের ক্ষেত্রফল নির্ণয়ের সূত্র হলো: Area = 0.5 * base * height।",
    code: 'base = 12\nheight = 8\n\narea = 0.5 * base * height\nprint("Triangle Area =", area)',
  },
  {
    id: 3,
    title: "সেলসিয়াস থেকে ফারেনহাইট রূপান্তর",
    category: "গাণিতিক সমস্যা",
    description:
      "সেলসিয়াস (C) তাপমাত্রাকে ফারেনহাইটে (F) রূপান্তর করার সূত্র: F = (C * 9/5) + 32।",
    code: 'celsius = 37\nfahrenheit = (celsius * 9 / 5) + 32\n\nprint("Celsius:", celsius)\nprint("Fahrenheit:", fahrenheit)',
  },
  {
    id: 4,
    title: "জোড় নাকি বিজোড় সংখ্যা নির্ণয়",
    category: "শর্তসাপেক্ষ (If-Else)",
    description:
      "কোনো সংখ্যাকে ২ দিয়ে ভাগ করলে যদি ভাগশেষ (%) ০ হয়, তবে সংখ্যাটি জোড় (Even), অন্যথায় বিজোড় (Odd)।",
    code: 'number = 27\n\nif number % 2 == 0:\n    print(number, "is an Even number")\nelse:\n    print(number, "is an Odd number")',
  },
  {
    id: 5,
    title: "তিনটি সংখ্যার মধ্যে বড় সংখ্যা নির্ণয়",
    category: "শর্তসাপেক্ষ (If-Elif-Else)",
    description:
      "and লজিক্যাল অপারেটর ব্যবহার করে তিনটি সংখ্যার মধ্যে সবচেয়ে বড় সংখ্যাটি সহজেই বের করা যায়।",
    code: 'a = 45\nb = 78\nc = 62\n\nif a >= b and a >= c:\n    largest = a\nelif b >= a and b >= c:\n    largest = b\nelse:\n    largest = c\n\nprint("Largest Number is:", largest)',
  },
  {
    id: 6,
    title: "১ থেকে ১০ পর্যন্ত সংখ্যার যোগফল (Loop)",
    category: "লুপ (For Loop)",
    description:
      "range(1, 11) ফাংশনটি ১ থেকে ১০ পর্যন্ত সংখ্যা তৈরি করে। for লুপ ব্যবহার করে প্রতিটি সংখ্যা পর্যায়ক্রমে যোগ করা হয়েছে।",
    code: 'total = 0\n\nfor i in range(1, 11):\n    total += i\n\nprint("Sum from 1 to 10 =", total)',
  },
  {
    id: 7,
    title: "কোনো সংখ্যার নামতা (Multiplication Table)",
    category: "লুপ (For Loop)",
    description:
      "for লুপ ব্যবহার করে ১ থেকে ১০ গুণ পর্যন্ত যেকোনো সংখ্যার নামতা প্রিন্ট করা যায়।",
    code: 'n = 7\n\nfor i in range(1, 11):\n    print(n, "x", i, "=", n * i)',
  },
  {
    id: 8,
    title: "ফ্যাক্টরিয়াল (Factorial) নির্ণয়",
    category: "লুপ ও গণিত",
    description:
      "কোনো ধনাত্মক পূর্ণসংখ্যা n-এর ফ্যাক্টরিয়াল (n!) হলো ১ থেকে n পর্যন্ত সকল সংখ্যার গুণফল। যেমন: 5! = 120।",
    code: 'num = 5\nfactorial = 1\n\nfor i in range(1, num + 1):\n    factorial *= i\n\nprint("Factorial of", num, "is =", factorial)',
  },
];
