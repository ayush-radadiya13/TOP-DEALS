import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';

import '../styles/shipmentpage.css';

const ShipmentPage = () => {
    const { state } = useLocation();
    const order = state?.order;
    const [currentStatus, setCurrentStatus] = useState('Order Placed');
    const trackingId = 'TRK' + Math.floor(Math.random() * 1000000);


    const getDeliveryDate = (createdAt) => {
        const date = new Date(createdAt);
        date.setDate(date.getDate() + 2);
        return date.toLocaleDateString('en-GB', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    useEffect(() => {
        const createdTime = new Date(order.createdAt).getTime();
        const now = Date.now();
        const elapsedHours = Math.floor((now - createdTime) / (1000 * 60 * 60));

        if (elapsedHours < 12) {
            setCurrentStatus('Order Placed');
        } else if (elapsedHours < 24) {
            setCurrentStatus('Dispatched');
        } else if (elapsedHours < 36) {
            setCurrentStatus('In Transit');
        } else {
            setCurrentStatus('Delivered');
        }
    }, [order.createdAt]);

    if (!order) return <p>No order selected for shipment.</p>;

    const steps = ['Order Placed', 'Dispatched', 'In Transit', 'Delivered'];

    return (
        <div className="shipment-container">
            <h2>Shipment Details</h2>
            <p><strong>Order ID:</strong> {order.orderId}</p>
            <p><strong>Tracking ID:</strong> {trackingId}</p>
            <p><strong>Status:</strong> {currentStatus}</p>
            <p><strong>Courier:</strong> BlueDart</p>
            <p><strong>From:</strong> TOP DEALS , Rajkot-Gujarart(360004)</p>
            <p><strong>To:</strong> {order.user.address}, {order.user.pincode}</p>
            <p><strong>Delivery Date:</strong> {getDeliveryDate(order.createdAt)}</p>

            <div className="shipment-status-bar">
                {steps.map((step, index) => (
                    <div
                        key={step}
                        className={`step ${steps.indexOf(currentStatus) >= index ? 'completed' : ''}`}
                    >
                        {step}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ShipmentPage;
