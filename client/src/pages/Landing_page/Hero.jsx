import React from "react";
import { motion } from "framer-motion";
//import heroIllustration from "/assets/hero-illustration.svg"; // put an svg/png in public/assets or adjust path
// if you don't have image, comment the import and remove the <img> below

export default function Hero() {
  return (
    <section className="bg-gradient-to-b from-white to-red-50">
      <div className="max-w-7xl mx-auto px-6 py-20 md:py-28 flex flex-col md:flex-row items-center gap-10">
        <div className="flex-1">
          <motion.h2
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.6 }}
            className="text-4xl md:text-5xl font-extrabold text-gray-900 leading-tight"
          >
            Donate Blood. Save Lives. Be the reason someone breathes today.
          </motion.h2>

          <motion.p
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mt-6 text-gray-600 max-w-xl"
          >
            BloodBridge connects donors, hospitals and organizations in real-time —
            fast matching, verified donors, and live location for urgent help.
          </motion.p>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-8 flex flex-wrap gap-4"
          >
            <a
              href="/register"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-red-600 text-white font-semibold shadow hover:bg-red-700"
            >
              Become a Donor
            </a>

            <a
              href="/login"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-red-600 text-red-600 font-semibold hover:bg-red-50"
            >
              Request Blood
            </a>
          </motion.div>

          <div className="mt-8 flex items-center gap-6 text-sm text-gray-500">
            <div>
              <strong className="text-gray-900">24/7</strong> Live support
            </div>
            <div>
              <strong className="text-gray-900">Verified</strong> donors
            </div>
            <div>
              <strong className="text-gray-900">Geo-match</strong> radius search
            </div>
          </div>
        </div>

        <motion.div
          className="flex-1 flex justify-center"
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.15, duration: 0.6 }}
        >
          {/* Use a local asset in public/assets or remove this img */}
          <img
            src='./assests/images/Blood-donation-1.jpg' 
            alt="donation illustration"
            className="w-[620px] md:w-[720px] lg:w-[620px]"
          />
        </motion.div>
      </div>
    </section>
  );
}
