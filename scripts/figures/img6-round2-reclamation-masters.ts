import {reclamationPlates,assertReclamation} from './singapore-reclamation-plates.js';
import {render} from './volume-img6-lib.js';
assertReclamation();
for(const p of reclamationPlates().filter(p=>p.id==='natural-and-reclaimed-shore'))await render(p);
