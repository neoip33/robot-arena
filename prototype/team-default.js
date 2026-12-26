/* 지금 몇 탄인지, 편성을 저장하는 열쇠, 처음 끼워져 있는 팀을 한 곳에(3탄, 2026-12-24).
   조립 화면(garage.js)·로비(lobby-robot.js)·월드맵(world-holo.js)이 함께 읽음. 로비와 월드맵은 flow.js가 주소에 slice=3을 붙여 엶.
   3탄은 열쇠가 새것이라 처음 열면 2탄에서 저장한 옛 팀이 아니라 아래 팀으로 시작함 */
import './lab-in-trial.js';
const Q = typeof location === 'undefined' ? '' : location.search;
export const TAN = /[?&]slice=3/.test(Q) ? 3 : 2;
/** 0.5성 기본 부품으로 시작(2026-12-26 윤호 "최종 체험판은 기본무기(0.5성)으로 시작해서"). 3탄의 기본. 예전 추천 팀(2~2.5성)으로 시작하려면 주소 &start=std.
    두 시작은 저장이 따로라(열쇠 뒤 .low) 하던 진행은 서로 그대로 남음. 켜는 판단은 lab-in-trial.js NEW3.low 한 곳 */
export const LOW = TAN === 3 && !!window.NEW3.low, LOW_KEY = LOW ? '.low' : '';
export const TEAM_KEY = TAN === 3 ? 'robotArena.slice3Team.v1' + LOW_KEY : 'robotArena.slice2Team.v1';
export const GAME_URL = 'assembly-3d.html?slice=' + TAN + (TAN === 3 && !LOW ? '&start=std' : '');

const LB = '이족 하체', LT = '캐터필러 하체', LQ = '4족 하체', SB = '로리카 바디', TB = '모아이 바디', HA = '중장갑 헤드', HL = '정찰 헤드', SC = '컬버린 대구경 포', SM = '다총열 기관포', VP = '바이퍼 화학 분사기', HB = '유압 브레이커';
/* 3탄 추천 팀 [하체, 바디, 관제 모듈, ...무기]. 1호 = 팔 달린 인간형(붙은 상대를 유압 브레이커로 밀어냄), 2호 = 포탑형(두꺼운 정면, 화학 분사기로 장갑을 녹임), 3호 = 벽을 타고 옥상에서 쏘는 4족.
   승률은 docs/TRIAL-3.md. 바꾸면 tools/trial/trial-wide-measure.mjs의 TEAM으로 다시 잴 것 */
const TEAM3 = [[LB, SB, HA, SM, HB, SM], [LT, TB, HA, SC, VP], [LQ, SB, HL, SC, SM]];
/* 2탄 화면(로비·월드맵)이 저장된 팀을 못 읽었을 때 세우는 팀 */
const TEAM2 = [[LB, SB, HA, SM, SM], [LT, SB, HA, SC, SM], [LB, SB, HL, SC, SM]];
/* 0.5성 시작 팀: 추천 팀과 같은 구성을 가장 낮은 등급으로 */
const TEAML = [['피스톤', '모노코크 바디', '투견', '니들', '철퇴', '니들'], ['만리', '토치카 바디', '투견', '투석구', '산성비'], ['하이에나', '모노코크 바디', '코요테', '투석구', '니들']];
export const defTeam = () => (LOW ? TEAML : TAN === 3 ? TEAM3 : TEAM2).map(([legs, body, head, ...w]) => ({ legs, body, head, weps: w.map(name => ({ name, ammo: '철갑탄' })) }));
