import { test, expect } from '@playwright/test';

// Walks the order flow up to the last step. It never submits: this suite runs against the live
// backend, and a submitted order would land in the team's inbox.
test('order flow: product, delivery and contact steps', async ({ page }) => {
  await page.goto('/pedido/reformer-clasico-maple-pl001?cantidad=4');

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Tu pedido');
  // The quantity from the product page carries over, and the counter moves it one at a time.
  const quantity = page.getByRole('textbox', { name: 'Cantidad' });
  await expect(quantity).toHaveValue('4');
  await expect(page.getByRole('button', { name: /^4/ })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Agregar una unidad' }).click();
  await expect(quantity).toHaveValue('5');
  await page.getByRole('button', { name: /Continuar con la entrega/ }).click();

  // Continuing with an empty address lists what is missing and stays on the step.
  await expect(page).toHaveURL(/paso=2/);
  await page.getByRole('button', { name: /^Continuar/ }).click();
  await expect(page.locator('#pedido-entrega [role=alert]')).toHaveCount(3);

  // A pasted postal code with extra text is reduced to its digits and names the state.
  await page.getByLabel('Código postal').fill('C.P. 44100');
  await expect(page.getByLabel('Código postal')).toHaveValue('44100');
  await expect(page.getByText('Enviamos a Jalisco.')).toBeVisible();
  await page.getByLabel('Ciudad o municipio').fill('Guadalajara');
  await page.getByLabel('Calle y número').fill('Av. Vallarta 1000');
  await expect(page.locator('#pedido-entrega [role=alert]')).toHaveCount(0);
  await page.getByRole('button', { name: /^Continuar/ }).click();

  await expect(page).toHaveURL(/paso=3/);
  await expect(page.getByRole('button', { name: /Enviar pedido/ })).toBeVisible();

  // The last step asks for full name, WhatsApp and email, with no channel question.
  await expect(page.getByLabel('Nombre completo')).toBeVisible();
  await expect(page.getByText('¿Por dónde prefieres recibirla?')).toHaveCount(0);
  await page.getByRole('button', { name: /Enviar pedido/ }).click();
  await expect(page.locator('#pedido-contacto [role=alert]')).toHaveCount(3);

  // The browser's back button returns to the previous step with the address kept.
  await page.goBack();
  await expect(page.getByLabel('Calle y número')).toHaveValue('Av. Vallarta 1000');
});

test('order flow: an unknown product goes to the shop', async ({ page }) => {
  await page.goto('/pedido/no-existe');
  await expect(page).toHaveURL(/\/shop$/);
});

test('payment page: an unknown order number says so', async ({ page }) => {
  await page.goto('/pedido/pago?pedido=EDW-000000-XXXX');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('No encontramos ese pedido');
});
