import axios from 'axios'
import React, { useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'

export default function RepeatDurationModal({isOpen, onSelect, onClose}) {

    const token=localStorage.getItem('token')
    const [formData, setFormData]=useState({
        repeat_duration_type:'',
        repeat_duration_period:'',
        days:'',
    })

    const handleChange = (e) => {
        const {name, value} = e.target

        setFormData(prev => {
            const updateData={
                ...prev,
                [name]:value
            }

            if(updateData.repeat_duration_type && updateData.repeat_duration_period){
                const period=parseInt(updateData.repeat_duration_period)

                if(updateData.repeat_duration_type === 'Month'){
                    updateData.days = period*30
                }else if(updateData.repeat_duration_type === 'Year'){
                    updateData.days = period*365
                }
            }
            return updateData
        })
    }

    const handleSubmit = async(e) => {
        e.preventDefault()

        if(!formData.repeat_duration_type){ 
            toast.error('Repeat Duration Type is required')
            return
        }

        if(!formData.repeat_duration_period){ 
        toast.error('Repeat Duration Period is required')
        return
        }

        try {
            const payload = {
                repeat_duration_type: formData.repeat_duration_type,
                repeat_duration_period: formData.repeat_duration_period,
            }

            const res = await axios.post(`${config.baseurl}create_repeat_duration/`, payload, {
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            toast.success('Repeat Period created successfully')
            onSelect(res.data)
            onClose()
        }catch(error){
          const data = error.response?.data
          const msg = 
            (Array.isArray(data?.error) && data.error[0]) ||
            (Array.isArray(data?.message?.error) && data.message.error[0]) ||
            data?.error ||
            data?.message ||
            'Failed to create repeat duration terms'
            toast.error(msg)
        }
    }

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 bg-black/20 z-50 flex justify-center items-center p-3'>
      <div className='bg-white w-full max-w-3xl md:max-w-4xl rounded-2xl shadow-2xl overflow-hidden relative'>
        <div className='flex justify-between items-center bg-sky-200 text-white px-3 py-4'>
          <h2 className='text-xl font-semibold'>Add Recurring Bill</h2>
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
                  className='block text-sm font-medium mb-1'
                >
                    Repeat Duration Type
                </label>

                <select
                  name="repeat_duration_type"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={formData.repeat_duration_type}
                  onChange={handleChange}
                >
                  <option value="" disabled hidden>Select Recurring Bill Type</option>
                  <option value="Month">Month</option>
                  <option value="Year">Year</option>
                </select>
              </div>

              <div className='col-span-2'>
                <label
                  htmlFor="payment_term_duration"
                  className='block text-sm font-medium mb-1'
                >Repeat Duration Period</label>

                <input
                  type="number"
                  name="repeat_duration_period"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2"
                  value={formData.repeat_duration_period}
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
