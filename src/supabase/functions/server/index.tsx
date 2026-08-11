import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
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
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Create Supabase client for admin operations
const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
);

// Health check endpoint
app.get("/make-server-a1909d0a/health", (c) => {
  return c.json({ status: "ok" });
});

// Sign up endpoint
app.post("/make-server-a1909d0a/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    // Create user with Supabase Auth
    const { data, error } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || email.split('@')[0] },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ 
      success: true, 
      user: {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name
      }
    });
  } catch (error) {
    console.log(`Signup exception: ${error}`);
    return c.json({ error: "Failed to create account" }, 500);
  }
});

// Get user's checklists
app.get("/make-server-a1909d0a/checklists", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (authError || !user?.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const checklists = await kv.getByPrefix(`checklist:${user.id}:`);
    
    return c.json({ checklists: checklists || [] });
  } catch (error) {
    console.log(`Get checklists error: ${error}`);
    return c.json({ error: "Failed to fetch checklists" }, 500);
  }
});

// Create a new checklist
app.post("/make-server-a1909d0a/checklists", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (authError || !user?.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const body = await c.req.json();
    const { title, color } = body;

    if (!title) {
      return c.json({ error: "Title is required" }, 400);
    }

    const checklistId = `${Date.now()}`;
    const checklist = {
      id: checklistId,
      title,
      color: color || "#1E88E5",
      items: [],
      createdAt: new Date().toISOString(),
    };

    await kv.set(`checklist:${user.id}:${checklistId}`, checklist);

    return c.json({ checklist });
  } catch (error) {
    console.log(`Create checklist error: ${error}`);
    return c.json({ error: "Failed to create checklist" }, 500);
  }
});

// Update a checklist
app.put("/make-server-a1909d0a/checklists/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (authError || !user?.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const checklistId = c.req.param('id');
    const body = await c.req.json();

    const key = `checklist:${user.id}:${checklistId}`;
    const existingChecklist = await kv.get(key);

    if (!existingChecklist) {
      return c.json({ error: "Checklist not found" }, 404);
    }

    const updatedChecklist = {
      ...existingChecklist,
      ...body,
      id: checklistId, // Ensure ID doesn't change
    };

    await kv.set(key, updatedChecklist);

    return c.json({ checklist: updatedChecklist });
  } catch (error) {
    console.log(`Update checklist error: ${error}`);
    return c.json({ error: "Failed to update checklist" }, 500);
  }
});

// Delete a checklist
app.delete("/make-server-a1909d0a/checklists/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);
    
    if (authError || !user?.id) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const checklistId = c.req.param('id');
    const key = `checklist:${user.id}:${checklistId}`;

    await kv.del(key);

    return c.json({ success: true });
  } catch (error) {
    console.log(`Delete checklist error: ${error}`);
    return c.json({ error: "Failed to delete checklist" }, 500);
  }
});

Deno.serve(app.fetch);
