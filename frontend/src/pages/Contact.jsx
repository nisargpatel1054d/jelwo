import React from 'react'
import './Contact.css'
import { Swiper, SwiperSlide } from 'swiper/react';
import 'swiper/css';
import 'swiper/css/navigation';
import { Navigation, Autoplay } from 'swiper/modules';
import { useState } from 'react';
import axios from "axios";

const Contact = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
    acceptedTerms: false,
  });
  const [status, setStatus] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await axios.post(`${import.meta.env.VITE_API_URL}/customers/contact`, {
        name: form.name,
        email: form.email,
        phone: form.phone,
        message: form.message,
        acceptedTerms: form.acceptedTerms,
      });
      setStatus(res.data.message);
      setForm({
        name: "",
        email: "",
        phone: "",
        message: "",
        acceptedTerms: false,
      });
    } catch (error) {
      setStatus(error.response?.data?.message || "Unable to send message");
    }
  };

  return (
    <div>
      <div className="contact text-center text-white pt-5 pb-5">
        <h6>Home-contact1</h6>
        <h1>Contact 1</h1>
      </div>
      <div className=" container-section quick  ">
                   <h1 data-aos="fade-up" className='text-center pt-5'>Quick Support</h1>
                   <div className="contact-card mt-5 pb-5 " >
                    <div className='text-center'>
                      <span className='contact-icon'><i class="fa-solid fa-location-dot text-danger fs-5"></i></span>
                      <h4 className='mt-5'>STORELOCATION</h4>
                      <p>14 Ringe lane, las vegas, nv, 89156 united states</p>
                    </div>
                    <div className='text-center'>
                      <span className='contact-icon'><i class="fa-solid fa-phone-volume text-danger fs-5"></i></span>
                      <h4 className='mt-5'>CONTACT CALL</h4>
                      <p>+00-1234567890</p>
                    </div>
                    <div className='text-center'>
                      <span className='contact-icon'><i class="fa-solid fa-envelope text-danger fs-5"></i></span>
                      <h4 className='mt-5'>CONTACT EMAIL</h4>
                      <p>demo@support.com</p>
                    </div>  
                   </div>
      </div>
      <div className="contact-img">
        <img  src="img/jewelry-contact-us.webp" alt="" />
      </div>
      <div className="country ps-3 pe-3">
        <div className="diff-country bg-white p-5 ">
          <div><h3  className='mb-5 text-center'>GET IN TOUCH</h3></div>
               <Swiper  modules={[Navigation, Autoplay]} 
               loop={true}
               breakpoints={{
                320:{
                  slidesPerView:1,
                },
                620:{
                  slidesPerView:2,
                },
                 900:{
                  slidesPerView:3,
                },
                 1200:{
                  slidesPerView:4,
                },
               }}
               autoplay={{
                delay:4000,
                disableOnInteraction:false,
               }}
               navigation={{
                nextEl: '.next1',
                prevEl: '.prev1',
               }}
               slidesPerView={4}
               className="mySwiper">
        <SwiperSlide>
          <div className='text-center text-secondary'>
           <div>
             <img className='w-25 mb-4' src="img/Canada.avif" alt="" />
            <p>523 North stockpoint road bridge, Tronto,Canada</p> 
           </div>
           <div className='mb-4'>
            <span>+91123 456 7890</span><br />
            <span>spoart@store.com</span>
           </div>
           <div><h3 className='text-danger'>CANADA</h3></div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className='text-center text-secondary'>
           <div>
             <img className='w-25 mb-4' src="img/England.webp" alt="" />
            <p>048 Holburn street road 20TH Floor, camberly, England</p> 
           </div>
           <div className='mb-4'>
            <span>+91123 456 7890</span><br />
            <span>spoart@store.com</span>
           </div>
           <div><h3 className='text-danger'>ENGLAND</h3></div>
          </div>
        </SwiperSlide>
        <SwiperSlide>
          <div className='text-center text-secondary'>
           <div>
             <img className='w-25 mb-4' src="img/Canada.avif" alt="" />
            <p>523 North stockpoint road bridge, Tronto,Canada</p> 
           </div>
           <div className='mb-4'>
            <span>+91123 456 7890</span><br />
            <span>spoart@store.com</span>
           </div>
           <div><h3 className='text-danger'>LONDON</h3></div>
          </div>
        </SwiperSlide>
        <SwiperSlide><div className='text-center text-secondary'>
           <div>
             <img className='w-25 mb-4' src="img/London.avif" alt="" />
            <p>523 North stockpoint road bridge, Tronto,Canada</p> 
           </div>
           <div className='mb-4'>
            <span>+91123 456 7890</span><br />
            <span>spoart@store.com</span>
           </div>
           <div><h3 className='text-danger'>CANADA</h3></div>
          </div>
          </SwiperSlide>
        <SwiperSlide>
          <div className='text-center text-secondary'>
           <div>
             <img className='w-25 mb-4' src="img/Canada.avif" alt="" />
            <p>523 North stockpoint road bridge, Tronto,Canada</p> 
           </div>
           <div className='mb-4'>
            <span>+91123 456 7890</span><br />
            <span>spoart@store.com</span>
           </div>
           <div><h3 className='text-danger'>CANADA</h3></div>
          </div>
        </SwiperSlide>
         <div class="swiper-button-next next1"><i class="fa-solid fa-arrow-right text-secondary fs-3"></i></div>
    <div class="swiper-button-prev prev1"><i class="fa-solid fa-arrow-left text-secondary fs-3"></i></div>
      </Swiper>
        </div>
        <div className='contact-form pt-5 pb-5'>
         <h2  className='text-center'>Keep In Touch with Us</h2>
         <div className='mt-5'>
          <form onSubmit={handleSubmit}>
            <div className="row">
              <div className="col-12 col-lg-6 contact-form-field">
                <input type="text" placeholder='Your full name' className='mb-3' value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}/>
                <input type="email" placeholder='Your email address' className='mb-3' value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}/>
                <input type="number" placeholder='Your mobile number' className='mb-3 mb-lg-0' value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}/>
              </div>
              <div className="col-12 col-lg-6">
                  <textarea placeholder='Text message here...' className='m-0' value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}></textarea>
              </div>
            </div>
            <div className="row mt-3 mb-3">
              <div className="col-12 col-lg-6">
                 <label className='d-flex gap-3 align-items-center' >
                <input type="checkbox"  className='round' checked={form.acceptedTerms} onChange={(e) => setForm({ ...form, acceptedTerms: e.target.checked })}/>
                <p>I accept the terms & conditions and I understand that my data will be hold securely in accordance with the privacy policy.</p>
              </label>
              </div>
              <div className="col-12 col-lg-6">
                <button type="submit" className='btn btn-danger'>SEND MESSAGE</button>
              </div>
            </div>
            {status && <p className='text-danger'>{status}</p>}
          </form>
         </div>
        </div>
      </div>
    </div>
  )
}

export default Contact
