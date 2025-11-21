// app.js  -  Todo app
//---------------------------------------------------------------//
const express   = require("express");
const cors      = require("cors");
const dotenv    = require("dotenv");
const { MongoClient, ObjectId } = require("mongodb");

// ----------------------------------------------------------------
// 1. Basic server & DB setup
// ----------------------------------------------------------------
dotenv.config();                         // loads .env with PASSWORD
const app    = express();
const PORT   = 3000;                     // front-end fetches localhost:3000

app.use(cors());
app.use(express.json());                // parses JSON bodies

const client = new MongoClient(
  'mongodb+srv://lilcozykids555:prathana890@cluster0.d3pypsd.mongodb.net/todoapp?retryWrites=true&w=majority&appName=Cluster0'
);


function todos() {
  return client.db("database").collection("todos");
}

// ensure DB connection once at startup
client.connect().then(() => console.log("🗄️  MongoDB connected"));

// ----------------------------------------------------------------
// 2. REST endpoints
// ----------------------------------------------------------------

// CREATE  ─────────────────────────────────────────────────────────
app.post("/todos", async (req, res, next) => {
  try {
    const {
      text,
      dueDate = null,
      category = null,
      priority = null,
      tags = [],
      notes = "",
    } = req.body;

    const result = await todos().insertOne({
      text,
      status: "pending",
      createdAt: new Date(),
      dueDate,
      category,
      priority,
      tags,
      notes,
    });

    res.json(result.insertedId); // front-end stores this as _id
  } catch (err) {
    next(err);
  }
});

// READ  ───────────────────────────────────────────────────────────
app.get("/todos", async (_req, res, next) => {
  try {
    const all = await todos()
      .find()
      .sort({ createdAt: -1 })
      .toArray();
    res.json(all);
  } catch (err) {
    next(err);
  }
});

// UPDATE  ─────────────────────────────────────────────────────────
app.patch("/todos/:id", async (req, res, next) => {
  try {
    const {
      text,
      status,
      dueDate,
      category,
      priority,
      tags,
      notes,
    } = req.body;

    await todos().updateOne(
      { _id: new ObjectId(req.params.id) },
      {
        $set: {
          text,
          status,
          dueDate,
          category,
          priority,
          tags,
          notes,
        },
      }
    );

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// DELETE  ─────────────────────────────────────────────────────────
app.delete("/todos/:id", async (req, res, next) => {
  try {
    await todos().deleteOne({ _id: new ObjectId(req.params.id) });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ----------------------------------------------------------------
// 3. Error handling & start
// ----------------------------------------------------------------
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});

app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

app.listen(PORT, () =>
  console.log(`🚀  Todo API listening on http://localhost:${PORT}`)
);

// test route for connection check
app.get('/api/test', (req, res) => {
  res.json({ message: 'API is working!' });
});

// error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal Server Error' });
});

app.listen(PORT, () =>
  console.log(`🚀  Todo API listening on http://localhost:${PORT}`)
);
