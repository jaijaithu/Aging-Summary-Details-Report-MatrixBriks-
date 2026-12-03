import React, { useEffect, useState } from 'react'
import TopNavbar from '../Topnavbar'
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import axios from 'axios';
import config from '../../utils/config';
import currencyCodes from 'currency-codes'
import StaffSidebar from './Staff_sidebar';

export default function StaffEditPriceList() {

    const {id} = useParams()
    const location = useLocation()
    const navigate = useNavigate()
    const token = localStorage.getItem('token')
    console.log('token',token)
    const currency_codes = currencyCodes.data

    const [priceList, setPriceList] = useState([])
    const [itemList, setItemList] = useState([])
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const [formData, setFormData] = useState({
        price_name:'',
        type:'',
        tax_preference:'',
        description:'',
        percentage_type:'',
        percentage_value:'',
        round_off:'',
        currency:'',
        item_data:[]
    })

    const user_id = priceList.user
    console.log('user_id',user_id)
    useEffect(() => {
        if(priceList){
            setFormData({
                price_name:priceList.price_name || '',
                type: priceList.type || '',
                tax_preference:priceList.tax_preference || '',
                description:priceList.description || '',
                percentage_value:priceList.percentage_value || '',
                percentage_type: priceList.percentage_type || '',
                round_off: priceList.round_off || '',
                currency: priceList.currency || '',
                item_data: priceList.item_data || []
            })
        }
    },[priceList])

    const fetchItemList = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_all_item_list/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('itemList res', res)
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
        if(priceList && itemList.length > 0){
            const initializedItems = priceList.item_data?.map(item => {
                const matchedItem = itemList.find(item => item.id === item.item_id)
                if(!matchedItem)
                    return item

                return{
                    ...item,
                    standard_rate: priceList.type === 'Sales'
                        ? matchedItem.sales_price
                        :matchedItem.purchase_price
                }
            }) || []

            setFormData({
                price_name: priceList.price_name || '',
                type: priceList.type || '',
                tax_preference: priceList.tax_preference || '',
                description: priceList.description || '',
                percentage_value: priceList.percentage_value || '',
                percentage_type: priceList.percentage_type || '',
                round_off: priceList.round_off || '',
                currency: priceList.currency || '',
                item_data: initializedItems
            })
        }
    },[priceList, itemList])
    console.log('priceList',priceList)
    console.log('itemList',itemList)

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
                console.log('initializedItems',initializedItems)

                updateData.item_data = initializedItems
            }
        }

        if(name === 'tax_preference' && value === 'Markup/Markdown the item rate by percentage'){
            updateData.item_data = []
        }

        setFormData(updateData)
    }
// Change 26/03/2026

    useEffect(() => {
        if (
            formData.tax_preference === 'Enter rate individually for each item' &&
            itemList.length > 0 &&
            formData.item_data.length > 0
        ) {
            const updatedItems = formData.item_data.map(existingItem => {
                const matchedItem = itemList.find(i => i.id === existingItem.item_id)

                return {
                    ...existingItem,
                    standard_rate:
                        formData.type === 'Sales'
                            ? matchedItem?.sales_price
                            : matchedItem?.purchase_price
                }
            })

            setFormData(prev => ({
                ...prev,
                item_data: updatedItems
            }))
        }
    }, [formData.type])

    const handleItemChange = (item, value) => {
        const updatedItems = [...formData.item_data]
        const index = updatedItems.findIndex(i => i.item_id === item.item_id)

        if(index > -1){
            updatedItems[index] = {
                ...updatedItems[index],
                custom_rate: value
            }
        }else{
            updatedItems.push({
                item_id:item.item_id,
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

    const fetchSinglePriceList = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_price_list/${id}`,{
                headers:{
                    'Authorization':`Token ${token}`,
                    'Content-Type':'application/json'
                }
            })
            if(res.status === 200){
                setPriceList(res.data.data)
            }else{
                toast.error('Failed to fetch price list')
            }
        }catch(error){
            console.error('Error fetching the price list data:', error)
            toast.error('Error while fetching price list data')
        }
    }

    useEffect(() => {
        fetchSinglePriceList()
    },[id])
    console.log('singlePriceList', priceList)

    const handleSubmit = async(e) => {
        e.preventDefault()
        if(!user_id){
            toast.error('Unable to identify logged-in user')
            return
        }

        const payload = {
            ...formData,
            user_id:user_id,
            item_data: formData.item_data.map(item => ({
                item_id: item.item_id,
                item_name: item.item_name,
                standard_rate: item.standard_rate,
                custom_rate: item.custom_rate
            }))
        }

        try{
            const updateRes = await axios.put(`${config.baseurl}update_price_list/${id}/`, payload,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(updateRes.status === 200){
                await axios.post(`${config.baseurl}create_history/${id}/`,{action:'Edited'},{
                    headers:{
                        'Content-Type':'application/json',
                        'Authorization':`Token ${token}`
                    }
                })
                toast.success('Price List Updaed Successfully')
                fetchSinglePriceList()
                navigate(`/price_overview/${id}`)
            }else{
                toast.error('Error occured while updating price list')
            }
        }catch(error){
            console.error('Failed to fetch the data')
            toast.error('Failed to update price list')
        }
    }

  return (
    <div className='h-screen flex flex-col bg-slate-100'>
        <TopNavbar
            isOpen = {sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className='flex flex-1 pt-16'>
            <StaffSidebar
                open={sidebarOpen}
                setOpen={setSidebarOpen}
            />

            <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
                <div className='max-w-5xl mx-auto shadow-xl rounded-2xl bg-white p-8'>
                    <h2 className='text-xl font-bold text-center mb-6'>Edit Price List</h2>

                    <form className="space-y-6">
                        <div>
                            <div className='grid gap-4'>
                                <div>
                                    <label className="block mb-1 font-semibold">Price Name</label>
                                    <input
                                        type="text"
                                        name='price_name'
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.price_name}
                                        onChange={handleChange} 
                                    />
                                </div>

                                <div>
                                    <label className="block mb-1 font-semibold">Type</label>
                                    <select
                                        type="text"
                                        name='type'
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.type}
                                        onChange={handleChange} 
                                    >
                                        <option value="" disabled hidden>Select</option>
                                        <option value="Sales">Sales</option>
                                        <option value="Purchase">Purchase</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block mb-1 font-semibold">Tax Preference</label>
                                    <select
                                        type="text"
                                        name='tax_preference'
                                        className="w-full px-3 py-2 border rounded-lg"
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
                                    <input
                                        type="text"
                                        name='description'
                                        className="w-full px-3 py-2 border rounded-lg"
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
                                                        type="text"
                                                        name='percentage_value'
                                                        className="w-full px-3 py-2 border rounded-lg"
                                                        rows={4}
                                                        value={formData.percentage_value}
                                                        onChange={handleChange} 
                                                    />
                                                    <span className='px-3 py-2 bg-gray-200 rounded-r-lg'>%</span>
                                                </div>
                                                <select
                                                    name="percentage_type"
                                                    className='w-full px-3 py-2 border rounded-lg'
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
                                                <table className='w-full text-sm border border-gray-200 rounded-lg overflow-hidden'>
                                                    <thead className='bg-sky-500 text-white'>
                                                        <tr>
                                                            <th className='px-4 py-3 text-center md:whitespace-nowrap'>Item Details</th>
                                                            <th className='px-4 py-3 text-center md:whitespace-nowrap'>Standard Rate</th>
                                                            <th className='px-4 py-3 text-center md:whitespace-nowrap'>Custom Rate</th>
                                                        </tr>
                                                    </thead>

                                                    <tbody>
                                                        {formData.item_data.map((item,id) => (
                                                            <tr key={item.item_id} className='border-b'>
                                                                <td className='px-4 py-3 text-center md:whitespace-nowrap'>{item.item_name}</td>
                                                                <td className='px-4 py-3 text-center md:whitespace-nowrap'>{item.standard_rate}</td>
                                                                <td className='px-4 py-3 text-center md:whitespace-nowrap'>
                                                                    <div className='flex'>
                                                                        <input 
                                                                            type="text"
                                                                            className="w-full px-3 py-2 border rounded-lg"
                                                                            rows={4}
                                                                            value={item.custom_rate || ''}
                                                                            onChange={(e) => handleItemChange(item, e.target.value)} 
                                                                        />
                                                                    </div>
                                                                </td>
                                                            </tr> 
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </form>

                    <div className='flex mt-10 gap-4 justify-between items-center'>
                        <button
                            type='submit'
                            className='flex-1 bg-sky-600 text-white px-3 py-2 rounded-xl'
                            onClick={handleSubmit}
                        >
                            Save
                        </button>

                        <button
                            type='button'
                            className='flex-1 bg-slate-600 text-white px-3 py-2 rounded-xl'
                            onClick={() => navigate(`/staff_price_overview/${id}`)}
                        >
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}
