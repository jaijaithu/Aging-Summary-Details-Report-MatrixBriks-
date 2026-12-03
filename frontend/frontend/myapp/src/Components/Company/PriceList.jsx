import React, { useEffect, useState } from 'react'
import TopNavbar from '../Topnavbar'
import CompanySidebar from './Company_sidebar';
import { Search } from 'lucide-react';
import { FaArrowDown, FaArrowUp, FaChevronDown, FaChevronUp, FaFileExcel } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import config from '../../utils/config';
import { toast } from 'react-toastify';
import * as XLSX from 'xlsx'
import {saveAs} from 'file-saver'

export default function PriceList() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    console.log('userId', userId)
    console.log('token', token)

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [search, setSearch] = useState('')
    const [filter, setFilter] = useState('All')
    const [sort, setSort] = useState('All')

    const [priceList, setPriceList] = useState([])
    const [itemList, setItemList] = useState([])
    const [company, setCompany] = useState([])
    const [sortOrder, setSortOrder] = useState('asc')

    const fetchCompany = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_company/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }

            })
            if(res.status === 200){
                setCompany(res.data.data)
            }else{
                toast.error('No Data fetch from Item List')
            }
        }catch(error){
            console.error('Error while fetching the data:', error)
            toast.error('Failed to ftch the data')
        }
    }

    const fetchItemList = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_item_list/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }

            })
            if(res.status === 200){
                setItemList(res.data.data)
            }else{
                toast.error('No Data fetch from Item List')
            }
        }catch(error){
            console.error('Error while fetching the data:', error)
            toast.error('Failed to ftch the data')
        }
    }

    useEffect(() => {
        fetchItemList()
        fetchCompany()
    },[])
    console.log('Company',company)
    
    const fetchPriceList = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_price_list/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }

            })
            if(res.status === 200){
                setPriceList(res.data.data)
            }else{
                toast.error('No Data fetch from Price List')
            }
        }catch(error){
            console.error('Error while fetching the data:', error)
            toast.error('Failed to ftch the data')
        }
    }

    useEffect(() => {
        fetchPriceList()
    },[])
    console.log('Price List', priceList)

    const filteredData = priceList
        .filter((item) => {
            const searchLower = search.toLowerCase()
            const tax_data = 
                item.tax_preference === 'Markup/Markdown the item rate by percentage'
                    ? `${item.percentage_value ?? ''} ${item.percentage_type ?? ''}`.trim()
                    : 'Individual Rate'

            const matchesSearch =
                item.price_name?.toLowerCase().includes(searchLower) ||
                item.description?.toLowerCase().includes(searchLower) ||
                item.type?.toLowerCase().includes(searchLower) ||
                (item.round_off || 'Not Applicable').toString().toLowerCase().includes(searchLower) ||
                tax_data.toLowerCase().includes(searchLower) ||
                (item.status ? 'active' : 'inactive').includes(searchLower)

            const matchesStatus =
                filter === 'All' || 
                (filter === 'Active' && item.status === true) ||
                (filter === 'Inactive' && item.status === false)

                return matchesSearch && matchesStatus
        })
        .sort((a, b) => {
            if (sort === 'Name') {
                return sortOrder === 'asc'
                    ? a.price_name?.localeCompare(b.price_name)
                    : b.price_name?.localeCompare(a.price_name)
            }
            if (sort === 'Type') {
                return sortOrder === 'asc'
                    ? a.type?.localeCompare(b.type)
                    : b.type?.localeCompare(a.type)
            }
            return 0 // "All"
        })

    const handleExcel = () => {
        try{
            const worksheet = XLSX.utils.json_to_sheet(
                filteredData.map((items, index) => ({
                    No:index+1,
                    Date:new Date(items.created_at).toLocaleDateString(),
                    'Price Name':items.price_name,
                    Description:items.description,
                    Type:items.type,
                    Rounding:items.round_off || 'Not Application',
                    Details:items.tax_preference === 'Markup/Markdown the item rate by percentage'
                                ? `${items.percentage_value} ${items.percentage_type}`
                                : 'Individual Rate',
                    Status:items.status ? 'Active' : 'Inactive'
                }))
            )

            const workbook = XLSX.utils.book_new()
            XLSX.utils.book_append_sheet(workbook, worksheet, 'Company Price List')

            const excelBuffer = XLSX.write(workbook, {bookType: 'xlsx', type: 'array'})
            const data = new Blob([excelBuffer], {type:'application/octet-stream'})
            saveAs(data, 'Price List.xlsx')
        }catch(error){
            console.error('Error occured while downloading excel:', error)
            toast.error('Failed to download excel')
        }
    }

  return (
    <div className='h-screen flex flex-col bg-gray-100'>
        <TopNavbar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className='flex flex-1 pt-16 overflow-hidden'>
            <CompanySidebar open={sidebarOpen} setOpen={setSidebarOpen}/>

            <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
                
                {/* Header */}
                <div className='flex flex-col md:flex-row items-center justify-between mb-6 gap-3'>
                    <h2 className='text-2xl font-semibold text-gray-800'>
                        All Price List
                    </h2>
                </div>

                {/* Card */}
                <div className='bg-white p-5 rounded-xl shadow-md border border-gray-200'>
                    
                    {/* Filters */}
                    <div className='mb-6'>
                        <div className='grid grid-cols-1 md:grid-cols-5 gap-4 items-center'>
                            
                            {/* Search */}
                            <div className='relative w-full'>
                                <Search className='absolute left-3 top-2.5 text-gray-400' size={18}/>
                                <input 
                                    type="text"
                                    placeholder="Search..."
                                    className="w-full pl-10 pr-8 py-2 rounded-lg bg-gray-50 border border-gray-300 focus:ring-2"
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
                                    className="border border-gray-300 text-center rounded-lg px-3 py-2 text-sm w-full bg-gray-50"
                                    value={filter}
                                    onChange={(e) => setFilter(e.target.value)}
                                >
                                    <option value="All">All</option>
                                    <option value="Active">Active</option>
                                    <option value="Inactive">Inactive</option>
                                </select>
                            </div>

                            {/*  */}
                            <div className='flex items-center gap-2'>
                                <div className='relative w-full'>
                                    <select
                                        className="border border-gray-300 text-center rounded-lg px-3 py-2 text-sm w-full bg-gray-50"
                                        value={sort}
                                        onChange={(e) => setSort(e.target.value)}
                                    >
                                        <option value="All">All</option>
                                        <option value="Name">Name</option>
                                        <option value="Type">Type</option>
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
                            </div>

                            {/* Excel Button */}
                            <div className='flex'>
                                <button
                                    className='w-full flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition'
                                    onClick={handleExcel}
                                >
                                    <FaFileExcel/> Export
                                </button>
                            </div>

                            {/* Add Button */}
                            <div className='flex justify-center md:justify-end'>
                                <button
                                    type='button'
                                    className='w-full px-4 py-2 text-sm font-medium text-white bg-sky-600 rounded-lg hover:bg-sky-700 transition shadow'
                                    onClick={() => navigate('/add_price_list')}
                                >
                                    + Add Price List
                                </button>
                            </div>

                        </div>
                    </div>

                    {/* Table */}
                    <div className='overflow-x-auto'>
                        <table className='min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden'>
                            
                            <thead className='bg-sky-600 text-white'>
                                <tr>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Sl No</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Date</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Name</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Description</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Type</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Rounding</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Details</th>
                                    <th className='px-4 py-3 text-center whitespace-nowrap'>Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredData.length > 0 ? (
                                    filteredData.map((item, index) => (
                                        <tr key={item.id} className='border-b cursor-pointer' onClick={() => navigate(`/price_overview/${item.id}`, {state:item})}>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{index + 1}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{new Date(item.created_at).toLocaleDateString()}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.price_name}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.description}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.type}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>{item.round_off || 'Not Applicable'}</td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>
                                                {
                                                    item.tax_preference === 'Markup/Markdown the item rate by percentage'
                                                        ? `${item.percentage_value} ${item.percentage_type}`
                                                        : 'Individual Rate'
                                                }
                                            </td>
                                            <td className='px-4 py-3 text-center whitespace-nowrap'>
                                                <span className={`px-3 py-1 rounded-xl text-xs font-semibold ${item.status ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>
                                                    {item.status ? 'Active' : 'Inactive'}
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