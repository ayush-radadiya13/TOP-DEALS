import React, { useEffect, useState } from 'react';
import '../styles/Allpayment.css';

function AllPayments() {
    const [payments, setPayments] = useState([]);
    const [filteredPayments, setFilteredPayments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        fetch('http://localhost:5000/api/payments/all')
            .then(res => res.json())
            .then(data => {
                setPayments(data);
                setFilteredPayments(data);
            })
            .catch(err => console.error('Error:', err));
    }, []);

 
const handleSearch = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);

    const filtered = payments.filter(payment => {
        const userName = payment?.user?.name?.toLowerCase() || "";
        const itemMatches = payment?.items?.some(item =>
            item?.name?.toLowerCase()?.includes(value)
        );
        return userName.includes(value) || itemMatches;
    });

    setFilteredPayments(filtered);
};

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this payment?')) {
            try {
                const res = await fetch(`http://localhost:5000/api/payments/${id}`, { method: 'DELETE' });
                if (res.ok) {
                    const updated = payments.filter(p => p._id !== id);
                    setPayments(updated);
                    setFilteredPayments(updated);
                } else {
                    console.error('Failed to delete');
                }
            } catch (error) {
                console.error('Error deleting payment:', error);
            }
        }
    };

    const calculateGrandTotal = () => {
        return filteredPayments.reduce((acc, curr) => acc + (curr.totalPayable || 0), 0);
    };

    return (
        <div className="payment-table-container">
            <h2>All Payment Records</h2>

            <div className="payment-controls">
                <input
                    type="text"
                    placeholder="Search by user or item name..."
                    value={searchTerm}
                    onChange={handleSearch}
                    className="search-input"
                />
                <div className="total-amount-display">
                    <strong>Total Payable: ₹{calculateGrandTotal()}</strong>
                </div>
            </div>

            <table className="payment-table">
                <thead>
                    <tr>
                        <th>User</th>
                        <th>Payment Method</th>
                        <th>Items</th>
                        <th>Amount</th>
                        <th>Discount</th>
                        <th>SGST</th>
                        <th>CGST</th>
                        <th>Total</th>
                        <th>Note</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {filteredPayments.map((payment) => (
                        <tr key={payment._id}>
                                     <td>
                                        <strong>{payment.user.name}</strong><br />
                                        {payment.user.email}<br />
                                        {Array.isArray(payment.user.phone)
                                            ? payment.user.phone.join(', ')
                                            : payment.user.phone}<br />
                                        <small>
                                            {Array.isArray(payment.user.address)
                                                ? payment.user.address.join(', ')
                                                : payment.user.address}<br />
                                            {payment.user.pincode}
                                        </small>
                                    </td>
                            <td>{payment.paymentMethod}</td>
                            <td>
                                <ul>
                                    {payment.items.map((item, i) => (
                                        <li key={i}>
                                            <img src={item.image} alt={item.name} className="item-image" />
                                            {item.name} <br /> (Qty: {item.qty})
                                        </li>
                                    ))}
                                </ul>
                            </td>
                            <td>₹{payment.amount}</td>
                            <td>₹{payment.discount}</td>
                            <td>₹{payment.sgst}</td>
                            <td>₹{payment.cgst}</td>
                            <td><strong>₹{payment.totalPayable}</strong></td>
                            <td>{payment.orderNote}</td>
                            <td>
                                <button className="delete-btn" onClick={() => handleDelete(payment._id)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
export default AllPayments;
