import React, { useEffect, useState } from 'react'
import TopNavbar from '../Topnavbar';
import CompanySidebar from './Company_sidebar';
import { 
    FaCommentAlt, FaEdit, FaEnvelope, FaFilePdf, 
    FaHistory, 
    FaPrint, FaShare, FaShareAlt, FaToggleOff, 
    FaToggleOn, FaTrashAlt, 
    FaWhatsapp
} from 'react-icons/fa';
import axios from 'axios';
import config from '../../utils/config';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import {jsPDF} from "jspdf"
import CommentModal from './CommentModal';
import EmailModal from './EmailModal';
import WhatsAppModal from './WhatsAppModal';
import HistoryModal from './HistoryModal';

export default function PriceOverview() {

    const {id} = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    console.log('userId', userId)
    console.log('token', token)

    const [selectedPriceList, setSelectedPriceList] = useState(null)
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [showCommentModal, setShowCommentModal] = useState(false)
    const [showHistoryModal, setShowHistoryModal] = useState(false)
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);
    
    const fetchSinglePriceList = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_price_list/${id}`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                setSelectedPriceList(res.data.data)
            }else{
                toast.error('Failed to fetch selected price list')
            }
        }catch(error){
            console.error('Failed to fetch the selected price list:', error)
            toast.error('Failed to fetch selected price list')
        }
    }

    useEffect(() => {
        fetchSinglePriceList()
    },[id])
    console.log('Selected Price List', selectedPriceList)

    const handleEdit = () => {
        navigate(`/edit_price_list/${selectedPriceList.id}`)
    }

    const handleDelete = async() => {
        if (!selectedPriceList) {
            toast.error("Please select a price list to export.");
            return;
        }

        const confirmDelete = window.confirm('Are you sure you want to delete this price list?')
        if(!confirmDelete)
            return

        try{
            const deleteRes = await axios.delete(`${config.baseurl}delete_price_list/${id}/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization': `Token ${token}`
                }
            })

            if(deleteRes.status === 200){
                toast.success('Price List deleted succesfully')
                setSelectedPriceList(null)
                navigate('/price_list')
            }else{
                toast.error('Error while deleting price list')
            }
        }catch(error){
            console.error('Failed to delete the price list:', error)
            toast.error('Error while deleting price list')
        }
    }

    const handleStatus = async() => {
        if(!selectedPriceList) 
            return

        try {
            const statusRes = await axios.put(`${config.baseurl}update_status/${selectedPriceList.id}/`,{},{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(statusRes.status === 200){
                setSelectedPriceList(prev => ({
                    ...prev,
                    status:statusRes.data.status
                }))
                toast.success(`Status of ${selectedPriceList.id} updated successfully`)
            }else{
                toast.error(`Failed to activate the status of ${selectedPriceList.id}`)
            }
        }catch(error){
            console.error(`Failed to activate the status of ${selectedPriceList.id}:`,error)
            toast.error(`Failed to activate the status of ${selectedPriceList.id}`)
        }
    }

    const handlePrint = () => {
        if (!selectedPriceList) {
            toast.error("Please select a price list to print.");
            return;
        }

        const printWindow = window.open("", "_blank");
        if (!printWindow) {
            toast.error("Unable to open print window.");
            return;
        }

        const formatDate = (date) =>
            date ? new Date(date).toLocaleDateString("en-GB") : "-";

        // ---------- ITEM TABLE ----------
        let itemTableHTML = "";

        if (
            selectedPriceList.tax_preference ===
                "Enter rate individually for each item" &&
            selectedPriceList.item_data?.length
        ) {
            itemTableHTML = `
                <div class="section">
                    <h3>Tax preference Details</h3>

                    <table>
                        <thead>
                            <tr>
                                <th>#</th>
                                <th class="center">Item Name</th>
                                <th class="center">Standard Rate</th>
                                <th class="center">Custom Rate</th>
                            </tr>
                        </thead>
                        <tbody>
                            ${selectedPriceList.item_data
                                .map(
                                    (item, i) => `
                                <tr>
                                    <td>${i + 1}</td>
                                    <td class="center">${item.item_name || "-"}</td>
                                    <td class="center">${item.standard_rate || "-"}</td>
                                    <td class="center">${item.custom_rate || "-"}</td>
                                </tr>
                            `
                                )
                                .join("")}
                        </tbody>
                    </table>
                </div>
            `;
        }

        // ---------- HTML ----------
        const html = `
        <html>
        <head>
            <title>Price List Overview</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    padding: 30px;
                    color: #222;
                }

                h1 {
                    text-align: center;
                    margin-bottom: 5px;
                }

                .sub-header {
                    text-align: center;
                    font-size: 12px;
                    margin-bottom: 20px;
                    color: #666;
                }

                .section {
                    margin-bottom: 20px;
                }

                .section h3 {
                    border-bottom: 2px solid #000;
                    padding-bottom: 5px;
                    margin-bottom: 10px;
                }

                /* -------- BASIC DETAILS GRID -------- */
                .grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 10px 40px;
                    font-size: 14px;
                }

                .grid div {
                    padding: 4px 0;
                }

                /* -------- TABLE -------- */
                table {
                    width: 100%;
                    border-collapse: collapse;
                    margin-top: 10px;
                    font-size: 14px;
                }

                th, td {
                    border: 1px solid #000;
                    padding: 8px;
                    text-align: left;
                }

                th {
                    background-color: #f2f2f2;
                }

                tr:nth-child(even) {
                    background-color: #fafafa;
                }

                .right {
                    text-align: right;
                }

                @media print {
                    body {
                        padding: 10px;
                    }
                }
            </style>
        </head>

        <body>

            <h1>Price List Overview</h1>
            <div class="sub-header">Generated on: ${new Date().toLocaleDateString("en-GB")}</div>

            <!-- CREATED INFO -->
            <div class="section">
                <div class='margin-bottom: 8px'><strong>Created At:</strong> ${formatDate(selectedPriceList.created_at)}</div>
                <div class='margin-bottom: 8px'><strong>Created By:</strong> ${selectedPriceList.user_name || "-"}</div>
            </div>

            <!-- BASIC DETAILS (2x2 GRID) -->
            <div class="section">
                <h3>Basic Details</h3>

                <div class="grid">
                    <div><strong>Price Name:</strong> ${selectedPriceList.price_name || "-"}</div>
                    <div><strong>Type:</strong> ${selectedPriceList.type || "-"}</div>

                    <div><strong>Tax Preference:</strong> ${selectedPriceList.tax_preference || "-"}</div>
                    <div><strong>Description:</strong> ${selectedPriceList.description || "-"}</div>
                </div>
            </div>

            ${
                selectedPriceList.tax_preference ===
                "Markup/Markdown the item rate by percentage"
                    ? `
            <!-- TAX DETAILS TABLE -->
            <div class="section">
                <h3>Tax Preference Details</h3>

                <table>
                    <thead>
                        <tr>
                            <th>#</th>
                            <th class='center'>Percentage Value</th>
                            <th class='center'>Percentage Type</th>
                            <th class='center'>Round Off</th>
                        </tr>
                    </thead>
                    <tbody>
                    ${[selectedPriceList].map((items, index) =>`
                        <tr>
                            <td class='center'>${index + 1}</td>
                            <td class='center'>${items.percentage_value}</td>
                            <td class='center'>${items.percentage_type}</td>
                            <td class='center'>${items.round_off}</td>
                        </tr>    
                    `).join('')}
                    </tbody>
                </table>
            </div>
            `
                    : ""
            }

            ${itemTableHTML}

        </body>
        </html>
        `;

        printWindow.document.write(html);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
    };

    const handleComment = () => {
        setShowCommentModal(true)
    }

    const handlePdf = () => {
        if (!selectedPriceList) {
            toast.error("Please select a price list to export.");
            return;
        }

        try {
            const doc = new jsPDF();
            const pageWidth = doc.internal.pageSize.getWidth();
            const margin = 15;
            let cursorY = 20;

            const lineGap = 8;

            const checkPageBreak = () => {
                if (cursorY > 270) {
                    doc.addPage();
                    cursorY = 20;
                }
            };

            // ---------------- HEADER ----------------
            doc.setFont("helvetica", "bold");
            doc.setFontSize(18);
            doc.text("Price List Overview", margin, cursorY);

            doc.setFont("helvetica", "normal");
            doc.setFontSize(10);
            doc.text(
                `Generated on: ${new Date().toLocaleDateString("en-GB")}`,
                pageWidth - margin,cursorY,{ align: "right" }
            );

            cursorY += 10;

            doc.setDrawColor(180);
            doc.line(margin, cursorY, pageWidth - margin, cursorY);

            cursorY += 10;

            // ---------------- SECTION TITLE ----------------
            const sectionTitle = (title) => {
                doc.setFont("helvetica", "bold");
                doc.setFontSize(12);
                doc.setTextColor(40);

                doc.text(title.toUpperCase(), margin, cursorY);

                cursorY += 6;

                doc.setDrawColor(220);
                doc.line(margin, cursorY, pageWidth - margin, cursorY);

                cursorY += 6;
            };

            // ---------------- SINGLE FIELD ----------------
            const addField = (label, value) => {
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);

                doc.text(label, margin, cursorY);

                doc.setFont("helvetica", "bold");
                doc.text(value || "-", margin + 40, cursorY);

                cursorY += lineGap;
            };

            // ---------------- 2 COLUMN FIELD ----------------
            const addFieldRow = (label1, value1, label2, value2) => {
                const colGap = 10;
                const colWidth = (pageWidth - margin * 2 - colGap) / 2;

                // LEFT
                doc.setFont("helvetica", "normal");
                doc.setFontSize(10);
                doc.text(label1, margin, cursorY);

                doc.setFont("helvetica", "bold");
                const leftText = doc.splitTextToSize(value1 || "-", colWidth - 35);
                doc.text(leftText, margin + 35, cursorY);

                // RIGHT
                const rightX = margin + colWidth + colGap;

                doc.setFont("helvetica", "normal");
                doc.text(label2, rightX, cursorY);

                doc.setFont("helvetica", "bold");
                const rightText = doc.splitTextToSize(value2 || "-", colWidth - 35);
                doc.text(rightText, rightX + 35, cursorY);

                // HEIGHT FIX
                const maxLines = Math.max(leftText.length, rightText.length);
                cursorY += maxLines * lineGap;
            };

            // ---------------- CREATED INFO ----------------
            sectionTitle("Created Info");

            addField(
                "Created At:", selectedPriceList.created_at
                    ? new Date(selectedPriceList.created_at).toLocaleDateString("en-GB")
                    : "-"
            );

            addField("Created By:", selectedPriceList.user_name);

            cursorY += 4;
            checkPageBreak();

            // ---------------- BASIC DETAILS ----------------
            sectionTitle("Basic Details");

            addFieldRow(
                "Price Name:", selectedPriceList.price_name,
                "Type:", selectedPriceList.type
            );

            addFieldRow(
                "Tax Preference:", selectedPriceList.tax_preference,
                "Description:", selectedPriceList.description || "-"
            );

            cursorY += 4;
            checkPageBreak();

            // ---------------- TAX DETAILS ----------------
            if (selectedPriceList.tax_preference === "Markup/Markdown the item rate by percentage") {
                sectionTitle("Tax Preference Details");

                addField("Percentage Type:", selectedPriceList.percentage_type);
                addField("Percentage Value:", selectedPriceList.percentage_value);
                addField("Round Off:", selectedPriceList.round_off);

                checkPageBreak();
            }

            // ---------------- TABLE ----------------
            if (
                selectedPriceList.tax_preference === "Enter rate individually for each item" &&
                selectedPriceList.item_data?.length
            ) {
                sectionTitle("Item Preference Details");

                const c1 = margin;
                const c2 = pageWidth / 2;
                const c3 = pageWidth - margin;

                // HEADER
                doc.setFillColor(230, 230, 230);
                doc.rect(margin, cursorY, pageWidth - margin * 2, 8, "F");

                doc.setFont("helvetica", "bold");
                doc.setFontSize(10);

                doc.text("Item Name", c1 + 2, cursorY + 6);
                doc.text("Standard Rate", c2, cursorY + 6);
                doc.text("Custom Rate", c3, cursorY + 6, { align: "right" });

                cursorY += 12;

                // ROWS
                doc.setFont("helvetica", "normal");

                selectedPriceList.item_data.forEach((item, index) => {
                    checkPageBreak();

                    if (index % 2 === 0) {
                        doc.setFillColor(248, 248, 248);
                        doc.rect(margin,cursorY - 4,pageWidth - margin * 2,8,"F");
                    }

                    doc.text(item.item_name || "-", c1 + 2, cursorY);
                    doc.text(String(item.standard_rate || "-"), c2, cursorY);
                    doc.text(String(item.custom_rate || "-"), c3, cursorY, {
                        align: "right",
                    });

                    cursorY += 8;
                });
            }

            // ---------------- FOOTER ----------------
            cursorY += 10;

            doc.setDrawColor(200);
            doc.line(margin, cursorY, pageWidth - margin, cursorY);

            cursorY += 6;

            doc.setFont("helvetica", "italic");
            doc.setFontSize(9);

            doc.save(`${selectedPriceList.price_name || "PriceList"}.pdf`);
            toast.success("PDF Exported successfully");

        } catch (error) {
            console.error("Error while exporting PDF:", error);
            toast.error("Failed to export PDF file.");
        }
    };

    const handleHistory = () => {
        setShowHistoryModal(true)
    }

    const status = selectedPriceList?.status

    return (
        <div className='h-screen flex flex-col bg-slate-100'>
            
            {/* Top Navbar */}
            <TopNavbar
                isOpen={sidebarOpen}
                onToggle={() => setSidebarOpen(!sidebarOpen)}
            />

            <div className='flex flex-1 pt-16 overflow-hidden'>
                
                {/* Sidebar */}
                <CompanySidebar
                    open={sidebarOpen}
                    setOpen={setSidebarOpen}
                />

                {/* Main Content */}
                <div className='flex flex-1 p-4 md:p-6 overflow-y-auto'>
                    <div className='w-full max-w-6xl mx-auto space-y-6'>
                        
                        {/* Header */}
                        <h2 className='text-2xl font-bold text-slate-800'>
                            Price List Overview
                        </h2>

                        {/* Card */}
                        <div className='bg-white p-4 md:p-6 rounded-2xl shadow-sm border border-slate-200'>
                            <div className='flex flex-col mb-6'>
                                <div className='flex gap-2 text-sm text-slate-600 mb-1'>
                                    <span className='font-semibold'>Created at:</span>
                                    <span>
                                        {selectedPriceList?.created_at 
                                            ? new Date(selectedPriceList?.created_at).toLocaleDateString('en-GB')
                                            : 'N/A'
                                        }
                                    </span>
                                </div>

                                <div className='flex gap-2 text-sm text-slate-600'>
                                    <span className='font-semibold'>Created by:</span>
                                    <span>{selectedPriceList?.user_name || "N/A"}</span>
                                </div>
                            </div>

                            <div className='mb-4 w-full'>
                                
                                {/* Button Group */}
                                <div className='flex flex-col md:flex-row md:flex-wrap gap-3 w-full'>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-yellow-500 hover:bg-yellow-600 rounded-lg shadow-sm transition'
                                        onClick={() => handleEdit()}
                                    >
                                        <FaEdit /> Edit
                                    </button>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg shadow-sm transition'
                                        onClick={() => handleDelete()}
                                    >
                                        <FaTrashAlt /> Delete
                                    </button>

                                    <button 
                                        className={`w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 rounded-lg shadow-sm transition
                                            ${status
                                                ? 'bg-green-600 hover:bg-green-700'
                                                : 'bg-slate-600 hover:bg-slate-700'
                                            }
                                        `}
                                        onClick={() => handleStatus()}
                                    >
                                        {status ? <FaToggleOn/> : <FaToggleOff/>}
                                        {status ? 'Active' : 'Inactive'}
                                    </button>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 hover:bg-blue-600 rounded-lg shadow-sm transition'
                                        onClick={() => handlePrint()}
                                    >
                                        <FaPrint /> Print
                                    </button>

                                    <div className="relative inline-block w-full md:flex-1">
                                        {/* Share Button */}
                                        <button
                                            type="button"
                                            aria-label="Share Leads"
                                            onClick={() => setDropdownOpen(!dropdownOpen)}
                                            className="w-full flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 
                                                rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
                                        >
                                            <FaShareAlt className="text-base" />
                                            <span>Share</span>
                                        </button>

                                        {/* Dropdown */}
                                        {dropdownOpen && (
                                            <div className="absolute right-0 mt-2 w-60 bg-white border border-gray-200 rounded-xl
                                                shadow-xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150"
                                            >
                                                
                                                {/* Email */}
                                                <button
                                                    onClick={() => {
                                                        setShowEmailModal(true);
                                                        setDropdownOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 
                                                            hover:bg-gray-100 transition"
                                                >
                                                    <FaEnvelope className="text-blue-500 text-base" />
                                                    <span className="font-medium">Share via Email</span>
                                                </button>

                                                {/* Divider */}
                                                <div className="h-px bg-gray-200 mx-3"></div>

                                                {/* WhatsApp */}
                                                <button
                                                    onClick={() => {
                                                        setShowWhatsappModal(true);
                                                        setDropdownOpen(false);
                                                    }}
                                                    className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 
                                                            hover:bg-gray-100 transition"
                                                >
                                                    <FaWhatsapp className="text-green-500 text-base" />
                                                    <span className="font-medium">Share via WhatsApp</span>
                                                </button>
                                            </div>
                                        )}
                                    </div>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-500 hover:bg-purple-600 rounded-lg shadow-sm transition'
                                        onClick={() => handleComment()}
                                    >
                                        <FaCommentAlt /> Comment
                                    </button>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-rose-500 hover:bg-rose-600 rounded-lg shadow-sm transition'
                                        onClick={() => handlePdf()}
                                    >
                                        <FaFilePdf /> Pdf
                                    </button>

                                    <button 
                                        className='w-full md:flex-1 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-600 hover:bg-slate-700 rounded-lg shadow-sm transition'
                                        onClick={() => handleHistory()}
                                    >
                                        <FaHistory /> History
                                    </button>
                                </div>

                            </div>

                            <div className='border rounded-lg p-4'>
                                <h3 className='font-extrabold mb-3 text-center'>BASIC DETAILS</h3>
                                <div className='grid grid-cols-1 gap-4'>
                                    <div>
                                        <label className="text-base font-semibold">Price Name</label>
                                        <input
                                            type="text"
                                            className="w-full border rounded px-2 py-1 bg-slate-100"
                                            value={selectedPriceList?.price_name || ''}
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div>
                                        <label className="text-base font-semibold">Type</label>
                                        <input
                                            type="text"
                                            className="w-full border rounded px-2 py-1 bg-slate-100"
                                            value={selectedPriceList?.type || ''}
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div>
                                        <label className="text-base font-semibold">Tax Preference</label>
                                        <input
                                            type="text"
                                            className="w-full border rounded px-2 py-1 bg-slate-100"
                                            value={selectedPriceList?.tax_preference || ''}
                                            readOnly
                                            disabled
                                        />
                                    </div>

                                    <div>
                                        <label className="text-base font-semibold">Description</label>
                                        <input
                                            type="text"
                                            className="w-full border rounded px-2 py-1 bg-slate-100"
                                            value={selectedPriceList?.description || ''}
                                            readOnly
                                            disabled
                                        />
                                    </div>
                                </div>

                                {selectedPriceList?.tax_preference === 'Markup/Markdown the item rate by percentage' && (
                                    <div className='mt-6'>
                                        <h4 className='font-extrabold mb-2 text-center'>TAX PREFERENCE DETAILS</h4>

                                        <div className='grid grid-cols-1 gap-4'>
                                            <div>
                                                <label className="text-base font-semibold">Percentage Type</label>
                                                <input
                                                    type="text"
                                                    className="w-full border rounded px-2 py-1 bg-slate-100"
                                                    value={selectedPriceList?.percentage_type || ''}
                                                    readOnly
                                                    disabled
                                                />
                                            </div>

                                            <div>
                                                <label className="text-base font-semibold">Percentage Value</label>
                                                <input
                                                    type="text"
                                                    className="w-full border rounded px-2 py-1 bg-slate-100"
                                                    value={selectedPriceList?.percentage_value || ''}
                                                    readOnly
                                                    disabled
                                                />
                                            </div>

                                            <div>
                                                <label className="text-base font-semibold">Round Off</label>
                                                <input
                                                    type="text"
                                                    className="w-full border rounded px-2 py-1 bg-slate-100"
                                                    value={selectedPriceList?.round_off || ''}
                                                    readOnly
                                                    disabled
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {selectedPriceList?.tax_preference === 'Enter rate individually for each item' && (
                                    <div className='mt-6'>
                                        <h4 className='font-extrabold mb-2 text-center'>TAX PREFERENCE DETAILS</h4>

                                        {selectedPriceList?.item_data?.length > 0 ? (
                                            selectedPriceList.item_data.map((item, index) => (
                                                <div key={index} className='border p-4 rounded-lg mb-4'>
                                                    <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                                                        <div>
                                                            <label className="text-base font-semibold">Item Name</label>
                                                            <input
                                                                type="text"
                                                                className="w-full border rounded px-2 py-1 bg-slate-100"
                                                                value={item.item_name || ''}
                                                                readOnly
                                                                disabled
                                                            />
                                                        </div>

                                                        <div>
                                                            <label className="text-base font-semibold">Standard Rate</label>
                                                            <input
                                                                type="text"
                                                                className="w-full border rounded px-2 py-1 bg-slate-100"
                                                                value={item.standard_rate || ''}
                                                                readOnly
                                                                disabled
                                                            />
                                                        </div>
                                                        <div>
                                                            <label className="text-base font-semibold">Custom Rate</label>
                                                            <input
                                                                type="text"
                                                                className="w-full border rounded px-2 py-1 bg-slate-100"
                                                                value={item.custom_rate || ''}
                                                                readOnly
                                                                disabled
                                                            />
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <p className='text-center'>No Item data Available</p>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                       
                    </div>
                </div>
            </div>

            {showCommentModal && (
                <CommentModal
                    isOpen={showCommentModal}
                    onSelect={selectedPriceList}
                    onClose={() => setShowCommentModal(false)}
                />
            )}

            {showHistoryModal && (
                <HistoryModal
                    isOpen={showHistoryModal}
                    onSelect={selectedPriceList}
                    onClose={() => setShowHistoryModal(false)}
                />
            )}

            {showEmailModal && (
                <EmailModal
                    isOpen={showEmailModal}
                    onSelect={selectedPriceList}
                    onClose={() => setShowEmailModal(false)}
                />
            )}

            {showWhatsappModal && (
                <WhatsAppModal
                    isOpen={showWhatsappModal}
                    onSelect={selectedPriceList}
                    onClose={() => setShowWhatsappModal(false)}
                />
            )}
        </div>
    )
}