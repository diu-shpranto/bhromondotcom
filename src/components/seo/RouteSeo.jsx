import { useLocation } from "react-router-dom";
import Seo from "./Seo";

/**
 * SEO for static + list routes, driven by the current pathname.
 * Detail pages (/package/:id, /destination/:slug, /blog/:slug,
 * /company/:id, /places/:slug) render their own <Seo> from their data;
 * when both render, the detail page's Helmet tags win (react-helmet-async
 * keeps the deepest/last tag), so this map deliberately has NO entries
 * for detail routes.
 * Filtered views (/packages/division/*, /packages/category/*, /style/*,
 * /guide/*) are NOT in the sitemap (duplicate content) but still get a
 * canonical + title so crawlers see a real page, not the bare shell.
 */

const DIVISION_NAMES = {
  dhaka: "ঢাকা বিভাগ",
  chattogram: "চট্টগ্রাম বিভাগ",
  sylhet: "সিলেট বিভাগ",
  khulna: "খুলনা বিভাগ",
  rajshahi: "রাজশাহী বিভাগ",
  rangpur: "রংপুর বিভাগ",
  mymensingh: "ময়মনসিংহ বিভাগ",
};

const STATIC_SEO = {
  "/packages": {
    title: "সব ট্যুর প্যাকেজ",
    description:
      "সাজেক, কক্সবাজার, সেন্টমার্টিন, বান্দরবান ও সুন্দরবনসহ বাংলাদেশের ২৪টি যাচাই করা ট্যুর প্যাকেজ — দাম, সময়সূচি ও বুকিং তথ্যসহ।",
  },
  "/destinations": {
    title: "সব গন্তব্য",
    description:
      "সাজেক, কক্সবাজার, সেন্টমার্টিন, বান্দরবান, সুন্দরবন, সিলেটসহ বাংলাদেশের সেরা ৯টি ভ্রমণ গন্তব্য — কী দেখবেন, কখন যাবেন, কীভাবে যাবেন।",
  },
  "/companies": {
    title: "ট্রাভেল কোম্পানি",
    description:
      "বাংলাদেশের ৮টি যাচাই করা ট্রাভেল কোম্পানি — তাদের ট্যুর প্যাকেজ, যোগাযোগ ও রেটিং এক জায়গায়।",
  },
  "/blog": {
    title: "ভ্রমণ ব্লগ",
    description:
      "সুন্দরবন, সাজেক, কক্সবাজার ভ্রমণ গাইড, সেরা সময়, খরচ ও যাতায়াত — বাংলাদেশ ভ্রমণের সম্পূর্ণ তথ্য ভ্রমণ.কম ব্লগে।",
  },
  "/about": {
    title: "আমাদের সম্পর্কে",
    description:
      "ভ্রমণ.কম — বাংলাদেশের ভ্রমণ তথ্য ও ট্যুর প্যাকেজের স্বাধীন প্ল্যাটফর্ম। XolveKart-এর একটি পণ্য।",
  },
  "/contact": {
    title: "যোগাযোগ",
    description:
      "ভ্রমণ.কম-এর সঙ্গে যোগাযোগ করুন — ট্যুর প্যাকেজ, গন্তব্য তথ্য বা যেকোনো জিজ্ঞাসার জন্য।",
  },
  "/privacy": {
    title: "গোপনীয়তা নীতি",
    description: "ভ্রমণ.কম-এর গোপনীয়তা নীতি — আপনার তথ্য কীভাবে ব্যবহার করা হয়।",
  },
  "/terms": {
    title: "শর্তাবলী",
    description: "ভ্রমণ.কম ব্যবহারের শর্তাবলী।",
  },
  "/dmca": {
    title: "DMCA Notice",
    description: "ভ্রমণ.কম-এর DMCA নোটিশ — কপিরাইট সংক্রান্ত অভিযোগ জানানোর নিয়ম।",
  },
  "/content-removal": {
    title: "Content Removal",
    description: "ভ্রমণ.কম থেকে কনটেন্ট সরানোর অনুরোধ জানানোর নিয়ম।",
  },
  "/image-policy": {
    title: "Image Usage Policy",
    description: "ভ্রমণ.কম-এর ছবি ব্যবহারের নীতি।",
  },
  "/flight-booking": {
    title: "ফ্লাইট বুকিং",
    description:
      "ঢাকা থেকে কক্সবাজারসহ দেশের ভেতরে ও আন্তর্জাতিক ফ্লাইট বুকিং তথ্য — ভ্রমণ.কম।",
  },
  "/hotel-booking": {
    title: "হোটেল বুকিং",
    description:
      "সাজেক, কক্সবাজার, সেন্টমার্টিনসহ বাংলাদেশের জনপ্রিয় গন্তব্যে হোটেল বুকিং তথ্য — ভ্রমণ.কম।",
  },
  "/visa-assistance": {
    title: "ভিসা সহায়তা",
    description:
      "বাংলাদেশ থেকে বিদেশ ভ্রমণের ভিসা আবেদন সহায়তা ও প্রয়োজনীয় তথ্য — ভ্রমণ.কম।",
  },
  "/search": {
    title: "খুঁজুন",
    description:
      "ভ্রমণ.কম-এ ট্যুর প্যাকেজ, গন্তব্য, জায়গা ও কোম্পানি খুঁজুন।",
  },
};

const RouteSeo = () => {
  const { pathname } = useLocation();
  const clean = pathname.replace(/\/+$/, "") || "/";

  // Login is an auth page: keep it out of the index.
  if (clean === "/login") {
    return <Seo title="লগইন" description="" path="/login" noindex />;
  }

  const entry = STATIC_SEO[clean];
  if (entry) {
    return <Seo title={entry.title} description={entry.description} path={clean} />;
  }

  // Dynamic filtered views (not in sitemap, but real pages).
  const parts = clean.split("/").filter(Boolean);
  if (parts[0] === "packages" && parts[1] === "division" && parts[2]) {
    const name = DIVISION_NAMES[parts[2]] || "বিভাগ";
    return (
      <Seo
        title={`${name} ট্যুর প্যাকেজ`}
        description={`${name} ভ্রমণের ট্যুর প্যাকেজ — ঢাকা, চট্টগ্রাম, সিলেটসহ সব বিভাগের ভ্রমণ তথ্য ভ্রমণ.কমে।`}
        path={clean}
      />
    );
  }
  if (parts[0] === "packages" && parts[1] === "category" && parts[2]) {
    return (
      <Seo
        title={`${parts[2]} ট্যুর প্যাকেজ`}
        description={`${parts[2]} ধরনের ট্যুর প্যাকেজ — পরিবার, কাপল, অ্যাডভেঞ্চারসহ সব ধরনের ভ্রমণ ভ্রমণ.কমে।`}
        path={clean}
      />
    );
  }
  if (parts[0] === "guide" && parts[1]) {
    const name = DIVISION_NAMES[parts[1]] || "বিভাগ";
    return (
      <Seo
        title={`${name} ভ্রমণ গাইড`}
        description={`${name} ভ্রমণ গাইড — কী দেখবেন, কোথায় থাকবেন, কীভাবে যাবেন — ভ্রমণ.কম।`}
        path={clean}
      />
    );
  }
  if (parts[0] === "style" && parts[1]) {
    return (
      <Seo
        title={`${parts[1]} ভ্রমণ`}
        description={`${parts[1]} ধরনের ভ্রমণ প্যাকেজ ও গন্তব্য — ভ্রমণ.কম।`}
        path={clean}
      />
    );
  }

  return null;
};

export default RouteSeo;
