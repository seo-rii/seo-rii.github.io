import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import type { InkSnowAPI, InkSnowOptions } from '../vendor/ink-snow/engine.js';

type PresentedFrame = { scrollTop: number; padding: number; paused: boolean };
type Particle = {
	id: number;
	generation: number;
	x: number;
	y: number;
	z: number;
	size: number;
	nearLens?: boolean;
};
type Diagnostics = {
	time: number;
	layerTimes: number[];
	captureCount: number;
	logicalWidth: number;
	logicalHeight: number;
	performance: { renderSamples: number; scrollReprojections: number };
	scroll: { cameraPosition: number; backgroundOffset: number };
	particles: Particle[];
	displayedParticles: Particle[];
};
type Geometry = {
	x: number;
	y: number;
	right: number;
	bottom: number;
	width: number;
	height: number;
	backingWidth: number;
	backingHeight: number;
	canvases: number;
};
type Harness = {
	api: InkSnowAPI;
	input: (delta: number) => void;
	frame: (delta?: number) => void;
	read: () => Diagnostics;
	geometry: () => Geometry;
	presentation: () => PresentedFrame;
	paintProbe: () => void;
};
type HarnessWindow = typeof window & { bufferedScene: Harness };

async function mountScene(page: Page) {
	const preset = JSON.parse(await readFile(resolve('src/lib/snow-settings.json'), 'utf8')) as {
		settings: InkSnowOptions['settings'];
	};
	await page.setViewportSize({ width: 240, height: 180 });
	await page.route('**/__snow-buffered__/**', async (route) => {
		const file = new URL(route.request().url()).pathname.slice('/__snow-buffered__/'.length);
		if (!file) {
			await route.fulfill({
				contentType: 'text/html',
				body: `<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
body{margin:0}#shell{position:relative;height:20000px}
#background{position:absolute;inset:0;overflow:clip;background:#00ff00}
#holder{position:fixed;top:0;width:100%;height:100vh;height:100lvh}
#snow{height:100%;width:100%}#snow .snow-stage{overflow:visible}
</style><div id="shell"><div id="background"><div id="anchor"></div><div id="holder"><div id="snow"></div></div></div></div>`
			});
		} else if (/^[a-z-]+\.js$/.test(file)) {
			await route.fulfill({
				contentType: 'text/javascript',
				body: await readFile(resolve('vendor/ink-snow', file), 'utf8')
			});
		} else await route.abort();
	});
	await page.goto('/__snow-buffered__/');
	await page.evaluate(
		async (settings) => {
			const modulePath = '/__snow-buffered__/engine.js';
			const { mountInkSnow } = (await import(
				modulePath
			)) as typeof import('../vendor/ink-snow/engine.js');
			let now = 1000;
			let nextId = 0;
			let lastPresentation: PresentedFrame = { scrollTop: 0, padding: 0, paused: false };
			const callbacks = new Map<number, FrameRequestCallback>();
			window.requestAnimationFrame = (callback) => {
				callbacks.set(++nextId, callback);
				return nextId;
			};
			window.cancelAnimationFrame = (id) => callbacks.delete(id);
			Object.defineProperty(performance, 'now', { value: () => now });
			const host = document.getElementById('snow')!;
			const holder = document.getElementById('holder')!;
			const anchor = document.getElementById('anchor')!;
			const api = mountInkSnow(host, {
				scrollFrameRate: 'buffered',
				settings: {
					...settings,
					fps: 12,
					snowAmount: 0.25,
					scrollMode: 'camera',
					scrollBlur: 0,
					finish: 'none',
					film: 0,
					vintageMix: 0,
					pointerWind: false
				},
				controls: false,
				paused: false,
				scrollContainer: window,
				onPresent(frame: PresentedFrame) {
					lastPresentation = { ...frame };
					const fixed = frame.padding === 0;
					anchor.style.height = fixed ? '0px' : `${frame.scrollTop}px`;
					holder.style.position = fixed ? 'fixed' : 'sticky';
					holder.style.top = fixed ? '0px' : `${-frame.padding}px`;
					holder.style.bottom = fixed ? 'auto' : `${-frame.padding}px`;
				}
			});
			function input(delta: number) {
				window.scrollTo(0, window.scrollY + delta);
				window.dispatchEvent(new Event('scroll'));
			}
			(window as HarnessWindow).bufferedScene = {
				api,
				input,
				frame(delta = 0) {
					now += 1000 / 60;
					if (delta) input(delta);
					const pending = [...callbacks.values()];
					callbacks.clear();
					for (const callback of pending) callback(now);
				},
				read: () => api.diagnostics({ displayed: true }) as Diagnostics,
				presentation: () => ({ ...lastPresentation }),
				geometry() {
					const rect = api.canvas.getBoundingClientRect();
					return {
						x: rect.x,
						y: rect.y,
						right: rect.right,
						bottom: rect.bottom,
						width: rect.width,
						height: rect.height,
						backingWidth: api.canvas.width,
						backingHeight: api.canvas.height,
						canvases: document.querySelectorAll('canvas').length
					};
				},
				paintProbe() {
					// A known mark makes the native compositor's visible pixel transport
					// unambiguous. No animation/capture runs while its movement is tested.
					const rect = api.canvas.getBoundingClientRect();
					const sx = api.canvas.width / rect.width;
					const sy = api.canvas.height / rect.height;
					const context = api.canvas.getContext('2d')!;
					context.save();
					context.setTransform(1, 0, 0, 1, 0, 0);
					context.fillStyle = '#ff00ff';
					context.fillRect((116 - rect.x) * sx, (86 - rect.y) * sy, 8 * sx, 8 * sy);
					context.restore();
				}
			};
		},
		preset.settings as InkSnowOptions['settings']
	);
	await page.waitForTimeout(50);
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.frame();
		scene.frame();
	});
}

function expectCoverage(geometry: Geometry) {
	expect(geometry.x).toBeLessThanOrEqual(0.01);
	expect(geometry.y).toBeLessThanOrEqual(0.01);
	expect(geometry.right).toBeGreaterThanOrEqual(239.99);
	expect(geometry.bottom).toBeGreaterThanOrEqual(179.99);
}

async function visiblePixels(page: Page, points: { x: number; y: number }[]) {
	const image = await page.screenshot();
	return page.evaluate(
		async ({ image, points }) => {
			const source = new Image();
			source.src = image;
			await source.decode();
			const canvas = document.createElement('canvas');
			canvas.width = source.width;
			canvas.height = source.height;
			const context = canvas.getContext('2d')!;
			context.drawImage(source, 0, 0);
			return points.map(({ x, y }) => [...context.getImageData(x, y, 1, 1).data]);
		},
		{ image: `data:image/png;base64,${image.toString('base64')}`, points }
	);
}

type ScreenPoint = Pick<Particle, 'id' | 'generation' | 'x' | 'y'>;

async function screenSnowPoints(page: Page, visibleOnly = false): Promise<ScreenPoint[]> {
	return page.evaluate((visibleOnly) => {
		const scene = (window as HarnessWindow).bufferedScene;
		const d = scene.read();
		const box = scene.geometry();
		const scale = box.width / d.logicalWidth;
		const padding = scene.presentation().padding;
		return d.displayedParticles
			.filter((p) => !p.nearLens)
			.map((p) => ({
				id: p.id,
				generation: p.generation,
				x: box.x + p.x * scale,
				y: box.y + padding + p.y * scale
			}))
			.filter(
				(p) =>
					!visibleOnly || (p.x > 10 && p.x < innerWidth - 10 && p.y > 10 && p.y < innerHeight - 10)
			);
	}, visibleOnly);
}

function screenDisplacement(before: ScreenPoint[], after: ScreenPoint[]) {
	const points = new Map(after.map((p) => [p.id, p]));
	return Math.max(
		...before.map((p) => {
			const next = points.get(p.id);
			return next?.generation === p.generation ? Math.hypot(next.x - p.x, next.y - p.y) : Infinity;
		})
	);
}

test('native scrolling moves buffered pixels before the next scene capture', async ({ page }) => {
	await mountScene(page);
	const before = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.paintProbe();
		return {
			diagnostics: scene.read(),
			geometry: scene.geometry(),
			presentation: scene.presentation()
		};
	});
	expect(before.presentation.padding).toBeGreaterThan(8);
	expect((await visiblePixels(page, [{ x: 120, y: 90 }]))[0]).toEqual([255, 0, 255, 255]);
	const after = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.input(8);
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});
	expect(after.geometry.y - before.geometry.y).toBeCloseTo(-8, 4);
	expect(after.diagnostics.captureCount).toBe(before.diagnostics.captureCount);
	expect(after.diagnostics.performance.renderSamples).toBe(
		before.diagnostics.performance.renderSamples
	);
	const pixels = await visiblePixels(page, [
		{ x: 120, y: 82 },
		{ x: 120, y: 90 }
	]);
	expect(pixels[0], 'The existing bitmap moves with native document scrolling').toEqual([
		255, 0, 255, 255
	]);
	expect(pixels[1]).not.toEqual([255, 0, 255, 255]);
	expectCoverage(after.geometry);
});

test('paused cached pixels move immediately and top-boundary round trips keep the same held snow', async ({
	page
}) => {
	await mountScene(page);
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.api.setPaused(true));
	const held = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.paintProbe();
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});
	const points = await screenSnowPoints(page, true);
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.input(1));
	const immediate = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});
	expect(immediate.geometry.y - held.geometry.y).toBeCloseTo(-1, 4);
	expect(immediate.diagnostics.performance.renderSamples).toBe(
		held.diagnostics.performance.renderSamples
	);
	expect((await visiblePixels(page, [{ x: 120, y: 89 }]))[0]).toEqual([255, 0, 255, 255]);
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		for (let i = 0; i < 6; i++) scene.frame();
		scene.input(-1);
		for (let i = 0; i < 6; i++) scene.frame();
	});
	const returned = await screenSnowPoints(page);
	const after = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
	expect(points.length).toBeGreaterThan(5);
	expect(screenDisplacement(points, returned)).toBeLessThan(0.0001);
	expect(after.time).toBe(held.diagnostics.time);
	expect(after.layerTimes).toEqual(held.diagnostics.layerTimes);
	const jumps = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const coverage: Geometry[] = [];
		for (const top of [4000, 0, 3000, 0]) {
			scene.input(top - scrollY);
			coverage.push(scene.geometry());
			for (let i = 0; i < 6; i++) scene.frame();
			coverage.push(scene.geometry());
		}
		return { coverage, diagnostics: scene.read(), anchor: scene.presentation().scrollTop };
	});
	for (const geometry of jumps.coverage) expectCoverage(geometry);
	expect(jumps.diagnostics.time).toBe(held.diagnostics.time);
	expect(jumps.diagnostics.layerTimes).toEqual(held.diagnostics.layerTimes);
	expect(jumps.anchor).toBe(0);
});

test('large scroll bursts reanchor the already visible held scene without a catch-up jump', async ({
	page
}) => {
	await mountScene(page);
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.api.setPaused(true));
	const held = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});

	// Several events can arrive before the same capture. Reversing while still
	// beyond one cache edge must not accumulate a different camera displacement.
	for (const positions of [
		[4000, 2000, 3500],
		[0, 1200, 0],
		[4000, 0, 4000],
		[4400, 4200, 4003],
		[0, 1, 0]
	]) {
		const beforeInput = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
		await page.evaluate((positions) => {
			const scene = (window as HarnessWindow).bufferedScene;
			for (const top of positions) scene.input(top - scrollY);
		}, positions);
		const beforeCapture = await page.evaluate(() => {
			const scene = (window as HarnessWindow).bufferedScene;
			return { diagnostics: scene.read(), geometry: scene.geometry() };
		});
		const visible = await screenSnowPoints(page, true);
		expect(visible.length, 'Track the snow currently visible at the cache edge').toBeGreaterThan(5);
		expectCoverage(beforeCapture.geometry);
		expect(beforeCapture.diagnostics.performance.renderSamples).toBe(
			beforeInput.performance.renderSamples
		);
		await page.evaluate(() => {
			const scene = (window as HarnessWindow).bufferedScene;
			for (let i = 0; i < 6; i++) scene.frame();
		});
		const afterCapture = await page.evaluate(() => {
			const scene = (window as HarnessWindow).bufferedScene;
			return {
				diagnostics: scene.read(),
				geometry: scene.geometry(),
				presentation: scene.presentation()
			};
		});
		expect(
			screenDisplacement(visible, await screenSnowPoints(page)),
			'Replenishing the reserve preserves the held marks already visible before capture'
		).toBeLessThan(0.02);
		expect(afterCapture.diagnostics.time).toBe(held.diagnostics.time);
		expect(afterCapture.diagnostics.layerTimes).toEqual(held.diagnostics.layerTimes);
		expect(afterCapture.diagnostics.captureCount).toBe(held.diagnostics.captureCount);
		expect(afterCapture.presentation.scrollTop).toBe(positions.at(-1));
		expectCoverage(afterCapture.geometry);
		for (const key of ['backingWidth', 'backingHeight', 'canvases'] as const) {
			expect(afterCapture.geometry[key]).toBe(held.geometry[key]);
		}
		await page.evaluate(() => {
			const scene = (window as HarnessWindow).bufferedScene;
			for (let i = 0; i < 12; i++) scene.frame();
		});
		const idle = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
		expect(idle.scroll).toEqual(afterCapture.diagnostics.scroll);
		expect(idle.performance.renderSamples).toBe(afterCapture.diagnostics.performance.renderSamples);
	}

	const beforeSmall = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.input(8));
	const immediateSmall = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		return { diagnostics: scene.read(), geometry: scene.geometry() };
	});
	expect(
		immediateSmall.geometry.y - beforeSmall.geometry.y,
		'A small movement after a burst immediately uses the replenished reserve'
	).toBeCloseTo(-8, 4);
	expect(immediateSmall.diagnostics.performance.renderSamples).toBe(
		beforeSmall.diagnostics.performance.renderSamples
	);
	const smallVisible = await screenSnowPoints(page, true);
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		for (let i = 0; i < 6; i++) scene.frame();
	});
	const afterSmall = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
	expect(screenDisplacement(smallVisible, await screenSnowPoints(page))).toBeLessThan(0.02);
	expect(
		afterSmall.scroll.backgroundOffset - beforeSmall.diagnostics.scroll.backgroundOffset,
		'Clouds use the same accepted eight-pixel movement without an old catch-up delta'
	).toBeCloseTo((-8 * afterSmall.logicalWidth) / beforeSmall.geometry.width, 6);
	expect(afterSmall.time).toBe(held.diagnostics.time);
	expect(afterSmall.layerTimes).toEqual(held.diagnostics.layerTimes);
});

test('paused film grain and paper follow the visible scroll travel when the reserve refills', async ({
	page
}) => {
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const contextPrototype = CanvasRenderingContext2D.prototype;
		const fillRect = contextPrototype.fillRect;
		type TextureFill = { originY: number; top: number; bottom: number };
		let grain: TextureFill | undefined;
		let paper: TextureFill | undefined;
		contextPrototype.fillRect = function (this: CanvasRenderingContext2D, x, y, width, height) {
			if (this.fillStyle instanceof CanvasPattern) {
				const transform = this.getTransform();
				const fill = {
					originY: transform.f,
					top: transform.transformPoint({ x, y }).y,
					bottom: transform.transformPoint({ x, y: y + height }).y
				};
				if (this.globalCompositeOperation === 'hard-light') grain = fill;
				if (this.globalCompositeOperation === 'multiply' && this.globalAlpha === 0.5) paper = fill;
			}
			fillRect.call(this, x, y, width, height);
		};

		function sample() {
			if (!grain) throw new Error('Expected a film grain fill');
			const { scroll, time, logicalWidth, logicalHeight } = scene.read();
			return {
				grain,
				paper,
				cloudY: scroll.backgroundOffset,
				time,
				logicalWidth,
				logicalHeight,
				geometry: scene.geometry(),
				frame: scene.presentation()
			};
		}

		try {
			scene.api.setPaused(true);
			scene.api.update({ film: 0.7, vintageMix: 0.59, smoothGrain: true });
			return [true, false].map((smoothGrain) => {
				scene.api.update({ smoothGrain });
				return [[8], [4000, 2200, 3600], [0, 900, 0]].map((positions) => {
					const before = sample();
					for (const top of positions) scene.input(top - scrollY);
					const visible = scene.geometry();
					for (let frame = 0; frame < 6; frame++) scene.frame();
					return { before, visible, after: sample(), scrollTop: positions.at(-1) };
				});
			});
		} finally {
			contextPrototype.fillRect = fillRect;
		}
	});

	function phaseError(actual: number, expected: number, period: number) {
		const difference = actual - expected;
		return difference - Math.round(difference / period) * period;
	}

	for (const [mode, steps] of result.entries()) {
		for (const [step, { before, visible, after, scrollTop }] of steps.entries()) {
			const backingScale = after.geometry.backingWidth / after.logicalWidth;
			const cloudTravel = (after.cloudY - before.cloudY) * backingScale;
			const nativeTravel =
				((visible.y - before.geometry.y) * after.geometry.backingWidth) / after.geometry.width;
			expect(cloudTravel).toBeCloseTo(nativeTravel, 1);
			if (step === 2) expect(cloudTravel).toBeGreaterThan(0);
			else expect(cloudTravel).toBeLessThan(0);
			expect(after.frame).toMatchObject({ paused: true, scrollTop });
			expect(after.time).toBe(before.time);
			const description = `${mode === 0 ? 'Smooth' : 'Seeded'} grain at scroll step ${step + 1}`;
			expect(
				phaseError(after.grain.originY - before.grain.originY, cloudTravel, 128),
				description
			).toBeCloseTo(0, 3);
			// Canvas stores parts of its transform as single-precision values.
			expect(after.grain.top).toBeLessThanOrEqual(0.001);
			expect(after.grain.bottom).toBeGreaterThanOrEqual(after.geometry.backingHeight - 0.001);

			if (!before.paper || !after.paper) throw new Error('Expected a paper texture fill');
			const logicalPadding = (after.frame.padding * after.logicalWidth) / after.geometry.width;
			const paperPeriod = (after.logicalHeight + logicalPadding * 2) * backingScale;
			expect(
				phaseError(after.paper.originY - before.paper.originY, cloudTravel, paperPeriod),
				`Paper at scroll step ${step + 1}`
			).toBeCloseTo(0, 3);
			expect(after.paper.top).toBeLessThanOrEqual(0.5);
			expect(after.paper.bottom).toBeGreaterThanOrEqual(after.geometry.backingHeight - 0.5);
		}
	}
});

test('switching scroll containers starts bounded travel from the new scroll origin', async ({
	page
}) => {
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const settle = () => {
			for (let i = 0; i < 6; i++) scene.frame();
		};
		scene.api.setPaused(true);
		const original = scene.read();
		const width = scene.geometry().width;
		scene.input(8);
		settle();
		const windowStep = scene.read();

		// The holder in this harness follows document coordinates. Test the API's
		// camera and anchor directly while the scroller has its own coordinate space.
		const scroller = document.createElement('div');
		scroller.style.cssText =
			'position:fixed;left:-1000px;top:0;width:240px;height:180px;overflow:auto';
		const content = document.createElement('div');
		content.style.height = '2000px';
		scroller.append(content);
		document.body.append(scroller);
		scroller.scrollTop = 700;
		scene.api.setScrollContainer(scroller);
		const switched = { diagnostics: scene.read(), presentation: scene.presentation() };
		scroller.scrollTop += 8;
		scroller.dispatchEvent(new Event('scroll'));
		settle();
		const elementStep = { diagnostics: scene.read(), presentation: scene.presentation() };

		scene.api.setScrollContainer(window);
		const restored = { diagnostics: scene.read(), presentation: scene.presentation() };
		scene.input(8);
		settle();
		const nextWindowStep = { diagnostics: scene.read(), presentation: scene.presentation() };
		for (let i = 0; i < 12; i++) scene.frame();
		const idle = scene.read();
		scroller.remove();
		return { original, width, windowStep, switched, elementStep, restored, nextWindowStep, idle };
	});
	const cameraStep =
		result.windowStep.scroll.cameraPosition - result.original.scroll.cameraPosition;
	const cloudStep = (-8 * result.original.logicalWidth) / result.width;
	expect(cameraStep).toBeGreaterThan(0);
	expect(
		result.windowStep.scroll.backgroundOffset - result.original.scroll.backgroundOffset
	).toBeCloseTo(cloudStep, 6);
	expect(result.switched.presentation.scrollTop).toBe(700);
	expect(result.switched.diagnostics.scroll.cameraPosition).toBe(
		result.windowStep.scroll.cameraPosition
	);
	expect(result.switched.diagnostics.scroll.backgroundOffset).toBe(
		result.windowStep.scroll.backgroundOffset
	);
	expect(result.elementStep.presentation.scrollTop).toBe(708);
	expect(
		result.elementStep.diagnostics.scroll.cameraPosition -
			result.switched.diagnostics.scroll.cameraPosition,
		'The first movement in a different scroller is eight pixels, not an old-anchor overflow'
	).toBeCloseTo(cameraStep, 6);
	expect(
		result.elementStep.diagnostics.scroll.backgroundOffset -
			result.switched.diagnostics.scroll.backgroundOffset
	).toBeCloseTo(cloudStep, 6);
	expect(result.restored.presentation.scrollTop).toBe(8);
	expect(result.restored.diagnostics.scroll.cameraPosition).toBe(
		result.elementStep.diagnostics.scroll.cameraPosition
	);
	expect(result.restored.diagnostics.scroll.backgroundOffset).toBe(
		result.elementStep.diagnostics.scroll.backgroundOffset
	);
	expect(result.nextWindowStep.presentation.scrollTop).toBe(16);
	expect(
		result.nextWindowStep.diagnostics.scroll.cameraPosition -
			result.restored.diagnostics.scroll.cameraPosition
	).toBeCloseTo(cameraStep, 6);
	expect(
		result.nextWindowStep.diagnostics.scroll.backgroundOffset -
			result.restored.diagnostics.scroll.backgroundOffset
	).toBeCloseTo(cloudStep, 6);
	for (const diagnostics of [
		result.windowStep,
		result.switched.diagnostics,
		result.elementStep.diagnostics,
		result.restored.diagnostics,
		result.nextWindowStep.diagnostics,
		result.idle
	]) {
		expect(diagnostics.time).toBe(result.original.time);
		expect(diagnostics.layerTimes).toEqual(result.original.layerTimes);
		expect(diagnostics.captureCount).toBe(result.original.captureCount);
	}
	expect(result.idle.scroll).toEqual(result.nextWindowStep.diagnostics.scroll);
	expect(result.idle.performance.renderSamples).toBe(
		result.nextWindowStep.diagnostics.performance.renderSamples
	);
});

test('large running scroll bursts retain capture cadence and leave no deferred camera travel', async ({
	page
}) => {
	test.setTimeout(60_000);
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const before = scene.read();
		const geometry = scene.geometry();
		const logicalPadding = (scene.presentation().padding * before.logicalWidth) / geometry.width;
		const coverage: Geometry[] = [];
		const captureTravel: number[] = [];
		let captureCount = before.captureCount;
		let capturedOffset = before.scroll.backgroundOffset;
		for (let i = 0; i < 60; i++) {
			scene.frame(i < 30 ? 500 : -500);
			coverage.push(scene.geometry());
			const current = scene.read();
			if (current.captureCount !== captureCount) {
				captureTravel.push(Math.abs(current.scroll.backgroundOffset - capturedOffset));
				capturedOffset = current.scroll.backgroundOffset;
				captureCount = current.captureCount;
			}
		}
		const after = scene.read();
		for (let i = 0; i < 30; i++) scene.frame();
		return {
			before,
			after,
			idle: scene.read(),
			geometry,
			final: scene.geometry(),
			logicalPadding,
			captureTravel,
			coverage
		};
	});
	const captures = result.after.captureCount - result.before.captureCount;
	expect(captures).toBeGreaterThanOrEqual(11);
	expect(captures).toBeLessThanOrEqual(13);
	expect(result.after.performance.renderSamples - result.before.performance.renderSamples).toBe(
		captures
	);
	expect(
		result.after.performance.scrollReprojections - result.before.performance.scrollReprojections
	).toBe(0);
	for (const travel of result.captureTravel) {
		// A reversal can cross from one cached edge to the opposite edge.
		expect(travel).toBeLessThanOrEqual(result.logicalPadding * 2 + 0.001);
	}
	expect(result.idle.scroll.cameraPosition).toBe(result.after.scroll.cameraPosition);
	expect(result.idle.scroll.backgroundOffset).toBe(result.after.scroll.backgroundOffset);
	for (const geometry of result.coverage) expectCoverage(geometry);
	for (const key of ['backingWidth', 'backingHeight', 'canvases'] as const) {
		expect(result.final[key]).toBe(result.geometry[key]);
	}
});

test('buffered scrolling keeps capture cadence, reverses immediately and bounds buffer allocation', async ({
	page
}) => {
	test.setTimeout(60_000);
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const before = scene.read();
		const initial = scene.geometry();
		const immediateDeltas: number[] = [];
		const coverage: Geometry[] = [];
		for (let i = 0; i < 60; i++) {
			const delta = i < 30 ? 2 : -2;
			const y = scene.geometry().y;
			scene.input(delta);
			immediateDeltas.push(scene.geometry().y - y);
			coverage.push(scene.geometry());
			scene.frame();
		}
		const afterSecond = scene.read();
		// Exhaust and replenish the same reserve repeatedly; its size and DOM
		// allocation must not depend on total document travel.
		for (let i = 0; i < 180; i++) {
			scene.frame(8);
			coverage.push(scene.geometry());
		}
		return { before, afterSecond, initial, final: scene.geometry(), immediateDeltas, coverage };
	});
	const captures = result.afterSecond.captureCount - result.before.captureCount;
	expect(captures).toBeGreaterThanOrEqual(11);
	expect(captures).toBeLessThanOrEqual(13);
	expect(
		result.afterSecond.performance.renderSamples - result.before.performance.renderSamples
	).toBe(captures);
	expect(
		result.afterSecond.performance.scrollReprojections -
			result.before.performance.scrollReprojections
	).toBe(0);
	for (const [i, delta] of result.immediateDeltas.entries())
		expect(delta).toBeCloseTo(i < 30 ? -2 : 2, 4);
	expect(result.afterSecond.scroll.cameraPosition).toBeCloseTo(
		result.before.scroll.cameraPosition,
		6
	);
	for (const geometry of result.coverage) expectCoverage(geometry);
	for (const key of ['backingWidth', 'backingHeight', 'canvases'] as const)
		expect(result.final[key]).toBe(result.initial[key]);
});

test('pause and resume reanchor pending native travel without a visible jump', async ({ page }) => {
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		function positions() {
			const d = scene.read();
			const box = scene.geometry();
			const padding = scene.presentation().padding;
			const scale = box.width / d.logicalWidth;
			return d.displayedParticles
				.filter((p) => !p.nearLens)
				.map((p) => ({
					id: p.id,
					generation: p.generation,
					x: box.x + p.x * scale,
					y: box.y + padding + p.y * scale
				}));
		}
		scene.input(8);
		const moving = positions().filter((p) => p.x > 10 && p.x < 230 && p.y > 10 && p.y < 170);
		// No clock tick: only the native movement needs to enter the held image.
		scene.api.setPaused(true);
		const fixed = positions();
		scene.input(8);
		const scrolled = positions().filter((p) => p.x > 10 && p.x < 230 && p.y > 10 && p.y < 170);
		scene.api.setPaused(false);
		const resumed = positions();
		const errors = (beforePoints: typeof fixed, current: typeof fixed) =>
			beforePoints.map((before) => {
				const after = current.find((p) => p.id === before.id && p.generation === before.generation);
				return after ? Math.hypot(after.x - before.x, after.y - before.y) : Infinity;
			});
		return {
			count: moving.length,
			pauseError: Math.max(...errors(moving, fixed)),
			resumeError: Math.max(...errors(scrolled, resumed))
		};
	});
	expect(result.count).toBeGreaterThan(5);
	expect(
		result.pauseError,
		'Absorbing the native offset keeps the held snow in place'
	).toBeLessThan(0.0001);
	expect(
		result.resumeError,
		'Resume keeps the native pan already visible in the paused photograph'
	).toBeLessThan(0.0001);
});

test('fixed aspect falls back to capture and restores buffered sizing when switched back', async ({
	page
}) => {
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const initial = scene.geometry();
		scene.api.update({ aspectMode: 'fixed', aspectWidth: 8, aspectHeight: 5 });
		const fixed = {
			geometry: scene.geometry(),
			presentation: scene.presentation(),
			logicalHeight: scene.read().logicalHeight
		};
		scene.api.update({ aspectMode: 'auto' });
		return {
			initial,
			fixed,
			restored: { geometry: scene.geometry(), presentation: scene.presentation() }
		};
	});
	expect(result.fixed.presentation.padding).toBe(0);
	expect(result.fixed.logicalHeight).toBe(560);
	expect(result.fixed.geometry.width / result.fixed.geometry.height).toBeCloseTo(1.6, 2);
	expect(result.restored.presentation.padding).toBeGreaterThan(0);
	expectCoverage(result.restored.geometry);
	for (const key of ['backingWidth', 'backingHeight', 'canvases'] as const)
		expect(result.restored.geometry[key]).toBe(result.initial[key]);
});

test('studio scroll controls refresh buffer bounds and the presentation fallback', async ({
	page
}) => {
	await mountScene(page);
	const states = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.api.setControls(true);
		scene.frame();
		const host = document.getElementById('snow')!;
		const wind = host.querySelector<HTMLInputElement>('[data-control="scrollWind"]')!;
		const mode = host.querySelector<HTMLSelectElement>('[data-control="scrollMode"]')!;
		const samples: { linked: boolean; mode: string; buffered: boolean; position: string }[] = [];
		function sample() {
			const settings = scene.api.getSettings();
			samples.push({
				linked: settings.scrollWind,
				mode: settings.scrollMode,
				buffered: scene.presentation().padding > 0,
				position: document.getElementById('holder')!.style.position
			});
		}
		for (const linked of [false, true]) {
			wind.checked = linked;
			wind.dispatchEvent(new Event('change', { bubbles: true }));
			sample();
		}
		for (const selected of ['speed', 'camera', 'speedBoth', 'cameraSame']) {
			mode.value = selected;
			mode.dispatchEvent(new Event('change', { bubbles: true }));
			sample();
		}
		return samples;
	});
	expect(states.map((state) => state.linked)).toEqual([false, true, true, true, true, true]);
	expect(states.map((state) => state.mode)).toEqual([
		'camera',
		'camera',
		'speed',
		'camera',
		'speed',
		'cameraSame'
	]);
	expect(states.map((state) => state.buffered)).toEqual([false, true, false, true, false, true]);
	expect(states.map((state) => state.position)).toEqual([
		'fixed',
		'sticky',
		'fixed',
		'sticky',
		'fixed',
		'sticky'
	]);
});

test('configuration fallback keeps pending native movement in the new frame', async ({ page }) => {
	await mountScene(page);
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		// Align the last 12fps capture with the physical clock before editing.
		for (let i = 0; i < 4; i++) scene.frame();
		scene.input(8);
	});
	const before = await screenSnowPoints(page, true);
	await page.evaluate(() =>
		(window as HarnessWindow).bufferedScene.api.update({ scrollWind: false })
	);
	const after = await screenSnowPoints(page);
	expect(before.length).toBeGreaterThan(5);
	// Removing a fractional CSS padding changes layout rounding (about 0.005px
	// here). This still distinguishes the original 8px lost-input jump.
	expect(
		screenDisplacement(before, after),
		'Disabling linkage absorbs the pending native offset'
	).toBeLessThan(0.02);
});

test('lifecycle recovery keeps pending native movement before resetting scroll input', async ({
	page
}) => {
	await mountScene(page);
	const recoveryBefore = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.input(8);
		return Number(scene.api.diagnostics({ particles: false }).recoveryCount);
	});
	const before = await screenSnowPoints(page, true);
	await page.evaluate(() => {
		// Headless pages stay visible; drive the real visibility handlers while
		// preserving the input/capture ordering of a tab switch between frames.
		Object.defineProperty(document, 'hidden', { configurable: true, value: true });
		document.dispatchEvent(new Event('visibilitychange'));
		Object.defineProperty(document, 'hidden', { configurable: true, value: false });
		document.dispatchEvent(new Event('visibilitychange'));
	});
	await expect
		.poll(() =>
			page.evaluate(() =>
				Number(
					(window as HarnessWindow).bufferedScene.api.diagnostics({ particles: false })
						.recoveryCount
				)
			)
		)
		.toBeGreaterThan(recoveryBefore);
	const after = await screenSnowPoints(page);
	expect(before.length).toBeGreaterThan(5);
	expect(
		screenDisplacement(before, after),
		'Recovery preserves the already visible native displacement'
	).toBeLessThan(0.0001);
});

test('buffer exhaustion and large reverse jumps retain coverage and recapture at the current viewport', async ({
	page
}) => {
	await mountScene(page);
	const result = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const samples: { geometry: Geometry; anchor: number; scrollTop: number }[] = [];
		for (const top of [100, 4000, 0, 3000, 0]) {
			scene.input(top - window.scrollY);
			samples.push({
				geometry: scene.geometry(),
				anchor: scene.presentation().scrollTop,
				scrollTop: window.scrollY
			});
			for (let frame = 0; frame < 6; frame++) scene.frame();
			samples.push({
				geometry: scene.geometry(),
				anchor: scene.presentation().scrollTop,
				scrollTop: window.scrollY
			});
		}
		const diagnostics = scene.read();
		const rect = scene.geometry();
		const registrationError = Math.abs(rect.y + scene.presentation().padding);
		const context = scene.api.canvas.getContext('2d')!;
		const { width, height } = scene.api.canvas;
		const withSnow = context.getImageData(0, 0, width, height).data;
		scene.api.update({ opacity: 0 });
		const withoutSnow = context.getImageData(0, 0, width, height).data;
		const backingScale = width / diagnostics.logicalWidth;
		const paddingPixels = (scene.presentation().padding * width) / rect.width;
		const visible = diagnostics.displayedParticles.filter(
			(p) =>
				!p.nearLens &&
				p.x > p.size &&
				p.x < diagnostics.logicalWidth - p.size &&
				p.y > p.size &&
				p.y < diagnostics.logicalHeight - p.size
		);
		const painted = visible.slice(0, 8).filter((p) => {
			const x = p.x * backingScale;
			const y = p.y * backingScale + paddingPixels;
			const radius = Math.max(4, p.size * backingScale * 2);
			for (let py = Math.max(0, Math.floor(y - radius)); py < Math.min(height, y + radius); py++) {
				for (let px = Math.max(0, Math.floor(x - radius)); px < Math.min(width, x + radius); px++) {
					const i = (py * width + px) * 4;
					if (
						Math.max(
							Math.abs(withSnow[i] - withoutSnow[i]),
							Math.abs(withSnow[i + 1] - withoutSnow[i + 1]),
							Math.abs(withSnow[i + 2] - withoutSnow[i + 2])
						) > 3
					)
						return true;
				}
			}
			return false;
		}).length;
		return {
			samples,
			registrationError,
			painted,
			height: document.documentElement.scrollHeight,
			geometry: rect,
			diagnostics
		};
	});
	for (const sample of result.samples) expectCoverage(sample.geometry);
	for (const sample of result.samples.filter((_, i) => i % 2 === 1))
		expect(sample.anchor).toBe(sample.scrollTop);
	expect(
		result.registrationError,
		'Recapture removes the native offset as the new bitmap is presented'
	).toBeLessThan(0.01);
	expect(result.height, 'Scroll anchors must not extend the document').toBe(20000);
	expect(result.diagnostics.displayedParticles.length).toBeGreaterThan(0);
	expect(
		result.painted,
		'Recaptured snow is painted at viewport positions plus the overscan padding'
	).toBeGreaterThanOrEqual(3);
});

test('paused and reduced-motion scenes keep native transport without advancing film time', async ({
	page
}) => {
	await mountScene(page);
	const initial = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.frame(8);
		scene.api.setPaused(true);
		scene.api.canvas.dataset.sentinel = 'same-canvas';
		return scene.geometry();
	});
	const before = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
	const frozen = createHash('sha256')
		.update(await page.screenshot())
		.digest('hex');
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		for (let i = 0; i < 30; i++) scene.frame(8);
	});
	expect(
		createHash('sha256')
			.update(await page.screenshot())
			.digest('hex')
	).not.toBe(frozen);
	const transported = await page.evaluate(() => (window as HarnessWindow).bufferedScene.read());
	expect(transported.time).toBe(before.time);
	expect(transported.layerTimes).toEqual(before.layerTimes);
	expect(transported.scroll.cameraPosition).toBeGreaterThan(before.scroll.cameraPosition);
	expect(
		transported.performance.renderSamples - before.performance.renderSamples
	).toBeLessThanOrEqual(6);
	const idle = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		const first = scene.read();
		for (let i = 0; i < 60; i++) scene.frame();
		return { first, last: scene.read() };
	});
	expect(idle.last.performance.renderSamples).toBe(idle.first.performance.renderSamples);
	expect(idle.last.time).toBe(idle.first.time);
	const themed = await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.api.update({
			theme: 'dark',
			snowColor: '#e5eff8',
			backgroundColor: '#101923',
			washColor: '#355c80'
		});
		return {
			paused: scene.api.paused,
			geometry: scene.geometry(),
			sentinel: scene.api.canvas.dataset.sentinel,
			theme: scene.api.getSettings().theme
		};
	});
	expect(themed.paused).toBe(true);
	expect(themed.theme).toBe('dark');
	expect(themed.sentinel).toBe('same-canvas');
	expect(
		createHash('sha256')
			.update(await page.screenshot())
			.digest('hex')
	).not.toBe(frozen);
	for (const key of ['backingWidth', 'backingHeight', 'canvases'] as const)
		expect(themed.geometry[key]).toBe(initial[key]);
	expectCoverage(themed.geometry);
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.api.setPaused(false));
	await page.evaluate(() => (window as HarnessWindow).bufferedScene.input(8));
	const edgePixels = await visiblePixels(
		page,
		[20, 60, 100, 140, 180, 220].map((x) => ({ x, y: 179 }))
	);
	const edgeBrightness =
		edgePixels.reduce((sum, p) => sum + p[0] + p[1] + p[2], 0) / (edgePixels.length * 3);
	expect(edgeBrightness, 'Newly exposed reserve pixels use the current dark theme').toBeLessThan(
		128
	);
	await page.emulateMedia({ reducedMotion: 'reduce' });
	await expect
		.poll(() => page.evaluate(() => (window as HarnessWindow).bufferedScene.api.paused))
		.toBe(true);
	const reduced = createHash('sha256')
		.update(await page.screenshot())
		.digest('hex');
	await page.evaluate(() => {
		const scene = (window as HarnessWindow).bufferedScene;
		scene.input(120);
		for (let i = 0; i < 6; i++) scene.frame();
	});
	expect(
		createHash('sha256')
			.update(await page.screenshot())
			.digest('hex')
	).not.toBe(reduced);
});
