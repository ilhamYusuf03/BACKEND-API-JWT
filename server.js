// server.js
const express = require('express');
const jwt = require('jsonwebtoken');
require('dotenv').config();

// Import Koneksi DB dan Routes
const db = require('./config/db'); 
const productRoutes = require('./routes/ProductRoutes');

const app = express();
const port = process.env.PORT || 3000;

// Middleware Global
// Digunakan untuk membaca body request dalam format JSON
app.use(express.json()); 

// --- ENDPOINT LOGIN (Simulasi User: 'admin'/'password123') ---
// Dalam kasus nyata, Anda harus memverifikasi password dengan bcrypt
app.post('/api/auth/login', async (req, res) => {
    const { username, password } = req.body;
    
    // Simulasi verifikasi user di database:
    if (username === 'admin' && password === 'password123') {
        
        // Payload yang akan dimasukkan ke dalam JWT
        const userPayload = { 
            id: 1, 
            username: username
        };

        // Membuat Token JWT yang berlaku selama 1 jam
        const token = jwt.sign(
            userPayload, 
            process.env.JWT_SECRET, 
            { expiresIn: '1h' } 
        );
        
        return res.json({
            message: 'Login berhasil. Gunakan token ini untuk mengakses endpoint produk.',
            token: token
        });

    } else {
        res.status(401).send({ message: 'Otentikasi gagal. Username atau password salah.' });
    }
});
// ------------------------------------------

// ROUTE Produk (semua endpoint di sini akan melalui otentikasi JWT)
app.use('/api/products', productRoutes);

// Jalankan Server
app.listen(port, () => {
    console.log(`Server berjalan di http://localhost:${port}`);
    // Cek koneksi DB saat server dimulai
    db.getConnection()
      .then(conn => {
          console.log("Database connected successfully!");
          conn.release();
      })
      .catch(err => {
          console.error("Gagal koneksi ke database. Pastikan MySQL berjalan:", err.message);
      });
});