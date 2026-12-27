<script lang="ts">
	import Container from '../components/Container.svelte';
</script>

<Container id="about" index="01" title="지나온 길">
	<p>
		<a href="https://iasa.icehs.kr/">인천과학예술영재학교</a>를 졸업하고 2022년에
		<a href="https://www.kaist.ac.kr/">KAIST</a>에 입학했습니다. 현재
		<a href="https://cs.kaist.ac.kr/">전산학부</a>에 재학 중입니다.
	</p>
	<p>
		2021년 12월부터 2025년 4월까지 <a href="https://www.hancomac.com/">한컴에듀케이션</a>에서 조교와
		개발자로 일하며 온라인 저지를 개발하고 운영했습니다.
	</p>
	<p>
		2022년 12월부터 2023년 8월까지 <a href="https://dimension.company/ko/">The Dimension Company</a
		>(구 여기우리)에서 메타버스 커뮤니티 PLAT을 개발했습니다.
	</p>
	<p>
		2023년 9월부터 2024년 5월까지 AI 동아리 <a href="https://vlab.club/">VLAB</a>의 회장을
		맡았습니다. 지금도 회원으로 활동하고 있습니다.
	</p>
	<p>
		2024년 7월부터 11월까지 <a href="https://www.ringleplus.com/">링글</a>의 머신러닝 팀에서
		인턴으로 일했습니다.
	</p>
	<p>
		2024년 12월부터 2025년 2월까지 KAIST <a href="https://casyslab.kaist.ac.kr/">CASYS Lab</a>에서
		인턴으로 일하며 다계층 메모리 시스템을 연구했습니다.
	</p>
	<p>
		2025년 4월부터 대한민국 공군 지능정보체계관리단 AI체계개발대에서 복무 중입니다. 2027년 1월 전역
		예정입니다.
	</p>
</Container>

<Container id="projects" index="02" title="만든 것">
	<p>알고리즘 문제를 풀 때 쓰는 도구부터 수천 명이 쓰는 웹 서비스까지 만듭니다.</p>

	<article>
		<h3><a href="https://jungol.co.kr/" target="_blank" rel="noreferrer">Jungol</a></h3>
		<p>
			<a href="https://www.hancomac.com/">한컴에듀케이션</a>의 알고리즘 교육 사이트입니다. 웹
			에디터부터 온라인 저지까지 모든 서비스를 처음부터 다시 만들었습니다.
		</p>
		<ul>
			<li>
				Svelte로 멀티 페이지 애플리케이션을 만들고, LSP 서버를 구현해 웹 에디터에서 코드 자동 완성을
				지원합니다.
			</li>
			<li>
				학생들이 서버에 코드를 보내지 않고도 브라우저에서 바로 실행해 볼 수 있습니다. C는
				WebAssembly로 빌드한 GCC와 ld로 컴파일하고 링크합니다. Python은 Pyodide로 실행합니다.
			</li>
			<li>
				Node.js와 TypeScript로 마이크로서비스를 개발하기 위해 Hono를 감싼 프레임워크를 만들었습니다.
				시간이 오래 걸리는 작업은 메시지 큐로 넘겨 비동기로 처리합니다.
			</li>
			<li>
				TanStack Query처럼 API 요청을 관리하는 쿼리 프레임워크를 만들었습니다. 서버와 클라이언트가
				타입을 공유하고, 서버에서 렌더링할 때 미리 불러올 데이터를 지정할 수 있습니다.
			</li>
			<li>
				직접 만든 <a href="https://github.com/HancomAC/crunchy" target="_blank" rel="noreferrer"
					>배포 도구</a
				>로 GitHub에 푸시할 때마다 베타 서버에 자동 배포하고, 검증한 버전을 클릭 한 번으로 운영
				서버에 배포합니다.
			</li>
			<li>
				채점기를 직접 구현했습니다. 이후 개발한 채점 서비스
				<a href="https://github.com/seo-rii/aonohako">aonohako</a>와 프로그램의 실행 작업량을
				측정하는
				<a href="https://github.com/seo-rii/durante">durante</a>를 오픈소스로 공개했습니다.
			</li>
			<li>
				Google Cloud의 Compute Engine, Pub/Sub, GKE 등을 사용합니다. Terraform으로 인프라를 관리하고
				Sentry로 오류를 추적합니다.
			</li>
		</ul>
	</article>

	<article>
		<h3><a href="https://codepass.co.kr/" target="_blank" rel="noreferrer">codepass</a></h3>
		<p>
			Jungol의 기업용 버전입니다. 삼성전자 DS부문(해외 법인 포함), 삼성디스플레이, SEMES, STECO
			등에서 알고리즘 교육에 사용하고 있습니다.
		</p>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/kaporido_v2" target="_blank" rel="noreferrer">kaporido</a>
		</h3>
		<p>
			2023년 카이스트–포스텍 학생대제전 AI 종목의 공식 게임인 Puoribor의 그래픽 인터페이스를
			만들었습니다. 참가자가 Python에서 게임 환경과 빠르게 상호작용할 수 있도록
			<a href="https://github.com/seo-rii/loq2">Python SDK</a>도 C++로 구현했습니다.
		</p>
	</article>

	<article>
		<h3><a href="https://github.com/seo-rii/ttl" target="_blank" rel="noreferrer">TTL</a></h3>
		<p>
			KAIST 학생들이 <a href="https://ttl.seorii.page/">시간표를 짜고 졸업 요건을 확인하는 사이트</a
			>입니다. 학사 시스템에서 강의 정보를 자동으로 수집해 시간표를 갱신합니다.
		</p>
		<p>
			수강 신청 기간에 주간 활성 사용자 수는 약 2,000명, 30분 단위로 집계한 최대 동시 접속자 수는
			1,400명이었습니다.
		</p>
	</article>

	<article>
		<h3>
			<a href="https://www.ringleplus.com/" target="_blank" rel="noreferrer">Ringle AI Tutor</a>
		</h3>
		<p>링글 AI 튜터가 학습자의 말을 듣고 실시간으로 발화를 진단하는 기능을 개발했습니다.</p>
		<ul>
			<li>
				React, React Native, Ruby on Rails로 실시간 오디오 스트리밍과 음성 처리를 구현했습니다.
			</li>
			<li>Python 평가 파이프라인의 처리 속도를 약 5배로 높이고 Kubernetes에 배포했습니다.</li>
		</ul>
	</article>

	<article>
		<h3>PLAT</h3>
		<p>
			<a href="https://dimension.company/ko/">The Dimension Company</a>에서 개발한 메타버스
			커뮤니티입니다.
		</p>
		<ul>
			<li>
				Three.js로 가상 공간을 만들고, 3D 객체의 배치와 좌표 연산을 위한 라이브러리를 개발했습니다.
			</li>
			<li>
				WebRTC로 화상 통화를 구현하고, 메시지 큐로 WebSocket 서버를 수평 확장할 수 있도록
				만들었습니다.
			</li>
			<li>Svelte로 기능을 확장할 수 있는 플러그인 시스템을 만들었습니다.</li>
		</ul>
	</article>

	<article>
		<h3>HyperCLOVA X</h3>
		<p>
			네이버의 대규모 언어 모델 HyperCLOVA X를 학습시키기 위해 텍스트 파일 1,000만 개 이상을
			전처리해 150GB 이상의 학습 데이터를 제공했습니다.
		</p>
	</article>
</Container>

<Container id="opensource" index="03" title="오픈소스">
	<p>평소에 쓰는 오픈소스에 기여하고, 프로젝트를 진행하면서 만든 도구도 공개합니다.</p>

	<article>
		<h3>
			<a href="https://github.com/edwardkim/rhwp" target="_blank" rel="noreferrer">edwardkim/rhwp</a
			>
		</h3>
		<p>Rust와 WebAssembly로 만든 HWP/HWPX 문서 뷰어 겸 편집기 개발에 기여했습니다.</p>
		<ul>
			<li>
				<strong>Skia 렌더러</strong> 개발을 주도했습니다. 웹에서는 CanvasKit, 네이티브 환경에서는 Skia를
				사용합니다. 레이어별로 그리기 영역을 분리하고 타일을 캐싱하며, 병렬 처리와 GPU 래스터화를 지원합니다.
			</li>
			<li>
				<strong>WinUI 3</strong>로 Windows 네이티브 편집기를 만들고 글자와 문단 서식을 바꾸거나
				이미지 개체를 편집하는 기능을 구현했습니다.
			</li>
			<li>
				<strong>Flutter</strong> 앱에 데스크톱·모바일 런타임 번들을 통합하고 네이티브 렌더링과 편집 기능을
				연결했습니다.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/aonohako" target="_blank" rel="noreferrer">aonohako</a>
		</h3>
		<p>
			온라인 저지에 제출한 코드를 컴파일하고 실행해 결과를 서버 전송 이벤트(SSE)로 보내는 Go
			서비스입니다. Cloud Run과 직접 운영하는 cgroup v2 러너에서 동작합니다.
		</p>
		<ul>
			<li>
				일반 배치 채점, 스페셜 저지(SPJ), 인터랙티브 문제와 엔트리 블록 채점을 지원합니다.
				<code>communication-v1</code>은 참가자 프로그램 2~64개 사이의 통신을,
				<code>Pipeline V1</code>은 여러 단계의 채점을 하나의 원자적 작업으로 처리합니다.
			</li>
			<li>
				샌드박스에서 참가자와 인터랙터의 사용자 ID를 분리합니다.
				<code>seccomp</code>와 <code>setrlimit</code>으로 시스템 호출과 자원 사용을 제한하고,
				<code>box/</code> 안의 제출 파일은 수정할 수 없도록 보호합니다. 임시 저장 공간인
				<code>tmpfs</code>에도 용량 제한을 둡니다.
			</li>
			<li>
				직접 운영하는 러너에서는 실행마다 cgroup v2로 자원을 격리합니다. 필요하면 durante와 연동해
				x86-64의 AVX·SIMD 명령어 사용을 제한할 수 있습니다.
			</li>
			<li>
				<code>runtime-images.yml</code> 하나에 100여 종의 언어와 툴체인, 파일 체크섬을 관리합니다. C/C++,
				Rust, Go, Java 25, 머신러닝 라이브러리를 포함한 Python, PyPy부터 Lean, Coq/Rocq, Isabelle, Agda,
				Dafny 같은 증명·검증 도구와 HDL 시뮬레이터까지 지원합니다.
			</li>
			<li>
				이 목록에서 운영용 묶음 이미지와 언어별 CI 스모크 테스트 이미지를 생성합니다. 소프트웨어
				구성 명세서(SBOM)와 빌드 출처도 검증합니다.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/durante" target="_blank" rel="noreferrer">durante</a>
		</h3>
		<p>
			Linux x86-64에서 프로그램과 자식 프로세스가 수행한 작업량을 측정하는 실험적 도구입니다.
			DynamoRIO 기반의 C 클라이언트와 Rust로 작성한 감독 프로세스로 구성됩니다.
		</p>
		<ul>
			<li>
				<code>fork</code>, <code>vfork</code>, <code>posix_spawn</code>, <code>exec</code>을 따라
				프로세스 트리 전체를 추적합니다. 자식이 물려받은 부모의 명령어 수는 중복 집계하지 않습니다.
			</li>
			<li>
				기본 블록에 진입할 때 명령어 수를 집계합니다. <code>REP MOVS</code>와
				<code>REP STOS</code>가 요청한 바이트 수, 블록별 지연 시간의 정적 상한과 메모리 피연산자의
				폭도 기록합니다.
			</li>
			<li>
				직접 수정한 DynamoRIO에서 <code>CPUID</code>와 <code>XGETBV</code>의 결과를
				<code>x86-64-v1</code> 또는 <code>x86-64-v2</code>에 맞춰 고정하고 AVX·SIMD 명령어를 제한할
				수 있습니다.
			</li>
			<li>
				감독 프로세스는 수집하는 출력의 크기를 제한하고, <code>--work-budget</code>으로 지정한
				작업량에 도달하면 실행을 종료합니다.
			</li>
		</ul>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/wasm-idle" target="_blank" rel="noreferrer">wasm-idle</a>
		</h3>
		<p>WebAssembly로 브라우저 안에서 코드를 컴파일하고 실행하는 플랫폼입니다.</p>
		<ul>
			<li>
				Emscripten으로 빌드한 GCC와 Clang/LLVM 기반 WASI 툴체인으로 C/C++을 컴파일합니다. Python은
				Pyodide로 실행합니다. 각 프로그램은 서버 없이 격리된 Web Worker에서 실행됩니다.
			</li>
			<li>
				런타임 파일을 캐싱해 다음 방문에도 재사용합니다. <code>@wasm-idle/core</code>를 기반으로
				React, Vue, Svelte용 어댑터를 제공합니다. Node.js 환경을 위한 도구는
				<code>@wasm-idle/node</code> 패키지에서 제공합니다.
			</li>
		</ul>
	</article>

	<article>
		<h3><a href="https://github.com/seo-rii/nunui" target="_blank" rel="noreferrer">nunui</a></h3>
		<p>Jungol과 TTL 등에 사용한 Material 3 기반 Svelte 컴포넌트 라이브러리입니다.</p>
	</article>

	<article>
		<h3>
			<a href="https://github.com/seo-rii/electron-acrylic-window" target="_blank" rel="noreferrer"
				>electron-acrylic-window</a
			>
		</h3>
		<p>
			Windows 10과 11에서 Electron 창의 배경에 아크릴 효과를 입히는 모듈입니다. 현재는 개발을
			종료하고 저장소를 보관하고 있습니다.
		</p>
	</article>
</Container>

<Container id="awards" index="04" title="수상">
	<p>알고리즘 대회와 해커톤에 꾸준히 참가하고 있습니다.</p>
	<ul>
		<li>AI ROOKIE 2026, Top 10</li>
		<li>2026 공군창업경진대회, 창의상</li>
		<li>2026 암호분석경진대회, 777사령관상</li>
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
