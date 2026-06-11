import { Routes, Route } from "react-router-dom";
import Landing from "./pages/Landing_page/landing.jsx";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

import ProtectedRoute from "./components/Routes/ProtectedRoute";
import PublicRoute from "./components/Routes/PublicRoute";
import Camps from "./pages/Dashboard/Donor/Camps.jsx";
import Requests from "./pages/Dashboard/Donor/Requests.jsx";
import Profile from "./pages/Dashboard/Donor/Profile.jsx";
// Dashboard Pages
import DonorLayout from "./pages/Dashboard/Donor/DonorLayout";
import DonorOverview from "./pages/Dashboard/Donor/DonorOverview";
import MyDonations from "./pages/Dashboard/Donor/MyDonations.jsx";
import Hospitals from "./pages/Dashboard/Hospitals/HospitalsOverview.js";
import HospitalLayout from "./components/comp_dash/Hospitals/HospitalLayout.js";
import OrgLayout from "./components/comp_dash/organization/OrgLayout";
import CampDetails from "./pages/Dashboard/Donor/CampDetails.jsx";
import MyCampRegistrations from "./pages/Dashboard/Donor/MyCampRegistrations.jsx";
import MyResponses from "./pages/Dashboard/Donor/MyResponses.jsx";




// hospital dashboard pages 
import HospitalProfile from "./pages/Dashboard/Hospitals/HospitalProfile.js";
import HospitalStock from "./pages/Dashboard/Hospitals/HospitalStock.jsx";
import HospitalRequest from "./pages/Dashboard/Hospitals/HospitalRequests.js";
// Organization Dashboard Pages
import OrgOverview from "./pages/Dashboard/Organization/OrgOverview.jsx";
import OrgProfile from "./pages/Dashboard/Organization/OrgProfile.jsx";
import ManageCamps from "./pages/Dashboard/Organization/Camps/ManageCamps.jsx";
import CreateCamp from "./pages/Dashboard/Organization/Camps/CreateCamp.jsx";
import RegisteredDonors from "./pages/Dashboard/Organization/Donors/RegisteredDonors.jsx";
import CampAnalytics from  "./pages/Dashboard/Organization/Analytics/CampAnalytics.jsx";
import OrgRequestsPage from "./pages/Dashboard/Organization/OrgRequestsPage.jsx";
import OrgHistory from "./pages/Dashboard/Organization/OrgHistory/OrgHistory.js";
import OrgPledgeRequests from "./pages/Dashboard/Organization/OrgPledgeRequests.jsx";
import RequestDonorsPage from "./pages/Dashboard/Hospitals/RequestDonorsPage.jsx";
import HospitalPledgedResponses from "./pages/Dashboard/Hospitals/Request-manage/RequestsResponse.jsx";
import HospitalHistory from "./pages/Dashboard/Hospitals/HospitalHistory.js";
import HospitalMyRequestsPage from "./pages/Dashboard/Hospitals/HospitalMyRequest.js";
//import OrganisationPage from "./pages/Dashboard/OrganisationPage";
import Consumer from "./pages/Dashboard/Consumer";
import Donation from "./pages/Donation";
import Analytics from "./pages/Dashboard/Analytics";
import ActiveDonationsPage from "./pages/Dashboard/Hospitals/ActiveDonationPage"
// Admin
import DonarList from "./pages/Admin/DonarList";
import HospitalList from "./pages/Admin/HospitalList";
import OrgList from "./pages/Admin/OrgList";
import AdminHome from "./pages/Admin/AdminHome";


function App() {
  return (
    <>
      <ToastContainer />

      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Landing />} />

        <Route
          path="/login"
          element={
            <PublicRoute>
              <Login />
            </PublicRoute>
          }
        />

        <Route
          path="/register"
          element={
            <PublicRoute>
              <Register />
            </PublicRoute>
          }
        />

        {/* ================================
            ✅ Donor Dashboard (NEW SYSTEM)
           ================================ */}
       <Route
  path="/dashboard/donor"
  element={
    <ProtectedRoute>
      <DonorLayout />
    </ProtectedRoute>
  }
>
  {/* Default page inside donor dashboard */}
  <Route index element={<DonorOverview />} />

  {/* Donations Page */}
  <Route path="donations" element={<MyDonations />} />

  {/* Camps Page */}
  <Route path="camps" element={<Camps />} />


  {/*camp details page */}
<Route path="camps/:id" element={<CampDetails />} />
  

  {/* ✅ Requests Page (Add this) */}
  <Route path="requests" element={<Requests />} />

  {/* Profile Page (optional) */}
   <Route path="profile" element={<Profile />} />  

   <Route path="my-camp-registrations" element={<MyCampRegistrations />} />

   <Route path="My-Responses" element={<MyResponses />} />  

  </Route>


   
<Route
  path="/dashboard/hospital"
  element={
    <ProtectedRoute role="hospital">
      <HospitalLayout />
    </ProtectedRoute>
  }
>
  <Route index element={<Hospitals />} />  
  <Route path="overview" element={<Hospitals />} />
  <Route path="profile" element={<HospitalProfile/>}/>
  <Route path="Stock" element={<HospitalStock/>}/>
  <Route path="request-blood" element={<HospitalRequest/>}/>
  <Route path="responses" element={<HospitalPledgedResponses/>}/>
  <Route path="history" element={<HospitalHistory/>}/>
    <Route path="My-Request" element={<HospitalMyRequestsPage/>}/>
    <Route
  path="/dashboard/hospital/request/:id/donors"
  element={<RequestDonorsPage />}
/>

<Route path="ActiveDonation" element={<ActiveDonationsPage/>}/>
 </Route>

        {/*====organization Dashboard Routes=====*/}

        <Route
          path="/dashboard/org"
          element={
            <ProtectedRoute role="organization">
              <OrgLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<OrgOverview />} />
          <Route path="overview" element={<OrgOverview />} />
          <Route path="profile" element={<OrgProfile />} />

          {/* Camps */}
          <Route path="camps" element={<ManageCamps />} />
          <Route path="camps/create" element={<CreateCamp />} />
                  <Route
    path="camps/:campId/registrations"
    element={<RegisteredDonors />}
  />

          {/* Donors */}
        
           

          <Route path="requests" element={<OrgRequestsPage/>}/>

          <Route path="pledge-request" element={<OrgPledgeRequests/>}/>

          <Route path="history" element={<OrgHistory/>}/>

          {/* Analytics */}
          <Route path="analytics" element={<CampAnalytics />} />
        </Route>
    
 





        <Route
          path="/consumer"
          element={
            <ProtectedRoute>
              <Consumer />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donation"
          element={
            <ProtectedRoute>
              <Donation />
            </ProtectedRoute>
          }
        />

        <Route
          path="/analytics"
          element={
            <ProtectedRoute>
              <Analytics />
            </ProtectedRoute>
          }
        />

        {/* ================================
            Admin Routes
           ================================ */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminHome />
            </ProtectedRoute>
          }
        />

        <Route
          path="/donar-list"
          element={
            <ProtectedRoute>
              <DonarList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/hospital-list"
          element={
            <ProtectedRoute>
              <HospitalList />
            </ProtectedRoute>
          }
        />

        <Route
          path="/org-list"
          element={
            <ProtectedRoute>
              <OrgList />
            </ProtectedRoute>
          }
        />
      </Routes>
    </>
  );
}

export default App;
