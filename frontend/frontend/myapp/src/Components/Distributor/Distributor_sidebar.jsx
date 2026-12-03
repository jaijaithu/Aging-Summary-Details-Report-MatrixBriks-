import { NavLink , useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaCodeBranch,
  FaUserGraduate,
  FaSignOutAlt,

} from "react-icons/fa";
import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../utils/config";
import defaultAvatar from "../../assets/default.jpg";

export default function DistributorSidebar({ open, setOpen }) {
const username = localStorage.getItem("username") || "Admin";
  
  const [distributorCode, setDistributorCode] = useState("");

useEffect(() => {
  const fetchDistributor = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `${config.baseurl}distributor_code/`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      setDistributorCode(res.data.distributor_code);
    } catch (err) {
      console.error(err);
    }
  };

  fetchDistributor();
}, []);
  const linkClass = ({ isActive }) =>
  `flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition text-sky-600
   ${isActive 
     ? "bg-sky-700 text-white" 
     : "text-black hover:bg-sky-700 hover:text-white"}`;
       const navigate = useNavigate();
     const handleLogout = () => {
   
    localStorage.removeItem("token");
    localStorage.removeItem("user");

   

    setOpen(false);

 
    navigate("/", { replace: true });
  };


  return (
    <>
  
      {open && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={() => setOpen(false)}
        />
      )}

   
      <aside
        className={`
          fixed top-16 left-0 h-[calc(100vh-4rem)] w-64 bg-sky-200 text-sky-600 p-4 z-50
          transform transition-transform duration-300
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:h-auto
        `}
      >
      
            <div className="flex items-center gap-4 mb-6 border-b pb-4">
            <img
                src={ defaultAvatar}
                alt="User"
                className="w-16 h-16 rounded-full object-cover"
            />

            <div className="flex flex-col">
                <h3 className="font-semibold text-lg text-sky-800">
                {username}
                </h3>
                <p className="text-sm text-gray-600">
                Distributor
                </p>
                <p className="text-xs text-sky-700 font-medium mt-1">
                  Code: {distributorCode}
                </p>
            </div>
            </div>


        <nav className="space-y-2">
          <NavLink to="/distributor_dashboard" className={linkClass} onClick={() => setOpen(false)}>
            <FaTachometerAlt /> Dashboard
          </NavLink>
          
         <NavLink to="/distributor_company" className={linkClass} onClick={() => setOpen(false)}>
            <FaUserGraduate /> Company
          </NavLink>
          


         <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium
                        text-sky-600 hover:bg-red-600 hover:text-white transition"
            >
            <FaSignOutAlt /> Logout
            </button>
        </nav>
      </aside>
    </>
  );
}
