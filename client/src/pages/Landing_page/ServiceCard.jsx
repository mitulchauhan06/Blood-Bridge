import React from "react";
import { motion } from "framer-motion";

export default function ServiceCard({ title, desc, icon }) {
  return (
    <motion.div
      initial={{ y: 12, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className="bg-white rounded-2xl p-6 shadow hover:shadow-lg border"
    >
      <div className="flex items-center gap-4">
        <div className="p-3 rounded-lg bg-red-50 text-red-600">{icon}</div>
        <h4 className="font-semibold text-gray-800">{title}</h4>
      </div>
      <p className="mt-3 text-sm text-gray-600">{desc}</p>
    </motion.div>
  );
}
