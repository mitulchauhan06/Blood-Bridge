import { useState, useEffect , useRef } from "react";
import API from "../../../../services/API";
import L from "leaflet";
import { GeoSearchControl, PeliasProvider } from "leaflet-geosearch";




const bloodGroupsList = ["O+", "O−", "A+", "A−", "B+", "B−", "AB+", "AB−"];

const CreateCamp = () => {
  const [form, setForm] = useState({
    // A) Basic Info
    campName: "",
    organizerName: "",
    campDescription: "",
    campType: "Blood Donation",

    // B) Date & Time
    isMultiDay: false,
    startDate: "",
    endDate: "",
    startTime: "",
    endTime: "",

    // C) Location
    venueName: "",
    fullAddress: "",
    city: "",
    state: "",
    pincode: "",
    googleMapLink: "",
    geoCoordinates: "",

    // D) Requirements
    expectedDonors: "",
    bloodGroupsNeeded: [],
    ageRequirement: "",
    weightRequirement: "",
    documentsRequired: [],

    // E) Medical
    doctorsAvailable: "",
    ambulanceAvailable: false,
    campCapacityPerHour: "",
    refreshmentsProvided: false,
    medicalVolunteers: "",

    // F) Contact
    coordinatorName: "",
    coordinatorPhone: "",
    coordinatorEmail: "",
  });

  // Handle normal input
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  // Toggle checkbox
  const handleCheckbox = (name) =>
    setForm({ ...form, [name]: !form[name] });

  // Multi-select checkbox handler
  const handleMultiSelect = (name, value) => {
    setForm((prev) => {
      const arr = prev[name];
      return arr.includes(value)
        ? { ...prev, [name]: arr.filter((v) => v !== value) }
        : { ...prev, [name]: [...arr, value] };
    });
  };

  // Submit form
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    const finalData = {
      ...form,
      fullAddress: campData.address || form.fullAddress,
      city: campData.city || form.city,
      state: campData.state || form.state,
      pincode: campData.pincode || form.pincode,

      geoCoordinates: {
        lat: campData.latitude,
        lng: campData.longitude,
      },
    };

    console.log("Sending to backend:", finalData);

    const res = await API.post("/camps/create", finalData);

    alert("Camp Created Successfully");
  } catch (error) {
    console.log("Camp Create Error:", error);
    alert("Failed to create camp");
  }
};



  // GOOGLE MAP + AUTOCOMPLETE
  const mapRef = useRef(null);
  const markerRef = useRef(null);

  const [campData, setCampData] = useState({
    name: "",
    description: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    latitude: "",
    longitude: "",
  });

  // Initialize Leaflet Map
  useEffect(() => {
  if (!mapRef.current) {
    const map = L.map("map", { center: [20.5937, 78.9629], zoom: 5 });
    mapRef.current = map;

    // Tile Layer
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
    }).addTo(map);

    // Marker
    const marker = L.marker([20.5937, 78.9629], { draggable: true }).addTo(map);
    markerRef.current = marker;

    // Update on drag
    marker.on("dragend", () => {
      const position = marker.getLatLng();
      updateLatLng(position.lat, position.lng);
    });

    // Update on map click
    map.on("click", (e) => {
      marker.setLatLng(e.latlng);
      updateLatLng(e.latlng.lat, e.latlng.lng);
    });

   const provider = new PeliasProvider({
  params: {
    size: 5, // number of results
  },
});

const searchControl = new GeoSearchControl({
  provider: provider,
  style: "bar",
  searchLabel: "Search for a place...",
  keepResult: true,
  showMarker: true,
  showPopup: false,
  autoComplete: true,
  autoCompleteDelay: 300,
});

map.addControl(searchControl);



// When a location is selected
map.on("geosearch/showlocation", (result) => {
  const lat = result.location.y;
  const lng = result.location.x;

  marker.setLatLng([lat, lng]);
  map.setView([lat, lng], 16);
  updateLatLng(lat, lng);

  setCampData((prev) => ({
    ...prev,
    address: result.location.label,
    city: result.location.raw.properties.city || "",
    state: result.location.raw.properties.state || "",
    pincode: result.location.raw.properties.postcode || "",
  }));
});

  }
}, []);

 

  // Update lat/lng in state
  const updateLatLng = (lat, lng) => {
    setCampData((prev) => ({
      ...prev,
      latitude: lat.toFixed(6),
      longitude: lng.toFixed(6),
    }));
  };

  // Submit Form
  


  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-red-600 mb-6">
        Create New Blood Donation Camp
      </h1>

      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl shadow space-y-8">
        
        {/* A) BASIC INFO */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">🔴 Basic Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="campName" placeholder="Camp Name" className="input" onChange={handleChange} />
            <input name="organizerName" placeholder="Organizer Name" className="input" onChange={handleChange} />
            <select name="campType" className="input" onChange={handleChange}>
              <option>Blood Donation</option>
              <option>Platelet Donation</option>
              <option>Multi-day Mega Camp</option>
              <option>Emergency Camp</option>
            </select>
          </div>

          <textarea name="campDescription" placeholder="Camp Description" className="input mt-4" onChange={handleChange} />
        </section>

        {/* B) DATE & TIME */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">🗓 Date & Time</h2>

          <label className="flex items-center gap-2 mb-4">
            <input type="checkbox" onChange={() => handleCheckbox("isMultiDay")} />
            Multi-day Camp?
          </label>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input type="date" name="startDate" className="input" onChange={handleChange} />
            {form.isMultiDay && (
              <input type="date" name="endDate" className="input" onChange={handleChange} />
            )}
            <input type="time" name="startTime" className="input" onChange={handleChange} />
            <input type="time" name="endTime" className="input" onChange={handleChange} />
          </div>
        </section>

        {/* C) GOOGLE MAPS AUTOCOMPLETE */}
      <section>
  <h2 className="text-2xl font-semibold mb-4">📍 Camp Location</h2>

  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    {/* Left Side */}
    <div>
      <input className="input mb-3" placeholder="Address" value={campData.address}
        onChange={(e) => setCampData({ ...campData, address: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-3">
        <input className="input" placeholder="City" value={campData.city}
          onChange={(e) => setCampData({ ...campData, city: e.target.value })}
        />
        <input className="input" placeholder="State" value={campData.state}
          onChange={(e) => setCampData({ ...campData, state: e.target.value })}
        />
      </div>

      <input className="input mt-3" placeholder="Pincode" value={campData.pincode}
        onChange={(e) => setCampData({ ...campData, pincode: e.target.value })}
      />

      <div className="grid grid-cols-2 gap-3 mt-3">
        <input className="input" placeholder="Latitude" value={campData.latitude} readOnly />
        <input className="input" placeholder="Longitude" value={campData.longitude} readOnly />
      </div>
    </div>

    {/* Right Side Map */}
    <div>
      <div id="map" style={{
        height: "300px",
        width: "100%",
        borderRadius: "10px"
      }}></div>
    </div>
  </div>
</section>
  

        {/* D) REQUIREMENTS */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">🩸 Blood Collection Requirements</h2>

          <input name="expectedDonors" placeholder="Expected Donors Count" className="input mb-4" onChange={handleChange} />

          <label className="font-medium mb-2 block">Blood Groups Needed</label>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
            {bloodGroupsList.map((bg) => (
              <label key={bg} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={form.bloodGroupsNeeded.includes(bg)}
                  onChange={() => handleMultiSelect("bloodGroupsNeeded", bg)}
                />
                {bg}
              </label>
            ))}
          </div>

          <input name="ageRequirement" placeholder="Age Requirement (e.g., 18-60)" className="input mb-4" onChange={handleChange} />
          <input name="weightRequirement" placeholder="Weight Requirement (e.g., 50kg+)" className="input" onChange={handleChange} />
        </section>

        {/* E) MEDICAL */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">🚑 Medical & Equipment</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="doctorsAvailable" placeholder="Doctors Available" className="input" onChange={handleChange} />
            <input name="medicalVolunteers" placeholder="Medical Volunteers Count" className="input" onChange={handleChange} />
            <input name="campCapacityPerHour" placeholder="Camp Capacity per Hour" className="input" onChange={handleChange} />
          </div>

          <label className="flex items-center gap-2 mt-4">
            <input type="checkbox" onChange={() => handleCheckbox("ambulanceAvailable")} />
            Ambulance Available
          </label>

          <label className="flex items-center gap-2 mt-2">
            <input type="checkbox" onChange={() => handleCheckbox("refreshmentsProvided")} />
            Refreshments Provided
          </label>
        </section>

        {/* F) CONTACT */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">📞 Contact Information</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input name="coordinatorName" placeholder="Coordinator Name" className="input" onChange={handleChange} />
            <input name="coordinatorPhone" placeholder="Mobile Number" className="input" onChange={handleChange} />
            <input name="coordinatorEmail" placeholder="Email" className="input" onChange={handleChange} />
          </div>
        </section>

        <button className="w-full bg-red-600 text-white p-3 rounded-xl text-lg font-medium hover:bg-red-700">
          Create Camp
        </button>

      </form>
    </div>
  );
};

export default CreateCamp;
