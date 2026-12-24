# 한 줄 끝 주석 뒤에 코드를 이어 붙이면 그 코드가 사라짐

- 무엇: garage-slice.js 한 줄 안에서 바꾼 조건문 뒤에 `// 설명`을 넣었는데, 원래 그 줄 뒤쪽에 남은 `if (...) ...; }`가 주석 안으로 들어가 괄호가 안 닫힘. 화면 검사가 "Unexpected token 'export'"로 실패(파일 끝까지 괄호가 열린 채라 다음 export에서 걸림).
- 왜 못 잡았나: `node tools/check/checks.js`(계산 검사)는 ES 모듈 화면 파일의 문법을 안 봄.
- 공식: 긴 한 줄을 고칠 때는 주석을 줄 맨 끝에만 둔다. 화면 파일(.js 모듈)을 고치면 `cp 파일 /tmp/ck.mjs && node --check /tmp/ck.mjs`로 문법부터 확인한다.
