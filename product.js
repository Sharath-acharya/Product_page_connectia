const API_URL = 'https://fakestoreapi.com/products';
let cart = JSON.parse(localStorage.getItem('cart')) || [];

async function fetchProductDetail() {
    const urlParams = new URLSearchParams(window.location.search);
    const productId = urlParams.get('id');
    
    if (!productId) {
        window.location.href = 'index.html';
        return;
    }
    
    try {
        const response = await fetch(`${API_URL}/${productId}`);
        const product = await response.json();
        displayProductDetail(product);
        updateBreadcrumb(product.category);
        fetchRelatedProducts(product.category, productId);
    } catch (error) {
        document.getElementById('productDetail').innerHTML = 
            '<div class="loading">Error loading product. Please try again.</div>';
    }
}

function displayProductDetail(product) {
    const container = document.getElementById('productDetail');
    
    container.innerHTML = `
        <div class="detail-content">
            <div class="detail-image-container">
                <img src="${product.image}" alt="${product.title}" class="detail-image">
            </div>
            <div class="detail-info">
                <span class="detail-category">${product.category}</span>
                <h1>${product.title}</h1>
                <div class="detail-rating">
                    <span class="stars">${getStars(product.rating.rate)}</span>
                    <span>${product.rating.rate} (${product.rating.count} reviews)</span>
                </div>
                <div class="detail-price">$${product.price.toFixed(2)}</div>
                <p class="detail-description">${product.description}</p>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id}, '${escapeHtml(product.title)}', ${product.price}, '${product.image}')">
                    🛒 Add to Cart
                </button>
            </div>
        </div>
    `;
}

function updateBreadcrumb(category) {
    const breadcrumb = document.getElementById('breadcrumbCategory');
    if (breadcrumb) {
        breadcrumb.textContent = category;
    }
}

async function fetchRelatedProducts(category, currentProductId) {
    try {
        const response = await fetch(`${API_URL}/category/${category}`);
        const products = await response.json();
        const related = products.filter(p => p.id != currentProductId).slice(0, 4);
        displayRelatedProducts(related);
    } catch (error) {
        console.error('Error fetching related products:', error);
    }
}

function displayRelatedProducts(products) {
    const grid = document.getElementById('relatedGrid');
    if (!grid || products.length === 0) return;
    
    grid.innerHTML = products.map((product, index) => `
        <div class="product-card" onclick="goToProduct(${product.id})" style="animation-delay: ${index * 0.1}s">
            <img src="${product.image}" alt="${product.title}" class="product-image" loading="lazy">
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-title">${product.title}</h3>
                <div class="product-rating">
                    <span class="stars">${getStars(product.rating.rate)}</span>
                    <span>(${product.rating.count})</span>
                </div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
            </div>
        </div>
    `).join('');
}

function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

function escapeHtml(text) {
    return text.replace(/'/g, "\\'");
}

function getStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    return '★'.repeat(fullStars) + 
           (halfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars);
}

function addToCart(id, title, price, image) {
    const existingItem = cart.find(item => item.id === id);
    
    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ id, title, price, image, quantity: 1 });
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    
    const btn = document.querySelector('.add-to-cart-btn');
    const originalText = btn.textContent;
    btn.textContent = '✓ Added to Cart!';
    btn.style.background = '#2ecc71';
    
    setTimeout(() => {
        btn.textContent = originalText;
        btn.style.background = '#ff9f00';
    }, 2000);
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

updateCartCount();
fetchProductDetail();
