import { z } from 'zod';

export const LinkInput = z.object({
    originalUrl: z
        .string()
        .trim()
        .min(1, 'La URL es obligatoria')
        .max(2048, 'La URL no puede superar los 2048 caracteres')
        .url('Debe ser una URL válida')
        .refine(
            (value) => value.startsWith('http://') || value.startsWith('https://'),
            'Solo se permiten enlaces http o https',
        ),
});

export type LinkInput = z.infer<typeof LinkInput>;

export type Link = {
    id: number;
    originalUrl: string;
    code: string;
    clicks: number;
    createdAt: string;
};

export type LinkStats = {
    totalLinks: number;
    totalClicks: number;
    topLinks: Array<{
        id: number;
        code: string;
        originalUrl: string;
        clicks: number;
    }>;
};