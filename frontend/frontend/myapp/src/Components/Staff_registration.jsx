import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTimes } from "react-icons/fa";
import config from "../utils/config";
import { toast } from "react-toastify";

export default function StaffRegistration({ isOpen, onClose }) {
const [companyValid, setCompanyValid] = useState(null);
const [checkingCompany, setCheckingCompany] = useState(false);
 const [form, setForm] = useState({
    first_name: "",
     last_name: "",
    email: "",
    phone_number: "",
    username: "",
     password: "",
   confirm_password: "",
   company_code:""
   
  
    
  });
  const [errors, setErrors] = useState({
  username: "",
  email: "",
  phone_number: "",
 password:"",
 confirm_password: "",
  company_code:""
});

const checkCompanyCode = async (code) => {
  if (!code) {
    setDistributorValid(null);
    return;
  }

  try {
    setCheckingCompany(true);

    const res = await axios.get(
      `${config.baseurl}validate_company_code/?code=${code}`
    );

    setCompanyValid(res.data.valid);
  } catch (error) {
    setCompanyValid(false);
  } finally {
    setCheckingCompany(false);
  }
};

useEffect(() => {

    const delay = setTimeout(() => {
      checkCompanyCode(form.company_code);
    }, 500); 

    return () => clearTimeout(delay);
  
}, [form.company_code]);

const validatePassword = (password) => {
  const passwordPattern =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*[!@#$%^&*(),.?":{}|<>]).{6,}$/;

  if (!passwordPattern.test(password)) {
    return "Password must be 6+ characters, include uppercase, lowercase and special character";
  }

  return "";
};

const isValidEmail = (email) =>
  /^[a-zA-Z0-9._%+-]+@gmail\.com$/.test(email);

const handleChange = async (e) => {
  const { name, value } = e.target;

  setForm({
    ...form,
    [name]: value,
  });

  
  if (name === "email") {
    if (!isValidEmail(value)) {
      setErrors((prev) => ({
        ...prev,
        email: "Email must be a valid gmail address",
      }));
    } else {
     
      try {
        const res = await axios.get(
          `${config.baseurl}check_email/?email=${value}`
        );

        if (res.data.exists) {
          setErrors((prev) => ({
            ...prev,
            email: "Email already exists",
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            email: "",
          }));
        }
      } catch (error) {
        console.log(error);
      }
    }
  }

if (name === "username") {
  if (!value) {
    setErrors((prev) => ({
      ...prev,
      username: "Username is required",
    }));
    return;
  }

  try {
    const res = await axios.get(
      `${config.baseurl}check_username/?username=${value}`
    );

    if (res.data.exists) {
      setErrors((prev) => ({
        ...prev,
        username: "Username already exists",
      }));
    } else {
      setErrors((prev) => ({
        ...prev,
        username: "",
      }));
    }
  } catch (error) {
    console.log(error);
  }
}


if (name === "password") {
  const errorMsg = validatePassword(value);

  setErrors((prev) => ({
    ...prev,
    password: errorMsg,
  }));


  if (form.confirm_password && value !== form.confirm_password) {
    setErrors((prev) => ({
      ...prev,
      confirm_password: "Passwords do not match",
    }));
  } else {
    setErrors((prev) => ({
      ...prev,
      confirm_password: "",
    }));
  }
}


if (name === "confirm_password") {
  if (value !== form.password) {
    setErrors((prev) => ({
      ...prev,
      confirm_password: "Passwords do not match",
    }));
  } else {
    setErrors((prev) => ({
      ...prev,
      confirm_password: "",
    }));
  }
}
 
  if (name === "phone_number") {
    const phonePattern = /^[6-9]\d{9}$/;

    if (!phonePattern.test(value)) {
      setErrors((prev) => ({
        ...prev,
        phone_number: "Phone must be 10 digits and start with 6-9",
      }));
    } else {
      try {
        const res = await axios.get(
          `${config.baseurl}check_phone/?phone=${value}`
        );

        if (res.data.exists) {
          setErrors((prev) => ({
            ...prev,
            phone_number: "Phone number already exists",
          }));
        } else {
          setErrors((prev) => ({
            ...prev,
            phone_number: "",
          }));
        }
      } catch (error) {
        console.log(error);
      }
    }
  }
};



const handleSubmit = (e) => {
  e.preventDefault();
  const hasErrors = Object.values(errors).some((err) => err);

if (hasErrors) {
  toast.error("Please fix validation errors");
  return;
}

  const formData = new FormData();

  Object.keys(form).forEach((key) => {
    formData.append(key, form[key]);
  });

  const fileInput = document.querySelector(
    'input[name="file_attach"]'
  );

  if (fileInput.files[0]) {
    formData.append("file", fileInput.files[0]);
  }

  axios
    .post(`${config.baseurl}staff_register/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    })
    .then(() => {
      toast.success(
        "Registration successful. Please wait for Company approval."
      );
    onClose();
    })
    .catch((err) => {
      toast.error(
        err.response?.data?.error || "Registration failed"
      );
    });
};

  

 
if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">

      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

   
      <div
       className="relative bg-white rounded-3xl w-full max-w-2xl mx-4 shadow-2xl z-10
             max-h-[90vh] overflow-y-auto no-scrollbar"
  >


       
        <div className="bg-sky-600 text-white px-6 py-4 rounded-t-3xl flex justify-between items-center">
          <h2 className="text-lg font-semibold">
            Staff Registration
          </h2>
          <button onClick={onClose}>
            <FaTimes />
          </button>
        </div>


        <form onSubmit={handleSubmit}  className="p-6 space-y-6">

      
          <div>
          

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                 First Name
                </label>
                <input
                  name="first_name"
                  value={form.first_name}
                   onChange={handleChange}
                  required
                 
                  className="w-full border rounded-lg h-10 px-3 focus:ring-2 focus:ring-sky-600 border-gray-200"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                 Last Name
                </label>
                <input
                  name="last_name"
                  value={form.last_name}
                  onChange={handleChange}
                  required
                 
                  className="w-full border rounded-lg h-10 px-3 focus:ring-2 focus:ring-sky-600 border-gray-200"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Email
                </label>
                <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                
                className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                  ${errors.email ? "border-red-500" : ""}
                `}
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email}</p>
              )}

              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Phone Number
                </label>
               <input
              name="phone_number"
              type="number"
              value={form.phone_number}
              onChange={handleChange}
              required
    
              className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                ${errors.phone ? "border-red-500" : ""}
              `}
            />
            {errors.phone_number && (
              <p className="text-sm text-red-600 mt-1">{errors.phone_number}</p>
            )}

              </div>

              <div>
                <label className="block text-sm font-medium mb-1">
                  Username
                </label>
                <input
                name="username"
                value={form.username}
              onChange={handleChange}
                required
              
                className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                  ${errors.username ? "border-red-500" : ""}
                `}
              />
              {errors.username && (
                <p className="text-sm text-red-600 mt-1">{errors.username}</p>
              )}

              </div>
                  <div>
                <label className="block text-sm font-medium mb-1">
             Company Code
                </label>
                <input
                  name="company_code"
                 
                    value={form.company_code}
              onChange={(e) =>
                      setForm({ ...form, company_code: e.target.value })
                    }
                  required
                 
                  className={"w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600" }
                
             
                />
               {companyValid === true && (
                    <p className="text-green-600 text-sm">
                       Valid Company Code
                    </p>
                  )}

                  {companyValid === false && (
                    <p className="text-red-600 text-sm">
                      Invalid Company Code
                    </p>
                  )}
              </div>
               <div>
                <label className="block text-sm font-medium mb-1">
               Password
                </label>
                <input
                  name="password"
                  type="password"
                    value={form.password}
              onChange={handleChange}
                  required
                 
                  className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600 ${
                errors.password ? "border-red-500" : ""
              }`}
                />
                {errors.password && (
                <p className="text-sm text-red-600 mt-1">{errors.password}</p>
              )}
              </div>
               <div>
                <label className="block text-sm font-medium mb-1">
             Confirm Password
                </label>
                <input
                type="password"
                  name="confirm_password"
                    value={form.confirm_password}
              onChange={handleChange}
                  required
                 
                  className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600 ${
              errors.confirm_password ? "border-red-500" : ""
            }`}
                />
                {errors.confirm_password && (
                  <p className="text-sm text-red-600 mt-1">{errors.confirm_password}</p>
                )}
              </div>
              
             
              </div>

              <div>
               <div>
                <label className="block text-sm font-medium mb-1">
                 File Attach
                </label>
                <input
                type="file"
                  name="file_attach"
             
                 
                  className="w-full border rounded-lg h-10 px-3 focus:ring-2 focus:ring-sky-600 border-gray-200"
                />
              </div>
            

            </div>
          </div>

       
   
           
         
          <div className="flex justify-end space-x-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-6 py-2 bg-sky-600 text-white rounded-lg"
            >
              Register
            </button>
          </div>

        </form>
      </div>
    </div>
  );
}
