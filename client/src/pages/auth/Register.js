import React from "react";
import Form from "../../components/shared/Form/Form";
import { useSelector } from "react-redux";
import Spinner from "../../components/shared/Spinner";

const Register = () => {
  const { loading, error } = useSelector((state) => state.auth);

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Error Alert */}
      {error && (
        <div className="w-full bg-red-100 text-red-700 p-4 text-center">
          {error}
        </div>
      )}

      {/* Loading Spinner */}
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Spinner />
        </div>
      ) : (
        <>
          {/* Left Banner / Image */}
          <div className="md:flex-1 hidden md:flex items-center justify-center bg-red-50">
            <img
              src="./assests/images/banner1.jpg"
              alt="Register Banner"
              className="object-cover h-full w-full rounded-l-lg"
            />
          </div>

          {/* Right Form Section */}
          <div className="md:flex-1 flex items-center justify-center bg-white p-8 rounded-r-lg shadow-md">
            <div className="w-full max-w-md">
              <h1 className="text-3xl font-bold text-red-600 text-center mb-4">
                Register
              </h1>
              <p className="text-gray-500 text-center mb-6">
                Create your account to join BloodBridge
              </p>

              <Form formTitle="Register" submitBtn="Register" formType="register" />
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Register;


