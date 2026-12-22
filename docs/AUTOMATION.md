# 개발 자동화

사람이 시키지 않아도 돌아가는 것 세 가지. 모두 무료 범위 안에서 돈다.

## 1. 자동 검사 (GitHub Actions, `.github/workflows/check.yml`)
PR을 올리거나 고칠 때마다, 그리고 main에 합쳐질 때마다 GitHub이 대신 확인한다(docs 폴더와 글(.md)만 바뀌면 건너뜀). 같은 검사를 직접 돌릴 수도 있다.

| 검사 | 파일 | 보는 것 |
|---|---|---|
| 계산 검사 | `tools/check/checks.js` (약 10초) | JSON이 깨지지 않았는지, 부품 170종 수치, v1.1 전투·본편 엔진(계열 8×8, 하체·바디·맵, 여러 무기, 3대 전멸전)·3D 데모 전투가 끝까지 도는지, 같은 씨앗이면 같은 결과인지, 밸런스 스크립트(run·expedition·progress)가 멈추지 않는지 |
| 화면 검사 | `tools/check/smoke.js` | 플레이 판의 페이지를 PC(1280)·폰(390)으로 열어 자바스크립트 오류, 빠진 파일, 빈 화면, "시작 실패" 안내가 없는지. 3D 조립 화면은 3D 전멸전을 ×4로 끝까지 돌려 봄 |
| **체험판 흐름** | `tools/check/smoke.js`의 `sliceFlow` | 제목 → 부품 카드 그림 → 끌어 붙이기 → 출격 → 판1을 손대지 않고 승패까지 → 승리면 보급 3장 고르고 판2 열림, 패배면 진 이유 카드·다시 도전. 콘솔 오류 0. 실제로 나온 결과의 반대쪽 화면은 한쪽을 "마지막 한 대, 내구도 일부"로 만들어 확인하므로 **밸런스 검사가 아님** |

- **합치는 기준: GitHub의 "검사 결과"가 초록이거나, 직접 검사가 통과한 커밋.** 한쪽이 실제로 돌아서 실패했으면 다른 쪽 통과로 덮지 않는다.
- **직접 검사: `git merge origin/main` → commit → push → `node tools/check/local.js --pr=번호`.** 같은 검사를 작업 컴퓨터에서 돌려(전부 약 3분 반) PR에 댓글로 남긴다. 마지막 줄이 "직접 검사 통과"인 커밋만 합친다. `--merge`를 붙이면 통과하자마자 합친다. 검사하는 몇 분 사이 main이 앞서 나간 것은 충돌이 없으면 괜찮고(여러 팀이 몇 분마다 합쳐서, 매번 다시 돌리면 끝나지 않음), 가지에 새로 올렸거나 충돌이 나면 다시 돌린다. 다시 돌릴 때는 앞서 통과한 뒤로 바뀐 것만 본다. [확정 2026-12-22 윤호]
- GitHub 검사 사진은 그 실행의 `check-screenshots-1~4`. main에 합친 뒤에는 PR에서 통과한 파일과 완전히 같고 바로 앞 main도 통과했으면 화면 검사를 되풀이하지 않는다(`tools/check/plan.sh`).
- **바뀐 파일과 상관있는 페이지만 본다.** 지도는 `smoke.js`의 `ONLY`(모르는 파일이면 전부 검사, 문서만 바뀌면 계산 검사만). 지도가 틀리면 검사가 "검사 지도가 틀림"으로 실패한다.
- 한 부분만 직접 돌리기: `node tools/check/smoke.js --root=dist "체험판 흐름"`
- 화면 검사는 크롬이 미리 깔린 Playwright 공식 상자(`mcr.microsoft.com/playwright:v1.63.0-noble`)에서 돈다. playwright 판을 올리면 workflow의 상자 판과 `npm install playwright@…` 판을 같이 바꿀 것.
- 새 페이지가 무거우면(30초 넘게) `tools/check/smoke.js`의 `COST`에 대략 시간을 적어야 묶음이 고르게 나뉜다. `--dry`로 검사 목록과 예상 시간을 볼 수 있다. 3D 전투는 그리는 점 수만 줄여(`drawRatio`) 빨리 돌리고 사진 찍을 때 되돌린다.
- 흔들림 방지: 떠오르는 글자는 작은 쪽 넓이의 절반 넘게 덮일 때만 겹침, 3D 전멸전은 시간 제한 대신 45초 동안 아무것도 안 바뀔 때만 멈춤(최대 8분), 페이지 동작 기다림은 90초.
- 승률이 좋은지는 보지 않는다. 그건 `node balance/run.js`로 밸런스 스레드가 본다.
- 새 페이지를 만들면 `tools/check/smoke.js`의 `PAGES`와 `tools/site/build.js`의 `PLAYS`에 한 줄씩 넣는다.
- 검사 시간: 저장소가 공개라 무료다. 비공개로 되돌리면 한 달 약 2,000분이라 이틀 만에 바닥난 적이 있으니, 그때는 직접 검사를 기본으로 쓴다.

## 2. 데모 자동 갱신 (Cloudflare Pages, 무료)
main에 합쳐지면 몇 분 뒤 플레이 판 주소가 새 판으로 바뀐다. 첫 화면에 판 날짜와 마지막 변경이 보인다.

올라간 판이 최신인지와 첫 화면이 뜨는 시간은 `node tools/site/live-check.js`로 잰다(합친 직후면 `--wait`). 옛 판이면 실패로 끝난다.
- 만드는 법: `node tools/site/build.js` → `dist/`. 먼저 계산 검사를 돌려서 깨졌으면 올리지 않는다(예전 판이 남음).
- GitHub Pages는 비공개 저장소면 유료라서 Cloudflare Pages를 쓴다. 무료 한도: 한 달 빌드 500번, 파일 2만 개, 파일 하나 25MB.
- 주소는 비밀번호 없이 열리지만 검색에 안 잡히게 막아 둠. 잠그고 싶으면 Cloudflare Access(무료, 50명까지)로 이메일 인증을 걸 수 있다.

### 처음 한 번 연결하기 (윤호가 직접, 약 5분)
1. https://dash.cloudflare.com/sign-up 에서 가입 (무료, 카드 필요 없음)
2. 왼쪽 메뉴 **Workers & Pages** → **Create** → **Pages** 탭 → **Connect to Git**
3. GitHub 연결 허락 → 저장소 **robot-arena**만 골라서 허락
4. 설정 화면에서
   - Project name: `robot-arena` (주소가 `robot-arena-xxx.pages.dev`처럼 됨)
   - Production branch: `main`
   - Framework preset: `None`
   - Build command: `node tools/site/build.js`
   - Build output directory: `dist`
5. **Save and Deploy** → 2~3분 뒤 주소가 나온다
6. (권장) 프로젝트 **Settings → Builds → Branch control**에서 Preview branches를 `None`으로. 안 그러면 Claude가 PR을 올릴 때마다 미리보기 판도 만들어져 무료 빌드 횟수를 빨리 쓴다

## 3. 아침 보고 (Claude 예약 작업)
매일 오전 8시 30분(한국 시간) 밤사이 끝난 일과 윤호가 정해 줄 것을 프로젝트 채팅에 정리한다. Claude 사용량을 조금 쓴다.
