import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-c2fce98e/health", (c) => {
  return c.json({ status: "ok" });
});

// Get nomor antrian berikutnya
app.get("/make-server-c2fce98e/queue-number", async (c) => {
  try {
    const queueKey = "cafe:queue:counter";
    const currentQueue = await kv.get(queueKey);
    const nextNumber = currentQueue ? parseInt(currentQueue) + 1 : 1;
    return c.json({ queueNumber: nextNumber });
  } catch (error) {
    console.log(`Error getting queue number: ${error}`);
    return c.json({ error: "Failed to get queue number", details: String(error) }, 500);
  }
});

// Create order baru
app.post("/make-server-c2fce98e/orders", async (c) => {
  try {
    const body = await c.req.json();
    const { tableNumber, items, total } = body;

    if (!tableNumber || !items || !total) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    // Generate queue number
    const queueKey = "cafe:queue:counter";
    const currentQueue = await kv.get(queueKey);
    const queueNumber = currentQueue ? parseInt(currentQueue) + 1 : 1;
    await kv.set(queueKey, String(queueNumber));

    // Create order
    const orderId = `order:${Date.now()}:${queueNumber}`;
    const order = {
      id: orderId,
      queueNumber,
      tableNumber,
      items,
      total,
      status: "pending",
      timestamp: new Date().toISOString(),
    };

    await kv.set(orderId, JSON.stringify(order));

    return c.json({ success: true, order });
  } catch (error) {
    console.log(`Error creating order: ${error}`);
    return c.json({ error: "Failed to create order", details: String(error) }, 500);
  }
});

// Get all orders
app.get("/make-server-c2fce98e/orders", async (c) => {
  try {
    const orders = await kv.getByPrefix("order:");
    const parsedOrders = orders.map(o => JSON.parse(o)).sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );
    return c.json({ orders: parsedOrders });
  } catch (error) {
    console.log(`Error getting orders: ${error}`);
    return c.json({ error: "Failed to get orders", details: String(error) }, 500);
  }
});

// Get order by ID
app.get("/make-server-c2fce98e/orders/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const orderData = await kv.get(id);
    
    if (!orderData) {
      return c.json({ error: "Order not found" }, 404);
    }

    const order = JSON.parse(orderData);
    return c.json({ order });
  } catch (error) {
    console.log(`Error getting order: ${error}`);
    return c.json({ error: "Failed to get order", details: String(error) }, 500);
  }
});

// Update order status
app.patch("/make-server-c2fce98e/orders/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();
    const { status } = body;

    const orderData = await kv.get(id);
    if (!orderData) {
      return c.json({ error: "Order not found" }, 404);
    }

    const order = JSON.parse(orderData);
    order.status = status;
    await kv.set(id, JSON.stringify(order));

    return c.json({ success: true, order });
  } catch (error) {
    console.log(`Error updating order: ${error}`);
    return c.json({ error: "Failed to update order", details: String(error) }, 500);
  }
});

// Get all menu items
app.get("/make-server-c2fce98e/menu", async (c) => {
  try {
    const menuItems = await kv.getByPrefix("menu:");
    const parsedMenu = menuItems.map(m => JSON.parse(m));
    return c.json({ menu: parsedMenu });
  } catch (error) {
    console.log(`Error getting menu: ${error}`);
    return c.json({ error: "Failed to get menu", details: String(error) }, 500);
  }
});

// Add menu item
app.post("/make-server-c2fce98e/menu", async (c) => {
  try {
    const body = await c.req.json();
    const { name, category, price, description, image } = body;

    if (!name || !category || !price) {
      return c.json({ error: "Missing required fields" }, 400);
    }

    const menuId = `menu:${Date.now()}`;
    const menuItem = {
      id: menuId,
      name,
      category,
      price,
      description: description || "",
      image: image || "",
    };

    await kv.set(menuId, JSON.stringify(menuItem));

    return c.json({ success: true, menuItem });
  } catch (error) {
    console.log(`Error adding menu item: ${error}`);
    return c.json({ error: "Failed to add menu item", details: String(error) }, 500);
  }
});

// Update menu item
app.put("/make-server-c2fce98e/menu/:id", async (c) => {
  try {
    const id = c.req.param("id");
    const body = await c.req.json();

    const menuData = await kv.get(id);
    if (!menuData) {
      return c.json({ error: "Menu item not found" }, 404);
    }

    const menuItem = {
      id,
      ...body,
    };

    await kv.set(id, JSON.stringify(menuItem));

    return c.json({ success: true, menuItem });
  } catch (error) {
    console.log(`Error updating menu item: ${error}`);
    return c.json({ error: "Failed to update menu item", details: String(error) }, 500);
  }
});

// Delete menu item
app.delete("/make-server-c2fce98e/menu/:id", async (c) => {
  try {
    const id = c.req.param("id");
    await kv.del(id);
    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting menu item: ${error}`);
    return c.json({ error: "Failed to delete menu item", details: String(error) }, 500);
  }
});

Deno.serve(app.fetch);