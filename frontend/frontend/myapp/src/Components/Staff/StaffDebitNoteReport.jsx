import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import StaffSidebar from './Staff_sidebar'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";
import { FaEnvelope, FaFileAlt, FaFileExcel, FaFileInvoiceDollar, FaFilePdf, FaPrint, FaRegEnvelope, FaShareAlt, FaWhatsapp } from 'react-icons/fa'
import SDNREmailModal from './SDNREmailModal'
import SDNRWhatsAppModal from './SDNRWhatsAppModal'

export default function StaffDebitNoteReport() {
    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [filter, setFilter] = useState('All')
    const [startDate, setStartDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [search, setSearch] = useState('')
    const [debitNote, setDebitNote] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [customizeReportOpen, setCustomizeReportOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);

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

    useEffect(() => {
      fetchDebitNote()
    },[])
    console.log('Debit Note:', debitNote)

    const filteredData = debitNote.filter((item) => {
      const searchLower = search.toLowerCase()
      const date = item.created_at ? new Date(item.created_at).toLocaleDateString() : '-'
      const vendor_name = `${item.vendor_details?.first_name || ''} ${item.vendor_details?.last_name || ''}`
      const debitNoteDate = item.debitnote_date ? new Date(item.debitnote_date).toLocaleDateString() : '-'

      const matchesSearch = 
        date.toLowerCase().includes(searchLower) ||
        vendor_name.toLowerCase().includes(searchLower) ||
        debitNoteDate.toLowerCase().includes(searchLower) ||
        item.debitnote_number.toLowerCase().includes(searchLower) ||
        String(item.grand_total ?? '').toLowerCase().includes(searchLower) ||
        String(item.balance_amount ?? '').toLowerCase().includes(searchLower) ||
        (item.status ?? '').toLowerCase().includes(searchLower)

      const matchesFilter = 
        filter === 'All' ||
        (filter === 'Draft' && item.status === 'Draft') ||
        (filter === 'Saved' && item.status === 'Saved')

      const matchesDate = 
        (!startDate && !toDate) ||
        (
          (!startDate || new Date(item.debitnote_date) >= new Date(startDate)) &&
          (!toDate || new Date(item.debitnote_date) <= new Date(toDate))
        )
    
      return matchesSearch && matchesFilter && matchesDate
    })

    const handleExcel = async () => {
      try {
        const excelData = [];

        // ================= TABLE DATA FIRST =================
        filteredData.forEach((item, index) => {
          excelData.push({
            'Sl No': index + 1,
            'Date': item.created_at
              ? new Date(item.created_at).toLocaleDateString('en-GB')
              : '-',
            'Vendor Name': `${item.vendor_details?.first_name || ''} ${item.vendor_details?.last_name || ''}`.trim(),
            'Debit Note Date': item.debitnote_date
              ? new Date(item.debitnote_date).toLocaleDateString('en-GB')
              : '-',
            'Debit Note Number': item.debitnote_number || '-',
            'Debit Note Amount': Number(item.grand_total || 0).toLocaleString(),
            'Balance Amount': Number(item.balance_amount || 0).toLocaleString(),
            'Status': item.status || '-',
          });
        });

        // ================= EMPTY ROW (SPACING) =================
        excelData.push({});

        // ================= SUMMARY AT BOTTOM =================
        excelData.push({
          'Sl No': '',
          'Date': '',
          'Vendor Name': 'TOTAL VENDORS',
          'Debit Note Amount': uniqueVendorCount || 0,
          'Debit Note Date': '',
          'Debit Note Number': '',
          'Balance Amount': '',
          'Status': '',
        });

        excelData.push({
          'Sl No': '',
          'Date': '',
          'Vendor Name': 'TOTAL AMOUNT',
          'Debit Note Amount': Number(totalAmount || 0).toLocaleString(),
          'Debit Note Date': '',
          'Debit Note Number': '',
          'Balance Amount': '',
          'Status': '',
        });

        excelData.push({
          'Sl No': '',
          'Date': '',
          'Vendor Name': 'TOTAL BALANCE AMOUNT',
          'Balance Amount': Number(totalBalanceAmount || 0).toLocaleString(),
          'Debit Note Date': '',
          'Debit Note Number': '',
          'Debit Note Amount': '',
          'Status': '',
        });

        // ================= WORKBOOK =================
        const worksheet = XLSX.utils.json_to_sheet(excelData);

        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(
          workbook,
          worksheet,
          'Staff Debit Note Report'
        );

        // ================= EXPORT =================
        const excelBuffer = XLSX.write(workbook, {
          bookType: 'xlsx',
          type: 'array',
        });

        const data = new Blob([excelBuffer], {
          type: 'application/octet-stream',
        });

        saveAs(data, 'Staff Debit Note Report.xlsx');

      } catch (error) {
        console.error('Error occurred while downloading excel:', error);
        toast.error('Failed to download excel');
      }
    };

    const handlePrint = async () => {
      const printWindow = window.open('', '_blank');

      if (!printWindow) {
        toast.error('Unable to open print window');
        return;
      }

      const itemTableHTML = `
        <html>
          <head>
            <title>Staff Debit Note Reports</title>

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
              Company Debit Note Report
            </h2>

            <table>
              <thead>
                <tr>
                  <th>Sl.No</th>
                  <th>Date</th>
                  <th>Vendor Name</th>
                  <th>Debit Note Number</th>
                  <th>Debit Note Amount</th>
                  <th>Debit Note Amount</th>
                  // <th>Total Payment Paid</th>
                  <th>Balance Amount</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                ${filteredData.length 
                  ? filteredData.map((item, index) => 
                    `
                      <tr>
                        <td>${index + 1}</td>
                        <td class="nowrap">${new Date(item.created_at).toLocaleDateString('en-GB')}</td>
                        <td class="vendor">${item.first_name} ${item.last_name}</td>
                        <td class="nowrap">${new Date(item.debitnote_date).toLocaleDateString('en-GB')}</td>
                        <td class="nowrap">${item.debitnote_number}</td>
                        <td class="nowrap">${item.grand_total}</td>
                        // <td class="nowrap">${item.total_paid_amount}</td>
                        <td class="nowrap">${item.balance_amount}</td>
                        <td class="status">${item.status}</td>
                      </tr>
                    `
                    ).join('')
                  : `<tr>
                      <td colspan="9">No Item found</td>
                    </tr>`
                }
              </tbody>
            </table>

            <div class='summary-container'>
                <div class='summary-card'>
                  <div class='summary-title'>Total Vendors</div>
                  <div class='summary-value'>${uniqueVendorCount.toLocaleString()}</div>
                </div>

                <div class='summary-card green'>
                  <div class='summary-title'>Total Amount</div>
                  <div class='summary-value'>${Number(totalAmount || 0).toLocaleString()}</div>
                </div>

                <div class='summary-card red'>
                  <div class='summary-title'>Total Vendors</div>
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
        const tableData = filteredData.map((item, index) => [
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

        doc.save('Staff Debit Note Report.pdf');

      } catch (error) {
        console.error('PDF Error:', error);
        toast.error('Failed to generate PDF');
      }
    };

    const uniqueVendorCount = new Set(filteredData.map(item => item.vendor_details?.id)).size
    const totalAmount = filteredData.reduce((sum, item) => sum + Number(item.grand_total || 0), 0)
    const totalPaidAmount = filteredData.reduce((sum, item) => sum + Number(item.paid_amount || 0), 0)
    const totalBalanceAmount = filteredData.reduce((sum, item) => sum + Number(item.balance_amount || 0), 0)

  return (
    <div className='h-screen flex flex-col bg-slate-100'>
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
                    <h2 className='text-2xl font-semibold'>Staff Debit Note Details Report</h2>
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
                                                    <option value="Saved">Saved</option>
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
                            <div className='md:block overflow-x-auto border border-slate-300 rounded-lg'>
                                <table className='w-full table-auto md:table-fixed text-center justify-between items-center'>
                                    <thead className='border-b border-b-slate-300 bg-blue-300'>
                                        <tr>
                                            <th className='px-2 py-2'>Sl No</th>
                                            <th className='px-2 py-2'>Date</th>
                                            <th className='px-2 py-2'>Vendor Name</th>
                                            <th className='px-2 py-2'>Debit Note Date</th>
                                            <th className='px-2 py-2'>Debit Note Number</th>
                                            <th className='px-2 py-2'>Debit Note Amount</th>
                                            {/* <th className='px-2 py-2'>Debit Note Payment</th> */}
                                            <th className='px-2 py-2'>Balance Amount</th>
                                            <th className='px-2 py-2'>Status</th>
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
                                                    <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.created_at).toLocaleDateString('en-GB')}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{`${item.vendor_details?.first_name || ''} ${item.vendor_details?.last_name || ''}`}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.debitnote_date).toLocaleDateString('en-GB')}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.debitnote_number}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.grand_total}</td>
                                                    {/* <td className='px-2 py-2 whitespace-nowrap'>{item.total_paid_amount}</td> */}
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.balance_amount}</td>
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
                                    <p className="font-bold mb-1 text-lg">Total Amount Payed</p>
                                    <h6 className="font-semibold text-2xl mt-2">
                                        {uniqueVendorCount.toLocaleString()}
                                    </h6>
                                </div>

                                <div className='border border-green-300 rounded-lg p-5 justify-center items-center text-center'>
                                    <p className="font-bold mb-1 text-lg text-green-500">Total Amount Payed</p>
                                    <h6 className="font-semibold text-2xl mt-2 text-green-700">
                                        ₹ {Number(totalAmount || 0).toLocaleString()}
                                    </h6>
                                </div>

                                <div className='border border-red-300 rounded-lg p-5 justify-center items-center text-center'>
                                    <p className="font-bold mb-1 text-lg text-red-500">Total Balance Amount</p>
                                    <h6 className="font-semibold text-2xl mt-2 text-red-700">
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
            <SDNREmailModal
                isOpen={showEmailModal}
                report={filteredData}
                onClose={() => setShowEmailModal(false)}
            />
        )}

        {showWhatsappModal && (
            <SDNRWhatsAppModal
                isOpen={showWhatsappModal}
                report={filteredData}
                onClose={() => setShowWhatsappModal(false)}
            />
        )}
    </div>
  )
}
