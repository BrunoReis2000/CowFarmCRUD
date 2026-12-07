// Import
require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const basicAuth = require('express-basic-auth');
const path = require('path');
const Cow = require('./models/cows');
const Sheep = require('./models/sheeps');

const app = express();

// -------------------------
// Server config
// -------------------------
const PORT = process.env.PORT;  // Fly provides PORT
const HOST = "0.0.0.0";                 // Must bind to 0.0.0.0 on Fly

// -------------------------
// MongoDB connection
// -------------------------
mongoose.connect(process.env.DB_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
    serverSelectionTimeoutMS: 10000, // fast fail if unreachable
});

const db = mongoose.connection;
db.on('error', (err) => console.error("MongoDB connection error:", err));
db.once('open', () => {
    console.log("Connected to MongoDB");
    startChangeStreamWatcher();
});
db.on('disconnected', () => {
    stopChangeStreamWatcher();
});

// -------------------------
// Change stream + SSE refresh
// -------------------------
let cowStream = null;
let sheepStream = null;
let changeStreamStarted = false;
const sseClients = new Set();

function broadcastRefresh(payload) {
    const data = `data: ${JSON.stringify(payload)}\n\n`;
    for (const res of sseClients) {
        try {
            res.write(data);
        } catch (e) {
            sseClients.delete(res);
        }
    }
}

function startChangeStreamWatcher() {
    if (changeStreamStarted) return;
    if (mongoose.connection.readyState !== 1) return;

    try {
        cowStream = Cow.watch();
        sheepStream = Sheep.watch();
        changeStreamStarted = true;

        cowStream.on('change', (change) => {
            broadcastRefresh({ collection: 'cows', operationType: change.operationType });
        });

        sheepStream.on('change', (change) => {
            broadcastRefresh({ collection: 'sheeps', operationType: change.operationType });
        });
    } catch (err) {
        console.warn('[CHANGE STREAM] Failed to start watcher:', err.message);
    }
}

function stopChangeStreamWatcher() {
    try {
        if (cowStream) cowStream.close();
        if (sheepStream) sheepStream.close();
    } catch (err) {
        console.warn('[CHANGE STREAM] Failed to stop watcher:', err.message);
    } finally {
        cowStream = null;
        sheepStream = null;
        changeStreamStarted = false;
    }
}

// -------------------------
// Middleware
// -------------------------
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// External keepalive endpoint (must remain before Basic Auth)
app.get('/keepalive', async (req, res) => {
    try {
        if (mongoose.connection.readyState !== 1) {
            return res.status(503).json({
                ok: false,
                message: 'MongoDB is not connected'
            });
        }

        await mongoose.connection.db.admin().ping();
        await Cow.findOne().select('_id').lean();

        res.set('Cache-Control', 'no-store');
        return res.status(200).json({
            ok: true,
            message: 'MongoDB responded'
        });
    } catch (err) {
        console.error('Keepalive failed:', err);
        return res.status(500).json({
            ok: false,
            message: 'MongoDB keepalive failed'
        });
    }
});

// Basic Auth (optional)
if (process.env.USER && process.env.PASSWORD) {
    app.use(basicAuth({
        users: { [process.env.USER]: process.env.PASSWORD },
        challenge: true,
        realm: "CowManager"
    }));
}

// Static files
app.use(express.static(path.resolve('components')));
app.use('/favicons', express.static(path.join(__dirname, 'components/favicons')));
app.use(express.static("uploads")); // optional, only if volume mounted

// Session
app.use(session({
    secret: process.env.SECRET || 'fallback_secret',
    saveUninitialized: true,
    resave: false,
    cookie: {
        secure: false,  // HTTPS not required inside Fly container
        maxAge: 1000 * 60 * 60 * 24  // 1 day
    }
}));

app.use((req, res, next) => {
    res.locals.message = req.session.message;
    next();
});

// Server-Sent Events endpoint for live refresh
app.get('/events', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    res.write('event: connected\n');
    res.write('data: ok\n\n');

    sseClients.add(res);

    req.on('close', () => {
        sseClients.delete(res);
    });
});

// -------------------------
// Template engine
// -------------------------
app.set('view engine', 'ejs');
if (process.env.NODE_ENV === "production") app.set("view cache", true);

// -------------------------
// Routes
// -------------------------
app.use("", require('./routes/routes'));

// -------------------------
// Start server (only once)
// -------------------------
app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
});
