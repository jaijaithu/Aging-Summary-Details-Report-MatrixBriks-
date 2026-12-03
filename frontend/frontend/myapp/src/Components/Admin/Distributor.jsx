import { use, useState,useEffect } from "react";
import TopNavbar from "../Topnavbar";
import AdminSidebar from "../Admin/Admin_sidebar";
import { FaPlusCircle, FaClipboardList, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import config from "../../utils/config";
import { toast } from "react-toastify";

export default function Distributors() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
 const [approvedDistributorModal, setApprovedDistributorModal] = useState(false);
   const [approvedDistributor, setApprovedDistributor] = useState(false);

  
 const [distributorRequest, setDistributorRequest] = useState([]);

 
useEffect(() => {
  fetchPendingDistributors();
}, []);

const fetchPendingDistributors = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}pending_distributors/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setDistributorRequest(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch requests");
  }
};

useEffect(() => {
  fetchapprovedDistributors();
}, []);

const fetchapprovedDistributors = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}all_approved_distributors/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setApprovedDistributor(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch distributors");
  }
};


const handleApprove = async (id) => {
   const confirmDelete = window.confirm("Are you sure you want to approve this distributor?");
  if (!confirmDelete) return;
  try {
    await axios.post(
      `${config.baseurl}approve_distributor/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Distributor Approved");
    fetchPendingDistributors();
     fetchapprovedDistributors();
  } catch (error) {
    toast.error("Failed to approve");
  }
};

const handleReject = async (id) => {
  const confirmDelete = window.confirm("Are you sure you want to reject this distributor?");
  if (!confirmDelete) return;
  try {
    await axios.delete(
      `${config.baseurl}reject_distributor/${id}/`,
    
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Distributor Rejected");
    fetchPendingDistributors();
  } catch (error) {
    toast.error("Failed to reject");
  }
};

const handleBlock = async (id) => {
  const confirm = window.confirm("Block this distributor?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}block_distributor/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Distributor Blocked");
    fetchapprovedDistributors();
  } catch (error) {
    toast.error("Failed to block");
  }
};

const handleUnblock = async (id) => {
  const confirm = window.confirm("Unblock this distributor?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}unblock_distributor/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Distributor Unblocked");
    fetchapprovedDistributors();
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
        <AdminSidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <div className="flex-1 p-8 overflow-y-auto">

   
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-sky-600">
              Distributors Requests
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
              onClick={() => setApprovedDistributorModal(true)}
            className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-green-400">
              <div className="p-6">
                <FaClipboardList className="text-green-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
                All Distributors
              </h3>

              <p className="text-gray-500 mt-2">
                View all approved distributors.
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
                    <th className="px-4 py-3 text-center">Distributor Name </th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                    <th className="px-4 py-3 text-center">Payment Terms  </th>
                    <th className="px-4 py-3 text-center">End Date </th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {distributorRequest.length > 0 ? (
                        distributorRequest.map((item, index) => (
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

{approvedDistributorModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setApprovedDistributorModal(false)}
    />

 
    <div className="relative bg-white rounded-3xl w-full max-w-4xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
        All Distributors
        </h2>
        <button onClick={() => setApprovedDistributorModal(false)}>
          <FaTimes />
        </button>
      </div>


      
      <div className="bg-white p-4 rounded-lg shadow">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-center">SL No</th>
                    <th className="px-4 py-3 text-center">Distributor Name </th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                    <th className="px-4 py-3 text-center">Payment Terms  </th>
                    <th className="px-4 py-3 text-center">End Date </th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {approvedDistributor.length > 0 ? (
                        approvedDistributor.map((item, index) => (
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