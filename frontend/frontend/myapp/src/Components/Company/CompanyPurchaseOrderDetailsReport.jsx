import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";
import { FaEnvelope, FaFileAlt, FaFileExcel, FaFileInvoiceDollar, FaFilePdf, FaPrint, FaRegEnvelope, FaShareAlt, FaWhatsapp } from 'react-icons/fa'
import CompanySidebar from './Company_sidebar'
import CPODREmailModal from './CPODREmailModal'
import CPODRWhatsAppModal from './CPODRWhatsAppModal'

export default function CompanyPurchaseOrderDetailsReport() {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [filter, setFilter] = useState('All')
    const [startDate, setStartDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [search, setSearch] = useState('')
    const [purchaseOrder, setPurchaseOrder] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [customizeReportOpen, setCustomizeReportOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);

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
    console.log('Purchase Order Details:', purchaseOrder)

    const filteredData = purchaseOrder.filter((item) => {
      const searchLower = search.toLowerCase()
      const date = item.po_date ? new Date(item.po_date).toLocaleDateString() : '-'
      const dueDate = item.end_date ? new Date(item.end_date).toLocaleDateString() : '-'

      const matchesSearch = 
        date.toLowerCase().includes(searchLower) ||
        dueDate.toLowerCase().includes(searchLower) ||
        item.customer_name.toLowerCase().includes(searchLower) ||
        item.po_number.toLowerCase().includes(searchLower) ||
        String(item.total_amount ?? '').toLowerCase().includes(searchLower) ||
        (item.status ?? '').toLowerCase().includes(searchLower)

      const matchesFilter = 
        filter === 'All' ||
        (filter === 'Draft' && item.status === 'Draft') ||
        (filter === 'Saved' && item.status === 'Saved')

      const itemDate = new Date(item.po_date)

      const matchesDate =
        (!startDate || itemDate >= new Date(startDate)) &&
        (!toDate || itemDate <= new Date(`${toDate}T23:59:59.999`))
      
        return matchesSearch && matchesFilter && matchesDate
    })

    const uniquePOCount = new Set(filteredData.map(item => item.id)).size
    const totalAmount = filteredData.reduce((sum, item) => sum + Number(item.grand_total || 0), 0)
    const totalPaidAmount = filteredData.reduce((sum, item) => sum + Number(item.paid_amount || 0), 0)
    const totalBalanceAmount = filteredData.reduce((sum, item) => sum + Number(item.balance_amount || 0), 0)

    const handleExcel = async() => {
      try{
        const excelData = []

        filteredData.forEach((items, index) => {
          excelData.push({
            'Sl.No': index + 1,
            Date: items.po_date ? new Date(items.po_date).toLocaleDateString('en-GB') : '-',
            'Due Date': items.end_date ? new Date(items.end_date).toLocaleDateString('en-GB') : '-',
            'Purchase Order Number': items.po_number || '-',
            'Customer Name': `${items.customer_name || ''}`,
            'Total Amount Paid': Number(items.grand_total || 0).toLocaleString(),
            'Status': items.status || '-',
          })
        })

        // ================= EMPTY ROW (SPACING) =================
        excelData.push({});

        // ================= SUMMARY AT BOTTOM =================
          excelData.push({
            'Sl.No': '',
            'Date': '',
            'Due Date': 'TOTAL PURCHASE ORDER COUNT',
            'Purchase Order Number': uniquePOCount || 0,
            'Customer Name': '',
            'Total Amount Paid': '',
            'Status': '',
          })

          excelData.push({
            'Sl.No': '',
            'Date': '',
            'Due Date': 'TOTAL PURCHASE ORDER AMOUNT',
            'Purchase Order Number': Number(totalAmount || 0).toLocaleString(),
            'Customer Name': '',
            'Total Amount Paid': '',
            'Status': '',
          })

          const worksheet = XLSX.utils.json_to_sheet(excelData)

        const workbook = XLSX.utils.book_new()
        XLSX.utils.book_append_sheet(workbook, worksheet, 'Purchase Order Report')

        const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type:'array'})
        const data = new Blob([excelBuffer], {type:'application/octet-stram'})
        saveAs(data, 'Company Purchase Order Report.xlsx')
      }catch(error){
        console.error('Error occured while downloading excel:',error)
        toast.error('Failed to download excel')
      }
    }

    const handlePrint = async () => {
      const printWindow = window.open('', '_blank');

      if (!printWindow) {
        toast.error('Unable to open print window');
        return;
      }

      const itemTableHTML = `
        <html>
          <head>
            <title>Purchase Order Reports</title>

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
          <h2 style="text-align:center;">
            Company Purchase Order Report
          </h2>

          <table>
            <thead>
              <tr>
                <th>Sl.No</th>
                <th>Date</th>
                <th>Due Date</th>
                <th>Payment Number</th>
                <th>Customer Name</th>
                <th>Total Amount Paid</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              ${filteredData.length 
                ? filteredData.map((item, index) => 
                  `<tr>
                      <td>${index + 1}</td>
                      <td class="nowrap">${new Date(item.po_date).toLocaleDateString('en-GB')}</td>
                      <td class="nowrap">${new Date(item.end_date).toLocaleDateString('en-GB')}</td>
                      <td class="vendor">${item.customer_name}</td>
                      <td class="nowrap">${item.po_number}</td>
                      <td class="nowrap">${item.grand_total}</td>
                      <td class="status">${item.status}</td>
                    </tr>`).join('')
                : `<tr>
                    <td colspan="9">No Item found</td>
                  </tr>`
              }
            </tbody>
          </table>

          <div class='summary-container'>
            <div class='summary-card'>
              <div class='summary-title'>Total Purchase Order Count</div>
              <div class='summary-value'>${uniquePOCount.toLocaleString()}</div>
            </div>

            <div class='summary-card green'>
              <div class='summary-title'>Total Purchase Order Amount</div>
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
    };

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
        doc.text('Company Purchase Order Report', 105, 15, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated on: ${formatDate(new Date())}`, 105, 22, {
          align: "center",
        });
        // ================= TABLE DATA =================
        const tableData = filteredData.map((item, index) => ([
          index + 1,
          formatDate(item.po_date),
          formatDate(item.end_date),
          cleanText(item.po_number),
          cleanText(item.customer_name),
          cleanText(item.grand_total),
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
            4: { cellWidth: 28 },
            5: { cellWidth: 22, halign: 'right' },
            6: { cellWidth: 22, halign: 'right' },
            7: { cellWidth: 22, halign: 'right' },
            8: { cellWidth: 22, halign: 'right' },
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

        doc.save('Company Purchase Order Report.pdf');

      } catch (error) {
        console.log('PDF Error:', error);
        toast.error('Failed to generate PDF');
      }
    };
  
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
                <h2 className='text-2xl font-semibold'>Company Purchase Order Details Report</h2>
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

                                          <div>
                                              <label className="font-medium">Status</label>
                                              <select 
                                                  className="w-full px-3 py-2 border border-slate-300 rounded-lg"
                                                  value={filter}
                                                  onChange={(e) => setFilter(e.target.value)}
                                              >
                                                  <option value="All">All</option>
                                                  <option value="Save">Save</option>
                                                  <option value="Draft">Draft</option>
                                              </select>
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
                                  <FaFilePdf/> PDF
                              </button>
                          </div>
                          <div>
                              <button
                                  className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition'
                                  onClick={handleExcel}
                              >
                                  <FaFileExcel/> Excel
                              </button>
                          </div>
                          <div>
                              <button
                                  className='w-full flex items-center justify-center gap-2 px-1 py-2 text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition'
                                  onClick={handlePrint}
                              >
                                  <FaPrint/> Print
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
                                            <th className='px-2 py-2 whitespace-nowrap'>Due Date</th>
                                            <th className='px-2 py-2 whitespace-nowrap'>PO Number</th>
                                            <th className='px-2 py-2 whitespace-nowrap'>Customer Name</th>
                                            <th className='px-2 py-2 whitespace-nowrap'>Total Amount</th>
                                            <th className='px-2 py-2 whitespace-nowrap'>Status</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredData.length > 0 ? (
                                            filteredData.map((item, index) => (
                                                <tr
                                                    key={item.id}
                                                    className='border-b border-b-slate-300 cursor-pointer'
                                                >
                                                    <td className='px-2 py-2 whitespace-nowrap'>{index + 1}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.po_date).toLocaleDateString('en-GB')}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.end_date).toLocaleDateString('en-GB')}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.po_number}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{`${item.customer_name || ''}`}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.grand_total}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.status}</td>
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
                                    <p className="font-bold mb-1 text-lg">Total Purchase Order Count</p>
                                    <h6 className="font-semibold text-2xl mt-2">
                                        {uniquePOCount.toLocaleString()}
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
        <CPODREmailModal
          isOpen={showEmailModal}
          report={filteredData}
          onClose={() => setShowEmailModal(false)}
        />
      )}

      {showWhatsappModal && (
        <CPODRWhatsAppModal
          isOpen={showWhatsappModal}
          report={filteredData}
          onClose={() => setShowWhatsappModal(false)}
        />
      )}
    </div>
  )
}
