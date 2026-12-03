import React, { useEffect, useState } from "react";
import axios from "axios";
import { FaTimes } from "react-icons/fa";
import { toast } from "react-toastify";
import config from "../utils/config";

export default function CompanyRegister({ isOpen, onClose }) {
  const [step, setStep] = useState(1);
  const [registrationType, setRegistrationType] = useState("");
  const [paymentTerms, setPaymentTerms] = useState([]);
 const [distributorValid, setDistributorValid] = useState(null);
const [checkingDistributor, setCheckingDistributor] = useState(false);

  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    username: "",
    password: "",
    confirm_password: "",
    payment_term: "",
    company_name: "",
    legal_name: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    industry: "",
    company_type: "",
    tax_pro:"",
    distributor_code: "",
    payment_method:"",
    file: null,
  });

  const [modules, setModules] = useState({
  item_module: {
    Item: false,
    Price_list: false,
    Stock_Adjustment: false,
  },
  cash_bank_module: {
    Cash_in_hand: false,
    Offline_Banking: false,
    Upi: false,
    Bank_Holders: false,
    Cheque: false,
    Loan_Account: false,
    Bank_Reconciliation: false,
  },
   sales_module: {
    Customers: false,
    Estimate: false,
    Invoice: false,
    Retainer_Invoice: false,
    Delivery_Challan: false,
    Credit_Note: false,
    Payment_Recived: false,
    Recurring_Invoice: false,
    Sales_Order: false,
  },
  purchase_module: {
    Vendors: false,
    Bills: false,
    Recurring_Bills: false,
    Purchase_Order: false,
    Debit_Note: false,
    Expenses: false,
    Payment_Made: false,
   
  },
   ewaybill_module: {
    E_way_Bill: false,
   
  },
   accounting_module: {
    Chart_of_Accounts: false,
    Manual_Journal: false,
    Reconcile: false,
   
   
  },
   payroll_module: {
    Employee: false,
    Employee_Loan: false,
    Holiday: false,
   Attendence: false,
   Salary_Details: false,
  },
});

const handleModuleChange = (category, subModule) => {
  setModules((prev) => {
    const updatedCategory = {
      ...prev[category],
      [subModule]: !prev[category][subModule],
    };

    return {
      ...prev,
      [category]: updatedCategory,
    };
  });
};

const handleMainModuleChange = (category) => {
  const allChecked = Object.values(modules[category]).every(Boolean);

  const updatedSubModules = {};
  Object.keys(modules[category]).forEach((key) => {
    updatedSubModules[key] = !allChecked;
  });

  setModules((prev) => ({
    ...prev,
    [category]: updatedSubModules,
  }));
};

const handleSelectAllModules = () => {
  const allSelected = Object.values(modules).every((category) =>
    Object.values(category).every(Boolean)
  );

  const updatedModules = {};

  Object.keys(modules).forEach((category) => {
    updatedModules[category] = {};
    Object.keys(modules[category]).forEach((subModule) => {
      updatedModules[category][subModule] = !allSelected;
    });
  });

  setModules(updatedModules);
};

  useEffect(() => {
    if (isOpen) {
      fetchPaymentTerms();
     
    }
  }, [isOpen]);

  const fetchPaymentTerms = async () => {
    const res = await axios.get(`${config.baseurl}view_payment_term/`);
    setPaymentTerms(res.data);
  };

  const resetForm = () => {
  setStep(1);
  setRegistrationType("");
  
  setForm({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    username: "",
    password: "",
    confirm_password: "",
    payment_term: "",
    company_name: "",
    legal_name: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pincode: "",
    industry: "",
    company_type: "",
    tax_pro: "",
    distributor_code: "",
    payment_method: "",
    file: null,
  });

  setModules({
    item_module: {
      Item: false,
      Price_list: false,
      Stock_Adjustment: false,
    },
    cash_bank_module: {
      Cash_in_hand: false,
      Offline_Banking: false,
      Upi: false,
      Bank_Holders: false,
      Cheque: false,
      Loan_Account: false,
      Bank_Reconciliation: false,
    },
    sales_module: {
      Customers: false,
      Estimate: false,
      Invoice: false,
      Retainer_Invoice: false,
      Delivery_Challan: false,
      Credit_Note: false,
      Payment_Recived: false,
      Recurring_Invoice: false,
      Sales_Order: false,
    },
    purchase_module: {
      Vendors: false,
      Bills: false,
      Recurring_Bills: false,
      Purchase_Order: false,
      Debit_Note: false,
      Expenses: false,
      Payment_Made: false,
    },
    ewaybill_module: {
      E_way_Bill: false,
    },
    accounting_module: {
      Chart_of_Accounts: false,
      Manual_Journal: false,
      Reconcile: false,
    },
    payroll_module: {
      Employee: false,
      Employee_Loan: false,
      Holiday: false,
      Attendence: false,
      Salary_Details: false,
    },
  });

  setErrors({
    username: "",
    email: "",
    phone_number: "",
    password: "",
    confirm_password: "",
  });
};

  

const [errors, setErrors] = useState({
  username: "",
  email: "",
  phone_number: "",
 password:"",
 confirm_password: "",
 
});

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
  const { name, value,files } = e.target;

   if (name === "file") {
      setForm({ ...form, file: files[0] });
    } else {
      setForm({ ...form, [name]: value });
    }
  

  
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

const checkDistributorCode = async (code) => {
  if (!code) {
    setDistributorValid(null);
    return;
  }

  try {
    setCheckingDistributor(true);

    const res = await axios.get(
      `${config.baseurl}validate_distributor_code/?code=${code}`
    );

    setDistributorValid(res.data.valid);
  } catch (error) {
    setDistributorValid(false);
  } finally {
    setCheckingDistributor(false);
  }
};

useEffect(() => {
  if (registrationType === "Distributor") {
    const delay = setTimeout(() => {
      checkDistributorCode(form.distributor_code);
    }, 500); 

    return () => clearTimeout(delay);
  }
}, [form.distributor_code]);

const validateStep1 = () => {
  const requiredFields = [
    "first_name",
    "last_name",
    "email",
    "phone_number",
    "username",
    "password",
     "confirm_password",
    "payment_term",
   
  ];

  for (let field of requiredFields) {
    if (!form[field]) {
      toast.error("Please fill all required fields");
      return false;
    }
  }

  if (errors.email || errors.username || errors.phone_number || errors.password || errors.confirm_password) {
    toast.error("Please fix errors before continuing");
    return false;
  }

  if (!registrationType) {
    toast.error("Please select registration type");
    return false;
  }

 if (registrationType === "Distributor") {
  if (!form.distributor_code) {
    toast.error("Distributor code is required");
    return false;
  }

  if (!distributorValid) {
    toast.error("Invalid distributor code");
    return false;
  }
}

  return true;
};

const handleSubmit = async (e) => {
  e.preventDefault();

  const formData = new FormData();

 const requiredFields = [
  "first_name",
  "last_name",
  "email",
  "phone_number",
  "username",
  "password",
  "confirm_password",
  "payment_term",

];

requiredFields.forEach((field) => {
  if (form[field]) {
    formData.append(field, form[field]);
  }
});


Object.keys(form).forEach((key) => {
  if (!requiredFields.includes(key) && form[key]) {
    formData.append(key, form[key]);
  }
});
  formData.append("registration_type", registrationType);
  formData.append("modules", JSON.stringify(modules));

  try {
    await axios.post(`${config.baseurl}company_registration/`, formData);

    toast.success("Company Registered Successfully.Wait for approval");
    resetForm();  
    onClose();
  } catch (error) {
    console.log(error.response);
    toast.error("Registration Failed");
  }
};
const handleClose = () => {
  resetForm();
  onClose();
};
 

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={handleClose}
      />

      <div className="relative bg-white rounded-3xl w-full max-w-4xl mx-4 shadow-2xl max-h-[90vh] overflow-y-auto no-scrollbar">

       
        <div className="bg-sky-600 text-white px-6 py-4 rounded-t-3xl flex justify-between items-center">
          <h2 className="text-lg font-semibold">Company Registration</h2>
          <button onClick={handleClose}><FaTimes /></button>
        </div>


       

        <form onSubmit={handleSubmit} className="p-6 space-y-6">

         
          {step === 1 && (
            <>
            <h1 className="text-lg font-semibold text-sky-600">Basic Details</h1>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium mb-1">First Name *</label>
                  <input name="first_name" 
                   value={form.first_name}
                  onChange={handleChange}
                   
                    className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200" required />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Last Name *</label>
                  <input name="last_name" 
                  value={form.last_name}
                  onChange={handleChange}
                    className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200" required />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Email *</label>
                  <input type="email" name="email" 
                  value={form.email}                  
                  onChange={handleChange}
                      className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                  ${errors.email ? "border-red-500" : ""}
                `} required />
                 {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email}</p>
              )}

                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Phone Number *</label>
                  <input name="phone_number" 
                  value={form.phone_number}
                  onChange={handleChange}
                     className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                ${errors.phone ? "border-red-500" : ""}
              `} required />
              {errors.phone_number && (
              <p className="text-sm text-red-600 mt-1">{errors.phone_number}</p>
            )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Username *</label>
                  <input name="username" 
                   value={form.username}
                  onChange={handleChange}
                     className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600
                  ${errors.username ? "border-red-500" : ""}
                `}required />
                 {errors.username && (
                <p className="text-sm text-red-600 mt-1">{errors.username}</p>
              )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Payment Term *</label>
                  <select name="payment_term" 
                    value={form.payment_term}
                  onChange={handleChange}
                    className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200" required>
                    <option value="">Select Payment Term</option>
                    {paymentTerms.map((term) => (
                      <option key={term.id} value={term.id}>
                        {term.payment_term_duration} {term.payment_term_type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Password *</label>
                  <input type="password" name="password" 
                    value={form.password}
                  onChange={handleChange}
                    className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600 ${
                errors.password ? "border-red-500" : ""
              }`} required />
               {errors.password && (
                <p className="text-sm text-red-600 mt-1">{errors.password}</p>
              )}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Confirm Password *</label>
                  <input type="password" name="confirm_password" 
                    value={form.confirm_password}
                  onChange={handleChange}
                      className={`w-full border rounded-lg h-10 px-3 border-gray-200 focus:ring-2 focus:ring-sky-600 ${
              errors.confirm_password ? "border-red-500" : ""
            }`} required />
             {errors.confirm_password && (
                  <p className="text-sm text-red-600 mt-1">{errors.confirm_password}</p>
                )}
                </div>

              </div>
                <div >
                    <label className="block text-sm font-medium mb-1">
                    Attach File
                    </label>
                    <input
                    type="file"
                    name="file"
                   
                    onChange={handleChange}
                    className="w-full border rounded-lg h-10 px-3  border-gray-200"
                    />
                </div>
              
              <div>
                <label className="block text-sm font-medium mb-2">How do you register *</label>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2">
                    <input type="radio" value="Self"
                      checked={registrationType === "Self"}
                      onChange={(e) => setRegistrationType(e.target.value)}
                      className="accent-sky-600" />
                    Self
                  </label>

                  <label className="flex items-center gap-2">
                    <input type="radio" value="Distributor"
                      checked={registrationType === "Distributor"}
                      onChange={(e) => setRegistrationType(e.target.value)}
                      className="accent-sky-600" />
                    By Distributor
                  </label>
                </div>
                {registrationType === "Distributor" && (
                <div>
                  <label>Distributor Code</label>
                  <input
                    type="text"
                    value={form.distributor_code}
                    onChange={(e) =>
                      setForm({ ...form, distributor_code: e.target.value })
                    }
                    className="border p-2 w-full rounded"
                  />

                

                  {distributorValid === true && (
                    <p className="text-green-600 text-sm">
                       Valid Distributor Code
                    </p>
                  )}

                  {distributorValid === false && (
                    <p className="text-red-600 text-sm">
                      Invalid Distributor Code
                    </p>
                  )}
                </div>
              )}
              </div>
              

              <div className="flex justify-end">
                <button
                type="button"
                onClick={() => {
                  if (validateStep1()) {
                    setStep(2);
                  }
                }}
                className="px-6 py-2 bg-sky-600 text-white rounded-lg"
              >
                Next
              </button>
              </div>
            </>
          )}

          
        
{step === 2 && (
  <>
   <h1 className="text-lg font-semibold text-sky-600">Company Details</h1>
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
<div>
        <label className="block text-sm font-medium mb-1">
          Legal Service Name
        </label>
        <input
          name="legal_name"
            value={form.legal_name}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">
          Company Name
        </label>
        <input
          name="company_name"
            value={form.company_name}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>

      

      

      <div>
        <label className="block text-sm font-medium mb-1">
          City
        </label>
        <input
          name="city"
            value={form.city}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          State
        </label>
        <input
          name="state"
            value={form.state}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Country
        </label>
        <input
          name="country"
            value={form.country}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Pincode
        </label>
        <input
          name="pincode"
            value={form.pincode}
          onChange={handleChange}
          className="w-full border rounded-lg h-10 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>

      <div className="md:col-span-2">
        <label className="block text-sm font-medium mb-1">
          Address
        </label>
        <textarea
          name="address"
            value={form.address}
          onChange={handleChange}
          className="w-full border rounded-lg h-15 px-3  focus:ring-2 focus:ring-sky-500 border-gray-200"
        />
      </div>
     <div>
  <label className="block text-sm font-medium mb-1">
    Industry
  </label>

  <select
    name="industry"
    value={form.industry}
    onChange={handleChange}
    className="w-full h-10 px-3 border rounded-lg focus:ring-2 focus:ring-sky-500 border-gray-200"
  >
    <option value="">Select Industry</option>
    <option value="Consultants, doctors, Lawyers and simila">Consultants, doctors, Lawyers and similar</option>
    <option value="Accounting Services ">Accounting Services  </option>
    <option value="Information Technology  ">Information Technology  </option>
    <option value="Manufacturing  ">Manufacturing  </option>
    <option value="Professional, Scientific and Technical Services  ">Professional, Scientific and Technical Services  </option>
    <option value="Restaurant/Bar and similar  ">Restaurant/Bar and similar  </option>
    <option value="Retail and Similar  ">Retail and Similar  </option>
    <option value="Other Financial Services  ">Other Financial Services  </option>
    
  </select>
</div>

      <div>
        <label className="block text-sm font-medium mb-1">
          Company Type
        </label>
        <select
            name="company_type"
            value={form.company_type}
            onChange={handleChange}
            className="w-full h-10 px-3 border rounded-lg focus:ring-2 focus:ring-sky-500 border-gray-200"
        >
            <option value="">Select company type</option>
            <option value="Private Limited Company  ">Private Limited Company  </option>
            <option value="Public Limited Company   ">Public Limited Company    </option>
            <option value="Joint-Venture Company  ">Joint-Venture Company   </option>
            <option value="Partnership Firm Company  ">Partnership Firm Company   </option>
            <option value="One Person Company  ">One Person Company   </option>
            <option value="Branch Office Company  ">Branch Office Company  </option>
            <option value="Non-Government Organization   ">Non-Government Organization   </option>
            
            
        </select>
      </div>
      <div>
        <label className="block text-sm font-medium mb-1">
          Do you have an Accountant, Bookkeeper or Tax Pro?
        </label>
       <select
            name="tax_pro"
            value={form.tax_pro}
            onChange={handleChange}
            className="w-full h-10 px-3 border rounded-lg focus:ring-2 focus:ring-sky-500 border-gray-200"
        >
            <option value="">Select </option>
            <option value="No">No</option>
            <option value="Yes ">Yes</option>
            </select>
      </div>

      <div>
        <label className="block text-sm font-medium mb-1">
          How do you like to get paid?
        </label>
         <select
            name="payment_method"
            value={form.payment_method}
            onChange={handleChange}
            className="w-full h-10 px-3 border rounded-lg focus:ring-2 focus:ring-sky-500 border-gray-200"
        >
            <option value="">Select </option>
            <option value="Cash">Cash  </option>
            <option value="Cheque">Cheque  </option>
            <option value="Credit card/Debit card">Credit card/Debit card    </option>
            <option value="Bank Transfer">	Bank Transfer  </option>
            <option value="PayPal/Other service">PayPal/Other service  </option>
            </select>
      </div>

      

    </div>

    <div className="flex justify-between">
      <button
        type="button"
        onClick={() => setStep(1)}
        className="px-4 py-2 border rounded-lg border-gray-200"
      >
        Back
      </button>
      <button
        type="button"
        onClick={() => setStep(3)}
        className="px-6 py-2 bg-sky-600 text-white rounded-lg"
      >
        Next
      </button>
    </div>
  </>
)}

   
{step === 3 && (
  <>
    <h1 className="text-lg font-semibold text-sky-600">
      Company Modules
    </h1>

    <div className="space-y-6">
<div className="border rounded-xl p-4 bg-sky-50">
  <label className="flex items-center gap-2 font-semibold text-sky-700 cursor-pointer">
    <input
      type="checkbox"
      checked={Object.values(modules).every((category) =>
        Object.values(category).every(Boolean)
      )}
      onChange={handleSelectAllModules}
      className="accent-sky-600"
    />
    Select All Modules
  </label>
</div>
       <div className="grid md:grid-cols-2 gap-3">
      <div className="border rounded-xl p-4">
      
    <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.item_module).every(Boolean)}
        onChange={() => handleMainModuleChange("item_module")}
        className="accent-sky-600"
        />
        ITEM MODULE
    </label>

        <div className="space-y-2">
          {Object.keys(modules.item_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.item_module[subModule]}
                onChange={() =>
                  handleModuleChange("item_module", subModule)
                }
                className="accent-sky-600 "
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>

     
      <div className="border rounded-xl p-4">
        <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.cash_bank_module).every(Boolean)}
        onChange={() => handleMainModuleChange("cash_bank_module")}
        className="accent-sky-600"
        />
        CASH & BANK MODULE
    </label>
     

        <div className="space-y-2">
          {Object.keys(modules.cash_bank_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.cash_bank_module[subModule]}
                onChange={() =>
                  handleModuleChange("cash_bank_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>
       <div className="border rounded-xl p-4">
        <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.sales_module).every(Boolean)}
        onChange={() => handleMainModuleChange("sales_module")}
        className="accent-sky-600"
        />
        SALES
    </label>
       

        <div className="space-y-2">
          {Object.keys(modules.sales_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.sales_module[subModule]}
                onChange={() =>
                  handleModuleChange("sales_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>
       <div className="border rounded-xl p-4">
         <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.purchase_module).every(Boolean)}
        onChange={() => handleMainModuleChange("purchase_module")}
        className="accent-sky-600"
        />
      PURCHASE
    </label>
      
        <div className="space-y-2">
          {Object.keys(modules.purchase_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.purchase_module[subModule]}
                onChange={() =>
                  handleModuleChange("purchase_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>
       <div className="border rounded-xl p-4">
        <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.ewaybill_module).every(Boolean)}
        onChange={() => handleMainModuleChange("ewaybill_module")}
        className="accent-sky-600"
        />
     E WAY BILL
    </label>
        
        <div className="space-y-2">
          {Object.keys(modules.ewaybill_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.ewaybill_module[subModule]}
                onChange={() =>
                  handleModuleChange("ewaybill_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>
       <div className="border rounded-xl p-4">
         <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.accounting_module).every(Boolean)}
        onChange={() => handleMainModuleChange("accounting_module")}
        className="accent-sky-600"
        />
   ACCOUNTING
    </label>
     

        <div className="space-y-2">
          {Object.keys(modules.accounting_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.accounting_module[subModule]}
                onChange={() =>
                  handleModuleChange("accounting_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>
      
       <div className="border rounded-xl p-4">
         <label className="flex items-center gap-2 font-semibold text-sky-600 mb-3 cursor-pointer">
        <input
        type="checkbox"
        checked={Object.values(modules.payroll_module).every(Boolean)}
        onChange={() => handleMainModuleChange("payroll_module")}
        className="accent-sky-600"
        />
  PAYROLL
    </label>
     
     

        <div className="space-y-2">
          {Object.keys(modules.payroll_module).map((subModule) => (
            <label key={subModule} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={modules.payroll_module[subModule]}
                onChange={() =>
                  handleModuleChange("payroll_module", subModule)
                }
                className="accent-sky-600"
              />
              {subModule.replace(/_/g, " ")}
            </label>
          ))}
        </div>
      </div>

    </div>
</div>
    <div className="flex justify-between mt-6">
      <button
        type="button"
        onClick={() => setStep(2)}
        className="px-4 py-2 border rounded-lg"
      >
        Back
      </button>

      <button
        type="submit"
        className="px-6 py-2 bg-sky-600 text-white rounded-lg"
      >
        Register
      </button>
    </div>
  </>
)}

        </form>
      </div>
    </div>
  );
}