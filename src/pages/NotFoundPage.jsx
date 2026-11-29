import { Link } from "react-router-dom";
import Seo from "../components/seo/Seo";

/**
 * 404 page. Rendered by the App.js catch-all route AND prerendered to
 * build/404.html by scripts/prerender.mjs, so Vercel serves it with a
 * real HTTP 404 for unknown paths (when no SPA-fallback rewrite matches).
 * noindex so dead URLs never enter the index.
 */
const NotFoundPage = () => (
  <div className="bg-sand min-h-screen py-32 px-6 text-center">
    <Seo
      title="পৃষ্ঠাটি পাওয়া যায়নি"
      description="এই ঠিকানায় কোনো পৃষ্ঠা নেই। ভ্রমণ.কম-এর হোমপেজ বা ট্যুর প্যাকেজ দেখুন।"
      path="/404"
      noindex
    />
    <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-900 mb-3">
      পৃষ্ঠাটি পাওয়া যায়নি
    </h1>
    <p className="text-stone-600 mb-8">
      এই ঠিকানায় কোনো পৃষ্ঠা নেই — লিংকটি ভুল হতে পারে, বা পৃষ্ঠাটি সরিয়ে নেওয়া হয়েছে।
    </p>
    <div className="flex flex-wrap justify-center gap-4">
      <Link
        to="/"
        className="inline-block bg-emerald-600 text-white px-6 py-3 rounded-full font-semibold hover:bg-emerald-700 transition"
      >
        হোমপেজে যান →
      </Link>
      <Link
        to="/packages"
        className="inline-block bg-white text-emerald-700 ring-1 ring-emerald-200 px-6 py-3 rounded-full font-semibold hover:bg-emerald-50 transition"
      >
        সব ট্যুর প্যাকেজ দেখুন
      </Link>
    </div>
  </div>
);

export default NotFoundPage;
