import React, { useEffect, useState } from 'react'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import {FaFileAlt, FaFileExcel, FaFilePdf, FaPrint, FaShareAlt, FaRegEnvelope, FaWhatsapp} from 'react-icons/fa'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import CompanyAgingEmailModal from './CompanyAgingEmailModal'
import CompanyAgingWhatsappModal from './CompanyAgingWhatsappModal'

export default function CompanyAgingSummary() {

  const token = localStorage.getItem('token')

  const [startDate, setStartDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [search, setSearch] = useState('')

  const [agingData, setAgingData] = useState([])
  const [customers, setCustomers] = useState([])
  const [invoiceData, setInvoiceData] = useState([])
  const [recurringInvoiceData, setRecurringInvoiceData] = useState([])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [customizeReportOpen, setCustomizeReportOpen] = useState(false)
  const [showEmailModal, setShowEmailModal] = useState(false)
  const [showWhatsappModal, setShowWhatsappModal] = useState(false)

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
      const invoiceList = (invoiceRes.data?.data || []).filter((invoice) => invoice.company != null)
      const recurringList = (recurringRes.data?.data || []).filter((invoice) => invoice.company_id != null)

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

    // ================= CREATE CUSTOMER OBJECT =================
    customers.forEach((customer) => {
      const customerName =
        `${customer.first_name || ''} ${customer.last_name || ''}`.trim()

      customerAging[customer.id] = {
        id: customer.id,
        customer_name: customerName,
        zeroTo15: 0,
        sixteenTo30: 0,
        thirtyOneTo45: 0,
        greaterThan45: 0,
        total: 0
      }
    })


    // ================= DATE CHECK USING created_at =================
    const isDateInRange = (createdAt) => {

      // No filter selected
      if (!startDate && !toDate) {
        return true
      }

      if (!createdAt) {
        return false
      }

      const transactionDate = new Date(createdAt)
      transactionDate.setHours(0, 0, 0, 0)

      if (startDate) {
        const start = new Date(startDate)
        start.setHours(0, 0, 0, 0)

        if (transactionDate < start) {
          return false
        }
      }

      if (toDate) {
        const end = new Date(toDate)
        end.setHours(23, 59, 59, 999)

        if (transactionDate > end) {
          return false
        }
      }

      return true
    }


    // ================= NORMAL INVOICES =================

    invoiceData.forEach((invoice) => {

      const customerId = invoice.customer_id || invoice.customer || invoice.customer.id
      console.log('Checking Invoice:', {
        invoiceId:invoice.id,
        customer:invoice.customer,
        customerId:invoice.customer_id,
        companyId:invoice.company,
        resolvedCustomerId:customerId,
        amount:invoice.grand_total,
        created_at:invoice.created_at,
      })

      if (!customerId){
        console.log('No Customers Found', invoice)
        return
      }

      if (!isDateInRange(invoice.created_at)) {
        console.log('No date Found', invoice)
        return
      }

      if (!customerAging[customerId]) return

      const amount = Number(invoice.grand_total || 0)
      const days = Number(invoice.payment_term_days || 0)

      if (days <= 15) {
        customerAging[customerId].zeroTo15 += amount
      } else if (days <= 30) {
        customerAging[customerId].sixteenTo30 += amount
      } else if (days <= 45) {
        customerAging[customerId].thirtyOneTo45 += amount
      } else {
        customerAging[customerId].greaterThan45 += amount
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

      if (!customerId) return

      // ONLY created_at FILTER
      if (!isDateInRange(recurring.date)) {
        return
      }

      if (!customerAging[customerId]) return

      const amount = Number(recurring.grand_total || 0)
      const days = Number(recurring.payment_term_days || 0)

      if (days <= 15) {
        customerAging[customerId].zeroTo15 += amount
      } else if (days <= 30) {
        customerAging[customerId].sixteenTo30 += amount
      } else if (days <= 45) {
        customerAging[customerId].thirtyOneTo45 += amount
      } else {
        customerAging[customerId].greaterThan45 += amount
      }

      customerAging[customerId].total += amount
    })

    // ================= ONLY CUSTOMERS WITH DATA =================
    const result = Object
      .values(customerAging)
      .filter((customer) => customer.total > 0)

    console.log('FINAL AGING DATA:', result)

    setAgingData(result)

  }, [
    customers,
    invoiceData,
    recurringInvoiceData,
    startDate,
    toDate
  ])

  const filteredData = agingData.filter((item) => {
    if (!search.trim()) {
      return true
    }

    return item.customer_name?.toLowerCase().includes(search.toLowerCase())
  })

  const totalCustomers = filteredData.length
  const totalAmount = filteredData.reduce((sum, item) => sum + Number(item.total || 0), 0)

  const handleExcel = () => {
    try{
      const excelData = []

      filteredData.forEach((items, index) => {
        excelData.push({
          'Sl.No':index + 1,
          'Customer Name': items.customer_name,
          '0-15 Days':items.zeroTo15.toLocaleString(),
          '16-30 Days':items.sixteenTo30.toLocaleString(),
          '31-45 Days':items.thirtyOneTo45.toLocaleString(),
          'Greater Than 45': items.greaterThan45.toLocaleString(),
          'Total Amount': items.total.toLocaleString()
        })
      })
      excelData.push({})

      excelData.push({
        'Sl.No':'',
        'Customer Name': '',
        '0-15 Days':'TOTAL CUTOMERS',
        '16-30 Days':'',
        '31-45 Days':totalCustomers || 0,
        'Greater Than 45': '',
        'Total Amount': ''
      })

      excelData.push({
        'Sl.No':'',
        'Customer Name': '',
        '0-15 Days':'TOTAL AMOUNT',
        '16-30 Days':'',
        '31-45 Days': Number(totalAmount || 0).toLocaleString(),
        'Greater Than 45': '',
        'Total Amount': ''
      })

      const worksheet = XLSX.utils.json_to_sheet(excelData)

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Aging Summary Report')

      const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type:'array'})
      const data = new Blob([excelBuffer], {type:'application/octet-stram'})
      saveAs(data, 'Company Aging Summary Report.xlsx')
    }catch(error){
      console.error('Error occured while downloading excel:',error)
      toast.error('Failed to download excel')
    }
  }

  const handlePdf = () => {
    try{
      const doc = new jsPDF()

      const cleanText = (text) => {
        return String(text || '').replace(/[^\x00-\x7F]/g, '').trim()
      };

      doc.setFontSize(18);
      doc.setFont('helvetica', 'bold')
      doc.text('Company Aging Summary Report', 105, 15, {align:'center'});

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal')

      const tableData = filteredData.map((item, index) => ([
        index + 1,
        item.customer_name,
        item.zeroTo15.toLocaleString(),
        item.sixteenTo30.toLocaleString(),
        item.thirtyOneTo45.toLocaleString(),
        item.greaterThan45.toLocaleString(),
        item.total.toLocaleString()
      ]))

      autoTable(doc, {
        startY: 30,
        head: [[
          'Sl.No',
          'Customer Name',
          '0-15 Days',
          '16-30 Days',
          '31-45 Days',
          'Greater Than 45',
          'Total Amount'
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
          1: { cellWidth: 40 },
          2: { cellWidth: 25, halign: 'center' },
          3: { cellWidth: 25, halign: 'center' },
          4: { cellWidth: 25, halign: 'center' },
          5: { cellWidth: 32, halign: 'center' },
          6: { cellWidth: 30, halign: 'center' }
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

      doc.save('Company Aging Summary Report.pdf')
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
          <title>Company Aging Summay Re</title>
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
          <h2 style='text-align:center;'>Company Aging Summary Report</h2>

          <table>
            <thead>
              <tr>
                <th>Sl.No</th>
                <th>Customer Name</th>
                <th>0-15 Days</th>
                <th>16-30 Days</th>
                <th>31-45 Days</th>
                <th>Greater Than 45</th>
                <th>Total Amount</th>
              </tr>
            </thead>

            <tbody>
              ${filteredData.length 
                ? filteredData.map((item, index) => 
                  `<tr>
                      <td>${index + 1}</td>
                      <td class="nowrap">${item.customer_name}</td>
                      <td class="nowrap">${item.zeroTo15.toLocaleString()}</td>
                      <td class="nowrap">${item.sixteenTo30.toLocaleString()}</td>
                      <td class="nowrap">${item.thirtyOneTo45.toLocaleString()}</td>
                      <td class="nowrap">${item.greaterThan45.toLocaleString()}</td>
                      <td class="nowrap">${item.total}</td>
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
        <CompanySidebar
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
                    className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-yellow-600 hover:bg-yellow-700 rounded-lg transition'
                    onClick={() =>setCustomizeReportOpen((prev) => !prev)}
                  >
                    <FaFileAlt />Customize Report
                  </button>

                  {customizeReportOpen && (
                    <div className='absolute w-full top-7 left-0 mt-3 md:w-70 bg-white border border-slate-300 rounded-xl shadow-xl z-50 overflow-hidden p-4'>
                      <div className='flex flex-col gap-4'>
                        <div>
                          <label className="font-medium">From</label>
                          <input
                            type="date"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                          />
                        </div>

                        <div>
                          <label className="font-medium">To</label>
                          <input
                            type="date"
                            className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                            value={toDate}
                            onChange={(e) => setToDate(e.target.value)}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-red-600 hover:bg-red-700 rounded-lg transition'
                  onClick={handlePdf}
                >
                  <FaFilePdf />PDF
                </button>

                <button
                  className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition'
                  onClick={handleExcel}
                >
                  <FaFileExcel />Excel
                </button>

                <button
                  className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition'
                  onClick={handlePrint}
                >
                  <FaPrint />Print
                </button>

                <div className='relative w-full'>
                  <button
                    type='button'
                    onClick={() =>setDropdownOpen((prev) => !prev)}
                    className="w-full flex items-center justify-center gap-2 px-1 py-2 font-medium text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg transition"
                  >
                    <FaShareAlt />Share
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
              <div className='p-4'>
                <div className='relative w-full md:w-4/12 mt-2'>
                  <input
                    type="text"
                    placeholder="Search Customer..."
                    className="w-full pl-4 pr-8 py-2 rounded-lg border border-slate-300"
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

              <div className='p-4'>
                <div className='overflow-x-auto border border-slate-300 rounded-lg'>
                  <table className='w-full text-center'>
                    <thead className='border-b border-slate-300 bg-blue-300'>
                      <tr>
                        <th className='px-2 py-2 whitespace-nowrap'>Sl No</th>
                        <th className='px-2 py-2 whitespace-nowrap'>Customer Name</th>
                        <th className='px-2 py-2 whitespace-nowrap'>0-15 Days</th>
                        <th className='px-2 py-2 whitespace-nowrap'>16-30 Days</th>
                        <th className='px-2 py-2 whitespace-nowrap'>31-45 Days</th>
                        <th className='px-2 py-2 whitespace-nowrap'>Greater Than 45</th>
                        <th className='px-2 py-2 whitespace-nowrap'>Total Amount</th>
                      </tr>
                    </thead>

                    <tbody>
                      {filteredData.length > 0 ? (
                        filteredData.map((item, index) => (
                          <tr
                            key={item.id}
                            className='border-b border-slate-300'
                          >
                            <td className='px-2 py-2 whitespace-nowrap'>{index + 1}</td>
                            <td className='px-2 py-2 whitespace-nowrap font-medium'>{item.customer_name}</td>
                            <td className='px-2 py-2 whitespace-nowrap'>₹ {item.zeroTo15.toLocaleString()}</td>
                            <td className='px-2 py-2 whitespace-nowrap'>₹ {item.sixteenTo30.toLocaleString()}</td>
                            <td className='px-2 py-2 whitespace-nowrap'>₹ {item.thirtyOneTo45.toLocaleString()}</td>
                            <td className='px-2 py-2 whitespace-nowrap'>₹ {item.greaterThan45.toLocaleString()}</td>
                            <td className='px-2 py-2 whitespace-nowrap font-semibold'>₹ {item.total.toLocaleString()}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan='7'
                            className='px-2 py-5 text-center'
                          >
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
                    <p className="font-bold mb-1 text-lg">Total Cutomers</p>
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
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {showEmailModal && (
        <CompanyAgingEmailModal
          isOpen={showEmailModal}
          report={filteredData}
          onClose={() => setShowEmailModal(false)}
        />
      )}
      {/* mail, chat */}

      {showWhatsappModal && (
        <CompanyAgingWhatsappModal
          isOpen={showWhatsappModal}
          report={filteredData}
          onClose={() => setShowWhatsappModal(false)}
        />
      )}
    </div>
  )
}
