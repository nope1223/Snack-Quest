import express from "express";
import snacks from "../src/data/snacks.json" with { type: "json" };

const VALID_CATEGORIES = ["all", "savory", "sweet", "drinks"];

function countByCategory(list) {
  const counts = { all: list.length, savory: 0, sweet: 0, drinks: 0 };
  for (const item of list) {
    if (VALID_CATEGORIES.includes(item.category)) {
      counts[item.category] += 1;
    }
  }
  return counts;
}

const app = express();

app.get("/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/get", (req, res) => {
  const category = req.query.category ?? "all";

  if (typeof category !== "string" || !VALID_CATEGORIES.includes(category)) {
    return res.status(400).json({
      error: `Invalid category "${String(category)}". Valid categories are: all, savory, sweet, drinks.`,
    });
  }

  const items =
    category === "all"
      ? snacks
      : snacks.filter((item) => item.category === category);

  return res
    .set("Cache-Control", "public, max-age=60")
    .json({
      app: "Snack Quest",
      filter: category,
      total: items.length,
      counts: countByCategory(snacks),
      items,
    });
});

const PORT = process.env.PORT || 3001;

app.listen(PORT, () => {
  console.log(`Snack Quest Express server listening on http://localhost:${PORT}`);
});
