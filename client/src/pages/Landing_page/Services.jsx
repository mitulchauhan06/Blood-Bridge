import React from "react";
import ServiceCard from "./ServiceCard";
import { FiMapPin, FiClock, FiUsers } from "react-icons/fi";

export default function Services() {
  const services = [
    {
      title: "Real-time Donor Tracking",
      desc: "Live location updates from available donors to reach faster.",
      icon: <FiMapPin size={20} />
    },
    {
      title: "Instant Requests",
      desc: "Raise urgent requests and notify nearby donors instantly.",
      icon: <FiClock size={20} />
    },
    {
      title: "Verified Donor Network",
      desc: "Admin-verified donors and hospitals for secure matching.",
      icon: <FiUsers size={20} />
    },
  ];

  return (
    <section id="services" className="py-16 bg-gray-50">
      <div className="max-w-7xl mx-auto px-6">
        <h3 className="text-3xl font-bold text-gray-900 text-center">Our Services</h3>
        <p className="text-center text-gray-600 mt-3 max-w-2xl mx-auto">Tools to find donors faster and more reliably.</p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((s, i) => (
            <ServiceCard key={i} title={s.title} desc={s.desc} icon={s.icon} />
          ))}
        </div>
      </div>
    </section>
  );
}
