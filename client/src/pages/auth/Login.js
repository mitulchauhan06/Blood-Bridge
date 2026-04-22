import React, { useEffect } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import Form from "../../components/shared/Form/Form";
import Spinner from "../../components/shared/Spinner";

const Login = () => {
  const navigate = useNavigate();
  const { loading, error, token } = useSelector((state) => state.auth);

  // Redirect on login success
  useEffect(() => {
    if (token) {
    const storedRole = localStorage.getItem("role");
    if (storedRole === "donor") navigate("/dashboard/donor");
    else if (storedRole === "organization") navigate("/dashboard/org");
    else if (storedRole === "hospital") navigate("/dashboard/hospital");
    else navigate("/");
    }
  }, [token]);

  return (
    <>
      {error && (
        <div className="alert alert-danger text-center py-2">{error}</div>
      )}

      {loading ? (
        <Spinner />
      ) : (
        <div className="row g-0 min-vh-100">
          <div className="col-md-8 form-banner d-none d-md-block">
            <img
              src="./assests/images/banner1.jpg"
              alt="login banner"
              className="img-fluid h-100 w-100 object-fit-cover"
            />
          </div>

          <div className="col-md-4 form-container d-flex align-items-center justify-content-center p-4">
            <Form formTitle="Login" submitBtn="Login" formType="login" />
          </div>
        </div>
      )}
    </>
  );
};

export default Login;
