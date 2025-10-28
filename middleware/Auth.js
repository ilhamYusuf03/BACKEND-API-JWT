// middleware/auth.js
const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticateJWT = (req, res, next) => {
    // Header Authorization
    const authHeader = req.headers.authorization;

    if (authHeader) {
        // Format Header: Bearer <token>
        const token = authHeader.split(' ')[1]; 

        // Verifikasi Token
        jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
            if (err) {
                // Token tidak valid 
                return res.sendStatus(403); // 403 Forbidden
            }
            
            // Token valid. Simpan payload
            req.user = user; 
            next(); // Lanjutkan ke fungsi Controller
        });
    } else {
        // Header Authorization tidak ada
        res.sendStatus(401); // 401 Unauthorized
    }
};

module.exports = authenticateJWT;