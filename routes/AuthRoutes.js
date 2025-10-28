// routes/authRoutes.js
const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

// Route POST /api/auth/login
router.post('/login', (req, res) => {
    //  kredensial dari request body
    const { username, password } = req.body;

    // 2. Logic Otentikasi
    if (username === 'admin' && password === 'password123') { 
        
        // Kredensial Benar: Token JWT
        const token = jwt.sign(
            { username: username }, 
            process.env.JWT_SECRET, // Menggunakan JWT_SECRET dari .env
            { expiresIn: '1h' }     
        );
        
        return res.json({ token, message: "Login berhasil. Token siap digunakan." });
    } else {
        // Kredensial Salah
        return res.status(401).json({ message: 'Otentikasi gagal. Username atau password salah.' });
    }
});

module.exports = router;