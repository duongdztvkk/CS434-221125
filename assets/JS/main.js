// ========== DỮ LIỆU DEMO ==========

// Người dùng
const usersData = [
  { id: 1, name: "Nguyễn Văn A", email: "a.nguyen@dtu.edu.vn", role: "Admin",     status: "Hoạt động", createdAt: "2024-10-10" },
  { id: 2, name: "Trần Thị B",   email: "b.tran@dtu.edu.vn",   role: "Nhân viên", status: "Hoạt động", createdAt: "2024-10-05" },
  { id: 3, name: "Lê Văn C",     email: "c.le@dtu.edu.vn",     role: "Sinh viên", status: "Khóa",      createdAt: "2024-10-01" },
  { id: 4, name: "Phạm Thị D",   email: "d.pham@dtu.edu.vn",   role: "Sinh viên", status: "Hoạt động", createdAt: "2024-09-20" }
];

// Bài viết / sản phẩm
const postsData = [
  { id: 1, title: "Áo thun basic DTU",  sku: "AT-DTU-001", category: "Áo thun",   price: 199000, stock: 120, status: "Đang bán", createdAt: "2024-10-19" },
  { id: 2, title: "Quần jean slimfit",  sku: "QJ-202",     category: "Quần jean", price: 499000, stock: 45,  status: "Đang bán", createdAt: "2024-10-18" },
  { id: 3, title: "Váy midi hoa",       sku: "VM-115",     category: "Váy",       price: 389000, stock: 32,  status: "Đang bán", createdAt: "2024-10-17" },
  { id: 4, title: "Áo sơ mi kẻ caro",   sku: "ASM-302",    category: "Sơ mi",     price: 279000, stock: 0,   status: "Hết hàng", createdAt: "2024-10-15" },
  { id: 5, title: "Áo khoác denim",     sku: "AKD-501",    category: "Áo khoác",  price: 699000, stock: 18,  status: "Ẩn",       createdAt: "2024-10-14" }
];

// ========== ENTRY POINT ==========
document.addEventListener("DOMContentLoaded", () => {
  const page = document.body.dataset.page;
  if (page === "users") initUsersPage();
  if (page === "posts") initPostsPage();
});

// ========== USERS PAGE ==========
function initUsersPage() {
  let state = { data: usersData, filtered: usersData.slice(), page: 1, pageSize: 5 };
  const $ = (id) => document.getElementById(id);

  const searchInput   = $("userSearch");
  const roleFilter    = $("userRoleFilter");
  const statusFilter  = $("userStatusFilter");
  const sortSelect    = $("userSort");
  const clearBtn      = $("userClearFilter");
  const tbody         = $("userTableBody");
  const pageInfo      = $("userPageInfo");
  const prevBtn       = $("userPrevPage");
  const nextBtn       = $("userNextPage");
  const badge         = $("userCountBadge");

  function applyFilters() {
    const search = searchInput.value.trim().toLowerCase();
    const role   = roleFilter.value;
    const status = statusFilter.value;
    const sort   = sortSelect.value;

    state.filtered = state.data.filter((u) => {
      const matchSearch =
        !search ||
        u.name.toLowerCase().includes(search) ||
        u.email.toLowerCase().includes(search);
      const matchRole   = role === "all" || u.role === role;
      const matchStatus = status === "all" || u.status === status;
      return matchSearch && matchRole && matchStatus;
    });

    state.filtered.sort((a, b) => {
      const da = new Date(a.createdAt);
      const db = new Date(b.createdAt);
      return sort === "newest" ? db - da : da - db;
    });

    state.page = 1;
    renderTable();
  }

  function renderTable() {
    tbody.innerHTML = "";
    const total      = state.filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * state.pageSize;
    const rows  = state.filtered.slice(start, start + state.pageSize);

    rows.forEach((u, idx) => {
      const tr = document.createElement("tr");
      const statusClass = u.status === "Hoạt động" ? "status-ok" : "status-muted";

      tr.innerHTML = `
        <td>${start + idx + 1}</td>
        <td>${u.name}</td>
        <td>${u.email}</td>
        <td>${u.role}</td>
        <td><span class="status-pill ${statusClass}">${u.status}</span></td>
        <td>${formatDate(u.createdAt)}</td>
        <td>
          <div class="actions">
            <button class="btn btn-sm btn-ghost" data-view-user="${u.id}">👁️</button>
            <button class="btn btn-sm btn-ghost">✏️</button>
            <button class="btn btn-sm btn-ghost">🗑️</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    pageInfo.textContent = `Trang ${state.page} / ${Math.max(1, Math.ceil(total / state.pageSize))}`;
    badge.textContent    = `${total} người dùng`;

    prevBtn.disabled = state.page === 1;
    nextBtn.disabled = state.page >= Math.ceil(total / state.pageSize);

    // nút xem chi tiết
    tbody.querySelectorAll("[data-view-user]").forEach((btn) => {
      btn.addEventListener("click", () => {const id   = Number(btn.dataset.viewUser);
        const user = state.data.find((u) => u.id === id);
        if (user) openUserModal(user);
      });
    });
  }

  function openUserModal(user) {
    const modal = document.getElementById("userModal");
    const title = document.getElementById("userModalTitle");
    const body  = document.getElementById("userModalBody");

    title.textContent = user.name;
    body.innerHTML = `
      <p><strong>Email:</strong> ${user.email}</p>
      <p><strong>Vai trò:</strong> ${user.role}</p>
      <p><strong>Trạng thái:</strong> ${user.status}</p>
      <p><strong>Ngày tạo:</strong> ${formatDate(user.createdAt)}</p>
    `;
    modal.classList.add("show");

    modal.querySelectorAll("[data-close-user-modal]").forEach((btn) => {
      btn.onclick = () => modal.classList.remove("show");
    });
    modal.onclick = (e) => {
      if (e.target === modal) modal.classList.remove("show");
    };
  }

  // events
  searchInput.addEventListener("input", debounce(applyFilters, 300));
  roleFilter.addEventListener("change", applyFilters);
  statusFilter.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  clearBtn.addEventListener("click", () => {
    searchInput.value  = "";
    roleFilter.value   = "all";
    statusFilter.value = "all";
    sortSelect.value   = "newest";
    applyFilters();
  });

  prevBtn.addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      renderTable();
    }
  });

  nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(state.filtered.length / state.pageSize) || 1;
    if (state.page < totalPages) {
      state.page++;
      renderTable();
    }
  });

  applyFilters();
}
// ========== POSTS PAGE ==========
function initPostsPage() {
  let state = { data: postsData, filtered: postsData.slice(), page: 1, pageSize: 5 };
  const $ = (id) => document.getElementById(id);

  const searchInput = $("postSearch");
  const catFilter   = $("postCategoryFilter");
  const statusFilter= $("postStatusFilter");
  const sortSelect  = $("postSort");
  const clearBtn    = $("postClearFilter");
  const tbody       = $("postTableBody");
  const pageInfo    = $("postPageInfo");
  const prevBtn     = $("postPrevPage");
  const nextBtn     = $("postNextPage");
  const badge       = $("postCountBadge");

  function applyFilters() {
    const search = searchInput.value.trim().toLowerCase();
    const cat    = catFilter.value;
    const status = statusFilter.value;
    const sort   = sortSelect.value;

    state.filtered = state.data.filter((p) => {
      const matchSearch =
        !search ||
        p.title.toLowerCase().includes(search) ||
        p.sku.toLowerCase().includes(search);
      const matchCat    = cat === "all" || p.category === cat;
      const matchStatus = status === "all" || p.status === status;
      return matchSearch && matchCat && matchStatus;
    });

    state.filtered.sort((a, b) => {
      const da = new Date(a.createdAt);
      const db = new Date(b.createdAt);
      return sort === "newest" ? db - da : da - db;
    });

    state.page = 1;
    renderTable();
  }

  function renderTable() {
    tbody.innerHTML = "";
    const total      = state.filtered.length;
    const totalPages = Math.max(1, Math.ceil(total / state.pageSize));
    if (state.page > totalPages) state.page = totalPages;

    const start = (state.page - 1) * state.pageSize;
    const rows  = state.filtered.slice(start, start + state.pageSize);

    rows.forEach((p, idx) => {
      const tr = document.createElement("tr");

      let statusClass = "status-ok";
      if (p.status === "Hết hàng") statusClass = "status-warn";
      if (p.status === "Ẩn")       statusClass = "status-muted";

      tr.innerHTML = `
        <td>${start + idx + 1}</td>
        <td><span class="helper">img</span></td>
        <td>${p.title}</td>
        <td>${p.sku}</td>
        <td>${p.category}</td>
        <td>${p.price.toLocaleString("vi-VN")}</td>
        <td>${p.stock}</td>
        <td><span class="status-pill ${statusClass}">${p.status}</span></td>
        <td>${formatDate(p.createdAt)}</td>
        <td>
          <div class="actions">
            <button class="btn btn-sm btn-ghost" data-view-post="${p.id}">👁️</button>
            <button class="btn btn-sm btn-ghost">✏️</button>
            <button class="btn btn-sm btn-ghost">🗑️</button>
          </div>
        </td>
      `;
      tbody.appendChild(tr);
    });

    pageInfo.textContent = `Trang ${state.page} / ${Math.max(1, Math.ceil(total / state.pageSize))}`;
    badge.textContent    = `${total} bài viết`;

    prevBtn.disabled = state.page === 1;nextBtn.disabled = state.page >= Math.ceil(total / state.pageSize);

    tbody.querySelectorAll("[data-view-post]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id   = Number(btn.dataset.viewPost);
        const post = state.data.find((p) => p.id === id);
        if (post) openPostModal(post);
      });
    });
  }

  function openPostModal(post) {
    const modal = document.getElementById("postModal");
    const title = document.getElementById("postModalTitle");
    const body  = document.getElementById("postModalBody");

    title.textContent = post.title;
    body.innerHTML = `
      <p><strong>SKU:</strong> ${post.sku}</p>
      <p><strong>Danh mục:</strong> ${post.category}</p>
      <p><strong>Giá:</strong> ${post.price.toLocaleString("vi-VN")} đ</p>
      <p><strong>Tồn kho:</strong> ${post.stock}</p>
      <p><strong>Trạng thái:</strong> ${post.status}</p>
      <p><strong>Ngày tạo:</strong> ${formatDate(post.createdAt)}</p>
    `;
    modal.classList.add("show");

    modal.querySelectorAll("[data-close-post-modal]").forEach((btn) => {
      btn.onclick = () => modal.classList.remove("show");
    });
    modal.onclick = (e) => {
      if (e.target === modal) modal.classList.remove("show");
    };
  }

  // events
  searchInput.addEventListener("input", debounce(applyFilters, 300));
  catFilter.addEventListener("change", applyFilters);
  statusFilter.addEventListener("change", applyFilters);
  sortSelect.addEventListener("change", applyFilters);

  clearBtn.addEventListener("click", () => {
    searchInput.value     = "";
    catFilter.value       = "all";
    statusFilter.value    = "all";
    sortSelect.value      = "newest";
    applyFilters();
  });

  prevBtn.addEventListener("click", () => {
    if (state.page > 1) {
      state.page--;
      renderTable();
    }
  });

  nextBtn.addEventListener("click", () => {
    const totalPages = Math.ceil(state.filtered.length / state.pageSize) || 1;
    if (state.page < totalPages) {
      state.page++;
      renderTable();
    }
  });

  applyFilters();
}

// ========== COMMON HELPERS ==========
function formatDate(str) {
  const d = new Date(str);
  if (Number.isNaN(d.getTime())) return str;
  return d.toLocaleDateString("vi-VN");
}

function debounce(fn, delay) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn.apply(null, args), delay);
  };
}


