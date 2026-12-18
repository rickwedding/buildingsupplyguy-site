---
title: "Landscaping Around a New Deck or Patio: Where Do I Even Start?"
description: "The deck or patio is done, and now it's sitting in a sea of dirt. Here's how to finish the job: grading, beds, plants, lighting, and a calculator for how much mulch, stone or topsoil to order."
date: 2026-12-10
category: "Landscaping"
image: "/feature-landscaping.jpg"
---

Here's a moment almost every homeowner hits: the builder packs up, the new deck or patio looks great, and it's surrounded by bare dirt, tire ruts and leftover gravel. Landscaping is what makes a project look finished, and it's often the part nobody budgeted for.

The good news: this is the most forgiving part of the whole backyard. Plants can be moved. Mulch can be topped up. Here's the order I'd go in.

## Step 1: Get the water going the right way

Before a single plant goes in, look at the grade. The ground should slope away from your house so rain runs away from the foundation, not toward it. Most building codes call for about 6 inches of fall in the first 10 feet.

<figure class="bsg-fig"><img src="/illustrations/landscape-grading.svg" alt="Side view of a house and patio: the ground falls about 6 inches in the first 10 feet away from the foundation, a planting bed with 2 to 3 inches of mulch kept a few inches off the siding and the deck skirt, taller shrubs in back and low plants in front, and a downspout extension carrying water away" width="900" height="470" loading="lazy"></figure>

- **Fill low spots** against the house with topsoil or a clay-rich fill, not just mulch.
- **Extend your downspouts** at least 4 to 6 feet away from the house, or into a drain line.
- **Don't bury the bottom of your siding** or the deck's framing. Keep soil and mulch a few inches below the siding, and leave the deck's ventilation open.
- **Watch the next big rain.** Puddles tell you where you still have work to do.

## Step 2: Plan your beds

Beds around a deck or patio do three jobs: they soften hard edges, hide what you don't want to see (the deck's underside, the AC unit), and give you privacy.

- **Make beds deeper than you think.** 4 to 6 feet deep looks right next to a deck. A 2-foot strip looks like an afterthought.
- **Layer by height.** Taller shrubs at the back, against the deck skirt or fence. Medium plants in the middle. Low plants and groundcovers at the front edge.
- **Leave access.** Keep a way to get under the deck and to hose bibs, the gas meter and the AC unit.
- **Use curves.** A gentle curve along a straight patio edge looks more natural and is easier to mow around.

## Step 3: Choose plants for your zone

What thrives in Phoenix won't make it through a Minnesota winter. Look up your USDA plant hardiness zone (just search your ZIP code), and buy plants rated for it. Then match each plant to the sun it will actually get: the north side of a deck may be in shade all day.

A few rules that hold almost everywhere:

- **Read the mature size,** not the size in the pot. That cute little shrub can be 6 feet wide in five years.
- **Keep thorny plants and bee magnets** away from steps and seating.
- **Plant evergreens** for structure all year, and flowering perennials for color.
- **Go native where you can.** Native plants are adapted to your rain and soil and usually need less care.

## Step 4: Mulch, stone or both?

<table class="bsg-table">
<tr><th>Cover</th><th>Good to know</th><th>Depth</th></tr>
<tr><td>Hardwood mulch</td><td>Feeds the soil, holds moisture. Needs topping up every year or two.</td><td>2–3 in</td></tr>
<tr><td>River rock or decorative stone</td><td>Lasts forever, good near downspouts. Heats up in sun and is hard to clean.</td><td>2–3 in</td></tr>
<tr><td>Pea gravel</td><td>Nice for paths and fire pit areas. Use with an edging so it stays put.</td><td>2–3 in</td></tr>
<tr><td>Topsoil</td><td>For filling, grading and new beds. Mix in compost for planting.</td><td>As needed</td></tr>
</table>

Keep mulch pulled back a couple of inches from tree trunks and plant stems. Mulch piled against a trunk, the "mulch volcano," rots the bark. And skip landscape fabric under mulch in planting beds; it ends up on top within a few years. It's fine under stone.

## Step 5: Figure out how much to order

<div class="bsg-tool" id="bsg-mulchcalc">
<h4>Mulch, stone and topsoil calculator</h4>
<p class="bsg-sub">Enter the bed size and depth to see how much to buy, in bulk or bags.</p>
<div class="bsg-grid">
<label>Bed length (ft)<input type="number" min="1" max="500" step="1" data-f="l" value="30"></label>
<label>Bed depth, front to back (ft)<input type="number" min="1" max="100" step="0.5" data-f="w" value="5"></label>
<label>Material<select data-f="m"><option value="mulch" selected>Mulch</option><option value="stone">River rock or gravel</option><option value="soil">Topsoil</option></select></label>
<label>Depth (in)<select data-f="d"><option value="2">2 in</option><option value="3" selected>3 in</option><option value="4">4 in</option><option value="6">6 in</option></select></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">For a curved bed, use the average depth. Stone figured at about 1.4 tons per cubic yard and topsoil at about 1.1; ask your landscape yard for their numbers. Bulk delivery usually beats bags once you need more than about 2 cubic yards.</p>
</div>

## Step 6: Light it

Low-voltage landscape lighting is one of the best-value upgrades in the whole backyard. A few path lights along the walkway, step lights on the stairs and a couple of uplights on trees make the space usable after dark and make it safer. Plan the wire run while the beds are open.

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Hide the underside of a deck with a skirt, not with dirt and plants piled up against the frame. Lattice, horizontal slats or matching composite skirting all work, as long as air can still move underneath. Then plant in front of the skirt, not against it. Your deck framing will thank you, and you'll still be able to get underneath it when you need to.</p></div>

## The bottom line

Fix the grade first, make your beds generous, pick plants for your zone and your sun, and order the right amount of mulch or stone the first time. That's how a new deck or patio goes from "construction site" to "where everybody wants to be."

<script>
{
const box=document.getElementById('bsg-mulchcalc');
if(box){
const out=box.querySelector('.bsg-out'),v=k=>box.querySelector('[data-f="'+k+'"]').value,n=k=>parseFloat(v(k))||0;
const run=()=>{
const area=n('l')*n('w'),cf=area*n('d')/12,cy=cf/27,m=v('m');
const r1=x=>x.toLocaleString('en-US',{maximumFractionDigits:1});
let third;
if(m==='mulch')third='<div><b>'+Math.ceil(cf/2)+' bags</b><span>2 cu ft bags of mulch</span></div>';
else if(m==='stone')third='<div><b>'+r1(cy*1.4)+' tons</b><span>River rock or gravel</span></div>';
else third='<div><b>'+r1(cy*1.1)+' tons</b><span>Or '+Math.ceil(cf/0.75)+' bags of 0.75 cu ft</span></div>';
out.innerHTML='<div class="hot"><b>'+r1(Math.ceil(cy*4)/4)+' cu yd</b><span>Rounded up to the quarter yard</span></div><div><b>'+Math.round(area).toLocaleString('en-US')+' sq ft</b><span>Bed area</span></div>'+third;
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
