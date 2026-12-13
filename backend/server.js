//import
const express = require("express");
const cors = require("cors");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = 3001;

const { authMiddleware, adminMiddleware } = require("./authMiddleware");

//REGISTER
app.post("/api/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "A jelszónak minimum 8 karakterből kell állnia!",
      });
    }
    const [users] = await db.query("SELECT id FROM users WHERE email = ?", [
      email,
    ]);
    if (users.length > 0)
      return res.status(400).json({ message: "Ez az email cím már foglalt!" });
    
    const hashedPassword = await bcrypt.hash(password, 10);
    await db.query("INSERT INTO users (name, email, password, role) VALUES (?,?,?,0)", [
      name,
      email,
      hashedPassword,
    ]);

    res.json({ message: "Sikeres regisztráció!" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Szerverhiba történt!" });
  }
});

//LOGIN
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [
      email,
    ]);

    if (users.length === 0) {
      return res.status(400).json({ message: "Ez hibás email vagy jelszó!" });
    }

    const user = users[0];

    const correctPassword = await bcrypt.compare(password, user.password);
    if (!correctPassword) {
      return res.status(400).json({ message: "Ez hibás email vagy jelszó!" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1h" },
    )

    res.json({
      message: "Sikeres bejelentkezés!",
      token: token,
      user: {
        id: user.id,
        name: user.name,
        role: user.role,
      }
    })
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Szerverhiba!" });
  }
});

//RECEPTEK
app.get("/api/recipes", async (req, res) => {
  try {
    const [recipes] = await db.query("SELECT * FROM recipes");
    res.json(recipes);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Szerverhiba!" });
  }
});

app.post(
  "/api/insertRecipes",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { title, description, ingredients, instructions, prep_time, category, image } = req.body;

      if (!title?.trim() || !ingredients?.trim() || !instructions?.trim()) {
        return res.status(400).json({ message: "Hibás adatok!" });
      }

      const [recipes] = await db.query(
        "SELECT id FROM recipes WHERE title = ?",
        [title],
      );
      if (recipes.length > 0)
        return res
          .status(400)
          .json({ message: "Már van ilyen recept feltöltve!" });
      await db.query(
        "INSERT INTO recipes (user_id, title, description, ingredients, instructions, prep_time, category, image) VALUES (?,?,?,?,?,?,?,?)",
        [req.user.id, title, description, ingredients, instructions, prep_time, category, image],
      );
      res.json({ message: "Sikeres recept feltöltés!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  },
);

app.put(
  "/api/recipes/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { title, description, ingredients, instructions, prep_time, category, image } = req.body;

      if (!title?.trim() || !ingredients?.trim() || !instructions?.trim()) {
        return res.status(400).json({ message: "Hibás adatok!" });
      }

      const [result] = await db.query(
        "UPDATE recipes SET title=?, description=?, ingredients=?, instructions=?, prep_time=?, category=?, image=? WHERE id = ?",
        [title, description, ingredients, instructions, prep_time, category, image, req.params.id],
      );
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Nincs ilyen recept!" });
      }
      res.json({ message: "Recept módosítva!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  },
);

app.delete(
  "/api/recipes/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const [result] = await db.query("DELETE FROM recipes WHERE id = ?", [
        req.params.id,
      ]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Nincs ilyen recept!" });
      }
      res.json({ message: "Recept törölve!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  },
);

//FELHASZNÁLÓK KEZELÉSE

app.get("/api/users",authMiddleware, adminMiddleware, async (req, res) => {
  try {
    const [users] = await db.query("SELECT id, name, email, role FROM users");
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: "Szerverhiba!" });
  }
});

//Új felhasználó feltöltése
app.post(
  "/api/insertUsers",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!name?.trim() || !email?.trim() || typeof password !== "string" || password.length < 8) {
        return res.status(400).json({ message: "Hibás adatok vagy túl rövid jelszó (min. 8 karakter)!" });
      }

      const [existingUsers] = await db.query(
        "SELECT id FROM users WHERE email = ?",
        [email]
      );
      if (existingUsers.length > 0) {
        return res.status(400).json({ message: "Ez az email cím már foglalt!" });
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      await db.query(
        "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
        [name, email, hashedPassword, role !== undefined ? role : 0]
      );
      
      res.json({ message: "Sikeres felhasználó feltöltés!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  }
);

//Felhasználói adatainak módosítása
app.put(
  "/api/users/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const { name, email, password, role } = req.body;

      if (!name?.trim() || !email?.trim()) {
        return res.status(400).json({ message: "A név és az email megadása kötelező!" });
      }

      if (password && password.trim() !== "") {
        if (password.length < 8) {
          return res.status(400).json({ message: "A jelszónak minimum 8 karakterből kell állnia!" });
        }
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await db.query(
          "UPDATE users SET name=?, email=?, password=?, role=? WHERE id = ?",
          [name, email, hashedPassword, role, req.params.id]
        );
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: "Nincs ilyen felhasználó!" });
        }
      } else {
        const [result] = await db.query(
          "UPDATE users SET name=?, email=?, role=? WHERE id = ?",
          [name, email, role, req.params.id]
        );
        if (result.affectedRows === 0) {
          return res.status(404).json({ message: "Nincs ilyen felhasználó!" });
        }
      }

      res.json({ message: "Felhasználó módosítva!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  }
);

//Felhasználó törlése
app.delete(
  "/api/users/:id",
  authMiddleware,
  adminMiddleware,
  async (req, res) => {
    try {
      const [result] = await db.query("DELETE FROM users WHERE id = ?", [
        req.params.id,
      ]);
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Nincs ilyen felhasználó!" });
      }
      res.json({ message: "Felhasználó törölve!" });
    } catch (error) {
      console.log(error);
      res.status(500).json({ message: "Szerverhiba történt!" });
    }
  },
);


app.listen(PORT, () => {
  console.log(`A szerver sikeresen fut a következő porton: ${PORT}`);
});
