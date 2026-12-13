MY DIGITAL FOOTPRINT — Media Loading Optimization

এই Patch শুধু Website-এর Loading আচরণ উন্নত করে।
- Screen-এর বাইরে থাকা ছবি lazy-load হবে।
- ছবির decoding async হবে।
- Public Gallery-এর ভিডিও Play না করা পর্যন্ত metadata preload হবে না।
- কোনো ছবি/ভিডিও Delete, Move, Rename, Compress বা Replace করা হবে না।
- Supabase Database বা Bucket পরিবর্তন হবে না।

ইনস্টল:
1. mdf-media-optimization.js ফাইলটি Website-এর মূল Folder-এ Copy করুন।
2. index.html Notepad দিয়ে খুলুন।
3. </body>-এর ঠিক আগে এই লাইন যোগ করুন:
   <script src="mdf-media-optimization.js"></script>
4. Ctrl+S দিন এবং Browser-এ Ctrl+F5 চাপুন।
5. Home, Photo Gallery, Video Gallery, Travel Diary ও My Memories খুলে পরীক্ষা করুন।

আগে এই Script যুক্ত থাকলে দ্বিতীয়বার যুক্ত করবেন না। সমস্যা হলে শুধু Script লাইনটি index.html থেকে সরালেই আগের আচরণ ফিরে আসবে।
