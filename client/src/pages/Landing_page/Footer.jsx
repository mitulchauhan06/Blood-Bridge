import React from "react";

export default function Footer() {
  return (
    <footer id="contact" className="bg-white border-t mt-16">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <h4 className="font-semibold text-red-600 text-lg">BloodBridge</h4>
          <p className="text-sm text-gray-600 mt-2">Connecting donors, hospitals & organizations for faster help.</p>
        </div>

        <div>
          <h5 className="font-medium text-gray-800">Quick Links</h5>
          <ul className="mt-3 text-sm text-gray-600 space-y-2">
            <li><a href="/" className="hover:text-red-600">Home</a></li>
            <li><a href="/login" className="hover:text-red-600">Login</a></li>
            <li><a href="/register" className="hover:text-red-600">Register</a></li>
            <li><a href="#services" className="hover:text-red-600">Services</a></li>
          </ul>
        </div>

        <div>
          <h5 className="font-medium text-gray-800">Contact</h5>
          <p className="text-sm text-gray-600 mt-3">Email: support@bloodbridge.com</p>
          <p className="text-sm text-gray-600">Phone: +91 98765 43210</p>
        </div>
      </div>

      <div className="border-t">
        <p className="text-center text-sm text-gray-500 py-4">© {new Date().getFullYear()} BloodBridge. All rights reserved.</p>
      </div>
    </footer>
  );
}
