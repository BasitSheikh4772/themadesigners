const express = require("express");
const router = express.Router();
const db = require("../db");

// GET all
router.get("/", async (req, res) => {
  const data = await db.query("SELECT * FROM campaigns WHERE deleted_at IS NULL");
  res.json(data.rows);
});

// CREATE
router.post("/", async (req, res) => {
  const { name, client, status, budget } = req.body;

  const result = await db.query(
    `INSERT INTO campaigns (name, client, status, budget)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [name, client, status, budget]
  );

  res.json(result.rows[0]);
});

// UPDATE
router.put("/:id", async (req, res) => {
  const { id } = req.params;
  const { name, status } = req.body;

  await db.query(
    "UPDATE campaigns SET name=$1, status=$2 WHERE id=$3",
    [name, status, id]
  );

  res.json({ msg: "Updated" });
});

// DELETE (soft)
router.delete("/:id", async (req, res) => {
  await db.query(
    "UPDATE campaigns SET deleted_at=NOW() WHERE id=$1",
    [req.params.id]
  );

  res.json({ msg: "Deleted" });
});

module.exports = router;
