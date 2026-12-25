import { test, expect } from '@playwright/test';
import course from '../src/content/online-course.json' with { type: 'json' };

test.describe('Online course', () => {
  test('page shows the price, the lessons and the checkout link', async ({ page }) => {
    await page.goto(course.path);

    await expect(page.getByRole('heading', { level: 1 })).toContainText('Curso de Pilates en línea');
    await expect(page.getByText(`$${course.price} ${course.currency}`).first()).toBeVisible();
    for (const chapter of course.chapters) {
      const section = page.locator('details').filter({ has: page.getByRole('heading', { level: 3, name: chapter.title, exact: true }) });
      if ((await section.getAttribute('open')) === null) await section.locator('summary').click();
      for (const lesson of chapter.lessons) {
        await expect(section.getByRole('heading', { level: 4, name: lesson.title, exact: true })).toBeVisible();
      }
    }
    for (const link of await page.getByRole('link', { name: 'Comprar el curso' }).all()) {
      await expect(link).toHaveAttribute('href', course.checkoutUrl);
    }
  });

  test('free preview lessons play before paying', async ({ page }) => {
    await page.goto(course.path);
    for (const preview of course.previews) {
      const video = page.getByLabel(`Lección de muestra: ${preview.title}`);
      const duration = await video.evaluate(async (el: HTMLVideoElement) => {
        el.muted = true;
        await el.play();
        return el.duration;
      });
      expect(Math.round(duration)).toBe(preview.seconds);
    }
  });

  test('home page links to it', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('contentinfo').getByRole('link', { name: 'Curso de Pilates en Línea' }).click();
    await expect(page).toHaveURL(new RegExp(`${course.path}$`));
  });
});
