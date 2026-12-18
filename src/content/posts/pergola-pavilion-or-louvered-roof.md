---
title: "Pergola, Pavilion or Louvered Roof: Which Shade Is Right for You?"
description: "All three put something over your head. Only one keeps you dry, one gives you dappled shade, and one does both at the push of a button. Here's how they compare, how big to build, and what they cost."
date: 2026-12-11
category: "Pergolas"
image: "/feature-pergola.jpg"
---

A patio or deck in full sun is a great place at 8 in the morning and at 8 at night. In between, in July, nobody's out there. That's why shade is one of the most-asked-about projects I see after a new deck or patio goes in.

There are three main ways to do it, and they're very different animals.

## The three choices

<figure class="bsg-fig"><img src="/illustrations/shade-structures.svg" alt="Three shade structures side by side: an open pergola with rafters giving partial shade, a louvered roof with adjustable slats that open for sun or close against rain, and a solid-roof pavilion giving full shade and rain cover" width="900" height="440" loading="lazy"></figure>

**Pergola.** Posts, beams and open rafters on top. It gives you dappled shade, maybe 20 to 50% depending on how tight the rafters are and which way they run. It defines the space and looks great with lights or climbing plants. It won't keep you dry.

**Louvered roof.** An aluminum frame with slats you can rotate, by crank or by motor. Open them for sun, angle them for shade, close them and most systems shed rain through built-in gutters. It's the most flexible and the most expensive per square foot.

**Pavilion (solid roof).** A real roof, with shingles or metal, on posts. Full shade and full rain cover, so it's the best choice over an outdoor kitchen, a TV, or furniture you'd like to leave out. Because it's a roof, it almost always needs a permit and has to be designed for your area's snow and wind loads.

<table class="bsg-table">
<tr><th>Type</th><th>Shade and rain</th><th>Installed, per sq ft*</th></tr>
<tr><td>Wood pergola (treated or cedar)</td><td>Partial shade, no rain cover</td><td>$35–$75</td></tr>
<tr><td>Vinyl, fiberglass or aluminum pergola</td><td>Partial shade, low upkeep</td><td>$45–$100</td></tr>
<tr><td>Pavilion, solid roof</td><td>Full shade and rain cover</td><td>$60–$140</td></tr>
<tr><td>Louvered roof</td><td>Adjustable, closes against rain</td><td>$90–$180</td></tr>
</table>

<p class="bsg-fine">*National ballpark, contractor-built on an existing patio or deck. Lighting, fans, screens and heaters are extra.</p>

## How big should it be?

The most common mistake is building it too small. The posts always seem to end up exactly where you want to put a chair. Size it around the furniture, then add about 2 feet on each side for walking room.

- **Table for 4:** about 10 x 10 ft
- **Table for 6 to 8:** about 12 x 14 ft
- **Sofa, chairs and coffee table:** about 12 x 14 ft
- **Dining plus lounge:** 14 x 20 ft or larger

Height matters too. About 8 to 9 feet to the bottom of the beams feels right on most patios. Too tall and the shade lands somewhere else in the afternoon.

## Pick your size and type

<div class="bsg-tool" id="bsg-pergola">
<h4>Shade structure planner</h4>
<p class="bsg-sub">See what fits under it, how many posts it needs and a ballpark price.</p>
<div class="bsg-grid">
<label>Length (ft)<input type="number" min="6" max="40" step="1" data-f="l" value="12"></label>
<label>Width (ft)<input type="number" min="6" max="30" step="1" data-f="w" value="14"></label>
<label>Type<select data-f="t"><option value="35,75">Wood pergola</option><option value="45,100" selected>Vinyl, fiberglass or aluminum pergola</option><option value="60,140">Pavilion, solid roof</option><option value="90,180">Louvered roof</option></select></label>
<label>Attached to the house?<select data-f="a"><option value="0" selected>Freestanding</option><option value="1">Attached on one side</option></select></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">Post count assumes posts no more than about 12 ft apart; the real spacing depends on the beam size and the manufacturer, so treat it as a starting point. Attaching to a house needs a proper ledger, just like a deck, and many towns require a permit for any roofed structure.</p>
</div>

## Freestanding or attached?

An attached pergola or pavilion uses the house for one side, so it needs fewer posts. But it has to be connected to the house framing correctly, with flashing, just like a deck ledger. And if it's a solid roof, it has to tie into your roof line without trapping water or snow. Freestanding structures are simpler to permit and can go anywhere in the yard.

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Set the posts on real footings, not on the patio. A pergola acts like a sail in a storm, and the posts need to be anchored to footings sized for your wind and, for a roof, your snow. If it's going on an existing deck, have the builder check the deck framing underneath first. And if you want lights, a fan or a heater, run the wire before the posts go up. Hiding it later is the hard part.</p></div>

## The bottom line

Want a beautiful frame and some relief from the sun? Build a pergola. Want to stay dry and leave the cushions out? Build a pavilion. Want both, and can spend for it? Go louvered. Whatever you choose, size it for the furniture plus walking room, and put it on footings that will hold it down.

<script>
{
const box=document.getElementById('bsg-pergola');
if(box){
const out=box.querySelector('.bsg-out'),v=k=>box.querySelector('[data-f="'+k+'"]').value,n=k=>parseFloat(v(k))||0;
const run=()=>{
const l=n('l'),w=n('w'),area=l*w,[lo,hi]=v('t').split(',').map(Number),att=n('a');
const along=Math.ceil(l/12)+1;
let posts=along*2;
if(att)posts=along;
const fits=area>=280?'Dining for 8 plus a lounge area':area>=168?'Dining for 6 to 8, or a sofa set':area>=120?'Table for 4 to 6':area>=80?'A bistro table or two chairs':'Two chairs';
const fmt=x=>'$'+(Math.round(x/100)*100).toLocaleString('en-US');
out.innerHTML='<div><b>'+Math.round(area)+' sq ft</b><span>'+fits+'</span></div><div><b>'+posts+' posts</b><span>'+(att?'Plus a ledger on the house':'Freestanding')+'</span></div><div class="hot"><b>'+fmt(area*lo)+' to '+fmt(area*hi)+'</b><span>Ballpark installed</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
