import React, { useEffect, useState } from 'react'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function RecurringBillEmail({isOpen, onSelect, onClose}) {

  const id = onSelect?.id
  const token = localStorage.getItem('token')
  const [selectedRecurBill, setSelectedRecurBill] = useState(null)
  const [emailIds, setEmailIds] = useState('')
  const [description, setDescription] = useState('')
  const [company, setCompany] = useState(null)

  const fetchSingleRecBill = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_single_recurring_bill/${id}/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      if(res.status === 200){
        setSelectedRecurBill(res.data.data)
      }else{
        toast.error('Failed to fetch selected Recurring Bill')
      }
    }catch(error){
      console.error('Failed to fetch the selected recurring bill:', error)
      toast.error('Failed occurred while fetching the recurring bill data')
    }
  }

  useEffect(() => {
    fetchSingleRecBill()
  },[id])

  const fetchCompany = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_company_profile/`,{
        headers: {
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })
      console.log('Company Response', res)

      if(res.status === 200){
        setCompany(res.data.data)
      }else{
        toast.error('Failed to fetch company')
      }
    }catch(error){
      console.error('Failed to fetch company:', error)
      toast.error('Failed to fetch company details')
    }
  }

  useEffect(() => {
    if(selectedRecurBill?.company){
      fetchCompany()
    }
  },[selectedRecurBill])
  console.log('company',company)

  const handlePdf = () => {
    if (!selectedRecurBill) {
      toast.error('Please select an Recurring Bill to export')
      return
    }

    try {
      const doc = new jsPDF()

      const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('en-GB') : '-'
      }

      const items = selectedRecurBill?.items || []

      // 🔹 Header
      doc.setFontSize(16)
      doc.text('Recurring Bill', 90, 15)

      doc.setFontSize(10)
      doc.text(`Recurring Bill No: ${selectedRecurBill.recurring_bill_number}`, 140, 25)
      doc.text(`Recurring Bill Date: ${formatDate(selectedRecurBill.recurring_bill_date)}`, 140, 30)

      doc.text(`From:`, 14, 35)

      let fromY = 40
      doc.text(company?.company_name || '', 14, fromY)
      fromY += 5
      doc.text(company?.address || '', 14, fromY)
      fromY += 5
      doc.text(company?.city || '', 14, fromY)
      fromY += 5
      doc.text(company?.state || '', 14, fromY)
      fromY += 5
      doc.text(company?.country || '', 14, fromY)
      fromY += 5
      doc.text(company?.pincode || '', 14, fromY)

      doc.text(`To:`, 120, 35)
      let toY = 40
      doc.text(selectedRecurBill.customer_name || '', 120, toY)
      toY += 5

      const customerAddress = doc.splitTextToSize(
        selectedRecurBill.billing_address || '', 70
      )
      doc.text(customerAddress, 120, toY)
      toY += customerAddress.length * 5

      doc.text(`Deliver To:`, 120, toY + 10)
      let dtoZ = toY + 15
      doc.text(selectedRecurBill.vendor_name || '', 120, dtoZ)
      dtoZ += 5

      const vendorAddress = doc.splitTextToSize(
        selectedRecurBill.vendor_billing_address || '', 70
      )
      doc.text(vendorAddress, 120, dtoZ)
      dtoZ += vendorAddress.length * 5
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
            selectedRecurBill?.item_name?.[index]?.item_name || 'N/A',
            item.hsn_code || item.sac_code || '-',
            item.avl_qty || '-',
            item.price || '-',
            item.tax_rate || '-',
            item.discount || '-',
            item.total || '-'
          ])
        : [['', 'No Items Found', '', '', '', '', '', '']]

      const tableStartY = Math.max(fromY, dtoZ) + 10

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: tableStartY,
        theme: 'grid'
      })

      // 🔹 Summary
      let finalY = doc.lastAutoTable.finalY + 10

      doc.text(`Sub Total: ${selectedRecurBill.sub_total}`, 140, finalY)
      finalY += 6
      doc.text(`GST: ${selectedRecurBill.gst}`, 140, finalY)
      finalY += 6
      doc.text(`IGST: ${selectedRecurBill.igst}`, 140, finalY)
      finalY += 6
      doc.text(`Shipping: ${selectedRecurBill.shipping_charge}`, 140, finalY)
      finalY += 6
      doc.text(`Adjustment: ${selectedRecurBill.adjustment}`, 140, finalY)
      finalY += 6

      doc.setFontSize(12)
      doc.text(`Grand Total: ${selectedRecurBill.grand_total}`, 140, finalY)
      finalY += 6

      doc.setFontSize(10)
      doc.text(`Paid: ${selectedRecurBill.adv_paid}`, 140, finalY)
      finalY += 6
      doc.text(`Balance: ${selectedRecurBill.balance}`, 140, finalY)

      // 🔹 Save
      return doc.output('blob')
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
      formData.append('file', new File([pdfBlob], 'Recurring Bill Templates.pdf', {type: 'application/pdf'}))

      const emailRes = await axios.post(`${config.baseurl}share_via_email/`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          'Authorization':`Token ${token}`
        }
      })
      console.log('email res', emailRes.data)

      toast.success('Recurring Bill Template shared successfully via Email')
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
                <h3 className='text-xl font-bold'>Share Recurring Bill Overview Via Email</h3>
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
