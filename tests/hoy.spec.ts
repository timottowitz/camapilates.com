import { test, expect } from './test';
import daily from '../src/content/daily-sessions.json' with { type: 'json' };
import course from '../src/content/online-course.json' with { type: 'json' };

const lessons = course.chapters.flatMap((chapter) => chapter.lessons);
const title = (id: string) => lessons.find((lesson) => lesson.id === id)!.title;

test.use({ viewport: { width: 390, height: 844 } });

test.describe('One session a day', () => {
  test('opens on day 1 and remembers a favorite', async ({ page }) => {
    await page.goto(daily.path);
    await expect(page.getByRole('heading', { level: 2, name: daily.days[0].title })).toBeVisible();
    await page.getByRole('button', { name: `Favorita: ${title(daily.days[0].lessons[0])}` }).click();
    await page.reload();
    await page.getByRole('button', { name: 'Favoritas', exact: true }).click();
    await expect(page.getByRole('button', { name: `Favorita: ${title(daily.days[0].lessons[0])}` })).toHaveAttribute('aria-pressed', 'true');
  });

  // These need the real backend, which turns away GitHub's runners.
  test('a free day plays and a later day is locked', async ({ page }) => {
    test.skip(Boolean(process.env.CI), 'needs the live backend');
    await page.goto(daily.path);
    await page.getByRole('button', { name: 'Empezar' }).click();
    const video = page.locator('video');
    await expect(video).toBeVisible();
    expect(await video.evaluate(async (el: HTMLVideoElement) => { el.muted = true; await el.play(); return el.duration; })).toBeGreaterThan(5);
    await page.getByRole('button', { name: /Siguiente:/ }).click();
    await expect(page.getByRole('dialog')).toContainText(title(daily.days[0].lessons[1]));
    await page.goBack();
    await expect(page.getByRole('dialog')).toBeHidden();

    const locked = daily.days[daily.freeDays];
    await page.getByRole('group', { name: 'Elegir día' }).getByRole('button').nth(daily.freeDays).click();
    await expect(page.getByRole('button', { name: 'Empezar' })).toBeHidden();
    await page.getByRole('button', { name: new RegExp(`^${title(locked.lessons[1])}`) }).or(page.getByRole('button', { name: title(locked.lessons[1]) })).first().click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expect(page.locator('video')).toHaveCount(0);
    await expect(page.getByRole('dialog').getByRole('link', { name: /Desbloquear/ })).toHaveAttribute('href', course.checkoutUrl);
  });
});

for (const path of ['/', '/certificacion-pilates']) {
  test(`${path} leads to the daily lesson`, async ({ page }) => {
    await page.goto(path);
    await page.getByRole('link', { name: 'Ver la lección de hoy' }).click();
    await expect(page).toHaveURL(/\/hoy$/);
  });
}
