import React, { useEffect, useState } from 'react';
import '../styles/reviewshow.css';

function ProductWiseReviews() {
    const [groupedReviews, setGroupedReviews] = useState({});

    useEffect(() => {
        const fetchReviews = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/reviews');
                const data = await res.json();

                // Group reviews by productId
                const groups = {};
                data.forEach((review) => {
                    const { productId, name, imageUrl } = review;

                    if (!groups[productId]) {
                        groups[productId] = {
                            name,
                            imageUrl,
                            reviews: [],
                        };
                    }

                    groups[productId].reviews.push({
                        rating: review.rating,
                        comment: review.comment,
                    });
                });

                setGroupedReviews(groups);
            } catch (error) {
                console.error('Failed to fetch reviews:', error);
            }
        };
        fetchReviews();
    }, []);
    return (
        <div className="product-wise-reviews-container">
            <h2>Product-wise Reviews</h2>
            {Object.keys(groupedReviews).length === 0 ? (
                <p>No reviews available.</p>
            ) : (
                Object.entries(groupedReviews).map(([productId, product]) => (
                    <div className="product-review-section" key={productId}>
                        <div className="product-info">
                            <img
                                src={`http://localhost:5000${product.imageUrl}`}
                                alt={product.name}
                                className="product-thumb"
                            />
                            <div>
                                <div className="product-name-header">
                                    <div className="product-title-id">
                                        <h3>{product.name}</h3>
                                        <p><strong>Product ID:</strong> {productId}</p>
                                    </div>
                                    <div className="review-meta">
                                        {product.reviews.length} Reviews • Avg Rating:{" "}
                                        {(
                                            product.reviews.reduce((sum, r) => sum + r.rating, 0) /
                                            product.reviews.length
                                        ).toFixed(1)}{" "}
                                        ⭐
                                    </div>
                                </div>
                            </div>
                        </div>
                        <table className="reviews-table">
                            <thead>
                                <tr>
                                    <th>Rating</th>
                                    <th>Comment</th>
                                </tr>
                            </thead>
                            <tbody>
                                {product.reviews.map((r, index) => (
                                    <tr key={index}>
                                        <td>{r.rating} / 5</td>
                                        <td>{r.comment || '—'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ))
            )}
        </div>
    );
}

export default ProductWiseReviews;
