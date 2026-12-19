MY DIGITAL FOOTPRINT — সম্পূর্ণ ডেটা রিসেট

এই প্যাকেজটি আপনার আপলোড করা ZIP-এর কোড দেখে তৈরি। এটি ওয়েবসাইটের HTML/CSS/JS, ৬৪ জেলার ম্যাপ ডেটা, লগইন সিস্টেম, Supabase schema/policies এবং admin_users/profiles/auth.users অক্ষত রাখার জন্য সাজানো।

ধাপ ১ — আগে ব্যাকআপ নিন
Supabase Dashboard থেকে Database ও Storage-এর প্রয়োজনীয় ব্যাকআপ রাখুন। এই কাজের পরে ফাইল/ডেটা ফেরত পাওয়া নাও যেতে পারে।

ধাপ ২ — Database পরিষ্কার
Supabase Dashboard → SQL Editor খুলে RESET_ALL_DATA.sql-এর সম্পূর্ণ কোড রান করুন। এটি শুধু অ্যাপের কনটেন্ট টেবিলের row মুছবে। profiles, admin_users ও auth.users মুছবে না।

ধাপ ৩ — Storage পরিষ্কার
Storage-এর ফাইল SQL দিয়ে মুছবেন না। reset-storage.mjs ফাইলটি আপনার কম্পিউটারে আলাদা একটি খালি ফোল্ডারে রাখুন। Node.js ইনস্টল থাকতে হবে। ওই ফোল্ডারে Terminal/PowerShell খুলে চালান:

npm init -y
npm pkg set type=module
npm install @supabase/supabase-js dotenv

একই ফোল্ডারে .env নামে ফাইল বানিয়ে লিখুন:
SUPABASE_URL=আপনার-Supabase-Project-URL
SUPABASE_SERVICE_ROLE_KEY=আপনার-service-role-key

গুরুত্বপূর্ণ: service_role key কখনো GitHub-এ আপলোড করবেন না, ওয়েবসাইটের JS/HTML-এ রাখবেন না, কাউকে পাঠাবেন না বা ChatGPT-তে দেবেন না। এটি শুধু নিজের কম্পিউটারে .env ফাইলে রাখুন।

প্রথমে শুধু ফাইলের সংখ্যা দেখতে চালান:
node reset-storage.mjs

সংখ্যাগুলো ঠিক মনে হলে এবং ব্যাকআপ থাকলে তবেই মুছতে চালান:
node reset-storage.mjs --confirm

এটি ZIP-এ পাওয়া চারটি bucket-এর ফাইল মুছবে: mdf-public-media, mdf-private-media, mdf-bangladesh-media, mdf-travel-explorer-media। Bucket নিজে মুছবে না।

ধাপ ৪ — Browser data
ওয়েবসাইট খুলে DevTools → Console-এ নিচের কোড চালান। এটি শুধু mdf_ দিয়ে শুরু হওয়া localStorage key মুছবে; Supabase login token মুছবে না:

Object.keys(localStorage).filter(k => k.startsWith('mdf_')).forEach(k => localStorage.removeItem(k));
location.reload();

দ্রষ্টব্য: reset-storage.mjs-এ dry-run ডিফল্ট। --confirm ছাড়া কোনো Storage ফাইল মুছবে না।
