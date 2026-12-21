# 개발 자동화

사람이 시키지 않아도 돌아가는 것 세 가지. 모두 무료 범위 안에서 돈다.

## 1. 자동 검사 (GitHub Actions, `.github/workflows/check.yml`)
PR을 올리거나 고칠 때마다, 그리고 main에 합쳐질 때마다 GitHub이 대신 확인한다.
글(.md)만 바뀐 PR은 건너뛴다.

| 검사 | 파일 | 보는 것 |
|---|---|---|
| 계산 검사 | `tools/check/checks.js` (약 10초) | JSON이 깨지지 않았는지, 부품 170종 수치, v1.1 전투·본편 엔진(계열 8×8, 하체·바디·맵, 여러 무기, 3대 전멸전)·3D 데모 전투가 끝까지 도는지, 같은 씨앗이면 같은 결과인지, 밸런스 스크립트(run·expedition·progress)가 멈추지 않는지 |
| 화면 검사 | `tools/check/smoke.js` (약 3분) | 플레이 판의 페이지 7개를 PC(1280)·폰(390)으로 열어 자바스크립트 오류, 빠진 파일, 빈 화면, "시작 실패" 안내가 없는지. 3D 조립 화면은 3D 전멸전을 ×4로 끝까지 돌려 봄 |

- 결과는 PR 화면 아래 초록 체크(통과) / 빨간 X(실패). 실패하면 "Details"에서 어느 검사가 왜 실패했는지 한글로 나온다. 검사 사진은 그 실행의 `check-screenshots`.
- **스레드 규칙: 자동 검사가 초록이 된 PR만 합친다.** (무료 비공개 저장소는 GitHub이 합치기를 막아 주지 못해서 규칙으로 지킨다)
- 승률이 좋은지는 보지 않는다. 그건 `node balance/run.js`로 밸런스 스레드가 본다.
- 새 페이지를 만들면 `tools/check/smoke.js`의 `PAGES`와 `tools/site/build.js`의 `PLAYS`에 한 줄씩 넣는다.
- 무료 시간: 비공개 저장소는 한 달 2,000분. 한 번에 약 5분이라 한 달 400번 정도.

## 2. 데모 자동 갱신 (Cloudflare Pages, 무료)
main에 합쳐지면 몇 분 뒤 플레이 판 주소가 새 판으로 바뀐다. 첫 화면에 판 날짜와 마지막 변경이 보인다.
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
