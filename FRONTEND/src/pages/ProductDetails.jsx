import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import api from '../utils/api';
import { useCart } from '../context/CartContext';
import './ProductDetails.css';

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1550985616-10810253b84d?w=800&h=800&fit=crop';

const ProductDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(location.state?.product || null);
  const [loading, setLoading] = useState(!location.state?.product);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (location.state?.product) {
      setProduct(location.state.product);
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/api/products/${id}`);
        setProduct(data);
      } catch (err) {
        console.error('Error fetching product details', err);
        setError('Product not found or failed to load.');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    } else {
      setLoading(false);
      setError('Product not found.');
    }
  }, [id, location.state]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, quantity);
    alert(`Added ${quantity} ${product.name}(s) to cart!`);
    navigate('/customer/cart');
  };

  const handleBuyNow = () => {
    if (!product) return;
    addToCart(product, quantity);
    navigate('/customer/checkout');
  };

  if (loading) {
    return (
      <div className="product-details">
        <div className="container">
          <h2>Loading product details...</h2>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-details">
        <div className="container">
          <button onClick={() => navigate('/customer/products')} className="btn btn-outline back-btn">
            ← Back to Products
          </button>
          <p>{error || 'Product not found.'}</p>
        </div>
      </div>
    );
  }

  const featureList = Array.isArray(product.features) && product.features.length > 0 ? product.features : null;
  const specEntries = product.specifications && Object.keys(product.specifications).length > 0
    ? Object.entries(product.specifications)
    : null;

  return (
    <div className="product-details">
      <div className="container">
        <button onClick={() => navigate(-1)} className="btn btn-outline back-btn">
          ← Back to Products
        </button>

        <div className="product-detail-grid">
          <div className="product-image-large">
            <img src={product.image || FALLBACK_IMAGE} alt={product.name} />
          </div>

          <div className="product-detail-info">
            <h1>{product.name}</h1>
            {product.barcode && (
              <div className="product-barcode-large">
                <span className="barcode-icon">📊</span>
                <span className="barcode-text">{product.barcode}</span>
              </div>
            )}
            <div className="product-price-large">₹{product.price}</div>
            <p className="product-description-full">{product.description}</p>

            {featureList && (
              <div className="product-features">
                <h3>Features:</h3>
                <ul>
                  {featureList.map((feature, index) => (
                    <li key={index}>✓ {feature}</li>
                  ))}
                </ul>
              </div>
            )}

            {specEntries && (
              <div className="product-specifications">
                <h3>Specifications:</h3>
                <div className="specs-table">
                  {specEntries.map(([key, value]) => (
                    <div key={key} className="spec-row">
                      <span className="spec-label">{key}:</span>
                      <span className="spec-value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="quantity-selector">
              <label className="form-label">Quantity:</label>
              <div className="quantity-controls">
                <button
                  className="btn btn-outline"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                >
                  -
                </button>
                <span className="quantity-value">{quantity}</span>
                <button
                  className="btn btn-outline"
                  onClick={() => setQuantity(quantity + 1)}
                >
                  +
                </button>
              </div>
            </div>

            <div className="product-actions-large">
              <button onClick={handleAddToCart} className="btn btn-primary">
                Add to Cart
              </button>
              <button onClick={handleBuyNow} className="btn btn-secondary">
                Buy Now
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductDetails;
