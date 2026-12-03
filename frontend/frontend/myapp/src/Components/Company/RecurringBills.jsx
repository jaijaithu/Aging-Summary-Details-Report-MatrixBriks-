import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import { Search } from 'lucide-react'
import { FaArrowDown, FaArrowUp, FaFileExcel } from 'react-icons/fa'

export default function RecurringBills() {

    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')

    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    const [sort, setSort] = useState('All')
    const [sortOrder, setSortOrder] = useState('asc')
    const [recurringBill, setRecurringBill] = useState([])

    const fetchRecurringBills = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_recurring_bill/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
                setRecurringBill(res.data.data)
            }else{
                toast.error('No Data available in recurring bills')
            }
        }catch(error){
            console.error('Error occured while fetching the recurring bills:', error)
            toast.error('Failed to fetch the recurring bills')
        }
    }

    useEffect(() => {
        fetchRecurringBills()
    },[])
    console.log('Recuring Bills', recurringBill)

    const filteredData = recurringBill.filter((item) => {
        const searchLower = search.toLowerCase()

        const formatDate = (dateTime) => {
            if(!dateTime) return ''
            return dateTime.split('T')[0].split('-').reverse().join('/')
        }

        const matchesSearch =
            formatDate(item.recurring_bill_date)?.toLowerCase().includes(searchLower) ||
            item.recurring_bill_number?.toLowerCase().includes(searchLower) ||
            item.vendor_name?.toLowerCase().includes(searchLower) ||
            item.vendor_email?.toLowerCase().includes(searchLower) ||
            item.grand_total?.toLowerCase().includes(searchLower) ||
            item.balance?.toLowerCase().includes(searchLower) ||
            item.status.toLowerCase().includes(searchLower)

        const matchesStatus =
            filter === 'All' ||
            (filter === 'Draft' && item.status === 'Draft') ||
            (filter === 'Saved' && item.status === 'Saved')

        return matchesSearch && matchesStatus
    }).sort((a,b) => {
        if(sort === 'Vendor Name'){
            return sortOrder === 'asc'
                ? a.vendor_name?.localeCompare(b.vendor_name)
                : b.vendor_name?.localeCompare(a.vendor_name)
        }
        if(sort === 'Recurring Bill Number'){
            return sortOrder === 'asc'
                ? a.recurring_bill_number?.localeCompare(b.recurring_bill_number)
                : b.recurring_bill_number?.localeCompare(a.recurring_bill_number)
        }
        return 0
    })

    const handleExcel = () => {
        try{
            const worksheet = XLSX.utils.json_to_sheet(
                filteredData.map((items, index) => ({
                    No: index + 1,
                    Date: new Date(items.recurring_bill_date).toLocaleDateString('en-GB'),
                    'Recurring Bill Number':items.recurring_bill_number,
                    'Vendor Name':items.vendor_name,
                    Email:items.vendor_email,
                    Amount:items.grand_total,
                    Balance:items.balance,
                    Status:  items.status
                }))
            )
            const  workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Company Recurring Bills')

            const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type: 'array'})
            const data = new Blob([excelBuffer], {type:'application/octet-stram'})
            saveAs(data, 'Company Recurring Bills.xlsx')
        }catch(error){
            console.error('Error occured while downloading excel:', error)
            toast.error('Failed to download excel')
        }
    }

    const formatDate = (dateTime) => {
        if(!dateTime) return ''
        return dateTime.split('T')[0].split('-').reverse().join('/')
    }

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
                    <h2 className='text-2xl font-semibold'>All Recurring Bills</h2>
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
                                    <option value="Vendor Name">Vendor Name</option>
                                    <option value="Recurring Bill Number">Recurring Bill Number</option>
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
                                onClick={() => navigate('/add_company_recurring_bill')}
                            >
                                + Add Recurring Bill
                            </button>
                        </div>
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto rounded-xl shadow-md border border-slate-200'>
                        <table className='w-full text-sm text-center'>
                            <thead className='bg-sky-600 text-white uppercase text-xs border-b'>
                                <tr>
                                    <th className='px-4 py-3 whitespace-nowrap'>Sl No</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Date</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Recurring Number</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Vendor Name</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Email</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Amount</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Balance</th>
                                    <th className='px-4 py-3 whitespace-nowrap'>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredData.length > 0 ? (
                                    filteredData.map((item, index) => (
                                        <tr
                                            key={item.id}
                                            className='border-b cursor-pointer'
                                            onClick={() => navigate(`/company_recurring_bill_overview/${item.id}`, {state:item})}
                                        >
                                            <td className='px-4 py-3 whitespace-nowrap'>{index + 1}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{formatDate(item.recurring_bill_date)}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{item.recurring_bill_number}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{item.vendor_name}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{item.vendor_email}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{item.grand_total}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>{item.balance}</td>
                                            <td className='px-4 py-3 whitespace-nowrap'>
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
