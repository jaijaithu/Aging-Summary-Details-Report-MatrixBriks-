import { use, useState } from "react";
import TopNavbar from "../Topnavbar";
import AdminSidebar from "../Admin/Admin_sidebar";
import { FaPlusCircle, FaClipboardList, FaTimes, FaEdit, FaTrash } from "react-icons/fa";
import axios from "axios";
import config from "../../utils/config";
import { toast } from "react-toastify";

export default function PaymentTerm() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [viewpaymentModal, setViewpaymentModal] = useState(false);
   const [editModal, setEditModal] = useState(false);
   const [duration, setDuration] = useState("");
   const [selectedId, setSelectedId] = useState(null);
  const [type, setType] = useState("");
 const [paymentTerm, setPaymentTerm] = useState([]);

  const handleSubmit = async (e) => {
  e.preventDefault();

  if (!duration) {
    toast.error("Please enter duration");
    return;
  }

  try {
    const token = localStorage.getItem("token");

    await axios.post(
      `${config.baseurl}create_payment_term/`,
      {
        payment_term_duration: duration,
        payment_term_type: type,
      },
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    toast.success("Payment term saved successfully");

    setDuration("");
    setType("");
    setShowModal(false);

  } catch (error) {
  if (error.response && error.response.data.error) {
    toast.error(error.response.data.error);
  } else {
    toast.error("Error saving payment term");
  }
}
};

const fetchPaymentTerms = async () => {
  try {
      const res = await axios.get(
    `${config.baseurl}view_payment_term/`
  );

    setPaymentTerm(res.data);

  } catch (error) {
    toast.error("Failed to load payment terms");
  }
};

const handleEdit = (item) => {
  setSelectedId(item.id);
  setDuration(item.payment_term_duration);
  setType(item.payment_term_type);
  setEditModal(true);
};


const handleUpdate = async (e) => {
  e.preventDefault();

  try {
    const token = localStorage.getItem("token");

    await axios.put(
      `${config.baseurl}update_payment_term/${selectedId}/`,
      {
        payment_term_duration: duration,
        payment_term_type: type,
      },
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    toast.success("Payment term updated successfully");

    setEditModal(false);
    setSelectedId(null);
    setDuration("");
    setType("");
    fetchPaymentTerms();

  }catch (error) {
  if (error.response && error.response.data.error) {
    toast.error(error.response.data.error);
  } else {
    toast.error("Error updating payment term");
  }
}
};

const handleDelete = async (id)=>{
   const confirmDelete = window.confirm("Are you sure you want to delete this payment term?");
  if (!confirmDelete) return;
  try{
    const token =  localStorage.getItem("token");
  await axios.delete(
      `${config.baseurl}delete_payment_term/${id}/`,
      {
        headers: {
          Authorization: `Token ${token}`,
        },
      }
    );

    toast.success("Payment term deleted successfully");

    fetchPaymentTerms(); 

  } catch (error) {
    toast.error("Error deleting payment term");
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
              Payment Terms
            </h1>
            <p className="text-gray-500 mt-2">
              Manage and configure your company payment terms here.
            </p>
          </div>

      
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">

           
            <div
              onClick={() => setShowModal(true)}
              className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-sky-400"
            >
              <div className="p-6">
                <FaPlusCircle className="text-sky-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
                Add New Payment Term
              </h3>
              <p className="text-gray-500 mt-2">
                Create new payment terms.
              </p>
            </div>


            <div 
             onClick={() => {
              setViewpaymentModal(true);
              fetchPaymentTerms();
            }}
            className="group bg-white rounded-3xl shadow-md hover:shadow-xl transition-all duration-300 p-10 flex flex-col items-center text-center cursor-pointer border border-gray-100 hover:border-green-400">
              <div className="p-6">
                <FaClipboardList className="text-green-600 text-4xl" />
              </div>

              <h3 className="text-2xl font-semibold mt-6 text-gray-800">
                All Payment Terms
              </h3>

              <p className="text-gray-500 mt-2">
                View and manage existing payment terms.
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

 
    <div className="relative bg-white rounded-3xl w-full max-w-xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-3xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          Add New Payment Term
        </h2>
        <button onClick={() => setShowModal(false)}>
          <FaTimes />
        </button>
      </div>


      <form onSubmit={handleSubmit} className="p-8 space-y-6">


        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

         
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Duration
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              placeholder="Enter number"
              className="w-full border border-gray-300 rounded-xl p-3 
                         focus:outline-none focus:ring-2 focus:ring-sky-500 
                         transition"
            />
          </div>

         
          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Term Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 
                         focus:outline-none focus:ring-2 focus:ring-sky-500 
                         transition"
            >
                <option value="">Select</option>
              <option value="Month">Month</option>
              <option value="Year">Year</option>
            </select>
          </div>

        </div>


        <button
          type="submit"
          className="w-full bg-sky-600 text-white py-3 rounded-xl 
                     hover:bg-sky-700 transition font-semibold shadow-md"
        >
         Save payment term
        </button>

      </form>

    </div>
  </div>
)}

{viewpaymentModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    
    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setViewpaymentModal(false)}
    />

 
    <div className="relative bg-white rounded-3xl w-full max-w-xl mx-4 shadow-2xl z-10">

      
      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-3xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          All Payments
        </h2>
        <button onClick={() => setViewpaymentModal(false)}>
          <FaTimes />
        </button>
      </div>


      <div className="bg-white p-4 rounded-lg shadow">
            <div className="overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead className="bg-sky-600 text-white">
                  <tr>
                    <th className="px-4 py-3 text-center">SL No</th>
                    <th className="px-4 py-3 text-center">Payment terms  </th>
                    <th className="px-4 py-3 text-center">No.of days  </th>
                    <th className="px-4 py-3 text-center">Action</th>
                  </tr>
                </thead>

            
                 
                   <tbody>
                      {paymentTerm.length > 0 ? (
                        paymentTerm.map((item, index) => (
                          <tr key={item.id} className="border-b hover:bg-gray-50">
                            <td className="px-4 py-3 text-center">
                              {index + 1}
                            </td>

                            <td className="px-4 py-3 text-center">
                              {item.payment_term_duration} {item.payment_term_type}
                            </td>

                            <td className="px-4 py-3 text-center">
                              {item.days }
                            </td>

                            <td className="px-4 py-3 text-center">
                            <div className="flex justify-center items-center gap-4">
                              
                              <button
                                className="text-sky-600 hover:text-sky-700 transition"
                                title="Edit"
                                  onClick={() => handleEdit(item)}

                              >
                                <FaEdit size={18} />
                              </button>

                              <button
                                className="text-red-500 hover:text-red-700 transition"
                                title="Delete"
                                 onClick={() => handleDelete(item.id)}
                              >
                                <FaTrash size={18} />
                              </button>

                            </div>
                          </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan="4" className="text-center py-4 text-gray-500">
                            No payment terms found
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
{editModal && (
  <div className="fixed inset-0 z-50 flex items-center justify-center">

    <div
      className="absolute inset-0 bg-black/70 backdrop-blur-sm"
      onClick={() => setEditModal(false)}
    />

    <div className="relative bg-white rounded-3xl w-full max-w-xl mx-4 shadow-2xl z-10">

      <div className="bg-sky-600 text-white px-6 py-4 rounded-t-3xl flex justify-between items-center">
        <h2 className="text-lg font-semibold">
          Edit Payment Term
        </h2>
        <button onClick={() => setEditModal(false)}>
          <FaTimes />
        </button>
      </div>

      <form 
      onSubmit={handleUpdate} 
      className="p-8 space-y-6">

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Duration
            </label>
            <input
              type="number"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 
                         focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-black mb-2">
              Term Type
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full border border-gray-300 rounded-xl p-3 
                         focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              <option value="">Select</option>
              <option value="Month">Month</option>
              <option value="Year">Year</option>
            </select>
          </div>

        </div>

        <button
          type="submit"
          className="w-full bg-sky-600 text-white py-3 rounded-xl 
                     hover:bg-sky-700 transition font-semibold shadow-md"
        >
          Update Payment Term
        </button>

      </form>

    </div>
  </div>
)}
</div>
  );
}