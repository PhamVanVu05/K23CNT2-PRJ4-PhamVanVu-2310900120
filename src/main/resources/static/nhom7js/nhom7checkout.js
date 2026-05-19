document.addEventListener("DOMContentLoaded", () => {
    loadCheckoutDetails();
    setupCheckoutForm();
    setupVoucherLogic();
});

let currentTotalAmount = 0;
let appliedVoucherId = null;

// Tải thông tin giỏ hàng và tính tổng tiền
function loadCheckoutDetails() {
    const cartStr = localStorage.getItem("nhom7-cart");
    const cart = cartStr ? JSON.parse(cartStr) : [];

    if (cart.length === 0) {
        alert("Giỏ hàng của bạn đang trống! Đang quay lại trang chủ...");
        window.location.href = "nhom7index.html";
        return;
    }

    // Tính tổng tiền dựa trên giá và số lượng
    currentTotalAmount = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    // Cập nhật UI
    const totalElement = document.getElementById("checkout-total");
    const subtotalElement = document.getElementById("checkout-subtotal");
    
    if (totalElement) totalElement.innerText = currentTotalAmount.toLocaleString() + " VNĐ";
    if (subtotalElement) subtotalElement.innerText = currentTotalAmount.toLocaleString() + " VNĐ";
    
    // Hiển thị danh sách sản phẩm ra view (Cột phải)
    const checkoutItemsContainer = document.getElementById("checkout-items");
    if (checkoutItemsContainer) {
        checkoutItemsContainer.innerHTML = cart.map(item => `
            <div class="checkout-item">
                <div class="checkout-item-name">${item.name} (x${item.quantity})</div>
                <div class="checkout-item-price">${(item.price * item.quantity).toLocaleString()} VNĐ</div>
            </div>
        `).join('');
    }
}

// Xử lý áp dụng mã giảm giá
function setupVoucherLogic() {
    const applyVoucherBtn = document.getElementById("apply-voucher-btn");
    const voucherInput = document.getElementById("voucher-code");

    if (!applyVoucherBtn || !voucherInput) return;

    applyVoucherBtn.addEventListener("click", () => {
        const code = voucherInput.value.trim().toUpperCase();
        let discountPercent = 0;

        if (code === "SALE10") {
            discountPercent = 0.1;
            appliedVoucherId = 1; // Giả sử ID của SALE10 trong DB là 1
        } else if (code === "SALE20") {
            discountPercent = 0.2;
            appliedVoucherId = 2; // Giả sử ID của SALE20 trong DB là 2
        } else {
            alert("Mã giảm giá không hợp lệ!");
            return;
        }

        // Tính toán lại tiền
        const discountAmount = currentTotalAmount * discountPercent;
        const finalTotal = currentTotalAmount - discountAmount;
        
        // Cập nhật giao diện
        document.getElementById("checkout-total").innerText = finalTotal.toLocaleString() + " VNĐ";
        
        const discountRow = document.querySelector(".voucher-discount");
        const discountSpan = document.getElementById("checkout-discount");
        if (discountRow && discountSpan) {
            discountRow.style.display = "flex";
            discountSpan.innerText = "- " + discountAmount.toLocaleString() + " VNĐ";
        }

        // Gán lại tổng tiền hiện tại để gửi về DB
        currentTotalAmount = finalTotal; 
        alert(`Áp dụng mã ${code} thành công!`);
    });
}

// Xử lý submit form đặt hàng
function setupCheckoutForm() {
    const checkoutForm = document.getElementById("checkout-form");
    if (!checkoutForm) return;

    checkoutForm.addEventListener("submit", async (e) => {
        e.preventDefault();

        // 1. Kiểm tra xác thực User
        const userStr = localStorage.getItem("nhom7_user");
        if (!userStr) {
            alert("Vui lòng đăng nhập để tiếp tục thanh toán!");
            window.location.href = "nhom7login.html";
            return;
        }

        const user = JSON.parse(userStr);
        
        // 2. Lấy dữ liệu form
        const shippingAddress = document.getElementById("shipping-address").value.trim();
        const paymentMethod = document.getElementById("payment-method").value;

        if (!shippingAddress) {
            alert("Vui lòng nhập địa chỉ giao hàng!");
            return;
        }

        // 3. Chuẩn bị mảng OrderDetails từ Cart
        const cartStr = localStorage.getItem("nhom7-cart");
        const cart = cartStr ? JSON.parse(cartStr) : [];
        
        const orderDetailsList = cart.map(item => ({
            productId: item.id,
            quantity: item.quantity,
            price: item.price // Chú ý: DTO ở bước trước mình đặt là 'price', không phải 'unitPrice'
        }));

        // 4. Chuẩn bị Payload
        const orderPayload = {
            userId: user.id,
            totalAmount: currentTotalAmount,
            orderStatus: "PENDING",
            shippingAddress: shippingAddress,
            paymentMethod: paymentMethod,
            voucherId: appliedVoucherId,
            orderDetails: orderDetailsList
        };

        // 5. Bắn API lưu vào Database (Đã trỏ đúng đuôi /checkout)
        try {
            const response = await fetch(`${NHOM7_BASE_URL}/api/orders/checkout`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                // Đặt hàng thành công thì xóa giỏ hàng
                localStorage.removeItem("nhom7-cart"); 
                showSuccessOverlay(); 
            } else {
                alert("Có lỗi xảy ra khi đặt hàng. Vui lòng thử lại!");
            }
        } catch (error) {
            console.error("Lỗi đặt hàng:", error);
            alert("Không thể kết nối đến server!");
        }
    });
}

// Hiển thị Overlay thành công
function showSuccessOverlay() {
    const overlay = document.getElementById("success-overlay");
    if (overlay) {
        overlay.classList.remove("hidden"); // Bỏ class hidden đi để hiện
        
        // Chuyển hướng về trang chủ sau 3 giây
        setTimeout(() => {
            window.location.href = "nhom7index.html";
        }, 3000);
    } else {
        alert("Đặt hàng thành công!");
        window.location.href = "nhom7index.html";
    }
}