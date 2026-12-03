import axios from 'axios';
import React, { useState } from 'react'
import { toast } from 'react-toastify';
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function StaffAgingDetailsEmail({isOpen, onClose, report}) {
    const token = localStorage.getItem('token')
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");
    
    const totalCustomers = new Set(report.map((item) => item.customer_id).filter(Boolean)).size
    const totalAmount = report.reduce((sum, item) => sum + Number(item.amount || 0), 0)
    const totalBalanceAmount = report.reduce((sum, item) => sum + Number(item.balance_amount || item.balance_amount || 0),0)  

    const handlePdf = () => {
        try{
            const doc = new jsPDF()

            doc.setFontSize(18);
            doc.setFont('helvetica', 'bold')
            doc.text('Staff Aging Details Report', 105, 15, {align:'center'});

            doc.setFontSize(10);
            doc.setFont('helvetica', 'normal')

            const tableData = report.map((item, index) => ([
                index + 1,
                item. date ? new Date(item.date).toLocaleDateString('en-GB') : '',
                item.transaction_no || '',
                item.status || '',
                item.customer_name || '',
                item.age || '',
                Number(item.amount || 0).toLocaleString(),
                Number(item.balance_amount || 0).toLocaleString(),
            ]))

            autoTable(doc, {
                startY: 30,
                head: [[
                    'Sl.No',
                    'Date',
                    'Tranaction Number',
                    'Status',
                    'Customer Name',
                    'Age',
                    'Amount',
                    'Balance Amount'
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
                    1: { cellWidth: 25, halign: 'center' },
                    2: { cellWidth: 30, halign: 'center' },
                    3: { cellWidth: 20, halign: 'center' },
                    4: { cellWidth: 35, halign: 'center' },
                    5: { cellWidth: 15, halign: 'center' },
                    6: { cellWidth: 25, halign: 'center' },
                    7: { cellWidth: 30, halign: 'center' },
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
            doc.text(`Total Balance Amount: ${Number(totalBalanceAmount || 0).toLocaleString()}`, 14, finalY + 26)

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
                'Staff Aging Details Report.pdf',
                {type:'application/pdf'}
            )

            const formData = new FormData()
            const emails = emailIds.split(',').map((e) => e.trim())
            emails.forEach((email) => formData.append('emails', email));
            formData.append('subject','Staff Aging Details Report')
            formData.append('description',description)
            formData.append('file',pdfFile)

            const res = await axios.post(`${config.baseurl}share_email/`, formData, {
                headers:{
                    'Content-Type':'multipart/form-data',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Email Res:', res.data)

            toast.success('Staff Aging Details Report shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        }catch(error){
            console.error('Error while sharing Staff Aging Details Report:', error.response?.data || error.message)
            toast.error('Failed to share Staff Aging Details Report')
        }
    }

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
