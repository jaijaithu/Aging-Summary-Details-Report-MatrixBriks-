import React, { useState } from "react";
import { FaBars, FaTimes } from "react-icons/fa";
import logo from "../assets/logo.png";
import Login from "./Login";
import DistributorRegister from "./Distributor_register";
import CompanyRegister from "./Company_registration";
import StaffRegister from "./Staff_registration";


export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showRegister, setShowRegister] = useState(false);
  const [registerType, setRegisterType] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMobileRegister, setShowMobileRegister] = useState(false);
  const handleRegisterClick = (type) => {
    setRegisterType(type);
    setShowRegister(true);
    setShowDropdown(false);
  };

  return (
    <>
      <nav className="bg-sky-200 text-white sticky top-0 z-50 shadow-md">
        <div className="w-full px-6 flex justify-between items-center h-16">

          <div className="flex items-center space-x-2">
            <img src={logo} alt="Legends PSC Logo" className="h-10 w-10" />
            <p className="text-2xl  font-bold leading-tight text-black">
            Matrix<span className="text-sky-600">Briks</span>
          </p>
          </div>

  
          <div className="hidden md:flex space-x-6 text-black relative">
            <button
              onClick={() => setShowLogin(true)}
              className="hover:bg-sky-700 px-4 py-2 rounded-md hover:text-white"
            >
              Login
            </button>

            
            <div className="relative">
              <button
                onClick={() => setShowDropdown(!showDropdown)}
                className="hover:bg-sky-700 px-4 py-2 rounded-md hover:text-white"
              >
                Registration
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md text-black">
                   <button
                    onClick={() => handleRegisterClick("Distributor")}
                    className="block w-full text-left px-4 py-2 hover:bg-sky-100"
                  >
                    Distributor
                  </button>
                  <button
                    onClick={() => handleRegisterClick("Company")}
                    className="block w-full text-left px-4 py-2 hover:bg-sky-100"
                  >
                    Company
                  </button>

                  <button
                    onClick={() => handleRegisterClick("Staff")}
                    className="block w-full text-left px-4 py-2 hover:bg-sky-100"
                  >
                    Staff
                  </button>

                 
                </div>
              )}
            </div>
          </div>

         
          <div className="md:hidden">
            <button onClick={() => setIsOpen(!isOpen)}>
              {isOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
            </button>
          </div>
        </div>

       
     
{isOpen && (
  <div className="md:hidden px-4 pb-4 flex flex-col space-y-2 bg-sky-200 text-black">

    <button
      onClick={() => {
        setShowLogin(true);
        setIsOpen(false);
      }}
      className="text-left hover:text-white"
    >
      Login
    </button>

    
    <div className="flex flex-col">
      <button
        onClick={() => setShowMobileRegister(!showMobileRegister)}
        className="text-left  hover:text-white"
      >
        Registration
      </button>

      {showMobileRegister && (
        <div className="flex flex-col pl-4 mt-1 space-y-1">
          <button
            onClick={() => {
              handleRegisterClick("Company");
              setIsOpen(false);
            }}
            className="text-left hover:text-white"
          >
            Company
          </button>

          <button
            onClick={() => {
              handleRegisterClick("Staff");
              setIsOpen(false);
            }}
            className="text-left hover:text-white"
          >
            Staff
          </button>

          <button
            onClick={() => {
              handleRegisterClick("Distributor");
              setIsOpen(false);
            }}
            className="text-left hover:text-white"
          >
            Distributor
          </button>
        </div>
      )}
    </div>
  </div>
)}
      </nav>

      
      <Login isOpen={showLogin} onClose={() => setShowLogin(false)} />

      {registerType === "Distributor" && (
      <DistributorRegister
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
      />
      
    )}
      {registerType === "Company" && (
      <CompanyRegister
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
      />
      
    )}
     {registerType === "Staff" && (
      <StaffRegister
        isOpen={showRegister}
        onClose={() => setShowRegister(false)}
      />
      
    )}
    </>
  );
}