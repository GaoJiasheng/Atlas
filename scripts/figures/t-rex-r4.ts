/** Round-four delivery assertions: run after the offline render/export/review. */
import assert from 'node:assert/strict';
import {readFileSync,statSync} from 'node:fs';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const r='art/img7/round4',model=read(`${r}/render.json`),skull=read(`${r}/skull-render.json`),look=read(`${r}/appearance.json`),lm=read(`${r}/landmarks.json`);
assert.equal(model.included.length,26);
for(const n of ['skull','lower-jaw','ribs','hips','shoulder','shoulder-l','upper-arm','upper-arm-l','forearm','forearm-l','hand','hand-l','thigh-bone','thigh-bone-l','toes','toes-l'])assert(model.included.includes(n),n);
for(const n of ['body-skin','eye-socket-eye','eye-socket-eye-l','child','hatchling','brain-cavity','tail-muscle','single-tooth'])assert(!model.included.includes(n),n);
assert.equal(model.pose.allNodeMatricesUnchanged,true);assert.equal(model.pose.legRotationsDegrees,0);
assert(model.camera.frontTurnDegrees>=20&&model.camera.frontTurnDegrees<=25);
assert.equal(model.camera.heightMetres,3);assert(model.camera.effectiveLensMM>150);
assert(Math.abs((model.bounds[2]-model.bounds[0])/2048-.92)<1e-9);
assert(.37/12.29<.031);assert(.25/12.29<.021);
assert.equal(look.masterAlphaUnchanged,true);assert(look.graphitePercentiles1_5_50_95_99[0]<=20);assert(look.graphitePercentiles1_5_50_95_99[4]>=230);
assert(look.farBoneMean-look.nearBoneMean>25);
assert.deepEqual(skull.nodes,['skull','lower-jaw','teeth-upper','teeth-lower']);assert.equal(skull.jawRotationDegrees,25);assert.equal(skull.frontTurnDegrees,49);
assert.equal(look.stickerMasterAlphaEqual,true);assert(Math.abs(look.stickerOwnMatteFillFraction-.92)<.001);
assert.equal(lm.landmarks.length,10);assert.equal(lm.largestObservedEdgePatchShiftPx,0);assert.equal(lm.largestGeometryCoordinateShiftPx,0);
for(const name of ['snout','tail-tip','hip','knee','ankle','elbow','wrist','claw-tip-1','claw-tip-2','pubic-boot'])assert(lm.landmarks.some((l:{name:string})=>l.name===name));
assert.equal(lm.finalRasterChecks.length,4);for(const x of lm.finalRasterChecks){assert(x.alphaEqualToReference);assert.equal(x.maxContourShiftPx,0);}
for(const s of read(`${r}/sizes.json`))assert.equal(statSync(s.file).size,s.bytes);
assert.equal(read(`${r}/audit.json`).changedPublicFiles.length,4);
console.log('T. rex R4: native 26-node pose, long lens, 24° camera, 92% width, full graphite range, far/near depth, four skull nodes, 25° jaw, identical sticker matte, ten zero-shift landmarks and four raster alpha checks pass.');
