import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function CDNREmailModal({isOpen, onClose, filtered}) {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [debitNote, setDebitNote] = useState([])
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    const fetchDebitNote = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_debit_note/`,{
          headers:{
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })
        console.log('Payment Made Res:', res.data)

        if(res.status === 200){
          setDebitNote(res.data.data)
        }else{
          toast.error('No Data acailable in Debit Note Report')
        }
      }catch(error){
        console.error('Error while fetching the Debit Note Report:',error)
        toast.error('Failed to fetch the Debit Note Report')
      }
    }

    const uniqueVendorCount = new Set(filtered.map(item => item.vendor_details?.id)).size
    const totalAmount = filtered.reduce((sum, item) => sum + Number(item.grand_total || 0), 0)
    const totalPaidAmount = filtered.reduce((sum, item) => sum + Number(item.paid_amount || 0), 0)
    const totalBalanceAmount = filtered.reduce((sum, item) => sum + Number(item.balance_amount || 0), 0)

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

        // Header
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Debit Note Report', 105, 15, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(
          `Generated on: ${formatDate(new Date())}`,
          105,
          22,
          { align: 'center' }
        );

        // Table Data
        const tableData = filtered.map((item, index) => [
          index + 1,
          formatDate(item.created_at),
          cleanText(
            `${item.vendor_details?.first_name || ''} ${
              item.vendor_details?.last_name || ''
            }`
          ),
          formatDate(item.debitnote_date),
          cleanText(item.debitnote_number),
          Number(item.grand_total || 0).toLocaleString(),
          Number(item.balance_amount || 0).toLocaleString(),
          cleanText(item.status),
        ]);

        autoTable(doc, {
          startY: 30,

          head: [[
            'Sl No',
            'Date',
            'Vendor Name',
            'Debit Note Date',
            'Debit Note Number',
            'Debit Note Amount',
            'Balance Amount',
            'Status',
          ]],

          body: tableData,

          styles: {
            font: 'helvetica',
            fontSize: 8,
            cellPadding: 2,
            overflow: 'linebreak',
            valign: 'middle',
          },

          headStyles: {
            fontStyle: 'bold',
            halign: 'center',
          },

          columnStyles: {
            0: { cellWidth: 12, halign: 'center' },
            1: { cellWidth: 22, halign: 'center' },
            2: { cellWidth: 40 },
            3: { cellWidth: 22, halign: 'center' },
            4: { cellWidth: 28 },
            5: { cellWidth: 25, halign: 'right' },
            6: { cellWidth: 25, halign: 'right' },
            7: { cellWidth: 20, halign: 'center' },
          },

          didDrawPage: function (data) {
            const pageCount = doc.internal.getNumberOfPages();

            doc.setFontSize(10);
            doc.text(
              `Page ${data.pageNumber}`,
              105,
              290,
              { align: 'center' }
            );
          },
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
          `Total Vendors: ${uniqueVendorCount}`,
          14,
          finalY + 10
        );

        doc.text(
          `Total Amount: ${Number(totalAmount || 0).toLocaleString()}`,
          14,
          finalY + 18
        );

        doc.text(
          `Total Balance Amount: ${Number(
          totalBalanceAmount || 0
        ).toLocaleString()}`,
        14,
        finalY + 26
      );

      return doc.output('blob');

    } catch (error) {
      console.error('PDF Error:', error);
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
          'Company Debit Note Report.pdf',
          {
            type:'application/pdf'
          }
        )

        const formData = new FormData()
        const emails = emailIds.split(',').map(email => email.trim()).filter(email => email)
        emails.forEach((email) => formData.append('emails', email))
        formData.append('subject', 'Company Debit Note Report')
        formData.append('description', description)
        formData.append('file', pdfFile)

        const res = await axios.post(`${config.baseurl}share_email/`, formData, {
          headers:{
            'Authorization':`Token ${token}`
          }
        })
        console.log('Email Res:', res.data)

        toast.success('Staff Payment Made Summary Report shared successfully via Email')
        onClose()
        setEmailIds('')
        setDescription('')
      }catch(error){
        console.error('Error while sharing Company Debit Note Report:', error.response?.data || error.message)
        toast.error('Failed to share Company Debit Note Report')
      }
    }

    if(!isOpen)
      return null
    
  return (
    <div className='fixed inset-0 flex items-center justify-center z-50'>
        <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Company Debit Note Report</h3>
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
