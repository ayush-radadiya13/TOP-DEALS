import React, { useEffect, useState } from 'react';
import Swal from 'sweetalert2';
import { useNavigate } from 'react-router-dom';
import '../styles/UserandOrder.css';
function AllOrdersPage() {
    const [orders, setOrders] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredOrders, setFilteredOrders] = useState([]);
     const navigate = useNavigate();
    useEffect(() => {
        fetchOrders();
    }, []);

    const handleDelete = async (orderId) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this order!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!',
        });

        if (result.isConfirmed) {
            try {
                const res = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
                    method: 'DELETE',
                });

                const data = await res.json();

                if (res.ok) {
                    Swal.fire('Deleted!', data.message || 'Order has been deleted.', 'success');
                    setOrders(prev => prev.filter(order => order._id !== orderId));

                } else {
                    Swal.fire('Error', data.message || 'Failed to delete order.', 'error');
                }
            } catch (error) {
                console.error('Error deleting order:', error);
                Swal.fire('Error', 'Something went wrong while deleting the order.', 'error');
            }
        }
    };

    const fetchOrders = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/orders/all');
            const data = await res.json();
            setOrders(data);
            setFilteredOrders(data);
        } catch (error) {
            console.error('Failed to fetch orders', error);
        }
    };

    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setSearchTerm(value);

        const filtered = orders.filter(order =>
            String(order?.user?.name || '').toLowerCase().includes(value) ||
            String(order?.user?.email || '').toLowerCase().includes(value) ||
            String(order?.user?.phone || '').toLowerCase().includes(value) ||
            String(order?.orderId || '').toLowerCase().includes(value) ||
            new Date(order?.createdAt).toLocaleString().toLowerCase().includes(value)
        );

        setFilteredOrders(filtered);
    };

    const calculateTotalAmount = (order) => {
        return (order?.items || []).reduce((sum, item) => sum + (item.amount || 0), 0);
    };

    const calculateDiscount = (order) => {
        const total = calculateTotalAmount(order);
        return Math.round(total * 0.10); // 10% discount
    };

    const calculateSGST = (order) => {
        const total = calculateTotalAmount(order);
        return Math.round(total * 0.09); // 9% SGST
    };

    const calculateCGST = (order) => {
        const total = calculateTotalAmount(order);
        return Math.round(total * 0.09); // 9% CGST
    };

    const calculateFinalTotal = (order) => {
        const base = calculateTotalAmount(order);
        const discount = calculateDiscount(order);
        const sgst = calculateSGST(order);
        const cgst = calculateCGST(order);
        return base - discount + sgst + cgst;
    };

    
    const handleShip = async (order) => {
        const trackingId = 'TRK' + Math.floor(Math.random() * 1000000);
        const shipmentData = {
            orderId: order.orderId,
            trackingId,
            from: 'Mumbai Warehouse',
            to: `${order.user.address}, ${order.user.pincode}`,
            courier: 'BlueDart',
            status: 'In Transit',
        };

        try {
            await fetch('http://localhost:5000/api/shipments', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(shipmentData),
            });

            navigate('/shipment', { state: { order: { ...order, trackingId } } });
        } catch (err) {
            console.error('Shipment creation failed:', err);
        }
    };



    return (
        <div className="orders-wrapper">
            <h2 className="orders-title">All Orders</h2>
            <div className="top-bar">
                <p><strong>Total orders : </strong><b> {filteredOrders.length}</b> </p>
                <input
                    type="text"
                    placeholder="Search by name, email or phone"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="searchs-bar"
                />
            </div>
            {filteredOrders.length === 0 ? (
                <p className="no-orders">No orders found.</p>
            ) : (
                <div className="table-scroll">
                    <table className="orders-table">
                        <thead>
                            <tr>
                                <th>Order ID</th>
                                <th>User Info</th>
                                <th>Items</th>
                                <th>Payment</th>
                                <th>Total</th>
                                <th>Date</th>
                                <th>Note</th>
                                <th>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order, index) => (
                                <tr key={index}>
                                    <td>{order.orderId}</td>
                                    <td>
                                        <strong>{order.user.name}</strong><br />
                                        {order.user.email}<br />
                                        {Array.isArray(order.user.phone)
                                            ? order.user.phone.join(', ')
                                            : order.user.phone}<br />
                                        <small>
                                            {Array.isArray(order.user.address)
                                                ? order.user.address.join(', ')
                                                : order.user.address}<br />
                                            {order.user.pincode}
                                        </small>
                                    </td>
                                    <td>
                                        {order.items.map((item, i) => (
                                            <div key={i} className="item-cell">
                                                <img src={item.image} alt={item.name} />
                                                <div>
                                                    <strong>{item.name}</strong><br />
                                                    Id:{item.productId}<br />
                                                    Qty: {item.qty}<br />
                                                    ₹{item.amount}

                                                </div>
                                            </div>
                                        ))}
                                    </td>
                                    <td>
                                        <strong>{order.paymentMethod || 'N/A'}</strong><br />

                                        {order.paymentMethod === 'Credit/Debit Card' && order.paymentDetails?.cardInfo && (
                                            <>
                                                Card:{order.paymentDetails.cardInfo.name}<br />
                                                Number:{order.paymentDetails.cardInfo.number}<br />
                                                Exp: {order.paymentDetails.cardInfo.expiry || 'N/A'}
                                            </>
                                        )}

                                        {order.paymentMethod === 'Net Banking' && (
                                            <>Bank: {order.paymentDetails?.netBank || 'N/A'}</>
                                        )}

                                        {order.paymentMethod === 'UPI Apps' && (
                                            <>UPI: {order.paymentDetails?.upiApp || 'N/A'}</>
                                        )}
                                    </td>
                                    <td><strong>₹{calculateFinalTotal(order)}</strong></td>
                                    <td>{new Date(order.createdAt).toLocaleString()}</td>
                                    <td>{order.orderNote || 'No notes'}</td>
                                    <td>
                                        <button onClick={() => handleDelete(order._id)} className="delete-btn">
                                            Delete
                                        </button>
                                        <button
                                            onClick={() => handleShip(order)}
                                            className="ship-btn"
                                        >
                                            Ship
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

export default AllOrdersPage;
