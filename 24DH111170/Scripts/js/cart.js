import './module-header.js';
import ToastMessage, { TYPE_SUCCESS, TYPE_ERROR, TYPE_WARNING, TYPE_INFO } from "./module-toast.js";

const overlayModal = document.querySelector('.overlay');
const overlayNoAction = document.querySelector('.overlay .no__action');
const overlaySureAction = document.querySelector('.overlay .sure__action');
const cartCountEl = document.querySelector('.cart-count');
const productTotalEl = document.querySelector('.product__total');
const totalsEl = document.querySelector('.totals');

let currentProductId = null;

// ============================
// Xử lý xóa sản phẩm
// ============================
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('product__trash')) {
        currentProductId = parseInt(e.target.getAttribute('data-productid'));
        overlayModal.classList.add('show');
    }
});

overlayNoAction.addEventListener('click', () => {
    overlayModal.classList.remove('show');
    currentProductId = null;
});

overlaySureAction.addEventListener('click', async () => {
    if (currentProductId) {
        try {
            const response = await fetch('/Home/RemoveFromCart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productId: currentProductId
                })
            });

            const result = await response.json();

            if (result.success) {
                const row = document.querySelector(`tr[data-productid="${currentProductId}"]`);
                if (row) {
                    row.remove();
                }

                ToastMessage(TYPE_SUCCESS, 'Thông báo', result.message, 4);
                updateCartDisplay(result);

                const remainingRows = document.querySelectorAll('.table__cart tbody tr');
                if (remainingRows.length === 0) {
                    setTimeout(() => location.reload(), 1000);
                }
            } else {
                ToastMessage(TYPE_ERROR, 'Lỗi', result.message, 4);
            }
        } catch (error) {
            console.error('Error removing from cart:', error);
            ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể xóa sản phẩm', 4);
        }

        overlayModal.classList.remove('show');
        currentProductId = null;
    }
});

// ============================
// Cập nhật số lượng
// ============================
document.addEventListener('change', async (e) => {
    if (e.target.classList.contains('product__quantity')) {
        const productId = parseInt(e.target.getAttribute('data-productid'));
        const quantity = parseInt(e.target.value);

        if (quantity < 1) {
            e.target.value = 1;
            return;
        }

        try {
            const response = await fetch('/Home/UpdateCart', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    productId: productId,
                    quantity: quantity
                })
            });

            const result = await response.json();

            if (result.success) {
                updateCartDisplay(result);

                const row = document.querySelector(`tr[data-productid="${productId}"]`);
                if (row) {
                    const price = parseFloat(row.querySelector('td:nth-child(3)').textContent.replace(/[^\d]/g, ''));
                    const total = price * quantity;
                    row.querySelector('.item-total').textContent = `${formatPrice(total)} ₫`;
                }
            } else {
                ToastMessage(TYPE_ERROR, 'Lỗi', result.message, 4);
                await updateCartFromServer();
            }
        } catch (error) {
            console.error('Error updating cart:', error);
            ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể cập nhật số lượng', 4);
            await updateCartFromServer();
        }
    }
});

// ============================
// Helper functions
// ============================
function updateCartDisplay(result) {
    if (cartCountEl) {
        cartCountEl.textContent = result.cartCount || 0;
    }
    if (productTotalEl && totalsEl) {
        const total = result.total || 0;
        productTotalEl.textContent = `${formatPrice(total)} ₫`;
        totalsEl.textContent = `${formatPrice(total)} ₫`;
    }
}

function formatPrice(num) {
    return num.toLocaleString('vi-VN');
}

async function updateCartFromServer() {
    try {
        const response = await fetch('/Home/GetCartInfo');
        const result = await response.json();
        updateCartDisplay(result);
    } catch (error) {
        console.error('Error fetching cart info:', error);
    }
}

document.addEventListener('DOMContentLoaded', function () {
    updateCartFromServer();
});