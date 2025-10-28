// controllers/productController.js
const db = require('../config/db');

// --- 1. CREATE (Tambah Produk - POST /api/products) ---
exports.createProduct = async (req, res) => {
    // Ambil data dari body request 
    const { Product_code, Product_name, Price, Stock } = req.body; 
    
    // Validasi input
    if (!Product_code || !Product_name || Price === undefined || Stock === undefined) {
        return res.status(400).send({ message: "Semua kolom (Product_code, Product_name, Price, Stock) wajib diisi." });
    }

    try {
        const query = 'INSERT INTO produk (Product_code, Product_name, Price, Stock) VALUES (?, ?, ?, ?)';
        
        await db.execute(query, [Product_code, Product_name, Price, Stock]);
        
        res.status(201).send({ message: "Produk berhasil ditambahkan.", data: { Product_code, Product_name } });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).send({ message: "Kode produk sudah ada. Gunakan kode lain." });
        }
        console.error("Error creating produk:", error);
        res.status(500).send({ message: "Gagal menambahkan produk karena masalah server." });
    }
};

// --- 2. READ ALL (Daftar Produk - GET /api/products) ---
exports.getAllProducts = async (req, res) => {
    try {
        const [rows] = await db.execute('SELECT Id_product, Product_code, Product_name, Price, Stock FROM produk');
        res.status(200).json(rows);
    } catch (error) {
        console.error("Error fetching all produk:", error);
        res.status(500).send({ message: "Gagal mengambil data produk." });
    }
};

// --- 3. READ ONE (Detail Produk - GET /api/products/:productCode) ---
exports.getProductByCode = async (req, res) => {
    const { productCode } = req.params;
    
    try {
        const [rows] = await db.execute('SELECT * FROM produk WHERE Product_code = ?', [productCode]);
        
        if (rows.length === 0) {
            return res.status(404).send({ message: `Produk dengan kode ${productCode} tidak ditemukan.` });
        }
        
        res.status(200).json(rows[0]);
    } catch (error) {
        console.error("Error fetching produk by code:", error);
        res.status(500).send({ message: "Gagal mengambil detail produk." });
    }
};

// --- 4. UPDATE (Perbarui Produk - PUT /api/products/:productCode) ---
exports.updateProduct = async (req, res) => {
    const { productCode } = req.params;
    // Ambil data dari body request
    const { Product_name, Price, Stock } = req.body;
    
    // Logic untuk membangun query dinamis (SOLUSI untuk error 'undefined')
    const updateFields = [];
    const updateValues = [];

    if (Product_name !== undefined) {
        updateFields.push('Product_name = ?');
        updateValues.push(Product_name);
    }
    if (Price !== undefined) {
        updateFields.push('Price = ?');
        updateValues.push(Price);
    }
    if (Stock !== undefined) {
        updateFields.push('Stock = ?');
        updateValues.push(Stock);
    }
    
    // Validasi
    if (updateFields.length === 0) {
        return res.status(400).send({ message: "Setidaknya satu kolom (Product_name, Price, atau Stock) harus diisi untuk diperbarui." });
    }
    
    try {
        // Gabungkan field yang ada menjadi string query UPDATE
        const query = `UPDATE produk SET ${updateFields.join(', ')} WHERE Product_code = ?`;
        
        // Tambahkan Product_code ke akhir array values untuk klausa WHERE
        updateValues.push(productCode); 

        // Eksekusi query dengan array values dinamis
        const [result] = await db.execute(query, updateValues);

        if (result.affectedRows === 0) {
            return res.status(404).send({ message: `Produk dengan kode ${productCode} tidak ditemukan.` });
        }
        
        res.status(200).send({ message: "Produk berhasil diperbarui." });
    } catch (error) {
        console.error("Error updating produk:", error);
        res.status(500).send({ message: "Gagal memperbarui produk." });
    }
};

// --- 5. DELETE (Hapus Produk - DELETE /api/products/:productCode) ---
exports.deleteProduct = async (req, res) => {
    const { productCode } = req.params;
    
    try {
        const [result] = await db.execute('DELETE FROM produk WHERE Product_code = ?', [productCode]);
        
        if (result.affectedRows === 0) {
            return res.status(404).send({ message: `Produk dengan kode ${productCode} tidak ditemukan.` });
        }
        
        res.sendStatus(204); 
    } catch (error) {
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
             return res.status(409).send({ 
                 message: "Produk tidak dapat dihapus karena sudah tercatat dalam transaksi penjualan (Foreign Key Constraint)." 
             });
        }
        console.error("Error deleting produk:", error);
        res.status(500).send({ message: "Gagal menghapus produk." });
    }
};