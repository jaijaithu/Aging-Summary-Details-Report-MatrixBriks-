import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import TopNavbar from '../Topnavbar'
import StaffSidebar from './Staff_sidebar'
import { FaPlus } from 'react-icons/fa'
import StaffPaymentTermsModal from './StaffPaymentTermsModal'
import AddClient from './AddClient'

export default function EditStaffInvoice() {

    const {id} = useParams()
    const navigate = useNavigate()
    const token = localStorage.getItem('token')

    const [singleInvoice, setSingleInvoice] = useState([])
    const [itemList, setItemList] = useState([])
    const [customers, setCustomers] = useState([])
    const [paymentTerms, setPaymentTerms] = useState([])
    const [paymentMethods, setPaymentMethods] = useState([])
    const [company, setCompany] = useState({})

    const [sidebarOpen, setSidebarOpen] = useState(false)
    const [clientModal, setClientModal] = useState(false)
    const [paymentTermsModal, setPaymentTermsModal] = useState(false)
    const [formData, setFormData] = useState({
        customer_id:'',
        customer_name:'',
        email:'',
        gst_type:'',
        gst_number:'',
        billing_address:'',
        place_of_supply:'',
        invoice_date:'',
        exp_ship_date:'',
        payment_terms:'',
        payment_methods:'',
        order_number:'',
        note:'',
        file:null,
        sub_total:0,
        csgt:'',
        sgst:'',
        shipping_charge:'',
        adjustment:0,
        grand_total:0,
        adv_paid:0,
        balance:0
    })

    const [rows, setRows] = useState([
        {
            items:'',
            hsn_code:'',
            sac_code:'',
            quantity:'',
            price:'',
            tax_rate:'',
            discount:'',
            total:'',
            action:''
        }
    ])

    const fetchSingleInvoice = async() => {
        try{
            const res = await axios.get(`${config.baseurl}get_single_invoice/${id}/`,{
                headers:{
                    'Authorization':`Token ${token}`,
                    'Content-Type':'application/json'
                }
            })

            if(res.status === 200){
                setSingleInvoice(res.data.data)
            }else{
                toast.error('Failed to fetch invoice')
            }
        }catch(error){
            console.error('Error fetching the invoice data:', error)
            toast.error('Error fetching the invoice data')
        }
    }

    useEffect(() => {
        fetchSingleInvoice()
    },[id])
    console.log('SingleInvoice', singleInvoice)

    const user_id = singleInvoice.user
    console.log('user_id',user_id)

    useEffect(() => {
        if (!singleInvoice) return;

        const formatDate = (date) => {
            return date ? new Date(date).toISOString().split('T')[0] : '';
        };

        const normalize = (str) => (str ? str.trim().toLowerCase() : '');

        const sameState =
            normalize(singleInvoice.place_of_supply) ===
            normalize(company?.state);

        setFormData({
            customer_id: singleInvoice.customer, // ✅ correct
            customer_name: singleInvoice.customer_name,
            email: singleInvoice.email,
            gst_type: singleInvoice.gst_type,
            gst_number: singleInvoice.gst_number,
            billing_address: singleInvoice.billing_address,
            place_of_supply: singleInvoice.place_of_supply,
            invoice_date: formatDate(singleInvoice.invoice_date),
            payment_terms: singleInvoice.payment_terms,
            payment_methods: singleInvoice.payment_methods,
            exp_ship_date: formatDate(singleInvoice.exp_ship_date),
            reference_number: singleInvoice.reference_number,
            invoice_number: singleInvoice.invoice_number,
            payment_method: singleInvoice.payment_method,
            note: singleInvoice.note,
            file: singleInvoice.file,
            sub_total: singleInvoice.sub_total,
            gst: singleInvoice.gst,
            igst: singleInvoice.igst,
            csgt: singleInvoice.csgt, // optional fix typo mapping
            sgst: singleInvoice.sgst,
            shipping_charge: singleInvoice.shipping_charge,
            adjustment: singleInvoice.adjustment,
            grand_total: singleInvoice.grand_total,
            adv_paid: singleInvoice.adv_paid,
            balance: singleInvoice.balance,
        });

        if (Array.isArray(singleInvoice.items)) {
            setRows(
                singleInvoice.items.map((it) => ({
                    items: it.item,   // 🔥 FIX KEY MAPPING
                    quantity: it.quantity,
                    price: it.price,
                    tax_rate: Number(it.tax_rate),
                    discount: it.discount,
                    total: it.total,
                    hsn_code: it.hsn_code,
                    sac_code: it.sac_code,

                    tax_type: sameState ? 'GST' : 'IGST',
                    gst: sameState? 0 : it.tax_rate,
                    csgt:sameState? it.tax_rate/2 : 0,
                    sgst:sameState? it.tax_rate/2 : 0 ,
                    igst: sameState ? 0 : it.tax_rate,
                }))
            );
        }

    }, [singleInvoice]);

const extractTaxRate = (rate) => {
  if (!rate) return 0;

  if (typeof rate === 'number') return rate;

  const match = rate.match(/\d+/);
  return match ? Number(match[0]) : 0;
};

    const fetchItems = async() => {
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
    console.log('itemList', itemList)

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
    console.log('customers', customers)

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
        setPaymentMethods(res.data.data)
        }catch(error){
        console.error('Failed to fetch Offline Banking:', error)
        toast.error('Failed to fetch Offline Banking')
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
        }else('Failed to fetch company details')
        }catch(error){
        console.error('Error while fetching company data:', error)
        toast.error('Failed to fetch company')
        }
    }

    useEffect(() => {
        fetchCustomers()
        fetchPaymentTerms()
        fetchPaymentMethods()
        fetchCompany()
    },[])

const handleRowChange = (index, field, value) => {
  const updatedRows = [...rows];

  // ✅ Handle item selection
if (field === 'items') {
  const selectedItem = itemList.find(
    (itm) => Number(itm.id) === Number(value)
  );

  if (!selectedItem) {
    console.warn("Item not found:", value);
    return;
  }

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
    item_name: selectedItem?.item_name || '',
    hsn_code: selectedItem?.hsn_code || '',
    sac_code: selectedItem?.sac_code || '',
    price: Number(
      selectedItem?.sales_price ?? 0
    ),
    tax_rate: taxRate,
    tax_type: sameState ? 'GST' : 'IGST',
    quantity: updatedRows[index].quantity,

    ...(sameState
      ? { csgt: taxRate / 2, sgst: taxRate / 2, igst: 0 }
      : { csgt: 0, sgst: 0, igst: taxRate }
    )
  };
} else {
    updatedRows[index] = {
        ...updatedRows[index],
        [field]:value,
        tax_rate:updatedRows[index].tax_rate || 0
    };
  }

  // ✅ Get row values
  const row = updatedRows[index];
  const avl_qty = Number(row.quantity) || 0;
  const tax_rate = Number(row.tax_rate) || 0;
  const price = Number(row.price) || 0;
  const discount = Number(row.discount) || 0;

  // ✅ Calculate totals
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
      quantity:0,
      price:0,
      tax_rate:0, 
      tax_type:'',
      csgt:0,
      sgst:0,
      gst:0,
      igst:0,
      discount:0,
      total:0
    }

    setRows([...rows, newRow])
  }

    const handleCustomerChange = (e) => {
    const selectedId = parseInt(e.target.value);
    const selectedCustomer = customers.find(c => c.id === selectedId);
    if (!selectedCustomer) return;

    const normalize = (str) => str?.trim().toLowerCase();

    const customerState = selectedCustomer.place_of_supply;
    const companyState = company?.state;

    const sameState = normalize(customerState) === normalize(companyState);

    const updatedRows = rows.map(row => {
        const selectedItem = itemList.find(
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
            ? { csgt: taxRate / 2, sgst: taxRate / 2, igst: 0 }
            : { csgt: 0, sgst: 0, igst: taxRate })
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

    useEffect(() => {
        if(!formData.invoice_date || !formData.payment_terms)
        return

        const selectedTerm = paymentTerms.find(t => String(t.id) === String(formData.payment_terms))

        if(!selectedTerm?.days)
        return
        const invoiceDate = new Date(formData.invoice_date)
        const newDate = new Date(invoiceDate)
        newDate.setDate(invoiceDate.getDate() + selectedTerm.days)

        const formatted = newDate.toISOString().split('T')[0]

        setFormData(prev => ({
        ...prev,
        exp_ship_date: formatted
        }))
    },[formData.invoice_date, formData.payment_terms])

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
            const qty = Number(row.quantity || 0);
            const price = Number(row.price || 0);
            const discount = Number(row.discount_amount || 0);
            const taxRate = Number(row.tax_rate || 0);

            const rowTotal = qty * price;
            subTotal += rowTotal;
            totalDiscount += discount;

            if (row.tax_type === 'GST') totalGST += (rowTotal * taxRate) / 100;
            if (row.tax_type === 'IGST') totalIGST += (rowTotal * taxRate) / 100;
        });

        const netTotal = subTotal + totalGST + totalIGST + Number(formData.shipping_charge || 0) - totalDiscount;
        const grandTotal = netTotal - Number(formData.adjustment || 0);
        const balance = grandTotal - Number(formData.adv_paid || 0);

        form.append('customer', formData.customer_id)

        // 14/04/2026
        Object.keys(formData).forEach(key => {
            let value = formData[key];

            // skip calculated fields
            if (
                ['grand_total','sub_total','gst','igst','total_discount','net_total','balance']
                .includes(key)
            ) return;

            if (value === null || value === undefined) return;

            // ✅ numeric fields
            if (['shipping_charge','adjustment','adv_paid','reference_number'].includes(key)) {
                value = Number(value || 0);
            }

            // ✅ FK fields
            if (key === 'customer_id') {
                form.append('customer', Number(value));
                return;
            }

            if (key === 'payment_terms') {
                form.append('payment_terms', Number(value));
                return;
            }

            // ✅ file
            if (key === 'file') {
                if (value && typeof value !== 'string') {
                    form.append('file', value);
                }
                return;
            }

            // ✅ dates
            if (key === 'invoice_date' || key === 'exp_ship_date') {
                if (value) {
                    form.append(key, new Date(value).toISOString());
                }
                return;
            }

            // ✅ enums
            if (key === 'gst_type') {
                form.append(key, String(value));
                return;
            }

            // ❌ DO NOT append status here
            if (key === 'status') return;

            // ✅ default
            form.append(key, value);
        });
        // ✅ Append calculated fields
        form.append('sub_total', Number(subTotal));
        form.append('gst', Number(totalGST));
        form.append('igst', Number(totalIGST));
        form.append('total_discount', Number(totalDiscount));
        form.append('net_total', Number(netTotal));
        form.append('grand_total', Number(grandTotal));
        form.append('balance', Number(balance));
        // 14/04/2026

        const cleanedRows = rows.map(r => ({
            item: Number(r.items),   // 🔥 FIX KEY
            quantity: Number(r.quantity),
            price: Number(r.price),
            tax_rate:Number( r.tax_rate),
            discount: Number(r.discount),
            total: Number(r.total),
            hsn_code: r.hsn_code,
            sac_code: r.sac_code
        }));

        // ✅ Append items as JSON
        form.append(
        'items',
        JSON.stringify(cleanedRows)
        );

        // ✅ Append status
        form.append('status', type === 'Draft' ? 'Draft' : 'Saved');

        try {
        const res = await axios.put(
            `${config.baseurl}update_invoice/${id}/`, form, {
            headers: {
                Authorization: `Token ${token}`, 
            }
            }
        );

        if (res.status === 200) {
            await axios.post(`${config.baseurl}create_invoice_history/${id}/`,{action:'Edited'},{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })
            toast.success('Created Invoice Successfully');
            fetchSingleInvoice()
            navigate(`/company_invoice_overview/${id}`);
        }
        } catch (error) {
        console.error('Invoice submit error:', error);
        toast.error('Failed to create invoice');
        }
    };

  return (
    <div className='h-screen flex flex-col bg-slate-100'>
        <TopNavbar
            isOpen={sidebarOpen}
            onToggle={() => setSidebarOpen(!sidebarOpen)}
        />

        <div className='flex flex-1 pt-16'>
            <StaffSidebar
                open={sidebarOpen}
                setOpen={setSidebarOpen}
            />

            <div className='flex-1 p-6 md:p-8 overflow-y-auto h-screen'>
                <div className='max-w-8xl mx-auto shadow-xl rounded-2xl bg-white p-8'>
                    <h2 className='text-xl font-bold text-center mb-6'>Edit Invoice</h2>

                    <form className="p-6 space-y-6 overflow-x-auto">
                        <div>
                            <div className='grid grid-cols-1 gap-4'>
                                <div>
                                    <label className="block mb-1 font-semibold">Customer Name</label>
                                    <div className='flex items-center gap-2 mb-2'>
                                        <select
                                            name="customer_id"
                                            className="w-full border border-slate-200 px-3 py-2 rounded-lg"
                                            value={formData.customer_id || ''}
                                            onChange={handleCustomerChange}
                                        >
                                            <option value="">Select customer</option>
                                            {customers.map((item) => (
                                                <option key={item.id} value={item.id}>
                                                    {item.first_name} {item.last_name}
                                                </option>
                                            ))}
                                        </select>
                                        <button
                                            type='button'
                                            className='p-2 bg-blue-500 text-white rounded hover:bg-blue-600'
                                            onClick={() => setClientModal(true)}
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
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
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
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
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
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
                                        value={formData.gst_number}
                                        onChange={handleChange} 
                                        disabled
                                    />
                                </div>

                                <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Billing Address</label>
                                    <input 
                                        type="text"
                                        name="billing_address"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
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
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
                                        value={formData.place_of_supply}
                                        onChange={handleChange} 
                                        readOnly
                                    />
                                </div>

                                <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Invoice Number</label>
                                    <input 
                                        type="text"
                                        name="invoice_number"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
                                        value={formData.invoice_number}
                                        onChange={handleChange} 
                                        readOnly
                                    />
                                </div>

                                <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Reference Number</label>
                                    <input 
                                        type="text"
                                        name="reference_number"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg bg-slate-200"
                                        value={formData.reference_number}
                                        readOnly
                                        onChange={handleChange} 
                                    />
                                </div>

                                <div className='mb-4'>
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
                                    <label className="block mb-1 font-semibold">Invoice Date</label>
                                    <input 
                                        type="date"
                                        name="invoice_date"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                        value={(formData.invoice_date)}
                                        onChange={handleChange} 
                                    />
                                </div>

                                <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Expected Shipping Date</label>
                                    <input 
                                        type="date"
                                        name="exp_ship_date"
                                        className="w-full border border-slate-200 px-2 py-1 rounded-lg"
                                        value={formData.exp_ship_date}
                                        onChange={handleChange} 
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
                                <label className="block mb-1 font-semibold">Payment Methods</label>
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
                                        {terms.bank_name}
                                        </option>
                                    ))}
                                    </select>
                                </div>
                                </div>

                                <div className='mb-4'>
                                    <label className="block mb-1 font-semibold">Note</label>
                                    <textarea
                                        rows={4}
                                        name='note'
                                        className='w-full border border-slate-200 px-2 py-1 rounded-lg'
                                        value={formData.note}
                                        onChange={handleChange}
                                    />
                                </div>

                                <div className='mb-4'>
                                    <label className="block text-sm font-semibold mb-2">File</label>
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
                        </div>
                    </form>

                    <div className='mt-8'>
                        <div className='flex justify-between items-center mb-3'>
                            <h3 className='text-lg font-semibold'>Items</h3>
                            <button
                                type='button'
                                onClick={addRow}
                                className='flex items-center gap-2 px-3 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition'
                            >
                                <FaPlus/> Add Row
                            </button>
                        </div>

                        <div className='flex flex-col gap-6'>
                            <div className='flex-1'>
                                <div className="border border-gray-200 rounded-2xl shadow-sm bg-white overflow-x-hidden md:overflow-x-auto ">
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
                                                {itemList.map((pro) => (
                                                <option key={pro.id} value={pro.id}>
                                                    {pro.item_name}
                                                </option>
                                                ))}
                                            </select>
                                            </td>

                                            {/* HSN */}
                                            <td className="px-3 py-2 whitespace-nowrap">
                                            <div className="w-full px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50 text-gray-600">
                                                {row.hsn_code ||row.sac_code || "-"}
                                            </div>
                                            </td>

                                            {/* Quantity */}
                                            <td className="px-3 py-2 whitespace-nowrap">
                                            <input
                                                type="number"
                                                className="w-full text-right px-2 py-1.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                                                value={row.quantity}
                                                onChange={(e) =>
                                                handleRowChange(index, "quantity", e.target.value)
                                                }
                                            />
                                            </td>

                                            {/* Price */}
                                            <td className="px-3 py-2 whitespace-nowrap">
                                            <input
                                                type="number"
                                                className="w-full text-right px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50"
                                                value={row.price}
                                                readOnly
                                            />
                                            </td>

                                            {/* Tax */}
                                            <td className="px-3 py-2 whitespace-nowrap">
                                            <div className="flex items-center justify-end gap-1">
                                                <input
                                                type="text"
                                                className="w-full text-right px-2 py-1.5 border border-gray-200 rounded-lg bg-gray-50"
                                                value={row.tax_rate ?? ""}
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
                                <div className="w-full max-w-md p-5 border border-slate-200 rounded-2xl shadow-sm bg-white">
                                
                                    <h3 className="text-lg font-semibold mb-4 pb-3 border-b text-slate-800">
                                        Invoice Summary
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
                                                {formData.gst || '0.00'}
                                            </span>
                                        </div>

                                        <div className="flex justify-between items-center">
                                            <span className="text-slate-600">IGST</span>
                                            <span className="font-semibold text-slate-800">
                                                {formData.igst || '0.00'}
                                            </span>
                                        </div>

                                        {/* Inputs Section */}
                                        <div className="flex justify-between items-center gap-3">
                                            <span className="text-slate-600">Shipping</span>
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

      {clientModal && (
        <AddClient
          isOpen={clientModal}
          onClose= {() => setClientModal(false)}
          onSelect={async(newCust) => {
            console.log('newCustomer Full', newCust)
            await fetchCustomers()

            const customer = newCust.data || newCust
            console.log('New Customer', customer)

            if(!customer.id){
              console.error('Customer Id missing!')
              return
            }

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
            setClientModal(false)
          }}
        />
      )}

      {paymentTermsModal && (
        <StaffPaymentTermsModal
          isOpen={paymentTermsModal}
          onSelect={async(newPayTerms) => {
            console.log('newPaymentTerms', newPayTerms)

            setPaymentTermsModal(false)
            await fetchPaymentTerms()
            const term = newPayTerms.data || newPayTerms
            setFormData((prev) => ({
              ...prev,
              payment_terms:term.id
            }))
          }}
          onClose={() => setPaymentTermsModal(false)}
        />
      )}
    </div>
  )
}
