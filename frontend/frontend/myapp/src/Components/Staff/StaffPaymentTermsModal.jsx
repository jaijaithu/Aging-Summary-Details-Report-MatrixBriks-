import axios from 'axios'
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'

export default function StaffPaymentTermsModal({isOpen, onSelect, onClose}) {
  const token = localStorage.getItem('token')
  const [formData, setFormData] = useState({
    payment_term_type:'',
    payment_term_duration:'',
    days:'',
  })

  const handleChange = (e) => {
    const {name, value} = e.target

    setFormData(prev => {
      const updateData = {
        ...prev,
        [name]:value
      }

      if(updateData.payment_term_type && updateData.payment_term_duration){
        const duration = parseInt(updateData.payment_term_duration)

        if(updateData.payment_term_type === 'Month'){
          updateData.days = duration * 30
        } else if(updateData.payment_term_type === 'Year'){
          updateData.days = duration * 365
        }
      }
      return updateData
    })
  }

  const handleSubmit = async(e) => {
    e.preventDefault()

    if(!formData.payment_term_type){ 
      toast.error('Payment term is required')
      return
    }

    if(!formData.payment_term_duration){ 
      toast.error('Payment term duration is required')
      return
    }

    try {
      const payload = {
        payment_term_type: formData.payment_term_type,
        payment_term_duration: formData.payment_term_duration,
      }

      const res = await axios.post(`${config.baseurl}create_payment_term/`, payload, {
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      toast.success('PaymentTerms created successfully')
      onSelect(res.data)
      onClose()
    }catch(error){
      console.error('Failed to create payment terms:', error)
      const msg = error.response?.data?.error

      if(msg){
        toast.error(msg)
      }else{
        toast.error('Failed to create payment terms')
      }
    }
  }
  
  if(!isOpen)
    return null

  return (
    <div className='fixed inset-0 bg-black/20 z-50 flex justify-center items-center p-3'>
      <div className='bg-white w-full max-w-3xl md:max-w-4xl rounded-2xl shadow-2xl overflow-hidden relative'>
        <div className='flex justify-between items-center bg-sky-200 text-white px-3 py-4'>
          <h2 className='text-xl font-semibold'>Add Payment List</h2>
          <button 
            onClick={onClose}
            className='text-red-500 hover:text-red-600 text-2xl'
          >
            &times;
          </button>
        </div>

        <div className='flex w-full items-center justify-between h-full px-6 py-3'>
          <div className='w-full h-full flex flex-col'>
            <div className='grid grid-cols-2 gap-8'>
              <div className='col-span-2'>
                <label
                  htmlFor="payment_term_type"
                  className='block text-sm font-medium mb-1'
                >
                  Payment Terms Type
                </label>

                <select
                  name="payment_term_type"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={formData.payment_term_type}
                  onChange={handleChange}
                >
                  <option value="" disabled hidden>Select Payment Terms Type</option>
                  <option value="Month">Month</option>
                  <option value="Year">Year</option>
                </select>
              </div>

              <div className='col-span-2'>
                <label
                  htmlFor="payment_term_duration"
                  className='block text-sm font-medium mb-1'
                >Payment Term Duration</label>

                <input
                  type="number"
                  name="payment_term_duration"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={formData.payment_term_duration}
                  onChange={handleChange} 
                />
              </div>

              <div className='col-span-2'>
                <label
                  htmlFor="days"
                  className='block text-sm font-medium mb-1'
                >Days</label>

                <input
                  type="number"
                  name="days"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={formData.days}
                  readOnly 
                />
              </div>
            </div>

            <div className='flex gap-5 mt-10'>
              <button
                className='flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2.5 rounded-xl'
                onClick={handleSubmit}
              >
                Save
              </button>

              <button
                className='flex-1 bg-slate-500 hover:bg-slate-600 text-white py-2.5 rounded-xl'
                onClick={onClose}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
