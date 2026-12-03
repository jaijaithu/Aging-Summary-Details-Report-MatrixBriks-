import { FaBars, FaTimes, FaBell } from "react-icons/fa";
import logo from "../assets/logo.png";
import { useEffect, useState } from "react";
import axios from "axios";
import config from "../utils/config";

export default function TopNavbar({ isOpen, onToggle }) {
    const [notificationCount, setNotificationCount] = useState(0);
    const [notifications, setNotifications] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  

 const fetchNotifications = async () => {
    try {
      const res = await axios.get(`${config.baseurl}notifications_list/`, {
        headers: { Authorization: `Token  ${localStorage.getItem("token")}` },
      });
      setNotifications(res.data);
    } catch (err) {
      console.error("Failed to fetch notifications");
    }
  };

  const handleBellClick = () => {
    setShowDropdown(!showDropdown);
    if (!showDropdown) fetchNotifications(); 
  };

   const fetchNotificationCount = async () => {
    try {
      const res = await axios.get(
        `${config.baseurl}unread_notification_count/`,
        {
          headers: {
            Authorization: `Token  ${localStorage.getItem("token")}`,
          },
        }
      );
      setNotificationCount(res.data.count);
    } catch (err) {
      console.error("Notification fetch failed");
    }
  };

  useEffect(() => {
    fetchNotificationCount();
    const interval = setInterval(fetchNotificationCount, 10000);
    return () => clearInterval(interval);
  }, []);

  const markAsRead = async (id) => {
  try {
    await axios.post(
      `${config.baseurl}mark_notification_read/${id}/`,
      {},
      {
        headers: { Authorization: `Token  ${localStorage.getItem("token")}` },
      }
    );

  
    setNotifications((prev) =>
      prev.map((n) =>
        n.id === id ? { ...n, is_read: true } : n
      )
    );

   
    setNotificationCount((prev) => prev - 1);

  } catch (err) {
    console.error("Failed to mark notification as read");
  }
};

  return (
    <header className="h-16 bg-sky-200 text-white flex items-center justify-between px-4 shadow fixed top-0 left-0 right-0 z-50">

   
      <div className="flex items-center gap-3">
        <button className="md:hidden" onClick={onToggle}>
          {isOpen ? <FaTimes size={20} /> : <FaBars size={20} />}
        </button>
        <img src={logo} className="h-8 w-8" alt="logo" />
         <p className="text-2xl  font-bold leading-tight text-black">
            Matrix<span className="text-sky-600">Briks</span>
          </p>
      </div>

  
      <div className="flex items-center gap-4 relative">

        
        <div className="relative cursor-pointer text-sky-800 " onClick={handleBellClick}>
          <FaBell size={20} />

          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] w-4 h-4 flex items-center justify-center rounded-full">
              {notificationCount}
            </span>
          )}

   
          {showDropdown && (
            <div className="absolute right-0 mt-2 w-64 bg-white text-black shadow-lg rounded-lg overflow-hidden z-50">
              <div className="p-2 font-semibold border-b">Notifications</div>
              <div className="max-h-64 overflow-y-auto">
           {notifications
          .filter(n => !n.is_read)
          .map((n) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n.id)}
              className="p-2 border-b hover:bg-gray-100 text-sm cursor-pointer font-medium"
            >
              {n.message}
            </div>
        ))}
        {notifications.filter(n => !n.is_read).length === 0 && (
          <div className="p-2 text-gray-500 text-sm">No new notifications</div>
        )}


              </div>
            </div>
          )}
        </div>

   
       
      </div>
    </header>
  );
}