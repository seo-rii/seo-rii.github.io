<script lang="ts">
	import Container from '../components/Container.svelte';
</script>

<Container id="about" index="01" title="Where I've been">
	<p>
		After graduating from <a href="https://iasa.icehs.kr/">Incheon Academy of Science and Arts</a>,
		I started my undergraduate studies at <a href="https://www.kaist.ac.kr/en/">KAIST</a> in 2022.
		I'm studying <a href="https://cs.kaist.ac.kr/">computer science</a>.
	</p>
	<p>
		From December 2021 to April 2025, I worked as a teaching assistant and developer at
		<a href="https://www.hancomac.com/">HancomEducation</a>, building and running online judges.
	</p>
	<p>
		From December 2022 to August 2023, I developed PLAT, a virtual community platform, at
		<a href="https://dimension.company/">The Dimension Company</a> (formerly HereWe).
	</p>
	<p>
		I was president of <a href="https://vlab.club/">VLAB</a>, an AI club, from September 2023 to May
		2024. I'm still an active member.
	</p>
	<p>
		I interned on the machine learning team at <a href="https://www.ringleplus.com/en">Ringle</a>
		from July to November 2024.
	</p>
	<p>
		From December 2024 to February 2025, I studied multi-tier memory systems as a research intern at
		KAIST's <a href="https://casyslab.kaist.ac.kr/">CASYS Lab</a>.
	</p>
	<p>
		I'm serving in the AI Systems Development Unit of the Republic of Korea Air Force's Intelligent
		Information Systems Management Group. My service runs from April 2025 to January 2027.
	</p>
</Container>

<Container id="projects" index="02" title="What I've built">
	<p>
		I build everything from tools for solving programming problems to web applications used by
		thousands of people.
	</p>

	<article>
		<h3><a href="https://jungol.co.kr/" target="_blank" rel="noreferrer">Jungol</a></h3>
		<p>
			I rebuilt every part of <a href="https://www.hancomac.com/">HancomEducation</a>'s algorithm
			training platform, from the web editor to the online judge.
		</p>
		<ul>
			<li>
				I built the multi-page frontend in Svelte and implemented a language server to provide code
				completion in the editor over LSP.
			</li>
			<li>
				Students can try out code in the browser without sending it to a server. WebAssembly builds
				of GCC and ld compile and link C programs. Pyodide runs Python.
			</li>
			<li>
				I built a framework around Hono for writing TypeScript microservices on Node.js. Message
				queues move time-consuming work to background workers.
			</li>
			<li>
				I wrote a query library similar to TanStack Query. It shares API types between the client
				and server and lets developers choose which data to load during server-side rendering.
			</li>
			<li>
				My <a href="https://github.com/HancomAC/crunchy" target="_blank" rel="noreferrer"
					>deployment tool</a
				>
				ships each GitHub push to a beta server. Once tested, that version can go to production with one
				click.
			</li>
			<li>
				I wrote the judge and later open-sourced two related tools,
				<a href="https://github.com/seo-rii/aonohako">aonohako</a> for judging submissions and
				<a href="https://github.com/seo-rii/durante">durante</a> for measuring the work a program does.
			</li>
			<li>
				Jungol runs on Google Cloud using Compute Engine, Pub/Sub, and GKE. I used Terraform to
				manage infrastructure and Sentry to track errors.
			</li>
		</ul>
	</article>

	<article>
		<h3><a href="https://codepass.co.kr/" target="_blank" rel="noreferrer">codepass</a></h3>
		<p>
			codepass is the enterprise edition of Jungol. Samsung Electronics' DS division and its
			overseas branches, Samsung Display, SEMES, and STECO use it for algorithm training.
		</p>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/kaporido_v2" target="_blank" rel="noreferrer">kaporido</a>
		</h3>
		<p>
			I built the graphical interface for Puoribor, the official game of the AI competition at the
			2023 KAIST–POSTECH Science War. I also wrote a
			<a href="https://github.com/seo-rii/loq2">Python SDK</a> in C++ so competitors could interact with
			the game at high speed.
		</p>
	</article>

	<article>
		<h3><a href="https://github.com/seo-rii/ttl" target="_blank" rel="noreferrer">TTL</a></h3>
		<p>
			KAIST students use <a href="https://ttl.seorii.page/">TTL</a> to plan their timetables and check
			graduation requirements. It pulls up-to-date course information from the academic portal.
		</p>
		<p>
			TTL reached about 2,000 weekly active users during course registration, with 1,400 users
			active in the busiest 30-minute window.
		</p>
	</article>

	<article>
		<h3>
			<a href="https://www.ringleplus.com/en" target="_blank" rel="noreferrer">Ringle AI Tutor</a>
		</h3>
		<p>I helped Ringle's AI Tutor give learners real-time feedback on their speech.</p>
		<ul>
			<li>
				I built real-time audio streaming and processing with React, React Native, and Ruby on
				Rails.
			</li>
			<li>
				I made the Python evaluation pipeline about five times faster and deployed it on Kubernetes.
			</li>
		</ul>
	</article>

	<article>
		<h3>PLAT</h3>
		<p>
			I developed this virtual community platform at <a href="https://dimension.company/"
				>The Dimension Company</a
			>.
		</p>
		<ul>
			<li>
				I built the virtual world in Three.js and wrote a library for 3D object placement and
				coordinate math.
			</li>
			<li>
				I implemented WebRTC video calls and used message queues to scale chat across WebSocket
				servers.
			</li>
			<li>I built a plugin system so developers could extend PLAT with Svelte.</li>
		</ul>
	</article>

	<article>
		<h3>HyperCLOVA X</h3>
		<p>
			I processed at least 10 million text files to provide at least 150 GB of training data for
			HyperCLOVA X, NAVER's large language model.
		</p>
	</article>
</Container>

<Container id="opensource" index="03" title="Open source">
	<p>I contribute to projects I use and share tools I've built along the way.</p>

	<article>
		<h3>
			<a href="https://github.com/edwardkim/rhwp" target="_blank" rel="noreferrer">edwardkim/rhwp</a
			>
		</h3>
		<p>I contribute to this HWP/HWPX document viewer and editor built with Rust and WebAssembly.</p>
		<ul>
			<li>
				I led development of the <strong>Skia renderer</strong> using CanvasKit on the web and native
				Skia on other platforms. It supports layered surfaces, tile caching, parallel rasterization, and
				GPU rasterization.
			</li>
			<li>
				I built the <strong>WinUI 3</strong> editor host for Windows and added character and paragraph
				formatting and image editing controls.
			</li>
			<li>
				I integrated desktop and mobile runtime bundles into the <strong>Flutter</strong> app and connected
				it to the native rendering and editing APIs.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/aonohako" target="_blank" rel="noreferrer">aonohako</a>
		</h3>
		<p>
			This Go service compiles and runs online judge submissions and streams results over
			server-sent events (SSE). It runs on Cloud Run and self-hosted cgroup v2 runners.
		</p>
		<ul>
			<li>
				It handles batch judging, special judges, interactive problems, and Entry block programs.
				<code>communication-v1</code> supports 2–64 communicating contestant programs, and
				<code>Pipeline V1</code> runs multiple judging stages as one atomic operation.
			</li>
			<li>
				The sandbox runs contestants and interactors under separate user IDs. It restricts system
				calls and resources with <code>seccomp</code> and <code>setrlimit</code>, protects
				submission files in
				<code>box/</code> from changes, and limits the size of <code>tmpfs</code>.
			</li>
			<li>
				Self-hosted runners apply cgroup v2 limits to each run and can use durante to restrict AVX
				and SIMD instructions on x86-64.
			</li>
			<li>
				A single catalog, <code>runtime-images.yml</code>, pins checksums for 100+ languages and
				toolchains. These include C/C++, Rust, Go, Java 25, Python with machine learning libraries,
				PyPy, proof and verification tools such as Lean, Coq/Rocq, Isabelle, Agda, and Dafny, and
				HDL simulators.
			</li>
			<li>
				The catalog generates grouped production images and separate images for each language's CI
				smoke tests. The pipeline checks the software bill of materials (SBOM) and build provenance.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/durante" target="_blank" rel="noreferrer">durante</a>
		</h3>
		<p>
			An experimental tool for measuring the work a program and its child processes perform on Linux
			x86-64. It pairs a DynamoRIO client written in C with a Rust supervisor.
		</p>
		<ul>
			<li>
				It follows <code>fork</code>, <code>vfork</code>, <code>posix_spawn</code>, and
				<code>exec</code>
				across the process tree without counting inherited parent totals twice.
			</li>
			<li>
				It counts instructions at basic block entry and records the byte counts requested by <code
					>REP MOVS</code
				>
				and <code>REP STOS</code>, static upper bounds on block latency, and memory operand widths.
			</li>
			<li>
				A patched DynamoRIO runtime can give <code>CPUID</code> and <code>XGETBV</code>
				deterministic results for <code>x86-64-v1</code> or <code>x86-64-v2</code> and restrict AVX and
				SIMD instructions.
			</li>
			<li>
				The supervisor stops a run when it reaches its <code>--work-budget</code> and caps captured output.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/wasm-idle" target="_blank" rel="noreferrer">wasm-idle</a>
		</h3>
		<p>A WebAssembly platform for compiling and running code entirely in the browser.</p>
		<ul>
			<li>
				It compiles C and C++ with an Emscripten build of GCC or a Clang/LLVM toolchain targeting
				WASI. Pyodide runs Python. Programs run in isolated Web Workers.
			</li>
			<li>
				Runtime assets stay cached across visits. The framework-independent <code
					>@wasm-idle/core</code
				>
				powers adapters for React, Vue, and Svelte. The <code>@wasm-idle/node</code> package provides
				helpers for Node.js hosts.
			</li>
		</ul>
	</article>

	<article>
		<h3><a href="https://github.com/seo-rii/nunui" target="_blank" rel="noreferrer">nunui</a></h3>
		<p>A Material 3 component library for Svelte that I used in Jungol and TTL.</p>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/electron-acrylic-window" target="_blank" rel="noreferrer"
				>electron-acrylic-window</a
			>
		</h3>
		<p>
			This module adds acrylic backgrounds to Electron windows on Windows 10 and 11. The repository
			is now archived.
		</p>
	</article>
</Container>

<Container id="awards" index="04" title="Awards">
	<p>I take part in programming contests and hackathons.</p>
	<ul>
		<li>AI ROOKIE 2026, Top 10</li>
		<li>2026 Republic of Korea Air Force Startup Competition, Creativity Award</li>
		<li>2026 Cryptanalysis Competition, Commander's Award from the 777th Command</li>
		<li>NASA Space Apps Challenge 2025, Global Finalist</li>
		<li>KAIST–Upstage LLM Project Hackathon, 1st place</li>
		<li>ICPC 2024 Seoul Regional, 64th</li>
		<li>ICPC 2024 Seoul Regional Qualification Round, 45th</li>
		<li>UCPC 2024 Final Round, 44th</li>
		<li>UCPC 2024 Qualification Round, 45th</li>
		<li>UCPC 2023 Final Round, 38th</li>
		<li>UCPC 2023 Qualification Round, 40th</li>
		<li>ICPC 2022 Seoul Regional, 40th</li>
		<li>ICPC 2022 Seoul Regional Qualification Round, 16th</li>
		<li>UCPC 2022 Final Round, 39th</li>
		<li>UCPC 2022 Qualification Round, 38th</li>
		<li>KOI 2021, Final Round, Silver Medal</li>
		<li>KOI 2021, Qualification Round, Silver Medal</li>
		<li>Incheon Student SW Hackathon 2020, 1st place</li>
		<li>KOI 2019, Final Round, Bronze Medal</li>
		<li>KOI 2019, Qualification Round, Silver Medal</li>
		<li>KCF 2018, Final Round, 2nd place</li>
		<li>KOI 2018, Final Round, Silver Medal</li>
		<li>KOI 2018, Qualification Round, Silver Medal</li>
	</ul>
</Container>
