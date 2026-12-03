import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import StaffSidebar from './Staff_sidebar'
import { FaPlus, FaTrashAlt } from 'react-icons/fa'
import AddClient from './AddClient'
import AddNewVendor from './AddNewVendor'
import StaffPaymentTermsModal from './StaffPaymentTermsModal'
import AddRepeatDuration from './AddRepeatDuration'

export default function EditStaffRecurringBill() {

  const {id} = useParams()
  const navigate = useNavigate()
  const token = localStorage.getItem('token')

  const [items, setItems] = useState([])
  const [vendors, setVendors] = useState([])
  const [company, setCompany] = useState([])
  const [customers, setCustomers] = useState([])
  const [paymentTerms, setPaymentTerms] = useState([])
  const [repeatDuration, setRepeatDuration] = useState([])
  const [paymentMethods, setPaymentMethods] = useState([])
  const [singleRecurringBill, setSingleRecurringBill] = useState([])

  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [vendorModal, setVendorModal] = useState(false)
  const [customerModal, setCustomerModal] = useState(false)
  const [paymentTermsModal, setPaymentTermsModal] = useState(false)
  const [repeatDurationModal, setRepeatDurationModal] = useState(false)
  const [isFirstRecurringBill, setIsFirstRecurringBill] = useState(false)

  const [showCustomersModal, setShowCustomersModal] = useState(false)
  const [showPaymentTermModal, setShowPaymentTermModal] = useState(false)
  const [showVendorModal, setShowVendorModal] = useState(false)
  const [showRepeatDurationModal, setShowRepeatDurationModal] = useState(false)

  const [formData, setFormData] = useState({
    customer_id:'',
    customer_name:'',
    vendor_id:'',
    vendor_name:'',
    email:'',
    gst_type:'',
    gst_number:'',
    billing_address:'',
    place_of_supply:'',
    vendor_email:'',
    vendor_gst_type:'',
    vendor_gst_number:'',
    vendor_billing_address:'',
    vendor_place_of_supply:'',
    recurring_bill_date:'',
    exp_ship_date:'',
    payment_terms:'',
    repeat_duration:'',
    order_number:'',
    note:'',
    file:null,
    sub_total:0,
    gst:'',
    igst:'',
    shipping_charge:'',
    adjustment:0,
    grand_total:'',
    adv_paid:0,
    balance:0,
  })

  const [rows, setRows] = useState([
    {
      items:'',
      item_name:'',
      hsn_code:'',
      sac_code:'',
      avl_qty:'',
      price:'',
      tax_rate:'',
      discount:'',
      total:'',
      action:'',
    }
  ])

  const fetchSingleRecurringBill = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_single_recurring_bill/${id}/`,{
        headers:{
          'Authorization':`Token ${token}`,
          'Content-Type':'application/json'
        }
      })

      if(res.status === 200){
        setSingleRecurringBill(res.data.data)
      }else{
        toast.error('Failed to fetch recurring bill')
      }
    }catch(error){
      console.error('Error fetching the invoice data:', error)
      toast.error('Error fetching the recurring bills')
    }
  }

  useEffect(() => {
    fetchSingleRecurringBill()
  },[id])
  console.log('selectedRecurringBill', singleRecurringBill)

  const fetchVendors = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_recubill_vendors/`,{
        headers:{
          'Authorization':`Token ${token}`,
          'Content-Type':'application/json'
        }
      })

      if(res.status === 200){
        setVendors(res.data.data)
      }else{
        toast.error('Failed to fetch recurring bill')
      }
    }catch(error){
      console.error('Error fetching the invoice data:', error)
      toast.error('Error fetching the recurring bills')
    }
  }

  const fetchRepeatDuration = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_repeat_duration/`,{
        headers:{
          'Authorization':`Token ${token}`,
          'Content-Type':'application/json'
        }
      })

      if(res.status === 200){
        setRepeatDuration(res.data.data)
      }else{
        toast.error('Failed to fetch repeat duration bill')
      }
    }catch(error){
      console.error('Error fetching the repeat duration data:', error)
      toast.error('Error fetching the repeat duration bills')
    }
  }

  useEffect(() => {
    fetchVendors()
    fetchRepeatDuration()
  },[])
  console.log('Vendors Details', vendors)
  console.log('Repeat Durh Details', vendors)

  const user_id = singleRecurringBill.user
  console.log('user_id', user_id)

  useEffect(() => {
    if(!singleRecurringBill)
      return

    const normalize = (str) => (str ? str.trim().toLowerCase() : '')

    const sameState = normalize(singleRecurringBill.place_of_supply) === normalize(company?.state)

    const formatDate = (date) => {
      return date ? new Date(date).toISOString().split('T')[0] : ''
    }

    setFormData({
      customer_id: singleRecurringBill.customer,
      customer_name:singleRecurringBill.customer_name,
      email:singleRecurringBill.email,
      gst_type:singleRecurringBill.gst_type,
      gst_number:singleRecurringBill.gst_number,
      billing_address:singleRecurringBill.billing_address,
      place_of_supply:singleRecurringBill.place_of_supply,

      vendor_id: singleRecurringBill.vendor,
      vendor_name:singleRecurringBill.vendor_name,
      vendor_email:singleRecurringBill.vendor_email,
      vendor_gst_type:singleRecurringBill.vendor_gst_type,
      vendor_gst_number:singleRecurringBill.vendor_gst_number,
      vendor_billing_address:singleRecurringBill.vendor_billing_address,
      vendor_place_of_supply:singleRecurringBill.vendor_place_of_supply,

      recurring_bill_date: formatDate(singleRecurringBill.recurring_bill_date),
      exp_ship_date: formatDate(singleRecurringBill.exp_ship_date),
      recurring_bill_number:singleRecurringBill.recurring_bill_number,
      reference_number:singleRecurringBill.reference_number,
      order_number:singleRecurringBill.order_number,
      profile_name:singleRecurringBill.profile_name,
      payment_terms:singleRecurringBill.payment_terms,
      repeat_duration:singleRecurringBill.repeat_duration,
      payment_methods:singleRecurringBill.payment_methods,
      note:singleRecurringBill.note,
      file:singleRecurringBill.file,
      sub_total:singleRecurringBill.sub_total,
      grand_total:singleRecurringBill.grand_total,
      gst:singleRecurringBill.gst,
      igst:singleRecurringBill.igst,
      shipping_charge:singleRecurringBill.shipping_charge,
      adjustment:singleRecurringBill.adjustment,
      adv_paid:singleRecurringBill.adv_paid,
      balance:singleRecurringBill.balance,
    })

    if(Array.isArray(singleRecurringBill.items)){
      setRows(
        singleRecurringBill.items.map((rec) => ({
          items:rec.item,
          avl_qty:rec.avl_qty,
          price:rec.price,
          tax_rate: Number(rec.tax_rate),
          discount:rec.discount,
          total:rec.total,
          hsn_code:rec.hsn_code,
          sac_code:rec.sac_code,

          tax_type: sameState? 'GST' : 'IGST',
          gst: sameState? 0 : rec.tax_rate,
          igst:sameState? 0 : rec.tax_rate,
        }))
      )
    }
  }, [singleRecurringBill, company])

  const extraTaxRate = (rate) => {
    if(!rate)
      return null

    if(typeof rate === 'number')
      return rate

    const match = rate.match(/\d+/)
    return match ? Number(match[0]) : 0
  }

  const fetchItems = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_all_item_list/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      if(res.status === 200){
        setItems(res.data.data)
      }else{
        toast.error('No Data fetch from item list')
      }
    }catch(error){
      console.error('Error while fetching the data:', error)
      toast.error('Failed to fetch the data')
    }
  }

  useEffect(() => {
    fetchItems()
  },[])

  const fetchCustomers = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_customers/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      if(res.status === 200){
        setCustomers(res.data.data)
      }else{
        toast.error('Failed to fetch customers data')
      }
    }catch(error){
      console.error('Failed to fetch cutomers data:', error)
      toast.error('Failed to fetch customer data')
    }
  }
  console.log('customers',customers)

  const fetchPaymentTerms = async() => {
    try{
      const res = await axios.get(`${config.baseurl}view_payment_term/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })

      setPaymentTerms(res.data)
    }catch(error){
      console.error('Failed to fetch payment terms:', error)
      toast.error('Failed to fetch payment Terms')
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
        toast.error('Failed to fetch offline banking')
      }
    }catch(error){
      console.error('Failed to fetch offline banking:', error)
      toast.error('Failed to fetch offline banking')
    }
  }

  const fetchCompany = async() => {
    try{
      const res = await axios.get(`${config.baseurl}get_company_profile/`,{
        headers:{
          'Content-Type':'application/json',
          'Authorization':`Token ${token}`
        }
      })
      console.log('company res', res)

      if(res.status === 200){
        setCompany(res.data.data)
      }else{
        toast.error('Failed to fetch company details')
      }
    }catch(error){
      console.error('Error occured while fetching company data:', error)
      toast.error('Failed to fetch company')
    }
  }

  useEffect(() => {
    fetchCompany(),
    fetchCustomers()
    fetchPaymentMethods()
    fetchPaymentTerms()
  },[])

  const formatDateTime = (date) => {
    const dateTime = new Date(date);
    return `${dateTime.toLocaleDateString("en-GB")} • ${dateTime.toLocaleTimeString(
      "en-GB",
      {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      }
    )}`;
  };

  const handleRowChange = (index, field, value) => {
    const updatedRows = [...rows]

    if(field === 'items'){
      const selectedItem = items.find(
        (item) => Number(item.id) === Number(value)
      )

      if(!selectedItem){
        console.warn('Items not found:', value)
        return
      }

      const normalize = (str) => str?.trim().toLowerCase()
      const sameState = normalize(company?.state) === normalize(formData.place_of_supply)

      const rate = sameState ? selectedItem?.gst : selectedItem?.igst
      const taxRate = extraTaxRate(rate)

      updatedRows[index] = {
        ...updatedRows[index],
        items: value,
        item_name: selectedItem?.item_name || '',
        hsn_code: selectedItem?.hsn_code || '',
        sac_code: selectedItem?.sac_code || '',
        price: Number(
          selectedItem?.sales_price ?? 0
        ),
        tax_rate: taxRate,
        tax_type: sameState ? 'GST' : 'IGST',
        avl_qty: updatedRows[index].avl_qty,

        ...(sameState
          ? { gst: taxRate, igst: 0 }
          : { gst: 0, igst: taxRate }
        )
      };
    } else {
      updatedRows[index] = {
        ...updatedRows[index],
        [field]:value,
        tax_rate:updatedRows[index].tax_rate || 0
      };
    }

    const row = updatedRows[index];
    const avl_qty = Number(row.avl_qty) || 0;
    const tax_rate = Number(row.tax_rate) || 0;
    const price = Number(row.price) || 0;
    const discount = Number(row.discount) || 0;

    const gross = avl_qty * price;
    const tax = price * tax_rate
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
          ? (Number(r.tax_rate || 0) * Number(r.price)) / 100
          : 0)
      );
    }, 0);

  // ✅ IGST
  const totalIGST = updatedRows.reduce((acc, r) => {
    return (
      acc +
      (r.tax_type === 'IGST'
        ? (Number(r.tax_rate || 0) * Number(r.price)) / 100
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
    gst: totalGST.toFixed(2),
    igst: totalIGST.toFixed(2),
    total_discount: total_discounts.toFixed(2),
    net_total: net_total.toFixed(2),
    grand_total: grand_total.toFixed(2),
  }));
};

  const formattedRows = rows

  const handleChange = (e) => {
    const {name, value, files} = e.target
    let newValue = files ? files[0] : value

    const fields = ['shipping_charge', 'adjustment', 'adv_paid']

    if(fields.includes(name)){
      newValue = value === '' ? 0 : Number(value)
    }
    setFormData(prev => ({
      ...prev,
      [name]: newValue
    }))
  }

  const addRow = () => {   // ✅ remove index
    const newRow = {
      items:'',
      hsn_code:'',
      sac_code:'',
      quantity:0,
      price:0,
      tax_rate:0, 
      tax_type:'',
      gst:0,
      igst:0,
      discount:0,
      total:0
    }

    setRows([...rows, newRow])
  }

  const extractTaxRate = (rate) => {
      if (!rate) return 0;

      if (typeof rate === "number") return rate;

      const match = rate.match(/(\d+)\s*\(?(\d+)?%?\)?/);

      if (match && match[2]) return Number(match[2]); // (3%)
      if (match && match[1]) return Number(match[1]); // fallback

      return 0;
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
    const selectedVendor = vendors.find(v => v.id === selectedId);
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
        const invoiceDate = new Date(formData.recurring_bill_date)
        const newDate = new Date(invoiceDate)
        newDate.setDate(invoiceDate.getDate() + selectedTerm.days)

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
            ? (Number(r.tax_rate || 0) * Number(r.price || 0)) / 100
            : 0)
        );
        }, 0);

        const totalIGST = rows.reduce((acc, r) => {
        return (
            acc +
            (r.tax_type === 'IGST'
            ? (Number(r.tax_rate || 0) * Number(r.price || 0)) / 100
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

        const noGstTypeRequired = [
            'Unregistered Business',
            'Consumer',
            'Overseas'
        ]

        if(!noGstTypeRequired.includes(formData.gst_type) && !formData.gst_number){
            toast.error('GST Number is requires for this GST Type')
            return
        }

        const form = new FormData();

        // ✅ Calculate totals dynamically
        let subTotal = 0;
        let totalGST = 0;
        let totalIGST = 0;
        let totalDiscount = 0;

        rows.forEach(row => {
            const qty = Number(row.avl_qty || 0);
            const price = Number(row.price || 0);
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

        form.append('customer', formData.customer_id)

        // ✅ Append all form fields
        Object.keys(formData).forEach(key => {

        if (
            key === 'grand_total' ||
            key === 'sub_total' ||
            key === 'gst_rate' ||
            key === 'igst_rate' ||
            key === 'total_discount' ||
            key === 'net_total' ||
            key === 'balance'
        ) return;

        // ✅ FILE FIX
        if (key === 'file') {
            if (formData.file && typeof formData.file !== 'string') {
            form.append('file', formData.file);
            }
        }

        // ✅ DATE FIX (IMPORTANT 🔥)
        else if (key === 'recurring_bill_date' || key === 'exp_ship_date') {
            if (formData[key]) {
                form.append(key, new Date(formData[key]).toISOString());
            }
        }

        // ✅ NORMAL FIELDS
        else {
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

        const cleanedRows = rows.map(row => ({
            item: row.items,   // 🔥 FIX KEY
            avl_qty: row.avl_qty,
            price: row.price,
            tax_rate: row.tax_rate,
            discount: row.discount,
            total: row.total,
            hsn_code: row.hsn_code,
            sac_code: row.sac_code
        }));

        // ✅ Append items as JSON
        form.append('items',JSON.stringify(cleanedRows));

        // ✅ Append status
        form.append('status', type === 'Draft' ? 'Draft' : 'Saved');

        try {
        const res = await axios.put(`${config.baseurl}update_recurring_bill/${id}/`, form, {
          headers: {
            'Authorization': `Token ${token}`, 
          }
        });

        if (res.status === 200) {
          await axios.post(`${config.baseurl}create_recurring_bill_history/${id}/`,{action:'Edited'},{
            headers:{
              'Content-Type':'application/json',
              'Authorization':`Token ${token}`
            }
          })
          toast.success('Updated Recurring Bill and created History Successfully');
          fetchSingleRecurringBill()
          navigate(`/staff_recurring_bill_overview/${id}`);
        }
      } catch (error) {
        console.error('Error occured while submit Recurring Bill:', error);
        toast.error('Failed to update Recurring Bill');
      }
    };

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

        <div className='flex-1 p-4 md:p-6 overflow-y-auto'>
          <div className='max-w-7xl mx-auto shadow-xl rounded-2xl'>
            <div className='p-8'>
              <div className='mb-6 justify-center items-center flex'>
                <h2 className='text-xl font-bold'>Staff Recurring Bill Overview</h2>
              </div>
              <form className='p-6 space-y-6 overflow-x-auto'>
                <div>
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div>
                      <label className="text-base font-semibold">Customer Name</label>
                      <div className='flex items-center gap-2 mb-2'>
                        <select 
                          type="text"
                          name='customer_id'
                          className="w-full border px-2 py-1 rounded-md"
                          value={formData.customer_id || ''}
                          onChange={handleCustomerChange}
                        >
                          <option value="" hidden disabled>Select Customer</option>
                          {customers.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.first_name} {item.last_name}
                            </option>
                          ))}
                        </select>
                        <button
                          type='button'
                          className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                          onClick={() => setShowCustomersModal(true)}
                        >
                          <FaPlus/>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-base font-semibold">Email</label>
                      <input 
                        type="email"
                        name='email'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.email || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">GST Type</label>
                      <input 
                        type="text"
                        name='gst_type'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.gst_type || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">GST Number</label>
                      <input 
                        type="text"
                        name='gst_number'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.gst_number || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Billing Address</label>
                      <input 
                        type="text"
                        name='billing_addres'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.billing_address || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Place of Supply</label>
                      <input 
                        type="text"
                        name='place_of_supply'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.place_of_supply || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor Name</label>
                      <div className='flex items-center gap-2 mb-2'>
                        <select 
                          type="text"
                          name='vendor_id'
                          className="w-full border px-2 py-1 rounded-md"
                          value={formData.vendor_id || formData.vendor_name || ''}
                          onChange={handleVendorChange}
                        >
                          <option value=""hidden disabled>Select Vendor</option>
                          {vendors.map((item) => (
                            <option key={item.id} value={item.id}>
                              {item.first_name} {item.last_name}
                            </option>
                          ))}
                        </select>
                        <button
                          type='button'
                          className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                          onClick={() => setShowVendorModal(true)}
                        >
                          <FaPlus/>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor Email</label>
                      <input 
                        type="email"
                        name='vendor_email'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.vendor_email || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor GST Type</label>
                      <input 
                        type="text"
                        name='vendor_gst_type'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.vendor_gst_type || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor GST Number</label>
                      <input 
                        type="text"
                        name='vendor_gst_number'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.vendor_gst_number || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor Billing Address</label>
                      <input 
                        type="text"
                        name='vendor_billing_address'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.vendor_billing_address || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Vendor Place of Supply</label>
                      <input 
                        type="text"
                        name='vendor_place_of_supply'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.vendor_place_of_supply || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Recurring Bill Number</label>
                      <input 
                        type="text"
                        name='recurring_bill_number'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.recurring_bill_number || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Reference Number</label>
                      <input 
                        type="text"
                        name='reference_number'
                        className="w-full border rounded px-2 py-1 bg-slate-200"
                        value={formData.reference_number || ''}
                        readOnly
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Profile Name</label>
                      <input 
                        type="text"
                        name='profile_name'
                        className="w-full border rounded px-2 py-1"
                        value={formData.profile_name || ''}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Payment Terms</label>
                      <div className='flex items-center gap-2 mb-2'>
                        <select 
                          type="text"
                          name='payment_terms'
                          className="w-full border px-2 py-1 rounded-md"
                          value={formData.payment_terms || ''}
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
                          onClick={() => setShowPaymentTermModal(true)}
                        >
                          <FaPlus/>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="text-base font-semibold">Recurring Bill Date</label>
                      <input 
                        type="date"
                        name='recurring_bill_date'
                        className="w-full border px-2 py-1 rounded-md"
                        value={formData.recurring_bill_date}
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Expected Shipment Date</label>
                      <input 
                        type="date"
                        name='exp_ship_date'
                        className="w-full border px-2 py-1 bg-slate-100 rounded-md"
                        value={formData.exp_ship_date}
                        readOnly
                        disabled
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Order Number</label>
                      <input 
                        type="number"
                        name='order_number'
                        className="w-full border px-2 py-1 rounded-md"
                        value={formData.order_number || ''}
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">Payment Method</label>
                      <div className='flex items-center gap-2 mb-2'>
                        <select 
                          name='payment_methods'
                          className="w-full border px-2 py-2 rounded-md"
                          value={formData.payment_methods || ''}
                          onChange={handleChange}
                        >
                          <option value="" disabled hidden>Select Payment Method</option>
                          <option value="Cash">Cash</option>
                          <option value="Cheque">Cheque</option>
                          <option value="UPI">UPI</option>
                          {paymentMethods.map((terms) => (
                            <option key={terms.id} value={terms.id}>
                              {terms.bank_name} - {terms.bank_name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="text-base font-semibold">Repeat Duration</label>
                        <div className='flex items-center gap-2 mb-2'>
                          <select
                            name="repeat_duration"
                            className="w-full border px-2 py-2 rounded-md"
                            value={formData.repeat_duration}
                            onChange={handleChange} 
                          >
                            <option value="" disabled hidden>Select Payment Method</option>
                            {repeatDuration.map((rept) => (
                              <option key={rept.id} value={rept.id}>
                              {rept.repeat_duration_period} {rept.repeat_duration_type}
                              </option>
                            ))}
                          </select>
                          <button
                            type='button'
                            className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                            onClick={() => setShowRepeatDurationModal(true)}
                          >
                            <FaPlus/>
                          </button>
                        </div>
                    </div>

                    <div>
                      <label className="text-base font-semibold">Note</label>
                      <input 
                        type="text"
                        name='note'
                        className="w-full border px-2 py-2 rounded-md"
                        value={formData.note || ''}
                        onChange={handleChange}
                      />
                    </div>

                    <div>
                      <label className="text-base font-semibold">File</label>
                        <div className='flex items-center border border-gray-300 rounded-lg overflow-hidden'>
                          <label className="px-4 py-2 bg-gray-300 text-sm cursor-pointer hover:bg-gray-200 transition whitespace-nowrap">
                            Choose File
                            <input
                              type="file"
                              name="file"
                              className="hidden"
                              onChange={handleChange}
                            />
                          </label>

                          <div className='h-6 w-px bg-gray-300'></div>

                          <div className='px-3 py-2 text-sm text-slate-500 truncate w-full'>
                            {formData.file 
                              ? (typeof formData.file === 'string'
                                ? formData.file.split('/').pop()
                                : formData.file.name)
                              : 'No file selected'
                            }
                          </div>
                        </div>
                    </div>
                  </div>

                  <div className='mt-8'>
                    <div className='flex justify-between items-center mb-3'>
                      <h3 className='text-lg font-semibold'>Items</h3>
                      <button
                        type='button'
                        onClick={addRow}
                        className="flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                      >
                        <FaPlus/> Add Items
                      </button>
                    </div>

                    <div className='flex flex-col gap-6'>
                      <div className='flex-1'>
                        <div className='overflow-x-auto border border-slate-200 rounded-2xl shadow-sm bg-white'>
                          <table className='w-full table-fixed text-sm'>
                            <thead className='bg-slate-50 text-xs uppercase tracking-wide'>
                              <tr>
                                <th className='w-10 px-3 py-3 whitespace-nowrap'>Sl No</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>item</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>HSN</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Quantity</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Price</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Tax %</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Discount</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Total</th>
                                <th className='w-32 px-3 py-3 whitespace-nowrap'>Action</th>
                              </tr>
                            </thead>

                            <tbody>
                              {rows.map((item, index) => (
                                  <tr key={index} className='border-t text-center justify-center'>
                                    <td className='px-3 py-2 whitespace-nowrap'>{index + 1}</td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <select
                                        className="w-full px-2 py-1.5 border rounded-lg bg-white text-center"
                                        value={item.items || ''}
                                        onChange={(e) => handleRowChange(index, 'items', e.target.value)}
                                      >
                                        <option value=""Select Item></option>
                                        {items.map((prod) => (
                                          <option key={prod.id} value={prod.id}>
                                            {prod.item_name || ''}
                                          </option>
                                        ))}
                                      </select>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <div className="w-full px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600">
                                        {item.hsn_code ||item.sac_code || "-"}
                                      </div>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <input 
                                        type="number"
                                        className="w-full px-2 py-1.5 border rounded-lg text-center"
                                        value={item.avl_qty}
                                        onChange={(e) => handleRowChange(index,'avl_qty', e.target.value)} 
                                      />
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <input
                                        type="number" 
                                        className="w-full px-2 py-1.5 border rounded-lg"
                                        value={item.price}
                                        readOnly
                                      />
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <div className='flex items-center justify-end gap-1'>
                                        <input
                                          type="text"
                                          className="w-full px-2 py-1.5 border rounded-lg text-center"
                                          value={item.tax_rate ?? ''}
                                          readOnly
                                        />
                                        <span className='text-md'>%</span>
                                      </div>
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap'>
                                      <input 
                                        type="number"
                                        className="w-full px-2 py-1.5 border rounded-lg text-center"
                                        value={item.discount}
                                        onChange={(e) => handleRowChange(index, 'discount', e.target.value)}
                                      />
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap text-center'>
                                      <input
                                        type="text"
                                        className="w-full px-2 py-1.5 border rounded-lg text-center"
                                        value={item.total || '0.00'}
                                        readOnly
                                      />
                                    </td>
                                    <td className='px-3 py-2 whitespace-nowrap items-center justify-center'>
                                      <button
                                        type='button'
                                        onClick={() => setRows(rows.filter((_,i) => i !== index))}
                                        className="w-8 h-8 rounded-lg hover:bg-red-50 text-red-500 hover:text-red-600 transition"
                                      >
                                        <FaTrashAlt/>
                                      </button>
                                    </td>
                                  </tr>
                                ))
                              }
                            </tbody>
                          </table>
                        </div>

                      </div>

                      <div className='w-full lg:max-w-md ml-auto'>
                        <div className="p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                        
                        <h3 className="text-lg font-semibold mb-4 pb-3 border-b text-slate-800">
                            Recurring Bill Summary
                        </h3>

                        <div className="space-y-3 text-sm">

                            {/* Row */}
                            <div className="flex justify-between items-center">
                              <span>Sub Total</span>
                              <span className="font-semibold">
                                  {formData.sub_total || '0.00'}
                              </span>
                            </div>

                            <div className="flex justify-between items-center">
                              <span>GST</span>
                              <span className="font-semibold">
                                  {formData.gst || '0.00'}
                              </span>
                            </div>

                            <div className="flex justify-between items-center">
                              <span>IGST</span>
                              <span className="font-semibold">
                                  {formData.igst || '0.00'}
                              </span>
                            </div>

                            {/* Inputs Section */}
                            <div className="flex justify-between items-center gap-3">
                            <span>Shipping Charge</span>
                            <input
                                type="number"
                                step={0.01}
                                name="shipping_charge"
                                className="flex-1 max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1"
                                value={formData.shipping_charge || 0.0}
                                onChange={handleChange}
                              />
                            </div>

                            <div className="flex justify-between items-center gap-3">
                            <span>Adjustment</span>
                            <input
                                type="number"
                                step={0.01}
                                name="adjustment"
                                className="flex-1 max-w-24 md:max-w-30 text-right border border-slate-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-blue-500 outline-none"
                                value={formData.adjustment || 0.0}
                                onChange={handleChange}
                            />
                            </div>

                            {/* Divider */}
                            <div className="border-t pt-3 mt-2"></div>

                            <div className="flex justify-between items-center">
                              <span className="font-semibold">Grand Total</span>
                              <span className="font-bold text-lg">
                                  {formData.grand_total || '0.00'}
                              </span>
                            </div>

                            <div className="flex justify-between items-center gap-3">
                            <span>Advance Paid</span>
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
                  </div>

                </div>
              </form>
              <div className='flex mt-5 gap-4 justify-between items-center'>
                <button
                  type='submit'
                  onClick={(e) => handleSubmit(e, 'Saved')}
                  className='flex-1 bg-sky-500 text-white px-3 py-2 rounded-xl'
                >
                  Save
                </button>

                <button
                  type='submit'
                  onClick={(e) => handleSubmit(e, 'Draft')}
                  className='flex-1 bg-yellow-500 text-white px-3 py-2 rounded-xl'
                >
                  Draft
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      
      {showCustomersModal && (
        <AddClient
          isOpen={showCustomersModal}
          onSelect={(newCust) => {
            const customer = newCust.data || newCust

            setCustomers((prev) => [...prev, customer])

            setFormData((prev) => ({
              ...prev,
              customer_id:customer.id,
              customer_name:`${customer.first_name} ${customer.last_name}`,
              email:customer.email,
              gst_type:customer.gst_type,
              gst_number:customer.gst_number,
              billing_address:customer.billing_address,
              place_of_supply:customer.place_of_supply,
            }))
          }}
          onClose={()=>setShowCustomersModal(false)}
        />
      )}

      {showVendorModal && (
        <AddNewVendor
          isOpen={showVendorModal}
          onSelect={(newVendor) => {
            const vendor = newVendor.data || newVendor

            setVendors((prev) => [...prev, vendor])

            setFormData((prev) => ({
              ...prev,
              vendor_id:vendor.id,
              vendor_name:`${vendor.first_name} ${vendor.last_name}`,
              vendor_email:vendor.email,
              vendor_gst_type:vendor.gst_type,
              vendor_gst_number:vendor.gst_number,
              vendor_billing_address:vendor.billing_street,
              vendor_place_of_supply:vendor.place_of_supply,
            }))
          }}
          onClose={()=>setShowVendorModal(false)}
        />
      )}
      
      {showPaymentTermModal && (
        <StaffPaymentTermsModal
          isOpen={showPaymentTermModal}
          onSelect={async(newPTerms) => {
            console.log('newPaymentTerms', newPTerms)

            setPaymentTermsModal(false)
            await fetchPaymentTerms()
            const term = newPTerms.data || newPTerms
            setFormData((prev) => ({
              ...prev,
              payment_terms:term.id
            }))
          }}
          onClose={() => setShowPaymentTermModal(false)}
        />
      )}

      {showRepeatDurationModal && (
        <AddRepeatDuration
          isOpen={showRepeatDurationModal}
          onSelect={async(newRepeatDur) => {
            console.log('newRepeatDuration', newRepeatDur)
            const repeatDuration = newRepeatDur.data || newRepeatDur

            setRepeatDuration((prev) => [...prev, repeatDuration])
            setFormData((prev) => ({
              ...prev,
              repeat_duration:repeatDuration.id
            }))
          }}
          onClose={()=>setShowRepeatDurationModal(false)}
        />
      )}


    </div>
  )
}
