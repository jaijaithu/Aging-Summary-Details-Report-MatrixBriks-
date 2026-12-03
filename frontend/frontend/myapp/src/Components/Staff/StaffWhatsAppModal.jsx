import React, { useState } from 'react'
import { toast } from 'react-toastify'


export default function StaffWhatsAppModal({isOpen, onSelect, onClose}) {

    const [phone, setPhone] = useState('')
    const [message, setMessage] = useState(
        `Check this price overview:\n\n${onSelect?.name || ''}`
    )

    if (!isOpen) return null

    const handleShare = () => {
        if (!phone.trim()) {
            toast.error("Please enter phone number")
            return
        }

        // WhatsApp URL
        const url = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
        window.open(url, "_blank")
    }

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

            <div className="bg-white w-full max-w-md rounded-2xl shadow-2xl overflow-hidden">

                {/* Header */}
                <div className="flex justify-between items-center px-5 py-4 border-b">
                    <h3 className="text-lg font-semibold text-slate-800">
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
                        <label className="text-sm text-slate-600">
                            Phone Number
                        </label>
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
                        <label className="text-sm text-slate-600">
                            Message
                        </label>
                        <textarea
                            rows={4}
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            className="w-full mt-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                        />
                    </div>

                    {/* Preview */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 text-sm text-slate-700">
                        <p className="font-medium text-green-700 mb-1">
                            Preview
                        </p>
                        <p className="whitespace-pre-line">{message}</p>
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