import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import '../App.css';

function OrderSummary() {
    const navigate = useNavigate();
    const location = useLocation();
    const orderData = location.state?.orderData || [];
    const stateUserInfo = location.state?.userInfo;
    const [paymentMethod, setPaymentMethod] = useState('');
    const [cardInfo, setCardInfo] = useState({ name: '', number: '', expiry: '' });
    const [upiApp, setUpiApp] = useState('');
    const [netBank, setNetBank] = useState('');
    const [formData, setFormData] = useState({ name: '', email: '', phone: '', address: '', pincode: '' });
    const [editing, setEditing] = useState(false);
    const [showPaymentSummary, setShowPaymentSummary] = useState(false);
    const [orderNote, setOrderNote] = useState('');
    const [isConfirmed, setIsConfirmed] = useState(false);

    useEffect(() => {
        const localUser = localStorage.getItem('user');
        const parsedUser = localUser ? JSON.parse(localUser) : {};

        const finalUser = stateUserInfo && Object.keys(stateUserInfo).length > 0
            ? stateUserInfo
            : parsedUser;

        if (Object.keys(finalUser).length > 0) {
            setFormData({
                name: finalUser.name || '',
                email: finalUser.email || '',
                phone: finalUser.phone || '',
                address: finalUser.address || '',
                pincode: finalUser.pincode || '',
            });
        }
    }, []);

    useEffect(() => {
        if (!orderData.length) {
            alert("Missing order data");
            navigate('/cart');
        }
    }, [orderData, navigate]);

    const handleChange = (field, value) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSave = () => {
        setEditing(false);
    };

    const calculateTotalAmount = () =>
        orderData.reduce((sum, item) => sum + item.amount, 0);

    const calculateDiscount = () => {
        const total = calculateTotalAmount();
        return Math.round(total * 0.10); // 18% discount
    };

    const calculateSGST = () => {
        const total = calculateTotalAmount();
        return Math.round(total * 0.09); // 9% SGST
    };

    const calculateCGST = () => {
        const total = calculateTotalAmount();
        return Math.round(total * 0.09); // 9% CGST
    };

    const calculateFinalTotal = () => {
        const base = calculateTotalAmount();
        const discount = calculateDiscount();
        const sgst = calculateSGST();
        const cgst = calculateCGST();
        return base - discount + sgst + cgst;

    };
    const handleorderdetailsumbit = async () => {
        setIsConfirmed(true);
        if (!paymentMethod) return alert('Please select a payment method.');
        setShowPaymentSummary(true);

        const getDefaultDeliveryDate = () => {
            const date = new Date();
            date.setDate(date.getDate() + 2);
            return date.toLocaleDateString('en-GB', {
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            });
        };


        const user = JSON.parse(localStorage.getItem("user"));

        const payload = {
            user: {
                _id: user?._id || formData._id, // just in case
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: Array.isArray(formData.address) ? formData.address[0] : formData.address,
                pincode: formData.pincode
            },
            items: orderData.map(item => ({
                productId: item.productId || item._id || item.id,
                name: item.name,
                qty: item.qty || 1,
                amount: item.amount,
                image: item.image,
                category: item.category, // ✅ INCLUDE THIS TO FILTER LATER BY CATEGORY OR PRODUCT PAGE
                deliveryDate: getDefaultDeliveryDate(),
            })),
            paymentMethod,
            orderNote,
            totalAmount: calculateTotalAmount() - calculateDiscount(),
            paymentDetails: {
                upiApp: paymentMethod === 'UPI Apps' ? upiApp : '',
                netBank: paymentMethod === 'Net Banking' ? netBank : '',
                cardInfo: paymentMethod === 'Credit/Debit Card' ? {
                    name: cardInfo.name,
                    number: cardInfo.number,
                    expiry: cardInfo.expiry
                } : {}
            }
        };

        Swal.fire({
            title: 'Placing your order...',
            text: 'Please wait',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const res = await fetch('http://localhost:5000/api/orders/create', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Order placement failed');

            Swal.fire({
                icon: 'success',
                title: 'Confirm your Payment',
                text: 'Your Payment has been successfully submitted.',
                confirmButtonText: 'OK'
            });

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Failed to Place Order',
                text: error.message || 'Something went wrong!',
            });
            console.error(error);
        }
    };


    const handlePlaceOrder = async () => {
        if (!isConfirmed) {
            alert("Please confirm payment before placing the order.");
            return;
        }
        const deliveryDate = new Date();
        deliveryDate.setDate(deliveryDate.getDate() + 2);
        const formattedDate = deliveryDate.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });

        const paymentData = {
            user: {
                name: formData.name,
                email: formData.email,
                phone: formData.phone,
                address: Array.isArray(formData.address) ? formData.address[0] : formData.address,
                pincode: formData.pincode
            },
            items: orderData.map(item => ({
                id: item.productId || item._id || item.id,
                name: item.name,
                image: item.image,
                qty: item.qty,
                amount: item.amount
            })),
            amount: calculateTotalAmount(),
            discount: calculateDiscount(),
            sgst: calculateSGST(),
            cgst: calculateCGST(),
            totalPayable: calculateFinalTotal(),
            paymentMethod,
            orderNote,
            paymentDetails: {
                ...(paymentMethod === 'UPI Apps' && { upiApp }),
                ...(paymentMethod === 'Net Banking' && { netBank }),
                ...(paymentMethod === 'Credit/Debit Card' && {
                    cardInfo: {
                        name: cardInfo.name,
                        number: cardInfo.number,
                        expiry: cardInfo.expiry
                    }
                })
            }
        };

        console.log("👉 Sending Payment Data to Backend:", paymentData);

        Swal.fire({
            title: 'Placing your order...',
            text: 'Please wait',
            allowOutsideClick: false,
            didOpen: () => {
                Swal.showLoading();
            }
        });

        try {
            const paymentRes = await fetch('http://localhost:5000/api/payments/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(paymentData),
            });

            if (!paymentRes.ok) throw new Error('Payment summary failed');
            const paymentResult = await paymentRes.json();
            console.log('✅ Payment saved with ID:', paymentResult._id || paymentResult.id);

            const orderPayload = {
                user: {
                    name: formData.name,
                    email: formData.email,
                    phone: formData.phone,
                    address: Array.isArray(formData.address) ? formData.address[0] : formData.address,
                    pincode: formData.pincode

                },
                items: orderData.map(item => ({
                    id: item.productId || item._id || item.id,
                    name: item.name,
                    image: item.image,
                    qty: item.qty,
                    amount: item.amount
                })),
                discount: calculateDiscount(),
                sgst: calculateSGST(),
                cgst: calculateCGST(),
                totalPayable: calculateFinalTotal(),
                paymentMethod,
                orderNote,
                totalAmount: calculateTotalAmount() - calculateDiscount(),
                paymentDetails: paymentData.paymentDetails
            };

            Swal.fire({
                icon: 'success',
                title: 'Order Placed!',
                text: 'Your order has been placed successfully.',
                confirmButtonText: 'OK'
            }).then(() => {
                navigate('/shipping-summary', {
                    state: {
                        deliveryDate: formattedDate,
                        orderDetails: {
                            items: orderPayload.items,
                            totalAmount: orderPayload.totalAmount,
                        },
                        userInfo: orderPayload.user
                    }
                });
            });

        } catch (error) {
            Swal.fire({
                icon: 'error',
                title: 'Failed to Place Order',
                text: error.message || 'Something went wrong!',
            });
            console.error('❌ Order Failed:', error);
        }
    };
    const isPaymentDetailsValid = () => {
        if (paymentMethod === 'UPI Apps') {
            return upiApp.trim() !== '';
        }
        if (paymentMethod === 'Net Banking') {
            return netBank.trim() !== '';
        }
        if (paymentMethod === 'Credit/Debit Card') {
            return (
                cardInfo.name.trim() !== '' &&
                cardInfo.number.trim() !== '' &&
                cardInfo.expiry.trim() !== ''
            );
        }
        return true;
    };


    return (
        <div className="order-summary-container">
            <div className="order-left-panel">
                <h2>Order Summary</h2>

                <div className="user-info-box">
                    {!editing ? (
                        <>
                            <p><strong>Name:</strong> {formData.name || 'N/A'}</p>
                            <p><strong>Email:</strong> {formData.email || 'N/A'}</p>
                            <p><strong>Mobile:</strong> {formData.phone || 'N/A'}</p>
                            <p><strong>Address:</strong> {formData.address || 'N/A'}</p>
                            <p><strong>Pincode:</strong> {formData.pincode || 'N/A'}</p>
                            <button className="edit-btn" onClick={() => setEditing(true)}>✏️ Update</button>
                        </>
                    ) : (
                        <>
                            <input type="text" placeholder="Full Name" value={formData.name} onChange={(e) => handleChange('name', e.target.value)} />
                            <input type="tel" placeholder="Phone" value={formData.phone} onChange={(e) => handleChange('phone', e.target.value)} />
                            <input type="text" placeholder="Address" value={formData.address} onChange={(e) => handleChange('address', e.target.value)} />
                            <input type="text" placeholder="Pincode" value={formData.pincode} onChange={(e) => handleChange('pincode', e.target.value)} />
                            <button className="save-btn" onClick={handleSave}>Save</button>
                        </>
                    )}
                </div>

                {orderData.map((item, index) => (
                    <div key={index} className="order-item">
                        <img src={item.image} alt={item.name} />
                        <div>
                            <p><strong>Product ID:</strong> {item.productId}</p>
                            <p><strong>Name:</strong> {item.name}</p>
                            <p><strong>Quantity:</strong> {item.qty}</p>
                            <p><strong>Amount:</strong> ₹{item.amount}</p>
                            <p><strong>Delivery Date:</strong> {item.formattedDate || 'Delivery is fasted'}</p>
                        </div>
                    </div>
                ))}

                <div className="payment-container">
                    <h3>Choose Payment Method</h3>
                    <div className="radio-group">
                        {['UPI Apps', 'Net Banking', 'Credit/Debit Card', 'Cash on Delivery'].map((method) => (
                            <label key={method} className="radio-option">
                                <input
                                    type="radio"
                                    value={method}
                                    checked={paymentMethod === method}
                                    onChange={(e) => {
                                        setPaymentMethod(e.target.value);
                                        setShowPaymentSummary(true);
                                    }}
                                />
                                {method}
                            </label>
                        ))}
                    </div>
                </div>
            </div>

            {showPaymentSummary && (
                <div className="order-right-panel">
                    <h3>Payment Summary</h3>
                    <div className='payment-margin'>
                        <p><strong>Amount:</strong> ₹{calculateTotalAmount()}</p>
                        <p><strong>Discount:</strong> ₹{calculateDiscount()}</p>
                        <p><strong>SGST (9%):</strong> ₹{calculateSGST()}</p>
                        <p><strong>CGST (9%):</strong> ₹{calculateCGST()}</p>
                        <h4><strong>Total Payable:</strong> ₹{calculateFinalTotal()}</h4>
                    </div>

                    {paymentMethod === 'UPI Apps' && (
                        <div className="payment-detail">
                            <label>Select UPI App:</label>
                            <select
                                value={upiApp}
                                onChange={(e) => setUpiApp(e.target.value)}
                                onBlur={() => {
                                    if (!upiApp) {
                                        Swal.fire({
                                            icon: 'warning',
                                            title: 'Missing UPI App',
                                            text: 'Please select a UPI app to continue.'
                                        });
                                    }
                                }}
                            >
                                <option value="">-- Select App --</option>
                                <option value="Google Pay">Google Pay</option>
                                <option value="PhonePe">PhonePe</option>
                                <option value="Paytm">Paytm</option>
                                <option value="BHIM">BHIM</option>
                            </select>
                        </div>
                    )}

                    {paymentMethod === 'Net Banking' && (
                        <div className="payment-detail">
                            <label>Select Bank:</label>
                            <select
                                value={netBank}
                                onChange={(e) => setNetBank(e.target.value)}
                                onBlur={() => {
                                    if (!netBank) {
                                        Swal.fire({
                                            icon: 'warning',
                                            title: 'Missing Bank Selection',
                                            text: 'Please select a bank to proceed.'
                                        });
                                    }
                                }}
                            >
                                <option value="">-- Select Bank --</option>
                                {["SBI", "HDFC", "ICICI", "Axis Bank", "PNB", "BOB", "Kotak Mahindra", "Union Bank"].map((bank) => (
                                    <option key={bank} value={bank}>{bank}</option>
                                ))}
                            </select>
                        </div>
                    )}

                    {paymentMethod === 'Credit/Debit Card' && (
                        <div className="payment-detail">
                            <input
                                type="text"
                                placeholder="Name on Card"
                                value={cardInfo.name}
                                onChange={(e) => setCardInfo({ ...cardInfo, name: e.target.value })}
                                onBlur={() => {
                                    if (!cardInfo.name) {
                                        Swal.fire({
                                            icon: 'warning',
                                            title: 'Card Name Missing',
                                            text: 'Please enter the name on the card.'
                                        });
                                    }
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Card Number"
                                value={cardInfo.number}
                                onChange={(e) => setCardInfo({ ...cardInfo, number: e.target.value })}
                                onBlur={() => {
                                    if (!cardInfo.number) {
                                        Swal.fire({
                                            icon: 'warning',
                                            title: 'Card Number Missing',
                                            text: 'Please enter the card number.'
                                        });
                                    }
                                }}
                            />
                            <input
                                type="text"
                                placeholder="Expiry Date (MM/YY)"
                                value={cardInfo.expiry}
                                onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                                onBlur={() => {
                                    if (!cardInfo.expiry) {
                                        Swal.fire({
                                            icon: 'warning',
                                            title: 'Expiry Date Missing',
                                            text: 'Please enter the expiry date.'
                                        });
                                    }
                                }}
                            />
                        </div>
                    )}
                    <>
                        <button
                            className="place-order-btn"
                            onClick={handleorderdetailsumbit}
                        >
                            Confirm Payment
                        </button>

                        <button
                            className="place-order-btn"
                            onClick={handlePlaceOrder}
                            disabled={!isPaymentDetailsValid()}
                        >
                            Place Order
                        </button>
                    </>

                </div>
            )}
        </div>
    );

}
export default OrderSummary;
