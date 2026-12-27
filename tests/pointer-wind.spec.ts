import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { expect, test } from '@playwright/test';

test.use({ viewport: { width: 390, height: 500 } });

for (const target of ['production', 'standalone'] as const) {
	test(`${target}: left and right mouse movement reaches the snow engine`, async ({
		page,
		context
	}) => {
		if (target === 'standalone') await context.setOffline(true);
		await page.goto(
			target === 'production' ? '/' : pathToFileURL(resolve('review/seorii-preview.html')).href
		);
		await expect(page.locator('.snow-background')).toHaveAttribute('data-ready', 'true');
		const host = page.locator('.snow-host');
		await expect(host).toHaveAttribute('data-running', 'true');
		await expect(host.locator('input[data-control="pointerWind"]')).toBeChecked();
		const stage = host.locator('.snow-stage');
		await stage.evaluate((element) => {
			element.addEventListener('pointermove', (event) => {
				element.setAttribute('data-test-movement-x', String((event as PointerEvent).movementX));
			});
		});

		await page.mouse.move(90, 120);
		await page.mouse.move(140, 120);
		await expect(stage).toHaveAttribute('data-test-movement-x', '50');
		await page.mouse.move(90, 120);
		await expect(stage).toHaveAttribute('data-test-movement-x', '-50');
	});
}
