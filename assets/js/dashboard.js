// Dashboard functionality
let currentUser = null;
let bicycles = [];
let sales = [];

// Initialize
auth.onAuthStateChanged((user) => {
    if (user) {
        currentUser = user;
        initializeEventListeners();
        loadDashboard();
        loadBicycles();
        loadSales();
        loadBills();
    } else {
        window.location.href = '../index.html';
    }
});

// Navigation
function showSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
}

// Logout
function logout() {
    auth.signOut().then(() => {
        window.location.href = '../index.html';
    });
}

// Initialize event listeners
function initializeEventListeners() {
    const bicycleForm = document.getElementById('bicycleForm');
    const saleForm = document.getElementById('saleForm');
    
    if (bicycleForm) {
        bicycleForm.addEventListener('submit', handleBicycleFormSubmit);
    }
    
    if (saleForm) {
        saleForm.addEventListener('submit', handleSaleFormSubmit);
    }

    const saleQuantityInput = document.getElementById('saleQuantity');
    if (saleQuantityInput) {
        saleQuantityInput.addEventListener('input', updateTotalPrice);
    }

    const discountInput = document.getElementById('discount');
    if (discountInput) {
        discountInput.addEventListener('input', updateTotalPrice);
    }
}

// Load dashboard data
async function loadDashboard() {
    const bicyclesSnapshot = await db.collection('bicycles').get();
    const salesSnapshot = await db.collection('sales').get();

    let totalStock = 0;
    let lowStock = 0;
    let totalSalesAmount = 0;

    bicyclesSnapshot.forEach(doc => {
        const data = doc.data();
        totalStock += data.quantity;
        if (data.quantity < 5) lowStock++;
    });

    salesSnapshot.forEach(doc => {
        totalSalesAmount += doc.data().totalPrice;
    });

    document.getElementById('totalBicycles').textContent = bicyclesSnapshot.size;
    document.getElementById('totalStock').textContent = totalStock;
    document.getElementById('totalSales').textContent = `$${totalSalesAmount.toFixed(2)}`;
    document.getElementById('lowStock').textContent = lowStock;
}

// Load bicycles
async function loadBicycles() {
    const snapshot = await db.collection('bicycles').get();
    bicycles = [];
    document.getElementById('bicycleTableBody').innerHTML = '';
    document.getElementById('bicycleSelect').innerHTML = '<option value="">Select Bicycle</option>';

    snapshot.forEach(doc => {
        const data = doc.data();
        data.id = doc.id;
        bicycles.push(data);

        // Add to table
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${data.name}</td>
            <td>${data.brand}</td>
            <td>${data.category}</td>
            <td>$${data.sellingPrice.toFixed(2)}</td>
            <td><strong>${data.quantity}</strong></td>
            <td>${data.warranty || 0} months</td>
            <td>
                <button onclick="editBicycle('${doc.id}')">✏️ Edit</button>
                <button onclick="deleteBicycle('${doc.id}')" style="background: var(--danger-color);">🗑️ Delete</button>
            </td>
        `;
        document.getElementById('bicycleTableBody').appendChild(row);

        // Add to sales select
        const option = document.createElement('option');
        option.value = doc.id;
        option.textContent = `${data.name} (${data.quantity} in stock)`;
        document.getElementById('bicycleSelect').appendChild(option);
    });
}

// Load sales
async function loadSales() {
    const snapshot = await db.collection('sales').orderBy('date', 'desc').get();
    sales = [];
    document.getElementById('salesTableBody').innerHTML = '';
    let totalAmount = 0;

    snapshot.forEach(doc => {
        const data = doc.data();
        sales.push(data);
        totalAmount += data.totalPrice;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(data.date).toLocaleDateString()}</td>
            <td>${data.bicycleName}</td>
            <td>${data.quantity}</td>
            <td>$${data.totalPrice}</td>
        `;
        document.getElementById('salesTableBody').appendChild(row);
    });

    document.getElementById('totalSalesAmount').textContent = totalAmount.toFixed(2);
}

// Search bicycles
function searchBicycles() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const filteredBicycles = bicycles.filter(bike =>
        bike.name.toLowerCase().includes(searchTerm) ||
        bike.brand.toLowerCase().includes(searchTerm)
    );

    document.getElementById('bicycleTableBody').innerHTML = '';
    filteredBicycles.forEach(bike => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${bike.name}</td>
            <td>${bike.brand}</td>
            <td>${bike.category}</td>
            <td>$${bike.sellingPrice.toFixed(2)}</td>
            <td><strong>${bike.quantity}</strong></td>
            <td>${bike.warranty || 0} months</td>
            <td>
                <button onclick="editBicycle('${bike.id}')">✏️ Edit</button>
                <button onclick="deleteBicycle('${bike.id}')" style="background: var(--danger-color);">🗑️ Delete</button>
            </td>
        `;
        document.getElementById('bicycleTableBody').appendChild(row);
    });
}

// Modal functions
function openAddModal() {
    document.getElementById('modalTitle').textContent = 'Add New Bicycle';
    document.getElementById('bicycleForm').reset();
    document.getElementById('bicycleId').value = '';
    document.getElementById('bicycleModal').style.display = 'block';
}

function closeModal() {
    document.getElementById('bicycleModal').style.display = 'none';
}

function closeBillModal() {
    document.getElementById('billModal').style.display = 'none';
}

// Edit bicycle
function editBicycle(id) {
    const bike = bicycles.find(b => b.id === id);
    if (bike) {
        document.getElementById('bicycleId').value = id;
        document.getElementById('bicycleName').value = bike.name;
        document.getElementById('brand').value = bike.brand;
        document.getElementById('model').value = bike.model;
        document.getElementById('category').value = bike.category;
        document.getElementById('costPrice').value = bike.costPrice;
        document.getElementById('sellingPrice').value = bike.sellingPrice;
        document.getElementById('quantity').value = bike.quantity;
        document.getElementById('warranty').value = bike.warranty || 0;
        document.getElementById('modalTitle').textContent = 'Edit Bicycle';
        document.getElementById('bicycleModal').style.display = 'block';
    }
}

// Delete bicycle
async function deleteBicycle(id) {
    if (confirm('Are you sure you want to delete this bicycle?')) {
        await db.collection('bicycles').doc(id).delete();
        loadBicycles();
        loadDashboard();
    }
}

// Handle bicycle form
async function handleBicycleFormSubmit(e) {
    e.preventDefault();

    const id = document.getElementById('bicycleId').value;
    const name = document.getElementById('bicycleName').value;
    const brand = document.getElementById('brand').value;
    const model = document.getElementById('model').value;
    const category = document.getElementById('category').value;
    const costPrice = parseFloat(document.getElementById('costPrice').value);
    const sellingPrice = parseFloat(document.getElementById('sellingPrice').value);
    const quantity = parseInt(document.getElementById('quantity').value);
    const warranty = parseInt(document.getElementById('warranty').value) || 0;

    try {
        const bicycleData = {
            name,
            brand,
            model,
            category,
            costPrice,
            sellingPrice,
            quantity,
            warranty
        };

        if (id) {
            await db.collection('bicycles').doc(id).update(bicycleData);
        } else {
            await db.collection('bicycles').add(bicycleData);
        }

        closeModal();
        loadBicycles();
        loadDashboard();
        alert('Bicycle saved successfully!');
    } catch (error) {
        console.error('Error saving bicycle:', error);
        alert('Error saving bicycle: ' + error.message);
    }
}

// Handle sale form
async function handleSaleFormSubmit(e) {
    e.preventDefault();

    const bicycleId = document.getElementById('bicycleSelect').value;
    const quantity = parseInt(document.getElementById('saleQuantity').value);
    const discount = parseFloat(document.getElementById('discount').value) || 0;

    const bike = bicycles.find(b => b.id === bicycleId);
    if (!bike || bike.quantity < quantity) {
        alert('Insufficient stock!');
        return;
    }

    try {
        const subtotalPrice = bike.sellingPrice * quantity;
        const discountAmount = (subtotalPrice * discount) / 100;
        const totalPrice = subtotalPrice - discountAmount;

        // Create sale record
        await db.collection('sales').add({
            saleId: Date.now().toString(),
            bicycleId,
            bicycleName: bike.name,
            quantity,
            subtotalPrice,
            discount,
            discountAmount,
            totalPrice,
            date: new Date()
        });

        // Update stock
        await db.collection('bicycles').doc(bicycleId).update({
            quantity: bike.quantity - quantity
        });

        document.getElementById('saleForm').reset();
        document.getElementById('totalPrice').textContent = '0.00';
        document.getElementById('subtotalPrice').textContent = '0.00';
        document.getElementById('discountAmount').textContent = '0.00';
        loadBicycles();
        loadSales();
        loadDashboard();
        alert('Sale completed successfully!');
    } catch (error) {
        console.error('Error processing sale:', error);
        alert('Error processing sale: ' + error.message);
    }
}

// Update total price on quantity change
function updateTotalPrice() {
    const bicycleId = document.getElementById('bicycleSelect').value;
    const quantity = parseInt(document.getElementById('saleQuantity').value) || 0;
    const discount = parseFloat(document.getElementById('discount').value) || 0;
    const bike = bicycles.find(b => b.id === bicycleId);
    
    if (bike) {
        const subtotal = bike.sellingPrice * quantity;
        const discountAmount = (subtotal * discount) / 100;
        const total = subtotal - discountAmount;
        
        document.getElementById('subtotalPrice').textContent = subtotal.toFixed(2);
        document.getElementById('discountAmount').textContent = discountAmount.toFixed(2);
        document.getElementById('totalPrice').textContent = total.toFixed(2);
    }
}

// Filter sales
function filterSales() {
    const filterDate = document.getElementById('filterDate').value;
    if (!filterDate) {
        loadSales();
        return;
    }

    const filteredSales = sales.filter(sale =>
        new Date(sale.date.toDate()).toISOString().split('T')[0] === filterDate
    );

    document.getElementById('salesTableBody').innerHTML = '';
    let totalAmount = 0;

    filteredSales.forEach(sale => {
        totalAmount += sale.totalPrice;
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${new Date(sale.date.toDate()).toLocaleDateString()}</td>
            <td>${sale.bicycleName}</td>
            <td>${sale.quantity}</td>
            <td>$${sale.totalPrice}</td>
        `;
        document.getElementById('salesTableBody').appendChild(row);
    });

    document.getElementById('totalSalesAmount').textContent = totalAmount.toFixed(2);
}