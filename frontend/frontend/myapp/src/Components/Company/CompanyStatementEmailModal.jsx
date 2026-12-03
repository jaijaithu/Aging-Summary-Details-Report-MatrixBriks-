import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function CompanyStatementEmailModal({isOpen, upiData, onClose}) {

    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [upi, setUpi] = useState([])
    const [companyDetails, setCompanyDetails] = useState([])
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    const fetchCompanyDetails = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_company_profile/`,{
          headers: {
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })

        if(res.status === 200){
          setCompanyDetails(res.data.data)
        }else{
          toast.error('No Data available in Company Details')
        }
      }catch(error){
        console.error('Error while fetching the Company Details:', error)
        toast.error('Failed to fetch the Company Details')
      }
    }

    const fetchUPI = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_all_company_upi/`,{
          headers: {
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })

        if(res.status === 200){
          setUpi(res.data.data)
        }else{
          toast.error('No Data available in UPI table')
        }
      }catch(error){
        console.error('Error while fetching the UPI data:', error)
        toast.error('Failed to fetch the upi data')
      }
    }

    useEffect(() => {
      fetchUPI()
      fetchCompanyDetails()
    },[])

    const totalAmount = upiData.reduce((sum,item) => sum + Number(item.amount || 0),0)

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
        doc.text('UPI Transaction Statement', 105, 15, { align: 'center' });

        // ================= COMPANY DETAILS =================
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');

        doc.text('From:', 14, 30);
        doc.text(cleanText(companyDetails?.company_name), 14, 38);
        doc.text(cleanText(companyDetails?.address), 14, 46);
        doc.text(
            cleanText(
            `${companyDetails?.city || ''}, ${companyDetails?.state || ''} - ${companyDetails?.pincode || ''}`
            ),
            14,
            54
        );

        // ================= TOTAL =================
        doc.setFont('helvetica', 'bold');
        doc.text(
            `Total Amount: INR ${Number(totalAmount || 0).toLocaleString()}`,
            140,
            38
        );

        // ================= TABLE DATA =================
        const tableData = upiData.map((item, index) => ([
            index + 1,
            formatDate(item.date),
            cleanText(item.type),
            cleanText(item.party_name),
            `${Number(item.amount || 0).toLocaleString()}`
        ]));

        // ================= TABLE (PURE BLACK & WHITE) =================
        autoTable(doc, {
            startY: 65,

            head: [[
            'Sl No',
            'Date',
            'Type',
            'Party Name',
            'Amount'
            ]],

            body: tableData,

            styles: {
            font: 'helvetica',
            fontSize: 10,
            cellPadding: 3,
            overflow: 'linebreak'
            },

            headStyles: {
            fontStyle: 'bold'
            },

            columnStyles: {
            0: { cellWidth: 15, halign: 'center' },
            1: { cellWidth: 25, halign: 'center' },
            2: { cellWidth: 30 },
            3: { cellWidth: 70 },
            4: { cellWidth: 35, halign: 'right' }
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

            return doc.output('blob');

        } catch (error) {
            console.log('PDF Error:', error);
            toast.error('Failed to generate PDF');
        }
    };

    const handleSendEmail = async () => {
        if (!emailIds) {
            toast.error('Please enter atleast one email id');
            return;
        }

        try {

            // Generate PDF Blob
            const pdfBlob = await handlePdf();

            if (!pdfBlob) {
                toast.error('PDF Export failed');
                return;
            }

            console.log('Blob:', pdfBlob);
            console.log('Blob Type:', pdfBlob.type);
            console.log('Blob Size:', pdfBlob.size);

            // Create PDF File
            const pdfFile = new File(
                [pdfBlob],
                'UPI_Transaction_Statement.pdf',
                {
                    type: 'application/pdf'
                }
            );

            const formData = new FormData();

            const emails = emailIds.split(',').map(email => email.trim()).filter(email => email);

            emails.forEach(email => {
                formData.append('emails', email);
            });

            formData.append(
                'subject',
                'Company UPI Transaction Statement'
            );

            formData.append(
                'description',
                description || ''
            );

            formData.append(
                'file',
                pdfFile
            );

            const res = await axios.post(
                `${config.baseurl}share_email/`,
                formData,
                {
                    headers: {
                        Authorization: `Token ${token}`
                    }
                }
            );

            console.log('Email Res:', res.data);

            toast.success(
                'UPI Transaction Statement shared successfully via Email'
            );

            setEmailIds('');
            setDescription('');
            onClose();

        } catch (error) {
            console.error(
                'Error while sharing upi transaction statement:',
                error.response?.data || error.message
            );

            toast.error(
                'Failed to share upi transaction statement'
            );
        }
    };

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50'>
        <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Company UPI Transaction Statement</h3>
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
