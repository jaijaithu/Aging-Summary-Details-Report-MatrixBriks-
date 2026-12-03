import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/pagination";
import DashboardImg from "../assets/banner3.jpg"; 

export default function Hero() {
  return (
    <section className="w-full bg-gray-100 text-white">
      <div className="max-w-7xl mx-auto px-6 lg:px-16 py-20 lg:py-28 flex flex-col lg:flex-row items-center gap-12">


        <div className="flex-1">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight text-black">
            Smart Accounting <span className="text-sky-600">Made Simple</span>
          </h1>

          <p className="mt-6 text-lg text-black max-w-xl">
            Manage invoices, GST billing, expenses, distributors, and staff 
            all in one powerful and easy-to-use accounting platform.
          </p>


          <div className="mt-8 flex flex-wrap gap-4">
            <button className="bg-sky-600 hover:bg-sky-600  px-6 py-3 rounded-lg font-semibold transition">
              Get Started Free
            </button>

            <button className="border border-sky-500 px-6 py-3 rounded-lg font-semibold hover:bg-sky-200 hover:text-sky-700 transition text-sky-600">
              Book Demo
            </button>
          </div>

          <div className="mt-10 flex gap-8 text-sm text-gray-600">
            <div>
              <p className="text-2xl font-bold text-sky-600">10K+</p>
              Businesses
            </div>
            <div>
              <p className="text-2xl font-bold text-sky-600">₹50M+</p>
              Transactions
            </div>
            <div>
              <p className="text-2xl font-bold text-sky-600">99.9%</p>
              Uptime
            </div>
          </div>
        </div>

        
        <div className="flex-1">
          <img
            src={DashboardImg}
            alt="Accounting Dashboard"
            className="rounded-2xl shadow-2xl"
          />
        </div>

      </div>
    </section>
  );
}