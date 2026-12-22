import {NodeIO} from '@gltf-transform/core';import fs from 'fs';
const [,,src,dst,bc]=process.argv;const io=new NodeIO();const doc=await io.read(src);
const t=doc.getRoot().listTextures().find(t=>/basecolor/.test(t.getName()));t.setImage(fs.readFileSync(bc));await io.write(dst,doc);console.log('ok')
