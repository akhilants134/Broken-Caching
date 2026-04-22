const express = require("express");
const { PrismaClient } = require("@prisma/client");
const cors = require("cors");

const app = express();
const prisma = new PrismaClient();

app.use(cors());
app.use(express.json());

const cacheService = require("./cacheService");

// GET /tasks
app.get("/tasks", async (req, res, next) => {
  try {
    const cacheKey = "tasks:list";
    const cached = cacheService.get(cacheKey);
    if (cached) {
      console.log("Serving from cache");
      return res.status(200).json(cached);
    }
    const tasks = await prisma.task.findMany();
    cacheService.set(cacheKey, tasks, 60000); // 1 min TTL
    res.status(200).json(tasks);
  } catch (err) {
    next(err);
  }
});

// GET /tasks/:id
app.get("/tasks/:id", async (req, res, next) => {
  const { id } = req.params;
  const cacheKey = `task:${id}`;
  try {
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.status(200).json(cached);
    }
    const task = await prisma.task.findUnique({
      where: { id: parseInt(id) },
    });
    if (!task) return res.status(404).json({ error: "Task not found" });
    cacheService.set(cacheKey, task, 60000);
    res.status(200).json(task);
  } catch (err) {
    next(err);
  }
});

// POST /tasks
app.post("/tasks", async (req, res, next) => {
  const { title, description, price } = req.body;
  try {
    if (!title || !description || price === undefined) {
      return res
        .status(400)
        .json({ error: "Title, description, and price are required" });
    }
    const newTask = await prisma.task.create({
      data: { title, description, price: parseFloat(price) },
    });
    // Invalidate all tasks list cache
    cacheService.del("tasks:list");
    res.status(201).json(newTask);
  } catch (err) {
    next(err);
  }
});

// DELETE /tasks/:id
app.delete("/tasks/:id", async (req, res, next) => {
  const { id } = req.params;
  try {
    await prisma.task.delete({
      where: { id: parseInt(id) },
    });
    // Invalidate both the list and the specific task cache
    cacheService.del("tasks:list");
    cacheService.del(`task:${id}`);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

const PORT = 5000;
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: "Internal Server Error" });
});
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
