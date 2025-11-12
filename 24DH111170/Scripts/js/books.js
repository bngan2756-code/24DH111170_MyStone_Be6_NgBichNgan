import "./module-header.js";
import ToastMessage, { TYPE_SUCCESS, TYPE_ERROR, TYPE_WARNING, TYPE_INFO } from "./module-toast.js";

let currentFilters = {
    page: 1,
    pageSize: 8,
    categoryId: null,
    sort: '',
    search: '',
    minPrice: 0,
    maxPrice: 5000000
};

function initializeFilters() {
    const booksContent = document.getElementById('booksContent');
    if (booksContent) {
        currentFilters.page = parseInt(booksContent.getAttribute('data-page')) || 1;
        currentFilters.categoryId = booksContent.getAttribute('data-categoryid') || null;
        if (currentFilters.categoryId) currentFilters.categoryId = parseInt(currentFilters.categoryId);
        currentFilters.sort = booksContent.getAttribute('data-sort') || '';
        currentFilters.search = booksContent.getAttribute('data-search') || '';
        currentFilters.minPrice = parseInt(booksContent.getAttribute('data-minprice')) || 0;
        currentFilters.maxPrice = parseInt(booksContent.getAttribute('data-maxprice')) || 5000000;
    }
}

let rangeMinPrice = document.querySelector('.slider__price-min');
let rangeMaxPrice = document.querySelector('.slider__price-max');
let progressValue = document.querySelector('.filter__progress .progress__value');
let minGap = 50000;
let maxRange = 5000000;

if (rangeMinPrice && rangeMaxPrice) {
    const formatCurrency = (value) => {
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value);
    };

    const updateProgress = () => {
        if (progressValue) {
            const minPercent = (rangeMinPrice.value / maxRange) * 100;
            const maxPercent = (rangeMaxPrice.value / maxRange) * 100;
            progressValue.style.left = `${minPercent}%`;
            progressValue.style.right = `${100 - maxPercent}%`;
        }
    };

    rangeMinPrice.addEventListener('input', () => {
        const minPriceText = document.querySelector('.filter-price__box .min__price');
        const minValue = parseInt(rangeMinPrice.value);
        const maxValue = parseInt(rangeMaxPrice.value);

        if (maxValue - minValue >= minGap) {
            minPriceText.textContent = formatCurrency(minValue);
            updateProgress();
        } else {
            rangeMinPrice.value = maxValue - minGap;
        }
    });

    rangeMaxPrice.addEventListener('input', () => {
        const maxPriceText = document.querySelector('.filter-price__box .max__price');
        const minValue = parseInt(rangeMinPrice.value);
        const maxValue = parseInt(rangeMaxPrice.value);

        if (maxValue - minValue >= minGap) {
            maxPriceText.textContent = formatCurrency(maxValue);
            updateProgress();
        } else {
            rangeMaxPrice.value = minValue + minGap;
        }
    });

    rangeMinPrice.addEventListener('change', handlePriceFilter);
    rangeMaxPrice.addEventListener('change', handlePriceFilter);

    function handlePriceFilter() {
        const minValue = parseInt(rangeMinPrice.value);
        const maxValue = parseInt(rangeMaxPrice.value);

        if (maxValue - minValue >= minGap) {
            currentFilters.minPrice = minValue;
            currentFilters.maxPrice = maxValue;
            currentFilters.page = 1;
            loadBooks();
        }
    }

    updateProgress();
}

let selectSort = document.querySelector('.select__box .select__sort');
let optionSelect = document.querySelector('.filter__sort .option__select');
let selectedSort = document.getElementById('selectedSort');

if (selectSort && optionSelect) {
    const optionItem = optionSelect.querySelectorAll('.option__item');

    selectSort.addEventListener('click', (e) => {
        e.stopPropagation();
        optionSelect.classList.toggle('show');
    });

    optionItem.forEach((item) => {
        item.addEventListener('click', (e) => {
            const sortValue = e.target.getAttribute('data-sort');
            selectedSort.textContent = e.target.textContent;
            optionSelect.classList.remove('show');

            currentFilters.sort = sortValue;
            currentFilters.page = 1;
            loadBooks();
        });
    });

    document.addEventListener('click', (e) => {
        if (!selectSort.contains(e.target) && !optionSelect.contains(e.target)) {
            optionSelect.classList.remove('show');
        }
    });
}

const searchInput = document.getElementById('searchInput');
if (searchInput) {
    let searchTimeout;
    searchInput.addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            currentFilters.search = e.target.value.trim();
            currentFilters.page = 1;
            loadBooks();
        }, 500);
    });
}

const categoryInputs = document.querySelectorAll('.category__input');
categoryInputs.forEach(input => {
    input.addEventListener('change', (e) => {
        const checkedCategories = Array.from(categoryInputs)
            .filter(input => input.checked)
            .map(input => parseInt(input.value));

        currentFilters.categoryId = checkedCategories.length > 0 ? checkedCategories[0] : null;
        currentFilters.page = 1;
        loadBooks();
    });
});

function initPagination() {
    const paginationItems = document.querySelectorAll('.pagination__item[data-page]');
    paginationItems.forEach(item => {
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);

        newItem.addEventListener('click', (e) => {
            e.preventDefault();
            const page = parseInt(e.target.getAttribute('data-page'));
            if (page && !e.target.classList.contains('active')) {
                currentFilters.page = page;
                loadBooks();
                document.querySelector('.books__shop').scrollIntoView({ behavior: 'smooth' });
            }
        });
    });
}

function loadBooks() {
    const booksContent = document.getElementById('booksContent');
    booksContent.innerHTML = '<div class="loading">Đang tải...</div>';

    const url = '/Home/BooksListPartial';
    const params = new URLSearchParams({
        page: currentFilters.page,
        pageSize: currentFilters.pageSize,
        sort: currentFilters.sort,
        search: currentFilters.search
    });

    if (currentFilters.categoryId) {
        params.append('categoryId', currentFilters.categoryId);
    }
    if (currentFilters.minPrice > 0) {
        params.append('minPrice', currentFilters.minPrice);
    }
    if (currentFilters.maxPrice < 5000000) {
        params.append('maxPrice', currentFilters.maxPrice);
    }

    console.log('Loading books with params:', params.toString());

    fetch(`${url}?${params}`)
        .then(response => {
            if (!response.ok) {
                throw new Error('Network response was not ok');
            }
            return response.text();
        })
        .then(html => {
            booksContent.innerHTML = html;
            initBookActions();
            initPagination();
        })
        .catch(error => {
            console.error('Error loading books:', error);
            booksContent.innerHTML = '<div class="error">Có lỗi xảy ra khi tải dữ liệu</div>';
            ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể tải dữ liệu sách', 4);
        });
}

function initBookActions() {
    const btnAddItem = document.querySelectorAll('.book__item .book__add');

    btnAddItem.forEach((item) => {
        const newItem = item.cloneNode(true);
        item.parentNode.replaceChild(newItem, item);
    });

    const newBtnAddItem = document.querySelectorAll('.book__item .book__add');

    newBtnAddItem.forEach((item) => {
        item.addEventListener('click', async (e) => {
            e.preventDefault();
            e.stopPropagation();

            const bookItem = item.closest('.book__item');
            const bookName = bookItem.querySelector('.book__name').textContent;
            const productLink = bookItem.querySelector('a').href;
            const productId = productLink.split('/').pop();

            if (!productId || isNaN(productId)) {
                console.error('Invalid product ID:', productId);
                ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể thêm vào giỏ hàng', 4);
                return;
            }

            try {
                const response = await fetch('/Home/AddToCart', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        productId: parseInt(productId),
                        quantity: 1
                    })
                });

                const result = await response.json();

                if (result.success) {
                    ToastMessage(TYPE_SUCCESS, 'Thông báo', `Đã thêm "${bookName}" vào giỏ hàng!`, 4);

                    const cartCount = document.querySelector('.cart-count');
                    if (cartCount) {
                        cartCount.textContent = result.cartCount;
                    }
                } else {
                    ToastMessage(TYPE_ERROR, 'Lỗi', result.message, 4);
                }
            } catch (error) {
                console.error('Error adding to cart:', error);
                ToastMessage(TYPE_ERROR, 'Lỗi', 'Không thể thêm vào giỏ hàng', 4);
            }
        });
    });
}

document.addEventListener('DOMContentLoaded', function () {
    initializeFilters();
    initBookActions();
    initPagination();
    console.log('Current filters:', currentFilters);
});