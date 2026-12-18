---
title: "Paver Patio: Why What's Underneath Matters More Than the Pavers"
description: "Pavers that sink, shift or grow weeds almost always have a base problem, not a paver problem. Here's how a paver patio should be built layer by layer, what it costs, and a calculator for every material you'll need."
date: 2026-12-13
category: "Pavers and Hardscape"
image: "/feature-paver-patio.jpg"
---

When people pick out pavers, they spend an hour on color, shape and pattern. Then they spend about two minutes asking how it's going to be installed. That's backwards.

Almost every paver patio I've seen go wrong, with sunken spots, wavy rows, pavers rocking underfoot or weeds pushing up through the joints, failed because of what's underneath. The pavers were fine.

## Why choose pavers?

- **They flex instead of cracking.** Hundreds of small pieces can move a little with the ground without breaking.
- **They're easy to repair.** If a spot settles or you need to run a gas line, you pull up those pavers, fix the base, and put the same ones back.
- **They come in hundreds of looks,** from clean modern slabs to tumbled old-world cobbles to natural stone.

The trade-off is price. A paver patio usually costs more than a plain concrete one, and it's a lot more labor-intensive.

## The layers, from the dirt up

<figure class="bsg-fig"><img src="/illustrations/paver-layers.svg" alt="Cross-section of a paver patio: undisturbed or compacted soil, optional geotextile fabric, 4 to 6 inches of compacted crushed stone base, 1 inch of bedding sand, the pavers, polymeric sand in the joints, and an edge restraint along the side, with the surface sloped away from the house" width="900" height="480" loading="lazy"></figure>

1. **Excavation.** Dig out the topsoil and organic material. On a patio, that's usually 7 to 9 inches deep in total.
2. **Compacted subgrade.** The soil at the bottom gets compacted with a plate compactor.
3. **Geotextile fabric (recommended on clay or soft soils).** It keeps the base gravel from sinking into the mud over time.
4. **Crushed stone base.** 4 to 6 inches for a patio, more in cold climates or on poor soil, and 8 to 12 inches for a driveway. Here's the key: it goes in and gets compacted in 2 to 3-inch layers, not all at once.
5. **Bedding sand.** About 1 inch of coarse concrete sand, screeded flat. It's for leveling, not for strength.
6. **Pavers,** laid tight, then run over with the compactor to set them.
7. **Polymeric sand in the joints.** It hardens when wet to lock pavers together and slow down weeds and ants.
8. **Edge restraint.** Plastic, aluminum or concrete edging, spiked down, that keeps the outside rows from creeping out.

And the whole thing slopes away from your house, about ⅛ to ¼ inch per foot.

## What to ask a contractor

- How deep is the base, and what material is it?
- Do you compact the base in layers? How many passes?
- What edge restraint do you use?
- Do you use polymeric sand, and what brand?
- What's your warranty on settling?

If a contractor's answer to the first question is "we put down 2 inches of sand," keep looking.

## Count your materials

<div class="bsg-tool" id="bsg-pavercalc">
<h4>Paver patio materials calculator</h4>
<p class="bsg-sub">Pavers, base, sand, edging and joint sand for a rectangular patio.</p>
<div class="bsg-grid">
<label>Length (ft)<input type="number" min="2" max="200" step="0.5" data-f="l" value="16"></label>
<label>Width (ft)<input type="number" min="2" max="200" step="0.5" data-f="w" value="14"></label>
<label>Crushed stone base depth<select data-f="b"><option value="4">4 in (mild climate, good soil)</option><option value="6" selected>6 in (most patios)</option><option value="8">8 in (cold climate or soft soil)</option></select></label>
<label>Pattern<select data-f="p"><option value="0.05">Running bond or stack, straight edges (5%)</option><option value="0.1" selected>Herringbone or a few curves (10%)</option><option value="0.15">Lots of curves and cuts (15%)</option></select></label>
<label>Edges that need restraint<select data-f="e"><option value="1" selected>All four sides</option><option value="0.75">Three sides (one against the house)</option></select></label>
<label>Ballpark installed price ($ per sq ft)<input type="number" min="5" max="80" step="1" data-f="pr" value="22"></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">Base figured at about 1.4 tons per cubic yard compacted, bedding sand at about 1.35. Polymeric sand coverage varies a lot with joint width; check the bag. A national installed range for a paver patio is roughly $15 to $30 per sq ft, more for natural stone or complicated designs.</p>
</div>

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>If you're building a patio where a deck or a hot tub, an outdoor kitchen or a fire pit will sit, tell your installer now. Those spots need extra base, sometimes a concrete pad under the pavers, and gas or electric conduit run before the pavers go down. Adding it later means pulling up a finished patio.</p></div>

## Keeping it looking good

Sweep it, rinse it, and pull the odd weed. Every few years you may need to top up the joint sand in high-traffic spots. Sealing is optional: it deepens the color and makes stains easier to clean, but it's a recurring job. If a corner ever settles, that's the beauty of pavers: pull them up, add base, compact and relay.

## The bottom line

Pick the paver you love, then hire for the base. Ask about the depth, the compaction and the edging before you ask about anything else, and your patio will stay flat for decades.

<script>
{
const box=document.getElementById('bsg-pavercalc');
if(box){
const out=box.querySelector('.bsg-out'),n=k=>parseFloat(box.querySelector('[data-f="'+k+'"]').value)||0;
const run=()=>{
const l=n('l'),w=n('w'),area=l*w,pav=area*(1+n('p')),baseT=area*n('b')/12/27*1.4*1.05,sandT=area*1/12/27*1.35*1.05,edge=2*(l+w)*n('e'),poly=Math.ceil(area/60);
const r1=x=>x.toLocaleString('en-US',{maximumFractionDigits:1}),fmt=x=>'$'+(Math.round(x/50)*50).toLocaleString('en-US');
out.innerHTML='<div class="hot"><b>'+Math.ceil(pav).toLocaleString('en-US')+' sq ft</b><span>Pavers to order, with waste</span></div><div><b>'+r1(baseT)+(baseT>1.05?' tons':' ton')+'</b><span>Crushed stone base</span></div><div><b>'+r1(sandT)+(sandT>1.05?' tons':' ton')+'</b><span>Bedding sand (1 in)</span></div><div><b>'+Math.ceil(edge)+' ft</b><span>Edge restraint</span></div><div><b>About '+poly+' bags</b><span>Polymeric sand</span></div><div><b>'+fmt(area*n('pr'))+'</b><span>Ballpark installed, '+Math.round(area)+' sq ft</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
