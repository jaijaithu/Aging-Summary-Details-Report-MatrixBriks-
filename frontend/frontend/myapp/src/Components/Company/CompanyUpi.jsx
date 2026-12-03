import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar'
import { Search } from 'lucide-react'
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'
import { FaArrowDown, FaArrowUp, FaFileAlt, FaFileExcel } from 'react-icons/fa'
import { useNavigate } from 'react-router-dom'

export default function CompanyUpi() {

  const navigate = useNavigate()
  const userId = localStorage.getItem('user_id')
  const token = localStorage.getItem('token')
  const [filter, setFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [startDate, setStartDate] = useState('')
  const [toDate, setToDate] = useState('')
  const [sort, setSort] = useState('All')
  const [sortOrder, setSortOrder] = useState('asc')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [upi, setUpi] = useState([])

  const fetchUPI = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_all_company_upi/`,{
        headers: {
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })
      console.log('upi res', res.data)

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
  },[])
  console.log('UPI List:', upi)

  const filteredData = upi.filter((item) => {
    const searchLower = search.toLowerCase()
    const date = item.date ? new Date(item.date).toLocaleDateString() : ''

    const matchesSearch = 
      date.toLowerCase().includes(searchLower) ||
      item.type?.toLowerCase().includes(searchLower) ||
      item.party_name?.toLowerCase().includes(searchLower) ||
      String(item.amount ?? '').toLowerCase().includes(searchLower) ||
      String(item.paid_amount ?? '').toLowerCase().includes(searchLower) ||
      String(item.balance_paid ?? '').toLowerCase().includes(searchLower) 

    const matchesFilter =
      filter === 'All' ||
      (filter === 'Purchase Order' && item.type === 'Purchase Order') ||
      (filter === 'Expense' && item.type === 'Expense') ||
      (filter === 'Purchase Bill' && item.type === 'Purchase Bill') ||
      (filter === 'Recurring Bills' && item.type === 'Recurring Bills') ||
      (filter === 'Debit Note' && item.type === 'Debit Note') ||
      (filter === 'Sale Order' && item.type === 'Sale Order') ||
      (filter === 'Invoice' && item.type === 'Invoice') ||
      (filter === 'Recurring Invoice' && item.type === 'Recurring Invoice') ||
      (filter === 'Credit Note' && item.type === 'Credit Note') ||
      (filter === 'Retainer Invoice' && item.type === 'Retainer Invoice') ||
      (filter === 'Employee Loan' && item.type === 'Employee Loan') 

      const itemDate = new Date(item.date)

    const matchesDate =
      (!startDate || itemDate >= new Date(startDate)) &&
      (!toDate || itemDate <= new Date(`${toDate}T23:59:59.999`))

    return matchesSearch && matchesFilter && matchesDate
  }).sort((a,b) => {
    if(sort === 'Party Name'){
      return sortOrder === 'asc'
        ? (a.party_name ?? '').toLowerCase().trim().localeCompare((b.party_name ?? '').toLowerCase().trim())
        : (b.party_name ?? '').toLowerCase().trim().localeCompare((a.party_name ?? '').toLowerCase().trim())
    }

    if(sort === 'Date'){
      return sortOrder === 'asc'
        ? new Date(a.date) - new Date(b.date)
        : new Date(b.date) - new Date(a.date)
    }

    return 0
  })

  const handleExcel = () => {
    try{
      const worksheet = XLSX.utils.json_to_sheet(
        filteredData.map((items, index) => ({
          'Sl.No': index + 1,
          Date: new Date(items.date).toLocaleDateString('en-GB'),
          Type:items.type,
          'Patry Name': items.party_name,
          Amount: items.amount,
        }))
      )

      const workbook = XLSX.utils.book_new()
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Company UPI Transactions')

      const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type:'array'})
      const data = new Blob([excelBuffer], {type:'application/octet-stram'})
      saveAs(data, 'Company UPI Transactions.xlsx')
    }catch(error){
      console.error('Error occured while downloading excel:',error)
      toast.error('Failed to download excel')
    }
  }

  const totalAmount = filteredData.reduce((sum,item) => sum + Number(item.amount || 0),0)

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
            <h2 className='text-2xl font-semibold'>All UPI Transactions</h2>
          </div>

          <div className='bg-white p-5 rounded-xl shadow-md border border-slate-300'>
            <div className='mb-6'>
              <div className='grid grid-cols-1 md:grid-cols-8 gap-4 items-center'>
                <div className='relative w-full'>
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
                      className='absolute right-2 top-2 text-red-500 hover:text-red-600 font-semibold text-2xl'
                    >
                      &times;
                    </button>
                  )}
                </div>

                {/* Filter */}
                <div>
                  <select
                    className="border border-slate-300 text-center rounded-lg px-3 py-2 text-sm w-full"
                    value={filter}
                    onChange={(e) => setFilter(e.target.value)}
                  >
                    <option value="All">All</option>
                    <option value="Purchase Order">Purchase Order</option>
                    <option value="Expense">Expense</option>
                    <option value="Purchase Bill">Purchase Bill</option>
                    <option value="Recurring Bills">Recurring Bills</option>
                    <option value="Debit Note">Debit Note</option>
                    <option value="Sale Order">Sale Order</option>
                    <option value="Invoice">Invoice</option>
                    <option value="Recurring Invoice">Recurring Invoice</option>
                    <option value="Credit Note">Credit Note</option>
                    <option value="Retainer Invoice">Retainer Invoice</option>
                    <option value="Employee Loan">Employee Loan</option>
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
                        <option value="Party Name">Party Name</option>
                        <option value="Date">Date</option>
                    </select>

                    {sort !== 'All' && (
                        <button
                            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                            className='absolute right-4 top-1/2 -translate-y-1/2'
                        >
                            {sortOrder === 'asc' ? <FaArrowUp/> : <FaArrowDown/>}
                        </button>
                    )}
                </div>

                {/* Excel */}
                <div>
                  <button
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition"
                    onClick={handleExcel}
                  >
                    <FaFileExcel/> Excel
                  </button>
                </div>

                {/* Statement */}
                <div>
                  <button
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium text-white bg-slate-600 hover:bg-slate-700 rounded-lg transition"
                    onClick={() => navigate('/company_statement')}
                  >
                    <FaFileAlt/> Statement
                  </button>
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

                {/* Total Amount */}
                <div>
                  <input 
                    type="text"
                    className="w-full flex items-center justify-center gap-2 px-3 py-2 font-medium bg-white rounded-lg transition border border-slate-300"
                    value={totalAmount}
                    readOnly
                  />
                </div>
              </div>
            </div>

            <div className='overflow-x-auto rounded-lg shadow-lg border border-slate-300'>
              <table className='w-full text-center table-auto'>
                <thead className='border-b border-b-slate-300'>
                  <tr>
                    <th className='px-4 py-2 whitespace-nowrap'>Sl No</th>
                    <th className='px-4 py-2 whitespace-nowrap'>Date</th>
                    <th className='px-4 py-2 whitespace-nowrap'>Type</th>
                    <th className='px-4 py-2 whitespace-nowrap'>Party Name</th>
                    <th className='px-4 py-2 whitespace-nowrap'>Amount</th>
                  </tr>
                </thead>
{/*  */}
                <tbody>
                  {filteredData.length > 0 ? (
                    filteredData.map((item, index) => (
                      <tr
                        key={`${item.type}-${item.id}`}
                        className='border-b cursor-pointer'
                      >
                        <td className='px-4 py-2 whitespace-nowrap'>{index + 1}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{new Date(item.date).toLocaleDateString('en-GB')}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{item.type}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{item.party_name}</td>
                        <td className='px-4 py-2 whitespace-nowrap'>{item.amount}</td>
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
  )
}
