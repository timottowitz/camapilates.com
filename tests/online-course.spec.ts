import { test, expect } from '@playwright/test';
import course from '../src/content/online-course.json' with { type: 'json' };

test.describe('Online course', () => {
  test('page shows the price, the lessons and the checkout link', async ({ page }) => {
    await page.goto(course.path);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Curso de Pilates en línea');
    await expect(page.getByText(`$${course.price} ${course.currency}`).first()).toBeVisible();
    for (const lesson of course.lessons) {
      await expect(page.getByRole('heading', { name: lesson.title })).toBeVisible();
    }
    for (const link of await page.getByRole('link', { name: 'Comprar el curso' }).all()) {
      await expect(link).toHaveAttribute('href', course.checkoutUrl);
    }
  });

  test('home page links to it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: 'Curso de Pilates en Línea' }).click();
    await expect(page).toHaveURL(new RegExp(`${course.path}$`));
  });
});
