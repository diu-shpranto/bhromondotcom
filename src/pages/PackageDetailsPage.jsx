import { useParams, Link } from "react-router-dom";
import packagesData from "../data/packagesData";
import companiesData from "../data/companiesData";
import { motion } from "framer-motion";
import { useSaved } from "../utils/saved";
import Seo from "../components/seo/Seo";
import { truncate, absoluteUrl } from "../utils/seo";

const PackageDetailPage = () => {
  const { id } = useParams();

  const pkg = packagesData.find(
    (item) => item.id === parseInt(id)
  );

  if (!pkg) {
    return (
      <div className="bg-stone-50 min-h-screen py-40 text-center text-2xl font-semibold text-stone-900">
        Package Not Found
      </div>
    );
  }

  const company = companiesData.find(
    (c) => c.id === pkg.companyId
  );

  const { isSaved, toggle } = useSaved();
  const saved = isSaved(pkg.id);
  const companyPhone = company?.contact?.phone || company?.phone;

  const seoDescription = truncate(
    `${pkg.description} জনপ্রতি ৳${pkg.pricing?.perPerson} থেকে, ${pkg.duration}। ${pkg.location} ভ্রমণ — ভ্রমণ.কম।`
  );
  const touristTripJsonLd = {
    "@context": "https://schema.org",
    "@type": "TouristTrip",
    name: pkg.title,
    description: pkg.description,
    url: absoluteUrl(`/package/${pkg.id}`),
    image: pkg.image ? absoluteUrl(pkg.image) : undefined,
    touristType: pkg.categories,
    itinerary: {
      "@type": "ItemList",
      itemListElement: (pkg.tourPlan || []).map((step, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: step.day,
        description: step.details,
      })),
    },
    offers: {
      "@type": "Offer",
      price: pkg.pricing?.perPerson,
      priceCurrency: "BDT",
      availability: "https://schema.org/InStock",
      url: absoluteUrl(`/package/${pkg.id}`),
    },
    provider: company
      ? { "@type": "TravelAgency", name: company.name, url: company.website || undefined }
      : undefined,
  };

  return (
    <div className="bg-sand min-h-screen pb-32">
      <Seo
        title={pkg.title}
        description={seoDescription}
        path={`/package/${pkg.id}`}
        image={pkg.image}
        jsonLd={touristTripJsonLd}
      />

      {/* ================= HERO ================= */}
      <div
        role="img"
        aria-label={`${pkg.title} — ${pkg.location} ট্যুর প্যাকেজ`}
        className={`relative h-[450px] md:h-[550px] bg-cover bg-center ${pkg.image ? "" : "bg-gradient-to-r from-emerald-500 to-emerald-600"}`}
        style={pkg.image ? { backgroundImage: `url(${pkg.image})` } : undefined}
      >
        <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />

        <div className="relative z-10 h-full flex items-center max-w-7xl mx-auto px-6">
          <div>
            <h1 className="font-display text-4xl md:text-6xl font-bold text-white mb-4">
              {pkg.title}
            </h1>

            <div className="flex flex-wrap gap-6 text-stone-200 text-lg">
              <span>📍 {pkg.location}</span>
              <span>⏳ {pkg.duration}</span>
              {pkg.tourStart && (
                <span>🗓 {pkg.tourStart}</span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="max-w-7xl mx-auto px-6 py-16 grid lg:grid-cols-3 gap-12">

        {/* LEFT SIDE */}
        <div className="lg:col-span-2 space-y-16">

          {/* DESCRIPTION */}
          <section>
            <h2 className="text-2xl font-bold text-stone-900 mb-6">
              প্যাকেজ বিবরণ
            </h2>
            <p className="text-stone-600 leading-relaxed whitespace-pre-line">
              {pkg.description}
            </p>
          </section>

          {/* INCLUDED / EXCLUDED */}
          <section className="grid md:grid-cols-2 gap-8">

            <div className="bg-white p-6 rounded-2xl ring-1 ring-stone-100 shadow-sm">
              <h3 className="text-lg font-semibold text-emerald-700 mb-4">
                যা যা থাকছে
              </h3>
              <ul className="space-y-2">
                {pkg.included?.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-emerald-500">✔</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white p-6 rounded-2xl ring-1 ring-stone-100 shadow-sm">
              <h3 className="text-lg font-semibold text-red-600 mb-4">
                যা যা থাকছে না
              </h3>
              <ul className="space-y-2">
                {pkg.excluded?.map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-red-500">✖</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>

          </section>

        {/* ================= PREMIUM TIMELINE ================= */}
{pkg.tourPlan && pkg.tourPlan.length > 0 && (
  <section>
    <h2 className="text-3xl font-bold text-stone-900 mb-12">
      ভ্রমণ পরিকল্পনা
    </h2>

    <div className="space-y-10">

      {pkg.tourPlan.map((day, index) => (
        <div
          key={index}
          className="relative bg-white p-8 rounded-2xl ring-1 ring-stone-100 shadow-sm"
        >
          {/* Step Indicator */}
          <div className="absolute -left-6 top-8">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-emerald-600 text-white font-bold shadow-md">
              {index + 1}
            </div>
          </div>

          <div className="pl-10">
            <h3 className="text-xl font-semibold text-emerald-700 mb-3">
              {day.day}
            </h3>

            <p className="text-stone-600 leading-relaxed whitespace-pre-line">
              {day.details}
            </p>
          </div>
        </div>
      ))}

    </div>
  </section>
)}

          {/* PLACES */}
          {pkg.places && (
            <section>
              <h2 className="text-2xl font-bold text-stone-900 mb-8">
                যেসব স্থান ঘুরবেন
              </h2>

              <div className="grid md:grid-cols-3 gap-6">
                {pkg.places.map((place, index) => (
                  <motion.div
                    key={index}
                    whileHover={{ y: -5 }}
                    className="group bg-white rounded-2xl ring-1 ring-stone-100 shadow-sm hover:shadow-xl hover:-translate-y-0.5 transition overflow-hidden"
                  >
                    <img
                      src={place.image}
                      alt={`${place.name}, ${pkg.location}`}
                      className="h-48 w-full object-cover group-hover:scale-105 transition"
                     loading="lazy" decoding="async" />

                    <div className="p-4">
                      <h4 className="font-semibold text-stone-900">
                        {place.name}
                      </h4>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          )}

        </div>

        {/* RIGHT SIDE PRICE CARD */}
        <div className="lg:sticky lg:top-24 h-fit">

          <div className="bg-white rounded-3xl ring-1 ring-stone-100 shadow-sm p-8 space-y-6">

            <div>
              <h3 className="text-lg text-stone-600">
                জনপ্রতি মূল্য
              </h3>
              <p className="text-3xl font-bold text-emerald-700">
                ৳{pkg.pricing?.perPerson}
              </p>

              {pkg.pricing?.couplePrice && (
                <p className="text-stone-600 mt-2">
                  Couple: ৳{pkg.pricing.couplePrice}
                </p>
              )}
            </div>

            {/* Save for later */}
            <button
              onClick={() => toggle(pkg.id)}
              aria-pressed={saved}
              className={`w-full py-2.5 rounded-xl text-sm font-semibold border transition ${
                saved
                  ? "bg-rose-50 border-rose-200 text-rose-600"
                  : "border-stone-200 text-stone-700 hover:border-rose-300 hover:text-rose-600"
              }`}
            >
              {saved ? "♥ পরে দেখব-এ রাখা আছে" : "♡ পরে দেখব-এ রাখুন"}
            </button>

            {/* COMPANY BOOKING */}
            {company && (
              <div className="border-t pt-6">

                <p className="font-semibold text-stone-900 mb-3">
                  এই প্যাকেজটি পরিচালনা করছে:
                </p>

                <Link
                  to={`/company/${company.id}`}
                  className="text-emerald-600 font-bold hover:underline"
                >
                  {company.name}
                </Link>

                <div className="flex flex-col gap-3 mt-4">

                  {company.contact?.whatsapp && (
                    <a
                      href={company.contact.whatsapp}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full text-center bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
                    >
                      WhatsApp-এ বুক করুন
                    </a>
                  )}

                  <div className="flex gap-3">
                    {companyPhone && (
                      <a
                        href={`tel:${companyPhone}`}
                        className="flex-1 text-center border border-emerald-600 text-emerald-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-50 transition"
                      >
                        📞 কল করুন
                      </a>
                    )}

                    {company.contact?.messenger && (
                      <a
                        href={company.contact.messenger}
                        target="_blank"
                        rel="noreferrer"
                        className="flex-1 text-center border border-emerald-600 text-emerald-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-50 transition"
                      >
                        Messenger
                      </a>
                    )}
                  </div>

                </div>

              </div>
            )}

          </div>

        </div>

      </div>

      {/* ============ MOBILE STICKY BOOKING BAR ============ */}
      <div className="fixed bottom-0 inset-x-0 z-50 lg:hidden bg-white/95 backdrop-blur border-t border-stone-200 shadow-[0_-4px_20px_rgba(0,0,0,0.08)] pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="shrink-0">
            <p className="text-[11px] text-stone-500 leading-none mb-1">জনপ্রতি</p>
            <p className="text-lg font-bold text-emerald-700 leading-none">
              ৳{pkg.pricing?.perPerson}
            </p>
          </div>
          {companyPhone && (
            <a
              href={`tel:${companyPhone}`}
              className="flex-1 text-center border border-emerald-600 text-emerald-700 py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-50 transition"
            >
              📞 কল করুন
            </a>
          )}
          {company?.contact?.whatsapp && (
            <a
              href={company.contact.whatsapp}
              target="_blank"
              rel="noreferrer"
              className="flex-1 text-center bg-emerald-600 text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-emerald-700 transition"
            >
              WhatsApp
            </a>
          )}
        </div>
      </div>

    </div>
  );
};

export default PackageDetailPage;