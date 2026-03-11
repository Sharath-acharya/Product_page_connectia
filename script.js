const API_URL = 'https://fakestoreapi.com/products';
let allProducts = [];
let displayedProducts = [];
let cart = JSON.parse(localStorage.getItem('cart')) || [];

async function fetchProducts() {
    try {
        const response = await fetch(API_URL);
        allProducts = await response.json();
        displayedProducts = [...allProducts];
        displayProducts(displayedProducts);
        updateProductCount(displayedProducts.length);
    } catch (error) {
        document.getElementById('productsGrid').innerHTML = 
            '<div class="loading">Error loading products. Please try again.</div>';
    }
}

function displayProducts(products) {
    const grid = document.getElementById('productsGrid');
    
    if (products.length === 0) {
        grid.innerHTML = '<div class="loading">No products found.</div>';
        return;
    }
    
    grid.innerHTML = products.map((product, index) => `
        <div class="product-card" onclick="goToProduct(${product.id})" style="animation-delay: ${index * 0.05}s">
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

function updateProductCount(count) {
    const countElement = document.getElementById('productCount');
    if (countElement) {
        countElement.textContent = `${count} item${count !== 1 ? 's' : ''}`;
    }
}

function getStars(rating) {
    const fullStars = Math.floor(rating);
    const halfStar = rating % 1 >= 0.5 ? 1 : 0;
    const emptyStars = 5 - fullStars - halfStar;
    
    return '★'.repeat(fullStars) + 
           (halfStar ? '☆' : '') + 
           '☆'.repeat(emptyStars);
}

function goToProduct(id) {
    window.location.href = `product.html?id=${id}`;
}

document.querySelectorAll('.category-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
        document.querySelectorAll('.category-btn').forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        
        const category = e.target.dataset.category;
        const categoryTitle = document.getElementById('categoryTitle');
        
        if (category === 'all') {
            displayedProducts = [...allProducts];
            if (categoryTitle) categoryTitle.textContent = 'All Products';
        } else {
            displayedProducts = allProducts.filter(p => p.category === category);
            if (categoryTitle) categoryTitle.textContent = e.target.textContent;
        }
        
        applySorting();
        displayProducts(displayedProducts);
        updateProductCount(displayedProducts.length);
    });
});

// Search functionality
const searchInput = document.getElementById('searchInput');
if (searchInput) {
    searchInput.addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        displayedProducts = allProducts.filter(p => 
            p.title.toLowerCase().includes(searchTerm) ||
            p.category.toLowerCase().includes(searchTerm) ||
            p.description.toLowerCase().includes(searchTerm)
        );
        displayProducts(displayedProducts);
        updateProductCount(displayedProducts.length);
    });
}

// Sort functionality
const sortSelect = document.getElementById('sortSelect');
if (sortSelect) {
    sortSelect.addEventListener('change', applySorting);
}

function applySorting() {
    const sortValue = document.getElementById('sortSelect')?.value;
    
    if (sortValue === 'price-low') {
        displayedProducts.sort((a, b) => a.price - b.price);
    } else if (sortValue === 'price-high') {
        displayedProducts.sort((a, b) => b.price - a.price);
    } else if (sortValue === 'rating') {
        displayedProducts.sort((a, b) => b.rating.rate - a.rating.rate);
    }
    
    displayProducts(displayedProducts);
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const cartCountElement = document.querySelector('.cart-count');
    if (cartCountElement) {
        cartCountElement.textContent = count;
    }
}

updateCartCount();
fetchProducts();
