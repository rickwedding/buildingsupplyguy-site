---
title: "Concrete Patio: Plain, Stamped or Exposed Aggregate?"
description: "A concrete patio is one of the best values in the backyard if it's built on the right base with the right joints. Here's how the finishes compare, what a good slab looks like underneath, and a calculator for how much concrete you need."
date: 2026-12-14
category: "Concrete and Patios"
image: "/feature-concrete-patio.jpg"
---

Concrete doesn't get much love, but for the money it's hard to beat. A well-built patio slab can last 30 years or more with almost no maintenance, and today's finishes can look a lot better than the gray sidewalk most people picture.

The catch: concrete will crack. Every slab does. The difference between a patio you're proud of and one you hate is whether it cracks where the builder planned for it to, or wherever it wants.

## The three finishes most homeowners choose

<table class="bsg-table">
<tr><th>Finish</th><th>Good to know</th><th>Installed, per sq ft*</th></tr>
<tr><td>Broom finish (plain)</td><td>Simple, slip-resistant, the lowest price. Can add color to the mix.</td><td>$8–$14</td></tr>
<tr><td>Exposed aggregate</td><td>Top layer washed off to show the stones. Great grip, hides dirt well.</td><td>$12–$18</td></tr>
<tr><td>Stamped and colored</td><td>Pressed to look like stone, slate, brick or wood. Needs resealing.</td><td>$15–$25</td></tr>
</table>

<p class="bsg-fine">*National ballpark for a contractor-poured patio, including a basic gravel base. Tear-out, steps, walls and difficult access are extra.</p>

**Broom finish** is what I'd pick for a budget-first patio or a side yard, and you can dress it up with an integral color or a saw-cut pattern.

**Exposed aggregate** is popular around pools because it grips when wet and it hides wear.

**Stamped concrete** gives you the look of stone for less money than real stone. Know going in that it needs a clean and reseal every 2 to 3 years to keep the color, and a stamped slab can be slick when wet unless a grit is added to the sealer.

## What a good slab looks like underneath

<figure class="bsg-fig"><img src="/illustrations/concrete-slab.svg" alt="Cross-section of a concrete patio: compacted soil, 4 inches of compacted gravel base, a 4-inch slab with rebar or wire mesh held up in the middle, sloped away from the house, plus a top view showing control joints about every 8 to 10 feet" width="900" height="500" loading="lazy"></figure>

Here's what to look for in a quote:

- **Base:** At least 4 inches of compacted gravel on solid, compacted soil. Soft spots in the soil become cracks in the slab.
- **Thickness:** 4 inches is standard for a patio. Go to 5 or 6 inches if a hot tub, an outdoor kitchen or a vehicle will sit on it.
- **Reinforcement:** Rebar or wire mesh, held up in the middle of the slab on little supports called chairs. Mesh lying on the ground does nothing.
- **Slope:** About ⅛ to ¼ inch per foot, away from the house, so water runs off instead of toward your foundation.
- **Control joints:** Grooves cut or tooled into the slab so it cracks there, in a straight line, instead of across the middle. On a 4-inch slab they're usually 8 to 10 feet apart, and about a quarter of the slab's depth.
- **Strength:** Ask for an air-entrained mix in any state with freezing winters. It's built to survive freeze-thaw cycles and road salt.

## How much concrete do you need?

Contractors order by the cubic yard, and if you're doing a small pad yourself, you'll buy bags. Either way, this tells you how much.

<div class="bsg-tool" id="bsg-concrete">
<h4>Concrete patio calculator</h4>
<p class="bsg-sub">Concrete, bags and gravel base for a rectangular slab.</p>
<div class="bsg-grid">
<label>Length (ft)<input type="number" min="1" max="200" step="0.5" data-f="l" value="16"></label>
<label>Width (ft)<input type="number" min="1" max="200" step="0.5" data-f="w" value="14"></label>
<label>Slab thickness<select data-f="t"><option value="4" selected>4 in (patio, walk)</option><option value="5">5 in (hot tub, heavy use)</option><option value="6">6 in (vehicles)</option></select></label>
<label>Gravel base depth<select data-f="g"><option value="4" selected>4 in</option><option value="6">6 in</option></select></label>
<label>Extra for waste and uneven ground<select data-f="x"><option value="0.05">5%</option><option value="0.1" selected>10%</option></select></label>
<label>Finish (for the ballpark price)<select data-f="f"><option value="8,14">Broom finish</option><option value="12,18">Exposed aggregate</option><option value="15,25" selected>Stamped and colored</option></select></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">An 80 lb bag makes about 0.6 cubic feet, a 60 lb bag about 0.45. Gravel figured at about 1.4 tons per cubic yard compacted; ask your supplier for their number. Anything over about 1 cubic yard is usually cheaper and much easier as a truck delivery.</p>
</div>

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Ask your contractor to draw the control joints on your plan before the pour, and look at where they land. A good layout lines them up with the corners of the house, steps and posts, because that's where slabs want to crack anyway. And don't let anyone talk you into skipping the curing. Concrete that's kept damp or sealed with a curing compound for the first week ends up noticeably stronger on top.</p></div>

## Caring for your patio

Plain concrete needs little more than an occasional pressure wash. Sealing it every few years helps in freeze-thaw climates. Stamped and colored concrete needs a clean and reseal every 2 to 3 years. And whatever the finish, skip rock salt in the first winter. Use sand for traction instead.

## The bottom line

Choose the finish you like and can maintain, then judge the quote by what's underneath: the base, the thickness, the reinforcement, the slope and the joints. Get those right and the concrete will take care of itself.

<script>
{
const box=document.getElementById('bsg-concrete');
if(box){
const out=box.querySelector('.bsg-out'),v=k=>box.querySelector('[data-f="'+k+'"]').value,n=k=>parseFloat(v(k))||0;
const run=()=>{
const area=n('l')*n('w'),cf=area*n('t')/12*(1+n('x')),cy=cf/27,gcy=area*n('g')/12/27,tons=gcy*1.4,[lo,hi]=v('f').split(',').map(Number);
const r1=x=>x.toLocaleString('en-US',{maximumFractionDigits:1}),fmt=x=>'$'+(Math.round(x/50)*50).toLocaleString('en-US');
out.innerHTML='<div class="hot"><b>'+r1(Math.ceil(cy*4)/4)+' cu yd</b><span>Concrete, rounded up to the quarter yard</span></div><div><b>'+Math.ceil(cf/0.6).toLocaleString('en-US')+' bags</b><span>80 lb (or '+Math.ceil(cf/0.45).toLocaleString('en-US')+' bags of 60 lb)</span></div><div><b>'+r1(tons)+' tons</b><span>Gravel base</span></div><div><b>'+fmt(area*lo)+' to '+fmt(area*hi)+'</b><span>Ballpark installed, '+Math.round(area)+' sq ft</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
