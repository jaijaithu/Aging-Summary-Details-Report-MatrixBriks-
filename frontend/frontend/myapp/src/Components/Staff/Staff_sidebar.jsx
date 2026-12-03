import { NavLink , useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUserGraduate,
  FaSignOutAlt,
  FaBox,
  FaChevronDown,
  FaChevronRight,
  FaMoneyBillWave,
  FaFileInvoiceDollar,
 
} from "react-icons/fa";
import { BiFile, BiFileBlank } from "react-icons/bi";
import { useEffect, useState } from "react";
import defaultAvatar from "../../assets/default.jpg";

export default function StaffSidebar({ open, setOpen }) {
const username = localStorage.getItem("username") || "Admin";
const [cashOpen, setCashOpen] = useState(false);
const [itemOpen, setItemOpen] = useState(false);
const [isSalesOpen, setIsSalesOpen] = useState(false)
const [reportOpen, setReportOpen] = useState(false);
const [isPurchaseOpen, setIsPurchaseOpen] = useState(false)

// 10.06.2026
const [accountReportOpen, setAccountReportOpen] = useState(false);
const [accountDueOpen, setAccountDueOpen] = useState(false);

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
          transform transition-transform duration-300 overflow-y-auto
          ${open ? "translate-x-0" : "-translate-x-full"}
          md:translate-x-0 md:static md:h-auto
        `}
      >
      
            <div className="flex items-center gap-4 mb-6 border-b pb-4">
            <img
                src={defaultAvatar}
                alt="User"
                className="w-16 h-16 rounded-full object-cover"
            />

            <div className="flex flex-col">
                <h3 className="font-semibold text-lg text-sky-800">
                {username}
                </h3>
                <p className="text-sm text-gray-600">
                Staff
                </p>
               
            </div>
            </div>


        <nav className="space-y-2">
          <NavLink to="/staff_dashboard" className={linkClass} onClick={() => setOpen(false)}>
            <FaTachometerAlt /> Dashboard
          </NavLink>

{/* 08/06/2026 */}
          <div>   
            <button
              onClick={() => setCashOpen(!cashOpen)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
            >
              <span className="flex items-center gap-3">
                <FaMoneyBillWave /> Cash & Banking
              </span>
            
              <FaChevronDown
                className={`transition-transform ${cashOpen ? "rotate-180" : ""}`}
              />
            </button>
            
            {cashOpen && (
              <div className="ml-8 mt-1 space-y-1">
                <NavLink
                  // to="/offline_banking"
                  className="block px-4 py-2 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
                  onClick={() => setOpen(false)}
                >
                  Offline Banking
                </NavLink>

    {/* 08/06/2026 */}
                <NavLink
                  to="/staff_upi"
                  className="block px-4 py-2 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
                  onClick={() => setOpen(false)}
                >
                  UPI
                </NavLink>
              </div>
            )}                          
          </div>  
    {/* 08/06/2026 */}

          <div>
            <button
              onClick={() => setItemOpen(!itemOpen)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
            >
              <span className="flex items-center gap-3">
                <FaBox/> Item
              </span>

              {itemOpen ? <FaChevronDown/> : <FaChevronRight/>}
            </button>

            {itemOpen && (
              <div className="ml-6 mt-2 space-y-1">
                {itemOpen && (
                  <div className="ml-6 mt-2 space-y-1">
                    <NavLink to='/staff_price_lists' className={linkClass} onClick={() => setOpen(false)}>
                      Price List
                    </NavLink>
                  </div>
                )}
              </div>
            )}
          </div>

          <div >
            <button
              onClick={() => setIsSalesOpen(!isSalesOpen)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
            >
              <span className="flex items-center gap-3">
                <FaBox/> Sales
              </span>

              {isSalesOpen ? <FaChevronDown/> : <FaChevronRight/>}
            </button>

            {isSalesOpen && (
              <div className="ml-6 mt-2 space-y-1">
                {isSalesOpen && (
                  <div className="ml-6 mt-2 space-y-1">
                    <NavLink to='/staff_invoice' className={linkClass} onClick={() => setOpen(false)}>
                      Invoices
                    </NavLink>
                  </div>
                )}
              </div>
            )}
          </div>

          <div >
            <button
              onClick={() => setIsPurchaseOpen(!isPurchaseOpen)}
              className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
            >
              <span className="flex items-center gap-3">
                <FaBox/> Purchase
              </span>

              {isPurchaseOpen ? <FaChevronDown/> : <FaChevronRight/>}
            </button>

            {isPurchaseOpen && (
              <div className="ml-6 mt-2 space-y-1">
                {isPurchaseOpen && (
                  <div className="ml-6 mt-2 space-y-1">
                    <NavLink to='/staff_recurring_bills' className={linkClass} onClick={() => setOpen(false)}>
                      Recurring Bills
                    </NavLink>
                  </div>
                )}
              </div>
            )}
          </div>

{/* 10/06/2026 */}
          <div>
            <div
              onClick={() => setReportOpen(!reportOpen)}
              className={`flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium transition cursor-pointer
                          ${reportOpen ? "bg-sky-700 text-white" : "text-sky-600 hover:bg-sky-700 hover:text-white"}`}
            >
              <div className="flex items-center gap-3">
                <BiFile size={18} />
                Report
              </div>

              {reportOpen ? <FaChevronDown /> : <FaChevronRight />}
            </div>

            {reportOpen && (
              <div className="ml-8 mt-1 space-y-1">

                {/* <NavLink
                  to="/staff_eway_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <BiFileBlank size={18} />
                  Eway Bill Report
                </NavLink>

                <NavLink
                  to="/staff_employee_loan_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Employee Loan Report
                </NavLink>
                <NavLink
                  to="/staff_payment_received_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Payment Received Report
                </NavLink>
                <NavLink
                  to="/staff_retainer-invoice-report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Retainer Invoice Report
                </NavLink> */}

{/* 10/06/2026 */}
                <div
                  onClick={() => setAccountReportOpen(!accountReportOpen)}
                  className="flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <FaFileInvoiceDollar size={16}/> Account Payable
                  </div>
                  {accountReportOpen ? <FaChevronDown/> : <FaChevronRight/>}
                </div>
                {accountReportOpen && (
                  <div className="ml-6 space-y-2">
                    <NavLink
                      to='/staff_payment_made_summary_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Payment Made Summary Report
                    </NavLink>

                    <NavLink
                      to='/staff_payment_made_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Payment Made Report
                    </NavLink>

                    <NavLink
                      to='/staff_debit_note_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Debit Note Report
                    </NavLink>

                    <NavLink
                      to='/staff_purchase_order_details_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Purchase Order Details Report
                    </NavLink>
                  </div>
                )}
{/* 10/06/2026 */}

{/* 31/08/2026 */}

                <div
                  onClick={() => setAccountDueOpen(!accountDueOpen)}
                  className="flex items-center justify-between px-4 py-3 rounded-lg cursor-pointer"
                >
                  <div className="flex items-center gap-3">
                    <FaFileInvoiceDollar size={16}/> Account Receivable
                  </div>
                  {accountDueOpen ? <FaChevronDown/> : <FaChevronRight/>}
                </div>
                {accountDueOpen && (
                  <div className="ml-6 space-y-2">
                    <NavLink
                      to='/staff_aging_summary'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Aging Summary
                    </NavLink>

                    <NavLink
                      to='/staff_aging_details'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Aging Details
                    </NavLink>
                  </div>
                )}
{/* 31/08/2026 */}
              </div>
            )}
          </div>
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
