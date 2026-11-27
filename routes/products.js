const express = require("express");
const router = express.Router();

const { requireAuth } = require("../middleware");

// Product data

let products = [
  // GAMES
  {
    id: 1,
    name: "Mobile Legends",
    category: "Game",
    type: "Diamonds",
    price: 17000,
    originalPrice: 20000,
    discount: 15,
    stock: 100,
    popular: true
  },
  {
    id: 2,
    name: "Free Fire",
    category: "Game",
    type: "Diamonds",
    price: 12000,
    originalPrice: 15000,
    discount: 20,
    stock: 100,
    popular: true
  },
  {
    id: 3,
    name: "Genshin Impact",
    category: "Game",
    type: "Genesis Crystals",
    price: 50000,
    originalPrice: 60000,
    discount: 17,
    stock: 100,
    popular: true
  },
  {
    id: 4,
    name: "Honkai Star Rail",
    category: "Game",
    type: "Oneiric Shards",
    price: 50000,
    originalPrice: 60000,
    discount: 17,
    stock: 100,
    popular: false
  },
  {
    id: 5,
    name: "PUBG Mobile",
    category: "Game",
    type: "UC",
    price: 16000,
    originalPrice: 20000,
    discount: 20,
    stock: 100,
    popular: true
  },
  {
    id: 6,
    name: "Valorant",
    category: "Game",
    type: "VP Points",
    price: 45000,
    originalPrice: 50000,
    discount: 10,
    stock: 100,
    popular: true
  },
  {
    id: 7,
    name: "Roblox",
    category: "Game",
    type: "Robux",
    price: 25000,
    originalPrice: 30000,
    discount: 17,
    stock: 100,
    popular: false
  },
  {
    id: 8,
    name: "Steam Wallet",
    category: "Game",
    type: "Wallet Balance",
    price: 50000,
    originalPrice: 55000,
    discount: 9,
    stock: 100,
    popular: true
  },

  // MUSIC
  {
    id: 9,
    name: "Spotify Premium",
    category: "Music",
    type: "Premium Subscription",
    price: 42000,
    originalPrice: 55000,
    discount: 24,
    stock: 50,
    popular: true
  },
  {
    id: 10,
    name: "Apple Music",
    category: "Music",
    type: "Music Subscription",
    price: 35000,
    originalPrice: 45000,
    discount: 22,
    stock: 50,
    popular: false
  },

  // STREAMING
  {
    id: 11,
    name: "Netflix",
    category: "Streaming",
    type: "Streaming Subscription",
    price: 59000,
    originalPrice: 75000,
    discount: 21,
    stock: 50,
    popular: true
  },
  {
    id: 12,
    name: "Disney Plus",
    category: "Streaming",
    type: "Streaming Subscription",
    price: 45000,
    originalPrice: 55000,
    discount: 18,
    stock: 50,
    popular: false
  },
  {
    id: 13,
    name: "YouTube Premium",
    category: "Streaming",
    type: "Premium Subscription",
    price: 35000,
    originalPrice: 45000,
    discount: 22,
    stock: 50,
    popular: true
  },
  {
    id: 14,
    name: "Crunchyroll",
    category: "Streaming",
    type: "Anime Subscription",
    price: 30000,
    originalPrice: 40000,
    discount: 25,
    stock: 50,
    popular: false
  },

  // PREMIUM APPS
  {
    id: 15,
    name: "Canva Pro",
    category: "Apps",
    type: "Design Subscription",
    price: 45000,
    originalPrice: 60000,
    discount: 25,
    stock: 50,
    popular: true
  },
  {
    id: 16,
    name: "ChatGPT Plus",
    category: "Apps",
    type: "AI Subscription",
    price: 100000,
    originalPrice: 120000,
    discount: 17,
    stock: 50,
    popular: true
  }
];


// GET all products
router.get("/", (req, res) => {
  res.json({
    success: true,
    total: products.length,
    data: products
  });
});

// GET product by ID
router.get("/:id", (req, res) => {
  const id = Number(req.params.id);

  const product = products.find(item => item.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found"
    });
  }

  res.json({
    success: true,
    data: product
  });
});

// POST new product
router.post("/", (req, res) => {
  const {
    name,
    category,
    type,
    price,
    originalPrice,
    discount,
    stock
  } = req.body;

  if (!name || !category || !type || price === undefined) {
    return res.status(400).json({
      success: false,
      message: "Name, category, type, and price are required"
    });
  }

  const newProduct = {
    id: products.length
      ? Math.max(...products.map(item => item.id)) + 1
      : 1,
    name,
    category,
    type,
    price: Number(price),
    originalPrice: Number(originalPrice || price),
    discount: Number(discount || 0),
    stock: Number(stock || 0),
    popular: false
  };

  products.push(newProduct);

  res.status(201).json({
    success: true,
    message: "Product added successfully",
    data: newProduct
  });
});

// PUT update product
router.put("/:id", (req, res) => {
  const id = Number(req.params.id);

  const product = products.find(item => item.id === id);

  if (!product) {
    return res.status(404).json({
      success: false,
      message: "Product not found"
    });
  }

  Object.assign(product, req.body);

  res.json({
    success: true,
    message: "Product updated successfully",
    data: product
  });
});

// DELETE product
router.delete("/:id", requireAuth, (req, res) => {
  const id = Number(req.params.id);

  const index = products.findIndex(item => item.id === id);

  if (index === -1) {
    return res.status(404).json({
      success: false,
      message: "Product not found"
    });
  }

  const deletedProduct = products.splice(index, 1);

  res.json({
    success: true,
    message: "Product deleted successfully",
    data: deletedProduct[0]
  });
});

module.exports = router;
