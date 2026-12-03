import React, { useEffect, useState } from 'react'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'

export default function StaffRecuBillHistory({isOpen, onClose, onSelect}) {
    const id = onSelect?.id
    const token = localStorage.getItem('token')

    const [recurringBill, setRecurringBill] = useState(null)
    const [history, setHistory] = useState([])

    const fetchSingleRecurringBills = async() => {
        if(!id)
            return null

        try {
            const res = await axios.get(`${config.baseurl}get_single_recurring_bill/${id}/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                setRecurringBill(res.data.data)
            }else{
                toast.error('Failed to fetch Recurring Bill')
            }
        }catch(error){
            console.error('Error fetching the Recurring Bill data:', error)
            toast.error('Error while fetching Recurring Bills data')
        }
    }

    useEffect(() => {
        fetchSingleRecurringBills()
    },[id])
    console.log('SingleRecurringBill', recurringBill)

    const formatDateTime = (date) => {
        const dateTime = new Date(date);
        return `${dateTime.toLocaleDateString("en-GB")} • ${dateTime.toLocaleTimeString(
            "en-GB",
            {
                hour: "2-digit",
                minute: "2-digit",
                hour12: true,
            }
        )}`;
    };

    const fetchRecurringBillHistory = async() => {
        if(!id)
            return null

        try{
            const res = await axios.get(`${config.baseurl}get_recurring_bill_history/${id}/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                setHistory(res.data.data)
            }else{
                toast.error('Failed to fetch Recurring Bill History')
            }
        }catch(error){
            console.error('Failed to fetch history:', error)
            toast.error('Failed to fetch history')
        }
    }

    useEffect(() => {
        fetchRecurringBillHistory()
    },[id])
    console.log('Recurring Bill History', history)

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-3'>
        <div className='w-full max-w-3xl md:max-w-5xl bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden'>
            <div className='flex justify-between items-center px-6 py-4 border-b'>
                <h2 className='text-lg font-semibold'>Staff Recurring Bill History</h2>
                <button
                    onClick={onClose}
                    className='text-red-500 hover:text-red-600 text-2xl'
                >
                    &times;
                </button>
            </div>

            <div className="flex-1 bg-white">
                <div className="overflow-x-auto w-full">

                    {/* Header */}
                    <div className="grid grid-cols-4 min-w-125 px-3 md:px-6 py-2 md:py-3 text-[10px] md:text-xs font-semibold uppercase border-b bg-gray-50 text-gray-600">
                        <div className="text-center whitespace-nowrap">Sl No</div>
                        <div className="text-center whitespace-nowrap">Date</div>
                        <div className="text-center whitespace-nowrap">Done By</div>
                        <div className="text-center whitespace-nowrap">Action</div>
                    </div>

                    {/* Rows */}
                    {history.length > 0 ? (
                        history.map((item, index) => (
                            <div
                                key={index}
                                className="grid grid-cols-4 min-w-125 items-center min-h-10 px-3 md:px-6 py-2 border-b text-[10px] md:text-sm"
                            >
                                <div className="text-center whitespace-nowrap">
                                    {index + 1}
                                </div>

                                <div className="text-center whitespace-nowrap">
                                    {formatDateTime(item.created_at)}
                                </div>

                                <div className="text-center whitespace-nowrap">
                                    {item.user_name || "-"}
                                </div>

                                <div className="text-center whitespace-nowrap font-medium">
                                    {item.action}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-4 text-center text-gray-500 min-w-125">
                            No history available
                        </div>
                    )}
                </div>
            </div>
        </div>
    </div>
  )
}
