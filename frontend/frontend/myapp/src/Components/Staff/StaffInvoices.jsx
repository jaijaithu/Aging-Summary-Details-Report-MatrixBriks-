import React, { useEffect, useState } from 'react'
import StaffSidebar from './Staff_sidebar'
import TopNavbar from '../Topnavbar'
import { toast } from 'react-toastify'
import axios from 'axios'
import config from '../../utils/config'
import { useNavigate } from 'react-router-dom'
import { Search } from 'lucide-react'
import { FaArrowDown, FaArrowUp, FaFileExcel } from 'react-icons/fa'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'

export default function StaffInvoices() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    console.log('userId', userId)
    console.log('token', token)

    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    const [sort, setSort] = useState('All')
    const [sortOrder, setSortOrder] = useState('asc')

    const [invoice, setInvoice] = useState([])

    const fetchInvoice = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_invoice/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                const formattedData = res.data.data.map(inv => ({
                    ...inv,
                    items:
                        typeof inv.items === "string"
                        ? Object.values(JSON.parse(inv.items))
                        : typeof inv.items === "object" && inv.items !== null
                        ? Object.values(inv.items)
                        : []
                }));
                setInvoice(formattedData)
            }else{
                toast.error('No Data available in invoice table ')
            }
        }catch(error){
            console.error('Error while fetching the invoice data:', error)
            toast.error('Failed to fetch the invoice data')
        }
    }

    useEffect(() => {
        fetchInvoice()
    },[])
    console.log('Invoice List', invoice)

    const filteredData = invoice.filter((item) => {
        const searchLower = search.toLowerCase()

        const date = new Date(item.created_at).toLocaleDateString()

        const matchesSearch =
            date.toLowerCase().includes(searchLower) ||
            item.invoice_number?.toLowerCase().includes(searchLower) ||
            item.customer_name?.toLowerCase().includes(searchLower) ||
            item.email?.toLowerCase().includes(searchLower) ||
            item.amount?.toLowerCase().includes(searchLower) ||
            item.balance?.toLowerCase().includes(searchLower) ||
            (item.status || '').toLowerCase().includes(searchLower)

        const matchesStatus =
            filter === 'All' ||
            item.status === filter

        return matchesSearch && matchesStatus
    }).sort((a,b) => {
        if(sort === 'Customer Name'){
            return sortOrder === 'asc'
                ? a.customer_name?.localeCompare(b.customer_name)
                : b.customer_name?.localeCompare(a.customer_name)
        }
        if(sort === 'Invoice Number'){
            return sortOrder === 'asc'
                ? a.invoice_number?.localeCompare(b.invoice_number)
                : b.invoice_number?.localeCompare(a.invoice_number)
        }
        return 0
    })

    const handleExcel = () => {
        try{
            const worksheet = XLSX.utils.json_to_sheet(
                filteredData.map((items, index) => ({
                    No: index + 1,
                    Date: new Date(items.invoice_date).toLocaleDateString('en-GB'),
                    'Invoice Number':items.invoice_number,
                    'Customer Name':items.customer_name,
                    Email:items.email,
                    Amount:items.grand_total,
                    Balance:items.balance,
                    Status:  items.status
                }))
            )
            const  workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Company Invoice')

            const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type: 'array'})
            const data = new Blob([excelBuffer], {type:'application/octet-stram'})
            saveAs(data, 'Company Invoice.xlsx')
        }catch(error){
            console.error('Error occured while downloading excel:', error)
            toast.error('Failed to download excel')
        }
    }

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
                    <h2 className='text-2xl font-semibold text-slate-800'>All Invoices</h2>
                </div>

                <div className='bg-white p-5 rounded-xl shadow-md border border-slate-200'>
                    <div className='mb-6'>
                        <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                            <div className='relative w-full'>
                                <Search className='absolute left-3 top-2.5 text-slate-400' size={18}/>
                                <input
                                    type="text"
                                    placeholder="Search..."
                                    className="w-full pl-10 pr-8 py-2 rounded-lg  bg-slate-50 border border-slate-300 focus:ring-2"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)} 
                                />

                                {search && (
                                    <button
                                        type='button'
                                        onClick={() => setSearch('')}
                                        className='absolute right-2 top-2 text-red-500 hover:text-red-600 font-semibold text-2xl'
                                    >
                                        &times;
                                    </button>
                                )}
                            </div>

                            {/* Filter */}
                            <div>
                                <select
                                    className="border border-slate-300 text-center rounded-lg px-3 py-2 text-sm w-full bg-slate-50"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                >
                                    <option value="All">All</option>
                                    <option value="Draft">Draft</option>
                                    <option value="Saved">Saved</option>
                                </select>
                            </div>

                            {/* Sort */}
                            <div className='relative w-full'>
                                <select
                                    className="border border-slate-300 text-center rounded-lg px-3 py-2 text-sm w-full bg-slate-50"
                                    value={sort}
                                    onChange={(e) => setSort(e.target.value)}
                                >
                                    <option value="All">All</option>
                                    <option value="Customer Name">Customer Name</option>
                                    <option value="Invoice Number">Invoice Number</option>
                                </select>

                                {sort !== 'All' && (
                                    <button
                                        onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                                        className='absolute right-8 top-1/2 -translate-y-1/2'
                                    >
                                        {sortOrder === 'asc' ? <FaArrowUp/> : <FaArrowDown/>}
                                    </button>
                                )}
                            </div>

                            {/* Excel Button */}
                            <button
                                className='w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition'
                                onClick={handleExcel}
                            >
                                <FaFileExcel/> Excel
                            </button>

                            {/* Add Button */}
                            <button
                                type='button'
                                className='w-full px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition shadow'
                                onClick={() => navigate('/add_staff_invoice')}
                            >
                                + Add Invoice
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto rounded-xl shadow-md border border-slate-200'>
                        <table className='w-full text-sm text-center'>
                            <thead className='bg-sky-600 text-white uppercase text-xs border-b'>
                                <tr>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Sl No</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Date</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Invoice Number</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Customer Name</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Email</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Amount</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Balance</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredData.length > 0 ? (
                                    filteredData.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className='border-b cursor-pointer'
                                            onClick={() => navigate(`/invoice_staff_overview/${item.id}`, {state:item})}
                                        >
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{index + 1}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{new Date(item.invoice_date).toLocaleDateString('en-GB')}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.invoice_number}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.customer_name}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.email}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.grand_total}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.balance}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>
                                                <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${item.status === 'Saved' ? 'bg-emerald-100 text-emerald-700' : 'bg-yellow-100 text-yellow-700'}`}>
                                                    {item.status}
                                                </span>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td colSpan='8' className='px-4 py-3 text-center whitespace-nowrap'>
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
  )
}
