import React, { useEffect, useMemo, useState } from 'react'
import './Buynow.css'
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import HouseIcon from '@mui/icons-material/House';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import FormControlLabel from '@mui/material/FormControlLabel';
import CreditCardIcon from '@mui/icons-material/CreditCard';
import Collapse from 'react-bootstrap/Collapse';
import { useBuynow } from '../Context/BuynowContext';
import { Link, useNavigate } from 'react-router-dom';
import axios from "axios";
import { getProductImageSrc } from '../utils/productImages';

const inferCategoryFromTitle = (title = "") => {
  const normalized = title.toLowerCase();

  if (normalized.includes("ring")) return "Ring";
  if (normalized.includes("necklace") || normalized.includes("chain") || normalized.includes("pendant")) {
    return "Necklace";
  }
  if (normalized.includes("bangle") || normalized.includes("bracelet") || normalized.includes("cuff")) {
    return "Bracelet";
  }
  if (normalized.includes("earring") || normalized.includes("jhumka") || normalized.includes("stud")) {
    return "Earring";
  }

  return "Jewelry";
};

const inferColorFromTitle = (title = "") => {
  const normalized = title.toLowerCase();

  if (normalized.includes("silver")) return "Silver";
  if (normalized.includes("rose gold")) return "Rose Gold";
  if (normalized.includes("emerald")) return "Emerald";
  if (normalized.includes("pearl")) return "Pearl";

  return "Gold";
};

const Buynow = () => {
    const {selectedBuy, clearBuyNowItems} = useBuynow();
    const navigate = useNavigate();
    const buyItems = Array.isArray(selectedBuy) ? selectedBuy : [];
    //state for collapse
     const [useDifferentBillingAddress, setUseDifferentBillingAddress] = useState(false);
    // state for radio input
    const [selected, setSelected] = useState("ship");
    // state for select country
      const [country, setCountry] = useState("India");
      const handleChange = (e)=>{
        setCountry(e.target.value)
      }
      // state for state
       const [state, setState] = useState("Gujarat");
      const handleChange1 = (e)=>{
        setState(e.target.value)
      }
    const [contact, setContact] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [address, setAddress] = useState("");
    const [apartment, setApartment] = useState("");
    const [city, setCity] = useState("");
    const [pinCode, setPinCode] = useState("");
    const [status, setStatus] = useState("");
    const [paymentLoading, setPaymentLoading] = useState(false);
    const [paymentResult, setPaymentResult] = useState(null);
    const [billingCountry, setBillingCountry] = useState("India");
    const [billingState, setBillingState] = useState("Gujarat");
    const [billingFirstName, setBillingFirstName] = useState("");
    const [billingLastName, setBillingLastName] = useState("");
    const [billingAddress, setBillingAddress] = useState("");
    const [billingApartment, setBillingApartment] = useState("");
    const [billingCity, setBillingCity] = useState("");
    const [billingPinCode, setBillingPinCode] = useState("");

    useEffect(() => {
      const scriptId = "razorpay-checkout-script";

      if (document.getElementById(scriptId)) {
        return;
      }

      const script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      script.async = true;
      document.body.appendChild(script);
    }, []);

    const totalAmount = buyItems.reduce(
      (total, item) => total + Number(item.price || 0) * Number(item.qty || 1),
      0
    );

    const shippingLabel = useMemo(() => {
      if (selected === "pickup") {
        return "Store pickup";
      }

      const addressParts = [address, apartment, city, state, pinCode].filter(Boolean);
      return addressParts.length ? addressParts.join(", ") : "";
    }, [address, apartment, city, pinCode, selected, state]);

    const validateCheckout = () => {
      if (!buyItems.length) return "No items selected for checkout";
      if (!contact.trim()) return "Email is required";

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(contact.trim())) {
        return "Enter a valid email address";
      }

      if (!firstName.trim()) return "First name is required";
      if (!lastName.trim()) return "Last name is required";

      if (selected === "ship") {
        if (!address.trim()) return "Address is required";
        if (!city.trim()) return "City is required";
        if (!pinCode.trim()) return "PIN code is required";
      }

      if (useDifferentBillingAddress) {
        if (!billingFirstName.trim()) return "Billing first name is required";
        if (!billingLastName.trim()) return "Billing last name is required";
        if (!billingAddress.trim()) return "Billing address is required";
        if (!billingCity.trim()) return "Billing city is required";
        if (!billingPinCode.trim()) return "Billing PIN code is required";
      }

      return "";
    };

    const handleOrderSubmit = async () => {
      try {
        const validationError = validateCheckout();
        if (validationError) {
          setStatus(validationError);
          return;
        }

        if (!window.Razorpay) {
          setStatus("Payment gateway failed to load. Please refresh the page.");
          return;
        }

        setPaymentLoading(true);
        setStatus("");
        setPaymentResult(null);

        const orderRes = await axios.post(`${import.meta.env.VITE_API_URL}/payments/create-order`, {
          email: contact,
          country,
          firstName,
          lastName,
          address,
          apartment,
          city,
          state,
          pinCode,
          billingAddress: useDifferentBillingAddress
            ? {
                country: billingCountry,
                firstName: billingFirstName,
                lastName: billingLastName,
                address: billingAddress,
                apartment: billingApartment,
                city: billingCity,
                state: billingState,
                pinCode: billingPinCode,
              }
            : null,
          deliveryMethod: selected,
          items: buyItems.map((item) => ({
            productId: item._id,
            title: item.title,
            price: item.price,
            image: item.frontImg || item.localFrontImg || "",
            quantity: item.qty || 1,
          })),
          total: totalAmount,
        });

        const options = {
          key: orderRes.data.key || import.meta.env.VITE_RAZORPAY_KEY_ID,
          amount: orderRes.data.amount,
          currency: orderRes.data.currency,
          name: "Jelwo",
          description: "Jewelry Checkout",
          order_id: orderRes.data.orderId,
          handler: async function (response) {
            try {
              const verifyRes = await axios.post(`${import.meta.env.VITE_API_URL}/payments/verify`, {
                checkoutOrderId: orderRes.data.checkoutOrderId,
                ...response,
              });

              setPaymentResult(verifyRes.data);
              setStatus(
                verifyRes.data.emailSent
                  ? "Payment successful. Invoice generated and emailed."
                  : "Payment successful. Invoice generated."
              );
              clearBuyNowItems();
              navigate(
                `/payment-success?order=${verifyRes.data.orderId}&payment=${verifyRes.data.paymentId}`,
                { state: { paymentResult: verifyRes.data } }
              );
            } catch (verifyError) {
              setStatus(verifyError.response?.data?.message || "Payment verification failed");
            } finally {
              setPaymentLoading(false);
            }
          },
          modal: {
            ondismiss: function () {
              setPaymentLoading(false);
            },
          },
          prefill: {
            name: `${firstName} ${lastName}`.trim(),
            email: contact,
          },
          notes: {
            deliveryMethod: selected,
            city,
            pinCode,
          },
          theme: {
            color: "#8e4f31",
          },
        };

        const razorpay = new window.Razorpay(options);
        razorpay.open();
      } catch (error) {
        setStatus(error.response?.data?.message || "Unable to start payment");
        setPaymentLoading(false);
      }
    };
  return (
    <div className=' p-4 p-md-5'>
       <div className='border-bottom pt-2 pb-2 ps-2 ps-md-5'>
        <h3>Jelwo</h3>
       </div>
       <div className="row ">
           <div className="col-12 col-md-6  border-end border-grey  p-4 p-md-5 pb-0">
            <div className='contact-detail mb-3'>
                <div className='d-flex justify-content-between align-items-center'>
                    <h5>Contact</h5>
                    <Link to="/signup" className='text-primary'>Sign in</Link>
                </div>
                <div className='mt-2 mb-2 contact1'>
                    <input type="email" placeholder='Email address' value={contact} onChange={(e) => setContact(e.target.value)}/>
                </div>
                <label>
                    <input type="checkbox"/>
                    Email me with news and offers
                </label>
            </div>
            <div className="delivery-section mt-5 mb-5">
                <h5>Delivery</h5>
               <div> 
                    <RadioGroup
                        aria-labelledby="demo-radio-buttons-group-label"
                        defaultValue="ship"
                        name="radio-buttons-group"
                    >
                        <div  className={`d-flex align-items-center justify-content-between w-100 border p-1 ship ${selected === "ship" ? "active1" : ""}`}>
                            <div><FormControlLabel onClick={(e)=>setSelected(e.target.value)} value="ship" control={<Radio />} label="Ship" /></div>
                            <div><LocalShippingIcon style={{color:"blue"}}/></div>
                        </div>
                         <div className={`d-flex align-items-center justify-content-between w-100 border p-1 pick ${selected === "pickup" ? "active1" : ""}`}>
                            <div><FormControlLabel onClick={(e)=>setSelected(e.target.value)} value="pickup" control={<Radio />} label="Pick up" /></div>
                            <div><HouseIcon style={{color:"blue"}}/></div>
                        </div>
                    </RadioGroup>
               </div>
            </div>
             <h5>Country</h5>
            <div>
              <select value={country} onChange={handleChange}  id="select">
                <option value="Algeria">Algeria</option>
                <option value="China">China</option>
                <option value="India" >India</option>
                <option value="United Arab Emirates">United Arab Emirates</option>
                <option value="United Kingdom">United Kingdom</option>
                <option value="United States">United States</option>
            </select>
            </div>
            <div className="form mt-4 mb-4">
                <form >
                   <div className='fields d-flex gap-3 '>
                    <div className='w-100'><input type="text" placeholder='First name' className='w-100' value={firstName} onChange={(e) => setFirstName(e.target.value)} /></div>
                    <div className='w-100'><input type="text" placeholder='Last name' className='w-100' value={lastName} onChange={(e) => setLastName(e.target.value)} /></div>
                   </div>
                   <div className='mt-3 mb-3 fields'>
                    <input type="text" placeholder='Address' value={address} onChange={(e) => setAddress(e.target.value)}/>
                   </div>
                   <div className='mt-3 mb-3 fields'>
                    <input type="text" placeholder='Apartment,suite, etc. (optional) ' value={apartment} onChange={(e) => setApartment(e.target.value)}/>
                   </div>
                   <div className='mt-3 mb-3 fields d-flex gap-3 '>
                     <div className='w-100'><input type="text" placeholder='City' className='w-100' value={city} onChange={(e) => setCity(e.target.value)} /></div>
                      <div className='w-100'>
                        <select value={state} onChange={handleChange1}  id="select">
                            <option value="Andaman and Nicobar Island">Andaman and Nicobar Island</option>
                            <option value="AndraPradesh">AndraPradesh</option>
                            <option value="Arunachal Pradesh" >Arunachal Pradesh</option>
                            <option value="Assam">Assam</option>
                            <option value="Bihar">Bihar</option>
                            <option value="Chandigarh">Chandhigarh</option>
                            <option value="Daman and Diu">Daman and Diu</option>
                            <option value="Goa">Goa</option>
                            <option value="Haryana">Haryana</option>
                            <option value="Rajasthan">Rajasthan</option>
                            <option value="Madhya pradesh">Madhya pradesh</option>
                            <option value="uttar pradesh">Uttar pradesh</option>
                            <option value="Gujarat">Gujarat</option>
                        </select>
                      </div>
                     <div className='w-100'><input type="text" placeholder='PIN Code' className='w-100' value={pinCode} onChange={(e) => setPinCode(e.target.value)} /></div>
                   </div>
                    <label>
                    <input type="checkbox"/>
                    Save this information for next time.
                </label>
                </form>
            </div>
            <div>
                <h5>Shipping Address</h5>
                <div className='w-100 fields field '>
                  <input
                    type="text"
                    value={shippingLabel}
                    readOnly
                    placeholder='Enter your shipping address to view available shipping methods.'
                    className='w-100 bg-secondary opacity-25'
                  />
                </div>
            </div>
            <div className='mt-4'>
                <h5>Payment</h5>
                <p>All transactions are secure and encrypted.</p>
                <div className="paymentcard border border-2 rounded-top ">
                    <div className='d-flex justify-content-between border p-3 active rounded-top'>
                        <div>Razorpay secure checkout</div>
                        <div><CreditCardIcon style={{color:"brown"}}/></div>
                    </div>
                     <div className='payment-card2 p-3'>
                        <p className='m-0 payment-copy'>
                          Clicking <strong>Pay Now</strong> opens Razorpay for card, UPI, net banking, and wallet payments. Your payment details are handled in the secure Razorpay popup, not on this page.
                        </p>
                      <label>
                            <input type="checkbox" checked={useDifferentBillingAddress} onChange={() => setUseDifferentBillingAddress((prev) => !prev)}
                        aria-controls="example-collapse-text"
                        aria-expanded={useDifferentBillingAddress}/>
                          Use a different billing address.
                        </label>
                        <Collapse in={useDifferentBillingAddress} className='mt-4'>
                            <div id="example-collapse-text">
                                <h5>Billing Address</h5>
                                <div>
                                <select value={billingCountry} onChange={(e) => setBillingCountry(e.target.value)}  id="select">
                                    <option value="Algeria">Algeria</option>
                                    <option value="China">China</option>
                                    <option value="India" >India</option>
                                    <option value="United Arab Emirates">United Arab Emirates</option>
                                    <option value="United Kingdom">United Kingdom</option>
                                    <option value="United States">United States</option>
                                </select>
                                </div>
                                <div className='fields d-flex gap-3 mt-3 mb-3 '>
                                    <div className='w-100'><input type="text" placeholder='First name' className='w-100' value={billingFirstName} onChange={(e) => setBillingFirstName(e.target.value)} /></div>
                                    <div className='w-100'><input type="text" placeholder='Last name' className='w-100' value={billingLastName} onChange={(e) => setBillingLastName(e.target.value)}  /></div>
                                </div>
                                 <div className='mt-3 mb-3 fields'>
                                    <input type="text" placeholder='Address' value={billingAddress} onChange={(e) => setBillingAddress(e.target.value)} />
                                </div>
                                 <div className='mt-3 mb-3 fields'>
                                    <input type="text" placeholder='Apartment,suite, etc. (optional) ' value={billingApartment} onChange={(e) => setBillingApartment(e.target.value)} />
                                </div>
                                <div className='mt-3 mb-3 fields d-flex gap-3 '>
                                <div className='w-100'><input type="text" placeholder='City' className='w-100' value={billingCity} onChange={(e) => setBillingCity(e.target.value)} /></div>
                                <div className='w-100'>
                                    <select value={billingState} onChange={(e) => setBillingState(e.target.value)}  id="select">
                                        <option value="Andaman and Nicobar Island">Andaman and Nicobar Island</option>
                                        <option value="AndraPradesh">AndraPradesh</option>
                                        <option value="Arunachal Pradesh" >Arunachal Pradesh</option>
                                        <option value="Assam">Assam</option>
                                        <option value="Bihar">Bihar</option>
                                        <option value="Chandigarh">Chandhigarh</option>
                                        <option value="Daman and Diu">Daman and Diu</option>
                                        <option value="Goa">Goa</option>
                                        <option value="Haryana">Haryana</option>
                                        <option value="Rajasthan">Rajasthan</option>
                                        <option value="Madhya pradesh">Madhya pradesh</option>
                                        <option value="uttar pradesh">Uttar pradesh</option>
                                        <option value="Gujarat">Gujarat</option>
                                    </select>
                                </div>
                                <div className='w-100'><input type="text" placeholder='PIN Code' className='w-100' value={billingPinCode} onChange={(e) => setBillingPinCode(e.target.value)} /></div>
                            </div>
                            </div>
                        </Collapse>
                        <div className='mt-3 mb-3'>
                            <button type="button" className='pay' onClick={handleOrderSubmit} disabled={paymentLoading}>
                              {paymentLoading ? "Processing..." : "Pay Now"}
                            </button>
                        </div>
                     </div>
                </div>
                 <div className='mt-3'>
                     <Link to="/privacy" className='text-primary '>Privacy policy</Link>
                 </div>
                 {status && <p className='text-danger mt-3'>{status}</p>}
                 {paymentResult?.invoiceUrl ? (
                  <div className='mt-3 border rounded p-3 bg-light'>
                    <h6 className='mb-2'>Payment Success</h6>
                    <p className='m-0'>Payment ID: {paymentResult.paymentId}</p>
                    <p className='m-0'>Order ID: {paymentResult.orderId}</p>
                    <a href={paymentResult.invoiceUrl} target="_blank" rel="noreferrer" className='text-primary'>
                      View / Download Invoice
                    </a>
                  </div>
                 ) : null}
            </div>
           </div>
           <div className="col-12 col-md-6 total-card ">
               <div className='total-section p-2 p-md-5 '>
                 <div className=" buynow-card ">
                    {buyItems.length === 0 ? ( <h5 className='text-primary'>No product add</h5>):(
                        buyItems.map((item) =>(
                        <div key={item._id } className='d-flex gap-3 flex-wrap'>
                            <div className='d-flex gap-3 flex-wrap'>
                                <div>
                                <img src={getProductImageSrc(item, "front")} alt="" className='w-100 rounded img-2' />
                                </div>
                                <div>
                                    <p className='m-0'>{item.title}</p>
                                    <span className='text-secondary'>
                                      {`${inferCategoryFromTitle(item.title)} / ${inferColorFromTitle(item.title)} / Qty ${item.qty || 1}`}
                                    </span>
                                </div>
                            </div>
                            <div>{`Rs:${Number(item.price || 0) * Number(item.qty || 1)}`}</div>
                        </div>
                    ))
                    )}
                </div>
                <div onClick={clearBuyNowItems} className='text-white mt-5 btn btn-primary'>Clear all product</div>
                <div className='mt-4 d-flex  justify-content-between'>
                    <div>Subtotal</div>
                    <div>Rs:{totalAmount}</div>
                </div>
                <div className='mt-1 d-flex  justify-content-between'>
                    <div>Shipping</div>
                    <div>{selected === "pickup" ? "Store pickup" : (shippingLabel ? "Calculated at Razorpay" : "Enter shipping address")}</div>
                </div>
                  <div className='mt-1 d-flex  justify-content-between'>
                    <div>Total</div>
                    <div><span>INR</span> <span className='fw-bold'>Rs:{totalAmount}</span></div>
                </div>
               </div>
           </div>
       </div>
    </div>
  )
}

export default Buynow
