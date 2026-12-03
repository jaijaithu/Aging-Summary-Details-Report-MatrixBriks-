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
import CPMREmailModal from './CPMREmailModal'
import CPMRWhatsAppModal from './CPMRWhatsAppModal'

export default function CompanyPaymentMadeReport() {

    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [filter, setFilter] = useState('All')
    const [startDate, setStartDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [search, setSearch] = useState('')
    const [paymentMadeTransactions, setPaymentMadeTransactions] = useState([])
    const [vendors, setVendors] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [customizeReportOpen, setCustomizeReportOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);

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
    console.log('Payment Made:', paymentMadeTransactions)
    console.log('Vendors:', vendors)

    const gpData = Object.values(
        paymentMadeTransactions.reduce((records, item) => {

            const pmId = item.payment_made?.id;

            if (!records[pmId]) {
                records[pmId] = {
                    payment_made: item.payment_made,
                    transactions: []
                };
            }

            records[pmId].transactions.push(item);

            return records;
        }, {})
    );

    const getOpeningBalance = (vendorId) => {
        const vendor = vendors.find(v => Number(v.id) === Number(vendorId))

        return vendor?.opening_balance || "0.00"
    }

    const getBalanceAmt = (vendorId) => {
        const vendor = vendors.find(v => Number(v.id) === Number(vendorId))

        return vendor?.balance || "0.00"
    }

    const getGrandTotal = (rec) => {
        console.log('Grand Total Rec:', rec)

        switch(rec.transaction_type){
            case 'opening_balance':
                console.log('Opening Balance:', rec.payment_made?.vendor)
                return getOpeningBalance(rec.payment_made?.vendor);

            case 'purchase_bill':
                console.log('Purchase Bill Total:', rec.payment_bill?.grand_total)
                return rec.purchase_bill?.grand_total || '0.00';

            case 'recurring_bill':
                console.log('Recurring Bill Total:', rec.recurring_bill?.grand_total)
                return rec.recurring_bill?.grand_total || '0.00';

            case 'debit_note':
                console.log('Debit Note Total:', rec.debit_note?.grand_total)
                return rec.debit_note?.grand_total || '0.00'

            default:
                return '0.00'
        }
    }

    const getBalanceAmount = (rec) => {
        console.log('Balance Rec:', rec)

        switch(rec.transaction_type){
            case 'opening_balance':
                console.log('Opening Balance Balance:', rec.payment_made?.vendor)
                return getBalanceAmt(rec.payment_made?.vendor);

            case 'purchase_bill':
                console.log('Purchase Bill Balance:', rec.purchase_bill?.balance)
                return rec.purchase_bill?.balance || '0.00';

            case 'recurring_bill':
                console.log('Recurring Bill Balance:', rec.recurring_bill?.balance)
                return rec.recurring_bill?.balance || '0.00';

            case 'debit_note':
                console.log('Debit Note Balance:', rec.debit_note?.balance_amount)
                return rec.debit_note?.balance_amount || '0.00'

            default:
                return '0.00'
        }
    }

    const getDate = (dt) => {
        switch (dt.transaction_type) {
            case "purchase_bill":
                return dt.purchase_bill?.bill_date
                    ? new Date(dt.purchase_bill.bill_date).toLocaleDateString('en-GB')
                    : "-";

            case "recurring_bill":
                return dt.recurring_bill?.created_at
                    ? new Date(dt.recurring_bill?.created_at).toLocaleDateString('en-GB')
                    : "-";

            case "opening_balance":
                return dt.payment_made?.date
                    ? new Date(dt.payment_made.date).toLocaleDateString('en-GB')
                    : "-";

            case "debit_note":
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

    const getTransactionType = (dt) => {
        switch (dt.transaction_type) {
            case "purchase_bill":
                return "Purchase Bill";

            case "recurring_bill":
                return "Recurring Bill";

            case "opening_balance":
                return "Opening Balance";

            case "debit_note":
                return "Debit Note";

            default:
                return "-";
        }
    }

    const getPaymentMethod = (dt) => {
        switch (dt.transaction_type) {
            case "purchase_bill":
                return dt.purchase_bill?.payment_mode_name || dt.purchase_bill?.payment_mode|| "-";

            case "recurring_bill":
                return dt.recurring_bill?.payment_method_name || dt.recurring_bill?.payment_methods || "-";

            case "opening_balance":
                return dt.payment_made?.payment_method_name || dt.payment_made?.payment_method || "-";

            case "debit_note":
                return dt.debit_note?.payment_method || dt.debit_note?.payment_method_name || "-";

            default:
                return dt.payment_made?.created_at
                    ? new Date(dt.payment_made.created_at).toLocaleDateString('en-GB')
                    : "-";
        }
    }

    const getFilterDate = (rec) => {
        switch (rec.transaction_type) {
            case "purchase_bill":
                return rec.purchase_bill?.bill_date|| "-";

            case "recurring_bill":
                return rec.recurring_bill?.recuring_bill_date || "-";

            case "opening_balance":
                return rec.payment_made?.date || "-";

            case "bebit_note":
                return rec.payment_made?.debitnote_date || "-";

                default:
                return rec.payment_made?.created_at
                    ? new Date(rec.payment_made.created_at).toLocaleDateString('en-GB')
                    : "-";
        }
    }

    const filteredData = gpData
        .map(group => ({
            ...group,
            transactions: group.transactions.filter(rec => {

                // ===== Date Filter =====
                const recordDate = getFilterDate(rec);

                let matchesDate = true;

                if (startDate || toDate) {
                    if (!recordDate) {
                        matchesDate = false;
                    } else {
                        const date = new Date(recordDate);

                        const fromDate = startDate ? new Date(startDate) : null;
                        const endDate = toDate ? new Date(toDate) : null;

                        if (endDate) {
                            endDate.setHours(23, 59, 59, 999);
                        }

                        matchesDate =
                            (!fromDate || date >= fromDate) &&
                            (!endDate || date <= endDate);
                    }
                }

                // ===== Search Filter =====
                const searchLower = search.toLowerCase().trim();

                const paymentNumber = String(
                    rec.payment_made?.payment_made_number || ''
                ).toLowerCase();

                const transactionType = String(
                    getTransactionType(rec) || ''
                ).toLowerCase();

                const vendorName = String(
                    getVendorName(rec) || ''
                ).toLowerCase();

                const paymentMethod = String(
                    getPaymentMethod(rec) || ''
                ).toLowerCase();

                const billNumber = String(
                    rec.purchase_bill?.bill_no ||
                    rec.recurring_bill?.recurring_bill_number ||
                    rec.debit_note?.debitnote_number ||
                    ''
                ).toLowerCase();

                const dateText = String(
                    getDate(rec) || ''
                ).toLowerCase();

                const totalAmount = String(
                    getGrandTotal(rec) || ''
                ).toLowerCase();

                const balanceAmount = String(
                    getBalanceAmount(rec) || ''
                ).toLowerCase();

                const matchesSearch =
                    !searchLower ||
                    paymentNumber.includes(searchLower) ||
                    transactionType.includes(searchLower) ||
                    vendorName.includes(searchLower) ||
                    paymentMethod.includes(searchLower) ||
                    billNumber.includes(searchLower) ||
                    dateText.includes(searchLower) ||
                    totalAmount.includes(searchLower) ||
                    balanceAmount.includes(searchLower);

                return matchesDate && matchesSearch;
            })
        }))
        .filter(group => group.transactions.length > 0);    const totalAmount = filteredData.reduce((sum, item) => {
            return(
                sum +
                item.transactions.reduce((s,rec) => {
                    return s + Number(getGrandTotal(rec) || 0)
                },0)
            )
        }, 0)

    const totalBalanceAmount = filteredData.reduce((sum, item) => {
        return(
            sum +
            item.transactions.reduce((s,rec) => {
                return s + Number(getBalanceAmount(rec) || 0)
            },0)
        )
    }, 0)

    const handleExcel = async () => {
        try {
            const excelData = [];

            filteredData.forEach((group, groupIndex) => {
                group.transactions.forEach((rec, index) => {
                    excelData.push({
                        'Sl.No': index + 1,
                        Date: getDate(rec),
                        'Payment Number': rec.payment_made?.payment_made_number,
                        'Vendor Name': getVendorName(rec),
                        'Payment Method': getPaymentMethod(rec),
                        'Bill Number':
                            rec.purchase_bill?.bill_no ||
                            rec.recurring_bill?.recurring_bill_number ||
                            rec.debit_note?.debitnote_number ||
                            '-',
                        'Total Amount Paid': getGrandTotal(rec),
                        'Balance Amount': getBalanceAmount(rec),
                    });
                });
            });

            // TOTAL ROWS
            excelData.push({});

            excelData.push({
                'Vendor Name': 'TOTAL AMOUNT',
                'Total Amount Paid': Number(totalAmount || 0),
            });

            excelData.push({
                'Vendor Name': 'TOTAL BALANCE',
                'Balance Amount': Number(totalBalanceAmount || 0),
            });

            const worksheet = XLSX.utils.json_to_sheet(excelData);
            const workbook = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Payment Report');

            const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
            const data = new Blob([excelBuffer], {
                type: 'application/octet-stream',
            });

            saveAs(data, 'Staff_Payment_Made_Report.xlsx');
        } catch (error) {
            console.error(error);
            toast.error('Excel export failed');
        }
    };   

    const handlePrint = () => {
        const win = window.open('', '_blank');

        const html = `
        <html>
        <head>
            <title>Payment Report</title>
            <style>
                body { font-family: Arial; padding: 20px; }
                table { width:100%; border-collapse:collapse; font-size:12px; }
                th,td { border:1px solid #ddd; padding:6px; text-align:center; }
                th { background:#f3f3f3; }
                .group { background:#dbeafe; font-weight:bold; text-align:left; }
            </style>
        </head>

        <body>
            <h3 style="text-align:center;">Staff Payment Made Report</h3>

            <table>
                <thead>
                    <tr>
                        <th>Sl</th>
                        <th>Date</th>
                        <th>Payment No</th>
                        <th>Vendor</th>
                        <th>Method</th>
                        <th>Bill No</th>
                        <th>Amount</th>
                        <th>Balance</th>
                    </tr>
                </thead>

                <tbody>
                    ${
                        filteredData.map(group => `
                            <tr>
                                <td colspan="8" class="group">
                                    ${group.payment_made.payment_made_number}
                                </td>
                            </tr>

                            ${group.transactions.map((rec, i) => `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td>${getDate(rec)}</td>
                                    <td>${rec.payment_made?.payment_made_number}</td>
                                    <td>${getVendorName(rec)}</td>
                                    <td>${getPaymentMethod(rec)}</td>
                                    <td>${
                                        rec.purchase_bill?.bill_no ||
                                        rec.recurring_bill?.recurring_bill_number ||
                                        rec.debit_note?.debitnote_number ||
                                        '-'
                                    }</td>
                                    <td>${getGrandTotal(rec)}</td>
                                    <td>${getBalanceAmount(rec)}</td>
                                </tr>
                            `).join('')}
                        `).join('')
                    }
                </tbody>
            </table>

            <h4>Total Amount: ${Number(totalAmount || 0).toLocaleString()}</h4>
            <h4>Total Balance: ${Number(totalBalanceAmount || 0).toLocaleString()}</h4>

        </body>
        </html>
        `;

        win.document.write(html);
        win.document.close();
        win.print();
    };

    const handlePdf = () => {
        const doc = new jsPDF();

        // ===== Report Heading =====
        doc.setFontSize(16);
        doc.setFont('helvetica', 'bold');
        doc.text('Company Payment Made Report', 14, 15);

        // ===== Generated On =====
        doc.setFontSize(10);
        doc.setFont('helvetica', 'normal');
        doc.text(
            `Generated On: ${new Date().toLocaleString('en-GB')}`,
            14,
            22
        );

        const rows = [];

        filteredData.forEach(group => {
            // Group Header Row
            rows.push([
                {
                    content: `Payment No: ${group.payment_made.payment_made_number}`,
                    colSpan: 8,
                    styles: {
                        fillColor: [219, 234, 254],
                        fontStyle: 'bold',
                        textColor: [0, 0, 0]
                    }
                }
            ]);

            // Transaction Rows
            group.transactions.forEach((rec, i) => {
                rows.push([
                    i + 1,
                    getDate(rec),
                    rec.payment_made?.payment_made_number || '-',
                    getVendorName(rec),
                    getPaymentMethod(rec),
                    rec.purchase_bill?.bill_no ||
                    rec.recurring_bill?.recurring_bill_number ||
                    rec.debit_note?.debitnote_number ||
                    '-',
                    Number(getGrandTotal(rec) || 0).toLocaleString(),
                    Number(getBalanceAmount(rec) || 0).toLocaleString(),
                ]);
            });
        });

        autoTable(doc, {
            startY: 30,
            head: [[
                'Sl',
                'Date',
                'Payment No',
                'Vendor',
                'Method',
                'Bill No',
                'Amount',
                'Balance'
            ]],
            body: rows,
            theme: 'grid',
            headStyles: {
                fillColor: [41, 128, 185],
                textColor: 255,
                fontStyle: 'bold'
            },
            styles: {
                fontSize: 9,
                cellPadding: 2
            }
        });

        const finalY = doc.lastAutoTable.finalY;

        // ===== Totals =====
        doc.setFontSize(11);
        doc.setFont('helvetica', 'bold');

        doc.text(
            `Total Amount: ${Number(totalAmount || 0).toLocaleString()}`,
            14,
            finalY + 10
        );

        doc.text(
            `Total Balance: ${Number(totalBalanceAmount || 0).toLocaleString()}`,
            14,
            finalY + 18
        );

        doc.save('Company_Payment_Made_Report.pdf');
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

            <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
                <div className='flex flex-col md:flex-row items-center justify-between mb-6 gap-3'>
                    <h2 className='text-2xl font-semibold'>Payment Made Report</h2>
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
                                            <th className='px-2 py-2'>Payment Made Number</th>
                                            <th className='px-2 py-2'>Vendor Name</th>
                                            <th className='px-2 py-2'>Type</th>
                                            <th className='px-2 py-2'>Payment Method</th>
                                            <th className='px-2 py-2'>Bill Number</th>
                                            <th className='px-2 py-2'>Total Amount Paid</th>
                                            <th className='px-2 py-2'>Balance Amount</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {filteredData.length > 0 ? (
                                            filteredData.map((group, index) => (
                                                <React.Fragment key={group.payment_made?.id || Math.random()}>

                                                    {/* ================= HEADER (PM2, PM3...) ================= */}
                                                    <tr>
                                                        <td
                                                            colSpan="9"
                                                            className="bg-blue-100 font-bold text-left py-2 px-3"
                                                        >
                                                            {group.payment_made?.payment_made_number} - {group.payment_made?.vendor_name}
                                                        </td>
                                                    </tr>

                                                    {/* ================= CHILD ROWS ================= */}
                                                    {group.transactions.map((rec, index) => (
                                                        <tr key={rec.id} className="border-b">

                                                            <td className="px-2 py-2">
                                                                {index + 1}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {getDate(rec)}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {rec.payment_made?.payment_made_number}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {getVendorName(rec)}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {getTransactionType(rec)}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {getPaymentMethod(rec)}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {rec.purchase_bill?.bill_no ||
                                                                    rec.recurring_bill?.recurring_bill_number ||
                                                                    rec.debit_note?.debitnote_number}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {Number(getGrandTotal(rec)).toLocaleString()}
                                                            </td>

                                                            <td className="px-2 py-2">
                                                                {Number(getBalanceAmount(rec)).toLocaleString()}
                                                            </td>
                                                        </tr>
                                                    ))}

                                                    {/* ================= SPACE BETWEEN PM2 / PM3 ================= */}
                                                    <tr>
                                                        <td colSpan="9" className="h-6"></td>
                                                    </tr>

                                                </React.Fragment>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="9" className="text-center py-2">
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
            <CPMREmailModal
                isOpen={showEmailModal}
                onClose={() => setShowEmailModal(false)}
            />
        )}

        {showWhatsappModal && (
            <CPMRWhatsAppModal
                isOpen={showWhatsappModal}
                onClose={() => setShowWhatsappModal(false)}
            />
        )}
    </div>
  )
}
