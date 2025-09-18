import { useFormik } from 'formik';
import * as Yup from 'yup';
import { useNavigate, Link } from 'react-router-dom';
import "./Register.css";
import axios from "axios";

const Register = () => {
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: {
      username: '',
      password: '',
      role: 'security', // Default role
      flatNumber: '', // New field for flat number
    },
    validationSchema: Yup.object({
      username: Yup.string().required('Username is required'),
      password: Yup.string().required('Password is required'),
      role: Yup.string().required('Role is required'),
      flatNumber: Yup.string().when('role', {
        is: 'manager',
        then: Yup.string().required('Flat number is required'),
        otherwise: Yup.string().notRequired(),
      }),
    }),
    onSubmit: async (values) => {
      try {
        console.log("Submitting registration form with values:", values); // Debugging log
        const response = await axios.post("http://localhost:8000/register/", values);
        console.log("Registration response:", response.data); // Debugging log

        alert("Registration successful!");

        // Redirect security users to login
        if (values.role === "security") {
          navigate("/login");
        } else {
          navigate("/login");
        }
      } catch (error) {
        console.error("Registration error:", error.response || error.message); // Enhanced error logging
        alert(error.response?.data?.detail || "Registration failed.");
      }
    },
  }); 
  

  return (
    <div className="form-container register-container">
      <h2>Registration Page</h2>
      <p>Sign up to access the vehicle management system</p>
      <form onSubmit={formik.handleSubmit}>
        <div>
          <label>Username</label>
          <input
            type="text"
            name="username"
            value={formik.values.username}
            onChange={formik.handleChange} placeholder='Enter your username'
          />
          {formik.errors.username && <p className="error-message">{formik.errors.username}</p>}
        </div>
        <div>
          <label>Password</label>
          <input
            type="password"
            name="password"
            value={formik.values.password}
            onChange={formik.handleChange} placeholder='Enter your password'
          />
           {formik.errors.password && <p className="error-message">{formik.errors.password}</p>}
        </div>
        <div>
          <p>Choose your role to proceed</p>
          <label>Role</label>
          <br></br>
          <select
            name="role"
            value={formik.values.role}
            onChange={formik.handleChange}
          >
            <option value="admin">Admin</option>
            <option value="security">Security</option>
            <option value="manager">User</option>
          </select>
          {formik.errors.role && <p className="error-message">{formik.errors.role}</p>}
        </div>
        {formik.values.role === 'manager' && (
          <div>
            <label>Flat Number</label>
            <input
              type="text"
              name="flatNumber"
              value={formik.values.flatNumber}
              onChange={formik.handleChange}
              placeholder="Enter your flat number"
            />
            {formik.errors.flatNumber && <p className="error-message">{formik.errors.flatNumber}</p>}
          </div>
        )}
        <button type="submit">Sign up</button>
      </form>
      <p>
        Already have an account? <Link to="/login">Login here</Link>
      </p>
    </div>
  );
};

export default Register;