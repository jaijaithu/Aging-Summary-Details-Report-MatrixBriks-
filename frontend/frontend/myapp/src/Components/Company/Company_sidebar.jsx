import { NavLink , useNavigate } from "react-router-dom";
import {
  FaTachometerAlt,
  FaUserGraduate,
  FaSignOutAlt,
  FaChevronDown,
  FaChevronRight,
  FaBox ,
  FaBook ,
  FaShoppingCart,
  FaMoneyBillWave,
  FaFileInvoiceDollar,

} from "react-icons/fa";
import { LuTrendingUp } from "react-icons/lu";
import { BiFile, BiFileBlank } from "react-icons/bi";
import { useEffect, useState } from "react";
import axios from "axios";
import config from "../../utils/config";
import defaultAvatar from "../../assets/default.jpg";

export default function CompanySidebar({ open, setOpen }) {

  const username = localStorage.getItem("username") || "Admin";

  const [companyCode, setCompanyCode] = useState("");
  const [itemOpen, setItemOpen] = useState(false);
  const [accountsOpen, setAccountsOpen] = useState(false);
  const [purchaseOpen, setPurchaseOpen] = useState(false);
  const [cashOpen, setCashOpen] = useState(false);
  const [isSalesOpen, setIsSalesOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
// 10.06.2026
  const [accountReportOpen, setAccountReportOpen] = useState(false);
  const [accountDueOpen, setAccountDueOpen] = useState(false);

  useEffect(() => {
    const fetchCompany = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await axios.get(
          `${config.baseurl}company_code/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        setCompanyCode(res.data.company_code);
      } catch (err) {
        console.error(err);
      }
    };

    fetchCompany();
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
            Company
          </p>
          <p className="text-sm text-sky-800 font-semibold mt-1 ">
            Code: {companyCode}
          </p>
        </div>
      </div>

      <nav className="space-y-2">

      <NavLink to="/company_dashboard" className={linkClass} onClick={() => setOpen(false)}>
        <FaTachometerAlt /> Dashboard
      </NavLink>

      <NavLink to="/staff_request" className={linkClass} onClick={() => setOpen(false)}>
        <FaUserGraduate /> Staff
      </NavLink>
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
              to="/offline_banking"
              className="block px-4 py-2 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
              onClick={() => setOpen(false)}
            >
              Offline Banking
            </NavLink>

            {/* 08/06/2026 */}
            <NavLink
              to="/company_upi"
              className="block px-4 py-2 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
              onClick={() => setOpen(false)}
            >
              UPI
            </NavLink>
            {/* 08/06/2026 */}
          </div>
        )}

        <button
          onClick={() => setAccountsOpen(!accountsOpen)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
        >
          <span className="flex items-center gap-3">
            <FaBook /> Accounts
          </span>
        
          {accountsOpen ? <FaChevronDown /> : <FaChevronRight />}
        </button>
        
        {accountsOpen && (
          <div className="ml-6 mt-2 space-y-1">
          
            {accountsOpen && (
              <div className="ml-6 mt-2 space-y-1">
              
                <NavLink to="/chartofaccounts" className={linkClass} onClick={() => setOpen(false)}>
                  Chart of Accounts
                </NavLink>
              </div>
            )}
          </div>
        )}
                      
      </div>  
      <div>
        <button
        onClick={() => setItemOpen(!itemOpen)}
        className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
        >
        <span className="flex items-center gap-3">
          <FaBox  /> Item
        </span>

        {itemOpen ? <FaChevronDown /> : <FaChevronRight />}
        </button>

        {itemOpen && (
          <div className="ml-6 mt-2 space-y-1">

            {itemOpen && (
              <div className="ml-6 mt-2 space-y-1">

              <NavLink to="/item_list" className={linkClass} onClick={() => setOpen(false)}>
                Item 
              </NavLink>

              {/* 21/03/2026 */}
              <NavLink to="/price_list" className={linkClass} onClick={() => setOpen(false)}>
                Price List 
              </NavLink>
              {/* 21/03/2026 */}
              </div>
            )}
          </div>
        )}
      </div>
      <div>   
        <button
          onClick={() => setPurchaseOpen(!purchaseOpen)}
          className="w-full flex items-center justify-between px-4 py-3 rounded-md text-sm font-medium text-sky-600 hover:bg-sky-700 hover:text-white transition"
        >
          <span className="flex items-center gap-3">
            <FaShoppingCart /> Purchase
          </span>
          
          {purchaseOpen ? <FaChevronDown /> : <FaChevronRight />}
        </button>
        
        {purchaseOpen && (
          <div className="ml-6 mt-2 space-y-1">
          
            {purchaseOpen && (
              <div className="ml-6 mt-2 space-y-1">
              
              <NavLink
              to="/vendors"
              className={linkClass}
              onClick={() => setOpen(false)}
              >
                Vendors
              </NavLink>
              
              <NavLink
              to="/company_recurring_bills"
              className={linkClass}
              onClick={() => setOpen(false)}
              >
                Recurring Bills
              </NavLink>
              </div>
            )}
          </div>
        )}
                      
      </div> 
        <div className="flex flex-col gap-1">

          <button
            onClick={() => setIsSalesOpen(!isSalesOpen)}
            className="flex items-center justify-between w-full px-4 py-3 rounded-md text-sm font-medium transition  hover:bg-sky-700 text-sky-600 hover:text-white"
          >
            <div className="flex items-center gap-3 ">
              <LuTrendingUp />
              <span className="">Sales</span>
            </div>
            <FaChevronDown 
              className={`transition-transform duration-200 ${isSalesOpen ? "rotate-180" : ""}`} 
            />
          </button>
          {isSalesOpen && (
            <div>
              <NavLink
                to="/company_customers"
                className={({ isActive }) => 
                  `${linkClass({ isActive })} ml-9 py-2` 
                }
                onClick={() => setOpen(false)}
              >
                <span>Customers</span>
              </NavLink>

              <NavLink
                to="/company_invoice"
                className={({ isActive }) => 
                  `${linkClass({ isActive })} ml-9 py-2` 
                }
                onClick={() => setOpen(false)}
              >
                <span>Invoices</span>
              </NavLink>
            </div>
          )}
        </div>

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
                  to="/eway_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <BiFileBlank size={18} />
                  Eway Bill Report
                </NavLink>

                <NavLink
                  to="/company_employee_loan_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Employee Loan Report
                </NavLink>

                <NavLink
                  to="/expense_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Expense Report
                </NavLink>

                <NavLink
                  to="/company_payment_received_report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Payment Received Report
                </NavLink>
                <NavLink
                  to="/retainer-invoice-report"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  <FaFileInvoiceDollar size={16} />
                  Retainer Invoice Report
                </NavLink> */}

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
                      to='/company_payment_made_summary_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Payment Made Summary Report
                    </NavLink>

                    <NavLink
                      to='/company_payment_made_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Payment Made Report
                    </NavLink>

                    <NavLink
                      to='/company_debit_note_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Debit Note Report
                    </NavLink>

                    <NavLink
                      to='/company_purchase_order_details_report'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Purchase Order Details Report
                    </NavLink>
                  </div>
                )}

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
                      to='/company_aging_summary'
                      className={linkClass}
                      onClick={() => setOpen(false)}
                    >
                      Aging Summary
                    </NavLink>

                    <NavLink
                      to='/company_aging_details'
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
