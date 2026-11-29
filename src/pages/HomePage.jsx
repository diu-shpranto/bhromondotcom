import React from 'react';
import { motion } from 'framer-motion';
import Seo from '../components/seo/Seo';
import { organizationJsonLd } from '../utils/seo';
import Hero from '../components/home/Hero';
import SeasonalPicks from '../components/home/SeasonalPicks';
import Destinations from '../components/home/Destinations';
import SajekNotice from '../components/home/SajekNotice';
import TrustStrip from '../components/home/TrustStrip';
import HomeGuides from '../components/home/HomeGuides';
import RegionalDetails from '../components/home/RegionalDetails';


const HomePage = () => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Seo
        rawTitle
        title="ভ্রমণ.কম | বাংলাদেশের সেরা ট্যুর প্যাকেজ, গাইড ও ভ্রমণ তথ্য"
        description="সাজেক, কক্সবাজার, সেন্টমার্টিন ও সুন্দরবনসহ বাংলাদেশের সেরা ২৪+ ট্যুর প্যাকেজ, যাচাই করা ৮টি ট্রাভেল কোম্পানি ও গন্তব্য গাইড — সব এক জায়গায়, ভ্রমণ.কমে।"
        path="/"
        jsonLd={organizationJsonLd()}
      />
      <Hero />
      <SeasonalPicks />
      <Destinations />
      <SajekNotice />
      <TrustStrip />
      <HomeGuides />
      <RegionalDetails />

    </motion.div>
  );
};

export default HomePage;
