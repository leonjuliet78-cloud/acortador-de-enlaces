import { expect, test } from '@playwright/test';

test('acorta una URL valida y la muestra en mis enlaces y metricas', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Acortador de enlaces');

  const url = `https://ejemplo.com/recurso-${Date.now()}`;
  await page.getByLabel('URL original').fill(url);
  await page.getByRole('button', { name: 'Acortar' }).click();

  await expect(page.getByText('Enlace corto generado:')).toBeVisible();

  await page.getByRole('button', { name: 'Mis enlaces' }).click();
  await expect(page.getByText(url)).toBeVisible();

  await page.getByRole('button', { name: 'Métricas y detalle' }).click();
  await expect(page.getByText('Total de enlaces')).toBeVisible();
});

test('muestra un error si la URL esta vacia', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Acortar' }).click();
  await expect(page.getByRole('alert')).toHaveText('La URL es obligatoria.');
});