import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import { FaEnvelope, FaFilePdf, FaPrint, FaRegEnvelope, FaShare, FaShareAlt, FaWhatsapp } from 'react-icons/fa'
import jsPDF from 'jspdf'
import autoTable from "jspdf-autotable";
import CompanyStatementEmailModal from './CompanyStatementEmailModal'
import CompanyStatementWhatsAppModal from './CompanyStatementWhatsAppModal'

export default function CompanyStatement() {

    const token = localStorage.getItem('token')
    const userId = localStorage.getItem('user_id')
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [upi, setUpi] = useState([])
    const [companyDetails, setCompanyDetails] = useState([])
    const [startDate, setStartDate] = useState('')
    const [toDate, setToDate] = useState('')
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [showWhatsappModal, setShowWhatsappModal] = useState(false);

    const fetchCompanyDetails = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_company_profile/`,{
          headers: {
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })

        if(res.status === 200){
          setCompanyDetails(res.data.data)
        }else{
          toast.error('No Data available in Company Details')
        }
      }catch(error){
        console.error('Error while fetching the Company Details:', error)
        toast.error('Failed to fetch the Company Details')
      }
    }

    const fetchUPI = async() => {
      try{
        const res = await axios.get(`${config.baseurl}get_all_company_upi/`,{
          headers: {
            'Content-Type':'application/json',
            'Authorization':`Token ${token}`
          }
        })

        if(res.status === 200){
          setUpi(res.data.data)
        }else{
          toast.error('No Data available in UPI table')
        }
      }catch(error){
        console.error('Error while fetching the UPI data:', error)
        toast.error('Failed to fetch the upi data')
      }
    }

    useEffect(() => {
      fetchUPI()
      fetchCompanyDetails()
    },[])
    console.log('UPI List:', upi)
    console.log('Company Details:', companyDetails)
  
    const filteredData = upi.filter((item) => {
      const itemDate = item.date?.split('T')[0]

      const matchesDate =
        (!startDate || itemDate >= startDate) &&
        (!toDate || itemDate <= toDate)

      return matchesDate
    })
    console.log('filteredData:', filteredData)

    const handlePrint = async() => {
      const printWindow = window.open('','_blank')
      if(!printWindow){
        toast.error('Unable to open print window')
        return
      }

      const formatDate = (date) => {
        return date ? new Date(date).toLocaleDateString('en-GB') : '-'
      }

      let itemTableHTML = ''
      itemTableHTML = `
        <html>
          <head>
            <title>UPI Transaction Statements</title>
            <style>
              body {font-family: Arial; padding:20px;}
              table {width:100%; border-collapse:collapse; margin-top:20px;}
              th, td {border:1px solid #ddd; padding:8px; text-align:center;}
              th {background:#f5f5f5;}
              .right {text-align:right;}
            </style>
          </head>

          <body>
            <h2 style='text-align:center;'>UPI Transaction Statements</h2>
            <div style="display:flex; justify-content:space-between; margin-top:20px;">
              <div style='width:60%'>
                <h4>From</h4>
                <div style='border: 1px solid #ddd; padding:10px;border-radius:5px'>
                  <p><strong>${companyDetails?.company_name}</strong></p>
                  ${companyDetails?.address || ''}
                  ${companyDetails?.city},
                  ${companyDetails?.state} -
                  ${companyDetails?.pincode}
                </div>
              </div>

              <div style="width:30%">
                <h4>Total Amount</h4>
                <div style="border:1px solid #ddd;padding:10px;border-radius:5px;text-align:right;font-weight:bold;">
                    ₹ ${Number(totalAmount).toLocaleString()}
                </div>
              </div>
            </div>

            <table>
              <thead>
                <tr>
                  <th>Sl.No</th>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Party Name</th>
                  <th>Amount</th>
                </tr>
              </thead>

              <tbody>
                ${filteredData.length ? filteredData.map((item, index) => `
                    <tr>
                      <td>${index + 1}</td>
                      <td>${formatDate(item.date)}</td>
                      <td>${item.type}</td>
                      <td>${item.party_name}</td>
                      <td>${item.amount}</td>
                    </tr>
                  `).join('')
                : `<tr>
                    <td colspan='8'>No Item found</td>
                  </tr>`
              }
              </tbody>
            </table>
          </body>
        </html>
      `

      printWindow.document.write(itemTableHTML)
      printWindow.document.close()
      printWindow.focus()
      printWindow.print()
    }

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
        doc.text('UPI Transaction Statement', 105, 15, { align: 'center' });

        // ================= COMPANY DETAILS =================
        doc.setFontSize(12);
        doc.setFont('helvetica', 'normal');

        doc.text('From:', 14, 30);
        doc.text(cleanText(companyDetails?.company_name), 14, 38);
        doc.text(cleanText(companyDetails?.address), 14, 46);
        doc.text(
          cleanText(
            `${companyDetails?.city || ''}, ${companyDetails?.state || ''} - ${companyDetails?.pincode || ''}`
          ),
          14,
          54
        );

        // ================= TOTAL =================
        doc.setFont('helvetica', 'bold');
        doc.text(
          `Total Amount: INR ${Number(totalAmount || 0).toLocaleString()}`,
          140,
          38
        );

        // ================= TABLE DATA =================
        const tableData = filteredData.map((item, index) => ([
          index + 1,
          formatDate(item.date),
          cleanText(item.type),
          cleanText(item.party_name),
          `${Number(item.amount || 0).toLocaleString()}`
        ]));

        // ================= TABLE (PURE BLACK & WHITE) =================
        autoTable(doc, {
          startY: 65,

          head: [[
            'Sl No',
            'Date',
            'Type',
            'Party Name',
            'Amount'
          ]],

          body: tableData,

          styles: {
            font: 'helvetica',
            fontSize: 10,
            cellPadding: 3,
            overflow: 'linebreak'
          },

          headStyles: {
            fontStyle: 'bold'
          },

          columnStyles: {
            0: { cellWidth: 15, halign: 'center' },
            1: { cellWidth: 25, halign: 'center' },
            2: { cellWidth: 30 },
            3: { cellWidth: 35, halign: 'right' }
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

        doc.save('UPI_Transaction_Statement.pdf');

      } catch (error) {
        console.log('PDF Error:', error);
        toast.error('Failed to generate PDF');
      }
    };

    const totalAmount = filteredData.reduce((sum,item) => sum + Number(item.amount || 0),0)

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
                <h2 className='text-2xl font-semibold'>UPI Transaction Statements</h2>
              </div>
              <div className='bg-white p-5 rounded-xl shadow-md border border-slate-300'>
                <div className='mb-6'>
                  <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                    {/* PDF */}
                    <div>
                      <button
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg transition"
                        onClick={handlePdf}
                      >
                        <FaFilePdf/> PDF
                      </button>
                    </div>

                    {/* Print */}
                    <div>
                      <button
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                        onClick={handlePrint}
                      >
                        <FaPrint/> Print
                      </button>
                    </div>

                    {/* Share */}
                    <div className='relative'>
                      <button
                        type='button'
                        aria-label='Share UPI Transaction Statement'
                        onClick={() => setDropdownOpen(!dropdownOpen)}
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium text-white bg-cyan-600 hover:bg-cyan-700 rounded-lg transition"
                      >
                        <FaShareAlt/> Share
                      </button>

                      {dropdownOpen && (
                        <>
                          <div
                            className='fixed inset-0 z-30'
                            onClick={() => setDropdownOpen(false)}
                          />
                          <div className='absolute top-full left-0 mt-1 w-52 bg-white border border-slate-300 rounded-xl shadow-xl z-50 overflow-hidden'>
                            <button
                              onClick={() => {
                                setShowEmailModal(true)
                                setDropdownOpen(false)
                              }}
                              className='w-full flex items-center gap-3 px-4 py-3 transition'
                            >
                              <FaRegEnvelope className='text-red-500'/> Share via Email
                            </button>
                            <button
                              onClick={() => {
                                setShowWhatsappModal(true)
                                setDropdownOpen(false)
                              }}
                              className='w-full flex items-center gap-3 px-4 py-3 transition'
                            >
                              <FaWhatsapp className='text-green-500'/> Share via WhatsApp
                            </button>
                          </div>
                        </>
                      )}
                    </div>

                    {/* from Date */}
                    <div>
                      <input 
                        type="date"
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                      />
                    </div>

                    {/* To Date */}
                    <div>
                      <input 
                        type="date"
                        className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                        value={toDate}
                        onChange={(e) => setToDate(e.target.value)}
                      />
                    </div>
                    

                  </div>
                </div>

                <div className='flex-1 overflow-y-auto p-4'>
                  <div className='max-w-7xl mx-auto p-5 rounded-xl shadow-md border border-slate-300'>
                    <div className='text-center justify-center items-center'>
                        <h3 className='text-xl font-semibold mb-3'>UPI Details</h3>
                    </div>
                    
                    <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mb-5'>
                      <div>
                        <label className="block font-medium mb-1">From</label>
                        <div className='px-4 py-2 border border-slate-300 rounded-lg w-full'>
                          <h4 className='font-semibold'>{companyDetails?.company_name}</h4>
                          <p>{companyDetails?.address}</p>
                          <div className='flex gap-2 flex-wrap'>
                            <span>{companyDetails?.city},</span>
                            <span>{companyDetails?.state} -</span>
                            <span>{companyDetails?.pincode}</span>
                          </div>
                        </div>
                      </div>

                      {/* Total Amount */}
                      <div>
                        <label  className="block font-medium mb-1">Total Amount</label>
                        <input 
                          type="text"
                          className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                          value={totalAmount}
                          readOnly
                        />
                      </div>
                    </div>
                    
                    <div className='border border-slate-300 rounded-xl overflow-x-auto'>
                      <table className='w-full text-center table-auto'>
                        <thead className='border-b uppercase'>
                          <tr>
                            <th className='px-4 py-2 whitespace-nowrap'>Sl No</th>
                            <th className='px-4 py-2 whitespace-nowrap'>Date</th>
                            <th className='px-4 py-2 whitespace-nowrap'>Type</th>
                            <th className='px-4 py-2 whitespace-nowrap'>Party Name</th>
                            <th className='px-4 py-2 whitespace-nowrap'>Amount</th>
                          </tr>
                        </thead>

                        <tbody>
                          {filteredData.length > 0 ? (
                            filteredData.map((item, index) => (
                              <tr
                                key={`${item.type}-${item.id}-${index}`}
                                className='border-b cursor-pointer'
                              >
                                <td className='px-4 py-2 whitespace-nowrap'>{index + 1}</td>
<td className='px-4 py-2 whitespace-nowrap'>
  {item.date?.split('T')[0] || '-'}
</td>                           <td className='px-4 py-2 whitespace-nowrap'>{item.type}</td>
                                <td className='px-4 py-2 whitespace-nowrap'>{item.party_name}</td>
                                <td className='px-4 py-2 whitespace-nowrap'>{Number(item.amount).toLocaleString()}</td>
                              </tr>
                            ))
                          ) : (
                            <tr>
                              <td colSpan='5' className='px-4 py-3 text-center whitespace-nowrap'>
                                No Data Available
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            </div>
        </div>

        {showEmailModal && (
          <CompanyStatementEmailModal
            isOpen={showEmailModal}
            upiData={filteredData}
            onClose={() => setShowEmailModal(false)}
          />
        )}

        {showWhatsappModal && (
          <CompanyStatementWhatsAppModal
            isOpen={showWhatsappModal}
            upiData={filteredData}
            onClose={() => setShowWhatsappModal(false)}
          />
        )}
    </div>
  )
}
