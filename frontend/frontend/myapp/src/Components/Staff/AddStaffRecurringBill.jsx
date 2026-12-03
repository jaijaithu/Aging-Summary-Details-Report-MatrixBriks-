import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import TopNavbar from '../Topnavbar'
import StaffSidebar from './Staff_sidebar'
import { FaPlus } from 'react-icons/fa'
import AddClient from './AddClient'
import AddNewVendor from './AddNewVendor'
import AddRepeatDuration from './AddRepeatDuration'
import { toast } from 'react-toastify'
import axios from 'axios'
import config from '../../utils/config'
import StaffPaymentTermsModal from './StaffPaymentTermsModal'

export default function AddStaffRecurringBill() {
    const navigate = useNavigate()
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    console.log('token', token)

    const [customers, setCustomers] = useState([])
    const [vendors, setVendors] = useState([])
    const [paymentTerms, setPaymentTerms] = useState([])
    const [repeatDuration, setRepeatDuration] = useState([])
    const [paymentMethods, setPaymentMethods] = useState([])
    const [items, setItems] = useState([])
    const [company, setCompany] = useState({})
  
    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [customerModal, setCustomerModal] = useState(false)
    const [vendorModal, setVendorModal] = useState(false)
    const [paymentTermsModal, setPaymentTermsModal] = useState(false)
    const [repeatDurationModal, setRepeatDurationModal] = useState(false)
    const [isFirstRecurringBill, setIsFirstRecurringBill] = useState(true)
    const [errors, setErrors] = useState({})

    const [formData, setFormData] = useState({
    customer_id:'',
    customer_name:'',
    vendor_id:'',
    vendor_name:'',
    profile_name:'',
    email:'',
    vendor_email:'',
    gst_type:'',
    vendor_gst_type:'',
    gst_number:'',
    vendor_gst_number:'',
    vendor_billing_address:'',
    place_of_supply:'',
    vendor_place_of_supply:'',
    recurring_bill_date:'',
    payment_terms:'',
    repeat_duration:'',
    exp_ship_date:'',
    reference_number:'',
    recurring_bill_number:'',
    payment_methods:'',
    order_number:'',
    note:'',
    file:null,
    sub_total:0,
    csgt:'',
    sgst:'',
    shipping_charge:0,
    adjustment: 0,
    grand_total: 0,
    adv_paid:0,
    balance:0,
    })

    const [rows, setRows] = useState([
        {
        items:'',
        hsn_code:'',
        sac_code:'',
        avl_qty:'',
        price:'',
        tax_rate:'',
        discount:'',
        total:'',
        action:''
        }
    ])

    const [suggestedNumbers, setSuggestedNumbers] = useState({
        recurring_bill_number: '',
        reference_number: ''
    })

    const extractTaxRate = (rate) => {
        if (!rate) return 0;

        if (typeof rate === "number") return rate;

        const match = rate.match(/(\d+)\s*\(?(\d+)?%?\)?/);

        if (match && match[2]) return Number(match[2]); // (3%)
        if (match && match[1]) return Number(match[1]); // fallback

        return 0;
    };

    const fetchCustomers = async() => {
        try{
            const customersRes = await axios.get(`${config.baseurl}get_customers/`,{
                headers:{
                'Content-Type':'application/json',
                'Authorization':`Token ${token}`
                }
            })

            if(customersRes.status === 200){
                setCustomers(customersRes.data.data)
            }else{
                toast.error('Failed to fetch customers data')
            }
        }catch(error){
            console.error('Failed to fetch customers data:', error)
            toast.error('Failed to fetch customer data')
        }
    }

    const fetchPaymentTerms = async() => {
        try{
            const res = await axios.get(`${config.baseurl}view_payment_term/`,{
                headers:{
                'Content-Type':'application/json',
                'Authorization':`Token ${token}`
                }
            })

            if(res.status == 200){
                setPaymentTerms(res.data)
            }else{
                toast.error('Failed to fetch payment terms')
            }
        }catch(error){
            console.error('Failed to fetch payment terms:', error)
            toast.error('Failed to fetch payment terms')
        }
    }

    const fetchPaymentMethods = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_offline_banking/`,{
                headers:{
                'Content-Type':'application/json',
                'Authorization':`Token ${token}`
                }
            })
            console.log('paymentMethod Res', res)
            if(res.status === 200){
                setPaymentMethods(res.data.data)
            }else{
                toast.error('Failed to fetch Offline Banking')
            }
        }catch(error){
            console.error('Failed to fetch Offline Banking:', error)
            toast.error('Failed to fetch Offline Banking')
        }
    }

    const fetchItems = async() => {
        try{
            const itemsRes = await axios.get(`${config.baseurl}get_all_item_list/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(itemsRes.status === 200){
                setItems(itemsRes.data.data)
            }else{
                toast.error('No data fetch from items')
            }
        }catch(error){
            console.error('Error while fetching the data:', error)
            toast.error('Failed to fetch the items data')
        }
    }

    const fetchCompany = async() => {
        try{
            const companyRes = await axios.get(`${config.baseurl}get_company_profile/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('companyRes', companyRes)

            if(companyRes.status === 200){
                setCompany(companyRes.data.data)
            }else{
                toast.error('Failed to fetch company details')
            }
        }catch(error){
            console.error('Error while fetching company data:', error)
            toast.error('Failed to fetch company')
        }
    }

    const fetchVendors = async() => {
        try{
            const vendorRes = await axios.get(`${config.baseurl}get_recubill_vendors/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('API Response', vendorRes.data)
            console.log('token', token)

            if(vendorRes.status === 200){
                setVendors(vendorRes.data.data)
            }else{
                toast.error('Failed to fetch Vendors Details')
            }
        }catch(error){
            console.error('Error while fetching Vendors Details:', error)
            toast.error('Failed to fetch vendors')
        }
    }

    const fetchRepeatDuration = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_repeat_duration/`,{
                headers: {
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            console.log('API res of Repeat duration', res)

            if(res.status === 200){
                setRepeatDuration(res.data.data)
            }else{
                toast.error('Failed to fetch repeat duration')
            }
        }catch(error){
            console.error('Error while fetching repeat duration:', error)
            toast.error('Failed to fetch repeat duration')
        }
    }

    const fetchInvRefNumbers = async () => {
        try {
        const res = await axios.get(`${config.baseurl}get_next_recurring_bill_number/`, {
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Token ${token}`
            }
        });

        setSuggestedNumbers({
            recurring_bill_number: res.data.recurring_bill_number || '',
            reference_number: res.data.reference_number || ''
        });

        setFormData(prev => ({
            ...prev,
            recurring_bill_number: res.data.recurring_bill_number || '',
            reference_number:res.data.reference_number || ''
        }))
        console.log('Ref number from api:', res.data.reference_number)

        } catch (error) {
        console.error('Invoice number error:', error.response?.data || error);
        toast.error('Failed to fetch invoice numbers');
        }
    };

    useEffect(() => {
        const init = async() => {
        await fetchCustomers()
        await fetchPaymentTerms()
        await fetchPaymentMethods()
        await fetchItems()
        await fetchCompany()
        await fetchVendors()
        await fetchRepeatDuration()

        try{
            const res = await axios.get(`${config.baseurl}get_recurring_bill_count/`,{
                headers:{
                    'Authorization':`Token ${token}`
                }
            })

            if(res.data.count > 0){
                setIsFirstRecurringBill(false)
            }else{
                setIsFirstRecurringBill(true)
            }
            fetchInvRefNumbers()      
        }catch(error){
            console.error('Failed to fetch data:',error)
            toast.error('Failed to fetch data')
        }
        }
        init()
    },[])

    console.log('customers', customers)
    console.log('paymentTerms', paymentTerms)
    console.log('paymentMethods', paymentMethods)
    console.log('items', items)
    console.log('company', company)
    console.log('vendors', vendors)
    console.log('repeatDuration', repeatDuration)

    const handleChange = (e) => {
        const { name, value, files } = e.target
        let newValue = files ? files[0] : value

        const fields = ['shipping_charge', 'adjustment', 'adv_paid']
        if (name === 'recurring_bill_number') {
            newValue = value.toUpperCase()
        }

        if (fields.includes(name)) {
            newValue = value === '' ? 0 : parseFloat(value)
        }

        // ✅ REAL-TIME VALIDATION START

        if (name === 'recurring_bill_number') {

            if(isFirstRecurringBill){
                if(value && !value.endsWith('1')){
                setErrors(prev => ({
                    ...prev,
                    recurring_bill_number: 'Must start with letter & end with number. first recurring_bill end with 1'
                }))
                }else{
                setErrors(prev => ({
                    ...prev,
                    recurring_bill_number:''
                }))
                }
            }

            if(!isFirstRecurringBill){
                if (suggestedNumbers.recurring_bill_number && value && value !== suggestedNumbers.recurring_bill_number) {
                    setErrors(prev => ({
                        ...prev,
                        recurring_bill_number: `Expected ${suggestedNumbers.recurring_bill_number}`
                    }))
                } else {
                    setErrors(prev => ({
                        ...prev,
                        recurring_bill_number: ''
                    }))
                }
            }
        }

        // ✅ REAL-TIME VALIDATION END

        setFormData(prev => ({
            ...prev,
            [name]: newValue
        }))
    }

    const addRow = () => {
        const newRow = {
            items:'',
            hsn_code:'',
            sac_code:'',
            avl_qty:'',
            price:'',
            tax_rate:'', 
            tax_type:'',
            cgst:'',
            sgst:'',
            gst:'',
            igst:'',
            discount:'',
            total:''
        }

        setRows([...rows, newRow])
    }

    const handleRowChange = (index, field, value) => {
        const updatedRows = [...rows];

        // ✅ Handle item selection
        if (field === 'items') {
            const selectedItem = items.find(
            (itm) => String(itm.id) === String(value)
            );

            if (!selectedItem) return;

            const normalize = (str) => str?.trim().toLowerCase();

            const sameState =
            normalize(company?.state) === normalize(formData.place_of_supply);

            const rateString = sameState
            ? selectedItem?.gst_rate
            : selectedItem?.igst_rate;

            const taxRate = extractTaxRate(rateString);

            updatedRows[index] = {
            ...updatedRows[index],
            items: value,
            hsn_code: selectedItem?.hsn_code ,
            sac_code: selectedItem?.sac_code,
            sales_price: Number(selectedItem?.sales_price || 0),
            tax_rate: taxRate,
            tax_type: sameState ? 'GST' : 'IGST',

            
            ...(sameState
                ? {
                    gst: taxRate,
                    igst: 0
                }
                : {
                    gst: 0,
                    igst: taxRate
                }
            )
            };
        } else {
            updatedRows[index][field] = value;
        }

        console.log("UPDATED ROW:", updatedRows[index]);

        const row = updatedRows[index];
        const avl_qty = Number(row.avl_qty) || 0;
        const price = Number(row.sales_price) || 0;
        const discount = Number(row.discount) || 0;

        // ✅ Calculate totals
        const gross = avl_qty * price;
        const discount_amount = (gross * discount) / 100;

        updatedRows[index].total = gross.toFixed(2);
        updatedRows[index].discount = discount;
        updatedRows[index].discount_amount = discount_amount.toFixed(2);

    // ✅ Subtotal
        const sub_total_amt = updatedRows.reduce(
            (acc, r) => acc + Number(r.total || 0),
            0
        );

        // ✅ GST
        const totalGST = updatedRows.reduce((acc, r) => {
            return (
            acc +
            (r.tax_type === 'GST'
                ? (Number(r.tax_rate || 0) * Number(r.sales_price || 0)) / 100
                : 0)
            );
        }, 0);

        // ✅ IGST
        const totalIGST = updatedRows.reduce((acc, r) => {
            return (
            acc +
            (r.tax_type === 'IGST'
                ? (Number(r.tax_rate || 0) * Number(r.sales_price || 0)) / 100
                : 0)
            );
        }, 0);

        // ✅ Total Discount
        const total_discounts = updatedRows.reduce(
            (acc, r) => acc + Number(r.discount_amount || 0),
            0
        );

        // ✅ Net Total
        const net_total =
            sub_total_amt +
            totalGST +
            totalIGST +
            Number(formData.shipping_charge || 0) -
            total_discounts;

        const grand_total = net_total - Number(formData.adjustment || 0)

        console.log('sub_total', sub_total_amt);
        console.log('GST', totalGST);
        console.log('IGST', totalIGST);
        console.log('discount', total_discounts);
        console.log('shipping_carge', Number(formData.shipping_charge || 0));
        console.log('net_total', net_total);
        console.log('grand_total', grand_total);
        console.log('adjustment', grand_total);

        // ✅ Update state
        setRows(updatedRows);

        setFormData((prev) => ({
            ...prev,
            sub_total: sub_total_amt.toFixed(2),
            gst_rate: totalGST.toFixed(2),
            igst_rate: totalIGST.toFixed(2),
            total_discount: total_discounts.toFixed(2),
            net_total: net_total.toFixed(2),
            grand_total: grand_total.toFixed(2),
        }));
    };

  const handleCustomerChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedCustomer = customers.find(c => c.id === selectedId);
    if (!selectedCustomer) return;

    const normalize = (str) => str?.trim().toLowerCase();

    const customerState = selectedCustomer.place_of_supply;
    const companyState = company?.state;

    const sameState = normalize(customerState) === normalize(companyState);

    const updatedRows = rows.map(row => {
      const selectedItem = items.find(
        itm => String(itm.id) === String(row.items)
      );

      if (!selectedItem) return row;

      const rateString = sameState
        ? selectedItem?.gst_rate
        : selectedItem?.igst_rate;

      const taxRate = extractTaxRate(rateString);      

      return {
        ...row,
        tax_rate: taxRate,
        tax_type: sameState ? 'GST' : 'IGST',
        ...(sameState
          ? { gst: taxRate, igst: 0 }
          : { gst: 0, igst: taxRate })
      };
    });

    setRows(updatedRows);

    setFormData(prev => ({
      ...prev,
      customer_id: selectedCustomer.id,
      customer_name: `${selectedCustomer.first_name} ${selectedCustomer.last_name}`,
      email: selectedCustomer.email || '',
      gst_type: selectedCustomer.gst_type || '',
      gst_number: selectedCustomer.gst_number || '',
      billing_address: selectedCustomer.billing_street || '',
      place_of_supply: selectedCustomer.place_of_supply || '',
    }));
  };

    const handleVendorChange = (e) => {
        const selectedId = Number(e.target.value);
        console.log('selectedId', selectedId)
        console.log("VENDORS LIST:", vendors) 

        const selectedVendor = vendors.find(v => v.id === selectedId);
        console.log("SELECTED VENDOR:", selectedVendor)

        if (!selectedVendor) return;
        
        setFormData(prev => ({
            ...prev,
            vendor_id: selectedVendor.id,
            vendor_name: `${selectedVendor.first_name} ${selectedVendor.last_name}`,
            vendor_email: selectedVendor.email || '',
            vendor_gst_type: selectedVendor.gst_type || '',
            vendor_gst_number: selectedVendor.gst_number || '',
            vendor_billing_address: selectedVendor.billing_street || '',
            vendor_place_of_supply: selectedVendor.place_of_supply || '',
        }));
    };

  useEffect(() => {
    if(!formData.recurring_bill_date || !formData.payment_terms)
      return

    const selectedTerm = paymentTerms.find(t => String(t.id) === String(formData.payment_terms))

    if(!selectedTerm?.days)
      return
    const [year, month, day] = formData.recurring_bill_date.split('-')
    const recurringBillDate = new Date(year, month - 1, day)
    const newDate = new Date(recurringBillDate)
    newDate.setDate(recurringBillDate.getDate() + selectedTerm.days)

    const formatted = newDate.toISOString().split('T')[0]

    setFormData(prev => ({
      ...prev,
      exp_ship_date: formatted
    }))
  },[formData.recurring_bill_date, formData.payment_terms])


  useEffect(() => {
    const sub_total_amt = rows.reduce(
      (acc, r) => acc + Number(r.total || 0),
      0
    );

    const totalGST = rows.reduce((acc, r) => {
      return (
        acc +
        (r.tax_type === 'GST'
          ? (Number(r.tax_rate || 0) * Number(r.sales_price || 0)) / 100
          : 0)
      );
    }, 0);

    const totalIGST = rows.reduce((acc, r) => {
      return (
        acc +
        (r.tax_type === 'IGST'
          ? (Number(r.tax_rate || 0) * Number(r.sales_price || 0)) / 100
          : 0)
      );
    }, 0);

    const total_discounts = rows.reduce(
      (acc, r) => acc + Number(r.discount_amount || 0),
      0
    );

    const net_total =
      sub_total_amt +
      totalGST +
      totalIGST +
      Number(formData.shipping_charge || 0) -
      total_discounts;

    const grand_total = net_total - Number(formData.adjustment || 0)
    setFormData(prev => ({
      ...prev,
      grand_total:grand_total.toFixed(2)
    }))

    const adv_paid = Number(formData.adv_paid) || 0;
    const balance_amt = grand_total - adv_paid
  
    setFormData((prev) => ({
      ...prev,
      sub_total: Number(sub_total_amt.toFixed(2)),
      gst_rate: totalGST.toFixed(2),
      igst_rate: totalIGST.toFixed(2),
      total_discount: total_discounts.toFixed(2),
      net_total: net_total.toFixed(2),
      grand_total: grand_total.toFixed(2),
      balance: balance_amt.toFixed(2),
    }));

  }, [rows, formData.shipping_charge, formData.adjustment, formData.adv_paid]);

  const handleSubmit = async (e, type) => {
    e.preventDefault();

    const form = new FormData();

    if(formData.recurring_bill_date){
        form.append('recurring_bill_date', formData.recurring_bill_date)
    }

    Object.keys(formData).forEach(key => {
        if(key !== 'recurring_bill_date'){
            form.append(key, formData[key])
        }
    })

    // ✅ Calculate totals dynamically
    let subTotal = 0;
    let totalGST = 0;
    let totalIGST = 0;
    let totalDiscount = 0;

    rows.forEach(row => {
      const qty = Number(row.avl_qty || 0);
      const price = Number(row.sales_price || 0);
      const discount = Number(row.discount_amount || 0);
      const taxRate = Number(row.tax_rate || 0);

      const rowTotal = qty * price;
      subTotal += rowTotal;
      totalDiscount += discount;

      if (row.tax_type === 'GST') totalGST += (price * taxRate) / 100;
      if (row.tax_type === 'IGST') totalIGST += (price * taxRate) / 100;
    });

    const netTotal = subTotal + totalGST + totalIGST + Number(formData.shipping_charge || 0) - totalDiscount;
    const grandTotal = netTotal - Number(formData.adjustment || 0);
    const balance = grandTotal - Number(formData.adv_paid || 0);

    // ✅ Append all form fields
    Object.keys(formData).forEach(key => {
      if (key !== 'grand_total' && key !== 'sub_total' && key !== 'gst_rate' && key !== 'igst_rate' && key !== 'total_discount' && key !== 'net_total' && key !== 'balance') {
        form.append(key, formData[key]);
      }
    });

    // ✅ Append calculated fields
    form.append('sub_total', subTotal.toFixed(2));
    form.append('gst', totalGST.toFixed(2));
    form.append('igst', totalIGST.toFixed(2));
    form.append('total_discount', totalDiscount.toFixed(2));
    form.append('net_total', netTotal.toFixed(2));
    form.append('grand_total', grandTotal.toFixed(2));
    form.append('balance', balance.toFixed(2));

    const clearItems = rows.map(row => ({
      item: row.items,
      avl_qty: Number(row.avl_qty || 0),
      price: Number(row.sales_price || 0),
      tax_rate: Number(row.tax_rate || 0),
      discount: Number(row.discount || 0),
      total: Number(row.total || 0),
      hsn_code: row.hsn_code || null,
      sac_code: row.sac_code || null
    }))

    // ✅ Append items as JSON
    form.append(
      'items',
      JSON.stringify(clearItems)
    );

    // ✅ Append status
    form.append('status', type === 'Draft' ? 'Draft' : 'Saved');

    try {
      const res = await axios.post(
        `${config.baseurl}create_recurring_bill/`,
        form,
        {
          headers: {
            'Authorization': `Token ${token}`, // ✅ no need to set Content-Type
          }
        }
      );
      console.log('create Recurring Bill', res)

      if (res.status === 201) {
        toast.success('Created Recurring Bill Successfully');
        await fetchInvRefNumbers()
        navigate(-1);
      }
    } catch (error) {
      console.log("FULL ERROR:", error)
      console.log("RESPONSE:", error.response)
      console.log("DATA:", error.response?.data)


      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        JSON.stringify(error.response?.data) ||
        "Something went wrong";

      toast.error(msg);    
    }
  };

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

            <div className='flex-1 p-6 md:p-8 overflow-y-auto'>
                <div className='max-w-7xl mx-auto shadow-xl rounded-2xl'>
                    <div className='p-8'>
                        <div className='mb-6 justify-center items-center flex'>
                            <h2 className='text-xl font-semibold'>Add New Invoice</h2>
                        </div>
                        <form className="p-6 space-y-6 overflow-x-auto">
                            <div>
                                <div className='grid grid-cols-1 gap-4'>
                                    <div>
                                        <div>
                                            <label className="block mb-1 font-semibold">Customer Name</label>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <select
                                                    name="customer_id" 
                                                    className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                                    value={formData.customer_id || ''} 
                                                    onChange={handleCustomerChange}
                                                >
                                                    <option value="">Select Customer</option>
                                                    {customers.map((item) => (
                                                        <option key={item.id} value={item.id}>
                                                        {item.first_name} {item.last_name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type='button'
                                                    className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                                                    onClick={() => setCustomerModal(true)}
                                                >
                                                <FaPlus/>
                                                </button>
                                            </div>
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Email</label>
                                            <input 
                                                type="email"
                                                name="email"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.email}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">GST Type</label>
                                            <input 
                                                type="text"
                                                name="gst_type"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.gst_type}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">GST Number</label>
                                            <input 
                                                type="text"
                                                name="gst_number"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.gst_number}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Billing Address</label>
                                            <input 
                                                type="text"
                                                name="billing_address"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.billing_address}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Place of Supply</label>
                                            <input 
                                                type="text"
                                                name="place_of_supply"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.place_of_supply}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <div>
                                            <label className="block mb-1 font-semibold">Vendor Name</label>
                                            <div className='flex items-center gap-2 mb-2'>
                                                <select
                                                    name="vendor_id" 
                                                    className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                                    value={formData.vendor_id || formData.vendor_name || ''} 
                                                    onChange={handleVendorChange}
                                                >
                                                    <option value="">Select Vendor</option>
                                                    {vendors.map((item) => (
                                                        <option key={item.id} value={item.id}>
                                                        {item.first_name} {item.last_name}
                                                        </option>
                                                    ))}
                                                </select>
                                                <button
                                                    type='button'
                                                    className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                                                    onClick={() => setVendorModal(true)}
                                                >
                                                    <FaPlus/>
                                                </button>
                                            </div>
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Email</label>
                                            <input 
                                                type="email"
                                                name="vendor_email"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.vendor_email}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">GST Type</label>
                                            <input 
                                                type="text"
                                                name="vendor_gst_type"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.vendor_gst_type}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">GST Number</label>
                                            <input 
                                                type="text"
                                                name="vendor_gst_number"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.vendor_gst_number}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Billing Address</label>
                                            <input 
                                                type="text"
                                                name="vendor_billing_address"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.vendor_billing_address}
                                                onChange={handleChange}
                                                readOnly={!isFirstRecurringBill}
                                            />
                                        </div>

                                        <div className='mb-4'>
                                            <label className="block mb-1 font-semibold">Place of Supply</label>
                                            <input 
                                                type="text"
                                                name="vendor_place_of_supply"
                                                className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-100"
                                                value={formData.vendor_place_of_supply}
                                                onChange={handleChange}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Recurring Bill Number</label>
                                        <input 
                                            type="text"
                                            name="recurring_bill_number"
                                            placeholder={suggestedNumbers.recurring_bill_number}
                                            className={`w-full border border-slate-200 px-2 py-1 rounded-lg ${
                                            !isFirstRecurringBill
                                                ? 'bg-slate-200 cursor-not-allowed'
                                                : 'border-slate-200'
                                            }`}
                                            value={formData.recurring_bill_number ?? suggestedNumbers.recurring_bill_number}
                                            onChange={handleChange}
                                            readOnly={false}
                                        />

                                        {errors.recurring_bill_number && (
                                            <p className='text-red-500 text-sm'>{errors.recurring_bill_number}</p>
                                        )} 
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Reference Number</label>
                                        <input 
                                            type="text"
                                            name="reference_number"
                                            className={`w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200`}
                                            value={formData.reference_number}
                                            readOnly
                                        />

                                        {errors.reference_number && (
                                            <p className='text-red-500 text-sm'>{errors.reference_number}</p>
                                        )} 
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Profile Name</label>
                                        <input 
                                            type="text"
                                            name="profile_name"
                                            className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                            value={formData.profile_name}
                                            onChange={handleChange}
                                        />

                                        {errors.profile_name && (
                                            <p className='text-red-500 text-sm'>{errors.profile_name}</p>
                                        )} 
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-semibold">Payment Terms</label>
                                        <div className='flex items-center gap-2 mb-2'>
                                            <select
                                                name="payment_terms"
                                                className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                                value={formData.payment_terms}
                                                onChange={handleChange} 
                                            >
                                                <option value="" disabled hidden>Select Payment Terms</option>
                                                {paymentTerms.map((terms) => (
                                                    <option key={terms.id} value={terms.id}>
                                                    {terms.payment_term_duration} {terms.payment_term_type}
                                                    </option>
                                                ))}
                                            </select>
                                            <button
                                                type='button'
                                                className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                                                onClick={() => setPaymentTermsModal(true)}
                                            >
                                                <FaPlus/>
                                            </button>
                                        </div>
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Recurring Bill Date</label>
                                        <input 
                                            type="date"
                                            name="recurring_bill_date"
                                            className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                            value={formData.recurring_bill_date}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Expected Shipment Date</label>
                                        <input 
                                            type="date"
                                            name="exp_ship_date"
                                            className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
                                            value={formData.exp_ship_date}
                                            readOnly
                                        />
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Order Number</label>
                                        <input 
                                            type="text"
                                            name="order_number"
                                            className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                            value={formData.order_number}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    <div className='mb-4'>
                                        <label className="block mb-1 font-semibold">Payment Method</label>
                                        <div className='flex items-center gap-2 mb-2'>
                                            <select
                                                name="payment_methods"
                                                className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                                value={formData.payment_methods}
                                                onChange={handleChange} 
                                            >
                                                <option value="" disabled hidden>Select Payment Method</option>
                                                <option value="Cash">Cash</option>
                                                <option value="Cheque">Cheque</option>
                                                <option value="UPI">UPI</option>
                                                {paymentMethods.map((terms) => (
                                                    <option key={terms.id} value={terms.id}>
                                                    {terms.bank_name} - {terms.account_number}
                                                    </option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block mb-1 font-semibold">Repeat Duration</label>
                                        <div className='flex items-center gap-2 mb-2'>
                                            <select
                                                name="repeat_duration"
                                                className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                                value={formData.repeat_duration}
                                                onChange={handleChange} 
                                            >
                                            <option value="" disabled hidden>Select Repeat Duration</option>
                                            {repeatDuration.map((terms) => (
                                                <option key={terms.id} value={terms.id}>
                                                    {terms.repeat_duration_period} {terms.repeat_duration_type}
                                                </option>
                                            ))}
                                            </select>
                                            <button
                                                type='button'
                                                className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                                                onClick={() => setRepeatDurationModal(true)}
                                            >
                                                <FaPlus/>
                                            </button>
                                        </div>
                                    </div>

                                    <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Note</label>
                                    <textarea 
                                        row={4}
                                        name="note"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                        value={formData.note}
                                        onChange={handleChange}
                                    />
                                    </div>

                                    <div className="mb-4">
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        File
                                    </label>

                                    <div className="flex items-center border border-gray-300 rounded-lg overflow-hidden">
                                        
                                        {/* Choose Button */}
                                        <label className="px-4 py-2 bg-gray-300 text-sm text-gray-700 cursor-pointer hover:bg-gray-200 transition whitespace-nowrap">
                                        Choose File
                                        <input
                                            type="file"
                                            name="file"
                                            className="hidden"
                                            onChange={handleChange}
                                        />
                                        </label>

                                        {/* Divider */}
                                        <div className="h-6 w-px bg-gray-300"></div>

                                        {/* File Name */}
                                        <div className="px-3 py-2 text-sm text-gray-600 truncate w-full">
                                            {formData.file ? formData.file.name : "No file selected"}
                                        </div>
                                    </div>
                                    </div>                    
                                </div>
                            </div>
                        </form>

                        <div className="mt-8">
                            {/* Header */}
                            <div className="flex justify-between items-center mb-3">
                                <h3 className="text-lg font-semibold text-gray-700">Items</h3>
                                <button
                                    type="button"
                                    onClick={addRow}
                                    className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    <FaPlus /> Add Row
                                </button>
                            </div>
                            
                            
                            <div className='flex flex-col gap-6'>
                                <div className='flex-1'>
                                    <div className="overflow-x-auto 2xl:overflow-x-hidden border border-gray-200 rounded-2xl shadow-sm bg-white">
                                        <table className="w-full table-fixed text-sm">
                                            
                                            {/* HEAD */}
                                            <thead className="bg-gray-50 text-gray-600 text-xs uppercase tracking-wide">
                                            <tr>
                                                <th className="w-10 px-3 py-2 whitespace-nowrap">#</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Item</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">HSN</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Qty</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Price</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Tax %</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Discount</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Total</th>
                                                <th className="w-32 px-3 py-2 whitespace-nowrap">Action</th>
                                            </tr>
                                            </thead>

                                            {/* BODY */}
                                            <tbody>
                                            {rows.map((row, index) => (
                                                <tr
                                                key={index}
                                                className="border-t hover:bg-gray-50 transition-all duration-150"
                                                >
                                                {/* Sl No */}
                                                <td className="px-3 py-2 text-gray-500 whitespace-nowrap">{index + 1}</td>

                                                {/* Item */}
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    <select
                                                    className="w-full px-2 py-1.5 border border-gray-300 rounded-lg bg-white focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={row.items || ""}
                                                    onChange={(e) =>
                                                        handleRowChange(index, "items", e.target.value)
                                                    }
                                                    >
                                                    <option value="">Select Item</option>
                                                    {items.map((pro) => (
                                                        <option key={pro.id} value={pro.id}>
                                                        {pro.item_name}
                                                        </option>
                                                    ))}
                                                    </select>
                                                </td>

                                                {/* HSN */}
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    <div className="w-full px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600">
                                                    {row.hsn_code
                                                        ? row.hsn_code || '-'
                                                        : row.sac_code || '-'
                                                    }
                                                    </div>
                                                </td>

                                                {/* Quantity */}
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    <input
                                                    type="number"
                                                    className="w-full text-right px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={row.avl_qty}
                                                    onChange={(e) =>
                                                        handleRowChange(index, "avl_qty", e.target.value)
                                                    }
                                                    />
                                                </td>

                                                {/* Price */}
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    <input
                                                    type="number"
                                                    className="w-full text-right px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50"
                                                    value={row.sales_price}
                                                    readOnly
                                                    />
                                                </td>

                                                {/* Tax */}
                                                <td className="px-3 py-2 whitespace-nowrap">
                                                    <div className="flex items-center justify-end gap-1">
                                                    <input
                                                        type="text"
                                                        className="w-full text-right px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50"
                                                        value={row.tax_rate || ""}
                                                        readOnly
                                                    />
                                                    <span className="text-gray-500 text-xs">%</span>
                                                    </div>
                                                </td>

                                                {/* Discount */}
                                                <td className="px-3 py-2">
                                                    <input
                                                    type="number"
                                                    className="w-full text-right px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                    value={row.discount}
                                                    onChange={(e) =>
                                                        handleRowChange(index, "discount", e.target.value)
                                                    }
                                                    />
                                                </td>

                                                {/* Total */}
                                                <td className="px-3 py-2 text-right font-semibold text-gray-800">
                                                    ₹ {row.total || "0.00"}
                                                </td>

                                                {/* Delete */}
                                                <td className="px-3 py-2 text-center">
                                                    <button
                                                    type="button"
                                                    onClick={() =>
                                                        setRows(rows.filter((_, i) => i !== index))
                                                    }
                                                    className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-red-50 text-red-500 hover:text-red-600 transition"
                                                    >
                                                    ✕
                                                    </button>
                                                </td>
                                                </tr>
                                            ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>

                                <div className='w-full lg:max-w-md ml-auto'>
                                    <div className="p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                                    
                                        <h3 className="text-lg font-semibold mb-4 pb-3 border-b text-slate-800">
                                            recurring_bill Summary
                                        </h3>

                                        <div className="space-y-3 text-sm">

                                            {/* Row */}
                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-600">Sub Total</span>
                                                <span className="font-semibold text-slate-800">
                                                    {formData.sub_total || '0.00'}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-600">GST</span>
                                                <span className="font-semibold text-slate-800">
                                                    {formData.gst_rate || '0.00'}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <span className="text-slate-600">IGST</span>
                                                <span className="font-semibold text-slate-800">
                                                    {formData.igst_rate || '0.00'}
                                                </span>
                                            </div>

                                            {/* Inputs Section */}
                                            <div className="flex justify-between items-center gap-3">
                                                <span className="text-slate-600">Shipping Charge</span>
                                                <input
                                                    type="number"
                                                    step={0.01}
                                                    name="shipping_charge"
                                                    className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={formData.shipping_charge || 0.0}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="flex justify-between items-center gap-3">
                                                <span className="text-slate-600">Adjustment</span>
                                                <input
                                                    type="number"
                                                    step={0.01}
                                                    name="adjustment"
                                                    className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={formData.adjustment || 0.0}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            {/* Divider */}
                                            <div className="border-t pt-3 mt-2"></div>

                                            <div className="flex justify-between items-center">
                                                <span className="font-semibold text-slate-700">Grand Total</span>
                                                <span className="font-bold text-lg text-slate-900">
                                                    {formData.grand_total || '0.00'}
                                                </span>
                                            </div>

                                            <div className="flex justify-between items-center gap-3">
                                                <span className="text-slate-600">Advance Paid</span>
                                                <input
                                                    type="number"
                                                    step={0.01}
                                                    name="adv_paid"
                                                    className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                                    value={formData.adv_paid || 0.00}
                                                    onChange={handleChange}
                                                />
                                            </div>

                                            <div className="flex justify-between items-center">
                                                <span className="font-semibold text-slate-700">Balance</span>
                                                <span className="font-bold text-slate-900">
                                                    {formData.balance || 0.00}
                                                </span>
                                            </div>

                                        </div>
                                    </div>

                                </div>
                            </div>

                            <div className='flex mt-10 gap-4 justify-between items-center'>
                                <button
                                    type='submit'
                                    onClick={(e) => handleSubmit(e,'Saved')}
                                    disabled={errors.invoice_number || errors.reference_number}
                                    className='flex-1 bg-sky-500 text-white px-3 py-2 rounded-xl'
                                >
                                    Save
                                </button>
                
                                <button
                                    type='submit'
                                    onClick={(e) => handleSubmit(e,'Draft')}
                                    disabled={errors.invoice_number || errors.reference_number}
                                    className='flex-1 bg-yellow-500 text-white px-3 py-2 rounded-xl'
                                >
                                    Draft
                                </button>

                            </div>
                        </div>
                </div>
                </div>
            </div>
        </div>

        {customerModal && (
            <AddClient
                isOpen={customerModal}
                onClose= {() => setCustomerModal(false)}
                onSelect={(newCust) => {
                    const customer = newCust.data || newCust

                    setCustomers((prev) => [...prev, customer])

                    setFormData((prev) => ({
                    ...prev,
                    customer_id: customer.id,
                    customer_name: `${customer.first_name} ${customer.last_name}`,
                    email: customer.email,
                    gst_type: customer.gst_type,
                    gst_number: customer.gst_number,
                    billing_address: customer.billing_street,
                    place_of_supply: customer.place_of_supply
                    }))
                }}
            />
        )}

        {vendorModal && (
            <AddNewVendor
                isOpen={vendorModal}
                onClose= {() => setVendorModal(false)}
                onSelect={(vendor) => {

                    console.log('Selected Vendor:', vendor)

                    if(!vendor)
                        return

                    setVendors((prev) => [...prev, vendor])

                    setFormData((prev) => ({
                        ...prev,
                        vendor_id: vendor.id,
                        vendor_name: `${vendor.first_name} ${vendor.last_name}`,
                        vendor_email: vendor.email,
                        vendor_gst_type: vendor.gst_type,
                        vendor_gst_number: vendor.gst_number,
                        vendor_billing_address: vendor.billing_street,
                        vendor_place_of_supply: vendor.place_of_supply
                    }))
                }}
            />
        )}

        {paymentTermsModal && (
            <StaffPaymentTermsModal
                isOpen={paymentTermsModal}
                onSelect={async(newPayTerms) => {
                    const term = newPayTerms.data || newPayTerms
                    console.log('newPaymentTerms', newPayTerms)

                    setPaymentTerms((prev) => [...prev, term])

                    setFormData((prev) => ({
                    ...prev,
                    payment_terms:term.id
                    }))
                }}
                onClose={() => setPaymentTermsModal(false)}
            />
        )}

        {repeatDurationModal && (
            <AddRepeatDuration
                isOpen={repeatDurationModal}
                onSelect={async(newRepeatDur) => {
                    console.log('newRepeatDuration', newRepeatDur)

                    const repeatDuration = newRepeatDur.data || newRepeatDur

                    setRepeatDuration((prev) => [...prev, repeatDuration])
                    const term = newRepeatDur.data || newRepeatDur
                    setFormData((prev) => ({
                        ...prev,
                        repeat_duration:term.id
                    }))
                }}
                onClose={() => setRepeatDurationModal(false)}
            />
        )}
    </div>
  )
}
