import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import { FaPaperPlane, FaTrashAlt } from 'react-icons/fa'

export default function StaffRecuBillComment({isOpen, onSelect, onClose}) {

    const token = localStorage.getItem('token')
    const id = onSelect?.id
    console.log('id',id)

    const [comment, setComment] = useState('')
    const [comments, setComments] = useState([])

    const fetchComments = async() => {
        if(!id)
            return
        try{
            const res = await axios.get(`${config.baseurl}get_recurring_bill_comments/${id}/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                setComments(res.data.data || [])
            }else{
                toast.error('Error occured while fetching comments')
            }
        }catch(error){
            console.error(`Failed to create comments for the recurring bill ${id}:`, error)
            toast.error(`Failed to create comments for recurring bill ${id}`)
        }
    }

    useEffect(() => {
        fetchComments()
    },[])

    const handleDeleteComment = async(id) => {
        try{
            const res = await axios.delete(`${config.baseurl}delete_recurring_bill_comments/${id}/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                toast.success(`Comment with ${id} deleted`)
                fetchComments()
            }else{
                toast.error(`Failed to delete comment with ${id}`)
            }
        }catch(error){
            toast.error(`Failed to delete comment with ${id}`)
            console.error(`Failed to delete comment with ${id}:`,error)
        }
    }

    const formatDateTime = (date) => {
        const dateTime = new Date(date)
        return `${dateTime.toLocaleDateString('en-GB')} • ${dateTime.toLocaleDateString('en-GB',{
            hour:'2-digit',
            minute:'2-digit',
            hour12:true
        })}`
    }

    const handleSubmit = async() => {
        if(!comment.trim())
            return

        try{
            const res = await axios.post(`${config.baseurl}create_recurring_bill_comments/${id}/`,{
                comment: comment,
                recurring_bills: id,
            },{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 201){
                toast.success(`Comments for ${id} created successfully`)
                setComment('')
                fetchComments()
            }else{
                toast.error(`Failed to create comments for ${id}`)
            }
        } catch(error) {
            console.error(`Failed to create comments for ${id}:`, error)
            toast.error(`Failed to create comments for ${id}`)
        }
    }

    console.log('comments', comments)
    if(!isOpen)
        return
  return (
    <div className='fixed inset-0 bg-black/20 flex items-center justify-center z-50'>
        <div className='w-full max-w-3xl h-[80vh] bg-white rounded-2xl shadow-xl flex flex-col overflow-hidden'>
            <div className='flex justify-between items-center px-6 py-4 border-b'>
                <h2 className='text-lg font-semibold text-center'>Staff Recurring Bill Comments</h2>
                <button
                    onClick={onClose}
                    className='text-red-500 hover:text-red-600 text-3xl'
                >
                    &times;
                </button>
            </div>

            <div className='grid grid-cols-4 px-6 py-3 text-xs font-semibold border-b bg-gray-50'>
                <div className='text-left'>Sl No</div>
                <div className='text-left'>Comment</div>
                <div className='text-center'>Created At</div>
                <div className='text-right'>Action</div>
            </div>

            <div className='flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-gray-50'>
                {comments.length > 0 ? (
                    comments.map((item, index) => (
                        <div
                            key={item.id}
                            className='grid grid-cols-4 items-center px-2 py-2'
                        >
                            <div className='text-left'>
                                <p className='text-sm font-semibold'>{index + 1}</p>
                            </div>

                            <div className='text-left'>
                                <p className='text-sm'>{item.comment}</p>
                            </div>

                            <div className='text-center'>
                                <p className='text-xs'>{formatDateTime(item.created_at)}</p>
                            </div>

                            <div className='text-right'>
                                <button
                                    onClick={() => handleDeleteComment(item.id)}
                                    className='text-xs font-medium text-red-500 hover-red-700 transition'
                                >
                                    <FaTrashAlt/>
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    <p className='text-center mt-10'>
                        No Comments Found
                    </p>
                )}
            </div>

            <div className='border-t p-4 bg-white'>
                <div className='flex items-center gap-3 border rounded-lg px-3 py-2 shadow-sm'>
                    <input 
                        type="text"
                        className="flex-1 outline-none text-sm"
                        placeholder="Write a comment..." 
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                    />

                    <button
                        onClick={handleSubmit}
                        className='bg-blue-600 text-white px-4 py-1.5 rounded-md text-sm hover:bg-blue-700 transition'
                    >
                        <FaPaperPlane/>
                    </button>
                </div>
            </div>
        </div>
    </div>
  )
}
