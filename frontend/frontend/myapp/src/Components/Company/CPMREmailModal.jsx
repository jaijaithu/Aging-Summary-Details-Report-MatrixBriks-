import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";

export default function CPMREmailModal({isOpen, onClose}) {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [paymentMadeTransactions, setPaymentMadeTransactions] = useState([])
    const [vendors, setVendors] = useState([])
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    const fetchPaymentMadeReport = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_payment_made_transaction/`,{
          headers:{
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })
        console.log('Payment Made Transaction Res:', res.data)

        if(res.status === 200){
          setPaymentMadeTransactions(res.data.data)
        }else{
          toast.error('No Data acailable in payment made summary')
        }
      }catch(error){
        console.error('Error while fetching the payment made summary:',error)
        toast.error('Failed to fetch the payment Made summary')
      }
    }

    const fetchVendors = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_all_vendors/`,{
          headers:{
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })
        console.log('Vendor Res:', res.data)

        if(res.status === 200){
          setVendors(res.data.data)
        }else{
          toast.error('No Data acailable in payment made summary')
        }
      }catch(error){
        console.error('Error while fetching the vendors:',error)
        toast.error('Failed to fetch the vendors')
      }
    }

    useEffect(() => {
      fetchPaymentMadeReport()
      fetchVendors()
    },[])

    const gpData = Object.values(
      paymentMadeTransactions.reduce((records, item) => {
        const pmId = item.payment_made.id

        if(!records[pmId]){
          records[pmId] = {
            payment_made: item.payment_made,
            transactions:[]
          }
        }

        records[pmId].transactions.push(item)

        return records;
      },{})
    )

    const getOpeningBalance = (vendorId) => {
      const vendor = vendors.find(v => v.id === vendorId)

      return vendor?.opening_balance || "0.00"
    }

    const getBalanceAmt = (vendorId) => {
      const vendor = vendors.find(v => v.id === vendorId)

      return vendor?.balance || "0.00"
    }

    const getGrandTotal = (rec) => {
      switch(rec.transaction_type){
        case 'Opening Balance':
          return getOpeningBalance(rec.payment_made?.vendor);

        case 'Purchase Bill':
          return rec.purchase_bill?.grand_total || '0.00';

        case 'Recurring Bills':
          return rec.recurring_bill?.grand_total || '0.00';

        case 'Debit Note':
          return rec.debit_note?.grand_total || '0.00'

        default:
           return '0.00'
      }
    }

    const getBalanceAmount = (rec) => {
      switch(rec.transaction_type){
        case 'Opening Balance':
          return getBalanceAmt(rec.payment_made?.vendor);

        case 'Purchase Bill':
          return rec.purchase_bill?.balance || '0.00';

        case 'Recurring Bills':
          return rec.recurring_bill?.balance || '0.00';

        case 'Debit Note':
          return rec.debit_note?.balance_amount || '0.00'

        default:
          return '0.00'
      }
    }

    const getDate = (dt) => {
      switch (dt.transaction_type) {
        case "Purchase Bill":
          return dt.purchase_bill?.bill_date
                    ? new Date(dt.purchase_bill.bill_date).toLocaleDateString('en-GB')
                    : "-";

            case "Recurring Bills":
                return dt.recurring_bill?.created_at
                    ? new Date(dt.recurring_bill?.created_at).toLocaleDateString('en-GB')
                    : "-";

            case "Opening Balance":
                return dt.payment_made?.date
                    ? new Date(dt.payment_made.date).toLocaleDateString('en-GB')
                    : "-";

            case "Debit Note":
                return dt.debit_note?.created_at
                    ? new Date(dt.debit_note.created_at).toLocaleDateString('en-GB')
                    : "-";


            default:
                return dt.payment_made?.created_at
                    ? new Date(dt.payment_made.created_at).toLocaleDateString('en-GB')
                    : "-";
        }
    };

    const getVendorName = (dt) => {
        const vendorName =
            dt.payment_made?.vendor_name ||
            dt.purchase_bill?.vendor_name ||
            dt.recurring_bill?.vendor_name;

        return vendorName ? vendorName : "-"
    }

    const getPaymentMethod = (dt) => {
        switch (dt.transaction_type) {
            case "Purchase Bill":
                return dt.purchase_bill?.payment_mode|| "-";

            case "Recurring Bills":
                return dt.recurring_bill?.payment_methods || "-";

            case "Opening Balance":
                return dt.payment_made?.payment_method || "-";

            default:
                return dt.payment_made?.created_at
                    ? new Date(dt.payment_made.created_at).toLocaleDateString('en-GB')
                    : "-";
        }
    }

        const totalAmount = gpData.reduce((sum, item) => {
        return(
            sum +
            item.transactions.reduce((s,rec) => {
                return s + Number(getGrandTotal(rec) || 0)
            },0)
        )
    }, 0)

    const totalBalanceAmount = gpData.reduce((sum, item) => {
        return(
            sum +
            item.transactions.reduce((s,rec) => {
                return s + Number(getBalanceAmount(rec) || 0)
            },0)
        )
    }, 0)


    const handlePdf = () => {
        const doc = new jsPDF();

        const rows = [];

        gpData.forEach(group => {
            rows.push([
                { content: group.payment_made.payment_made_number, colSpan: 8, styles: { fillColor: [219, 234, 254] } }
            ]);

            group.transactions.forEach((rec, i) => {
                rows.push([
                    i + 1,
                    getDate(rec),
                    rec.payment_made?.payment_made_number,
                    getVendorName(rec),
                    getPaymentMethod(rec),
                    rec.purchase_bill?.bill_no ||
                    rec.recurring_bill?.recurring_bill_number ||
                    rec.debit_note?.bo_number ||
                    '-',
                    getGrandTotal(rec),
                    getBalanceAmount(rec),
                ]);
            });
        });

        autoTable(doc, {
            head: [[
                'Sl', 'Date', 'Payment No', 'Vendor',
                'Method', 'Bill No', 'Amount', 'Balance'
            ]],
            body: rows,
            startY: 20,
        });

        doc.text(`Total Amount: ${Number(totalAmount || 0).toLocaleString()}`, 14, doc.lastAutoTable.finalY + 10);
        doc.text(`Total Balance: ${Number(totalBalanceAmount || 0).toLocaleString()}`, 14, doc.lastAutoTable.finalY + 18);

        return doc.output('blob');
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
            const emails = emailIds.split(','.map(email => email.trim()).filter(email => email))
            emails.forEach((email) => formData.append('emails', email))
            formData.append('subject', 'Company Payment Made Report')
            formData.append('description', description)
            formData.append('file', pdfFile)

            const res = await axios.post(`${config.baseurl}share_email/`, formData, {
                headers:{
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Email Res:', res.data)

            toast.success('Company Payment Made Report shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        }catch(error){
            console.error('Error while sharing Company Payment Made Report:', error.response?.data || error.message)
            toast.error('Failed to share Company Payment Made Report')
        }
    }

    if(!isOpen)
        return null

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50'>
        <div className='bg-white rounded-lg p-6 w-full max-w-4xl shadow-xl'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Company Payment Made Report</h3>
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
