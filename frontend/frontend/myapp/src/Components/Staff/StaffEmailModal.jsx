import axios from 'axios';
import React, { useEffect, useState } from 'react'
import { toast } from 'react-toastify';
import config from '../../utils/config';
import {jsPDF} from "jspdf"

export default function StaffEmailModal({isOpen, onSelect, onClose}) {

    const token = localStorage.getItem('token')
    const [selectedPriceList, setSelectedPriceList] = useState(null)
    const [emailIds, setEmailIds] = useState("");
    const [description, setDescription] = useState("");

    console.log('onSelect', onSelect)
    const id = onSelect.id
    console.log('id', id)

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

    const handlePdf = () => {
        if(!selectedPriceList){
            toast.error('Please select a price list to export')
            return null
        }

        try{
            const doc = new jsPDF()

            doc.setFont('helvetica','bold')
            doc.setFontSize(18)
            doc.text('Print List Overview', 105, 15, {align: 'center'})

            let startY = 25
            const labelX = 20
            const valueX = 60
            const label2X = 120
            const value2X = 160
            const rowHeight = 7

            const addSectionHeading = (key1, value1, key2, value2) => {
                doc.setFont('helvetica','bold')
                doc.text(`${key1}:`, labelX, startY)

                doc.setFont('helvetica','bold')
                doc.text(`${value1 || ''}:`, valueX, startY)

                if(key2){
                doc.setFont('helvetica','bold')
                doc.text(`${key2}:`, label2X, startY)

                doc.setFont('helvetica','bold')
                doc.text(`${value2 || ''}:`, value2X, startY)
                }

                startY += rowHeight
            }

            // =========================
            // BASIC DETAILS
            // =========================
            doc.setFont("helvetica", "bold");
            doc.setFontSize(14);
            doc.text("BASIC DETAILS", 105, startY, { align: "center" });

            startY += 8;
            doc.setFontSize(12);

            addSectionHeading("Price Name", selectedPriceList.price_name);
            addSectionHeading("Type", selectedPriceList.type);
            addSectionHeading("Tax Preference", selectedPriceList.tax_preference);
            addSectionHeading("Description", selectedPriceList.description);

            addSectionHeading(
                "Created At",
                selectedPriceList.created_at
                    ? new Date(selectedPriceList.created_at).toLocaleDateString("en-GB")
                    : ""
            );

            addSectionHeading("Created By", selectedPriceList.user_name);

            startY += 5;

            // =========================
            // TAX DETAILS
            // =========================
            if (
                selectedPriceList.tax_preference === "Markup/Markdown the item rate by percentage" ||
                selectedPriceList.tax_preference === "Enter rate individually for each item"
            ) {
                doc.setFont("helvetica", "bold");
                doc.setFontSize(14);
                doc.text("TAX PREFERENCE DETAILS", 105, startY, { align: "center" });

                startY += 8;
                doc.setFontSize(12);

                // ✅ Percentage case
                if (selectedPriceList.tax_preference === "Markup/Markdown the item rate by percentage") {
                    addSectionHeading("Percentage Type", selectedPriceList.percentage_type);
                    addSectionHeading("Percentage Value", selectedPriceList.percentage_value);
                    addSectionHeading("Round Off", selectedPriceList.round_off);
                }

                // ✅ Item table case (FIXED)
                else if (
                    selectedPriceList.tax_preference === "Enter rate individually for each item" &&
                    selectedPriceList.item_data &&
                    selectedPriceList.item_data.length > 0
                ) {
                    startY += 5;

                    doc.setFont("helvetica", "bold");
                    doc.text("ITEM DETAILS", 105, startY, { align: "center" });

                    startY += 8;

                    // Table Header
                    doc.setFont("helvetica", "bold");
                    doc.text("Item Name", 20, startY);
                    doc.text("Standard Rate", 90, startY);
                    doc.text("Custom Rate", 160, startY);

                    startY += 6;

                    doc.setFont("helvetica", "normal");

                    // Table Rows
                    selectedPriceList.item_data.forEach((item) => {
                        doc.text(String(item.item_name || ""), 20, startY);
                        doc.text(String(item.standard_rate || ""), 90, startY);
                        doc.text(String(item.custom_rate || ""), 160, startY);

                        startY += 7;

                        // Page break if needed
                        if (startY > 280) {
                            doc.addPage();
                            startY = 20;
                        }
                    });
                }
            }

            // Save PDF
            // doc.save(`${selectedPriceList.price_name || "PriceList"}_Overview.pdf`);
            const pdfBlob = doc.output('blob')
            return pdfBlob
            toast.success("PDF exported successfully!");

        } catch (error) {
            console.error("Error while exporting PDF:", error);
            toast.error("Failed to export PDF file.");
            return null
        }
    }

    const handleSendEmail = async() => {
        if(!emailIds){
            toast.error('Please enter atleast ine email id')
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
            formData.append('file', new File([pdfBlob], 'Price List Overview.pdf', {type: 'application/pdf'}))

            const emailRes = await axios.post(`${config.baseurl}share_via_email/`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('email res', emailRes.data)

            toast.success('Price List Overview shared successfully via Email')
            onClose()
            setEmailIds('')
            setDescription('')
        } catch (error) {
            console.error("Error sharing leads:", error.response?.data || error.message);
            toast.error("Failed to share leads");
        }
    }
    
    if(!isOpen)
        return

  return (
    <div className='fixed inset-0 flex items-center justify-center z-50 bg-black/20'>
        <div className='bg-white rounded-lg p-6 w-full max-w-3xl shadow-lg'>
            <div className='flex justify-between items-center mb-4'>
                <h3 className='text-xl font-bold'>Share Price Overview Via Email</h3>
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
