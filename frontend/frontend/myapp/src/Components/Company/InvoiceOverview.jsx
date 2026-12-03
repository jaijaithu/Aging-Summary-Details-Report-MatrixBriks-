import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import { FaCommentAlt, FaEdit, FaEnvelope, FaFileExcel, FaFilePdf, FaHistory, FaPrint, FaShareAlt, FaTrashAlt, FaWhatsapp } from 'react-icons/fa'
import InvoiceCommentModal from './InvoiceCommentModal'
import InvoiceHistoryModal from './InvoiceHistoryModal'
import InvoiceEmailModal from './InvoiceEmailModal'
import InvoiceWhatsAppModal from './InvoiceWhatsAppModal'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

export default function InvoiceOverview() {
  const {id} = useParams()
  console.log('id',id)
  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  const token = localStorage.getItem('token')

  const [activeTab, setActiveTab] = useState('overview')
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [company, setCompany] = useState(null)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [showCommentModal, setShowCommentModal] = useState(false)
  const [showHistoryModal, setShowHistoryModal] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);

  const fetchSingleInvoice = async() => {
    try {
      const res = await axios.get(`${config.baseurl}/get_single_invoice/${id}/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      if(res.status === 200){
        setSelectedInvoice(res.data.data)
      }else{
        toast.error('Failed to fetch selected invoice')
      }
    }catch(error){
      console.error('Failed to fetch the selected invoice:',error)
      toast.error('Failed to fetch the selected invoice')
    }
  }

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
    fetchSingleInvoice()
  },[id])

  useEffect(() => {
    if(selectedInvoice?.company){
      fetchCompany()
    }
  },[selectedInvoice])
  console.log('selectedInvoice',selectedInvoice)
  console.log('company',company)

  const items = selectedInvoice?.items || []
  console.log('items', items)

  const handleEdit = () => {
    navigate(`/edit_invoice/${selectedInvoice.id}`)
  }

  const handleDelete = async() => {
    if(!selectedInvoice){
      toast.error('Please select an Invoice to delete')
      return
    }

    const confirmDelete = window.confirm('Are you sure you want to delete this invoice?')
    if(!confirmDelete)
      return

    try{
      const deleteRes = await axios.delete(`${config.baseurl}delete_invoice/${id}/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      if(deleteRes.status === 200){
        toast.success(`Invoice with ${id} deleted succesfully`)
        setSelectedInvoice(null)
        navigate('/company_invoice')
      }else{
        toast.error('Error while deleting invoice')
      }
    }catch(error){
      console.error('Failed to delete the invoice:', error)
      toast.error('Error while deleting Invoice')
    }
  }

  const handlePrint = () => {
    if(!selectedInvoice){
      toast.error('Please select a invoice to print')
      return
    }
  
    const items = selectedInvoice?.items || []

    console.log('Invoice:', selectedInvoice)
    console.log('items:', selectedInvoice.items)
    const printWindow = window.open('','_blank')
    if(!printWindow){
      toast.error('Unable to open print window')
      return
    }

    const formatDate = (date) =>{
      return date ? new Date(date).toLocaleDateString('en-GB') : '-'
    }

    let itemTableHTML = ''

      itemTableHTML = `
        <html>
          <head>
            <title>Invoice Templates</title>
            <style>
              body {font-family: Arial; padding:20px;}
              table {width: 100%; border-collapse:collapse; margin-top: 20px;}
              th, td {border:1px solid #ddd; padding:8px; text-align:center;}
              th {background: #f5f5f5;}
              .right { text-align:right;}
            </style>
          </head>

          <body>
            <h2 style='text-align:center;'>Invoice Templates</h2>
            <div style='text-align:right;'>
              <p><strong>${selectedInvoice.invoice_number}</strong></p>
              <p>${formatDate(selectedInvoice.invoice_date)}</p>
            </div>

            <div style="display:flex; justify-content:space-between; margin-top:20px;">
              <div>
                <h4>From</h4>
                <p><strong>${company?.company_name || ''}</strong><p/>
                <p>${company?.address || ''}<p/>
                <p>${company?.city || ''}, ${company?.state || ''}<p/>
                <p>${company?.country || ''} - ${company?.pincode || ''}<p/>
              </div>

              <div>
                <h4>To</h4>
                <p><strong>${selectedInvoice?.customer_name || ''}</strong><p/>
                <p>${selectedInvoice?.billing_address || ''}<p/>
                <p>${selectedInvoice?.city || ''}, ${selectedInvoice?.state || ''}<p/>
                <p>${selectedInvoice?.country || ''} - ${selectedInvoice?.pincode || ''}<p/>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Sl.No</th>
                  <th>Item</th>
                  <th>HSN Code</th>
                  <th>Quantity</th>
                  <th>Price</th>
                  <th>Tax Rate</th>
                  <th>Discount</th>
                  <th>Total</th>
                </tr>
              </thead>

              <tbody>
               ${items.length ? items.map((item, index) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${selectedInvoice?.item_name?.[index]?.item_name || 'N/A'}</td>
                    <td>${item.hsn_code || item.sac_code || '-'}</td>
                    <td>${item.quantity}</td>
                    <td>${item.price}</td>
                    <td>${item.tax_rate}</td>
                    <td>${item.discount}</td>
                    <td>${item.total}</td>
                  </tr>
                `).join('')
                : `<tr>
                    <td colspan='8'>
                      No Item found
                    </td>
                   </tr>`
              }
              </tbody>
            </table>

            <div style='margin-top:20px; width:300px;float:right;'>
                <p>Sub Total: ${selectedInvoice.sub_total}</p>
                <p>GST: ${selectedInvoice.gst}</p>
                <p>IGST: ${selectedInvoice.igst}</p>
                <p>Shipping Charge: ${selectedInvoice.shipping_charge}</p>
                <p>Adjustment: ${selectedInvoice.adjustment}</p>
                <p><strong>Grand Total:</strong> ${selectedInvoice.grand_total}</p>
                <p>Paid: ${selectedInvoice.adv_paid}</p>
                <p>Balance: ${selectedInvoice.balance}</p>
            </div>
          </body>
            
        </html>
      `

    printWindow.document.write(itemTableHTML)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()

  }

  const handleComment = () => {
    setShowCommentModal(true)
  }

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
      doc.text(selectedInvoice.customer_name || '', 120, toY)
      toY += 5
      doc.text(selectedInvoice.billing_address || '', 120, toY)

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

      const tableStartY = Math.max(fromY, toY) + 10

      autoTable(doc, {
        head: [tableColumn],
        body: tableRows,
        startY: tableStartY,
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
      doc.save(`Invoice_${selectedInvoice.invoice_number}.pdf`)

      toast.success('Invoice PDF downloaded successfully')

    } catch (error) {
      console.error('PDF Error:', error)
      toast.error('Failed to generate PDF')
    }
  }

  const handleHistory = () => {
    setShowHistoryModal(true)
  }

  const formatDateTime = (date) => {
      const dateTime = new Date(date);
      return `${dateTime.toLocaleDateString("en-GB")} • ${dateTime.toLocaleTimeString(
          "en-GB",
          {
              hour: "2-digit",
              minute: "2-digit",
              hour12: true,
          }
      )}`;
  };

  return (
    <div className='h-screen flex flex-col bg-slate-100'>
      <TopNavbar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className='flex flex-1 pt-16 overflow-hidden'>
        <CompanySidebar
          open={sidebarOpen}
          setOpen={setSidebarOpen}
        />

        <div className='flex flex-1 p-4 md:p-6 overflow-y-auto'>
          <div className='w-full max-w-6xl mx-auto space-y-6'>
            <h2 className='text-2xl font-bold text-slate-800'>Company Invoice Overview</h2>

            <div className='bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200'>
              <div className='flex flox-col mb-6'>
                <button 
                  onClick={() => setActiveTab('overview')}
                  className={`pb-3 text-sm font-medium ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-blue-500'} px-3 py-2 cursor-pointer`}
                >
                  Overview
                </button>

                <button 
                  onClick={() => setActiveTab('template')}
                  className={`pb-3 text-sm font-medium ${activeTab === 'template' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-slate-500 hover:text-blue-500'} px-3 py-2 cursor-pointer`}
                >
                  Template
                </button>
              </div>

              <div className='p-6'>
                {activeTab === 'overview' && (
                  <div>
                    <div className='flex flex-col md:flex-row md:flex-wrap w-full gap-2 mb-5'>
                      <button
                        onClick={handleEdit}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 rounded-lg shadow-sm transition'
                      >
                        <FaEdit/> Edit
                      </button>

                      <button
                        onClick={handleDelete}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition'
                      >
                        <FaTrashAlt/> Delete
                      </button>

                      <button
                        onClick={handleComment}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 rounded-lg shadow-sm transition'
                      >
                        <FaCommentAlt/> Comment
                      </button>

                      <button
                        onClick={handleHistory}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-500 hover:bg-slate-600 rounded-lg shadow-sm transition'
                      >
                        <FaHistory/> History
                      </button>
                    </div>

                    <div className='border rounded-lg p-4'>
                      <h3 className='font-extrabold mb-3 text-center'>Invoice Details</h3>
                      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                        <div>
                          <label className="text-base font-semibold">Customer Name</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.customer_name || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Email</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.email || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">GST Type</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.gst_type || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">GST Number</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.gst_number || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Billing Address</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.billing_address || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Place of Supply</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.place_of_supply || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Invoice Number</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.invoice_number || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Reference Number</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.reference_number || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Payment Terms</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.payment_term_name || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Invoice Date</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.invoice_date 
                              ? formatDateTime(selectedInvoice.invoice_date)
                              : ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Expected Shipment Date</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.exp_ship_date 
                              ? formatDateTime(selectedInvoice.exp_ship_date)
                              : ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Order Number</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.order_number || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Payment Method</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.payment_methods || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">Note</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.note || ''}
                            readOnly
                            disabled
                          />
                        </div>

                        <div>
                          <label className="text-base font-semibold">File</label>
                          <input 
                            type="text"
                            className="w-full border rounded px-2 py-1 bg-slate-100"
                            value={selectedInvoice?.file || ''}
                            readOnly
                            disabled
                          />
                        </div>
                      </div>

                      <div className='mt-8'>
                        <div className='flex justify-between items-center mb-3'>
                          <h3 className='text-lg font-semibold'>Items</h3>
                        </div>

                        <div className='flex flex-col gap-6'>
                          <div className='flex-1'>
                            <div className='overflow-x-auto border border-slate-200 rounded-2xl shadow-sm bg-white'>
                              <table className='w-full table-fixed text-sm'>
                                <thead className='bg-slate-50 text-xs uppercase tracking-wide'>
                                  <tr>
                                    <th className='w-10 px-3 py-3 whitespace-nowrap'>Sl No</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>item</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>HSN</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>Quantity</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>Price</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>Tax %</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>Discount</th>
                                    <th className='w-32 px-3 py-3 whitespace-nowrap'>Total</th>
                                  </tr>
                                </thead>

                                <tbody>
                                  {items.length > 0 ? (
                                    items.map((item, index) => (
                                      <tr key={index} className='border-t text-center'>
                                        <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{selectedInvoice?.item_name?.[index]?.item_name || 'N/A'}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.hsn_code || item.sac_code}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.quantity}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.price}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.tax_rate}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.discount}</td>
                                        <td className='px-3 py-2 whitespace-nowrap'>{item.total}</td>
                                      </tr>
                                    ))
                                  ) : (
                                    <tr>
                                      <td colSpan='8' className='text-center px-3 py-2 whitespace-nowrap'>
                                        No Items Found
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>

                          </div>

                          <div className='w-full lg:max-w-md ml-auto'>
                            <div className="p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                            
                            <h3 className="text-lg font-semibold mb-4 pb-3 border-b text-slate-800">
                                Invoice Summary
                            </h3>

                            <div className="space-y-3 text-sm">

                                {/* Row */}
                                <div className="flex justify-between items-center">
                                <span className="text-slate-600">Sub Total</span>
                                <span className="font-semibold text-slate-800">
                                    {selectedInvoice?.sub_total || '0.00'}
                                </span>
                                </div>

                                <div className="flex justify-between items-center">
                                <span className="text-slate-600">GST</span>
                                <span className="font-semibold text-slate-800">
                                    {selectedInvoice?.gst || '0.00'}
                                </span>
                                </div>

                                <div className="flex justify-between items-center">
                                <span className="text-slate-600">IGST</span>
                                <span className="font-semibold text-slate-800">
                                    {selectedInvoice?.igst || '0.00'}
                                </span>
                                </div>

                                {/* Inputs Section */}
                                <div className="flex justify-between items-center gap-3">
                                <span className="text-slate-600">Shipping Charge</span>
                                <input
                                    type="number"
                                    step={0.01}
                                    name="shipping_charge"
                                    className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={selectedInvoice?.shipping_charge || 0.0}
                                  />
                                </div>

                                <div className="flex justify-between items-center gap-3">
                                <span className="text-slate-600">Adjustment</span>
                                <input
                                    type="number"
                                    step={0.01}
                                    name="adjustment"
                                    className="flex-1 max-w-24 md:max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={selectedInvoice?.adjustment || 0.0}
                                />
                                </div>

                                {/* Divider */}
                                <div className="border-t pt-3 mt-2"></div>

                                <div className="flex justify-between items-center">
                                <span className="font-semibold text-slate-700">Grand Total</span>
                                <span className="font-bold text-lg text-slate-900">
                                    {selectedInvoice?.grand_total || '0.00'}
                                </span>
                                </div>

                                <div className="flex justify-between items-center gap-3">
                                <span className="text-slate-600">Advance Paid</span>
                                <input
                                    type="number"
                                    step={0.01}
                                    name="adv_paid"
                                    className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={selectedInvoice?.adv_paid || 0.00}
                                />
                                </div>

                                <div className="flex justify-between items-center">
                                <span className="font-semibold text-slate-700">Balance</span>
                                <span className="font-bold text-slate-900">
                                    {selectedInvoice?.balance || 0.00}
                                </span>
                                </div>

                            </div>
                            </div>

                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'template' && (
                  <div>
                    <div className='flex flex-col md:flex-row md:flex-wrap w-full gap-2'>
                      <button
                        onClick={handlePdf}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition'
                      >
                        <FaFilePdf/> Pdf
                      </button>

                      <button
                        onClick={handlePrint}
                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg shadow-sm transition'
                      >
                        <FaPrint/> Print
                      </button>

                      <div className='relative inline-block w-full md:flex-1'>
                        <button
                          type='button'
                          aria-label='Share Leads'
                          onClick={() => setDropdownOpen(!dropdownOpen)}
                          className='w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-cyan-500 hover:bg-cyan-600 rounded-lg shadow-sm transition'
                        >
                          <FaShareAlt/> Share
                        </button>

                        {dropdownOpen && (
                          <div className='absolute right-0 mt-2 w-60 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150'>
                            <button
                              onClick={() => {
                                setShowEmailModal(true)
                                setDropdownOpen(false)
                              }}
                              className='w-full flex items-center gap-3 px-4 py-3 text-sm text-slate-700 hover:bg-slate-100 transition'
                            >
                              <FaEnvelope className='text-blue-500'/>Share via Email
                            </button>

                            <div className='h-px bg-slate-200 mx-3'></div>

                            <button
                              onClick={() => {
                                setShowWhatsappModal(true)
                                setDropdownOpen(false)
                              }}
                              className='w-full flex items-center gap-3 px-4 py-3 text-sm hover:bg-gray-100 transition'
                            >
                              <FaWhatsapp className='text-green-500'/>Share via WhatsApp
                            </button>
                          </div>
                        )}

                      </div>
                    </div>

                    <div className='board rounded-lg p-4'>
                      <h3 className='font-extrabold mb-3 text-center'>Invoice Templates</h3>
                      <div className='flex flex-col mb-6'>
                        <div className='flex gap-2 text-sm justify-end mb-1'>
                          <p className='font-bold'>
                            {selectedInvoice?.invoice_number}
                          </p>
                        </div>

                        <div className='flex gap-2 text-sm justify-end mb-1'>
                          <p className='font-medium'>
                            {selectedInvoice?.invoice_date 
                              ? formatDateTime(selectedInvoice.invoice_date)
                              : ''}
                          </p>
                        </div>
                      </div>

                      <div>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
                          <div>
                            <h4 className='font-medium mb-2'>From</h4>
                            <p className='font-bold'>{company?.company_name}</p>
                            <p>{company?.address}</p>
                            <p>{company?.city}, {company?.state}</p>
                            <p>{company?.country} - {company?.pincode}</p>
                          </div>

                          <div>
                            <h4 className='font-medium mb-2'>To</h4>
                            <p className='font-bold'>{selectedInvoice?.customer_name}</p>
                            <p>{selectedInvoice?.billing_address}</p>
                            <p>{selectedInvoice?.city}, {selectedInvoice?.state}</p>
                            <p>{selectedInvoice?.country} - {selectedInvoice?.pincode}</p>
                          </div>
                        </div>
                      </div>

                      <div className='flex flex-col gap-6'>
                        <div className='flex-1'>
                          <div className='overflow-x-auto border border-slate-200 rounded-2xl shadow-sm bg-white'>
                            <table className='w-full table-fixed text-sm'>
                              <thead className='bg-slate-50 text-xs uppercase tracking-wide'>
                                <tr>
                                  <th className='w-10 px-3 py-3 whitespace-nowrap'>Sl No</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>item</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>HSN</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>Quantity</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>Price</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>Tax %</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>Discount</th>
                                  <th className='w-32 px-3 py-3 whitespace-nowrap'>Total</th>
                                </tr>
                              </thead>

                              <tbody>
                                {items.length > 0 ? (
                                  items.map((item, index) => (
                                    <tr key={index} className='border-t text-center'>
                                      <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{selectedInvoice?.item_name?.[index]?.item_name || 'N/A'}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.hsn_code || item.sac_code || '-'}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.quantity}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.price}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.tax_rate}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.discount}</td>
                                      <td className='px-3 py-2 whitespace-nowrap'>{item.total}</td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan='8' className='text-center px-3 py-2 whitespace-nowrap'>
                                      No Items Found
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>

                        <div className='w-full lg:max-w-md ml-auto'>
                          <div className="p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                          
                          <h3 className="text-lg font-semibold mb-4 pb-3 border-b text-slate-800">
                              Invoice Summary
                          </h3>

                          <div className="space-y-3 text-sm">

                              {/* Row */}
                              <div className="flex justify-between items-center">
                              <span className="text-slate-600">Sub Total</span>
                              <span className="font-semibold text-slate-800">
                                  {selectedInvoice.sub_total || '0.00'}
                              </span>
                              </div>

                              <div className="flex justify-between items-center">
                              <span className="text-slate-600">GST</span>
                              <span className="font-semibold text-slate-800">
                                  {selectedInvoice.gst || '0.00'}
                              </span>
                              </div>

                              <div className="flex justify-between items-center">
                              <span className="text-slate-600">IGST</span>
                              <span className="font-semibold text-slate-800">
                                  {selectedInvoice.igst || '0.00'}
                              </span>
                              </div>

                              {/* Inputs Section */}
                              <div className="flex justify-between items-center gap-3">
                              <span className="text-slate-600">Shipping Charge</span>
                              <input
                                  type="number"
                                  step={0.01}
                                  name="shipping_charge"
                                  className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                  value={selectedInvoice.shipping_charge || 0.0}
                              />
                              </div>

                              <div className="flex justify-between items-center gap-3">
                              <span className="text-slate-600">Adjustment</span>
                              <input
                                  type="number"
                                  step={0.01}
                                  name="adjustment"
                                  className="flex-1 max-w-24 md:max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                  value={selectedInvoice.adjustment || 0.0}
                              />
                              </div>

                              {/* Divider */}
                              <div className="border-t pt-3 mt-2"></div>

                              <div className="flex justify-between items-center">
                              <span className="font-semibold text-slate-700">Grand Total</span>
                              <span className="font-bold text-lg text-slate-900">
                                  {selectedInvoice.grand_total || '0.00'}
                              </span>
                              </div>

                              <div className="flex justify-between items-center gap-3">
                              <span className="text-slate-600">Advance Paid</span>
                              <input
                                  type="number"
                                  step={0.01}
                                  name="adv_paid"
                                  className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                  value={selectedInvoice.adv_paid || 0.00}
                              />
                              </div>

                              <div className="flex justify-between items-center">
                              <span className="font-semibold text-slate-700">Balance</span>
                              <span className="font-bold text-slate-900">
                                  {selectedInvoice.balance || 0.00}
                              </span>
                              </div>

                          </div>
                          </div>

                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {showCommentModal && (
        <InvoiceCommentModal
          isOpen={showCommentModal}
          onSelect={selectedInvoice}
          onClose={() => setShowCommentModal(false)}
        />
      )}

      {showHistoryModal && (
        <InvoiceHistoryModal
          isOpen={showHistoryModal}
          onSelect={selectedInvoice}
          onClose={()=>setShowHistoryModal(false)}
        />
      )}

      {showEmailModal && (
        <InvoiceEmailModal
          isOpen={showEmailModal}
          onSelect={selectedInvoice}
          onClose={() => setShowEmailModal(false)}
        />
      )}

      {showWhatsappModal && (
        <InvoiceWhatsAppModal
          isOpen={showWhatsappModal}
          onSelect={selectedInvoice}
          onClose={() => setShowWhatsappModal(false)}
        />
      )}
    </div>
  )
}
