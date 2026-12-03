import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function StaffInvoiceEmailModal({isOpen, onSelect, onClose}) {
  const id = onSelect?.id
  const token = localStorage.getItem('token')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [emailIds, setEmailIds] = useState('')
  const [description, setDescription] = useState('')
  const [company, setCompany] = useState(null)

  const fetchSingleInvoice = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_single_invoice/${id}/`,{
        headers:{
          'Content-Type':'aplication/json',
          'Authorization':`Token ${token}`
        }
      })

      if(res.status === 200){
        setSelectedInvoice(res.data.data)
      }else{
        toast.error('Failed to fetch selected invoice')
      }
    }catch(error){
      console.error('Failed to fetch the selected invoice:', error)
      toast.error('Failed to fetch selected invoice')
    }
  }

  useEffect(() => {
    fetchSingleInvoice()
  },[id])
  console.log('Selected Invoice', selectedInvoice)

  const fetchCompany = async() => {
    try{
      const companyRes = await axios.get(`${config.baseurl}get_company_profile/`,{
        headers: {
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })
      console.log('companyRes', companyRes)

      if(companyRes.status === 200){
        setCompany(companyRes.data.data)
      }else('Failed to fetch company details')
    }catch(error){
      console.error('Error while fetching company data:', error)
      toast.error('Failed to fetch company')
    }
  }

  useEffect(() => {
    if(selectedInvoice?.company){
      fetchCompany()
    }
  },[selectedInvoice])
  console.log('company',company)

  const handlePdf = () => {
    if (!selectedInvoice) {
      toast.error('Please select an invoice to export')
      return
    }

    try {
      const doc = new jsPDF()

      const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('en-GB') : '-'
      }

      const items = selectedInvoice?.items || []

      // 🔹 Header
      doc.setFontSize(16)
      doc.text('Invoice', 90, 15)

      doc.setFontSize(10)
      doc.text(`Invoice No: ${selectedInvoice.invoice_number}`, 140, 25)
      doc.text(`Invoice Date: ${formatDate(selectedInvoice.invoice_date)}`, 140, 30)


      doc.text(`From:`, 14, 35)
      doc.text(company?.company_name || '', 14, 40)
      doc.text(company?.address || '', 14, 45)
      doc.text(company?.city || '', 14, 45)
      doc.text(company?.state || '', 14, 45)
      doc.text(company?.country || '', 14, 45)
      doc.text(company?.pincode || '', 14, 45)

      doc.text(`To:`, 120, 35)
      doc.text(selectedInvoice.customer_name || '', 120, 40)
      doc.text(selectedInvoice.billing_address || '', 120, 45)

      // 🔹 Table
      const tableColumn = [
        'Sl.No',
        'Item',
        'HSN Code',
        'Quantity',
        'Price',
        'Tax Rate',
        'Discount',
        'Total'
      ]

      const tableRows = items.length
        ? items.map((item, index) => [
            index + 1,
            selectedInvoice?.item_name?.[index]?.item_name || 'N/A',
            item.hsn_code || item.sac_code || '-',
            item.quantity || '-',
            item.price || '-',
            item.tax_rate || '-',
            item.discount || '-',
            item.total || '-'
          ])
        : [['', 'No Items Found', '', '', '', '', '', '']]

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: 40,
        theme: 'grid'
      })

      // 🔹 Summary
      let finalY = doc.lastAutoTable.finalY + 10

      doc.text(`Sub Total: ${selectedInvoice.sub_total}`, 140, finalY)
      finalY += 6
      doc.text(`GST: ${selectedInvoice.gst}`, 140, finalY)
      finalY += 6
      doc.text(`IGST: ${selectedInvoice.igst}`, 140, finalY)
      finalY += 6
      doc.text(`Shipping: ${selectedInvoice.shipping_charge}`, 140, finalY)
      finalY += 6
      doc.text(`Adjustment: ${selectedInvoice.adjustment}`, 140, finalY)
      finalY += 6

      doc.setFontSize(12)
      doc.text(`Grand Total: ${selectedInvoice.grand_total}`, 140, finalY)
      finalY += 6

      doc.setFontSize(10)
      doc.text(`Paid: ${selectedInvoice.adv_paid}`, 140, finalY)
      finalY += 6
      doc.text(`Balance: ${selectedInvoice.balance}`, 140, finalY)

      // 🔹 Save
      return doc.output(`blob`)

    } catch (error) {
      console.error('PDF Error:', error)
      toast.error('Failed to generate PDF')
    }
  }
  
  const handleSendEmail = async() => {
    if(!emailIds){
      toast.error('Please atleast one email id')
      return
    }

    try{
      const pdfBlob = handlePdf()
      if(!pdfBlob){
        toast.error('PDF export failed')
        return
      }

      const formData = new FormData()
      const emails = emailIds.split(',').map((e) => e.trim())
      emails.forEach((email) => formData.append('emails', email))
      formData.append('description', description)
      formData.append('file', new File([pdfBlob], `Invoice_${selectedInvoice.invoice_number}.pdf`, {type: 'application/pdf'}))

      const emailRes = await axios.post(`${config.baseurl}share_via_email/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization':`Token ${token}`
        }
      })
      console.log('email res', emailRes.data)

      toast.success('Invoice Template shared successfully via Email')
      onClose()
      setEmailIds('')
      setDescription('')
    } catch (error) {
      console.error("Error sharing leads:", error.response?.data || error.message);
      toast.error("Failed to share leads");
    }
  }


  if(!isOpen)
    return null

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50 bg-black/20'>
        <div className='bg-white rounded-lg p-6 w-full max-w-3xl shadow-lg'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Invoice Via Email</h3>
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
