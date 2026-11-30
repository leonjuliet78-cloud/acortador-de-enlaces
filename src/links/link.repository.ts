import type { Pool } from '../shared/db.ts';
import { encodeBase62 } from '../shared/base62.ts';
import type { Link, LinkInput, LinkStats } from './link.model.ts';

type LinkRow = {
    id: number;
    original_url: string;
    code: string | null;
    clicks: number;
    created_at: Date;
};

const COLUMNS = 'id, original_url, code, clicks, created_at';

function toLink(row: LinkRow): Link {
    return {
        id: row.id,
        originalUrl: row.original_url,
        code: row.code ?? encodeBase62(row.id),
        clicks: row.clicks,
        createdAt: row.created_at.toISOString(),
    };
}

export function createLinkRepository(pool: Pool) {
    return {
        async list(): Promise<Link[]> {
            const { rows } = await pool.query<LinkRow>(
                `SELECT ${COLUMNS} FROM links ORDER BY created_at DESC, id DESC LIMIT 500`,
            );
            return rows.map(toLink);
        },

        async findById(id: number): Promise<Link | null> {
            const { rows } = await pool.query<LinkRow>(`SELECT ${COLUMNS} FROM links WHERE id = $1`, [id]);
            const row = rows[0];
            return row ? toLink(row) : null;
        },

        async findByCode(code: string): Promise<Link | null> {
            const { rows } = await pool.query<LinkRow>(`SELECT ${COLUMNS} FROM links WHERE code = $1`, [code]);
            const row = rows[0];
            return row ? toLink(row) : null;
        },

        async create(input: LinkInput): Promise<Link> {
            const client = await pool.connect();
            try {
                await client.query('BEGIN');

                const { rows } = await client.query<LinkRow>(
                    `INSERT INTO links (original_url, code, clicks) VALUES ($1, NULL, 0) RETURNING ${COLUMNS}`,
                    [input.originalUrl],
                );
                const inserted = rows[0]!;
                const code = encodeBase62(inserted.id);

                const updatedRes = await client.query<LinkRow>(
                    `UPDATE links SET code = $2 WHERE id = $1 RETURNING ${COLUMNS}`,
                    [inserted.id, code],
                );

                await client.query('COMMIT');
                return toLink(updatedRes.rows[0]!);
            } catch (error) {
                await client.query('ROLLBACK');
                throw error;
            } finally {
                client.release();
            }
        },

        async registerClick(code: string): Promise<Link | null> {
            const { rows } = await pool.query<LinkRow>(
                `UPDATE links SET clicks = clicks + 1 WHERE code = $1 RETURNING ${COLUMNS}`,
                [code],
            );
            const row = rows[0];
            return row ? toLink(row) : null;
        },

        async remove(id: number): Promise<boolean> {
            const result = await pool.query('DELETE FROM links WHERE id = $1', [id]);
            return (result.rowCount ?? 0) > 0;
        },

        async getStats(): Promise<LinkStats> {
            const summaryRes = await pool.query<{ total_links: string; total_clicks: string }>(
                `SELECT
           COUNT(*)::text AS total_links,
           COALESCE(SUM(clicks), 0)::text AS total_clicks
         FROM links`,
            );

            const topRes = await pool.query<LinkRow>(
                `SELECT ${COLUMNS} FROM links ORDER BY clicks DESC, id ASC LIMIT 10`,
            );

            const summary = summaryRes.rows[0]!;
            return {
                totalLinks: Number(summary.total_links),
                totalClicks: Number(summary.total_clicks),
                topLinks: topRes.rows.map((r) => ({
                    id: r.id,
                    code: r.code ?? encodeBase62(r.id),
                    originalUrl: r.original_url,
                    clicks: r.clicks,
                })),
            };
        },
    };
}

export type LinkRepository = ReturnType<typeof createLinkRepository>;