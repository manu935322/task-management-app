// ============================================================
// E-COMMERCE APPLICATION - Complete JavaScript
// ============================================================

// ---------- PRODUCT DATA ----------
const products = [
    {
        id: 1,
        name: 'Rustic Dinner Plate',
        price: 48.00,
        category: 'ceramics',
        icon: 'fa-plate-wheat',
        badge: 'New',
        description: 'Hand-thrown terracotta plate with a warm, rustic finish.'
    },
    {
        id: 2,
        name: 'Stone-Washed Tablecloth',
        price: 64.00,
        category: 'linens',
        icon: 'fa-table',
        badge: null,
        description: 'Soft, stone-washed linen tablecloth in sage green.'
    },
    {
        id: 3,
        name: 'Honey Jar with Dipper',
        price: 32.00,
        category: 'ceramics',
        icon: 'fa-jar',
        badge: 'Best Seller',
        description: 'Handmade ceramic honey jar with a wooden dipper.'
    },
    {
        id: 4,
        name: 'Hand-Towel Set',
        price: 52.00,
        category: 'linens',
        icon: 'fa-towel',
        badge: null,
        description: 'Set of two handwoven cotton towels in cream and charcoal.'
    },
    {
        id: 5,
        name: 'Ceramic Vase',
        price: 78.00,
        category: 'ceramics',
        icon: 'fa-vase',
        badge: null,
        description: 'Textured ceramic vase with a matte finish.'
    },
    {
        id: 6,
        name: 'Woven Placemats (Set of 4)',
        price: 44.00,
        category: 'linens',
        icon: 'fa-placemat',
        badge: null,
        description: 'Set of four natural fiber woven placemats.'
    },
    {
        id: 7,
        name: 'Honey-Scented Candle',
        price: 28.00,
        category: 'lighting',
        icon: 'fa-candle',
        badge: 'New',
        description: 'Soy wax candle with warm honey and amber notes.'
    },
    {
        id: 8,
        name: 'Ceramic Mug Set',
        price: 56.00,
        category: 'ceramics',
        icon: 'fa-mug',
        badge: null,
        description: 'Set of two handmade ceramic mugs in earthy tones.'
    }
];

// ---------- STATE ----------
let cart = [];
let currentCategory = 'all';
let orderId = 0;

// ---------- DOM REFERENCES ----------
const productGrid = document.getElementById('productGrid');
const cartBtn = document.getElementById('cartBtn');
const cartBadge = document.getElementById('cartBadge');
const cartSidebar = document.getElementById('cartSidebar');
const cartOverlay = document.getElementById('cartOverlay');
const cartClose = document.getElementById('cartClose');
const cartItems = document.getElementById('cartItems');
const cartEmpty = document.getElementById('cartEmpty');
const cartTotal = document.getElementById('cartTotal');
const checkoutBtn = document.getElementById('checkoutBtn');
const checkoutModal = document.getElementById('checkoutModal');
const checkoutClose = document.getElementById('checkoutClose');
const confirmationModal = document.getElementById('confirmationModal');
const confirmationClose = document.getElementById('confirmationClose');
const continueShopping = document.getElementById('continueShopping');
const notification = document.getElementById('notification');
const notificationMessage = document.getElementById('notificationMessage');
const filterBtns = document.querySelectorAll('.filter-btn');
const menuToggle = document.getElementById('menuToggle');
const nav = document.querySelector('.nav');

// ---------- LOAD CART FROM LOCAL STORAGE ----------
function loadCart() {
    const stored = localStorage.getItem('ecommerce_cart');
    if (stored) {
        try {
            cart = JSON.parse(stored);
        } catch (e) {
            cart = [];
        }
    }
    updateCartUI();
}

// ---------- SAVE CART TO LOCAL STORAGE ----------
function saveCart() {
    localStorage.setItem('ecommerce_cart', JSON.stringify(cart));
}

// ---------- RENDER PRODUCTS ----------
function renderProducts() {
    let filtered = products;
    if (currentCategory !== 'all') {
        filtered = products.filter(p => p.category === currentCategory);
    }

    if (filtered.length === 0) {
        productGrid.innerHTML = `
            <div style="grid-column: 1/-1; text-align: center; padding: 40px; color: var(--color-text-secondary);">
                <i class="fas fa-box-open" style="font-size: 48px; display: block; margin-bottom: 16px;"></i>
                <p>No products in this category.</p>
            </div>
        `;
        return;
    }

    productGrid.innerHTML = filtered.map(product => `
        <div class="product-card" data-id="${product.id}">
            <div class="product-image">
                <i class="fas ${product.icon || 'fa-box'}"></i>
                ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
            </div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-category">${product.category}</div>
                <div class="product-price">$${product.price.toFixed(2)}</div>
                <div class="product-actions">
                    <button class="btn-add-cart" data-id="${product.id}">
                        <i class="fas fa-plus"></i> Add to Cart
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Attach add to cart events
    document.querySelectorAll('.btn-add-cart').forEach(btn => {
        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            const id = parseInt(this.dataset.id);
            addToCart(id);
        });
    });
}

// ---------- ADD TO CART ----------
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existing = cart.find(item => item.id === productId);
    if (existing) {
        existing.quantity += 1;
    } else {
        cart.push({
            id: product.id,
            name: product.name,
            price: product.price,
            icon: product.icon || 'fa-box',
            quantity: 1
        });
    }

    saveCart();
    updateCartUI();
    showNotification(`${product.name} added to cart!`);
}

// ---------- UPDATE CART UI ----------
function updateCartUI() {
    // Update badge
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartBadge.textContent = totalItems;

    // Update cart items
    if (cart.length === 0) {
        cartItems.innerHTML = '';
        cartEmpty.style.display = 'flex';
        cartTotal.textContent = '$0.00';
        return;
    }

    cartEmpty.style.display = 'none';
    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item" data-id="${item.id}">
            <div class="cart-item-image">
                <i class="fas ${item.icon || 'fa-box'}"></i>
            </div>
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">$${(item.price * item.quantity).toFixed(2)}</div>
                <div class="cart-item-actions">
                    <div class="cart-item-qty">
                        <button onclick="updateQuantity(${item.id}, -1)">−</button>
                        <span>${item.quantity}</span>
                        <button onclick="updateQuantity(${item.id}, 1)">+</button>
                    </div>
                    <button class="cart-item-remove" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        </div>
    `).join('');

    // Update total
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    cartTotal.textContent = `$${total.toFixed(2)}`;
}

// ---------- UPDATE QUANTITY ----------
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (!item) return;

    item.quantity += change;
    if (item.quantity <= 0) {
        cart = cart.filter(i => i.id !== productId);
    }

    saveCart();
    updateCartUI();
}

// ---------- REMOVE FROM CART ----------
function removeFromCart(productId) {
    cart = cart.filter(i => i.id !== productId);
    saveCart();
    updateCartUI();
    showNotification('Item removed from cart.');
}

// ---------- TOGGLE CART ----------
function toggleCart() {
    cartSidebar.classList.toggle('open');
    cartOverlay.classList.toggle('open');
    document.body.style.overflow = cartSidebar.classList.contains('open') ? 'hidden' : '';
}

// ---------- SHOW NOTIFICATION ----------
function showNotification(message) {
    notificationMessage.textContent = message;
    notification.classList.add('show');
    clearTimeout(notification._timeout);
    notification._timeout = setTimeout(() => {
        notification.classList.remove('show');
    }, 2500);
}

// ---------- CHECKOUT ----------
function handleCheckout(e) {
    e.preventDefault();

    // Validate form
    const name = document.getElementById('fullName').value.trim();
    const email = document.getElementById('email').value.trim();
    const address = document.getElementById('address').value.trim();
    const phone = document.getElementById('phone').value.trim();

    if (!name || !email || !address || !phone) {
        showNotification('Please fill in all fields.');
        return;
    }

    // Generate order ID
    orderId = Date.now().toString().slice(-6);

    // Calculate total
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    // Show confirmation
    document.getElementById('orderId').textContent = `#${orderId}`;
    document.getElementById('orderTotal').textContent = `$${total.toFixed(2)}`;

    // Close checkout modal
    checkoutModal.classList.remove('open');

    // Show confirmation
    confirmationModal.classList.add('open');

    // Clear cart
    cart = [];
    saveCart();
    updateCartUI();

    // Reset form
    document.getElementById('checkoutForm').reset();
}

// ---------- EVENT LISTENERS ----------

// Cart toggle
cartBtn.addEventListener('click', toggleCart);
cartClose.addEventListener('click', toggleCart);
cartOverlay.addEventListener('click', toggleCart);

// Checkout
checkoutBtn.addEventListener('click', () => {
    if (cart.length === 0) {
        showNotification('Your cart is empty!');
        return;
    }
    checkoutModal.classList.add('open');
});

checkoutClose.addEventListener('click', () => {
    checkoutModal.classList.remove('open');
});

// Close modals on overlay click
document.querySelectorAll('.modal-overlay').forEach(overlay => {
    overlay.addEventListener('click', function(e) {
        if (e.target === this) {
            this.classList.remove('open');
        }
    });
});

// Confirmation close
confirmationClose.addEventListener('click', () => {
    confirmationModal.classList.remove('open');
});

continueShopping.addEventListener('click', () => {
    confirmationModal.classList.remove('open');
});

// Checkout form submit
document.getElementById('checkoutForm').addEventListener('submit', handleCheckout);

// Category filters
filterBtns.forEach(btn => {
    btn.addEventListener('click', function() {
        filterBtns.forEach(b => b.classList.remove('active'));
        this.classList.add('active');
        currentCategory = this.dataset.category;
        renderProducts();
    });
});

// Mobile menu toggle
menuToggle.addEventListener('click', () => {
    nav.classList.toggle('open');
});

// Close mobile menu on link click
document.querySelectorAll('.nav a').forEach(link => {
    link.addEventListener('click', () => {
        nav.classList.remove('open');
    });
});

// Payment method toggle
document.getElementById('paymentMethod').addEventListener('change', function() {
    const cardDetails = document.getElementById('cardDetails');
    if (this.value === 'cod') {
        cardDetails.style.display = 'none';
    } else {
        cardDetails.style.display = 'block';
    }
});

// Newsletter form
document.getElementById('newsletterForm').addEventListener('submit', function(e) {
    e.preventDefault();
    const email = this.querySelector('input').value.trim();
    if (email) {
        showNotification('Subscribed successfully! 🎉');
        this.reset();
    }
});

// ---------- KEYBOARD SHORTCUTS ----------
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        if (cartSidebar.classList.contains('open')) toggleCart();
        if (checkoutModal.classList.contains('open')) checkoutModal.classList.remove('open');
        if (confirmationModal.classList.contains('open')) confirmationModal.classList.remove('open');
    }
});

// ---------- INIT ----------
loadCart();
renderProducts();

// ---------- EXPOSE FUNCTIONS TO GLOBAL SCOPE ----------
window.updateQuantity = updateQuantity;
window.removeFromCart = removeFromCart;