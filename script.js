// order placement
function placeOrder(event) {
    event.preventDefault();
    // clear cart after order
    saveCart([]);
    updateCartBadge();
    // redirect to thank you page
    document.getElementById('orderForm').reset();
    window.location.href = 'thankyou.html';
}

// helper: toast messages
function showToast(message) {
    const containerId = 'toastContainer';
    let container = document.getElementById(containerId);
    if (!container) {
        container = document.createElement('div');
        container.id = containerId;
        container.style.position = 'fixed';
        container.style.top = '20px';
        container.style.right = '20px';
        container.style.zIndex = 9999;
        document.body.appendChild(container);
    }
    const toast = document.createElement('div');
    toast.className = 'alert alert-dark fade show';
    toast.style.minWidth = '200px';
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => {
        gsap.to(toast, { opacity: 0, y: -20, duration: 0.5, onComplete: () => toast.remove() });
    }, 2000);
}

// cart functions
function getCart() {
    return JSON.parse(localStorage.getItem('cart')) || [];
}

function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function addToCart(name, price, image) {
    let cart = getCart();
    let item = cart.find(item => item.name === name);
    if (item) {
        item.quantity++;
    } else {
        cart.push({ name, price, image, quantity: 1 });
    }
    saveCart(cart);
    updateCartBadge();
    showToast('Added to cart!');
}

function removeFromCart(index) {
    let cart = getCart();
    cart.splice(index, 1);
    saveCart(cart);
    displayCart();
    updateCartBadge();
}

function updateQuantity(index, quantity) {
    let cart = getCart();
    if (quantity <= 0) {
        removeFromCart(index);
        return;
    }
    cart[index].quantity = parseInt(quantity);
    saveCart(cart);
    displayCart();
}

function increaseQuantity(index) {
    let cart = getCart();
    cart[index].quantity++;
    saveCart(cart);
    displayCart();
    updateCartBadge();
}

function decreaseQuantity(index) {
    let cart = getCart();
    if (cart[index].quantity > 1) {
        cart[index].quantity--;
    } else {
        cart.splice(index, 1);
    }
    saveCart(cart);
    displayCart();
    updateCartBadge();
}

function displayCart() {
    let cart = getCart();
    let cartContainer = document.getElementById('cartContainer');
    if (!cartContainer) return;
    cartContainer.innerHTML = '';
    if (cart.length === 0) {
        cartContainer.innerHTML = '<p>Your cart is empty.</p>';
        return;
    }
    let total = 0;
    cart.forEach((item, index) => {
        let itemTotal = item.price * item.quantity;
        total += itemTotal;
        cartContainer.innerHTML += `
            <div class="cart-item d-flex align-items-center mb-3 border p-3 rounded">
                <img src="${item.image}" alt="${item.name}" class="img-thumbnail me-3" style="width: 80px; height: 80px;">
                <div class="flex-grow-1">
                    <h5 class="mb-1">${item.name}</h5>
                    <p class="mb-1">$${item.price} x 
                        <button class="btn btn-sm btn-outline-secondary" onclick="decreaseQuantity(${index})">-</button>
                        <span class="mx-2">${item.quantity}</span>
                        <button class="btn btn-sm btn-outline-secondary" onclick="increaseQuantity(${index})">+</button>
                        = $${itemTotal}
                    </p>
                    <button class="btn btn-danger btn-sm" onclick="removeFromCart(${index})">Remove</button>
                </div>
            </div>
        `;
    });
    cartContainer.innerHTML += `
        <div class="text-end mt-4">
            <h3>Total: $<span id="cart-total">${total}</span></h3>
            <a href="order.html" class="btn btn-gold">Proceed to Checkout</a>
        </div>
    `;
}

function updateCartBadge() {
    let cart = getCart();
    let totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    let badge = document.getElementById('cartBadge');
    if (badge) {
        badge.textContent = totalItems;
        badge.style.display = totalItems > 0 ? 'inline' : 'none';
    }
}

// three.js initialization for hero
function initThreeJS() {
    const canvasDiv = document.getElementById('threejs-canvas');
    if (!canvasDiv) return;
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, canvasDiv.clientWidth / canvasDiv.clientHeight, 0.1, 1000);
    camera.position.set(0, 1, 3);
    const renderer = new THREE.WebGLRenderer({ alpha: true });
    renderer.setSize(canvasDiv.clientWidth, canvasDiv.clientHeight);
    canvasDiv.appendChild(renderer.domElement);
    const light = new THREE.DirectionalLight(0xffffff, 1);
    light.position.set(5, 5, 5);
    scene.add(light);
    // try to load a GLB model if available
    const loader = new THREE.GLTFLoader();
    let activeModel = null;
    loader.load('model.glb', gltf => {
        activeModel = gltf.scene;
        scene.add(activeModel);
        activeModel.rotation.y = Math.PI / 4;
        gsap.to(activeModel.rotation, { y: activeModel.rotation.y + Math.PI * 2, repeat: -1, duration: 20, ease: 'linear' });
    }, undefined, err => {
        // fallback: a rotating torus
        const geo = new THREE.TorusKnotGeometry(0.7, 0.2, 100, 16);
        const mat = new THREE.MeshStandardMaterial({ color: 0x8a2be2, metalness: 0.6, roughness: 0.2 });
        activeModel = new THREE.Mesh(geo, mat);
        scene.add(activeModel);
        gsap.to(activeModel.rotation, { y: Math.PI * 2, repeat: -1, duration: 15, ease: 'linear' });
    });
    // tilt interaction
    canvasDiv.addEventListener('mousemove', e => {
        if (!activeModel) return;
        const x = (e.clientX / window.innerWidth - 0.5) * 0.2;
        const y = (e.clientY / window.innerHeight - 0.5) * 0.2;
        activeModel.rotation.x = y;
        activeModel.rotation.y += x * 0.01;
    });
    function onResize() {
        camera.aspect = canvasDiv.clientWidth / canvasDiv.clientHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(canvasDiv.clientWidth, canvasDiv.clientHeight);
    }
    window.addEventListener('resize', onResize);
    function animate() {
        requestAnimationFrame(animate);
        renderer.render(scene, camera);
    }
    animate();
}

// simple tilt effect for elements with .tilt class
function initTilt() {
    document.querySelectorAll('.tilt').forEach(el => {
        const inner = el.querySelector('.tilt-inner');
        el.addEventListener('mousemove', e => {
            const rect = el.getBoundingClientRect();
            const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
            const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
            inner.style.transform = `rotateX(${y}deg) rotateY(${x}deg)`;
        });
        el.addEventListener('mouseleave', () => {
            inner.style.transform = 'rotateX(0) rotateY(0)';
        });
    });
}

// confetti effect
function launchConfetti() {
    const conf = document.createElement('div');
    conf.className = 'confetti-container';
    document.body.appendChild(conf);
    for (let i = 0; i < 100; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti';
        piece.style.backgroundColor = ['#dda0dd', '#e6e6fa', '#8a2be2'][Math.floor(Math.random() * 3)];
        piece.style.left = Math.random() * 100 + '%';
        piece.style.top = '-10px';
        piece.style.transform = `rotate(${Math.random() * 360}deg)`;
        conf.appendChild(piece);
    }
    setTimeout(() => conf.remove(), 2000);
}

// initialization hooks
function initScrollEffects() {
    gsap.utils.toArray('section, header, main, footer, .card').forEach(el => {
        gsap.fromTo(el, { opacity: 0, y: 26 }, {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: el,
                start: 'top 92%',
                toggleActions: 'play none none reverse'
            }
        });
    });
    gsap.to('.image-slider .carousel-item img', {
        y: -40,
        ease: 'none',
        scrollTrigger: {
            trigger: '.image-slider',
            start: 'top bottom',
            end: 'bottom top',
            scrub: 0.8
        }
    });
    window.addEventListener('scroll', () => {
        document.querySelectorAll('.navbar').forEach(nav => {
            if (window.scrollY > 22) nav.classList.add('scrolled');
            else nav.classList.remove('scrolled');
        });
    });
}

function initGSAP() {
    gsap.registerPlugin(ScrollTrigger);
    initScrollEffects();
    const heroTitle = document.querySelector('.image-slider .carousel-caption h5');
    if (heroTitle) {
        gsap.from(heroTitle, { opacity: 0, y: 30, duration: 1, ease: 'power3.out', delay: 0.3 });
    }
    gsap.fromTo('.image-slider .carousel-caption p', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.5, ease: 'power3.out' });
    gsap.utils.toArray('#services .card').forEach((card, i) => {
        gsap.from(card, { y: 50, opacity: 0, delay: i * 0.2, duration: 0.8, scrollTrigger: { trigger: card, start: 'top 80%' } });
    });
    gsap.from('#contact form', { y: 50, opacity: 0, duration: 0.8, scrollTrigger: { trigger: '#contact', start: 'top 80%' } });
    if (document.getElementById('orderForm')) {
        gsap.from('#orderForm', { x: -50, opacity: 0, duration: 0.8, delay: 0.3 });
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (document.getElementById('orderForm')) {
        document.getElementById('orderForm').addEventListener('submit', e => {
            placeOrder(e);
        });
    }
    if (document.getElementById('contactForm')) {
        document.getElementById('contactForm').addEventListener('submit', function (e) {
            e.preventDefault();
            showToast('Thank you for contacting us!');
            this.reset();
        });
    }
    updateCartBadge();
    if (document.getElementById('cartContainer')) {
        displayCart();
    }
    initGSAP();
    initThreeJS();
    initTilt();
});


