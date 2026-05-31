// ============================================
//  SKINCARE PERFECT – LOGIN JS
// ============================================

// ── TOGGLE PASSWORD ──
function togglePassword() {
    const input      = document.getElementById("nhom7-password");
    const iconEye    = document.getElementById("icon-eye");
    const iconEyeOff = document.getElementById("icon-eye-off");

    if (input.type === "password") {
        input.type = "text";
        iconEye.style.display    = "none";
        iconEyeOff.style.display = "block";
    } else {
        input.type = "password";
        iconEye.style.display    = "block";
        iconEyeOff.style.display = "none";
    }
}

// ── ĐĂNG NHẬP THƯỜNG ──
async function nhom7Login() {
    const email    = document.getElementById("nhom7-email").value.trim();
    const password = document.getElementById("nhom7-password").value;

    if (!email || !password) {
        alert("Vui lòng nhập đầy đủ thông tin");
        return;
    }

    try {
        const response = await fetch(`${NHOM7_BASE_URL}/auth/login`, {
            method:  "POST",
            headers: { "Content-Type": "application/json" },
            body:    JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            nhom7SaveUserAndRedirect(data);
        } else {
            alert(data.message || "Đăng nhập thất bại");
        }
    } catch (err) {
        alert("Lỗi kết nối server");
        console.error(err);
    }
}

// ── ĐĂNG NHẬP GOOGLE ──
function nhom7LoginGoogle(btn) {
    btn.disabled    = true;
    btn.textContent = "Đang chuyển hướng...";
    window.location.href = `${NHOM7_BASE_URL}/oauth2/authorization/google`;
}

// ── ĐĂNG NHẬP FACEBOOK ──
function nhom7LoginFacebook(btn) {
    btn.disabled    = true;
    btn.textContent = "Đang chuyển hướng...";
    window.location.href = `${NHOM7_BASE_URL}/oauth2/authorization/facebook`;
}

// ── XỬ LÝ REDIRECT SAU OAUTH2 ──
// Spring redirect về /nhom7login.html?id=...&name=...&email=...&role=...
function nhom7HandleOAuth2Redirect() {
    const params = new URLSearchParams(window.location.search);
    const id     = params.get("id");
    const name   = params.get("name");
    const email  = params.get("email");
    const role   = params.get("role");

    // Không phải redirect từ OAuth2 thì bỏ qua
    if (!id || !role) return;

    const userData = {
        id:       id,
        fullName: name  || "User",
        email:    email || "",
        role:     role  || "USER"
    };

    nhom7SaveUserAndRedirect(userData);
}

// ── LƯU USER VÀO LOCALSTORAGE VÀ REDIRECT ──
function nhom7SaveUserAndRedirect(data) {
    localStorage.setItem("nhom7_user",     JSON.stringify(data));
    localStorage.setItem("nhom7_role",     data.role);
    localStorage.setItem("nhom7_username", data.fullName);

    if (data.role === "ADMIN") {
        window.location.href = "/nhom7admin.html";
    } else {
        window.location.href = "/";
    }
}

// ── INIT: kiểm tra OAuth2 redirect ngay khi load trang ──
nhom7HandleOAuth2Redirect();