import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function CPMSREmailModal({isOpen, report, onClose}) {

    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [paymentMadeSummary, setPaymentMadeSummary] = useState([])
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    const fetchPaymentMadeSummaryReport = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_payment_made/`,{
          headers:{
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })
        console.log('Payment Made Res:', res.data)

        if(res.status === 200){
          setPaymentMadeSummary(res.data.data)
        }else{
          toast.error('No Data acailable in payment made summary')
        }
      }catch(error){
        console.error('Error while fetching the payment made summary:',error)
        toast.error('Failed to fetch the payment Made summary')
      }
    }

    useEffect(() => {
        fetchPaymentMadeSummaryReport()
    },[])

    const getPaymentMethod = (item) => {
        const payment_methods = String(item.payment_method || '').toLowerCase();

        const standardMethods = ['upi','cash','cheque','bank']
        if (standardMethods.includes(payment_methods)){
            return payment_methods.toUpperCase()
        }
        if (/^\d+$/.test(payment_methods) ||  payment_methods.startsWith('bank_')){
            return item.payment_method_name || item.payment_method || '-';
        }

        return item.payment_method || item.payment_method_name || '-';
    };

    const totalAmount = report.reduce((sum, item) => sum + Number(item.total_amount || 0), 0)
    const totalPaidAmount = report.reduce((sum, item) => sum + Number(item.total_paid_amount || 0), 0)
    const totalBalanceAmount = report.reduce((sum, item) => sum + Number(item.total_balance || 0), 0)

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
            doc.text('Payment Made Summary Report', 105, 15, { align: 'center' });

            doc.setFontSize(10);
            doc.setFont("helvetica", "normal");
            doc.text(`Generated on: ${formatDate(new Date())}`, 105, 22, {
                align: "center",
            });


            // ================= TABLE DATA =================
            const tableData = report.map((item, index) => ([
                index + 1,
                formatDate(item.date),
                cleanText(item.vendor_name),
                cleanText(item.payment_made_number),
                cleanText(getPaymentMethod(item)),
                cleanText(item.total_amount),
                cleanText(item.total_paid_amount),
                cleanText(item.total_balance),
                cleanText(item.status),
            ]));

            // ================= TABLE (PURE BLACK & WHITE) =================
            autoTable(doc, {
                startY: 30,

                head: [[
                'Sl No',
                'Date',
                'Vendor Name',
                'Payment Number',
                'Payment Method',
                'Total Amount Paid',
                'Total Payment Paid',
                'Balance Amount',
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
                0: { cellWidth: 10, halign: 'center' },
                1: { cellWidth: 20, halign: 'center' },
                2: { cellWidth: 35 },
                3: { cellWidth: 25 },
                3: { cellWidth: 24 },
                4: { cellWidth: 22, halign: 'right' },
                5: { cellWidth: 22, halign: 'right' },
                6: { cellWidth: 22, halign: 'right' },
                7: { cellWidth: 22, halign: 'right' },
                8: { cellWidth: 18, halign: 'center' },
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

            // ================= Summary =================
            const finaly = doc.lastAutoTable.finalY + 10;

            doc.setFontSize(11)
            doc.setFont('helvetica', 'bold')

            doc.text(`Total Amount: ${Number(totalAmount || 0).toLocaleString()}`, 14, finaly)
            doc.text(`Total Payment Paid: ${Number(totalPaidAmount || 0).toLocaleString()}`, 14, finaly + 7)
            doc.text(`Balance Amount: ${Number(totalBalanceAmount || 0).toLocaleString()}`, 14, finaly + 14)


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
            const pdfBlob = await handlePdf()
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
            formData.append('subject', 'Company Payment Made Summary Report')
            formData.append('description', description)
            formData.append('file', pdfFile)

            const res = await axios.post(`${config.baseurl}share_email/`, formData, {
                headers:{
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Email Res:', res.data)

            toast.success('Company Payment Made Summary Report shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        }catch(error){
            console.error('Error while sharing Company Payment Made Summary Report:', error.response?.data || error.message)
            toast.error('Failed to share Company Payment Made Summary Report')
        }
    }

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50'>
        <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Payment Made Summary Report</h3>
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
