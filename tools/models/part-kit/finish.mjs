// convert.py가 만든 형태(geo.glb, debris.glb)와 구운 그림(T_*.png)을 합쳐 게임용 파일로 만든다.
//   node finish.mjs 임시폴더 결과폴더 이름
// 결과: <이름>.glb(사실풍) <이름>-toon.glb(만화풍 색) <이름>-debris.glb(파손 조각, 그림 없음: 본체 재질을 같이 씀)
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { meshopt, weld, prune, dedup } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';
import fs from 'fs';
const [, , tmp, out, name] = process.argv;
await MeshoptEncoder.ready;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
// 압축은 메시가 달린 노드의 위치·크기를 바꾼다. 회전축이 틀어지지 않게 메시를 자식 노드로 내려 이름 붙은 노드는 축 그대로 둔다.
const pin = d => { for (const n of d.getRoot().listNodes()) if (n.getMesh()) { n.addChild(d.createNode('mesh_' + n.getName()).setMesh(n.getMesh())); n.setMesh(null); } };
const webp = (f, size, q) => sharp(`${tmp}/${f}.png`).resize(size, size).webp({ quality: q, effort: 6 }).toBuffer();
const lit = (await sharp(`${tmp}/T_emit.png`).stats()).channels.some(c => c.max > 12);
async function build(base, dst, pack) {
  const d = await io.read(`${tmp}/geo.glb`), R = d.getRoot();
  const m = d.createMaterial('part').setRoughnessFactor(1).setMetallicFactor(1);
  const T = async (n, f, size, q) => d.createTexture(n).setMimeType(pack ? 'image/webp' : 'image/png').setImage(pack ? await webp(f, size, q) : fs.readFileSync(`${tmp}/${f}.png`));
  m.setBaseColorTexture(await T('basecolor', base, 1024, 80)).setNormalTexture(await T('normal', 'T_normal', 1024, 70));
  const orm = await T('orm', 'T_orm', 512, 80); m.setMetallicRoughnessTexture(orm).setOcclusionTexture(orm);
  if (lit) m.setEmissiveTexture(await T('emissive', 'T_emit', 512, 80)).setEmissiveFactor([1, 1, 1]);
  for (const me of R.listMeshes()) for (const p of me.listPrimitives()) p.setMaterial(m);
  if (pack) pin(d);
  await d.transform(dedup(), prune(), weld());
  if (pack) await d.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await io.write(dst, d); return fs.statSync(dst).size;
}
const bytes = {};
bytes.real = await build('T_base', `${out}/${name}.glb`, true);
bytes.toon = await build('T_toon', `${out}/${name}-toon.glb`, true);
await build('T_base', `${tmp}/full.glb`, false);
{
  const d = await io.read(`${tmp}/debris.glb`);
  pin(d); await d.transform(dedup(), prune({ keepAttributes: true }), weld(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
  await io.write(`${out}/${name}-debris.glb`, d); bytes.debris = fs.statSync(`${out}/${name}-debris.glb`).size;
}
console.log(JSON.stringify(bytes));
