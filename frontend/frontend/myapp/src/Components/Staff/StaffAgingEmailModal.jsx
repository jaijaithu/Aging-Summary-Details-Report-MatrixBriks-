import axios from 'axios'
import React, { useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function StaffAgingEmailModal({isOpen, onClose, report}) {
    const token = localStorage.getItem('token')
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");
    
    const handlePdf = () => {
        try{
            const doc = new jsPDF()

            const cleanText = (text) => {
                return String(text || '').replace(/[^\x00-\x7F]/g, '').trim()
            };

            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold')
            doc.text('Staff Aging Summary Report', 105, 15, {align:'center'});

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal')

            const tableData = report.map((item, index) => ([
                index + 1,
                item.customer_name,
                item.zeroTo15.toLocaleString(),
                item.sixteenTo30.toLocaleString(),
                item.thirtyOneTo45.toLocaleString(),
                item.greaterThan45.toLocaleString(),
                item.total.toLocaleString()
            ]))

            autoTable(doc, {
                startY: 30,
                head: [[
                    'Sl.No',
                    'Customer Name',
                    '0-15 Days',
                    '16-30 Days',
                    '31-45 Days',
                    'Greater Than 45',
                    'Total Amount'
                ]],
                body: tableData,
                styles: {
                    font: 'helvetica',
                    fontSize: 9,
                    cellPadding: 2,
                    overflow: 'linebreak',
                    valign:'middle',
                    halign:'center'
                },
                headStyles: {
                    fontStyle: 'bold',
                    halign:'center'
                },
                columnStyles: {
                    0: { cellWidth: 12, halign: 'center' },
                    1: { cellWidth: 40 },
                    2: { cellWidth: 25, halign: 'center' },
                    3: { cellWidth: 25, halign: 'center' },
                    4: { cellWidth: 25, halign: 'center' },
                    5: { cellWidth: 32, halign: 'center' },
                    6: { cellWidth: 30, halign: 'center' }
                },

                didDrawPage:function(data){
                    const pageCount = doc.internal.getNumberOfPages()
                    doc.setFontSize(10)
                    doc.text(`Page ${data.pageNumber} of ${pageCount}`, 105, 290, { align:'center'})
                }
            })

            const finalY = doc.lastAutoTable?.finalY || doc.previousAutoTable?.finalY || 40;

            doc.setFontSize(11)
            doc.setFont('helvetica','bold')
            
            doc.text(`Total Customer: ${totalCustomers}`, 14, finalY + 10)
            doc.text(`Total Amount: ${Number(totalAmount || 0).toLocaleString()}`, 14, finalY + 18)

            return doc.output('blob')
        } catch (error) {
            console.log('PDF Error:', error);
            toast.error('Failed to generate PDF');
        }
    }

    const handleSendEmail = async() => {
        if(!emailIds){
            toast.error('Please enter atleast one email id')
            return
        }

        try{
            const pdfBlob = handlePdf()
            if(!pdfBlob){
                toast.error('PDF Export failed')
                return
            }

            const pdfFile=new File(
                [pdfBlob],
                'Staff Aging Summary Report',
                {type:'application/pdf'}
            )

            const formData = new FormData()
            const emails = emailIds.split(',').map((e) => e.trim())
            emails.forEach((email) => formData.append('emails', email));
            formData.append('subject','Staff Aging Summary Report')
            formData.append('description',description)
            formData.append('file',pdfFile)

            const res = await axios.post(`${config.baseurl}share_email/`, formData, {
                headers:{
                    'Content-Type':'multipart/form-data',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Email Res:', res.data)

            toast.success('Staff Aging Summary Report shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        }catch(error){
            console.error('Error while sharing Staff Aging Summary Report:', error.response?.data || error.message)
            toast.error('Failed to share Staff Aging Summary Report')
        }
    }
        
    const totalCustomers = report.length
    const totalAmount = report.reduce((sum, item) => sum + Number(item.total || 0), 0)

    if(!isOpen)
        return null
    
    return (
        <div className='fixed inset-0 flex items-center justify-center z-50'>
            <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
                <div className='flex justify-between items-center mb-4'>
                    <h3 className='text-xl font-bold'>Share Staff Aging Summary Report</h3>
                    <button
                        onClick={onClose}
                        className='text-3xl text-red-600 hover:text-red-700'
                    >
                        &times;
                    </button>
                </div>

                <div className='space-y-3'>
                    <div>
                        <label className="text-lg font-semibold">Email</label>
                        <input 
                            type="email"
                            className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
                            placeholder="Enter Email" 
                            value={emailIds}
                            onChange={(e) => setEmailIds(e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="text-lg font-semibold">Decription</label>
                        <input 
                            type="description"
                            className="w-full border border-slate-300 rounded px-3 py-2 mb-4"
                            placeholder="Add description or message...." 
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                        />
                    </div>
                </div>

                <div className='flex justify-between items-center gap-2'>
                    <button
                        onClick={onClose}
                        className='px-4 py-2 rounded bg-slate-500 hover:bg-slate-600'
                    >
                        Cancel
                    </button>

                    <button
                        onClick={handleSendEmail}
                        className='px-4 py-2 rounded bg-blue-500 hover:bg-blue-600'
                    >
                        Send
                    </button>
                </div>
            </div>
        </div>
  )
}
