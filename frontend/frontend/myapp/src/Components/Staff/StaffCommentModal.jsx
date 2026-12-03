import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'

export default function StaffCommentModal({isOpen, onSelect, onClose}) {

    const token = localStorage.getItem('token')
    const id = onSelect?.id

    const [commentText, setCommentText] = useState('')
    const [comments, setComments] = useState([])
    const [loading, setLoading] = useState(false);
     
    const fetchComments = async () => {
        if(!id)
            return
        setLoading(true)

        try {
            const res = await axios.get(`${config.baseurl}get_all_comments/${id}/`, {
                headers: {
                    'Content-Type':'application/json',
                    'Authorization': `Token ${token}` 
                }
            })
            if(res.status === 200){
                setComments(res.data.data || [])
            }else{
                toast.error('Error occured while fetching comments')
            }
        } catch {
            console.error('Failed to fetch comments:',error)
            toast.error("Error occured while fetching comments")
        }finally{
            setLoading(false)
        }
    }

    useEffect(() => {
       fetchComments()
    }, [id])

    const handleSubmit = async () => {
        if (!commentText.trim()) 
            return

        try {
            const res = await axios.post(`${config.baseurl}create_comments/${id}/`,
                { 
                    comment: commentText,
                    price_list: id,
                },
                {
                    headers: {
                        'Content-Type':'application/json',
                        'Authorization': `Token ${token}` 
                    }
                }
            )

            if(res.status === 201){
                toast.success(`Comments for ${id} Created Successfully`)
                setCommentText('')
                fetchComments()
            }else{
                toast.error(`Failed to create comments for ${id}`)
            }
        } catch {
            console.error(`Failed to create comments for ${id}:`, error)
            toast.error(`Failed to create comments for ${id}`)
        }
    }

    const handleDeleteComment = async (commentId) => {
        try {
            const res = await axios.delete(`${config.baseurl}delete_price_list_comments/${commentId}/`, {
                headers: {
                    'Content-Type':'application/json',
                    'Authorization': `Token ${token}` 
                }
            })

            if(res.status === 200){
                toast.success(`Comment with ${id} deleted`)
                fetchComments()
            }
        } catch {
            toast.error(`Failed to delete comment with ${id}`)
            console.error(`Failed to delete comment with ${id}:`,error)
        }
    }

    const formatDateTime = (date) => {
        const dateTime = new Date(date)
        return `${dateTime.toLocaleDateString('en-GB')} • ${dateTime.toLocaleTimeString('gn-GB',{
            hour:'2-digit',
            minute:'2-digit',
            hour12:true
        })}`
    }

    if (!isOpen) return null

    return (
        <div className="fixed inset-0 bg-black/20 flex items-center justify-center z-50">

            <div className="w-full max-w-3xl h-[80vh] rounded-2xl bg-white shadow-xl flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex justify-between items-center px-6 py-4 border-b">
                    <h2 className="text-lg font-semibold">
                        Comments
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-red-500 hover:text-red-600 text-3xl"
                    >
                        &times;
                    </button>
                </div>

                {/* Header */}
                <div className="grid grid-cols-4 px-6 py-3 text-xs font-semibold text-gray-500 border-b bg-gray-50">
                    <div className="text-left">Sl No</div>
                    <div className="text-left">Comment</div>
                    <div className="text-center">Created At</div>
                    <div className="text-right">Action</div>
                </div>

                {/* Comments List */}
                <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3 bg-gray-50">
                    {loading ? (
                        <p className="text-center text-gray-500 mt-10">
                            Loading...
                        </p>
                    ) : comments.length > 0 ? (
                        comments.map((item, index) => (
                            <div
                                key={item.id}
                                className="grid grid-cols-4 items-center px-2 py-2"
                            >
                                {/* Sl No */}
                                <div className="text-left">
                                    <p className="text-sm font-semibold text-gray-800">
                                        {index + 1}
                                    </p>
                                </div>

                                {/* Comment */}
                                <div className="text-left">
                                    <p className="text-sm text-gray-800">
                                        {item.comment}
                                    </p>
                                </div>

                                {/* Date */}
                                <div className="text-center">
                                    <p className="text-xs text-gray-500">
                                        {formatDateTime(item.created_at)}
                                    </p>
                                </div>

                                {/* Action */}
                                <div className="text-right">
                                    <button
                                        onClick={() => handleDeleteComment(item.id)}
                                        className="text-xs font-medium text-red-500 hover:text-red-700 hover:underline transition"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        ))
                    ) : (
                        <p className="text-center text-gray-400 mt-10">
                            No comments found
                        </p>
                    )}
                </div>

                {/* Floating Input */}
                <div className="p-4 border-t bg-white">
                    <div className="flex items-center gap-3 bg-white border rounded-lg shadow px-3 py-2">

                        <input
                            type="text"
                            value={commentText}
                            onChange={(e) => setCommentText(e.target.value)}
                            placeholder="Write a comment..."
                            className="flex-1 outline-none text-sm"
                        />

                        <button
                            onClick={handleSubmit}
                            className="bg-blue-600 text-white px-4 py-1.5 rounded-md hover:bg-blue-700 transition text-sm"
                        >
                            Send
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}