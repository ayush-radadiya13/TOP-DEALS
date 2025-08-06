import React, { useEffect, useState } from 'react';
import '../styles/AllRegister.css';

function AllUsers() {
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredUsers, setFilteredUsers] = useState([]);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            const res = await fetch('http ://localhost:5000/api/login/all');
            const data = await res.json();
            setUsers(data);
            setFilteredUsers(data); // Initially show all users
        } catch (error) {
            console.error('Error fetching users:', error);
            alert('Error fetching user data');
        }
    };

    const handleSearch = (e) => {
        const value = e.target.value.toLowerCase();
        setSearchTerm(value);

        const filtered = users.filter(user =>
            user.name?.toLowerCase().includes(value) ||
            user.email?.toLowerCase().includes(value) ||
            user.phone?.toLowerCase().includes(value)
        );

        setFilteredUsers(filtered);
    };

    return (
        <div className="users-wrapper">
            <h2>All Registered Users</h2>
            <div className="top-bar">
                <p><strong>Total Users : </strong><b> {filteredUsers.length}</b> </p>
                <input
                    type="text"
                    placeholder="Search by name, email or phone"
                    value={searchTerm}
                    onChange={handleSearch}
                    className="searchs-bar"
                />
            </div>

            <div className="table-scroll">
                <table className="users-table">
                    <thead>
                        <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Mobile No.</th>
                            <th>Address</th>
                            <th>Pincode</th>
                        </tr>
                    </thead>
                    <tbody>
                        {filteredUsers.map((user, idx) => (
                            <tr key={idx}>
                                <td>{user.userId}</td>
                                <td>{user.name}</td>
                                <td>{user.email}</td>
                                <td>{user.phone}</td>
                                <td>{user.address}</td>
                                <td>{user.pincode}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default AllUsers;
