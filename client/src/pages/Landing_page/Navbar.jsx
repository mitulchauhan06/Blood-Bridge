// import React from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { GiCrossedSabres } from "react-icons/gi"; // small icon

// export default function Navbar() {
//   const navigate = useNavigate();

//   return (
//     <header className="w-full bg-white/90 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
//       <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
//         <div className="flex items-center gap-3">
//           <div className="p-2 rounded-md bg-red-600 text-white">
//             <GiCrossedSabres size={20} />
//           </div>
//           <div>
//             <h1 className="text-xl font-extrabold text-red-600">BloodBridge</h1>
//             <p className="text-xs text-gray-500 -mt-1">Donate • Save • Connect</p>
//           </div>
//         </div>

//         <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
//           <Link to="/" className="hover:text-red-600">Home</Link>
//         <Link to="/features" className="hover:text-red-600">Features</Link>
//           <Link to="/services" className="hover:text-red-600">Services</Link>
//           <Link to="/contact" className="hover:text-red-600">Contact</Link>
//         </nav>

//         <div className="flex items-center gap-3">
//           <button
//             onClick={() => navigate("/login")}
//             className="px-4 py-2 rounded-md text-red-600 border border-red-600 hover:bg-red-50 text-sm font-medium"
//           >
//             Login
//           </button>
//           <button
//             onClick={() => navigate("/register")}
//             className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 text-sm font-medium shadow"
//           >
//             Register
//           </button>

         
//           <div className="md:hidden ml-2">
//             <button
//               onClick={() => {
                
//                 const el = document.getElementById("mobileMenu");
//                 if (el) el.classList.toggle("hidden");
//               }}
//               aria-label="Open menu"
//               className="p-2 rounded-md bg-gray-100"
//             >
//               <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
//                 <path d="M4 6h16M4 12h16M4 18h16" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
//               </svg>
//             </button>
//           </div>
//         </div>
//       </div>


//       <div id="mobileMenu" className="md:hidden hidden px-4 pb-4">
//         <div className="flex flex-col gap-3 text-gray-700">
//           <a href="/" className="block py-2">Home</a>
//           <a href="#features" className="block py-2">Features</a>
//           <a href="#services" className="block py-2">Services</a>
//           <a href="#contact" className="block py-2">Contact</a>
//         </div>
//       </div>
//     </header>
//   );
// }


import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { GiCrossedSabres } from "react-icons/gi"; // small icon

export default function Navbar() {
  const navigate = useNavigate();

  const handleAuthNavigation = (type) => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");

    if (token && role) {
      // Redirect to dashboard based on role
      if (role === "donor") navigate("/dashboard/donor");
      else if (role === "organization") navigate("/dashboard/org");
      else if (role === "hospital") navigate("/dashboard/hospital");
      else navigate("/"); // fallback
    } else {
      // No token → open login/register page
      if (type === "login") navigate("/login");
      else if (type === "register") navigate("/register");
    }
  };

  return (
    <header className="w-full bg-white/90 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-red-600 text-white">
            <GiCrossedSabres size={20} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-red-600">BloodBridge</h1>
            <p className="text-xs text-gray-500 -mt-1">Donate • Save • Connect</p>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-gray-700">
          <Link to="/" className="hover:text-red-600">Home</Link>
          <Link to="/features" className="hover:text-red-600">Features</Link>
          <Link to="/services" className="hover:text-red-600">Services</Link>
          <Link to="/contact" className="hover:text-red-600">Contact</Link>
        </nav>

        <div className="flex items-center gap-3">
          <button
            onClick={() => handleAuthNavigation("login")}
            className="px-4 py-2 rounded-md text-red-600 border border-red-600 hover:bg-red-50 text-sm font-medium"
          >
            Login
          </button>
          <button
            onClick={() => handleAuthNavigation("register")}
            className="px-4 py-2 rounded-md bg-red-600 text-white hover:bg-red-700 text-sm font-medium shadow"
          >
            Register
          </button>

          <div className="md:hidden ml-2">
            <button
              onClick={() => {
                const el = document.getElementById("mobileMenu");
                if (el) el.classList.toggle("hidden");
              }}
              aria-label="Open menu"
              className="p-2 rounded-md bg-gray-100"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                <path d="M4 6h16M4 12h16M4 18h16" stroke="#374151" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div id="mobileMenu" className="md:hidden hidden px-4 pb-4">
        <div className="flex flex-col gap-3 text-gray-700">
          <a href="/" className="block py-2">Home</a>
          <a href="#features" className="block py-2">Features</a>
          <a href="#services" className="block py-2">Services</a>
          <a href="#contact" className="block py-2">Contact</a>
        </div>
      </div>
    </header>
  );
}


