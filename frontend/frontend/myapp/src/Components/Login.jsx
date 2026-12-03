import React, { useState } from "react";
import config from "../utils/config";
import axios from "axios";
import { toast } from "react-toastify";
import { FaUserAlt, FaLock ,FaTimes} from "react-icons/fa";
import { Link, useNavigate } from 'react-router-dom';


export default function LoginModal({ isOpen, onClose }) {
  if (!isOpen) return null;
   const navigate = useNavigate();
  
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  
   const handleLogin = (e) => {
  e.preventDefault();
  setErrorMsg("");

  if (!username || !password) {
    setErrorMsg("Enter username and password");
    return;
  }

  axios.post(
    `${config.baseurl}login/`,
    { username, password },
    { headers: { "Content-Type": "application/json" } }
  )
  .then((res) => {
    const { token, role, username: loggedUsername, dashboard_url } = res.data;
    localStorage.setItem("role", role);
    localStorage.setItem("token", token);
    localStorage.setItem("username", loggedUsername);

    toast.success("Login successful!", { autoClose: 1500 });

    navigate(dashboard_url);
  })
  .catch((err) => {
  console.error("Login failed", err);

  toast.error(
    err.response?.data?.error || "Invalid username or password",
    {
      autoClose: 2000,
      position: "top-right",
    }
  );
});

};





  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">

    
      <div
        className="absolute inset-0 bg-black/70 backdrop-blur-sm"
        onClick={onClose}
      />

  
      <div className="relative bg-white rounded-3xl w-full max-w-md mx-4 shadow-2xl overflow-hidden z-10">

        
        <div className="bg-gradient-to-r from-sky-300 to-sky-900 text-white p-6 text-center">
          <h2 className="text-2xl font-extrabold">
            Welcome Back 👋
          </h2>
          <p className="text-sm text-sky-100 mt-1">
            Login to your Account
          </p>
        </div>


        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white/80 hover:text-white"
        >
          <FaTimes size={20} />
        </button>

      
        <div className="p-8">
          <form className="space-y-5" onSubmit={handleLogin}>

        
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
              Username
              </label>
              <div className="relative">
   
                <input
                  type="text"
                  className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-700 focus:border-transparent transition"
                  placeholder="Enter your username"
                    value={username}
                onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

       
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">
                Password
              </label>
              <div className="relative">
            
                <input
                  type="password"
                  className="w-full border border-gray-300 rounded-xl pl-11 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-sky-700 focus:border-transparent transition"
                  placeholder="Enter your password"
                  value={password}
                onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>

          
            <div className="text-right">
              <span className="text-sm text-sky-600 cursor-pointer hover:underline">
                Forgot password?
              </span>
            </div>

           
            <button
             
              className="w-full bg-gradient-to-r from-sky-300 to-sky-800 hover:opacity-95 text-white py-3 rounded-xl font-semibold shadow-lg transition"
               
            >
              Login
              
            </button>
          </form>

         
          
        </div>

      </div>
    </div>
  );
}
