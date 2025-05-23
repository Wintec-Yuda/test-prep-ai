'use client';

import NavbarLandingPage from "@/components/NavbarLandingPage";
import Hero from "@/components/Hero";
import Services from "@/components/Services";
import Features from "@/components/Features";
import Testimonial from "@/components/Testimonial";
import Stats from "@/components/Stats";
import CTA from "@/components/CTA";
import { motion } from "framer-motion";

export default function HomePage() {
  return (
    <>
      <NavbarLandingPage />
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="bg-gray-50 min-h-screen pt-16" // pt-16 to offset fixed navbar
      >
        <Hero />
        <Features />
        <Services />
        <Testimonial />
        <Stats />
        <CTA />
      </motion.div>
    </>
  );
}
