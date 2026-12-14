
const db = require('../config/db');
const bcrypt = require('bcrypt');

// =====================================
// REGISTER USER
// =====================================
exports.register = async (req, res) => {
    try {
        const {
            username,
            password,
            firstname,
            lastname,
            address
        } = req.body || {};

        // Validate required fields
        if (
            !username || !password ||
            !firstname || !lastname || !address
        ) {
            return res.status(400).json({
                success: false,
                message: 'All fields are required.'
            });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const sql = `
            INSERT INTO userlogins
            (
                username,
                password,
                firstname,
                lastname,
                address,
                createdat,
                updatedat
            )
            VALUES (?, ?, ?, ?, ?, NOW(), NOW())
        `;

        db.query(
            sql,
            [
                username.trim(),
                hashedPassword,
                firstname.trim(),
                lastname.trim(),
                address.trim()
            ],
            (err, result) => {

                if (err) {
                    console.error('REGISTER MYSQL ERROR:', err);

                    if (err.code === 'ER_DUP_ENTRY') {
                        return res.status(409).json({
                            success: false,
                            message: 'Username already exists.'
                        });
                    }

                    return res.status(500).json({
                        success: false,
                        message: 'Registration failed.',
                        error: err.message,
                        code: err.code
                    });
                }

                return res.status(201).json({
                    success: true,
                    message: 'Registration successful!',
                    userId: result.insertId
                });
            }
        );

    } catch (error) {
        console.error('REGISTER ERROR:', error);

        return res.status(500).json({
            success: false,
            message: 'Registration failed.',
            error: error.message
        });
    }
};


// =====================================
// LOGIN USER
// =====================================
exports.login = (req, res) => {

    const { username, password } = req.body || {};

    // Validate fields
    if (!username || !password) {
        return res.status(400).json({
            success: false,
            message: 'Username and password are required.'
        });
    }

    const sql = `
        SELECT
            id,
            username,
            password,
            firstname,
            lastname,
            address,
            createdat,
            updatedat
        FROM userlogins
        WHERE username = ?
    `;

    db.query(sql, [username.trim()], async (err, results) => {

        if (err) {
            console.error('LOGIN MYSQL ERROR:', err);

            return res.status(500).json({
                success: false,
                message: 'Database error.',
                error: err.message
            });
        }

        // Check username
        if (results.length === 0) {
            return res.status(401).json({
                success: false,
                message: 'Invalid username or password.'
            });
        }

        try {
            const user = results[0];

            // Compare password
            const validPassword = await bcrypt.compare(
                password,
                user.password
            );

            if (!validPassword) {
                return res.status(401).json({
                    success: false,
                    message: 'Invalid username or password.'
                });
            }

            return res.status(200).json({
                success: true,
                message: 'Login successful!',
                user: {
                    id: user.id,
                    username: user.username,
                    firstname: user.firstname,
                    lastname: user.lastname,
                    address: user.address,
                    createdat: user.createdat,
                    updatedat: user.updatedat
                }
            });

        } catch (error) {
            console.error('LOGIN ERROR:', error);

            return res.status(500).json({
                success: false,
                message: 'Login failed.'
            });
        }
    });
};
