import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "./index.css";

import Landing from './Components/Landingpage';
import AdminDashboard from './Components/Admin/AdminDashboard';
import PaymentTerms from './Components/Admin/Payment_terms';
import AdminDistributor from './Components/Admin/Distributor';
import DistributorDashboard from './Components/Distributor/Distributor_dashboard';
import AdminCompanyRequest from './Components/Admin/Company';
import CompanyDashboard from './Components/Company/Company_dashboard';
import DistributorCompanyRequest from './Components/Distributor/Distributor_company';
import StaffRequest from './Components/Company/Staff_request';
import StaffDashboard from './Components/Staff/Staff_dashboard';

// 19/03/2026
import PriceList from "./Components/Company/PriceList";
import AddPriceList from "./Components/Company/AddPriceList";
import PriceOverview from "./Components/Company/PriceOverview";
import StaffPriceList from "./Components/Staff/StaffPriceList";
import StaffAddPriceList from "./Components/Staff/StaffAddPriceList";
import StaffPriceOverview from "./Components/Staff/StaffPriceOverview";
import EditPriceList from "./Components/Company/EditPriceList";
import StaffEditPriceList from "./Components/Staff/StaffEditPriceList";
// 19/03/2026

// 31/03/2026
import Invoices from "./Components/Company/Invoices";
import AddInvoice from "./Components/Company/AddInvoice";
import InvoiceOverview from "./Components/Company/InvoiceOverview";

import StaffInvoices from "./Components/Staff/StaffInvoices";
import AddStaffInvoice from "./Components/Staff/AddStaffInvoice";
import EditCompanyInvoice from "./Components/Company/EditCompanyInvoice";
import EditStaffInvoice from "./Components/Staff/EditStaffInvoice";
import InvoiceStaffOverview from "./Components/Staff/InvoiceStaffOverview";
// 31/03/2026

// 18/04/2026
import RecurringBills from "./Components/Company/RecurringBills";
import AddRecurringBill from "./Components/Company/AddRecurringBill";
import RecurringBillOverview from "./Components/Company/RecurringBillOverview";
import EditRecurringBill from "./Components/Company/EditRecurringBill";
import StaffRecurringBills from "./Components/Staff/StaffRecurringBills";
import AddStaffRecurringBill from "./Components/Staff/AddStaffRecurringBill";
import EditStaffRecurringBill from "./Components/Staff/EditStaffRecurringBill";
import StaffRecuBillOverview from "./Components/Staff/StaffRecuBillOverview";

import CompanyUpi from "./Components/Company/CompanyUpi";
import StaffUpi from "./Components/Staff/StaffUpi";
import CompanyStatement from "./Components/Company/CompanyStatement";
import StaffStatement from "./Components/Staff/StaffStatement"
import CompanyPaymentMadeSummaryReport from "./Components/Company/CompanyPaymentMadeSummaryReport";
import CompanyPaymentMadeReport from "./Components/Company/CompanyPaymentMadeReport";
import CompanyDebitNoteReport from "./Components/Company/CompanyDebitNoteReport";
import CompanyPurchaseOrderDetailsReport from "./Components/Company/CompanyPurchaseOrderDetailsReport";
import StaffPaymentMadeSummaryReport from "./Components/Staff/StaffPaymentMadeSummaryReport";
import StaffPaymentMadeReport from "./Components/Staff/StaffPaymentMadeReport";
import StaffDebitNoteReport from "./Components/Staff/StaffDebitNoteReport";
import StaffPurchaseOrderDetailsReport from "./Components/Staff/StaffPurchaseOrderDetailsReport";

import CompanyAgingSummary from "./Components/Company/CompanyAgingSummary";
import CompanyAgingDetails from "./Components/Company/CompanyAgingDetails";
import StaffAgingSummary from "./Components/Staff/StaffAgingSummary";
import StaffAgingDetails from "./Components/Staff/StaffAgingDetails";
// 18/04/2026

function App() {
  return (

      <BrowserRouter>
    
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/admin_dashboard" element={<AdminDashboard />} />
          <Route path="/payment_terms" element={<PaymentTerms />} />
          <Route path="/admin_distributors" element={<AdminDistributor />} />
          <Route path="/distributor_dashboard" element={<DistributorDashboard />} />
          <Route path="/admin_company" element={<AdminCompanyRequest />} />
          <Route path="/company_dashboard" element={<CompanyDashboard />} />
          <Route path="/distributor_company" element={<DistributorCompanyRequest />} />
          <Route path="/staff_request" element={<StaffRequest />} />
          <Route path="/staff_dashboard" element={<StaffDashboard />} />
          
          <Route path="/price_list" element={<PriceList/>}/>
          <Route path="/add_price_list" element={<AddPriceList/>}/>
          <Route path="/price_overview/:id" element={<PriceOverview/>}/>
          <Route path="/edit_price_list/:id" element={<EditPriceList/>}/>

          <Route path="/staff_price_lists" element={<StaffPriceList/>}/>
          <Route path="/staff_add_price_lists" element={<StaffAddPriceList/>}/>
          <Route path="/staff_price_overview/:id" element={<StaffPriceOverview/>}/>
          <Route path="/staff_edit_price_list/:id" element={<StaffEditPriceList/>}/>

          <Route path="/company_invoice" element={<Invoices/>}/>
          <Route path="/add_company_invoice" element={<AddInvoice/>}/>
          <Route path="/company_invoice_overview/:id" element={<InvoiceOverview/>}/>
          <Route path="/edit_invoice/:id" element={<EditCompanyInvoice/>}/>

          <Route path="/staff_invoice" element={<StaffInvoices/>}/>
          <Route path="/add_staff_invoice" element={<AddStaffInvoice/>}/>
          <Route path="/invoice_staff_overview/:id" element={<InvoiceStaffOverview/>}/>
          <Route path="/staff_edit_invoice/:id" element={<EditStaffInvoice/>}/>

          <Route path="/company_recurring_bills" element={<RecurringBills/>}/>
          <Route path="/add_company_recurring_bill" element={<AddRecurringBill/>}/>
          <Route path="/company_recurring_bill_overview/:id" element={<RecurringBillOverview/>}/>
          <Route path="/edit_company_recurring_bill/:id" element={<EditRecurringBill/>}/>

          <Route path="/staff_recurring_bills" element={<StaffRecurringBills/>}/>
          <Route path="/add_staff_recurring_bill" element={<AddStaffRecurringBill/>}/>
          <Route path="/staff_recurring_bill_overview/:id" element={<StaffRecuBillOverview/>}/>
          <Route path="/edit_staff_recurring_bill/:id" element={<EditStaffRecurringBill/>}/>

          <Route path="/company_upi/" element={<CompanyUpi/>}/>
          <Route path="/company_statement/" element={<CompanyStatement/>}/>
          <Route path="/company_payment_made_summary_report/" element={<CompanyPaymentMadeSummaryReport/>}/>
          <Route path="/company_payment_made_report/" element={<CompanyPaymentMadeReport/>}/>
          <Route path="/company_debit_note_report/" element={<CompanyDebitNoteReport/>}/>
          <Route path="/company_purchase_order_details_report/" element={<CompanyPurchaseOrderDetailsReport/>}/>

          <Route path="/staff_upi/" element={<StaffUpi/>}/>
          <Route path="/staff_statement/" element={<StaffStatement/>}/>
          <Route path="/staff_payment_made_summary_report/" element={<StaffPaymentMadeSummaryReport/>}/>
          <Route path="/staff_payment_made_report/" element={<StaffPaymentMadeReport/>}/>
          <Route path="/staff_debit_note_report/" element={<StaffDebitNoteReport/>}/>
          <Route path="/staff_purchase_order_details_report/" element={<StaffPurchaseOrderDetailsReport/>}/>

          {/* 29/08/2026 */}
          <Route path="/company_aging_summary/" element={<CompanyAgingSummary/>}/>
          <Route path="/company_aging_details/" element={<CompanyAgingDetails/>}/>

          <Route path="/staff_aging_summary/" element={<StaffAgingSummary/>}/>
          <Route path="/staff_aging_details/" element={<StaffAgingDetails/>}/>
          {/* 29/08/2026 */}
        </Routes>
        <ToastContainer
          position="top-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick
          rtl={false}
          pauseOnFocusLoss
          draggable
          pauseOnHover
          theme="colored"
        />
      </BrowserRouter>

  );
}

export default App;
