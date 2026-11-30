import { Router } from 'express';
import { z } from 'zod';
import { LinkInput } from './link.model.ts';
import type { LinkRepository } from './link.repository.ts';

const IdParam = z.coerce.number().int().positive();
const CodeParam = z.string().trim().min(1).max(32).regex(/^[0-9A-Za-z_-]+$/);

export function createLinkRouter(links: LinkRepository): Router {
    const router = Router();

    router.get('/', async (_req, res) => {
        res.json(await links.list());
    });

    router.get('/stats', async (_req, res) => {
        res.json(await links.getStats());
    });

    router.get('/code/:code', async (req, res) => {
        const code = CodeParam.parse(req.params.code);
        const link = await links.findByCode(code);
        if (!link) {
            res.status(404).json({ error: 'Enlace no encontrado' });
            return;
        }
        res.json(link);
    });

    router.post('/code/:code/click', async (req, res) => {
        const code = CodeParam.parse(req.params.code);
        const link = await links.registerClick(code);
        if (!link) {
            res.status(404).json({ error: 'Enlace no encontrado' });
            return;
        }
        res.json(link);
    });

    router.get('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const link = await links.findById(id);
        if (!link) {
            res.status(404).json({ error: 'Enlace no encontrado' });
            return;
        }
        res.json(link);
    });

    router.post('/', async (req, res) => {
        const input = LinkInput.parse(req.body);
        const created = await links.create(input);
        res.status(201).json(created);
    });

    router.delete('/:id', async (req, res) => {
        const id = IdParam.parse(req.params.id);
        const removed = await links.remove(id);
        res.status(removed ? 204 : 404).end();
    });

    return router;
}