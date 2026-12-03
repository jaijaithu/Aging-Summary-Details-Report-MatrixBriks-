import { use, useState,useEffect } from "react";
import TopNavbar from "../Topnavbar";
import DistributorSidebar from "../Distributor/Distributor_sidebar";
import { FaPlusCircle, FaClipboardList, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import config from "../../utils/config";
import { toast } from "react-toastify";

export default function Companys() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
 const [approvedCompanyModal, setApprovedCompanyModal] = useState(false);
   const [approvedCompany, setApprovedCompany] = useState(false);

  
 const [CompanyRequest, setCompanyRequest] = useState([]);

 
useEffect(() => {
  fetchPendingCompanys();
}, []);

const fetchPendingCompanys = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}distributor_pending_company/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setCompanyRequest(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch requests");
  }
};

useEffect(() => {
  fetchapprovedCompanys();
}, []);

const fetchapprovedCompanys = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}all_approved_distributor_company/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setApprovedCompany(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch Companys");
  }
};


const handleApprove = async (id) => {
   const confirmDelete = window.confirm("Are you sure you want to approve this Company?");
  if (!confirmDelete) return;
  try {
    await axios.post(
      `${config.baseurl}approve_admin_company/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Company Approved");
    fetchPendingCompanys();
     fetchapprovedCompanys();
  } catch (error) {
    toast.error("Failed to approve");
  }
};

const handleReject = async (id) => {
  const confirmDelete = window.confirm("Are you sure you want to reject this Company?");
  if (!confirmDelete) return;
  try {
    await axios.delete(
      `${config.baseurl}reject_admin_company/${id}/`,
    
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Company Rejected");
    fetchPendingCompanys();
  } catch (error) {
    toast.error("Failed to reject");
  }
};

const handleBlock = async (id) => {
  const confirm = window.confirm("Block this Company?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}block_company/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Company Blocked");
    fetchapprovedCompanys();
  } catch (error) {
    toast.error("Failed to block");
  }
};

const handleUnblock = async (id) => {
  const confirm = window.confirm("Unblock this Company?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}unblock_company/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Company Unblocked");
    fetchapprovedCompanys();
  } catch (error) {
    toast.error("Failed to unblock");
  }
};

  return (
    <div className="h-screen flex flex-col bg-gray-100">
      <TopNavbar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex flex-1 pt-16 overflow-hidden">
        <DistributorSidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <div className="flex-1 p-8 overflow-y-auto">

   
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-sky-600">
              Company Requests
            </h1>
           
          </div>

      
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

           
            <div
              onClick={() => setShowModal(true)}
              className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-blue-400"
            >
              <div className="p-6">
                <FaPlusCircle className="text-sky-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
              All  Request
              </h3>
              <p className="text-gray-500 mt-2">
                All pending request.
              </p>
            </div>


            <div 
              onClick={() => setApprovedCompanyModal(true)}
            className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-green-400">
              <div className="p-6">
                <FaClipboardList className="text-green-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
                All Company
              </h3>

              <p className="text-gray-500 mt-2">
                View all approved company.
              </p>
            </div>

          </div>
        </div>
      </div>

      
{showModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setShowModal(false)}
    />

 
    <div className="relative bg-white rounded-3xl w-full max-w-4xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
        All Pending Request
        </h2>
        <button onClick={() => setShowModal(false)}>
          <FaTimes />
        </button>
      </div>


      
      <div className="bg-white p-4 rounded-lg shadow">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-center">SL No</th>
                    <th className="px-4 py-3 text-center">Company Name</th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                    <th className="px-4 py-3 text-center">Payment Terms  </th>
                    <th className="px-4 py-3 text-center">End Date </th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {CompanyRequest.length > 0 ? (
                        CompanyRequest.map((item, index) => (
                          <tr key={item.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-center">
                              {index + 1}
                            </td>

                            <td className="px-4 py-3 text-center">
                             {item.first_name} {item.last_name}
                            </td>

                            <td className="px-4 py-3 text-center">
                           {item.email}
                            </td>
                            <td className="px-4 py-3 text-center">
                           {item.phone_number}
                            </td>
                             <td className="px-4 py-3 text-center">
                         {item.payment_term_duration}  {item.payment_term_type}
                            </td>
                             <td className="px-4 py-3 text-center">
                         {item.end_date}  
                            </td>

                            <td className="px-4 py-3 text-center">

                            <div className="flex justify-center items-center gap-4">
                              
                              <button
                                className="text-sky-600 hover:text-blue-700 transition"
                                title="approve"
                                onClick={() => handleApprove(item.id)}
 

                              >
                               Approve
                              </button>
                               <button
                                className="text-red-500 hover:text-red-700 transition"
                                title="reject"
                                 onClick={()=> handleReject(item.id)}

                              >
                                Reject
                              </button>


                            

                            </div>
                          </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center py-4 text-gray-500">
                            No Request found.
                          </td>
                        </tr>
                      )}
                    </tbody>  
                
                          
              
              </table>
            </div>
          </div>
    </div>
  </div>
)}

{approvedCompanyModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setApprovedCompanyModal(false)}
    />

 
    <div className="relative bg-white rounded-3xl w-full max-w-4xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
        All Company
        </h2>
        <button onClick={() => setApprovedCompanyModal(false)}>
          <FaTimes />
        </button>
      </div>


      
      <div className="bg-white p-4 rounded-lg shadow">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-center">SL No</th>
                    <th className="px-4 py-3 text-center">Company Name</th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                    <th className="px-4 py-3 text-center">Payment Terms  </th>
                    <th className="px-4 py-3 text-center">End Date </th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {approvedCompany.length > 0 ? (
                        approvedCompany.map((item, index) => (
                          <tr key={item.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-center">
                              {index + 1}
                            </td>

                            <td className="px-4 py-3 text-center">
                             {item.first_name} {item.last_name}
                            </td>

                            <td className="px-4 py-3 text-center">
                           {item.email}
                            </td>
                            <td className="px-4 py-3 text-center">
                           {item.phone_number}
                            </td>
                             <td className="px-4 py-3 text-center">
                         {item.payment_term_duration}  {item.payment_term_type}
                            </td>
                             <td className="px-4 py-3 text-center">
                         {item.end_date}  
                            </td>

                         <td className="px-4 py-3 text-center">
                          <div className="flex justify-center items-center gap-4">

                            {item.is_active ? (
                              <button
                                className="text-red-500 hover:text-red-700 transition"
                                onClick={() => handleBlock(item.id)}
                              >
                                Block
                              </button>
                            ) : (
                              <button
                                className="text-green-500 hover:text-green-700 transition"
                                onClick={() => handleUnblock(item.id)}
                              >
                                Unblock
                              </button>
                            )}

                          </div>
                        </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center py-4 text-gray-500">
                            No data available.
                          </td>
                        </tr>
                      )}
                    </tbody>  
                
                          
              
              </table>
            </div>
          </div>
    </div>
  </div>
)}



</div>
  );
}