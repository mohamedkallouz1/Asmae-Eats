let cart = []; // مصفوفة لتخزين عناصر الطلب
let total = 0;
// 🚨 رقم هاتف المطعم (مع رمز البلد)
const phoneNumber = "212779445928"; 

// 1. إضافة الصنف إلى سلة الطلبات
function addToCart(buttonElement) {
    const itemElement = buttonElement.closest('.menu-item');
    const itemName = itemElement.getAttribute('data-name');
    const itemPrice = parseFloat(itemElement.getAttribute('data-price'));

    const existingItem = cart.find(item => item.name === itemName);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            name: itemName,
            price: itemPrice,
            quantity: 1
        });
    }

    updateCartDisplay();
    
    // إشعار مرئي
    buttonElement.textContent = 'تم الإضافة ✅';
    setTimeout(() => {
        buttonElement.textContent = 'إضافة للطلب';
    }, 1000);
}

// 2. تحديث العداد والإجمالي في شريط العرض العائم
function updateCartDisplay() {
    total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);

    document.getElementById('cart-count').textContent = count;
    document.getElementById('cart-total-display').textContent = total.toFixed(0);

    renderCartModal();
}

// 3. عرض تفاصيل الطلبات في النافذة المنبثقة
function renderCartModal() {
    const list = document.getElementById('cart-items-list');
    list.innerHTML = ''; 

    cart.forEach(item => {
        const listItem = document.createElement('li');
        listItem.innerHTML = `
            <span>${item.name} (x${item.quantity})</span>
            <span>${(item.price * item.quantity).toFixed(0)} درهم</span>
            <button onclick="removeFromCart('${item.name}')">حذف</button>
        `;
        list.appendChild(listItem);
    });

    document.getElementById('modal-cart-total').textContent = total.toFixed(0);
}

// 4. دالة الحذف من الطلب
function removeFromCart(itemName) {
    const itemIndex = cart.findIndex(item => item.name === itemName);
    if (itemIndex > -1) {
        cart.splice(itemIndex, 1); 
    }
    updateCartDisplay();
    
    if (cart.length === 0) {
        hideCartModal();
    }
}

// 5. وظائف إظهار وإخفاء النافذة المنبثقة
function showCartModal() {
    if (cart.length === 0) {
        alert("سلة الطلبات فارغة. يرجى اختيار صنف أولاً.");
        return;
    }
    renderCartModal(); 
    document.getElementById('cart-modal').style.display = 'flex';
}

function hideCartModal() {
    document.getElementById('cart-modal').style.display = 'none';
}

// 6. إرسال الطلب عبر الواتساب (وظيفة معدلة)
function sendOrder() {
    const tableNumberInput = document.getElementById('table-number');
    const tableNumber = tableNumberInput ? tableNumberInput.value.trim() : '';

    // 🚨 التحقق من رقم الطاولة 🚨
    const num = parseInt(tableNumber);
    if (!tableNumber || isNaN(num) || num < 1 || num > 5) {
        alert("الرجاء إدخال رقم الطاولة الصحيح (من 1 إلى 5) قبل الإرسال.");
        if (tableNumberInput) tableNumberInput.focus();
        return;
    }
    
    if (cart.length === 0) {
        alert("لا يمكن إرسال طلب فارغ.");
        return;
    }

    // 🚨 إضافة رقم الطاولة إلى بداية الرسالة 🚨
    let orderMessage = `*طلب جديد من الطاولة رقم: ${tableNumber}* 🛎️\n\n`;
    orderMessage += "أهلاً، أود طلب التالي من القائمة الرقمية:\n\n";

    cart.forEach(item => {
        orderMessage += `- ${item.name} (${item.quantity} حبة) - ${item.price * item.quantity} درهم\n`;
    });

    orderMessage += `\n*الإجمالي الكلي:* ${total.toFixed(0)} درهم.\n\n`;
    orderMessage += "شكراً لكم، بانتظار تأكيد الطلب.";

    const whatsappLink = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(orderMessage)}`;
    
    hideCartModal();
    window.open(whatsappLink, '_blank');
    
    // إعادة تعيين سلة الطلبات وحقل رقم الطاولة
    cart = [];
    if (tableNumberInput) tableNumberInput.value = '';
    updateCartDisplay();
}