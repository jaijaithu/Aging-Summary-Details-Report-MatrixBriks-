import { useState, useEffect } from "react";
import { FaUsers, FaBuilding, FaUserCheck } from "react-icons/fa";
import TopNavbar from "../Topnavbar";
import DistributorSidebar from "./Distributor_sidebar";

import axios from "axios";
import config from "../../utils/config";

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
 

  return (
    <div className="h-screen flex flex-col">
      <TopNavbar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className="flex flex-1 pt-16 overflow-hidden">
        <DistributorSidebar open={sidebarOpen} setOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-6 bg-gray-100">
          <h1 className="text-3xl font-bold text-sky-900 mb-8 text-center">Welcome Distributor...</h1>

        
          
        </main>
      </div>
    </div>
  );
}
