// TechStore - JavaScript Principal

// Estado da aplicação
const app = {
    cart: [],
    wishlist: [],
    user: null,
    theme: localStorage.getItem('theme') || 'dark'
};

// Inicializar aplicação
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadCart();
    loadWishlist();
    checkUser();
    setupEventListeners();
});

function initializeApp() {
    applyTheme(app.theme);
    updateCartCount();
}

// Tema
function applyTheme(theme) {
    app.theme = theme;
    localStorage.setItem('theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
    
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

function toggleTheme() {
    const newTheme = app.theme === 'dark' ? 'light' : 'dark';
    applyTheme(newTheme);
}

// Carrinho
function addToCart(productId) {
    fetch('/php/api/cart.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'add',
            productId: productId,
            quantity: 1
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadCart();
            showNotification('Produto adicionado ao carrinho!', 'success');
        }
    })
    .catch(error => console.error('Erro:', error));
}

function removeFromCart(productId) {
    fetch('/php/api/cart.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'remove',
            productId: productId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadCart();
            showNotification('Produto removido do carrinho!', 'success');
        }
    })
    .catch(error => console.error('Erro:', error));
}

function updateCartQuantity(productId, quantity) {
    if (quantity <= 0) {
        removeFromCart(productId);
        return;
    }
    
    fetch('/php/api/cart.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'update',
            productId: productId,
            quantity: quantity
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadCart();
        }
    })
    .catch(error => console.error('Erro:', error));
}

function loadCart() {
    fetch('/php/api/cart.php')
        .then(response => response.json())
        .then(data => {
            app.cart = data.items || [];
            updateCartCount();
            updateCartDisplay();
        })
        .catch(error => console.error('Erro ao carregar carrinho:', error));
}

function updateCartCount() {
    const count = app.cart.reduce((total, item) => total + item.quantity, 0);
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
        cartCount.textContent = count;
        cartCount.style.display = count > 0 ? 'flex' : 'none';
    }
}

function updateCartDisplay() {
    const cartContent = document.querySelector('.cart-content');
    if (!cartContent) return;
    
    if (app.cart.length === 0) {
        cartContent.innerHTML = '<p>Seu carrinho está vazio</p>';
        return;
    }
    
    let html = '<div class="cart-items">';
    let total = 0;
    
    app.cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        html += `
            <div class="cart-item">
                <img src="${item.image}" alt="${item.name}" class="cart-item-image">
                <div class="cart-item-details">
                    <h4>${item.name}</h4>
                    <p class="text-muted">€${item.price.toFixed(2)}</p>
                </div>
                <div class="cart-item-quantity">
                    <button onclick="updateCartQuantity(${item.id}, ${item.quantity - 1})">−</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateCartQuantity(${item.id}, ${item.quantity + 1})">+</button>
                </div>
                <div class="cart-item-total">€${itemTotal.toFixed(2)}</div>
                <button onclick="removeFromCart(${item.id})" class="btn-remove">×</button>
            </div>
        `;
    });
    
    html += '</div>';
    html += `<div class="cart-total"><strong>Total:</strong> €${total.toFixed(2)}</div>`;
    html += '<a href="/checkout.html" class="btn btn-primary" style="width: 100%; margin-top: 1rem;">Ir para Checkout</a>';
    
    cartContent.innerHTML = html;
}

// Wishlist
function addToWishlist(productId) {
    fetch('/php/api/wishlist.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'add',
            productId: productId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadWishlist();
            showNotification('Adicionado aos favoritos!', 'success');
        }
    })
    .catch(error => console.error('Erro:', error));
}

function removeFromWishlist(productId) {
    fetch('/php/api/wishlist.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'remove',
            productId: productId
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadWishlist();
            showNotification('Removido dos favoritos!', 'success');
        }
    })
    .catch(error => console.error('Erro:', error));
}

function loadWishlist() {
    fetch('/php/api/wishlist.php')
        .then(response => response.json())
        .then(data => {
            app.wishlist = data.items || [];
            updateWishlistDisplay();
        })
        .catch(error => console.error('Erro ao carregar wishlist:', error));
}

function updateWishlistDisplay() {
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        const productId = parseInt(btn.dataset.productId);
        const isInWishlist = app.wishlist.some(item => item.id === productId);
        btn.classList.toggle('active', isInWishlist);
    });
}

// Autenticação
function checkUser() {
    fetch('/php/api/auth.php?action=check')
        .then(response => response.json())
        .then(data => {
            if (data.user) {
                app.user = data.user;
                updateUserDisplay();
            }
        })
        .catch(error => console.error('Erro ao verificar usuário:', error));
}

function updateUserDisplay() {
    const userIcon = document.querySelector('.user-icon');
    if (userIcon && app.user) {
        userIcon.innerHTML = '👤';
        userIcon.title = app.user.name;
    }
}

function logout() {
    fetch('/php/api/auth.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            action: 'logout'
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            app.user = null;
            updateUserDisplay();
            window.location.href = '/';
        }
    })
    .catch(error => console.error('Erro:', error));
}

// Notificações
function showNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.classList.add('show');
    }, 10);
    
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Event Listeners
function setupEventListeners() {
    // Tema
    const themeToggle = document.querySelector('.theme-toggle');
    if (themeToggle) {
        themeToggle.addEventListener('click', toggleTheme);
    }
    
    // Menu mobile
    const mobileMenuToggle = document.querySelector('.mobile-menu-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    if (mobileMenuToggle && mobileMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            mobileMenu.classList.toggle('active');
        });
    }
    
    // Fechar menu ao clicar em um link
    document.querySelectorAll('.mobile-menu a').forEach(link => {
        link.addEventListener('click', () => {
            if (mobileMenu) {
                mobileMenu.classList.remove('active');
            }
        });
    });
    
    // Botões de adicionar ao carrinho
    document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.productId);
            addToCart(productId);
        });
    });
    
    // Botões de wishlist
    document.querySelectorAll('.wishlist-btn').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.productId);
            if (app.wishlist.some(item => item.id === productId)) {
                removeFromWishlist(productId);
            } else {
                addToWishlist(productId);
            }
        });
    });
    
    // Filtros de produtos
    const filterForm = document.querySelector('.filter-form');
    if (filterForm) {
        filterForm.addEventListener('change', () => {
            filterForm.submit();
        });
    }

    // Botões de tema demo
    document.querySelectorAll('.theme-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const theme = btn.dataset.theme;
            applyDemoTheme(theme);
        });
    });
}

// Busca
function searchProducts(query) {
    if (query.length < 2) {
        return;
    }
    
    fetch(`/php/api/search.php?q=${encodeURIComponent(query)}`)
        .then(response => response.json())
        .then(data => {
            displaySearchResults(data.results);
        })
        .catch(error => console.error('Erro na busca:', error));
}

function displaySearchResults(results) {
    const searchResults = document.querySelector('.search-results');
    if (!searchResults) return;
    
    if (results.length === 0) {
        searchResults.innerHTML = '<p>Nenhum produto encontrado</p>';
        return;
    }
    
    let html = '';
    results.forEach(product => {
        html += `
            <div class="product-card">
                <img src="${product.image}" alt="${product.name}" class="product-image">
                <div class="product-content">
                    <p class="product-category">${product.category}</p>
                    <h3 class="product-name">${product.name}</h3>
                    <div class="product-rating">
                        <span>⭐ ${product.rating}</span>
                    </div>
                    <div class="product-price">
                        <span class="price-current">€${product.price.toFixed(2)}</span>
                        ${product.oldPrice ? `<span class="price-old">€${product.oldPrice.toFixed(2)}</span>` : ''}
                    </div>
                    <div class="product-actions">
                        <button class="btn btn-primary btn-small add-to-cart-btn" data-product-id="${product.id}">
                            🛒 Adicionar
                        </button>
                        <button class="btn btn-secondary btn-small wishlist-btn" data-product-id="${product.id}">
                            ❤️
                        </button>
                    </div>
                </div>
            </div>
        `;
    });
    
    searchResults.innerHTML = html;
    setupEventListeners();
}

// Validação de formulários
function validateForm(formId) {
    const form = document.getElementById(formId);
    if (!form) return true;
    
    const inputs = form.querySelectorAll('input[required], textarea[required]');
    let isValid = true;
    
    inputs.forEach(input => {
        if (!input.value.trim()) {
            input.classList.add('error');
            isValid = false;
        } else {
            input.classList.remove('error');
        }
    });
    
    return isValid;
}

// Formatação de moeda
function formatCurrency(value) {
    return new Intl.NumberFormat('pt-PT', {
        style: 'currency',
        currency: 'EUR'
    }).format(value);
}

// Temas demo
function applyDemoTheme(theme) {
    const root = document.documentElement;
    
    if (theme === 'blue') {
        root.style.setProperty('--primary', '#3b82f6');
        root.style.setProperty('--primary-dark', '#1d4ed8');
        root.style.setProperty('--primary-light', 'rgba(59, 130, 246, 0.1)');
        root.style.setProperty('--primary-glow', 'rgba(59, 130, 246, 0.3)');
        root.style.setProperty('--background', '#0f172a');
        root.style.setProperty('--background-secondary', '#1e293b');
    } else if (theme === 'green') {
        root.style.setProperty('--primary', '#10b981');
        root.style.setProperty('--primary-dark', '#059669');
        root.style.setProperty('--primary-light', 'rgba(16, 185, 129, 0.1)');
        root.style.setProperty('--primary-glow', 'rgba(16, 185, 129, 0.3)');
        root.style.setProperty('--background', '#064e3b');
        root.style.setProperty('--background-secondary', '#065f46');
    } else {
        // Reset para tema padrão
        applyTheme(theme);
    }
    
    localStorage.setItem('demoTheme', theme);
}
