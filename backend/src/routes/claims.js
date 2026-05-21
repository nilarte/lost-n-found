import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import prisma from '../services/prisma.js';
import { requireAuth } from '../middleware/auth.js';
import { sendClaimNotification, sendClaimStatusNotification } from '../services/email.js';

const router = Router();

// GET /api/claims/my
router.get('/my', requireAuth, async (req, res) => {
  const claims = await prisma.claim.findMany({
    where: { claimantId: req.userId },
    include: {
      item: {
        select: {
          id: true,
          title: true,
          type: true,
          status: true,
          images: { select: { filename: true }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: 'desc' },
  });
  res.json(claims);
});

// POST /api/items/:itemId/claims
router.post(
  '/items/:itemId',
  requireAuth,
  [body('message').trim().isLength({ min: 10, max: 500 })],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const item = await prisma.item.findUnique({
      where: { id: req.params.itemId },
      include: { user: { select: { id: true, name: true, email: true } } },
    });
    if (!item) return res.status(404).json({ error: 'Item not found' });
    if (item.userId === req.userId) return res.status(400).json({ error: 'Cannot claim your own item' });
    if (item.status !== 'OPEN') return res.status(400).json({ error: 'Item is no longer open for claims' });

    const existing = await prisma.claim.findFirst({
      where: { itemId: req.params.itemId, claimantId: req.userId },
    });
    if (existing) return res.status(409).json({ error: 'You already submitted a claim for this item' });

    const claimant = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { name: true },
    });

    const claim = await prisma.claim.create({
      data: { itemId: req.params.itemId, claimantId: req.userId, message: req.body.message },
    });

    sendClaimNotification({
      ownerEmail: item.user.email,
      ownerName: item.user.name,
      claimantName: claimant.name,
      itemTitle: item.title,
      itemId: item.id,
    }).catch(console.error);

    res.status(201).json(claim);
  }
);

// PUT /api/claims/:id — owner approves/rejects
router.put(
  '/:id',
  requireAuth,
  [body('status').isIn(['APPROVED', 'REJECTED'])],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const claim = await prisma.claim.findUnique({
      where: { id: req.params.id },
      include: {
        item: { select: { id: true, title: true, userId: true, status: true } },
        claimant: { select: { email: true, name: true } },
      },
    });
    if (!claim) return res.status(404).json({ error: 'Claim not found' });
    if (claim.item.userId !== req.userId) return res.status(403).json({ error: 'Forbidden' });

    const { status } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      const updatedClaim = await tx.claim.update({
        where: { id: req.params.id },
        data: { status },
      });

      if (status === 'APPROVED') {
        await tx.item.update({
          where: { id: claim.item.id },
          data: { status: 'CLAIMED' },
        });
        // Reject all other pending claims
        await tx.claim.updateMany({
          where: { itemId: claim.item.id, id: { not: req.params.id }, status: 'PENDING' },
          data: { status: 'REJECTED' },
        });
      }

      return updatedClaim;
    });

    sendClaimStatusNotification({
      claimantEmail: claim.claimant.email,
      claimantName: claim.claimant.name,
      itemTitle: claim.item.title,
      itemId: claim.item.id,
      status,
    }).catch(console.error);

    res.json(updated);
  }
);

export default router;
