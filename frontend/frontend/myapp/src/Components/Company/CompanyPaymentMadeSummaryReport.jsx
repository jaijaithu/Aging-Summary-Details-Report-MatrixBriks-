import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";
import { FaEnvelope, FaFileAlt, FaFileExcel, FaFileInvoiceDollar, FaFilePdf, FaPrint, FaRegEnvelope, FaShareAlt, FaWhatsapp } from 'react-icons/fa'
import CPMSREmailModal from './CPMSREmailModal'
import CPMSRWhatsAppModal from './CPMSRWhatsAppModal'

export default function CompanyPaymentMadeSummaryReport() {

    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [filter, setFilter] = useState('All')
    const [startDate, setStartDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [search, setSearch] = useState('')
    const [paymentMadeSummary, setPaymentMadeSummary] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [customizeReportOpen, setCustomizeReportOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);

    const fetchPaymentMadeSummaryReport = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_payment_made/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('Payment Made Res:', res.data)

            if(res.status === 200){
                setPaymentMadeSummary(res.data.data)
            }else{
                toast.error('No Data acailable in payment made summary')
            }
        }catch(error){
            console.error('Error while fetching the payment made summary:',error)
            toast.error('Failed to fetch the payment Made summary')
        }
    }

    useEffect(() => {
        fetchPaymentMadeSummaryReport()
    },[])
    console.log('Payment Made Summary:', paymentMadeSummary)

    const getPaymentMethod = (item) => {
        const payment_methods = String(item.payment_method || '').toLowerCase();

        const standardMethods = ['upi','cash','cheque','bank']
        if (standardMethods.includes(payment_methods)){
            return payment_methods.toUpperCase()
        }
        if (/^\d+$/.test(payment_methods) ||  payment_methods.startsWith('bank_')){
            return item.payment_method_name || item.payment_method || '-';
        }

        return item.payment_method || item.payment_method_name || '-';
    };

    const filteredData = paymentMadeSummary.filter((item) => {
        const searchLower = search.toLowerCase()
        const date = item.date ? new Date(item.date).toLocaleDateString() : '-'

        const matchesSearch = 
            date.toLowerCase().includes(searchLower) ||
            item.vendor_name.toLowerCase().includes(searchLower) ||
            item.payment_made_number.toLowerCase().includes(searchLower) ||
            getPaymentMethod(item).toLowerCase().includes(searchLower) ||
            String(item.total_amount ?? '').toLowerCase().includes(searchLower) ||
            String(item.total_paid_amount ?? '').toLowerCase().includes(searchLower) ||
            String(item.total_balance ?? '').toLowerCase().includes(searchLower) ||
            (item.status ?? '').toLowerCase().includes(searchLower)

        const matchesFilter = 
            filter === 'All' ||
            (filter === 'Draft' && item.status === 'Draft') ||
            (filter === 'Saved' && item.status === 'Saved')

        const matchesDate = 
            (!startDate && !toDate) ||
            (
                (!startDate || new Date(item.date) >= new Date(startDate)) &&
                (!toDate || new Date(item.date) <= new Date(toDate))
            )
        
            return matchesSearch && matchesFilter && matchesDate
    })

    const handleExcel = async() => {
        try{
            const excelData = []

            filteredData.forEach((item, index) => {
                excelData.push({
                    'Sl No': index + 1,
                    'Date': item.created_at ? new Date(item.created_at).toLocaleDateString('en-GB') : '-',
                    'Vendor Name': `${item.vendor_name || ''}`,
                    'Payment Number':item.payment_made_number,
                    'Patment Method':getPaymentMethod(item),
                    'Total Amount Paid':Number(item.total_amount ?? ''),
                    'Total Payment Paid':Number(item.total_paid_amount ?? ''),
                    'Balance Amount':Number(item.total_balance ?? ''),
                    'Status':(item.status ?? '')
                })
            })

            // ================= SUMMARY AT BOTTOM =================
            excelData.push({}); // Empty row

            excelData.push({
                'Sl No': '',
                'Date': '',
                'Vendor Name': '',
                'Payment Number': '',
                'Patment Method': 'TOTAL AMOUNT',
                'Total Amount Paid': Number(totalAmount || 0).toLocaleString(),
                'Total Payment Paid': '',
                'Balance Amount': '',
                'Status': '',
            });

            excelData.push({
                'Sl No': '',
                'Date': '',
                'Vendor Name': '',
                'Payment Number': '',
                'Patment Method': 'TOTAL PAYMENT PAID',
                'Total Payment Paid': Number(totalPaidAmount || 0).toLocaleString(),
                'Total Amount Paid': '',
                'Balance Amount': '',
                'Status': '',
            });

            excelData.push({
                'Sl No': '',
                'Date': '',
                'Vendor Name': '',
                'Payment Number': '',
                'Patment Method': 'TOTAL BALANCE AMOUNT',
                'Balance Amount': Number(totalBalanceAmount || 0).toLocaleString(),
                'Total Amount Paid': '',
                'Total Payment Paid': '',
                'Status': '',
            });
            const worksheet = XLSX.utils.json_to_sheet(excelData)

            const workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Made Summary Report')

            const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type:'array'})
            const data = new Blob([excelBuffer], {type:'application/octet-stram'})
            saveAs(data, 'Company Payment Made Summary Report.xlsx')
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
                    <title>Payment Made Summary Reports</title>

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
                        Company Payment Made Summary Report
                    </h2>

                    <table>
                        <thead>
                            <tr>
                            <th>Sl.No</th>
                            <th>Date</th>
                            <th>Vendor Name</th>
                            <th>Payment Number</th>
                            <th>Payment Method</th>
                            <th>Total Amount Paid</th>
                            <th>Total Payment Paid</th>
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
                                            <td class="nowrap">${new Date(item.date).toLocaleDateString('en-GB')}</td>
                                            <td class="vendor">${item.vendor_name}</td>
                                            <td class="nowrap">${item.payment_made_number}</td>
                                            <td class="nowrap">${getPaymentMethod(item)}</td>
                                            <td class="nowrap">${item.total_amount}</td>
                                            <td class="nowrap">${item.total_paid_amount}</td>
                                            <td class="nowrap">${item.total_balance}</td>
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
                  <div class='summary-title'>Total Amount</div>
                  <div class='summary-value'>${totalAmount.toLocaleString()}</div>
                </div>

                <div class='summary-card green'>
                  <div class='summary-title'>Total Payment Amount</div>
                  <div class='summary-value'>${Number(totalPaidAmount || 0).toLocaleString()}</div>
                </div>

                <div class='summary-card red'>
                  <div class='summary-title'>Total Balance Amount</div>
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

        // ================= HEADER =================
        doc.setFontSize(18);
        doc.setFont('helvetica', 'bold');
        doc.text('Payment Made Summary Report', 105, 15, { align: 'center' });

        doc.setFontSize(10);
        doc.setFont("helvetica", "normal");
        doc.text(`Generated on: ${formatDate(new Date())}`, 105, 22, {
            align: "center",
        });


        // ================= TABLE DATA =================
        const tableData = filteredData.map((item, index) => ([
            index + 1,
            formatDate(item.date),
            cleanText(item.vendor_name),
            cleanText(item.payment_made_number),
            cleanText(getPaymentMethod(item)),
            cleanText(item.total_amount),
            cleanText(item.total_paid_amount),
            cleanText(item.total_balance),
            cleanText(item.status),
        ]));

        // ================= TABLE (PURE BLACK & WHITE) =================
        autoTable(doc, {
            startY: 30,

            head: [[
            'Sl No',
            'Date',
            'Vendor Name',
            'Payment Number',
            'Payment Method',
            'Total Amount Paid',
            'Total Payment Paid',
            'Balance Amount',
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
            0: { cellWidth: 10, halign: 'center' },
            1: { cellWidth: 20, halign: 'center' },
            2: { cellWidth: 35 },
            3: { cellWidth: 25 },
            3: { cellWidth: 25 },
            4: { cellWidth: 22, halign: 'right' },
            5: { cellWidth: 22, halign: 'right' },
            6: { cellWidth: 22, halign: 'right' },
            7: { cellWidth: 22, halign: 'right' },
            8: { cellWidth: 18, halign: 'center' },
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

        // ================= Summary =================
        const finaly = doc.lastAutoTable.finalY + 10;

        doc.setFontSize(11)
        doc.setFont('helvetica', 'bold')

        doc.text(`Total Amount: ${Number(totalAmount || 0).toLocaleString()}`, 14, finaly)
        doc.text(`Total Payment Paid: ${Number(totalPaidAmount || 0).toLocaleString()}`, 14, finaly + 7)
        doc.text(`Balance Amount: ${Number(totalBalanceAmount || 0).toLocaleString()}`, 14, finaly + 14)


        doc.save('Payment_Made_Summary_Report.pdf');

        } catch (error) {
        console.log('PDF Error:', error);
        toast.error('Failed to generate PDF');
        }
    };

    const totalAmount = filteredData.reduce((sum, item) => sum + Number(item.total_amount || 0), 0)
    const totalPaidAmount = filteredData.reduce((sum, item) => sum + Number(item.total_paid_amount || 0), 0)
    const totalBalanceAmount = filteredData.reduce((sum, item) => sum + Number(item.total_balance || 0), 0)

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

            <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
                <div className='flex flex-col md:flex-row items-center justify-between mb-6 gap-3'>
                    <h2 className='text-2xl font-semibold'>Payment Made Summary Report</h2>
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
                                            <th className='px-2 py-2'>Payment Number</th>
                                            <th className='px-2 py-2'>Payment Method</th>
                                            <th className='px-2 py-2'>Total Amount Paid</th>
                                            <th className='px-2 py-2'>Total Payment Paid</th>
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
                                                    <td className='px-2 py-2 whitespace-nowrap'>{new Date(item.date).toLocaleDateString('en-GB')}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.vendor_name}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.payment_made_number}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{getPaymentMethod(item)}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.total_amount}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.total_paid_amount}</td>
                                                    <td className='px-2 py-2 whitespace-nowrap'>{item.total_balance}</td>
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
                                        ₹ {Number(totalAmount || 0).toLocaleString()}
                                    </h6>
                                </div>

                                <div className='border border-green-300 rounded-lg p-5 justify-center items-center text-center'>
                                    <p className="font-bold mb-1 text-lg text-green-500">Total Payment Payed</p>
                                    <h6 className="font-semibold text-2xl mt-2 text-green-700">
                                        ₹ {Number(totalPaidAmount || 0).toLocaleString()}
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
            <CPMSREmailModal
                isOpen={showEmailModal}
                report={filteredData}
                onClose={() => setShowEmailModal(false)}
            />
        )}

        {showWhatsappModal && (
            <CPMSRWhatsAppModal
                isOpen={showWhatsappModal}
                data={filteredData}
                onClose={() => setShowWhatsappModal(false)}
            />
        )}
    </div>
  )
}
