import React, { useState } from 'react'
import { toast } from 'react-toastify'

export default function StaffInvoiceWhatsAppModal({isOpen, onClose, onSelect}) {
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState(
    `Check this invoice template:\n\n${onSelect?.name || ''}`
  )

  const handleShare = () => {
    if(!phone.trim()){
      toast.error('Please enter phone number')
      return
    }

    const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
    window.open(url,'_blank')
  }

  if(!isOpen)
    return null

  return (
    <div className='fixed inset-0 bg-black/40 flex items-center justify-center z-50'>
      <div className='bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden'>
        <div className='flex justify-between items-center pa-5 py-4 border-b'>
          <h3 className='text-lg font-semibold'>Share Via WhatsApp</h3>
          <button
            onClick={onClose}
            className='text-red-500 hover:text-red-600 text-3xl'
          >
            $times;
          </button>
        </div>

        <div className='p-5 space-y-4'>
          <div>
            <label className="text-sm">Phone Number</label>
            <input 
              type="text"
              className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
              placeholder="Enter Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
          </div>

          <div>
            <label className="text-sm">Message</label>
            <textarea 
              rows={4}
              className="w-full mt-1 border rounded-lg px-3 py-2 text-sm"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
            />
          </div>
        </div>

        <div className='p-4 border-t flex justify-end gap-2'>
          <button
            onClick={onClose}
            className='px-4 py-2 text-sm rounded-lg border hover:bg-slate-100'
          >
            Cancel
          </button>

          <button
            onClick={handleShare}
            className="px-4 py-2 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            Send
          </button>
        </div>
      </div>
    </div>
  )
}
