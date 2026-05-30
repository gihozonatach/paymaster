require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mysql = require('mysql2/promise');

const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

let pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function initDb() {
  const connection = await pool.getConnection();
  try {
    await connection.query('CREATE DATABASE IF NOT EXISTS epms');
    await connection.changeUser({ database: 'epms' });
    pool = mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: 'epms',
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
    });
    await connection.query(`
      CREATE TABLE IF NOT EXISTS departments (
        departmentCode VARCHAR(20) PRIMARY KEY,
        departmentName VARCHAR(100) NOT NULL
      )
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS employees (
        employeeNumber VARCHAR(20) PRIMARY KEY,
        firstName VARCHAR(100) NOT NULL,
        lastName VARCHAR(100) NOT NULL,
        address VARCHAR(255),
        position VARCHAR(100),
        telephone VARCHAR(30),
        gender VARCHAR(20),
        hiredDate DATE,
        departmentCode VARCHAR(20),
        FOREIGN KEY (departmentCode) REFERENCES departments(departmentCode)
      )
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        fullName VARCHAR(100) NOT NULL,
        createdAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    await connection.query(`
      CREATE TABLE IF NOT EXISTS salaries (
        id INT AUTO_INCREMENT PRIMARY KEY,
        employeeNumber VARCHAR(20) NOT NULL,
        departmentCode VARCHAR(20) NOT NULL,
        grossSalary DECIMAL(10,2) NOT NULL,
        totalDeduction DECIMAL(10,2) NOT NULL,
        netSalary DECIMAL(10,2) NOT NULL,
        monthOfPayment VARCHAR(20) NOT NULL,
        FOREIGN KEY (employeeNumber) REFERENCES employees(employeeNumber),
        FOREIGN KEY (departmentCode) REFERENCES departments(departmentCode)
      )
    `);
  } finally {
    connection.release();
  }
}

app.get('/api/health', (_req, res) => res.json({ status: 'ok' }));

app.post('/api/signup', async (req, res) => {
  try {
    const { email, password, fullName } = req.body;
    
    if (!email || !password || !fullName) {
      return res.status(400).json({ success: false, message: 'Email, password, and full name are required.' });
    }

    await pool.query('INSERT INTO users (email, password, fullName) VALUES (?, ?, ?)', [email, password, fullName]);
    res.status(201).json({ success: true, message: 'Account created successfully.', user: { email, fullName } });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Email already exists.' });
    }
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/employees', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM employees ORDER BY employeeNumber');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/employees', async (req, res) => {
  try {
    const { employeeNumber, firstName, lastName, address, position, telephone, gender, hiredDate, departmentCode } = req.body;
    await pool.query('INSERT INTO employees (employeeNumber, firstName, lastName, address, position, telephone, gender, hiredDate, departmentCode) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)', [employeeNumber, firstName, lastName, address, position, telephone, gender, hiredDate, departmentCode]);
    res.status(201).json({ success: true, message: 'Employee saved.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/departments', async (_req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM departments ORDER BY departmentCode');
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/departments', async (req, res) => {
  try {
    const { departmentCode, departmentName } = req.body;
    await pool.query('INSERT INTO departments (departmentCode, departmentName) VALUES (?, ?)', [departmentCode, departmentName]);
    res.status(201).json({ success: true, message: 'Department saved.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/salaries', async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.*, e.firstName, e.lastName, d.departmentName
      FROM salaries s
      JOIN employees e ON s.employeeNumber = e.employeeNumber
      JOIN departments d ON s.departmentCode = d.departmentCode
      ORDER BY s.id DESC
    `);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/salaries', async (req, res) => {
  try {
    const { employeeNumber, departmentCode, grossSalary, totalDeduction, netSalary, monthOfPayment } = req.body;
    await pool.query('INSERT INTO salaries (employeeNumber, departmentCode, grossSalary, totalDeduction, netSalary, monthOfPayment) VALUES (?, ?, ?, ?, ?, ?)', [employeeNumber, departmentCode, grossSalary, totalDeduction, netSalary, monthOfPayment]);
    res.status(201).json({ success: true, message: 'Salary saved.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/salaries/:id', async (req, res) => {
  try {
    const { grossSalary, totalDeduction, netSalary, monthOfPayment } = req.body;
    await pool.query('UPDATE salaries SET grossSalary=?, totalDeduction=?, netSalary=?, monthOfPayment=? WHERE id=?', [grossSalary, totalDeduction, netSalary, monthOfPayment, req.params.id]);
    res.json({ success: true, message: 'Salary updated.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/salaries/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM salaries WHERE id=?', [req.params.id]);
    res.json({ success: true, message: 'Salary deleted.' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/reports', async (_req, res) => {
  try {
    const [employees] = await pool.query('SELECT COUNT(*) AS total FROM employees');
    const [departments] = await pool.query('SELECT COUNT(*) AS total FROM departments');
    const [salaries] = await pool.query('SELECT COUNT(*) AS total FROM salaries');
    const [monthly] = await pool.query('SELECT monthOfPayment, SUM(netSalary) AS total FROM salaries GROUP BY monthOfPayment ORDER BY monthOfPayment');
    res.json({ employees: employees[0], departments: departments[0], salaries: salaries[0], monthly });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

initDb().then(() => {
  app.listen(port, () => console.log(`EPMS backend running on http://localhost:${port}`));
}).catch((error) => {
  console.error('Failed to initialize DB:', error);
  process.exit(1);
});
