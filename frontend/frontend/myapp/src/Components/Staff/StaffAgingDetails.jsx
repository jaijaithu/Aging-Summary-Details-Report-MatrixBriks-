import React, { useEffect, useState } from 'react'
import TopNavbar from '../Topnavbar'
import { FaFileAlt, FaFileExcel, FaFilePdf, FaPrint, FaRegEnvelope, FaShareAlt, FaWhatsapp } from 'react-icons/fa'
import axios from 'axios'
import config from '../../utils/config'
import jsPDF from 'jspdf'
import { toast } from 'react-toastify'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import autoTable from 'jspdf-autotable'
import StaffSidebar from './Staff_sidebar'
import StaffAgingDetailsEmail from './StaffAgingDetailsEmail'
import StaffAgingDetailsWhatsapp from './StaffAgingDetailsWhatsapp'

export default function StaffAgingDetails() {

  const token = localStorage.getItem('token')
  const [startDate, setStartDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [search, setSearch] = useState('')

  const [agingData, setAgingData] = useState([])
  const [customers, setCustomers] = useState([])
  const [invoiceData, setInvoiceData] = useState([])
  const [recurringInvoiceData, setRecurringInvoiceData] = useState([])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [customizeReportOpen, setCustomizeReportOpen] = useState(false);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [showWhatsappModal, setShowWhatsappModal] = useState(false);

  const fetchInvoiceData = async () => {
    try {
      const headers = {
        'Content-Type': 'application/json',
        'Authorization': `Token ${token}`
      }

      const [customerRes, invoiceRes, recurringRes] = await Promise.all([
        axios.get(`${config.baseurl}get_company_customers/`, { headers }),
        axios.get(`${config.baseurl}get_all_invoices/`, { headers }),
        axios.get(`${config.baseurl}get_all_recurring_invoice/`, { headers })
      ])

      const customerList = customerRes.data?.customers || []
      const invoiceList = invoiceRes.data?.data || []
      const recurringList = recurringRes.data?.data || []

      setCustomers(customerList)
      setInvoiceData(invoiceList)
      setRecurringInvoiceData(recurringList)

      console.log("Customers:", customerList)
      console.log("Invoices:", invoiceList)
      console.log("Recurring Invoices:", recurringList)
    }catch (error) {
      console.error("Fetch Error:", error.response?.data || error.message)
      toast.error('Failed to fetch the data')
    }
  }

  useEffect(() => {
    if (token) {
      fetchInvoiceData()
    }
  }, [token])

  useEffect(() => {
    if (
      customers.length === 0 &&
      invoiceData.length === 0 &&
      recurringInvoiceData.length === 0
    ) {
      setAgingData([])
      return
    }

    const customerAging = {}

    // ================= CUSTOMERS =================

    customers.forEach((customer) => {
      const customerName =
        `${customer.first_name || ''} ${customer.last_name || ''}`.trim()

      customerAging[customer.id] = {
        id: customer.id,
        customer_name: customerName,
        greaterThan45: 0,
        total: 0,
        transactions: []
      }
    })

    // ================= INVOICES =================

    invoiceData.forEach((invoice) => {
      const customerId = invoice.customer_id || invoice.customer || invoice.customer.id
      console.log('Checking Recurring Invoice:', {
        recurringId:invoice.id,
        customer:invoice.customer,
        customerId:invoice.customer_id,
        companyId:invoice.company_id,
        resolvedCustomerId:customerId,
        amount:invoice.grand_total,
        created_at:invoice.date,
      })

      if (!customerId) {
        return
      }

      if (!customerAging[customerId]) {
        return
      }

      const amount = Number(invoice.grand_total || 0)
      const days = Number(invoice.payment_term_days || 0)

      if (amount <= 0) {
        return
      }
      console.log({
        type: 'Invoice',
        transactionNo: invoice.invoice_number,
        customerId: customerId,
        days: days,
        amount: amount,
        fullDetails: invoice
      })

      if (days >= 45) {
        customerAging[customerId].greaterThan45 += amount

        customerAging[customerId].transactions.push({
          ...invoice,
          transaction_type: 'Invoice',
          transaction_no: invoice.invoice_number || '-',
          date: invoice.invoice_date || invoice.created_at || null,
          customer_id: customerId,
          customer_name: invoice.customer_name || customerAging[customerId].customer_name,
          age: days,
          days: days,
          amount: amount,
          balance_amount: Number(invoice.balance || invoice.balance_amount || '-')
        })
      }

      customerAging[customerId].total += amount
    })

    // ================= RECURRING INVOICES =================
    recurringInvoiceData.forEach((recurring) => {
      const customerId = recurring.customer_id || recurring.customer || recurring.customer.id
      console.log('Checking Recurring Invoice:', {
        recurringId:recurring.id,
        customer:recurring.customer,
        customerId:recurring.customer_id,
        companyId:recurring.company_id,
        resolvedCustomerId:customerId,
        amount:recurring.grand_total,
        created_at:recurring.date,
      })

      if (!customerId) {
        return
      }

      if (!customerAging[customerId]) {
        return
      }

      const amount = Number(recurring.grand_total || 0)
      const days = Number(recurring.payment_term_days || 0)

      if (amount <= 0) {
        return
      }
      console.log({
        type: 'Recurring Invoice',
        transactionNo: recurring.recurring_no,
        customerId: customerId,
        days: days,
        amount: amount,
        fullDetails: recurring
      })

      if (days >= 45) {
        customerAging[customerId].greaterThan45 += amount
        customerAging[customerId].transactions.push({
          ...recurring,
          transaction_type: 'Recurring Invoice',
          transaction_no: recurring.recurring_no || '-',
          date: recurring.date || null,
          customer_id: customerId,
          customer_name: recurring.customer_name || customerAging[customerId].customer_name,
          age: days,
          days: days,
          amount: amount,
          balance_amount: Number( recurring.balance || recurring.balance_amount || 0)
        })
      }

      customerAging[customerId].total += amount
    })

    // ================= FINAL AGING DATA =================
    const result = Object.values(customerAging)
    console.log('FINAL AGING DATA:', result)

    setAgingData(result)

  }, [customers, invoiceData, recurringInvoiceData])

  const filteredData = agingData.flatMap((customer) =>
    (customer.transactions || []).map((data) => ({
      ...data,
      customer_id: data.customer || customer.customer_id,
      date: data.date || null,
      transaction_no:
        data.transaction_type === 'Recurring Invoice'
          ? data.recurring_no || '-'
          : data.invoice_number || '-',

      status: 'Overdue',
      customer_name:
        data.customer_name ||
        customer.customer_name ||
        '-',

      age: Number(
        data.payment_term_days ||
        data.age ||
        0
      ),

      amount: Number(
        data.grand_total ||
        data.amount ||
        0
      ),

      balance_amount: Number(
        data.balance ||
        data.balance_amount ||
        0
      )
    }))
  )
  console.log('Filtered Data:', filteredData)

  const transactionDetails = filteredData.filter((item) => {
    const searchLower = search.toLowerCase().trim()
    const formattedDate = item.date
      ? new Date(item.date).toLocaleDateString('en-GB')
      : ''

    const matchesSearch =
      !searchLower ||

      formattedDate.toLowerCase().includes(searchLower) ||

      String(item.transaction_no || '')
        .toLowerCase()
        .includes(searchLower) ||

      String(item.status || '')
        .toLowerCase()
        .includes(searchLower) ||

      String(item.customer_name || '')
        .toLowerCase()
        .includes(searchLower) ||

      String(item.age || '')
        .toLowerCase()
        .includes(searchLower) ||

      String(item.amount || '')
        .toLowerCase()
        .includes(searchLower) ||

      String(item.balance_amount || '')
        .toLowerCase()
        .includes(searchLower)


    // ================= DATE FILTER =================

    let matchesDate = true

    if (item.date) {

      const itemDate = new Date(item.date)

      // Remove time portion
      itemDate.setHours(0, 0, 0, 0)

      if (startDate) {
        const start = new Date(startDate)
        start.setHours(0, 0, 0, 0)

        if (itemDate < start) {
          matchesDate = false
        }
      }

      if (toDate) {
        const end = new Date(toDate)
        end.setHours(23, 59, 59, 999)

        if (itemDate > end) {
          matchesDate = false
        }
      }

    } else if (startDate || toDate) {
      matchesDate = false
    }

    return matchesSearch && matchesDate

  })
  console.log('Filtered Transaction Details:', transactionDetails)


  // ================= TOTALS =================

  const totalCustomers = new Set(transactionDetails.map((item) => item.customer_id).filter(Boolean)).size
  const totalAmount = transactionDetails.reduce((sum, item) => sum + Number(item.amount || 0),0)  
  const totalBalanceAmount = transactionDetails.reduce((sum, item) => sum + Number(item.balance_amount || item.balance_amount || 0),0)  
  
  const handleExcel = () => {
    try{
      const excelData = []

      transactionDetails.forEach((item, index) => {
        excelData.push({
          'Sl.No': index + 1,
          'Date': new Date(item.date).toLocaleDateString('en-GB'),
          'Transaction Number': item.transaction_no,
          'status':item.status,
          'Customer Name': item.customer_name,
          'Age': item.age,
          'Amount': item.amount,
          'Balance Anmount': item.balance_amount
        })
      })
      excelData.push({})

      excelData.push({
        'Sl.No': '',
        'Date': '',
        'Transaction Number': 'TOTAL CUSTOMERS',
        'status':'',
        'Customer Name':'',
        'Age': totalCustomers || 0,
        'Amount': '',
        'Balance Anmount': ''
      })

      excelData.push({
        'Sl.No': '',
        'Date': '',
        'Transaction Number': 'TOTAL AMOUNT',
        'status':'',
        'Customer Name':'',
        'Age': Number(totalAmount || 0).toLocaleString(),
        'Amount': '',
        'Balance Anmount': ''
      })

      excelData.push({
        'Sl.No': '',
        'Date': '',
        'Transaction Number': 'TOTAL BALANCE AMOUNT',
        'status':'',
        'Customer Name':'',
        'Age': Number(totalBalanceAmount || 0).toLocaleString(),
        'Amount': '',
        'Balance Anmount': ''
      })

      const worksheet = XLSX.utils.json_to_sheet(excelData)

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Aging Details Report')

      const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type:'array'})
      const data = new Blob([excelBuffer], {type:'application/octet-stram'})
      saveAs(data, 'Staff Aging Details Report.xlsx')
    }catch(error){
      console.error('Error occured while downloading excel:',error)
      toast.error('Failed to download excel')
    }
  }

  const handlePdf = () => {
    try{
      const doc = new jsPDF()

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold')
      doc.text('Staff Aging Details Report', 105, 15, {align:'center'});

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal')

      const tableData = transactionDetails.map((item, index) => ([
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

      doc.save('Staff Aging Details Report.pdf')
    } catch (error) {
      console.log('PDF Error:', error);
      toast.error('Failed to generate PDF');
    }
  }

  const handlePrint = () => {
    const printWindow = window.open('', '_blank')
    if(!printWindow){
      toast.error('Unable to open print window')
      return
    }

    const itemTableHTML = `
      <html>
        <head>
          <title>Staff Aging Summay Re</title>
          <style>
            body {
              font-family: Arial;
              padding: 20px;
            }

            .summary-container {
              display:flex;
              justify-content: space-between;
              gap: 15px;
              margin: 20px 0;
            }

            .summary-card {
              flex: 1;
              border: 1px solid #ddd;
              border-radius: 8px;
              padding: 15px;
              text-align: center;
            }

            .summary-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 8px;
            }

            .summary-value {
              font-size: 22px;
              font-weight: bold
            }

            .green {
              color: #15803d;
              border-color: #86efac;
            }

            .red {
              color: #b91c1c;
              border-color: #fca5a5;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 20px;
              font-size: 12px;
            }

            th, td {
              border: 1px solid #ddd;
              padding: 8px;
              text-align: center;
            }

            th {
              background: #f5f5f5;
            }

            .nowrap {
              white-space: nowrap;
            }

            .status {
              white-space: normal;
              word-break: break-word;
              max-width: 120px;
            }

            .vendor {
              text-align: left;
              white-space: normal;
              word-break: break-word;
            }
          </style>
        </head>

        <body>
          <h2 style='text-align:center;'>Staff Aging Summary Report</h2>

          <table>
            <thead>
              <tr>
                <th>Sl.No</th>
                <th>Date</th>
                <th>Transaction Number</th>
                <th>Status</th>
                <th>Customer Name</th>
                <th>Age</th>
                <th>Amount</th>
                <th>Balance Amount</th>
              </tr>
            </thead>

            <tbody>
              ${transactionDetails.length 
                ? transactionDetails.map((item, index) => 
                  `<tr>
                      <td>${index + 1}</td>
                      <td class="nowrap">${new Date(item.date).toLocaleDateString('en-GB')}</td>
                      <td class="nowrap">${item.transaction_no}</td>
                      <td class="nowrap">${item.status}</td>
                      <td class="nowrap">${item.customer_name}</td>
                      <td class="nowrap">${item.age}</td>
                      <td class="nowrap">${item.amount}</td>
                      <td class="nowrap">${item.balance_amount}</td>
                    </tr>`).join('')
                : `<tr>
                    <td colspan="9">No Item found</td>
                  </tr>`
              }
            </tbody>
          </table>

          <div class='summary-container'>
            <div class='summary-card'>
              <div class='summary-title'>Total Customers</div>
              <div class='summary-value'>${totalCustomers.toLocaleString()}</div>
            </div>

            <div class='summary-card green'>
              <div class='summary-title'>Total Amount</div>
              <div class='summary-value'>${Number(totalAmount || 0).toLocaleString()}</div>
            </div>

            <div class='summary-card red'>
              <div class='summary-title'>Total Amount</div>
              <div class='summary-value'>${Number(totalBalanceAmount || 0).toLocaleString()}</div>
            </div>
          </div>
        </body>
      </html>
    `;
    
    printWindow.document.write(itemTableHTML);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();

  }

  return (
    <div className='h-screen flex flex-col'>
      <TopNavbar
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
      />

      <div className='flex flex-1 pt-16 overflow-hidden'>
        <StaffSidebar
          open={sidebarOpen}
          setOpen={setSidebarOpen}
        />

        <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
          <div className='flex flex-col md:flex-row items-center justify-between mb-6 gap-3'>
            <h2 className='text-2xl font-semibold'>Aging Summary</h2>
          </div>

          <div className='bg-white p-5 rounded-xl shadow-md border border-slate-300'>
            <div className='mb-6'>
              <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                <div className='relative w-full'>
                  <button
                    type='button'
                    aria-label='Customize Report'
                    className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-yellow-600 hover:bg-yellow-700 rounded-lg transition'
                    onClick={() => setCustomizeReportOpen((prev) => !prev)}
                  >
                    <FaFileAlt/>Customize Report
                  </button>

                  {customizeReportOpen && (
                    <div className='absolute w-full top-7 left-0 mt-3 md:w-70 bg-white border border-slate-300 rounded-xl shadow-xl z-50 overflow-hidden p-4'>
                      <div className='flex flex-col gap-4'>
                        {/* from Date */}
                        <div>
                          <label className="font-medium">From</label>
                          <input 
                            type="date"
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>

                        {/* End Date */}
                        <div>
                          <label className="font-medium">To</label>
                          <input 
                            type="date"
                            className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <button
                    className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition'
                    onClick={handlePdf}
                  >
                    <FaFilePdf/>PDF
                  </button>
                </div>

                <div>
                  <button
                    className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition'
                    onClick={handleExcel}
                  >
                    <FaFileExcel/>Excel
                  </button>
                </div>

                <div>
                  <button
                    className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition'
                    onClick={handlePrint}
                  >
                    <FaPrint/>Print
                  </button>
                </div>

                <div className='relative w-full'>
                  <button
                    type='button'
                    aria-label='Share'
                    onClick={() => setDropdownOpen((prev) => !prev)}
                    className="w-full flex items-center justify-center gap-2 px-1 py-2 font-medium text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg transition"
                  >
                    <FaShareAlt/> Share
                  </button>

                  {dropdownOpen && (
                    <div className='absolute w-full top-7 left-0 mt-3 md:w-44 bg-white border border-slate-300 rounded-xl shadow-xl z-50 overflow-hidden p-4'>
                      <button
                        onClick={() => {
                          setShowEmailModal(true)
                          setDropdownOpen(false)
                        }}
                        className='w-full flex items-center gap-3 px-2 py-2 transition'
                      >
                        <FaRegEnvelope className='text-red-500'/> Email
                      </button>

                      <button
                        onClick={() => {
                          setShowWhatsappModal(true)
                          setDropdownOpen(false)
                        }}
                        className='w-full flex items-center gap-3 px-2 py-2 transition'
                      >
                        <FaWhatsapp className='text-green-500'/> Whatsapp
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className='border border-slate-300 rounded-xl overflow-x-auto'>
              {/* Search */}
              <div className='p-4 justify-start'>
                <div className='relative w-full md:w-4/12 mt-2'>
                  <input
                    type="text"
                    placeholder="Search..."
                    className="w-full pl-10 pr-8 py-2 rounded-lg border border-slate-300"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />

                  {search && (
                    <button
                      type='button'
                      onClick={() => setSearch('')}
                      className='absolute right-2 top-2 text-red-500 hover:text-red-600'
                    >
                      &times;
                    </button>
                  )}
                </div>
              </div>

              {/* Table */}
              <div className=' p-4'>
                  <div className='md:block overflow-x-auto md:overflow-x-visible border border-slate-300 rounded-lg'>
                      <table className='w-full md:table-fixed text-center justify-between items-center'>
                          <thead className='border-b border-b-slate-300 bg-blue-300'>
                              <tr>
                                  <th className='px-2 py-2 whitespace-nowrap'>Sl No</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Date</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Transaction Number</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Status</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Customer Name</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Age</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Amount</th>
                                  <th className='px-2 py-2 whitespace-nowrap'>Balance Amount</th>
                              </tr>
                          </thead>

                          <tbody>
                              {transactionDetails.length > 0 ? (
                                  transactionDetails.map((item, index) => (
                                      <tr
                                          key={`${item.transaction_type}-${item.id}-${index}`}
                                          className='border-b border-b-slate-300 cursor-pointer'
                                      >
                                          <td className='px-2 py-2 whitespace-nowrap'>{index + 1}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.date).toLocaleDateString('en-GB')}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{item.transaction_no}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{item.status}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{`${item.customer_name || ''}`}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{item.age}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{item.amount}</td>
                                          <td className='px-2 py-2 whitespace-nowrap'>{item.balance_amount}</td>
                                      </tr>
                                  ))
                              ) : (
                                  <tr>
                                      <td colSpan='9' className='px-2 py-2 text-center whitespace-nowrap'>
                                          No Data Available
                                      </td>
                                  </tr>
                              )}
                          </tbody>
                      </table>
                  </div>
              </div>

                {/* Total Amount */}
                <div className='p-2'>
                    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                        <div className='bg-white border border-slate-300 rounded-lg p-5 justify-center items-center text-center'>
                            <p className="font-bold mb-1 text-lg">Total Customers</p>
                            <h6 className="font-semibold text-2xl mt-2">
                                {totalCustomers.toLocaleString()}
                            </h6>
                        </div>

                        <div className='border border-green-300 rounded-lg p-5 justify-center items-center text-center'>
                            <p className="font-bold mb-1 text-lg text-green-500">Total Amount</p>
                            <h6 className="font-semibold text-2xl mt-2 text-green-700">
                                ₹ {Number(totalAmount || 0).toLocaleString()}
                            </h6>
                        </div>

                        <div className='border border-green-300 rounded-lg p-5 justify-center items-center text-center'>
                            <p className="font-bold mb-1 text-lg text-green-500">Total Balance Amount</p>
                            <h6 className="font-semibold text-2xl mt-2 text-green-700">
                                ₹ {Number(totalBalanceAmount || 0).toLocaleString()}
                            </h6>
                        </div>
                    </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      {showEmailModal && (
        <StaffAgingDetailsEmail
          isOpen={showEmailModal}
          onClose={() => setShowEmailModal(false)}
          report={transactionDetails}
        />
      )}

      {showWhatsappModal && (
        <StaffAgingDetailsWhatsapp
          isOpen={showWhatsappModal}
          onClose={() => setShowWhatsappModal(false)}
          report={transactionDetails}
        />
      )}
    </div>
  )
}
