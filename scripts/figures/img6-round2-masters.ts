import {liftPlates,assertLift} from './hdb-lift-plates.js';
import {volumePlates,assertVolume} from './volume-plates.js';
import {render} from './volume-img6-lib.js';
assertLift();assertVolume();
for(const p of [...liftPlates().filter(p=>p.id==='cover'),...volumePlates().filter(p=>p.id==='cube-layers')])await render(p);
