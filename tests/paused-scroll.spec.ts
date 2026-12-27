import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

for (const target of ['production', 'standalone'] as const) {
	test(`${target}: paused snow keeps its density across scroll thresholds and applies the current target on resume`, async ({
		page,
		context
	}) => {
		test.setTimeout(60_000);
		const height = 844;
		await page.setViewportSize({ width: 390, height });
		await page.emulateMedia({ reducedMotion: 'no-preference' });
		if (target === 'standalone') await context.setOffline(true);
		await page.goto(
			target === 'production' ? '/' : pathToFileURL(resolve('review/seorii-preview.html')).href
		);
		const snow = page.locator('.snow-background');
		const toggle = page.locator('.snow-toggle');
		const canvas = page.locator('.snow-host canvas');
		await expect(snow).toHaveAttribute('data-ready', 'true');
		await expect(snow).toHaveAttribute('data-snow-amount', '1');
		await canvas.evaluate((element) => element.setAttribute('data-paused-scene', 'same'));
		await toggle.dispatchEvent('click');
		await expect(page.locator('.snow-host')).toHaveAttribute('data-running', 'false');
		for (const top of [1, 0, height / 4, height / 2, (3 * height) / 4, height, 0, height / 2]) {
			await page.evaluate((top) => scrollTo({ top, behavior: 'instant' }), top);
			await page.waitForTimeout(110);
			await expect(snow).toHaveAttribute('data-snow-amount', '1');
			await expect(page.locator('.snow-host [data-control="snowAmount-value"]')).toHaveText('100%');
			await expect(canvas).toHaveAttribute('data-paused-scene', 'same');
			await expect(page.locator('.snow-surface')).toHaveCSS('position', 'sticky');
			const coverage = await canvas.evaluate((element) => {
				const box = element.getBoundingClientRect();
				return box.top <= 0.01 && box.bottom >= innerHeight - 0.01;
			});
			expect(coverage).toBe(true);
		}
		await toggle.dispatchEvent('click');
		await expect(page.locator('.snow-host')).toHaveAttribute('data-running', 'true');
		await expect(snow).toHaveAttribute('data-snow-amount', '0.625');
		await toggle.dispatchEvent('click');
		await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
		await expect(snow).toHaveAttribute('data-snow-amount', '0.625');
		await toggle.dispatchEvent('click');
		await expect(snow).toHaveAttribute('data-snow-amount', '1');
	});
}

test('resuming during the pause transition applies the current density without another scroll', async ({
	page
}) => {
	await page.setViewportSize({ width: 390, height: 800 });
	await page.goto('/');
	const snow = page.locator('.snow-background');
	await expect(snow).toHaveAttribute('data-ready', 'true');
	const held = await page.evaluate(async () => {
		const toggle = document.querySelector<HTMLButtonElement>('.snow-toggle')!;
		await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));
		toggle.click();
		const scrolled = new Promise<void>((resolve) =>
			window.addEventListener('scroll', () => resolve(), { once: true })
		);
		window.scrollTo({ top: 400, behavior: 'instant' });
		await scrolled;
		const amount = document.querySelector('.snow-background')!.getAttribute('data-snow-amount');
		toggle.click();
		return amount;
	});
	expect(held).toBe('1');
	await expect(snow).toHaveAttribute('data-paused', 'false');
	await expect(snow).toHaveAttribute('data-snow-amount', '0.625');
});

test('reduced motion holds the initial population until the preference resumes animation', async ({
	page
}) => {
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await page.goto('/');
	await expect(page.locator('.snow-background')).toHaveAttribute('data-ready', 'true');
	await page.evaluate(() => scrollTo({ top: innerHeight, behavior: 'instant' }));
	await expect(page.locator('.snow-background')).toHaveAttribute('data-snow-amount', '1');
	await expect(page.locator('.snow-host')).toHaveAttribute('data-running', 'false');
	await page.emulateMedia({ reducedMotion: 'no-preference' });
	await expect(page.locator('.snow-host')).toHaveAttribute('data-running', 'true');
	await expect(page.locator('.snow-background')).toHaveAttribute('data-snow-amount', '0.25');
});
