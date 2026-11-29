import { Routes, Route, useLocation } from "react-router-dom";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { HelmetProvider } from "react-helmet-async";
import RouteSeo from "./components/seo/RouteSeo";
import NotFoundPage from "./pages/NotFoundPage";

import Layout from "./components/layout/Layout";
import { AuthProvider } from './context/AuthContext';
import HomePage from "./pages/HomePage";
import PackagesPage from "./pages/PackagesPage";
import RegionalPackagesPage from './pages/RegionalPackagesPage';
import RegionalGuidePage from './pages/RegionalGuidePage';
import PackageDetailsPage from "./pages/PackageDetailsPage";
import LoginPage from "./pages/LoginPage";
import CompaniesPage from "./pages/CompaniesPage";
import CompanyProfilePage from "./pages/CompanyProfilePage";
import BlogPage from "./pages/BlogPage";
import BlogDetailPage from "./pages/BlogDetailPage";
import DestinationDetailsPage from "./pages/DestinationDetailsPage";
import PlaceDetailsPage from "./pages/PlaceDetailsPage";
import DestinationsPage from "./pages/DestinationsPage";
import SearchPage from "./pages/SearchPage";
import StyleDetailsPage from "./pages/StyleDetailsPage";
import ScrollToTop from "./components/ScrollToTop";
import PrivacyPage from "./pages/PrivacyPage";
import TermsPage from "./pages/TermsPage";
import DMCAPage from "./pages/DMCAPage";
import ContentRemovalPage from "./pages/ContentRemovalPage";
import ImagePolicyPage from "./pages/ImagePolicyPage";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import FlightBookingPage from "./pages/FlightBookingPage";
import HotelBookingPage from "./pages/HotelBookingPage";

import VisaAssistancePage from "./pages/VisaAssistancePage";

function App() {
  const location = useLocation();

  return (
    <HelmetProvider>
      <ScrollToTop />
      {/* Per-route SEO (static/list pages); detail pages render their own <Seo>. */}
      <RouteSeo />
 <AuthProvider>
      {/* reducedMotion="user" — সব framer-motion অ্যানিমেশন ব্যবহারকারীর
          prefers-reduced-motion সেটিং মেনে চলে (চালু থাকলে অ্যানিমেশন
          বন্ধ, এলিমেন্ট সঙ্গে সঙ্গে চূড়ান্ত অবস্থায় আসে)। */}
      <MotionConfig reducedMotion="user">
      <Layout>
        <AnimatePresence mode="wait" initial={false}>
          {/* হালকা রুট ফেড — পেজ বদলে পুরোনো পেজ মিলিয়ে যায়, নতুনটা
              ফেড-ইন হয় (0.2s)। Navbar/Footer এর বাইরে, ছোঁয়া হয়নি। */}
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
          
<Route path="/search" element={<SearchPage />} />
<Route path="/style/:type" element={<StyleDetailsPage />} />

          {/* ================= PACKAGES ================= */}
          <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/division/:divisionId" element={<RegionalPackagesPage />} /> 
                 <Route path="/guide/:divisionId" element={<RegionalGuidePage />} />
          <Route path="/packages/category/:type" element={<PackagesPage />} />
          <Route path="/package/:id" element={<PackageDetailsPage />} />

          {/* ================= DESTINATION ================= */}
          <Route path="/destinations" element={<DestinationsPage />} />
          <Route path="/destination/:slug" element={<DestinationDetailsPage />} />

          {/* ================= PLACE ================= */}
          <Route path="/places/:slug" element={<PlaceDetailsPage />} />

          {/* ================= COMPANY ================= */}
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/company/:id" element={<CompanyProfilePage />} />

          {/* ================= BLOG ================= */}
          <Route path="/blog" element={<BlogPage />} />
          <Route path="/blog/:slug" element={<BlogDetailPage />} />

          {/* ================= AUTH ================= */}
          <Route path="/login" element={<LoginPage />} />
<Route path="/about" element={<AboutPage />} />
<Route path="/contact" element={<ContactPage />} />

<Route path="/privacy" element={<PrivacyPage />} />
<Route path="/terms" element={<TermsPage />} />
<Route path="/dmca" element={<DMCAPage />} />
<Route path="/content-removal" element={<ContentRemovalPage />} />
<Route path="/image-policy" element={<ImagePolicyPage />} />

<Route path="/flight-booking" element={<FlightBookingPage />} />
<Route path="/hotel-booking" element={<HotelBookingPage />} />

<Route path="/visa-assistance" element={<VisaAssistancePage />} />

{/* Unknown paths -> 404 page (noindex). Real HTTP 404 comes from
    build/404.html + vercel.json (no catch-all SPA rewrite). */}
<Route path="*" element={<NotFoundPage />} />
        </Routes>
          </motion.div>
      </AnimatePresence>
    </Layout>
      </MotionConfig>
    </AuthProvider>
    </HelmetProvider>
  );
}

export default App;