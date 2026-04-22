import React, { useState } from "react";
import InputType from "./InputType";
import { Link } from "react-router-dom";
import authService from "../../../services/authService"; // default import
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { userLogin, userRegister } from "../../../redux/features/auth/authActions";




const Form = ({ formType, submitBtn, formTitle }) => {
  // Common states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

    const dispatch = useDispatch();
  const navigate = useNavigate();


  // Only used for registration
  const [role, setRole] = useState("donor");
  const [formData, setFormData] = useState({
    name: "",
    organizationName: "",
    hospitalName: "",
    email: "",
    password: "",
    website: "",
    address: "",
    phone: "",
  });

  // Handle register input change
  const handleRegisterChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // FORM SUBMIT HANDLER
const handleSubmit = async (e) => {
  e.preventDefault();

  try {
    if (formType === "login") {
      const resultAction = await dispatch(userLogin({  email, password }));
      if (userLogin.fulfilled.match(resultAction)) {
        const payload = resultAction.payload;

       if (payload.user && payload.user._id) {
      localStorage.setItem("userId", payload.user._id);
    }
    if (payload.token) {
      localStorage.setItem("token", payload.token);
    }

        const userRole = payload.role || (payload.user && payload.user.role);
        if (userRole === "organization") navigate("/dashboard/org");
        else if (userRole === "donor") navigate("/dashboard/donor");
        else if (userRole === "hospital") navigate("/dashboard/hospital");

        else navigate("/");
      } else {
        throw new Error(resultAction.payload || "Login failed");
      }
    }

    if (formType === "register") {
      const resultAction = await dispatch(
        userRegister({
          role,
          fullName: formData.name,
          email: formData.email,
          password: formData.password,
          phone: formData.phone,
          organizationName: formData.organizationName,
          address: formData.address,
          hospitalName: formData.hospitalName,
          website: formData.website,
        })
      );

      if (userRegister.fulfilled.match(resultAction)) {
        const payload = resultAction.payload;

          if (payload.user && payload.user._id) {
    localStorage.setItem("userId", payload.user._id);
  }
  if (payload.token) {
    localStorage.setItem("token", payload.token);
  }

        // If backend returned token & role we can navigate directly to dashboard,
        // otherwise go to login page.
        const userRole = payload.role || (payload.user && payload.user.role);
        if (payload.token) {
          // registered and token provided — auto-login + redirect
          if (userRole === "organization") navigate("/dashboard/org");
          else if (userRole === "donor") navigate("/dashboard/donor");
          else if (userRole === "hospital") navigate("/dashboard/hospital");
          else navigate("/");
        } else {
          // no token returned — navigate to login to complete login
          navigate("/login");
        }
      } else {
        throw new Error(resultAction.payload || "Registration failed");
      }
    }
  } catch (error) {
    console.error("Error:", error);
    alert(error?.message || error?.response?.data?.message || "Something went wrong!");
  }
};

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 bg-white p-6 rounded-lg shadow-lg"
    >
      <h2 className="text-2xl font-bold text-red-600 text-center">
        {formTitle}
      </h2>

      {/* LOGIN FIELDS */}
      {formType === "login" && (
        <>
          <InputType
            labelText="Email"
            labelFor="email"
            inputType="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <InputType
            labelText="Password"
            labelFor="password"
            inputType="password"
            name="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </>
      )}

      {/* REGISTER FIELDS */}
      {formType === "register" && (
        <>
          {/* Role Selection */}
          <div className="flex flex-wrap gap-4 justify-center mt-2 mb-2">
            {["donor", "hospital", "organization", "bloodbank", "recipient"].map(
              (r) => (
                <label key={r} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    name="role"
                    value={r}
                    checked={role === r}
                    onChange={(e) => setRole(e.target.value)}
                    className="accent-red-600"
                  />
                  <span className="capitalize">{r}</span>
                </label>
              )
            )}
          </div>

          <InputType
            labelText="Full Name"
            labelFor="name"
            inputType="text"
            name="name"
            value={formData.name}
            onChange={handleRegisterChange}
          />

          {role === "organization" && (
            <InputType
              labelText="Organization Name"
              labelFor="organizationName"
              inputType="text"
              name="organizationName"
              value={formData.organizationName}
              onChange={handleRegisterChange}
            />
          )}

          {role === "hospital" && (
            <InputType
              labelText="Hospital Name"
              labelFor="hospitalName"
              inputType="text"
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleRegisterChange}
            />
          )}

          {role === "bloodbank" && (
            <InputType
              labelText="Blood Bank Name"
              labelFor="hospitalName"
              inputType="text"
              name="hospitalName"
              value={formData.hospitalName}
              onChange={handleRegisterChange}
            />
          )}

          {/* Common Fields */}
          <InputType
            labelText="Email"
            labelFor="email"
            inputType="email"
            name="email"
            value={formData.email}
            onChange={handleRegisterChange}
          />
          <InputType
            labelText="Password"
            labelFor="password"
            inputType="password"
            name="password"
            value={formData.password}
            onChange={handleRegisterChange}
          />
          <InputType
            labelText="Address"
            labelFor="address"
            inputType="text"
            name="address"
            value={formData.address}
            onChange={handleRegisterChange}
          />
          <InputType
            labelText="Phone"
            labelFor="phone"
            inputType="text"
            name="phone"
            value={formData.phone}
            onChange={handleRegisterChange}
          />
        </>
      )}

      {/* Footer */}
      <div className="flex flex-col md:flex-row items-center justify-between mt-4 gap-3">
        {formType === "login" ? (
          <p className="text-gray-500 text-sm">
            Not registered yet?{" "}
            <Link to="/register" className="text-red-600 hover:underline">
              Register here
            </Link>
          </p>
        ) : (
          <p className="text-gray-500 text-sm">
            Already have an account?{" "}
            <Link to="/login" className="text-red-600 hover:underline">
              Login
            </Link>
          </p>
        )}

        <button
          type="submit"
          className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-md shadow"
        >
          {submitBtn}
        </button>
      </div>
    </form>
  );
};

export default Form;
