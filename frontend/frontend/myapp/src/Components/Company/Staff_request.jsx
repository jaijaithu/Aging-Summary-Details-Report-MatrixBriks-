import { use, useState,useEffect } from "react";
import TopNavbar from "../Topnavbar";
import CompanySidebar from "../Company/Company_sidebar";
import { FaPlusCircle, FaClipboardList, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import config from "../../utils/config";
import { toast } from "react-toastify";

export default function StaffRequest() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [approvedStaffModal, setApprovedStaffModal] = useState(false);
  const [approvedStaff, setApprovedStaff] = useState(false);

  
 const [StaffRequest, setStaffRequest] = useState([]);

 
useEffect(() => {
  fetchPendingStaffs();
}, []);

const fetchPendingStaffs = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}pending_staff/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setStaffRequest(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch requests");
  }
};

useEffect(() => {
  fetchapprovedStaffs();
}, []);

const fetchapprovedStaffs = async () => {
  try {
    const res = await axios.get(
      `${config.baseurl}all_approved_staff/`,
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    setApprovedStaff(res.data);
  } catch (error) {
    console.log(error);
    toast.error("Failed to fetch Staffs");
  }
};


const handleApprove = async (id) => {
   const confirmDelete = window.confirm("Are you sure you want to approve this Staff?");
  if (!confirmDelete) return;
  try {
    await axios.post(
      `${config.baseurl}approve_staff/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Staff Approved");
    fetchPendingStaffs();
     fetchapprovedStaffs();
  } catch (error) {
    toast.error("Failed to approve");
  }
};

const handleReject = async (id) => {
  const confirmDelete = window.confirm("Are you sure you want to reject this Staff?");
  if (!confirmDelete) return;
  try {
    await axios.delete(
      `${config.baseurl}reject_staff/${id}/`,
    
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Staff Rejected");
    fetchPendingStaffs();
  } catch (error) {
    toast.error("Failed to reject");
  }
};

const handleBlock = async (id) => {
  const confirm = window.confirm("Block this Staff?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}block_staff/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Staff Blocked");
    fetchapprovedStaffs();
  } catch (error) {
    toast.error("Failed to block");
  }
};

const handleUnblock = async (id) => {
  const confirm = window.confirm("Unblock this Staff?");
  if (!confirm) return;

  try {
    await axios.post(
      `${config.baseurl}unblock_staff/${id}/`,
      {},
      {
        headers: {
          Authorization: `Token ${localStorage.getItem("token")}`,
        },
      }
    );

    toast.success("Staff Unblocked");
    fetchapprovedStaffs();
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
        <CompanySidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <div className="flex-1 p-8 overflow-y-auto">

   
          <div className="mb-8">
            <h1 className="text-2xl font-bold text-sky-600">
              Staff Requests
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
              onClick={() => setApprovedStaffModal(true)}
            className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-green-400">
              <div className="p-6">
                <FaClipboardList className="text-green-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
                All Staff
              </h3>

              <p className="text-gray-500 mt-2">
                View all approved Staff.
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
                    <th className="px-4 py-3 text-center">Staff Name</th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                    
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {StaffRequest.length > 0 ? (
                        StaffRequest.map((item, index) => (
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

{approvedStaffModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setApprovedStaffModal(false)}
    />

 
    <div className="relative bg-white rounded-3xl w-full max-w-4xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
        All Staff
        </h2>
        <button onClick={() => setApprovedStaffModal(false)}>
          <FaTimes />
        </button>
      </div>


      
      <div className="bg-white p-4 rounded-lg shadow">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-center">SL No</th>
                    <th className="px-4 py-3 text-center">Staff Name</th>
                    <th className="px-4 py-3 text-center">Email  </th>
                    <th className="px-4 py-3 text-center">Contact    </th>
                   
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {approvedStaff.length > 0 ? (
                        approvedStaff.map((item, index) => (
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