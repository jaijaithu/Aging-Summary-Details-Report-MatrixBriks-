import React, { useState } from 'react'
import { toast } from 'react-toastify'

export default function StaffAgingDetailsWhatsapp({isOpen, onClose, report}) {
    
    const [phone, setPhone] = useState('')
    const [message, setMessage] = useState('')
    console.log('report', report)

    const handleShare = () => {
        if (!phone.trim()) {
            toast.error("Please enter phone number")
            return
        }

        // WhatsApp URL
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
        window.open(url, "_blank")
    }

    if (!isOpen) 
        return null

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="bg-white w-full max-w-3xl rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex justify-between items-center px-5 py-4 border-b">
          <h3 className="text-xl font-semibold">
            Share via WhatsApp
          </h3>
          <button
            onClick={onClose}
            className="text-red-500 hover:text-red-600 text-3xl"
          >
            &times;
          </button>
        </div>

        {/* Body */}
        <div className="p-5 space-y-4">
          {/* Phone Input */}
          <div>
            <label className="font-medium">Phone Number</label>
            <input
              type="text"
              placeholder="Enter Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full mt-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>

          {/* Message Box */}
          <div>
            <label className="font-medium">Message</label>
            <textarea
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full mt-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t flex justify-end gap-2">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border hover:bg-slate-100"
          >
            Cancel
          </button>

          <button
            onClick={handleShare}
            className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Send via WhatsApp
          </button>
        </div>
      </div>
    </div>
  )
}
