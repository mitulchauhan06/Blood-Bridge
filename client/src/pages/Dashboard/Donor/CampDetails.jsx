




import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import donorService from "../../../services/donorService";

import { useNavigate } from "react-router-dom";

import {
  FaCalendarAlt,
  FaClock,
  FaMapMarkerAlt,
  FaHeart,
  FaArrowLeft,
} from "react-icons/fa";
import { MdEmail, MdPhone } from "react-icons/md";

export default function CampDetails() {
  const { id } = useParams();
  const [camp, setCamp] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [showContact, setShowContact] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);
  const navigate = useNavigate();
  // LOAD CAMP DETAILS
  useEffect(() => {
    async function loadCamp() {
      try {
        const res = await donorService.getCampById(id);
        setCamp(res.camp);
      } catch (error) {
        console.error("Error loading camp:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCamp();
 


      // check registration status
  async function check() {
    try {
      const res = await donorService.checkRegistration(id);
      // res may be { success: true, registered: true/false }
      setIsRegistered(Boolean(res.registered));
    } catch (err) {
      console.log("Registration check failed:", err);
    }
  }
  check();
}, [id]);
 
 
 




  // REGISTER FOR CAMP
 const handleRegister = async () => {
  try {
    setRegistering(true);

    const response = await donorService.registerForCamp(id);

    if (response.success) {
      alert(
        "✅ Registration successful! Organizer will contact you. Eligibility checked on-site."
      );
      setIsRegistered(true);
    } else {
      alert(`⚠️ Registration failed: ${response.message}`);
    }
  } catch (error) {
    console.error(error);
    alert("⚠️ Error registering. Please try again.");
  } finally {
    setRegistering(false);
  }
};


  // SAVE CAMP
  const handleSaveCamp = async () => {
    try {
      setSaving(true);
      await donorService.saveCamp(id);
      alert("Camp saved!");
    } catch (error) {
      alert("Error saving camp.");
    } finally {
      setSaving(false);
    }
  };

  if (loading)
    return (
      <p className="text-center text-gray-600 mt-10">
        Loading camp details...
      </p>
    );

  if (!camp)
    return (
      <p className="text-center text-red-600 mt-10">Camp not found.</p>
    );

  return (


    <div className="max-w-4xl mx-auto p-6 space-y-6">

      <div className="mb-2">
      <button
        onClick={() => navigate(-1)}
        className="flex items-center gap-2 text-red-600 hover:text-red-700 font-medium"
      >
        <FaArrowLeft/> Back
      </button>
    </div>
      {/* HEADER */}
      <h1 className="text-3xl font-bold text-gray-800">
        {camp.campName}
      </h1>
      <p className="text-gray-600">{camp.campDescription}</p>

      {/* INFO CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {/* DATE & TIME */}
        <div className="bg-white p-5 rounded-xl border shadow">
          <h3 className="text-lg font-semibold">Date & Time</h3>

          <div className="mt-3 space-y-2 text-gray-600">
            <p className="flex items-center gap-2">
              <FaCalendarAlt className="text-red-600" />
              {camp.isMultiDay
                ? `${camp.startDate} → ${camp.endDate}`
                : camp.startDate}
            </p>

            <p className="flex items-center gap-2">
              <FaClock className="text-red-600" />
              {camp.startTime} - {camp.endTime}
            </p>
          </div>
        </div>

        {/* LOCATION */}
        <div className="bg-white p-5 rounded-xl border shadow">
          <h3 className="text-lg font-semibold">Location</h3>
          <p className="flex items-center gap-2 mt-3 text-gray-600">
            <FaMapMarkerAlt className="text-red-600" />
            {camp.fullAddress ||
              `${camp.city}, ${camp.state} - ${camp.pincode}`}
          </p>

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
              camp.fullAddress || `${camp.city} ${camp.state}`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="text-red-600 underline text-sm mt-2 inline-block"
          >
            Open in Google Maps
          </a>
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div className="flex flex-col sm:flex-row gap-4">
        <button
  onClick={handleRegister}
  disabled={registering || isRegistered}
  className="flex-1 bg-red-600 text-white py-3 rounded-lg shadow hover:bg-red-700 transition"
>
  {registering ? "Registering..." : isRegistered ? "Registered ✅" : "I Want to Donate ❤️"}
</button>

        <button
          onClick={handleSaveCamp}
          disabled={saving}
          className="flex-1 border border-red-600 text-red-600 py-3 rounded-lg hover:bg-red-50 transition"
        >
          {saving ? "Saving..." : "Save for Later ⭐"}
        </button>

        <button
          onClick={() => setShowContact(true)}
          className="flex-1 bg-gray-700 text-white py-3 rounded-lg hover:bg-gray-800 transition"
        >
          Contact Organizer
        </button>
      </div>

      {/* CONTACT MODAL */}
      {showContact && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center">
          <div className="bg-white p-6 rounded-lg shadow max-w-sm w-full">
            <h3 className="text-xl font-semibold mb-4">
              Organizer Contact
            </h3>

            <p className="flex items-center gap-2 text-gray-700 mb-2">
              <MdPhone /> {camp.coordinatorPhone || "Not Provided"}
            </p>

            <p className="flex items-center gap-2 text-gray-700 mb-4">
              <MdEmail /> {camp.coordinatorEmail || "Not Provided"}
            </p>

            <button
              onClick={() => setShowContact(false)}
              className="w-full bg-red-600 text-white py-2 rounded-lg"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* HEALTH & SAFETY INSTRUCTIONS */}
      <div className="bg-white p-6 rounded-xl border shadow">
        <h3 className="text-xl font-semibold mb-3 text-red-600">
          Health & Safety Instructions
        </h3>

        <ul className="list-disc pl-6 space-y-2 text-gray-700">
          <li>Eat a nutritious meal 2–3 hours before donating.</li>
          <li>Stay hydrated by drinking plenty of water.</li>
          <li>Avoid smoking or alcohol 24 hours before donation.</li>
          <li>Sleep at least 6 hours the night before donation.</li>
          <li>Carry a valid ID card and any required documents.</li>
          <li>
            Do not donate if you have fever, cold, or any infection.
          </li>
          <li>Wear loose, comfortable clothing.</li>
          <li>
            Inform the doctor if you are on medications or have medical
            history.
          </li>
        </ul>
      </div>

      {/* CAMP REQUIREMENTS */}
      <div className="bg-white p-6 rounded-xl border shadow">
        <h3 className="text-xl font-semibold mb-3">
          Eligibility & Requirements
        </h3>

        <div className="space-y-2 text-gray-700">
          {camp.bloodGroupsNeeded?.length > 0 && (
            <p>
              <strong>Required Blood Groups:</strong>{" "}
              {camp.bloodGroupsNeeded.join(", ")}
            </p>
          )}

          {camp.ageRequirement && (
            <p>
              <strong>Age Requirement:</strong> {camp.ageRequirement}
            </p>
          )}

          {camp.weightRequirement && (
            <p>
              <strong>Minimum Weight:</strong> {camp.weightRequirement}
            </p>
          )}

          {camp.documentsRequired?.length > 0 && (
            <p>
              <strong>Documents Required:</strong>{" "}
              {camp.documentsRequired.join(", ")}
            </p>
          )}

          <p>
            <strong>Doctors Available:</strong>{" "}
            {camp.doctorsAvailable || "N/A"}
          </p>

          <p>
            <strong>Ambulance:</strong>{" "}
            {camp.ambulanceAvailable ? "Yes" : "No"}
          </p>

          <p>
            <strong>Refreshments Provided:</strong>{" "}
            {camp.refreshmentsProvided ? "Yes" : "No"}
          </p>
        </div>
      </div>

      {/* ORGANIZER INFORMATION */}
      <div className="bg-white p-6 rounded-xl border shadow">
        <h3 className="text-xl font-semibold mb-3">
          Organizer Information
        </h3>

        <p className="text-gray-700">
          <strong>Organizer:</strong> {camp.organizerName}
        </p>

        <p className="text-gray-700">
          <strong>Coordinator:</strong>{" "}
          {camp.coordinatorName || "N/A"}
        </p>

        <p className="text-gray-700">
          <strong>Phone:</strong> {camp.coordinatorPhone || "N/A"}
        </p>

        <p className="text-gray-700">
          <strong>Email:</strong> {camp.coordinatorEmail || "N/A"}
        </p>
      </div>

      {/* CAMP STATS */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-red-50 text-center p-4 rounded-lg">
          <p className="text-2xl font-bold text-red-600">
            {camp.expectedDonors || "N/A"}
          </p>
          <p className="text-gray-600 text-sm">Expected Donors</p>
        </div>

        <div className="bg-red-50 text-center p-4 rounded-lg">
          <p className="text-2xl font-bold text-red-600">
            {camp.campCapacityPerHour || "N/A"}
          </p>
          <p className="text-gray-600 text-sm">Per Hour Capacity</p>
        </div>

        <div className="bg-red-50 text-center p-4 rounded-lg">
          <p className="text-2xl font-bold text-red-600">
            {camp.medicalVolunteers || "N/A"}
          </p>
          <p className="text-gray-600 text-sm">Volunteers</p>
        </div>

        <div className="bg-red-50 text-center p-4 rounded-lg">
          <p className="text-2xl font-bold text-red-600">
            {camp.ambulanceAvailable ? "Yes" : "No"}
          </p>
          <p className="text-gray-600 text-sm">Ambulance</p>
        </div>
      </div>
    </div>
  );
}
