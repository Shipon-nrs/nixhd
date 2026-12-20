# NixHD V21 — Explore

## নতুন ফিচার

- হোমে Trending-এর পাশ থেকে Latest বা অঞ্চল/ভাষা বেছে নিন। Hollywood বলতে ইংরেজি ভাষার মার্কিন টাইটেল আর Bollywood বলতে হিন্দি সিনেমা বোঝানো হয়েছে। Movies, TV Shows ও Anime-এ আলাদা জঁর ফিল্টার আছে। মোবাইলে আঙুল দিয়ে পাশে সরিয়ে আরও ফিল্টার, র‍্যাঙ্কিং ও কালেকশন দেখা যায়।
- Top rated তালিকায় অন্তত ১০০ ভোট পাওয়া টাইটেল থেকে TMDB স্কোর অনুযায়ী প্রতি বিভাগে ১০টি দেখানো হয়। সমান স্কোরে বেশি ভোটকে অগ্রাধিকার দেওয়া হয়। তালিকাটি অ্যাপের ক্যাটালগভিত্তিক।
- ২৭টি জঁর, ১৪টি ফ্র্যাঞ্চাইজি, ১০টি মুড। Mood Engine জঁর দিয়ে টাইটেল বাছাই করে। যেমন Happy-এর জন্য কমেডি ও ফ্যামিলি। কালেকশনের সংখ্যা স্থানীয় ক্যাটালগ থেকে। লাইভ মোডে TMDB থেকে বাড়তি পর্ব পাওয়া যেতে পারে।
- বুকমার্ক দিয়ে Watchlist আর হার্ট দিয়ে Favorite (প্রোফাইলে Loved) বদলান। চোখের আইকনে Watched আলাদা করে সেভ করুন। সব লিস্ট একই ব্রাউজারে থাকে।
- কার্ডের অভিনেতা, পরিচালক, নির্মাতা, দেশ, বছর বা জঁর নির্বাচন করে তালিকা দেখুন। অফলাইনে কেবল ক্যাটালগের মিল পাওয়া যাবে। লাইভ মোডে TMDB combined credits থেকে অতিরিক্ত অভিনয় ও পরিচালনার তথ্য আনা হয়। কিছু নির্মাতা, পোস্টার ও অন্যান্য ক্রেডিট অসম্পূর্ণ হতে পারে।
- কার্ডের রেটিং ব্যাজে ক্লিক করলে সংশ্লিষ্ট উৎস খুলবে। লোকাল স্কোর ডেটা সংগ্রহের সময়কার এবং পরে বদলাতে পারে। স্কোর অনুপস্থিত থাকলে — দেখাবে। নতুন লাইভ টাইটেলের IMDb এবং Rotten Tomatoes স্কোর পেতে চাইলে start.bat চালুর আগে সার্ভারের OMDB_API_KEY environment variable সেট করা যায়। এটি ঐচ্ছিক। কোনো কী ব্রাউজারের কোড বা ZIP-এ দেবেন না।

## ডেটার উৎস

শিক্ষামূলক ডেমো। পোস্টার, ব্যাকড্রপ, টাইটেল ও ক্রেডিট TMDB থেকে। IMDb স্কোর https://datasets.imdbws.com/title.ratings.tsv.gz থেকে IMDb ID অনুযায়ী যুক্ত হয়েছে। Information courtesy of IMDb (https://www.imdb.com). Non-commercial dataset. Rotten Tomatoes-এর উপলব্ধ Tomatometer স্কোরের সরাসরি লিংক catalog.js-এর rtPage-এ আছে। ডেমোর বাইরে প্রকাশের আগে উৎসগুলোর ব্যবহার শর্ত ও মিডিয়ার অনুমতি যাচাই করুন।

## Player ও সেটআপ


1. Windows-এ Python 3 থাকলে start.bat খুলুন। ক্যাটালগের ২৯০টি টাইটেল দিয়ে চালাতে টোকেনের জায়গায় খালি Enter দিন। লাইভ মেটাডেটার জন্য নিজের TMDB Read Access Token দিন। লোকাল সার্ভার চালু রাখুন। index.html সরাসরি খোলা যায়, তবে কিছু এমবেডে HTTP origin প্রয়োজন।
2. Player links → Edit templates → All servers থেকে অনুমোদিত iframe provider-এর Movie ও Series টেমপ্লেট সেভ করুন। Movie-তে {id}, Series-এ {id}, {season}, {episode} দিন। উদাহরণ https://player.example/movie/{id} ও https://player.example/tv/{id}/{season}/{episode} । URL-এর query string-এও এগুলো চলবে। সম্পূর্ণ HTML, API secret বা MP4 ফাইলের URL এখানে দেবেন না।
3. এক সার্ভারে লিংক সেভ করলে সেটি সিলেক্ট হবে। All servers সেভ করলে আগের আলাদা সেটিংস বদলে যাবে। সেভ করা লিংক একই ব্রাউজারের একই origin-এ থাকে। config.js দিয়ে সব ব্যবহারকারীর ডিফল্ট বদলানো যায়।
4. Play → Support & play চাপুন। বাইরের প্লেয়ার চালু হওয়ার পর সেই প্লেয়ারেও একবার Play চাপতে হতে পারে। রিপোর্ট বোতাম ডানে। কমিউনিটির লিংক config.js-এ বসান।
5. Select Server → Player links থেকে চূড়ান্ত URL ও আলাদা উৎসের সংখ্যা দেখা যায়। Open source নতুন ট্যাবে খুলবে। Test iframe with a local video চাপলে আট সেকেন্ডের টেস্ট প্যাটার্ন চলবে। Open local video থেকে নিজের ভিডিও বেছে নিতে পারেন। Retry চাপলে মূল ওয়েব প্লেয়ার লোড হয়।
6. Nxsha-এর ডিফল্ট URL দুটি নিচে দেওয়া আছে। ছয়টি বাটনের একই উৎস থাকলে শুধু সার্ভার বদলে এটি মিটবে না। অন্য অনুমোদিত এমবেড URL বসান। বিশ্বস্ত provider-এর নিজস্ব ডকুমেন্টেশনে প্রয়োজন হলে Standard iframe অপশন ব্যবহার করুন। এতে বাড়তি sandbox সীমা সরবে, provider-এর 403 বা embedding নীতি বদলাবে না। শেয়ার করা ডিভাইসে অপরিচিত লিংকের জন্য এটি চালু করবেন না।

# NixHD — academic front-end demo

## চালানোর নিয়ম

1. ZIP Extract করে NixHD ফোল্ডারের index.html Chrome বা Edge দিয়ে খুলুন।
2. API বা ব্রাউজার স্টোরেজে সমস্যা হলে Laragon চালু করে ফোল্ডারটি C:\laragon\www\NixHD হিসেবে রাখুন। তারপর http://localhost/NixHD/ খুলুন।
3. ডেমোতে ২৯০টি টাইটেল ও ৫৮০টি ছবি লোকাল আছে। স্লাইড বদলাতে ডট চাপুন। একই প্ল্যাটফর্ম আবার চাপলে ফিল্টার উঠে যাবে।
4. লাইভ তথ্যের জন্য Windows-এ Python 3.10+ ইনস্টল থাকলে start.bat চালান। টার্মিনালে আপনার TMDB API Read Access Token অথবা API key পেস্ট করে Enter চাপুন। টাইপ করার সময় অক্ষর দেখা যাবে না। ব্রাউজার খুললে http://127.0.0.1:8787/ ব্যবহার করুন। টার্মিনাল খোলা রাখুন। অন্য সিস্টেমে python3 server.py ব্যবহার করুন। TMDB_TOKEN environment variable সেট থাকলে সেটি ব্যবহৃত হবে। টোকেন বা কী ZIP-এ রাখা হয়নি। API সংযোগ ব্যর্থ হলে ডেমো মোড চালু হবে।
5. প্রোফাইল আইকন থেকে Sign in → Register বেছে আলাদা টেস্ট ইমেইল ও অন্তত ৮ অক্ষরের টেস্ট পাসওয়ার্ড ব্যবহার করুন।

## কীভাবে কাজ করে

- index.html, style.css ও app.js দিয়ে হোমপেজ, সার্চ, প্লেয়ার ও লাইব্রেরি চলে। পেজ বদলাতে URL hash ব্যবহার হয়। বিল্ড বা npm লাগে না।
- catalog.js-এ TMDB API ও পাবলিক টাইটেল পেজ থেকে সংগৃহীত ডেমো তথ্য আছে। art ফোল্ডারে TMDB ইমেজ সার্ভারের পোস্টার ও ব্যাকড্রপ। ডেমোর ট্রেন্ডিং ও প্ল্যাটফর্ম তালিকা উদাহরণ হিসেবে সাজানো। লাইভ মোডে TMDB trending, discover, search, details, credits ও recommendations ব্যবহার হয়। Anime ফিল্টারে জাপানি ভাষার অ্যানিমেশন দেখানো হয়। লাইভ সাজেশনে ঘাটতি হলে লোকাল টাইটেলও আসতে পারে।
- config.js থেকে অঞ্চল (ডিফল্ট US), Facebook, Telegram, Discord, DMCA ইমেইল ও ছয়টি স্লটের movie ও tv URL সেট করা যায়। খালি লিংকগুলো নিজে পূরণ করুন। অঞ্চলভেদে কনটেন্ট বদলায়।
- ছয়টি বাটনেই একই Nxsha URL। আলাদা উৎস লাগলে একই URL কাঠামো সমর্থনকারী অনুমোদিত উৎস দিন। Movie পাথ movie/{id} এবং TV পাথ tv/{id}/{season}/{episode}। ভিডিও চলা, বিজ্ঞাপন ও প্রাপ্যতা তৃতীয় পক্ষ নিয়ন্ত্রণ করে। শুধু অনুমতিপ্রাপ্ত কনটেন্ট ব্যবহার করুন।
- Auto Play চালু থাকলে প্লেয়ার শুরু হওয়ার পর পরবর্তী নির্বাচিত এপিসোড সরাসরি লোড হবে।
- অ্যাকাউন্ট, হিস্ট্রি, লিস্ট ও রিপোর্ট localStorage-এ থাকে। রিপোর্ট কোথাও পাঠানো হয় না। পাসওয়ার্ডের salted PBKDF2 hash রাখা হয়। এটি ক্লাস ডেমোর জন্য, প্রোডাকশন লগইন নয়। ডিভাইস বদলালে ডেটা সিঙ্ক হবে না। পাবলিক রিলিজের আগে সার্ভার সাইড লগইন, ডেটাবেস, রিপোর্ট ব্যবস্থা, কনটেন্টের অনুমতি এবং ব্যবহারের শর্ত যাচাই করুন।

This product uses the TMDB API but is not endorsed or certified by TMDB.
Provider availability data via JustWatch through TMDB. https://developer.themoviedb.org/


## Support popup

প্রতিবার নতুন করে মুভি বা সিরিজ খুলে Play চাপলে Support NixHD পপআপ আসবে। হোমের Play থেকেও পপআপ খুলবে। Support & play নতুন ট্যাবে টেস্ট লিংক ও আগের ট্যাবে প্লেয়ার খোলে। একই সেশনে সার্ভার বা এপিসোড পাল্টালে আবার পপআপ আসবে না।

## V3 – Player URL সেটআপ

Player links → Edit templates → All servers খুলে আপনার অনুমোদিত প্লেয়ারের HTTPS iframe URL দিন। নিচের ডোমেইনটি উদাহরণ।

- Movie URL template — https://player.example/movie/{id}
- Series episode URL template — https://player.example/tv/{id}/{season}/{episode}

Save templates চাপলে এই ব্রাউজারের একই সাইটে সব মুভি ও সিরিজের জন্য টেমপ্লেট ব্যবহার হবে। TMDB থেকে ID ও নির্বাচিত সিজন-এপিসোড নম্বর বসবে। এখানে টোকেন, API key বা iframe HTML দেবেন না। All servers সেভ করলে আগের আলাদা লিংকগুলোও বদলাবে। এরপর প্রয়োজনে একেকটি সার্ভার বেছে আলাদা লিংক দিন। সব দর্শকের ডিফল্ট বদলাতে config.js এর templates পরিবর্তন করুন। স্থানীয় ফাইল আর localhost-এর সেটিংস আলাদা।

লিংকটি অবশ্যই iframe-এ চলতে হবে। HTTP 403 বা embedding নিষিদ্ধ থাকলে অন্য অনুমোদিত উৎস প্রয়োজন। Auto Next কেবল একই iframe থেকে নির্দিষ্ট উৎসের postMessage-এ ended, {type:"ended"} বা {event:"ended"} পেলে কাজ করে। এক ঘণ্টার সাপোর্ট বিরতি সরানো হয়েছে। Google কেবল config.js-এর adUrl এর টেস্ট লিংক। কমিউনিটি লিংক community-তে বসান।

Brand icons from Simple Icons (simpleicons.org).

## V6 defaults
- https://web.nxsha.app/embed/movie/{id}
- https://web.nxsha.app/embed/tv/{id}/{season}/{episode}

Avengers: Endgame খুঁজে Play চাপুন। পুরোনো কাস্টম সেটিংস থাকলে Player links → Edit templates → All servers → Restore defaults → Save templates দিয়ে Nxsha বেছে নিতে পারবেন। এতে সব কাস্টম সার্ভারের লিংক বদলাবে।

## V7 Search & Random

Search আইকন থেকে টাইপ করুন। ↑ ↓ দিয়ে বাছুন, Enter দিয়ে তথ্য খুলুন, Shift+Enter দিয়ে Play করুন বা Esc দিয়ে বন্ধ করুন। লোকাল মোডে Trending Today নমুনা তালিকা। লাইভ মোডে দৈনিক TMDB ডেটা আসে। সার্চের পাশের Shuffle আইকনটি ক্যাটাগরি বেছে শাফল করার পপআপ খুলবে।

## V8 — Branding

brand.webp আপনার মূল লোগো। index.html-এর brand-amber ফিল্টার ও theme.css লোগোর রং, সাইজ, ফন্ট এবং সাইটের অ্যাম্বার থিম নিয়ন্ত্রণ করে। icon.svg ব্রাউজারের ট্যাবের আইকন। Manrope ফন্ট ও লাইসেন্স ZIP-এ আছে। থিমের জন্য আলাদা ডাউনলোড লাগে না।
V11 — Fandango আইকনের পাশে Rotten Tomatoes Popcornmeter-এর দর্শক স্কোর দেখানো হয়। টমেটো আইকনে সমালোচকদের স্কোর। চারটি লোগো Simple Icons থেকে।

## V14 Coffee
লাইভ LTC রেটের জন্য start.bat দিয়ে চালান। Coinbase spot থেকে আনুমানিক রেট আসে। রেটের ওপর ক্লিক করে আপডেট করুন। QR কোডে শুধু ঠিকানা থাকে।

## Official Domain
Open #domains locally. The bare nixhd.com and www.nixhd.com hostnames default to this landing page. Enter NixHD opens #home. Configure the three HTTPS invites in config.js → community. Domain hosting and DNS must be set up separately.
Domain status labels are configured in extras.js, not live uptime checks. All five domains and Enter NixHD open in a new tab.
