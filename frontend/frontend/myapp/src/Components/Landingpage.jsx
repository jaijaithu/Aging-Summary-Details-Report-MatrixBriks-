import React from "react";
import Navbar from "./Navbar";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import {
  FileText,
  BarChart3,
  Users,
  Wallet,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import "swiper/css";
import "swiper/css/pagination";

import Hero from "./Hero"


export default function Landingpage() {
   const features = [
    {
      icon: <Receipt size={32} />,
      title: "GST Billing & Invoicing",
      desc: "Create professional GST invoices and manage billing effortlessly.",
    },
    {
      icon: <Wallet size={32} />,
      title: "Expense Management",
      desc: "Track daily expenses and monitor cash flow in real time.",
    },
    {
      icon: <FileText size={32} />,
      title: "Ledger Management",
      desc: "Maintain accurate ledgers and financial records with ease.",
    },
    {
      icon: <Users size={32} />,
      title: "Staff & Distributor Module",
      desc: "Manage employees, distributors, and permissions seamlessly.",
    },
    {
      icon: <BarChart3 size={32} />,
      title: "Financial Reports",
      desc: "Generate profit & loss, balance sheet, and business insights instantly.",
    },
    {
      icon: <ShieldCheck size={32} />,
      title: "Secure Cloud Backup",
      desc: "Your accounting data is encrypted and safely stored in the cloud.",
    },
  ];
  return (
    <>
      <Navbar />
      
        <Hero />
   
        <section className="py-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-16 text-center">

        
        <h2 className="text-3xl sm:text-4xl font-bold text-sky-600">
          Powerful Features Built for Modern Businesses
        </h2>

        <p className="mt-4 text-slate-600 max-w-2xl mx-auto">
          Everything you need to manage your accounting, billing, and business operations efficiently.
        </p>

       
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mt-14">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white p-8 rounded-2xl shadow-sm hover:shadow-lg transition duration-300"
            >
              <div className="text-sky-600 mb-4">
                {feature.icon}
              </div>

              <h3 className="text-lg font-semibold text-slate-800">
                {feature.title}
              </h3>

              <p className="mt-3 text-slate-600 text-sm">
                {feature.desc}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>

     <section className="py-24 bg-gradient-to-b from-sky-50 to-white">
  <div className="max-w-6xl mx-auto px-6 text-center">

   
    <h2 className="text-3xl md:text-4xl font-extrabold mb-4 text-sky-600">
      Why Choose our MatrixBriks?
    </h2>
    <p className="text-gray-600 max-w-2xl mx-auto mb-14">
  Designed for small & medium businesses to simplify accounting and boost productivity.
</p>

   
    <div className="grid gap-8 md:grid-cols-4">
      
      {[
          { icon: "⚡", title: "Fast & Easy Billing", text: "Create GST invoices in seconds with professional templates." },
  { icon: "☁️", title: "Cloud Based Access", text: "Access your data anytime, anywhere securely." },
  { icon: "🔒", title: "Bank-Level Security", text: "Advanced encryption keeps your financial data safe." },
  { icon: "📊", title: "Real-Time Reports", text: "Get instant financial insights with powerful reports." },
      ].map((item, i) => (
        <div
          key={i}
          className="group bg-white rounded-2xl p-8 shadow-md hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
        >
          <div className="w-14 h-14 mx-auto flex items-center justify-center rounded-full bg-gradient-to-r from-sky-600 to-sky-800 text-white text-2xl mb-5 group-hover:scale-110 transition">
            {item.icon}
          </div>
          <h3 className="text-lg font-semibold text-sky-900 mb-2">
            {item.title}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed">
            {item.text}
          </p>
        </div>
      ))}

    </div>
  </div>
</section>




<section className="py-20 bg-sky-100 text-white">
  <div className="max-w-6xl mx-auto px-6 text-center">
    <h2 className="text-3xl font-bold mb-12 text-sky-600">Trusted by Businesses</h2>

    <div className="grid md:grid-cols-4 gap-8">
     <div>
  <p className="text-4xl font-bold text-black">1000+</p>
  <p className="mt-2 text-gray-600">Active Businesses</p>
</div>
<div>
  <p className="text-4xl font-bold text-black">50K+</p>
  <p className="mt-2 text-gray-600">Invoices Generated</p>
</div>
<div>
  <p className="text-4xl font-bold text-black">99.9%</p>
  <p className="mt-2 text-gray-600">Data Security</p>
</div>
<div>
  <p className="text-4xl font-bold text-black">24/7</p>
  <p className="mt-2 text-gray-600">Customer Support</p>
</div>
    </div>
  </div>
</section>
<section className="py-24 bg-white">
  <div className="max-w-6xl mx-auto px-6 text-center">

    <h2 className="text-3xl md:text-4xl font-bold text-sky-500 mb-4">
      Simple & Transparent Pricing
    </h2>

    <p className="text-gray-600 mb-14">
      Choose the perfect plan for your business.
    </p>

    <div className="grid md:grid-cols-3 gap-8">

      {[
        { name: "Basic", price: "₹999 / Year" },
        { name: "Standard", price: "₹1999 / Year" },
        { name: "Premium", price: "₹2999 / Year" },
      ].map((plan, i) => (
        <div
          key={i}
          className="border border-sky-100 rounded-2xl p-8 shadow-md hover:shadow-xl transition"
        >
          <h3 className="text-xl font-semibold text-sky-600 mb-4">
            {plan.name}
          </h3>

          <p className="text-3xl font-bold text-sky-600 mb-6">
            {plan.price}
          </p>

          <ul className="text-gray-600 space-y-2 text-sm mb-6">
            <li>✔ GST Billing</li>
            <li>✔ Expense Tracking</li>
            <li>✔ Financial Reports</li>
            <li>✔ Email Support</li>
          </ul>

          <button className="bg-sky-600 hover:bg-sky-700 text-white px-6 py-3 rounded-full transition">
            Get Started
          </button>
        </div>
      ))}

    </div>
  </div>
</section>
<section className="py-24 bg-gray-100">
  <div className="max-w-6xl mx-auto px-6">
    <h2 className="text-3xl md:text-4xl font-bold text-center mb-4 text-sky-600">
      What Our Clients Say
    </h2>
    <p className="text-center text-gray-600 mb-14">
  Real feedback from business owners using our software
</p>

    <Swiper
      modules={[Autoplay, Pagination]}
      autoplay={{
        delay: 4000,
        disableOnInteraction: false,
      }}
      pagination={{ clickable: true }}
      loop
      spaceBetween={30}
      breakpoints={{
        0: { slidesPerView: 1 },
        768: { slidesPerView: 2 },
        1024: { slidesPerView: 3 },
      }}
    >
      {[
    {
      name: "Rahul Traders",
      role: "Retail Business Owner",
      text: "This software simplified my GST billing and inventory tracking completely.",
    },
    {
      name: "Sarah Enterprises",
      role: "Wholesale Distributor",
      text: "Financial reports are clear and help me make better business decisions.",
    },
    {
      name: "Kiran Textiles",
      role: "Manufacturer",
      text: "Secure, fast, and very easy to use. Highly recommended!",
    },
    {
      name: "George & Co",
      role: "Accountant",
      text: "Managing multiple client accounts is now effortless.",
    },
   ].map((t, i) => (
        <SwiperSlide key={i}>
          <div className="bg-white p-8 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 h-full flex flex-col items-center text-center">
            
         
          

          
            <p className="italic text-gray-700 leading-relaxed mt-6 flex-grow">
              “{t.text}”
            </p>

       
            <div className="w-12 h-1 bg-sky-600 rounded my-4" />

           
            <p className="font-semibold text-lg">{t.name}</p>
            <p className="text-sm text-gray-500">{t.role}</p>
          </div>
        </SwiperSlide>
      ))}
    </Swiper>
  </div>
</section>






      {/* Footer */}
      <footer id="contact" className="bg-sky-200 text-white py-6 ">
        <div className="max-w-6xl mx-auto px-6 text-center text-gray-800 text-sm">
          © {new Date().getFullYear()} MatrixBriks . All rights reserved.
        </div>
      </footer>
    </>
  );
}
