#!/bin/bash
# $1 src.glb $2 dst.glb $3 texsize $4 simplify-ratio(0=없음)
set -e;T=$(mktemp -d);G="npx -y @gltf-transform/cli@4"
$G resize "$1" $T/a.glb --width $3 --height $3 >/dev/null
$G resize $T/a.glb $T/b.glb --width $(( $3/2 )) --height $(( $3/2 )) --pattern '*{normal,rm,emissive}*' >/dev/null
if [ "$4" != "0" ]; then $G weld $T/b.glb $T/b2.glb >/dev/null; $G simplify $T/b2.glb $T/c.glb --ratio $4 --error ${5:-0.01} --lock-border false >/dev/null; else cp $T/b.glb $T/c.glb; fi
$G webp $T/c.glb $T/d.glb --quality 78 >/dev/null
$G meshopt $T/d.glb "$2" --level high >/dev/null
rm -rf $T
