import axios from 'axios';
import React, { useEffect, useState } from 'react'
import config from '../../utils/config';
import { toast } from 'react-toastify';
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";

export default function SPODREmailModal({isOpen, report, onClose}) {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [purchaseOrder, setPurchaseOrder] = useState([])
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    const fetchPurchaseOrderReport = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_purchase_order/`,{
          headers:{
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })
        console.log('Purchase Order Res:', res.data)

        if(res.status === 200){
          setPurchaseOrder(res.data.data)
        }else{
          toast.error('No Data available in Purchase Order Details')
        }
      }catch(error){
        console.error('Error while fetching the Purchase Order Details:',error)
        toast.error('Failed to fetch the Purchase Order Details')
      }
    }

    useEffect(() => {
        fetchPurchaseOrderReport()
    },[])

  const handlePdf = async () => {
    try {
      const doc = new jsPDF();

      const cleanText = (text) => {
        return String(text || '')
          .replace(/[^\x00-\x7F]/g, '')
          .trim();
      };

      const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('en-GB') : '-';
      };

      // ================= HEADER =================
      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold');
      doc.text('Staff Purchase Order Report', 105, 15, { align: 'center' });

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(`Generated on: ${formatDate(new Date())}`, 105, 22, {
        align: "center",
      });
      // ================= TABLE DATA =================
      const tableData = report.map((item, index) => ([
        index + 1,
        formatDate(item.po_date),
        formatDate(item.end_date),
        cleanText(item.po_number),
        cleanText(item.customer_name),
        cleanText(item.total_amount),
        cleanText(item.status),
      ]));

      // ================= TABLE (PURE BLACK & WHITE) =================
      autoTable(doc, {
        startY: 30,

        head: [[
          'Sl No',
          'Date',
          'Due Date',
          'Purchase Order Number',
          'Customer Name',
          'Total Amount',
          'Status',
        ]],

        body: tableData,

        styles: {
          font: 'helvetica',
          fontSize: 9,
          cellPadding: 2,
          overflow: 'linebreak',
          valign:'middle'
        },

        headStyles: {
          fontStyle: 'bold',
          halign:'center'
        },

        columnStyles: {
          0: { cellWidth: 12, halign: 'center' },
          1: { cellWidth: 22, halign: 'center' },
          2: { cellWidth: 38 },
          3: { cellWidth: 28 },
          3: { cellWidth: 28 },
          4: { cellWidth: 22, halign: 'right' },
          5: { cellWidth: 22, halign: 'right' },
          6: { cellWidth: 22, halign: 'right' },
          7: { cellWidth: 22, halign: 'right' },
        },

        didDrawPage: function (data) {
          const pageCount = doc.internal.getNumberOfPages();
          doc.setFontSize(10);
          doc.text(
            `Page ${data.pageNumber} of ${pageCount}`,
            105,
            290,
            { align: 'center' }
          );
        }
      });

        // Get table ending position safely
        const finalY =
          doc.lastAutoTable?.finalY ||
          doc.previousAutoTable?.finalY ||
          40;

        // Summary
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');

        doc.text(
          `Total Purchase Order Count: ${uniquePOCount}`,
          14,
          finalY + 10
        );

        doc.text(
          `Total Amount: ${Number(totalAmount || 0).toLocaleString()}`,
          14,
          finalY + 18
        );

      return doc.output('blob');

    } catch (error) {
      console.log('PDF Error:', error);
      toast.error('Failed to generate PDF');
    }
  };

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

            const pdfFile = new File(
              [pdfBlob],
              'Company Payment Made Report.pdf',
              {
                type:'application/pdf'
              }
            )

            const formData = new FormData()
            const emails = emailIds.split(',').map(email => email.trim()).filter(email => email)
            emails.forEach((email) => formData.append('emails', email))
            formData.append('subject', 'Staff Purchase Order Report')
            formData.append('description', description)
            formData.append('file', pdfFile)

            const res = await axios.post(`${config.baseurl}share_email/`, formData, {
                headers:{
                    'Content-Type':'multipart/form-data',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Email Res:', res.data)

            toast.success('Purchase Purchase Order Report shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        }catch(error){
            console.error('Error while sharing Purchase Purchase Order Report:', error.response?.data || error.message)
            toast.error('Failed to share Purchase Purchase Order Report')
        }
    }

    const uniquePOCount = new Set(report.map(item => item.id)).size
    const totalAmount = report.reduce((sum, item) => sum + Number(item.grand_total || 0), 0)
    const totalPaidAmount = report.reduce((sum, item) => sum + Number(item.paid_amount || 0), 0)
    const totalBalanceAmount = report.reduce((sum, item) => sum + Number(item.balance_amount || 0), 0)

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50'>
        <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Staff Purchase Order Details Report</h3>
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
