const mysql = require('mysql2');

const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'login_db',
    port: 3306
});

db.connect((err) => {
    if (err) {
        console.log('Database Connection Failed:', err.message);
        return;
    }

    console.log('MySQL Connected Successfully!');
});

module.exports = db;
