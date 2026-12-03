import axios from 'axios'
import React, { useEffect, useState } from 'react'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import { useNavigate } from 'react-router-dom'
import TopNavbar from '../Topnavbar'
import currencyCodes from 'currency-codes'
import StaffSidebar from './Staff_sidebar'

export default function StaffAddPriceList() {

    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    const currency_codes = currencyCodes.data
    console.log('userId', userId)
    console.log('token', token)
    console.log('currency_codes', currency_codes)

    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [itemList, setItemList] = useState([])
    const [formData, setFormData] = useState({
        price_name:'',
        type:'',
        tax_preference:'',
        description:'',
        percentage_type:'',
        percentage_value:'',
        round_off:'',
        currency:'',
        status:true,
        item_data:[]
    })

// Change 26/03/2026
    const handleChange = (e) => {
        const {name, value} = e.target
        const updateData = {
            ...formData,
            [name] : value
        }

        if(name === 'tax_preference' && value === 'Enter rate individually for each item'){
            if(formData.item_data.length === 0){
                const initializedItems = itemList.map(item => ({
                    item_id: item.id,
                    item_name: item.item_name,
                    // 27/03/2026
                    standard_rate: formData.type === 'Sales' ? item.sales_price : item.purchase_price,
                    custom_rate:''
                }))

                updateData.item_data = initializedItems
            }
        }

        if(name === 'tax_preference' && value === 'Markup/Markdown the item rate by percentage'){
            updateData.item_data = []
        }

        setFormData(updateData)
    }
// Change 26/03/2026
    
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
    },[])
    console.log('itemList', itemList)

// Change 26/03/2026
    useEffect(() => {
        if(
            formData.tax_preference === 'Enter rate individually for each item' &&
            itemList.length > 0
        ){
            const initializedItems = itemList.map(item => ({
                item_id: item.id,
                item_name: item.item_name,
                // 27/03/2026
                standard_rate: formData.type === 'Sales' ? item.sales_price : item.purchase_price,
                custom_rate:''
            }))

            setFormData(prev => ({
                ...prev,
                item_data: initializedItems
            }))
        }
    },[formData.tax_preference, itemList, formData.type])

    const handleItemChange = (item, value) => {
        const updatedItems = [...formData.item_data]
        const index = updatedItems.findIndex(i => i.item_id === item.id)

        if(index > -1){
            updatedItems[index] = {
                ...updatedItems[index],
                custom_rate: value
            }
        }else{
            updatedItems.push({
                item_id:item.id,
                item_name:item.item_name,
                // 27/03/2026
                standard_rate: formData.type === 'Sales' ? item.sales_price : item.purchase_price,
                custom_rate:value
            })
        }

        setFormData ({
            ...formData,
            item_data: updatedItems
        })
    }
// Change 26/03/2026

    const handleSubmit = async (e) => {
        e.preventDefault()

        let formattedPercent = formData.percentage_value

        if(formattedPercent && !formattedPercent.includes('%')){
            formattedPercent = `${formattedPercent}%`
        }

        const data = {
            ...formData,
            status: formData.status,
            percentage_value: formattedPercent,
            user: userId
        }

        try{
            const res = await axios.post(`${config.baseurl}create_price_list/`, data,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization' : `Token ${token}`
                }
            })

            if(res.status === 201){
                toast.success('Price List Added Succesfully')
                navigate(-1)
            }else{
                toast.error('Failed to add price list')
            }
        }catch(error){
            console.error('Failed to add price List:', error)
            toast.error('Failed to add price list')
        }
    }


  return (
    <div className='h-screen flex flex-col'>
        <TopNavbar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
        />
        <div className='flex flex-1 pt-16 overflow-hidden'>
            <StaffSidebar
                open={sidebarOpen}
                setOpen={setSidebarOpen}
            />
            <div className='flex-1 p-6 md:p-8 overflow-y-auto '>
                <div className='max-w-5xl mx-auto shadow-xl rounded-2xl'>
                    <div className='p-8'>
                        <div className='mb-6 justify-center items-center flex'>
                            <h2 className='text-xl font-semibold'>Add Price List</h2>
                        </div>
                        <form className='p-6 space-y-6 overflow-x-auto'>
                            <div>
                                <div className='grid grid-cols-1 gap-4'>
                                    <div>
                                        <label className="block mb-1 font-semibold">Price Name</label>
                                        <input
                                            type="text"
                                            name="price_name"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            placeholder='Enter Price Name'
                                            value={formData.price_name}
                                            onChange={handleChange} 
                                        />
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-semibold">Type</label>
                                        <select
                                            name="type"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            placeholder='Select Type'
                                            value={formData.type}
                                            onChange={handleChange} 
                                        >
                                            <option value="" disabled hidden>Select</option>
                                            <option value="Sales">Sales</option>
                                            <option value="Purchase">Purchase</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-semibold">Item Rate</label>
                                        <select
                                            name="tax_preference"
                                            className="w-full px-3 py-2 border rounded-lg"
                                            placeholder='Select Type'
                                            value={formData.tax_preference}
                                            onChange={handleChange} 
                                        >
                                            <option value="" disabled hidden>Select</option>
                                            <option value="Markup/Markdown the item rate by percentage">Markup/Markdown the item rate by percentage</option>
                                            <option value="Enter rate individually for each item">Enter rate individually for each item</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-semibold">Description</label>
                                        <textarea
                                            type='text'
                                            name="description"
                                            rows={4}
                                            className="w-full px-3 py-2 border rounded-lg"
                                            placeholder='Enter Description'
                                            value={formData.description}
                                            onChange={handleChange} 
                                        />
                                    </div>

                                    {formData.tax_preference === 'Markup/Markdown the item rate by percentage' && (
                                        <>
                                            <div>
                                                <label className="block mb-1 font-semibold">Percentage</label>
                                                <div className='flex flex-row'>
                                                    <div className='flex'>
                                                        <input
                                                            type='text'
                                                            name="percentage_value"
                                                            className="w-full px-3 py-2 border rounded-lg"
                                                            placeholder='Select Type'
                                                            value={formData.percentage_value}
                                                            onChange={handleChange} 
                                                        />
                                                        <span className="px-3 py-2 bg-gray-200 rounded-r-lg">%</span>
                                                    </div>
                                                    <select
                                                        name="percentage_type"
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                        placeholder='Select Type'
                                                        value={formData.percentage_type}
                                                        onChange={handleChange} 
                                                    >
                                                        <option value="" disabled hidden>Select</option>
                                                        <option value="Markup">Markup</option>
                                                        <option value="Markdown">Markdown</option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block mb-1 font-semibold">Round Off</label>
                                                <select
                                                    name="round_off"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    placeholder='Select Round off type'
                                                    value={formData.round_off}
                                                    onChange={handleChange} 
                                                >
                                                    <option value="" disabled hidden>Select</option>
                                                    <option value="Never Mind">Never Mind</option>
                                                    <option value="Nearest Whole Number">Nearest Whole Number</option>
                                                    <option value="0.99">0.99</option>
                                                    <option value="0.50">0.50</option>
                                                    <option value="0.49">0.49</option>
                                                </select>
                                            </div>
                                        </>
                                    )}

                                    {formData.tax_preference === 'Enter rate individually for each item' && (
                                        <>
                                            <div>
                                                <label className="block mb-1 font-semibold">Currency</label>
                                                <select
                                                    name="currency"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    placeholder='Select Currency'
                                                    value={formData.currency}
                                                    onChange={handleChange} 
                                                >
                                                    <option value="" disabled hidden>Select Currency</option>
                                                    {currency_codes.map((price) => (
                                                        <option key={price.code} value={price.code}>
                                                            {price.code} - {price.currency}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>

                                            <div>
                                                <label className="block mb-1 font-semibold">Customize Item Rates in Bulk</label>
                                                <div className='w-full overflow-x-auto'>
                                                    <table className='min-w-full text-sm border border-gray-200 rounded-lg overflow-hidden'>
                                                        <thead className='bg-sky-600 text-white'>
                                                            <tr>
                                                                <th className='px-4 py-3 text-center whitespace-nowrap'>Item Details</th>
                                                                <th className='px-4 py-3 text-center whitespace-nowrap'>Standard Rate</th>
                                                                <th className='px-4 py-3 text-center whitespace-nowrap'>Custom Rate</th>
                                                            </tr>
                                                        </thead>

                                                        <tbody>
                                                            {itemList.length > 0 ? (
                                                                itemList.map((item) => (
                                                                    <tr key={item.id} className='border-b'>
                                                                        <td className='px-4 py-3 text-center whitespace-nowrap'>{item.item_name}</td>
                                                                        <td className='px-4 py-3 text-center whitespace-nowrap'>
                                                                            {formData.type === 'Sales' ? item.sales_price : item.purchase_price}
                                                                        </td>
                                                                        <td className='px-4 py-3 text-center whitespace-nowrap'>
                                                                            <input
                                                                                type="text" 
                                                                                value={formData.item_data.find(rates => rates.item_id === item.id)?.custom_rate ?? ''}
                                                                                onChange={(e) => handleItemChange(item, e.target.value)}
                                                                            />
                                                                        </td>
                                                                    </tr> 
                                                                ))
                                                            ):(
                                                                <tr>
                                                                    <td colSpan='3' className='px-4 py-3 text-center whitespace-nowrap'>No Data Available</td>
                                                                </tr>
                                                            )}
                                                        </tbody>
                                                    </table>                                                    
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </div>
                            <div className='flex mt-10 gap-4 justify-between items-center'>
                                <button type='submit' className='flex-1 bg-sky-600 text-white px-3 py-2 rounded-xl' onClick={handleSubmit}>
                                    Save
                                </button>

                                <button type='button' className='flex-1 bg-slate-600 text-white px-3 py-2 rounded-xl' onClick={() => navigate('/staff_price_lists')}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
