import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import AdminLayout from '../components/AdminLayout';
import '../styles/adminReviews.css';
import { FaStar, FaUser, FaUtensils, FaCommentDots } from 'react-icons/fa';

const AdminReviews = () => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ratingFilter, setRatingFilter] = useState('all');

  useEffect(() => {
    fetchReviews();
  }, []);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('access');

      const { data } = await axios.get('http://127.0.0.1:8000/api/admin/reviews/', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReviews(data || []);
    } catch (error) {
      console.error('Reviews fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredReviews = useMemo(() => {
    if (ratingFilter === 'all') return reviews;
    return reviews.filter((review) => String(review.rating) === ratingFilter);
  }, [reviews, ratingFilter]);

  return (
    <AdminLayout>
      <div className="admin-reviews-page">
        <div className="reviews-header">
          <div>
            <h1>Customer Reviews</h1>
            <p>Monitor ratings and customer feedback for food items.</p>
          </div>

          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="review-filter"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Star</option>
            <option value="4">4 Star</option>
            <option value="3">3 Star</option>
            <option value="2">2 Star</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {loading ? (
          <div className="reviews-empty">Loading reviews...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="reviews-empty">No reviews found.</div>
        ) : (
          <div className="reviews-grid">
            {filteredReviews.map((review) => (
              <div className="review-card" key={review.id}>
                <div className="review-top">
                  <div className="review-user">
                    <FaUser />
                    <span>{review.user_name || 'Anonymous'}</span>
                  </div>

                  <div className="review-rating">
                    <FaStar />
                    <span>{review.rating}/5</span>
                  </div>
                </div>

                <div className="review-food">
                  <FaUtensils />
                  <span>{review.food_name || 'Food Item'}</span>
                </div>

                <div className="review-comment">
                  <FaCommentDots />
                  <p>{review.comment || 'No comment provided.'}</p>
                </div>

                <div className="review-date">
                  {new Date(review.created_at).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminReviews;