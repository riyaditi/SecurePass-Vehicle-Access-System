import { useFormik } from "formik";
import * as Yup from "yup";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const Login = ({ onLogin }) => {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: "",
      password: "",
    },
    validationSchema: Yup.object({
      username: Yup.string().required("Username is required"),
      password: Yup.string().required("Password is required"),
    }),
    onSubmit: async (values) => {
      try {
        const response = await axios.post("http://localhost:8000/login/", values);
        const { role } = response.data;
        const loginTimestamp = new Date().toISOString();
        const currentUser = { ...values, role, loginTimestamp };
        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        // Append to securityLogs if role is security
        if (role === "security") {
          const securityLogs = JSON.parse(localStorage.getItem("securityLogs")) || [];
          securityLogs.push({
            timestamp: loginTimestamp,
            securityName: values.username,
            action: "Login",
            logoutTime: null,
          });
          localStorage.setItem("securityLogs", JSON.stringify(securityLogs));
        }

        if (onLogin) {
          onLogin();
        }

        // Redirect based on role
        if (role === "admin") {
          navigate("/admin-dashboard");
        } else if (role === "security") {
          navigate("/security-dashboard");
        } else if (role === "manager") {
          navigate("/manager-dashboard");
        } else {
          navigate("/home");
        }
      } catch (error) {
        alert(error.response?.data?.detail || "Login failed.");
      }
    },
  });

  return (
    <div className="form-container login-container">
      <h2>Vehicle Access Management System</h2>
      <p>Enter your credentials to access your account.</p>
      <form onSubmit={formik.handleSubmit}>
        <div>
          <input
            type="text"
            name="username"
            value={formik.values.username}
            onChange={formik.handleChange}
            placeholder="Enter your username"
          />
          {formik.errors.username && <p className="error-message">{formik.errors.username}</p>}
        </div>
        <div>
          <input
            type="password"
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange}
            placeholder="Enter your password"
          />
          {formik.errors.password && <p className="error-message">{formik.errors.password}</p>}
        </div>
        <button type="submit">Login</button>
      </form>
      <p>
        New user? <Link to="/register">Register here</Link>
      </p>
    </div>
  );
};

export default Login;
