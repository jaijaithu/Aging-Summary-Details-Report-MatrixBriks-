import React, { useEffect, useState } from 'react'
import {State} from 'country-state-city'
import currencyCodes from 'currency-codes'
import debounce from 'lodash.debounce'
import axios from 'axios'
import config from '../../utils/config'
import { toast } from 'react-toastify'
import { FaPlus } from 'react-icons/fa'
import StaffPaymentTermsModal from './StaffPaymentTermsModal'

export default function AddNewVendor({isOpen, onSelect, onClose}) {
    const userId = localStorage.getItem('user_id')
    const token = localStorage.getItem('token')
    const states = State.getStatesOfCountry('IN')
    const currencies = currencyCodes.data

    const [paymentTerms, setPaymentTerms] = useState([])
    const [paymentTermsModal, setPaymentTermsModal] = useState(false)
    const [sameAsBilling, setSameAsBilling] = useState(false)

    const [errors, setErrors] = useState({})
    const [check, setCheck] = useState({})
    const latestRequest = React.useRef({})

    const [formData, setFormData] = useState({
      title:'',
      first_name:'',
      last_name:'',
      company_name:'',
      location:'',
      email:'',
      website:'',
      phone_number:'',
      gst_type:'',
      pan_number:'',
      place_of_supply:'',
      currency:'',
      opening_balance:'0.00',
      balance_type:'Cr',
      balance:'0.00',
      credit_limit:'0.00',
      billing_street:'',
      billing_city:'',
      billing_pin:'',
      billing_country:'India',
      billing_state:'',
      shipping_street:'',
      shipping_city:'',
      shipping_pin:'',
      shipping_country:'India',
      shipping_state:'',
    })

    const requiredFields=[
      'title',
      'first_name',
      'last_name',
      'company_name',
      'location',
      'email',
      'phone_number',
      'gst_type',
      'pan_number',
      'place_of_supply',
      'currency',
      'opening_balance',
      'balance_type',
      'balance',
      'credit_limit',
      'billing_street',
      'billing_city',
      'billing_pin',
      'billing_country',
      'billing_state',
      'shipping_street',
      'shipping_city',
      'shipping_pin',
      'shipping_country',
      'shipping_state',
    ]

    const validateRequiredFields = () => {
      let newErrors = {}

      requiredFields.forEach(field => {
        if (!formData[field] || formData[field].toString().trim() === '') {
          newErrors[field] = 'Required'
        }
      })

      const isGstRequired = !['Unregistered Business', 'Overseas', 'Consumer'].includes(formData.gst_type)
      if(isGstRequired){
        if(!formData.gst_number || formData.gst_number.trim() === ''){
          newErrors.gst_number = 'Required'
        }
      }

      setErrors(prev => ({
        ...prev,
        ...newErrors
      }))

      return Object.keys(newErrors).length === 0
    }

    const hideGstNumber = ['Unregistered Business', 'Overseas','Consumer'].includes(formData.gst_type)
    const patterns = {
        gst: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[A-Z0-9]{3}$/,
        pan: /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/,
        email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
        phone_number: /^[6-9]\d{9}$/
    }

    const validateEmail = (value) => {
        if(!value)
            return ''

        if(!value.includes('@'))
            return 'Missing @ and domain'

        const [, domain] = value.split('@')
        if(!domain)
            return 'Domain required'

        if(!domain.includes('.'))
            return 'Domain must include "."'

        const parts = domain.split('.')
        if(!parts[1])
            return 'Domain extension required'

        return ''
    } 

    const validatePAN = (value) => {
        if(!value)
            return ''

        if(value.length < 5)
            return 'First 5 must be letters (A-Z)'

        if(!/^[A-Z]{0,5}$/.test(value.slice(0, 5)))
            return 'First 5 must be letters (A-Z)'

        if(value.length < 9)
            return 'Next 4 must be numbers (0-9)'

        if (!/^[0-9]{0,4}$/.test(value.slice(5, 9)))
            return 'Next 4 must be numbers (0-9)'

        if(value.length < 10)
            return 'Last must be a letter (A-Z)'

        if (!/^[A-Z]$/.test(value[9]))
            return 'Last must be a letter (A-Z)'

        return ''
    }

    const validateGST = (value) => {
      if(!value)
        return ''

      if(value.length < 2)
        return 'First 2 mut be state code (numbers)'

      if(!/^[0-9]{0,2}$/.test(value.slice(0,2)))
        return 'First 2 mut be numbers (state code) '

      if(value.length < 7)
        return 'Next 5 must be letters (PAN)'

      if(!/^[A-Z]{0,5}$/.test(value.slice(2,7)))
        return 'Next 5 must be letters (PAN)'

      if(value.length < 11)
        return 'Next 4 must be numbers'

      if(!/^[0-9]{0,4}$/.test(value.slice(7,11)))
        return 'Next 4 must be numbers (0-9)'

      if(value.length < 12)
        return 'Next must be letter'

      if(!/^[A-Z]$/.test(value[11]))
        return 'Next must be numbers (A-Z)'

      if(value.length < 13)
        return 'Next must be alphanumeric'

      if(!/^[A-Z0-9]$/.test(value[12]))
        return 'Next must be alphanumeric'

      if(value.length < 13)
        return 'Next must be alphanumeric'

      if(!/^[A-Z0-9]$/.test(value[12]))
        return 'Next must be alphanumeric'

      if(value.length < 14)
        return 'Next must be Z'

      if(value[13] !== 'Z')
        return 'Must contain "Z" at 14th position'

      if(value.length < 15)
        return 'Last must be alphanumeric'

      if(!/^[A-Z0-9]$/.test(value[14]))
        return 'Last must be alphanumeric'

      return ''
    }

    const validateMobile = (value) => {
      if(!value)
        return ''

      if(!/^[6-9]/.test(value))
        return 'Must start with 6-9'

      if(value.length < 10)
        return `Enter ${10 - value.length} more digits`

      if(value.length > 10)
        return 'Only 10 digits is required'

      return ''
    }

    const checkExists = async(field, value) => {
        const requestId = Date.now()
        latestRequest.current[field] = requestId

        setCheck(prev => ({...prev, [field]: true}))

        try{
            const res = await axios.post(`${config.baseurl}check_vendor_fields/`,
                {field, value, vendor_id:formData.id || null},
                {
                    headers:{
                        'Content-Type':'application/json',
                        'Authorization':`Token ${token}`
                    }
                }
            )

            if(latestRequest.current[field] !== requestId)
                return

            const exists = res.data.exists
            console.log('exists', exists)

            setErrors(prev => ({
                ...prev,
                [`${field}_exists`]:exists 
                    ? `${field
                            .replace('_', ' ')
                            .replace(/\b\w/g, char => char.toUpperCase())
                        } already exists`
                    : ''
            }))
        }catch(error){
            console.error(error)
        }finally{
            if(latestRequest.current[field] === requestId){
                setCheck(prev => ({...prev, [field]:false}))
            }
        }
    }

    const debouncedCheck = React.useMemo(() =>{
        return debounce((field, value) => {
            checkExists(field, value)
        },600)
    }, [])

    useEffect(() => {
        return () => {
            debouncedCheck.cancel()
        }
    },[debouncedCheck])

    const handleChange = (e) => {
        let { name, value } = e.target

        if (name === 'gst_number' || name === 'pan_number') {
            value = value.toUpperCase()
        }

        if (name === 'phone_number') {
            value = value.replace(/\D/g, '')
        }

        // ✅ Handle GST TYPE change (IMPORTANT)
        if (name === 'gst_type') {
            const hide = ['Unregistered Business', 'Overseas', 'Consumer'].includes(value)

            setFormData(prev => ({
                ...prev,
                gst_type: value,
                ...(hide && { gst_number: '' }) // clear GST if not needed
            }))

            if (hide) {
                setErrors(prev => ({
                    ...prev,
                    gst_number: '',
                    gst_number_exists: ''
                }))
            }

            return
        }

        setFormData(prev => ({ ...prev, [name]: value }))

        let error = ''

        // ✅ Check if GST is required
        const isGstRequired = !['Unregistered Business', 'Overseas', 'Consumer']
            .includes(formData.gst_type)

        // ✅ Conditional validation
        if (name === 'gst_number') {
            error = isGstRequired ? validateGST(value) : ''
        }

        if (name === 'pan_number') error = validatePAN(value)
        if (name === 'email') error = validateEmail(value)
        if (name === 'phone_number') error = validateMobile(value)

        // ✅ Set format error
        setErrors(prev => ({
            ...prev,
            [name]: error,
            [`${name}_exists`]: ''
        }))

        // ❗ Only call API if NO format error AND GST is required
        if (!error) {
            if (
                (name === 'pan_number' && value.length === 10) ||
                (name === 'phone_number' && value.length === 10) ||
                (name === 'email' && patterns.email.test(value)) ||
                (name === 'gst_number' && isGstRequired && value.length === 15)
            ) {
                debouncedCheck(name, value)
            }
        }
    }


    const handleAddress = (address) => {
        setSameAsBilling(address)

        if(address){
            setFormData(prev => ({
                ...prev,
                shipping_street: prev.billing_street,
                shipping_city: prev.billing_city,
                shipping_state: prev.billing_state,
                shipping_pin: prev.billing_pin,
                shipping_country: prev.billing_country,
            }))
        }
    }

    useEffect(() => {
        if(sameAsBilling){
            setFormData(prev => ({
                ...prev,
                shipping_street: prev.billing_street,
                shipping_city: prev.billing_city,
                shipping_state: prev.billing_state,
                shipping_pin: prev.billing_pin,
                shipping_country: prev.billing_country,
            }))
        }
    },[
        formData.billing_street,
        formData.billing_city,
        formData.billing_state,
        formData.billing_pin,
        formData.billing_country,
        sameAsBilling
    ])


    const fetchPaymentTerms = async() => {
        try{
            const res = await axios.get(`${config.baseurl}view_payment_term/`,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 200){
              setPaymentTerms(res.data)
            }
        }catch(error){
            console.error('Failed to fetch payment terms:', error)
            toast.error('Failed to fetch payment terms')
        }
    }

    useEffect(() => {
        fetchPaymentTerms()
    },[])
    console.log('paymentTerms', paymentTerms)

    const handleSubmit = async(e) => {
        e.preventDefault()

        const isValid = validateRequiredFields()

        if(!isValid){
            toast.error('Please Fill all required fields')
            return
        }

        if(hasErrors){
            toast.error('Please fix validation errors')
            return
        }

        const payload = {
            title: formData.title,
            first_name: formData.first_name,
            last_name: formData.last_name,
            company_name: formData.company_name,
            location: formData.location,
            place_of_supply: formData.place_of_supply,
            currency: formData.currency,
            gst_type: formData.gst_type,
            gst_number: formData.gst_number,
            pan_number: formData.pan_number,
            opening_balance: formData.opening_balance,
            balance_type: formData.balance_type,
            credit_limit: formData.credit_limit,
            balance: formData.balance,
            payment_term: formData.payment_term,
            email: formData.email,
            phone_number: formData.phone_number,
            website: formData.website,
            billing_street: formData.billing_street,
            billing_city: formData.billing_city,
            billing_state: formData.billing_state,
            billing_pin: formData.billing_pin,
            billing_country: formData.billing_country,
            shipping_street: formData.shipping_street,
            shipping_city: formData.shipping_city,
            shipping_state: formData.shipping_state,
            shipping_pin: formData.shipping_pin,
            shipping_country: formData.shipping_country,
        }

        try{
            const res = await axios.post(`${config.baseurl}create_vendor/`, payload,{
                headers:{
                    'Content-Type':'application/json',
                    'Authorization':`Token ${token}`
                }
            })

            if(res.status === 201){
                toast.success('Vendor created successfully')
                onSelect(res.data.data)
                onClose()
            }
        }catch(error){
            console.error('Failed to create vendor:', error)
            toast.error('Failed to create vendor')
        }

    }

    const hasErrors = Object.values(errors).some(err => err)
    console.log('hasErrors', hasErrors)

    const activeErrors = Object.entries(errors).filter(([_, val]) => val)
    console.log('Active Errors:', activeErrors)

    if(!isOpen)
      return null
  return (
    <div className='fixed inset-0 bg-black/20 flex items-center justify-center z-50 p-3'>
        <div className='w-full max-w-3xl md:max-w-5xl bg-white rounded-2xl shadow-2xl flex flex-col max-h-[90vh] overflow-hidden relative'>
            <div className="flex justify-between items-center bg-sky-200 text-white px-6 py-2">
                <h2 className='text-lg font-semibold'>Add Vendor</h2>
                <button
                    onClick={onClose}
                    className='text-red-500 hover:text-red-600 text-2xl'
                >
                    &times;
                </button>
            </div>

            <div className='overflow-y-auto'>
                <form className="p-6 space-y-6 overflow-x-auto">
                    <div>
                        <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                            <div>
                                <label className="block mb-1 font-semibold">Salutation</label>
                                <select
                                    name="title"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.title || ''}
                                    onChange={handleChange} 
                                >
                                    <option value="" disabled hidden>Select Salutation</option>
                                    <option value="Mr">Mr.</option>
                                    <option value="Ms">Ms.</option>
                                    <option value="Mrs">Mrs.</option>
                                </select>

                                {errors.title && (
                                    <p className="text-red-500 text-sm">{errors.title}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">First Name</label>
                                <input
                                    type="text"
                                    name="first_name"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter First Name'
                                    value={formData.first_name}
                                    onChange={handleChange} 
                                />
                                
                                {errors.first_name && (
                                    <p className="text-red-500 text-sm">{errors.first_name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Last Name</label>
                                <input
                                    type="text"
                                    name="last_name"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Last Name'
                                    value={formData.last_name}
                                    onChange={handleChange} 
                                />
                                
                                {errors.second_name && (
                                    <p className="text-red-500 text-sm">{errors.second_name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Company Name</label>
                                <input
                                    type="text"
                                    name="company_name"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Company Name'
                                    value={formData.company_name}
                                    onChange={handleChange} 
                                />
                                
                                {errors.company_name && (
                                    <p className="text-red-500 text-sm">{errors.company_name}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Location/Address</label>
                                <input
                                    type="text"
                                    name="location"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Location'
                                    value={formData.location}
                                    onChange={handleChange} 
                                />
                                
                                {errors.location && (
                                    <p className="text-red-500 text-sm">{errors.location}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Place of Supply</label>
                                <select
                                    name="place_of_supply"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.place_of_supply}
                                    onChange={handleChange} 
                                >
                                    <option value="" disabled hidden>Select Place of Supply</option>
                                    {states.map((state) => (
                                        <option key={state.isoCode} value={state.name}>
                                            {state.name}
                                        </option>
                                    ))}
                                </select>
                                
                                {errors.place_of_supply && (
                                    <p className="text-red-500 text-sm">{errors.place_of_supply}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Currency</label>
                                <select
                                    name="currency"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.currency}
                                    onChange={handleChange} 
                                >
                                    <option value="" disabled hidden>Select Currency</option>
                                    {currencies.map((cur) => (
                                        <option key={cur.code} value={cur.code}>
                                            {cur.currency} ({cur.code})
                                        </option>
                                    ))}
                                </select>
                                
                                {errors.currency && (
                                    <p className="text-red-500 text-sm">{errors.currency}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">GST Type</label>
                                <select
                                    name="gst_type"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    value={formData.gst_type}
                                    onChange={handleChange} 
                                >
                                    <option value="" disabled hidden>Select Salutation</option>
                                    <option value="Registered Business - Regular">Registered Business - Regular</option>
                                    <option value="Registered Business - Composition">Registered Business - Composition</option>
                                    <option value="Unregistered Business">Unregistered Business</option>
                                    <option value="Overseas">Overseas</option>
                                    <option value="Consumer">Consumer</option>
                                    <option value="Special Economic Zone (SEZ)">Special Economic Zone (SEZ)</option>
                                    <option value="Deemed Exports">Deemed Exports</option>
                                    <option value="Tax Deductor">Tax Deductor</option>
                                    <option value="SEZ Developer">SEZ Developer</option>
                                </select>
                                
                                {errors.gst_type && (
                                    <p className="text-red-500 text-sm">{errors.gst_type}</p>
                                )}
                            </div>

                            {!hideGstNumber && (
                                <div>
                                    <label className="block mb-1 font-semibold">GST Number</label>
                                    <input
                                        type="text"
                                        name="gst_number"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        placeholder='Enter GST Number'
                                        value={formData.gst_number}
                                        onChange={handleChange} 
                                    />
                                    {check.gst_number && (
                                        <p className='text-blue-500 text-sm mt-1'>Checking.....</p>
                                    )}
                                    {errors.gst_number && (
                                        <p className='text-red-500 text-sm mt-1'>{errors.gst_number}</p>
                                    )}
                                    {!errors.gst_number && errors.gst_number_exists && (
                                        <p className='text-red-500 text-sm mt-1'>{errors.gst_number_exists}</p>
                                    )}
                                </div>
                            )}

                            <div>
                                <label className="block mb-1 font-semibold">PAN Number</label>
                                <input
                                    type="text"
                                    name="pan_number"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter PAN Number'
                                    value={formData.pan_number}
                                    onChange={handleChange} 
                                />
                                {check.pan_number && (
                                    <p className='text-blue-500 text-sm mt-1'>Checking.....</p>
                                )}
                                {errors.pan_number && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.pan_number}</p>
                                )}
                                {!errors.pan_number && errors.pan_number_exists && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.pan_number_exists}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Opening Balance</label>
                                <div className='flex border rounded-lg overflow-hidden'>
                                    <input
                                        type="number"
                                        name="opening_balance"
                                        className="w-3/4 px-3 py-2 outline-none"
                                        value={formData.opening_balance}
                                        onChange={handleChange} 
                                    />
                                
                                    {errors.opening_balance && (
                                        <p className="text-red-500 text-sm">{errors.opening_balance}</p>
                                    )}

                                    <div className='w-px bg-slate-300'></div>

                                    <select 
                                        name="balance_type"
                                        className="w-1/4 px-3 py-2 bg-slate-200 outline-none"
                                        value={formData.balance_type}
                                        onChange={handleChange}
                                    >
                                        <option value="Cr">Cr</option>
                                        <option value="Dr">Dr</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Credit Limit</label>
                                <input
                                    type="number"
                                    name="credit_limit"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Credit Limit'
                                    value={formData.credit_limit}
                                    onChange={handleChange} 
                                />
                                
                                {errors.credit_limit && (
                                    <p className="text-red-500 text-sm">{errors.credit_limit}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Payment Terms</label>
                                <div className='flex items-center gap-2 mb-2'>
                                    <select
                                        name="payment_term"
                                        className="w-full px-3 py-2 border rounded-lg"
                                        value={formData.payment_term}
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
                                
                                {errors.payment_term && (
                                    <p className="text-red-500 text-sm">{errors.payment_term}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Email'
                                    value={formData.email}
                                    onChange={handleChange} 
                                />
                                {check.email && (
                                    <p className='text-blue-500 text-sm mt-1'>Checking.....</p>
                                )}
                                {errors.email && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.email}</p>
                                )}
                                {!errors.email && errors.email_exists && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.email_exists}</p>
                                )}
                            </div>

                            <div>
                                <label className="block mb-1 font-semibold">Mobile Number</label>
                                <input
                                    type="number"
                                    name="phone_number"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter Phone Number'
                                    value={formData.phone_number}
                                    onChange={handleChange} 
                                />
                                {check.phone_number && (
                                    <p className='text-blue-500 text-sm mt-1'>Checking.....</p>
                                )}
                                {errors.phone_number && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.phone_number}</p>
                                )}
                                {!errors.phone_number && errors.mobile_exists && (
                                    <p className='text-red-500 text-sm mt-1'>{errors.mobile_exists}</p>
                                )}
                            </div>
                                
                            <div>
                                <label className="block mb-1 font-semibold">Website</label>
                                <input
                                    type="url"
                                    name="website"
                                    className="w-full px-3 py-2 border rounded-lg"
                                    placeholder='Enter website'
                                    value={formData.website}
                                    onChange={handleChange} 
                                />
                            </div>
                        </div>

                        <div className="mt-4">

                            {/* Top Right Checkbox */}
                            <div className="flex justify-end mb-2">
                                <label className="flex items-center gap-2 text-sm cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="accent-blue-600"
                                        checked={sameAsBilling}
                                        onChange={(e) => handleAddress(e.target.checked)}
                                    />
                                    Same as Billing Address
                                </label>
                            </div>

                            {/* Main Grid */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                                {/* Billing Address */}
                                <div className="border rounded-2xl p-5 shadow-sm bg-white">
                                    <h2 className="text-lg font-semibold mb-4 border-b pb-2">
                                        Billing Address
                                    </h2>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="block mb-1 text-sm font-medium">Street</label>
                                            <input
                                                type="text"
                                                name="billing_street"
                                                className="w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                                placeholder="Enter street"
                                                value={formData.billing_street}
                                                onChange={handleChange}
                                            />
                                
                                            {errors.billing_street && (
                                                <p className="text-red-500 text-sm">{errors.billing_street}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block mb-1 text-sm font-medium">City</label>
                                                <input
                                                    type="text"
                                                    name="billing_city"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.billing_city}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.billing_city && (
                                                <p className="text-red-500 text-sm">{errors.billing_city}</p>
                                            )}
                                            </div>

                                            <div>
                                                <label className="block mb-1 text-sm font-medium">State</label>
                                                <input
                                                    type="text"
                                                    name="billing_state"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.billing_state}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.billing_state && (
                                                <p className="text-red-500 text-sm">{errors.billing_state}</p>
                                            )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block mb-1 text-sm font-medium">Pincode</label>
                                                <input
                                                    type="number"
                                                    name="billing_pin"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.billing_pin}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.billing_pin && (
                                                <p className="text-red-500 text-sm">{errors.billing_pin}</p>
                                            )}
                                            </div>

                                            <div>
                                                <label className="block mb-1 text-sm font-medium">Country</label>
                                                <input
                                                    type="text"
                                                    name="billing_country"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.billing_country}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.billing_country && (
                                                <p className="text-red-500 text-sm">{errors.billing_country}</p>
                                            )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="border rounded-2xl p-5 shadow-sm bg-white">
                                    <h2 className="text-lg font-semibold mb-4 border-b pb-2">
                                        Shipping Address
                                    </h2>

                                    <div className="space-y-3">
                                        <div>
                                            <label className="block mb-1 text-sm font-medium">Street</label>
                                            <input
                                                type="text"
                                                name="shipping_street"
                                                className="w-full px-3 py-2 border rounded-lg"
                                                value={formData.shipping_street}
                                                onChange={handleChange}
                                            />
                                
                                            {errors.shipping_street && (
                                                <p className="text-red-500 text-sm">{errors.shipping_street}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block mb-1 text-sm font-medium">City</label>
                                                <input
                                                    type="text"
                                                    name="shipping_city"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.shipping_city}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.shipping_city && (
                                                <p className="text-red-500 text-sm">{errors.shipping_city}</p>
                                            )}
                                            </div>

                                            <div>
                                                <label className="block mb-1 text-sm font-medium">State</label>
                                                <input
                                                    type="text"
                                                    name="shipping_state"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.shipping_state}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.shipping_state && (
                                                <p className="text-red-500 text-sm">{errors.shipping_state}</p>
                                            )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-2 gap-3">
                                            <div>
                                                <label className="block mb-1 text-sm font-medium">Pincode</label>
                                                <input
                                                    type="number"
                                                    name="shipping_pin"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.shipping_pin}
                                                    onChange={handleChange}
                                                />
                                
                                            {errors.shipping_pin && (
                                                <p className="text-red-500 text-sm">{errors.shipping_pin}</p>
                                            )}
                                            </div>

                                            <div>
                                                <label className="block mb-1 text-sm font-medium">Country</label>
                                                <input
                                                    type="text"
                                                    name="shipping_country"
                                                    className="w-full px-3 py-2 border rounded-lg"
                                                    value={formData.shipping_country}
                                                    onChange={handleChange}
                                                />
                                
                                                {errors.shipping_country && (
                                                    <p className="text-red-500 text-sm">{errors.shipping_country}</p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                            </div>
                        </div>
                   </div>
                </form>
            </div>
            <div className='flex gap-5 mt-10 py-3 px-2'>
              <button
                disabled={hasErrors}
                className={`flex-1 py-2.5 rounded-xl text-white ${hasErrors ? 'bg-slate-500' : 'bg-blue-500 hover:bg-blue-600'}`}
                onClick={handleSubmit}
              >
                Save
              </button>

              <button
                className='flex-1 bg-slate-500 hover:bg-slate-600 text-white py-2.5 rounded-xl'
                onClick={onClose}
              >
                Cancel
              </button>
            </div>
        </div>

        {paymentTermsModal && (
            <StaffPaymentTermsModal
                isOpen={paymentTermsModal}
                onSelect={(term) =>{
                    setPaymentTerms((prev) => [...prev, term])

                    setFormData((prev) => ({
                        ...prev,
                        payment_term:term.id,
                        payment_terms_type:term.payment_term_type,
                        payment_terms_duration:term.payment_term_duration,
                    }))

                    setPaymentTermsModal(false)
                }}
                onClose={() => setPaymentTermsModal(false)}
            />
        )}
    </div>
  )
}
