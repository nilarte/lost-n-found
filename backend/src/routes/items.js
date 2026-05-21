import { Router } from 'express';
import { body, query, validationResult } from 'express-validator';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import prisma from '../services/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const router = Router();

const CATEGORIES = ['Electronics', 'Clothing', 'Accessories', 'Documents', 'Keys', 'Bags', 'Other'];

const itemSelect = {
  id: true,
  type: true,
  title: true,
  description: true,
  category: true,
  location: true,
  status: true,
  createdAt: true,
  updatedAt: true,
  user: { select: { id: true, name: true } },
  images: { select: { id: true, filename: true } },
  _count: { select: { claims: true } },
};

// GET /api/items
router.get(
  '/',
  [
    query('type').optional().isIn(['LOST', 'FOUND']),
    query('status').optional().isIn(['OPEN', 'CLAIMED', 'RESOLVED']),
    query('category').optional().isString(),
    query('q').optional().isString(),
    query('page').optional().isInt({ min: 1 }),
    query('limit').optional().isInt({ min: 1, max: 50 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { type, status, category, q, page = 1, limit = 20 } = req.query;
    const skip = (Number(page) - 1) * Number(limit);

    const where = {
      ...(type && { type }),
      ...(status ? { status } : { status: { not: 'RESOLVED' } }),
      ...(category && { category }),
      ...(q && {
        OR: [
          { title: { contains: q, mode: 'insensitive' } },
          { description: { contains: q, mode: 'insensitive' } },
          { location: { contains: q, mode: 'insensitive' } },
        ],
      }),
    };

    const [items, total] = await Promise.all([
      prisma.item.findMany({
        where,
        select: itemSelect,
        orderBy: { createdAt: 'desc' },
        skip,
        take: Number(limit),
      }),
      prisma.item.count({ where }),
    ]);

    res.json({ items, total, page: Number(page), limit: Number(limit) });
  }
);

// GET /api/items/my
router.get('/my', requireAuth, async (req, res) => {
  const items = await prisma.item.findMany({
    where: { userId: req.userId },
    select: itemSelect,
    orderBy: { createdAt: 'desc' },
  });
  res.json(items);
});

// GET /api/items/categories
router.get('/categories', (_req, res) => res.json(CATEGORIES));

// GET /api/items/:id
router.get('/:id', async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: req.params.id },
    select: {
      ...itemSelect,
      claims: {
        select: {
          id: true,
          message: true,
          status: true,
          createdAt: true,
          claimant: { select: { id: true, name: true, email: true } },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });
  if (!item) return res.status(404).json({ error: 'Item not found' });
  res.json(item);
});

// POST /api/items
router.post(
  '/',
  requireAuth,
  upload.array('images', 5),
  [
    body('type').isIn(['LOST', 'FOUND']),
    body('title').trim().isLength({ min: 3, max: 100 }),
    body('description').trim().isLength({ min: 10, max: 1000 }),
    body('category').isIn(CATEGORIES),
    body('location').trim().notEmpty(),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      // Clean up uploaded files on validation failure
      (req.files || []).forEach((f) => fs.unlink(f.path, () => {}));
      return res.status(400).json({ errors: errors.array() });
    }

    const { type, title, description, category, location } = req.body;
    const images = (req.files || []).map((f) => ({ filename: f.filename }));

    const item = await prisma.item.create({
      data: {
        type,
        title,
        description,
        category,
        location,
        userId: req.userId,
        images: { create: images },
      },
      select: itemSelect,
    });

    res.status(201).json(item);
  }
);

// PUT /api/items/:id
router.put(
  '/:id',
  requireAuth,
  [
    body('title').optional().trim().isLength({ min: 3, max: 100 }),
    body('description').optional().trim().isLength({ min: 10, max: 1000 }),
    body('category').optional().isIn(CATEGORIES),
    body('location').optional().trim().notEmpty(),
    body('status').optional().isIn(['OPEN', 'CLAIMED', 'RESOLVED']),
  ],
  async (req, res) => {
    const item = await prisma.item.findUnique({ where: { id: req.params.id } });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (item.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });

    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { title, description, category, location, status } = req.body;
    const updated = await prisma.item.update({
      where: { id: req.params.id },
      data: { title, description, category, location, status },
      select: itemSelect,
    });
    res.json(updated);
  }
);

// DELETE /api/items/:id
router.delete('/:id', requireAuth, async (req, res) => {
  const item = await prisma.item.findUnique({
    where: { id: req.params.id },
    include: { images: true },
  });
  if (!item) return res.status(404).json({ error: 'Item not found' });
  if (item.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });

  const uploadDir = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads');
  item.images.forEach((img) => fs.unlink(path.join(uploadDir, img.filename), () => {}));

  await prisma.item.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;
