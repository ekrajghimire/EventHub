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
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Helper to generate unique IDs
const generateId = () => crypto.randomUUID();

// Health check endpoint
app.get("/make-server-755a28eb/health", (c) => {
  return c.json({ status: "ok" });
});

// Events endpoints
app.post("/make-server-755a28eb/events", async (c) => {
  try {
    const body = await c.req.json();
    const eventId = generateId();
    const event = {
      id: eventId,
      ...body,
      createdAt: new Date().toISOString(),
      ticketsSold: 0,
      attendeesCheckedIn: 0,
    };

    await kv.set(`event:${eventId}`, event);

    // Add to events list
    const eventsList = await kv.get("events:list") || [];
    eventsList.push(eventId);
    await kv.set("events:list", eventsList);

    return c.json({ success: true, event });
  } catch (error) {
    console.log(`Error creating event: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-755a28eb/events", async (c) => {
  try {
    const eventsList = await kv.get("events:list") || [];
    const events = await kv.mget(eventsList.map(id => `event:${id}`));
    return c.json({ success: true, events: events.filter(Boolean) });
  } catch (error) {
    console.log(`Error fetching events: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-755a28eb/events/:id", async (c) => {
  try {
    const eventId = c.req.param("id");
    const event = await kv.get(`event:${eventId}`);

    if (!event) {
      return c.json({ success: false, error: "Event not found" }, 404);
    }

    return c.json({ success: true, event });
  } catch (error) {
    console.log(`Error fetching event: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.put("/make-server-755a28eb/events/:id", async (c) => {
  try {
    const eventId = c.req.param("id");
    const body = await c.req.json();
    const existingEvent = await kv.get(`event:${eventId}`);

    if (!existingEvent) {
      return c.json({ success: false, error: "Event not found" }, 404);
    }

    const updatedEvent = { ...existingEvent, ...body };
    await kv.set(`event:${eventId}`, updatedEvent);

    return c.json({ success: true, event: updatedEvent });
  } catch (error) {
    console.log(`Error updating event: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.delete("/make-server-755a28eb/events/:id", async (c) => {
  try {
    const eventId = c.req.param("id");
    await kv.del(`event:${eventId}`);

    // Remove from events list
    const eventsList = await kv.get("events:list") || [];
    const updatedList = eventsList.filter(id => id !== eventId);
    await kv.set("events:list", updatedList);

    // Clean up related data
    const registrations = await kv.getByPrefix(`registration:event:${eventId}`);
    if (registrations.length > 0) {
      const keysToDelete = registrations.map(r => `registration:event:${eventId}:${r.id}`);
      await kv.mdel(keysToDelete);
    }

    return c.json({ success: true });
  } catch (error) {
    console.log(`Error deleting event: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Registration endpoints
app.post("/make-server-755a28eb/events/:eventId/register", async (c) => {
  try {
    const eventId = c.req.param("eventId");
    const body = await c.req.json();

    const event = await kv.get(`event:${eventId}`);
    if (!event) {
      return c.json({ success: false, error: "Event not found" }, 404);
    }

    // Check capacity
    if (event.capacity && event.ticketsSold >= event.capacity) {
      return c.json({ success: false, error: "Event is at full capacity" }, 400);
    }

    const registrationId = generateId();
    const registration = {
      id: registrationId,
      eventId,
      ...body,
      registeredAt: new Date().toISOString(),
      checkedIn: false,
      checkedInAt: null,
    };

    await kv.set(`registration:event:${eventId}:${registrationId}`, registration);

    // Update event ticket count
    event.ticketsSold = (event.ticketsSold || 0) + 1;
    await kv.set(`event:${eventId}`, event);

    return c.json({ success: true, registration });
  } catch (error) {
    console.log(`Error creating registration: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

app.get("/make-server-755a28eb/events/:eventId/registrations", async (c) => {
  try {
    const eventId = c.req.param("eventId");
    const registrations = await kv.getByPrefix(`registration:event:${eventId}:`);

    return c.json({
      success: true,
      registrations: registrations
    });
  } catch (error) {
    console.log(`Error fetching registrations: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Check-in endpoint
app.post("/make-server-755a28eb/registrations/:id/checkin", async (c) => {
  try {
    const registrationId = c.req.param("id");

    // Find the registration
    const allRegistrations = await kv.getByPrefix(`registration:event:`);
    const registration = allRegistrations.find(r => r.id === registrationId);

    if (!registration) {
      return c.json({ success: false, error: "Registration not found" }, 404);
    }

    if (registration.checkedIn) {
      return c.json({ success: false, error: "Already checked in" }, 400);
    }

    registration.checkedIn = true;
    registration.checkedInAt = new Date().toISOString();

    // Construct the key from the registration data
    const registrationKey = `registration:event:${registration.eventId}:${registrationId}`;
    await kv.set(registrationKey, registration);

    // Update event checked-in count
    const event = await kv.get(`event:${registration.eventId}`);
    if (event) {
      event.attendeesCheckedIn = (event.attendeesCheckedIn || 0) + 1;
      await kv.set(`event:${registration.eventId}`, event);
    }

    return c.json({ success: true, registration });
  } catch (error) {
    console.log(`Error checking in attendee: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// Analytics endpoint
app.get("/make-server-755a28eb/analytics", async (c) => {
  try {
    const eventsList = await kv.get("events:list") || [];
    const events = await kv.mget(eventsList.map(id => `event:${id}`));
    const validEvents = events.filter(Boolean);

    const totalEvents = validEvents.length;
    const totalTicketsSold = validEvents.reduce((sum, e) => sum + (e.ticketsSold || 0), 0);
    const totalCheckedIn = validEvents.reduce((sum, e) => sum + (e.attendeesCheckedIn || 0), 0);

    const upcomingEvents = validEvents.filter(e => new Date(e.date) > new Date()).length;
    const pastEvents = validEvents.filter(e => new Date(e.date) <= new Date()).length;

    return c.json({
      success: true,
      analytics: {
        totalEvents,
        totalTicketsSold,
        totalCheckedIn,
        upcomingEvents,
        pastEvents,
        events: validEvents.map(e => ({
          id: e.id,
          name: e.name,
          date: e.date,
          ticketsSold: e.ticketsSold || 0,
          attendeesCheckedIn: e.attendeesCheckedIn || 0,
          capacity: e.capacity,
        })),
      },
    });
  } catch (error) {
    console.log(`Error fetching analytics: ${error}`);
    return c.json({ success: false, error: error.message }, 500);
  }
});

Deno.serve(app.fetch);