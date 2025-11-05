

let cart = [];

function loadCart() {
  try {
    const raw = localStorage.getItem('panaderia_cart');
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Error leyendo carrito desde localStorage', e);
    return [];
  }
}

function saveCart() {
  try {
    localStorage.setItem('panaderia_cart', JSON.stringify(cart));
  } catch (e) {
    console.error('Error guardando carrito en localStorage', e);
  }
}

window.addToCart = function(nombre, precio, buttonElement) {
  const cantidadInput = buttonElement.parentElement.querySelector('.cantidad');
  const cantidad = Math.max(1, parseInt(cantidadInput.value) || 1);

  const existingItem = cart.find(item => item.nombre === nombre);
  if (existingItem) {
    existingItem.cantidad += cantidad;
  } else {
    cart.push({ nombre, precio, cantidad });
  }

  saveCart();
  updateCartDisplay();
  cantidadInput.value = 1;
}

window.removeFromCart = function(nombre) {
  cart = cart.filter(item => item.nombre !== nombre);
  saveCart();
  updateCartDisplay();
}

window.clearCart = function() {
  cart = [];
  saveCart();
  updateCartDisplay();
}

function calculateTotals() {
  const totalItems = cart.reduce((sum, item) => sum + item.cantidad, 0);
  const totalPrice = cart.reduce((sum, item) => sum + (item.precio * item.cantidad), 0);
  return { totalItems, totalPrice };
}

function formatMoney(n) {
  return n; // valores ya en la moneda local, dejar simple. Cambiar si se requiere formato más complejo.
}

function updateCartDisplay() {
  const cartCount = document.getElementById('cart-count');
  const cartTotal = document.getElementById('cart-total');
  const modalCartTotal = document.getElementById('modal-cart-total');
  const cartItems = document.getElementById('cart-items');

  if (!cartCount || !cartTotal || !modalCartTotal || !cartItems) return;

  const { totalItems, totalPrice } = calculateTotals();

  cartCount.textContent = totalItems;
  cartTotal.textContent = totalPrice;
  modalCartTotal.textContent = totalPrice;

  // Helper: map product name to image path (user should place images under images/)
  function getImageForProduct(name) {
    const map = {
      'Medialuna dulce': 'assets/MDM.jpg',
      'Vigilante': 'assets/v.jpg',
      'Torta de coco': 'assets/tdcoco.jpg',
      "Pan francés (kg)": 'assets/Pan.f.jpg',
      'Chipá (100g)': 'assets/chipa.jpg',
      'Sándwich de miga': 'assets/sandwich.jpg'
    };
    return map[name] || 'assets/placeholder.svg';
  }

  cartItems.innerHTML = cart.map(item => {
    const img = getImageForProduct(item.nombre);
    const safeName = item.nombre.replace(/'/g, "\\'");
    return `
      <div class="cart-item">
        <div class="cart-item-left">
          <img src="${img}" alt="${item.nombre}" class="cart-thumb">
          <span>${item.nombre} x ${item.cantidad}</span>
        </div>
        <div class="cart-item-right">
          <span>$${item.precio * item.cantidad}</span>
          <button onclick="removeFromCart('${safeName}')">🗑️</button>
        </div>
      </div>
    `;
  }).join('');
}

window.showCart = function() {
  const modal = document.getElementById('cart-modal');
  if (modal) modal.style.display = 'block';
}

window.closeCart = function() {
  const modal = document.getElementById('cart-modal');
  if (modal) modal.style.display = 'none';
}

window.finalizePurchase = function() {
  if (!cart.length) {
    alert('El carrito está vacío. Agregá productos antes de finalizar la compra.');
    return;
  }

  const { totalPrice } = calculateTotals();
  let lines = cart.map(item => `${item.nombre} x ${item.cantidad} - $${item.precio * item.cantidad}`);
  const message = `Resumen de la compra:\n\n${lines.join('\n')}\n\nTotal: $${totalPrice}\n\n¿Confirmás la compra?`;

  if (confirm(message)) {
    // Aquí podrían integrarse procesos reales (envío a servidor, pago, generación de pedido, etc.)
    // Por ahora, mostramos agradecimiento y vaciamos el carrito.
    clearCart();
    closeCart();
    alert('¡Gracias! Tu pedido ha sido registrado (simulado). Nos pondremos en contacto para coordinar la entrega o retiro.');
  }
}

// Inicialización al cargar la página
document.addEventListener('DOMContentLoaded', () => {
  cart = loadCart();
  updateCartDisplay();

  const icon = document.getElementById('cart-icon');
  if (icon) icon.addEventListener('click', showCart);

  // Cerrar modal si el usuario hace click fuera del contenido
  const modal = document.getElementById('cart-modal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCart();
    });
  }
});
