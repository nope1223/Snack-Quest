import {
  countByCategory,
  getSnacksByCategory,
  isCategoryFilter,
} from "../../src/data/snacks";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category") ?? "all";

  if (!isCategoryFilter(category)) {
    return Response.json(
      {
        error: `Invalid category "${category}". Valid categories are: all, savory, sweet, drinks.`,
      },
      { status: 400 },
    );
  }

  const items = getSnacksByCategory(category);

  return Response.json(
    {
      app: "Snack Quest",
      filter: category,
      total: items.length,
      counts: countByCategory(),
      items: [...items],
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60",
      },
    },
  );
}
