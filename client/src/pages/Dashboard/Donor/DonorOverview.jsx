import React, { useState } from "react";
import StatCard from "../../../components/comp_dash/donor/StatCard";
import { FaUsers, FaHandsHelping, FaDonate } from "react-icons/fa";
import DonationCard from "../../../components/comp_dash/donor/DonationCard";
import RequestCard from "../../../components/comp_dash/donor/RequestCard";
import AvailabilityToggle from "../../../components/comp_dash/donor/AvailabilityToggle";

export default function DonorOverview() {
  const [available, setAvailable] = useState(false);

  return (
    <div className="space-y-6">

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          title="Total Donations"
          value="46"
          icon={<FaDonate />}
          color="bg-blue-500"
        />
        <StatCard
          title="Requests Completed"
          value="12"
          icon={<FaHandsHelping />}
          color="bg-green-500"
        />
        <StatCard
          title="Active Donors"
          value="89"
          icon={<FaUsers />}
          color="bg-red-500"
        />
      </div>

      {/* Latest Donation */}
      <DonationCard
        date="12 Jan 2025"
        location="City Hospital"
        bloodGroup="A+"
        status="Completed"
      />

      {/* Recent Request */}
      <RequestCard
        name="Shanti Hospital"
        bloodGroup="A+"
        location="Mumbai, MH"
        time="30 min ago"
        status="urgent"
      />

      {/* Availability Toggle */}
      <div className="pt-2">
        <AvailabilityToggle
          available={available}
          onToggle={() => setAvailable(!available)}
        />
      </div>

    </div>
  );
}
