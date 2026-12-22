import { AppError } from "../utils/AppError.js";

const items = [
  {
    id: 1,
    name: "Black Backpack",
    description: "Black bag with a blue notebook inside",
    location: "Main Library",
    type: "lost",
    status: "open",
    dateReported: "2026-12-10",
    category: "bags",
  },
  {
    id: 2,
    name: "Student ID Holder",
    description: "Blue lanyard with Nexus Academy ID card",
    location: "Cafeteria",
    type: "found",
    status: "open",
    dateReported: "2026-12-11",
    category: "documents",
  },
  {
    id: 3,
    name: "USB-C Charger",
    description: "White 65W laptop charger with braided cable",
    location: "Engineering Building",
    type: "found",
    status: "claimed",
    dateReported: "2026-12-12",
    category: "electronics",
  },
  {
    id: 4,
    name: "House Keys",
    description: "Three keys on a red keychain",
    location: "Sports Field",
    type: "lost",
    status: "open",
    dateReported: "2026-12-14",
    category: "keys",
  },
  {
    id: 5,
    name: "Calculus Notebook",
    description: "Spiral notebook with name written on the cover",
    location: "Room 204, Science Block",
    type: "found",
    status: "open",
    dateReported: "2026-12-15",
    category: "stationery",
  },
  {
    id: 6,
    name: "Wireless Earbuds Case",
    description: "Small white charging case, earbuds missing",
    location: "Shuttle Stop A",
    type: "lost",
    status: "open",
    dateReported: "2026-12-17",
    category: "electronics",
  },
];

let nextId = 7;

function findIndexById(id) {
  return items.findIndex((item) => item.id === id);
}

function formatDate(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

export function getAllItems(filters = {}) {
  const { type, status } = filters;
  return items.filter((item) => {
    if (type && item.type !== type) return false;
    if (status && item.status !== status) return false;
    return true;
  });
}

export function getItemById(id) {
  const item = items.find((i) => i.id === id);
  if (!item) {
    throw new AppError("Item not found", 404);
  }
  return item;
}

export function createItem(payload) {
  const item = {
    id: nextId++,
    name: payload.name.trim(),
    description: payload.description.trim(),
    location: payload.location.trim(),
    type: payload.type,
    status: "open",
    dateReported: formatDate(),
  };

  if (payload.category !== undefined && payload.category !== "") {
    item.category =
      typeof payload.category === "string"
        ? payload.category.trim()
        : payload.category;
  }

  items.push(item);
  return item;
}

export function updateItem(id, updates) {
  const index = findIndexById(id);
  if (index === -1) {
    throw new AppError("Item not found", 404);
  }

  if ("status" in updates) {
    throw new AppError(
      "Status cannot be updated directly; use the claim endpoint",
      400
    );
  }

  const item = items[index];
  const allowed = ["name", "description", "location", "type", "category"];

  for (const key of allowed) {
    if (updates[key] !== undefined) {
      if (typeof updates[key] === "string") {
        item[key] = updates[key].trim();
      } else {
        item[key] = updates[key];
      }
    }
  }

  return item;
}

export function claimItem(id) {
  const index = findIndexById(id);
  if (index === -1) {
    throw new AppError("Item not found", 404);
  }

  const item = items[index];
  if (item.status !== "open") {
    throw new AppError("Item already claimed", 409);
  }

  item.status = "claimed";
  return item;
}

export function deleteItem(id) {
  const index = findIndexById(id);
  if (index === -1) {
    throw new AppError("Item not found", 404);
  }
  items.splice(index, 1);
}