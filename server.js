const express = require('express');
const cors = require('cors');
const multer = require ('multer');
const bodyParser = require('body-parser');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Pool } = require('pg');

const app = express();
const port = 3000;


const JWT_SECRET = 'andrew123';

app.use(bodyParser.json({ limit: '200mb' }));
app.use(bodyParser.urlencoded({ limit: '200mb', extended: true }));

// Middleware
app.use(cors());
const upload = multer({ dest: '/images' });
const fs = require('fs');
app.use(bodyParser.json());

// PostgreSQL connection
const pool = new Pool({
  user: 'capstone',
  host: 'localhost',
  database: 'capstone',
  password: 'capstone',
  port: 5432,
});

// const pool = new Pool({
//   user: 'postgres',
//   host: 'localhost',
//   database: 'capstone',
//   password: 'andrew123',
//   port: 5432,
// });


//HTTP REQUEST FOR LOGIN

function authenticate(req, res, next) {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'No token provided' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded; // <-- user_id now available here
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Invalid token' });
  }
}

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body;

  try {
    // Fetch user details and permission name
    const result = await pool.query(
      `
      SELECT 
        u.*, 
        p.permission_name
      FROM "user" u
      JOIN permission p ON u.permission_id = p.permission_id
      WHERE u.username = $1
and u.soft_delete = FALSE
      `,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    const user = result.rows[0];

    // Compare provided password with hashed password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ error: 'Invalid username or password' });
    }

    // Create JWT token
    const token = jwt.sign(
      {
        user_id: user.user_id,
        username: user.username,
        permission: user.permission_name,
      },
      JWT_SECRET,
      { expiresIn: '2h' }
    );

    // Send permission_name in the user object
    res.json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        permission: user.permission_name, 
        first_name: user.first_name,
        last_name: user.last_name,
        address: user.address,
        senior_citizen: user.senior_citizen,
        senior_application_pending: user.senior_application_pending
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

// HTTP Requests for Sign-Up

// Signup route
app.post('/api/auth/signup', async (req, res) => {
  const {
    first_name,
    last_name,
    username,
    password,
    phone_number,
    address
  } = req.body;

  //  Validate required fields
  if (!first_name || !last_name || !username || !password || !phone_number) {
    return res.status(400).json({ error: 'All fields except address are required' });
  }

  try {
    //  Check if username or phone already exists
    const existingUser = await pool.query(
      'SELECT * FROM "user" WHERE username = $1 OR phone_number = $2',
      [username, phone_number]
    );

    if (existingUser.rows.length > 0) {
      return res.status(409).json({ error: 'Username or phone number already exists' });
    }

    //  Hash password
    const bcrypt = require('bcryptjs');
    const hashedPassword = await bcrypt.hash(password, 10);

    //  Insert user into DB with permission_id = 2
    await pool.query(
      `INSERT INTO "user" 
        (first_name, last_name, username, password, phone_number, address, permission_id)
      VALUES ($1, $2, $3, $4, $5, $6, 2)`, // hardcoded permission_id = 2
      [
        first_name,
        last_name,
        username,
        hashedPassword,
        phone_number,
        address || null
      ]
    );

    res.status(201).json({ message: 'User registered successfully' });
  } catch (err) {
    console.error('❌ Signup error:', err);
    res.status(500).json({ error: 'Server error' });
  }
});




// HTTP Requests for Products (MENU PAGE)
let products = [];

// app.get('/api/products', async (req, res) => {
//   try {
//     const result = await pool.query('SELECT * FROM products WHERE soft_delete = FALSE AND is_special_promo = FALSE');

//     const products = result.rows.map(row => ({
//       ...row,
//       image: row.image ? row.image.toString('base64') : null
//     }));

//     res.json(products);
//   } catch (error) {
//     console.error('Error fetching products:', error);
//     res.status(500).json({ error: 'Failed to fetch products' });
//   }
// });
app.get('/api/products', async (req, res) => {
  try {
    const { category_id } = req.query;

    let query;
    let params = [];

    if (category_id) {
      // 🔹 Filter by category if a category_id is provided
      query = `
        SELECT *
        FROM products
        WHERE is_special_promo = FALSE
          AND category_id = $1
      `;
      params = [category_id];
    } else {
      // 🔹 Otherwise return all active products
      query = `
        SELECT *
        FROM products
        WHERE is_special_promo = FALSE
      `;
    }

    const result = await pool.query(query, params);

    const products = result.rows.map(row => ({
      ...row,
      image: row.image ? row.image.toString('base64') : null
    }));

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

//======== ENDPOINT FOR ARCHIVED ITEMS ========
app.get('/api/products/archive', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products WHERE soft_delete = TRUE');

    const products = result.rows.map(row => ({
      ...row,
      image: row.image ? row.image.toString('base64') : null
    }));

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.put('/api/products/retrieve/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      'UPDATE products SET soft_delete = false WHERE product_id = $1',
      [id]
    );
    res.json({ message: 'Product retrieved!' });
  } catch (error) {
    console.error('Error completing archive:', error);
    res.status(500).json({ error: 'Failed to complete archive' });
  }
});


app.get('/api/inventory/archive', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM inventory WHERE soft_delete = TRUE');
    res.json(result.rows);  
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.put('/api/inventory/retrieve/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      'UPDATE inventory SET soft_delete = false WHERE id = $1',
      [id]
    );
    res.json({ message: 'inventory retrieved!' });
  } catch (error) {
    console.error('Error completing archive:', error);
    res.status(500).json({ error: 'Failed to complete archive' });
  }
});




app.get('/api/add-ons/archive', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ao.add_on_id, 
        ao.name, 
        ao.price, 
        ao.category_id,
        ao.soft_delete,
        c.category_name AS category_name
      FROM add_ons ao
      JOIN add_on_categories c ON ao.category_id = c.category_id
      WHERE ao.soft_delete = TRUE
      ORDER BY ao.add_on_id ASC
    `);

    res.json(result.rows);  
  } catch (error) {
    console.error('Error fetching archive add-ons:', error);
    res.status(500).json({ error: 'Failed to fetch archive add-ons' });
  }
});

app.put('/api/add-ons/retrieve/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      'UPDATE add_ons SET soft_delete = false WHERE add_on_id = $1',
      [id]
    );
    res.json({ message: 'Add-ons retrieved!' });
  } catch (error) {
    console.error('Error completing archive:', error);
    res.status(500).json({ error: 'Failed to complete archive' });
  }
});
//========================================

app.get('/api/products/paginated', async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 5;
    const offset = (page - 1) * limit;

    // Get paginated results
    const result = await pool.query(
      'SELECT * FROM products WHERE soft_delete = false LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    // Get total count with same filter
    const totalResult = await pool.query(
      'SELECT COUNT(*) FROM products WHERE soft_delete = FALSE'
    );
    const total = parseInt(totalResult.rows[0].count, 10);

    // Build response
    const products = result.rows.map(row => ({
      ...row,
      image: row.image ? row.image.toString('base64') : null
    }));

    res.json({
      data: products,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    });

  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});


app.get('/api/products/special_promo', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM products WHERE is_special_promo = TRUE');

    const products = result.rows.map(row => ({
      ...row,
      image: row.image ? row.image.toString('base64') : null
    }));

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});


app.post('/api/products', upload.single('image'), async (req, res) => {
  const { product_name, description, price, category_id } = req.body;

  if (!product_name || !description) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  const imageFilePath = req.file?.path;

  let imageBuffer = null;
  if (imageFilePath) {
    imageBuffer = fs.readFileSync(imageFilePath);
  }

  try {
    const result = await pool.query(
      'INSERT INTO products (product_name, description, price, category_id, image) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [product_name, description, price, category_id, imageBuffer]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error inserting product:', error);
    res.status(500).json({ error: 'Failed to insert product' });
  } finally {
    if (imageFilePath) {
      fs.unlinkSync(imageFilePath); // Remove temp file
    }
  }
});


app.put('/api/products/:id', upload.single('image'), async (req, res) => {
  const { product_name, description, price, category_id, is_special_promo } = req.body;
  const id = req.params.id;

  const imageFilePath = req.file?.path;

  let imageBuffer = null;
  if (imageFilePath) {
    imageBuffer = fs.readFileSync(imageFilePath);
  }

  try {

     const productResult = await pool.query(
      'SELECT product_name FROM products WHERE product_id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Add-on not found" });
    }

    const productName = productResult.rows[0].product_name;
    const userName = req.user.username;

    const result = await pool.query(
      'UPDATE products SET product_name = $1, description = $2, image = COALESCE ($3, image), price = $4, category_id = $5, is_special_promo = $6 WHERE product_id = $7 RETURNING *',
      [product_name, description, imageBuffer, price, category_id, is_special_promo, id]
    );

    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'UPDATE_MENU',
        `Staff ${userName} updated product "${productName}"`,
        req.ip
      ]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(500).send('Server error');
  } finally {
    if (imageFilePath) {
      fs.unlinkSync(imageFilePath); // Clean up
    }
  }
});

// app.delete('/api/products/:id', async (req, res) => {
//   const id = req.params.id;
//   try {
//     await pool.query('DELETE FROM products WHERE product_id = $1', [id]);
//     res.sendStatus(204);  // No content - success with no response body
//   } catch (err) {
//     console.error(err);
//     res.status(500).send('Server error');
//   }
// });

app.delete('/api/products/:id', authenticate, async (req, res) => {
  const id = req.params.id;

  try {
    // 1️⃣ Fetch product name before deleting
    const productResult = await pool.query(
      'SELECT product_name FROM products WHERE product_id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Product not found" });
    }

    const productName = productResult.rows[0].product_name;
    const userName = req.user.username; 

    // 2️⃣ Soft-delete the product
    await pool.query(
      'UPDATE products SET soft_delete = TRUE WHERE product_id = $1',
      [id]
    );

    // 3️⃣ Insert audit log using product_name
    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'DELETE_PRODUCT',
        `Staff ${userName} deleted product "${productName}"`,
        req.ip
      ]
    );

    res.sendStatus(204);

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).json({ error: "Server error" });
  }
});





app.get('/api/categories', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM categories');
    res.json(result.rows);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});


// =============================================================

// HTTP Requests for Users (MENU PAGE)
let users = [];
const saltRounds = 10;


// app.get('/api/user', async (req, res) => {
//   try {
//     const result = await pool.query(`
//       SELECT 
//         u.user_id,
//         u.first_name,
//         u.last_name,
//         u.username,
//         u.address,
//         u.phone_number,
//         u.password,
//         p.permission_name
//       FROM "user" u 
//       JOIN permission p ON u.permission_id = p.permission_id
//       WHERE u.soft_delete = FALSE
//     `);
//     res.json(result.rows);
//   } catch (err) {
//     console.error(err);
//     res.status(500).send('Server error');
//   }
// });

app.get('/api/user', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const result = await pool.query(`
      SELECT 
        u.user_id,
        u.first_name,
        u.last_name,
        u.username,
        u.address,
        u.phone_number,
        u.password,
        p.permission_name
      FROM "user" u 
      JOIN permission p ON u.permission_id = p.permission_id
      WHERE u.soft_delete = FALSE
      ORDER BY u.user_id ASC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    const totalResult = await pool.query(`
      SELECT COUNT(*) 
      FROM "user" 
      WHERE soft_delete = FALSE
    `);

    const total = parseInt(totalResult.rows[0].count, 10);
    const totalPages = Math.ceil(total / limit);

    res.json({
      data: result.rows,
      total,
      page,
      limit,
      totalPages
    });
  } catch (err) {
    console.error('Error fetching users:', err);
    res.status(500).send('Server error');
  }
});



// app.post('/api/user', async (req, res) => {
//   const { permission_id, first_name, last_name, phone_number, address, username, password } = req.body;

//   if (!permission_id || !first_name) {
//     return res.status(400).json({ error: 'Missing fields' });
//   }

//   try {
//     const result = await pool.query(
//       'INSERT INTO "user" (user_id, permission_id, first_name, last_name, phone_number, address, username, password) VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *',
//       [user_id, permission_id, first_name, last_name, phone_number, address, username, password]
//     );
//     res.status(201).json(result.rows[0]);
//   } catch (error) {
//     console.error('Error inserting user:', error);
//     res.status(500).json({ error: 'Failed to insert user' });
//   }
// });

app.post('/api/user', async (req, res) => {
  const { permission_id, first_name, last_name, phone_number, address, username, password } = req.body;

  if (!permission_id || !first_name || !username || !password) {
    return res.status(400).json({ error: 'Missing fields' });
  }

  try {
    // Hash password
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const result = await pool.query(
      'INSERT INTO "user" (permission_id, first_name, last_name, phone_number, address, username, password) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *',
      [permission_id, first_name, last_name, phone_number, address, username, hashedPassword]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error('Error inserting user:', error);
    res.status(500).json({ error: 'Failed to insert user' });
  }
});

// app.put('/api/user/:id', async (req, res) => {
//   const { permission_id, first_name, last_name, phone_number, address, username, password } = req.body;
//   const id = req.params.id;


//   const hashedPassword = await bcrypt.hash(password, saltRounds);

//   try {
//     const result = await pool.query(
//       'UPDATE "user" SET permission_id = COALESCE($1, permission_id), first_name = COALESCE($2, first_name), last_name = COALESCE($3, last_name), phone_number = COALESCE($4, phone_number), address = COALESCE($5, address), username = COALESCE($6, username), password = COALESCE($7, password) WHERE user_id = $8 RETURNING *',
//       [permission_id, first_name, last_name, phone_number, address, username, hashedPassword, id]
//     );
//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error('Error updating user:', err);
//     res.status(500).send('Server error');
//   }
// });

app.put('/api/user/:id', async (req, res) => {
  try {
    const { permission_id, first_name, last_name, phone_number, address, username, password } = req.body;
    const id = req.params.id;

    let query = `
      UPDATE "user"
      SET permission_id = COALESCE($1, permission_id),
          first_name = COALESCE($2, first_name),
          last_name = COALESCE($3, last_name),
          phone_number = COALESCE($4, phone_number),
          address = COALESCE($5, address),
          username = COALESCE($6, username)`;
    const values = [permission_id, first_name, last_name, phone_number, address, username];

if (password !== undefined && password !== null && password.trim() !== '') {
  const hashedPassword = await bcrypt.hash(password, saltRounds);
  query += `, password = $${values.length + 1}`;
  values.push(hashedPassword);
}

    query += ` WHERE user_id = $${values.length + 1} RETURNING *`;
    values.push(id);

    const result = await pool.query(query, values);
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating user:', err);
    res.status(500).send('Server error');
  }
});



app.delete('/api/user/:id/soft-delete', authenticate, async (req, res) => {
  const id = req.params.id;

  try {
    // 1️⃣ Fetch the username of the user being deleted
    const userResult = await pool.query(
      'SELECT username FROM "user" WHERE user_id = $1',
      [id]
    );

    if (userResult.rows.length === 0) {
      return res.status(404).json({ error: "User not found" });
    }

    const deletedUsername = userResult.rows[0].username;
    const staffName = req.user.username; // staff performing the delete

    // 2️⃣ Soft-delete the user
    await pool.query(
      'UPDATE "user" SET soft_delete = TRUE WHERE user_id = $1',
      [id]
    );

    // 3️⃣ Insert audit log
    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id, // staff user_id
        'DELETE_USER',
        `Staff ${staffName} deleted user "${deletedUsername}"`,
        req.ip
      ]
    );

    res.sendStatus(204);

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).send('Server error');
  }
});


app.get('/api/user/archive', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM "user" WHERE soft_delete = TRUE');
    res.json(result.rows);  
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.put('/api/user/retrieve/:id', async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query(
      'UPDATE "user" SET soft_delete = false WHERE user_id = $1',
      [id]
    );
    res.json({ message: 'User retrieved!' });
  } catch (error) {
    console.error('Error completing archive:', error);
    res.status(500).json({ error: 'Failed to complete archive' });
  }
});




// ==================PERMISSION=======================

app.get('/api/permissions', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM permission ORDER BY permission_id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).send('Failed to fetch permissions');
  }
});

// HTTP Requests for Add Ons (ORDERS PAGE)
app.get('/api/add-ons', async (req, res) => {
  try {

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;
    const result = await pool.query(`
      SELECT 
        ao.add_on_id, 
        ao.name, 
        ao.price, 
        ao.category_id,
        ao.soft_delete,
        c.category_name AS category_name
      FROM add_ons ao
      JOIN add_on_categories c ON ao.category_id = c.category_id
      WHERE soft_delete = FALSE
      ORDER BY ao.add_on_id ASC
      LIMIT $1 OFFSET $2`,
      [limit, offset]
    );

    const totalResult = await pool.query('SELECT COUNT(*) FROM add_ons');
    const total = parseInt(totalResult.rows[0].count, 10)
    res.json({data: result.rows,
      total
    });
  } catch (err) {
    console.error('Error fetching add-ons:', err);
    res.status(500).send('Server error');
  }
});

app.get('/api/add-ons/non-paginated', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        ao.add_on_id, 
        ao.name, 
        ao.price, 
        ao.category_id,
        ao.soft_delete,
        c.category_name AS category_name
      FROM add_ons ao
      JOIN add_on_categories c ON ao.category_id = c.category_id
      ORDER BY ao.add_on_id ASC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching add-ons:', err);
    res.status(500).send('Server error');
  }
});

// app.get('/api/inventory', async (req, res) => {
//   try {
//     // Read query params
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 5;
//     const offset = (page - 1) * limit;

//     // Paginated query
//     const result = await pool.query(
//       'SELECT * FROM inventory ORDER BY id ASC LIMIT $1 OFFSET $2',
//       [limit, offset]
//     );

//     // Count total items
//     const totalResult = await pool.query('SELECT COUNT(*) FROM inventory');
//     const total = parseInt(totalResult.rows[0].count, 10);

//     res.json({
//       data: result.rows,
//       total,
//     });
//   } catch (err) {
//     console.error('Error fetching inventory:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

// CREATE Add-On
app.post('/api/add-ons', async (req, res) => {
  try {
    const { name, price, category_id } = req.body;

    if (!name || !price || !category_id) {
      return res.status(400).json({ error: 'Missing required fields' });
    }

    const result = await pool.query(
      `INSERT INTO add_ons (name, price, category_id)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, price, category_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating add-on:', err);
    res.status(500).send('Server error');
  }
});

// UPDATE Add-On
app.put('/api/add-ons/:id', async (req, res) => { //edits
  try {
    const { id } = req.params;
    const { name, price, category_id } = req.body;

    const productResult = await pool.query(
      'SELECT name FROM add_ons WHERE add_on_id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Add-on not found" });
    }

    const addOnName = productResult.rows[0].name;
    const userName = req.user.username;

    const result = await pool.query(
      `UPDATE add_ons 
       SET name = $1, price = $2, category_id = $3
       WHERE add_on_id = $4
       RETURNING *`,
      [name, price, category_id, id]
    );

    // 3️⃣ Insert audit log
    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'UPDATE_ADDON',
        `Staff ${userName} updated add-on "${addOnName}"`,
        req.ip
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Add-on not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating add-on:', err);
    res.status(500).send('Server error');
  }
});

// DELETE Add-On
app.delete('/api/add-ons/:id/soft-delete', authenticate, async (req, res) => {
  const id = req.params.id;

  try {
    // 1️⃣ Fetch add-on name before deleting
    const productResult = await pool.query(
      'SELECT name FROM add_ons WHERE add_on_id = $1',
      [id]
    );

    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Add-on not found" });
    }

    const addOnName = productResult.rows[0].name;
    const userName = req.user.username; // comes from JWT

    // 2️⃣ Soft-delete the add-on
    await pool.query(
      'UPDATE add_ons SET soft_delete = TRUE WHERE add_on_id = $1',
      [id]
    );

    // 3️⃣ Insert audit log
    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'DELETE_PRODUCT',
        `Staff ${userName} deleted add-on "${addOnName}"`,
        req.ip
      ]
    );

    res.sendStatus(204);

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).send('Server error');
  }
});



// Get all add-on categories
app.get('/api/add-on-categories', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT category_id, category_name 
      FROM add_on_categories
      ORDER BY category_name ASC;
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching add-on categories:', err);
    res.status(500).send('Server error');
  }
});



// =============================================================

// HTTP Requests for Cart Items (ORDERS PAGE)
app.get('/api/cart-items/:user_id', async (req, res) => {
  const { user_id } = req.params;

  try {
    const result = await pool.query(
      `SELECT 
         ci.cart_item_id,
         ci.user_id,
         ci.product_id,
         ci.quantity,
         ci.selected_addons,
         ci.created_at,
         p.product_name,
         p.price,
         ENCODE(p.image, 'base64') AS image
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.product_id
       WHERE ci.user_id = $1`,
      [user_id]
    );

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching cart items:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/cart-items', async (req, res) => {
  const { user_id, product_id, quantity, selected_addons } = req.body;

  try {
    const result = await pool.query(
      `INSERT INTO cart_items (user_id, product_id, quantity, selected_addons)
       VALUES ($1, $2, $3, $4::jsonb)
       RETURNING *`,
      [user_id, product_id, quantity, JSON.stringify(selected_addons)]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error adding to cart:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/cart-items/:id', async (req, res) => {
  const { id } = req.params;
  const { quantity, selected_addons } = req.body;

  try {
    const result = await pool.query(
      `UPDATE cart_items 
       SET quantity = $1, selected_addons = $2::jsonb
       WHERE cart_item_id = $3
       RETURNING *`,
      [quantity, JSON.stringify(selected_addons), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Cart item not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating cart item:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/cart-items/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM cart_items WHERE cart_item_id = $1', [id]);
    res.status(204).send();
  } catch (err) {
    console.error('Error deleting cart item:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// ============================ ORDER AND ORDER ITEMS ENDPOINT==========
// Place order
app.post('/api/orders', async (req, res) => {
  const { user_id, checkout_type, delivery_address, delivery_phone, cart_items, total_price, order_reference_number } = req.body;

  try {
    // Insert into orders table
    const orderResult = await pool.query(
      `INSERT INTO orders (user_id, order_date, total_price, completed, checkout_type, delivery_address, delivery_phone, order_reference_number)
       VALUES ($1, CURRENT_DATE, $2, FALSE, $3, $4, $5, $6)
       RETURNING *`,
      [user_id, total_price, checkout_type, delivery_address, delivery_phone, order_reference_number]
    );

    const order = orderResult.rows[0];

    // Insert cart items into order_items
    for (const item of cart_items) {
      await pool.query(
        `INSERT INTO order_items (order_id, product_id, quantity, selected_addons)
         VALUES ($1, $2, $3, $4)`,
        [order.order_id, item.product_id, item.quantity, JSON.stringify(item.selected_addons)]
      );
    }

    // Delete all items from the user's cart
    await pool.query(`DELETE FROM cart_items WHERE user_id = $1`, [user_id]);

    res.status(201).json({ message: 'Order placed successfully', order });
  } catch (error) {
    console.error('Error placing order:', error);
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// app.get('/api/orders-with-items', async (req, res) => {
//   try {
//       const ordersResult = await pool.query(`
//         SELECT 
//           o.order_id, 
//           o.user_id, 
//           u.first_name || ' ' || u.last_name AS user_name,
//           o.order_date,
//           o.delivery_address,
//           o.delivery_phone, 
//           o.order_reference_number,
//           o.checkout_type, 
//           CAST(o.total_price AS FLOAT) AS total_price, -- Cast to number
//           o.completed
//         FROM orders o
//         JOIN "user" u ON o.user_id = u.user_id
//         ORDER BY o.order_date DESC
//       `);

//     const orders = await Promise.all(ordersResult.rows.map(async (order) => {
//       const itemsResult = await pool.query(`
//         SELECT oi.order_item_id, oi.product_id, p.product_name, p.price, p.image, oi.quantity, oi.selected_addons
//         FROM order_items oi
//         JOIN products p ON oi.product_id = p.product_id
//         WHERE oi.order_id = $1
//       `, [order.order_id]);

//       return {
//         ...order,
//         items: itemsResult.rows
//       };
//     }));

//     res.json(orders);
//   } catch (err) {
//     console.error('Error fetching orders with items:', err);
//     res.status(500).json({ error: 'Failed to fetch orders' });
//   }
// });

// HTTP Requests for Orders with Items (Paginated)
app.get('/api/orders-with-items', async (req, res) => {
  try {
    // 1. Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    // 2. Get total orders count
    const totalResult = await pool.query('SELECT COUNT(*) FROM orders');
    const total = parseInt(totalResult.rows[0].count, 10);

    // 3. Fetch paginated orders
    const ordersResult = await pool.query(`
      SELECT 
        o.order_id, 
        o.user_id, 
        u.first_name || ' ' || u.last_name AS user_name,
        o.order_date,
        o.delivery_address,
        o.delivery_phone, 
        o.order_reference_number,
        o.checkout_type, 
        CAST(o.total_price AS FLOAT) AS total_price,
        o.completed
      FROM orders o
      JOIN "user" u ON o.user_id = u.user_id
      ORDER BY o.order_id DESC
      LIMIT $1 OFFSET $2
    `, [limit, offset]);

    // 4. Fetch items for each order
    const orders = await Promise.all(
      ordersResult.rows.map(async (order) => {
        const itemsResult = await pool.query(`
          SELECT 
            oi.order_item_id, 
            oi.product_id, 
            p.product_name, 
            p.price, 
            p.image, 
            oi.quantity, 
            oi.selected_addons
          FROM order_items oi
          JOIN products p ON oi.product_id = p.product_id
          WHERE oi.order_id = $1
        `, [order.order_id]);

        return {
          ...order,
          items: itemsResult.rows,
        };
      })
    );

    // 5. Return paginated response
    res.json({
      data: orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });

  } catch (err) {
    console.error('Error fetching orders with items:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});


app.get('/api/orders-with-items/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    // 1. Pagination parameters
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    // 2. Get total orders count for this user
    const totalResult = await pool.query(
      'SELECT COUNT(*) FROM orders WHERE user_id = $1',
      [userId]
    );
    const total = parseInt(totalResult.rows[0].count, 10);

    // 3. Fetch paginated orders for this user
    const ordersResult = await pool.query(
      `
      SELECT 
        o.order_id, 
        o.user_id, 
        u.first_name || ' ' || u.last_name AS user_name,
        o.order_date,
        o.delivery_address,
        o.delivery_phone, 
        o.order_reference_number,
        o.checkout_type, 
        CAST(o.total_price AS FLOAT) AS total_price,
        o.completed
      FROM orders o
      JOIN "user" u ON o.user_id = u.user_id
      WHERE o.user_id = $1
      ORDER BY o.order_id DESC
      LIMIT $2 OFFSET $3
      `,
      [userId, limit, offset]
    );

    // 4. Fetch items for each order
    const orders = await Promise.all(
      ordersResult.rows.map(async (order) => {
        const itemsResult = await pool.query(
          `
          SELECT 
            oi.order_item_id, 
            oi.product_id, 
            p.product_name, 
            p.price, 
            p.image, 
            oi.quantity, 
            oi.selected_addons
          FROM order_items oi
          JOIN products p ON oi.product_id = p.product_id
          WHERE oi.order_id = $1
          `,
          [order.order_id]
        );

        return {
          ...order,
          items: itemsResult.rows,
        };
      })
    );

    // 5. Return paginated response
    res.json({
      data: orders,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (err) {
    console.error('Error fetching orders with items:', err);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
});


// app.get('/api/order-reference/:id', async (req, res) => {
//    const { id } = req.params;
//   try {
//     const result = await pool.query(`
//       SELECT max(order_id) FROM orders WHERE user_id = $1 AND completed = TRUE
//     `);

//     res.json(result.rows[0]);
//   } catch (err) {
//     console.error('Error fetching dashboard items:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });


//  Mark order as completed
app.put('/api/orders/:order_id/complete', async (req, res) => {
  const { order_id } = req.params;

  try {
    await pool.query(
      'UPDATE orders SET completed = TRUE WHERE order_id = $1',
      [order_id]
    );
    res.json({ message: 'Order marked as completed' });
  } catch (error) {
    console.error('Error completing order:', error);
    res.status(500).json({ error: 'Failed to complete order' });
  }
});

//========================INVENTORY============================

// app.get('/api/inventory', async (req, res) => {
//   try {
//     // Read query params
//     const page = parseInt(req.query.page) || 1;
//     const limit = parseInt(req.query.limit) || 5;
//     const offset = (page - 1) * limit;

//     // Paginated query
//     const result = await pool.query(
//       'SELECT * FROM inventory WHERE soft_delete = FALSE ORDER BY id ASC LIMIT $1 OFFSET $2',
//       [limit, offset]
//     );

//     // Count total items
//     const totalResult = await pool.query('SELECT COUNT(*) FROM inventory');
//     const total = parseInt(totalResult.rows[0].count, 10);

//     res.json({
//       data: result.rows,
//       total,
//     });
//   } catch (err) {
//     console.error('Error fetching inventory:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

app.get('/api/inventory', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 5;
    const offset = (page - 1) * limit;

    // 🔹 Update statuses dynamically
    await pool.query(`
     UPDATE inventory
SET status = CASE
    WHEN expiration_date < NOW() THEN 'Expired'
    WHEN quantity = 0 THEN 'Out of Stock'
    WHEN quantity <= 10 THEN 'Low On Stock'
    WHEN expiration_date <= NOW() + INTERVAL '10 days' 
         AND expiration_date > NOW() THEN 'Expiring Soon'
    ELSE 'In Stock'
END
WHERE soft_delete = FALSE;

    `);

    // 🔹 Now fetch inventory
    const result = await pool.query(
      'SELECT * FROM inventory WHERE soft_delete = FALSE ORDER BY id ASC LIMIT $1 OFFSET $2',
      [limit, offset]
    );

    // Count total items
    const totalResult = await pool.query(
      'SELECT COUNT(*) FROM inventory WHERE soft_delete = FALSE'
    );
    const total = parseInt(totalResult.rows[0].count, 10);

    res.json({
      data: result.rows,
      total,
    });
  } catch (err) {
    console.error('Error fetching inventory:', err);
    res.status(500).json({ error: 'Server error' });
  }
});




//  POST add inventory item
app.post('/api/inventory', async (req, res) => {
  const { item_name, quantity, unit, expiration_date } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO inventory (item_name, quantity, unit, expiration_date) 
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [item_name, quantity, unit, expiration_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error adding inventory:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

//  PUT update inventory item
app.put('/api/inventory/:id', async (req, res) => {
  const { id } = req.params;
  const { item_name, quantity, unit, expiration_date } = req.body;
  try {
  const productResult = await pool.query(
        'SELECT item_name FROM inventory WHERE id = $1',
        [id]
      );

    const inventoryName = productResult.rows[0].item_name;
    const userName = req.user.username;
    if (productResult.rows.length === 0) {
      return res.status(404).json({ error: "Add-on not found" });
    }

    const result = await pool.query(
      `UPDATE inventory
       SET item_name = $1, quantity = $2, unit = $3, expiration_date = $4, updated_at = CURRENT_TIMESTAMP
       WHERE id = $5 RETURNING *`,
      [item_name, quantity, unit, expiration_date, id]
    );

     await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'UPDATE_INVENTORY',
        `Staff ${userName} updated item "${inventoryName}"`,
        req.ip
      ]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Inventory item not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating inventory:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

//  DELETE inventory item
app.delete('/api/inventory/:id/soft-delete', authenticate, async (req, res) => {
  const id = req.params.id;

  try {
    // 1️⃣ Fetch inventory item name before deleting
    const inventoryResult = await pool.query(
      'SELECT item_name FROM inventory WHERE id = $1',
      [id]
    );

    if (inventoryResult.rows.length === 0) {
      return res.status(404).json({ error: "Inventory item not found" });
    }

    const inventoryName = inventoryResult.rows[0].name;
    const userName = req.user.username; // from JWT

    // 2️⃣ Soft-delete the inventory item
    await pool.query(
      'UPDATE inventory SET soft_delete = TRUE WHERE id = $1',
      [id]
    );

    // 3️⃣ Insert audit log
    await pool.query(
      'INSERT INTO audit_log (user_id, action, details, ip_address) VALUES ($1, $2, $3, $4)',
      [
        req.user.user_id,
        'DELETE_INVENTORY',
        `Staff ${userName} deleted inventory item "${inventoryName}"`,
        req.ip
      ]
    );

    res.sendStatus(204);

  } catch (err) {
    console.error("DELETE ERROR:", err);
    res.status(500).send('Server error');
  }
});

//   const { id } = req.params;
//   try {
//     const result = await pool.query(
//       `DELETE FROM inventory WHERE id = $1 RETURNING *`,
//       [id]
//     );
//     if (result.rows.length === 0) {
//       return res.status(404).json({ error: 'Inventory item not found' });
//     }
//     res.json({ message: 'Deleted successfully' });
//   } catch (err) {
//     console.error('Error deleting inventory:', err);
//     res.status(500).json({ error: 'Server error' });
//   }
// });

app.get('/api/inventory/expiring-soon', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM inventory
      WHERE expiration_date <= NOW() + INTERVAL '10 days'
      OR quantity = 0
      ORDER BY expiration_date ASC
    `);

    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching expiring items:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

//================== SALES ANALYTICS ===========================

//  GET sales analytics (daily, weekly, monthly, yearly)
app.get('/api/sales/analytics', async (req, res) => {
  const filter = req.query.filter || 'today';
  let dateCondition = '';

  if (filter === 'today') {
    dateCondition = "WHERE DATE(o.order_date) = CURRENT_DATE";
  } else if (filter === 'week') {
    dateCondition = "WHERE o.order_date >= CURRENT_DATE - INTERVAL '7 days'";
  } else if (filter === 'month') {
    dateCondition = "WHERE EXTRACT(MONTH FROM o.order_date) = EXTRACT(MONTH FROM CURRENT_DATE)";
  } else if (filter === 'year') {
    dateCondition = "WHERE EXTRACT(YEAR FROM o.order_date) = EXTRACT(YEAR FROM CURRENT_DATE)";
  }

  try {
    const totalDaily = await pool.query(`
      SELECT COALESCE(SUM(total_price), 0) as total
      FROM orders o
      WHERE DATE(o.order_date) = CURRENT_DATE
        AND o.total_price > 0
    `);

    const totalMonthly = await pool.query(`
      SELECT COALESCE(SUM(total_price), 0) as total
      FROM orders o
      WHERE EXTRACT(MONTH FROM o.order_date) = EXTRACT(MONTH FROM CURRENT_DATE)
        AND o.total_price > 0
    `);

    const totalYearly = await pool.query(`
      SELECT COALESCE(SUM(total_price), 0) as total
      FROM orders o
      WHERE EXTRACT(YEAR FROM o.order_date) = EXTRACT(YEAR FROM CURRENT_DATE)
        AND o.total_price > 0
    `);

const salesTrend = await pool.query(`
  SELECT TO_CHAR(DATE(o.order_date), 'YYYY-MM-DD') AS date, SUM(o.total_price) AS total
  FROM orders o
  ${dateCondition} AND o.total_price > 0
  GROUP BY DATE(o.order_date)
  ORDER BY DATE(o.order_date)
`);

    const categoryBreakdown = await pool.query(`
     SELECT c.category_name AS category,
       SUM(p.price * oi.quantity) AS total
      FROM order_items oi
      JOIN products p ON oi.product_id = p.product_id
      JOIN categories c ON p.category_id = c.category_id
      JOIN orders o ON oi.order_id = o.order_id
      ${dateCondition}
      GROUP BY c.category_name
    `);

    const soldProducts = await pool.query(`
  SELECT 
    p.product_name AS name,
    SUM(oi.quantity) AS total_quantity,
    SUM(p.price * oi.quantity) AS total_sales,
    c.category_name AS category
  FROM order_items oi
  JOIN products p ON oi.product_id = p.product_id
  JOIN categories c ON p.category_id = c.category_id
  JOIN orders o ON oi.order_id = o.order_id
  ${dateCondition}
  GROUP BY p.product_name, c.category_name
  ORDER BY total_sales DESC
`);


    res.json({
      totalDaily: totalDaily.rows[0].total || 0,
      totalMonthly: totalMonthly.rows[0].total || 0,
      totalYearly: totalYearly.rows[0].total || 0,
      salesTrend: salesTrend.rows || [],
      categoryBreakdown: categoryBreakdown.rows || [],
      soldProducts: soldProducts.rows

    });
  } catch (err) {
    console.error('❌ Sales analytics error:', err.message);
    res.status(500).json({ error: 'Server error' });
  }
});

//SENIOR CITIZEN APPLICATION ==================================

//USER END
app.post('/api/senior/apply', upload.single('id_file'), async (req, res) => {
  const { userId } = req.body;
  const idFilePath = req.file?.path;

  if (!idFilePath) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const idFileBuffer = fs.readFileSync(idFilePath);

  try {
    await pool.query(`
      UPDATE "user" 
      SET id_picture = $1,
          senior_application_pending = true
      WHERE user_id = $2
    `, [idFileBuffer, userId]);

    res.json({ message: 'Application received successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  } finally {
    fs.unlinkSync(idFilePath); // delete temp file
  }
}); 

// ADMIN END
app.get('/api/senior/pending', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM "user"
      WHERE senior_application_pending = true
    `);

    const users = result.rows.map((row) => ({
      ...row,
      id_picture: row.id_picture
        ? `data:image/jpeg;base64,${row.id_picture.toString('base64')}`
        : null,
    }));

    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /senior/application/:userId
app.put('/api/senior/application/:userId', async (req, res) => {
  const userId = req.params.userId;
  const { approve } = req.body;

  try {
    const query = `
      UPDATE "user" 
      SET 
        senior_citizen = $1,
        senior_application_pending = false
      WHERE user_id = $2
    `;

    await pool.query(query, [approve, userId]);

    const message = approve ? 'Senior citizen status approved.' : 'Senior citizen status rejected.';
    res.json({ message });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

//=============================================================
app.get('/api/payment', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *
      FROM payment
    `);

     const payments = result.rows.map(row => ({
      ...row,
      qr_code: row.qr_code ? row.qr_code.toString('base64') : null
    }));

    res.json(payments);
  } catch (err) {
    console.error('Error fetching payment items:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/payment/:id', upload.single('qr_code'), async (req, res) => {
  try {
    const paymentId = req.params.id;
  const qrFilePath = req.file?.path;

  if (!qrFilePath) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  const qrFileBuffer = fs.readFileSync(qrFilePath);

    if (!qrFileBuffer) {
      return res.status(400).json({ error: 'No QR code uploaded' });
    }

    await pool.query(
      `UPDATE payment SET qr_code = $1 WHERE payment_id = $2`,
      [qrFileBuffer, paymentId]
    );

    const result = await pool.query(
      `SELECT * FROM payment WHERE payment_id = $1`,
      [paymentId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Payment record not found' });
    }

    const updatedPayment = {
      ...result.rows[0],
      qr_code: result.rows[0].qr_code
        ? `data:image/png;base64,${result.rows[0].qr_code.toString('base64')}`
        : null,
    };

    res.json({
      message: 'QR code updated successfully',
      payment: updatedPayment,
    });
  } catch (err) {
    console.error('Error updating payment QR:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

//=======================DASHBOARD==============================

app.get('/api/dashboard', async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT *  FROM conf_dashboard
    `);

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching dashboard items:', err);
    res.status(500).json({ error: 'Server error' });
  }
});

app.put('/api/dashboard/:id', async (req, res) => {
  const { show_promo_panel, panel_header, panel_description } = req.body;
  const { id } = req.params;   //  from URL

  try {
    const result = await pool.query(
      `UPDATE conf_dashboard
       SET show_promo_panel = $1, panel_header = $2, panel_description = $3
       WHERE id = $4 RETURNING *`,
      [show_promo_panel, panel_header, panel_description, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Dashboard item not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating Dashboard:', err);
    res.status(500).json({ error: 'Server error' });
  }
});


//==============================================================



// Start server
app.listen(3000, () => {
  console.log('Server running on http://localhost:3000');
});



// =============================================================

// Start server
app.listen(port, () => {
  console.log(`Server is running on http://localhost:${port}`);
});
