---
title: "Deck Railing: How to Choose Between Wood, Composite, Aluminum, Cable and Glass"
description: "The railing is the first thing people see on a deck and the part that has to keep someone from falling off it. Here's how the five main types compare, the code basics, and a calculator for your parts list."
date: 2026-12-16
category: "Railings"
image: "/feature-deck-railing.jpg"
---

Walk around any neighborhood and look at the decks. What you notice first isn't the decking. It's the railing. It frames the view from your kitchen, it's what your guests lean on, and on a raised deck it's the only thing between a child and a fall.

On a lot of decks, the railing costs as much as the decking. So it's worth picking it on purpose.

## The code basics, in plain English

Building codes vary a little by town, so check with yours, but most of the U.S. follows the International Residential Code. Here's what it asks for:

<figure class="bsg-fig"><img src="/illustrations/railing-code.svg" alt="Deck railing dimensions: a guard is required when the deck is more than 30 inches above the ground, at least 36 inches tall, with no gap a 4-inch ball can pass through, and stair handrails between 34 and 38 inches high" width="900" height="470" loading="lazy"></figure>

- **When you need one:** Any deck surface more than 30 inches above the ground needs a guard (that's what code calls a railing).
- **How tall:** At least 36 inches on most homes. Some towns ask for 42 inches, and that's the standard for commercial work.
- **How tight:** A 4-inch ball can't fit through any opening. On stairs, the small triangle under the bottom rail can be up to 6 inches.
- **How strong:** The top of the guard has to hold 200 pounds pushed in any direction. That's why the way the posts are attached matters more than the posts themselves.
- **Stair handrails:** Usually required on stairs with four or more risers, 34 to 38 inches high, and shaped so you can actually grip it.

## The five main types

<table class="bsg-table">
<tr><th>Railing</th><th>Good to know</th><th>Installed, per ft*</th></tr>
<tr><td>Wood</td><td>Lowest price, easy to build on site. Needs stain or paint like the deck.</td><td>$35–$60</td></tr>
<tr><td>Composite or vinyl</td><td>Matches composite decking. Wash and done. Chunkier look.</td><td>$70–$120</td></tr>
<tr><td>Aluminum</td><td>Slim, strong, powder-coated. Black is the best seller.</td><td>$80–$140</td></tr>
<tr><td>Cable</td><td>Almost invisible, great views. Cables need retensioning now and then.</td><td>$120–$220</td></tr>
<tr><td>Glass</td><td>Clear view and a wind block. Needs regular cleaning.</td><td>$150–$300</td></tr>
</table>

<p class="bsg-fine">*National ballpark for level railing built by a contractor. Stair railing usually costs more per foot.</p>

### Wood

A good choice on a wood deck you'll keep stained, and the easiest to fix. The weak spots are the top rail, which takes the weather full-on, and posts that get notched too deep to fit the deck.

### Composite and vinyl

Built as kits with sleeves that slide over a treated 4x4 post or a post mount. Very low upkeep. Make sure the post sleeves are installed exactly as the manufacturer says, because the inside post is what carries the load.

### Aluminum

The one I see most on new decks right now. It comes in pre-built sections, it's strong for its size, and the powder coat holds up for years. Thin balusters open up the view compared to wood.

### Cable

If you have a view you love, cable is hard to beat. Two things to know: the end posts need to be very stiff, because the cables pull hundreds of pounds on them, and horizontal cables can be climbable, which some towns restrict. Ask your building department first if you have young children.

### Glass

Tempered glass panels give you the clearest view and block wind, which is great on high decks. They show water spots and pollen, so plan on cleaning them.

## Count your parts

Measure the open edges of your deck (skip the side against the house). Then count the straight runs and your stair railings.

<div class="bsg-tool" id="bsg-railcalc">
<h4>Railing parts and budget calculator</h4>
<p class="bsg-sub">Gives you a parts count to take to the supplier and a ballpark installed price.</p>
<div class="bsg-grid">
<label>Level railing, total length (ft)<input type="number" min="0" max="500" step="1" data-f="lf" value="40"></label>
<label>Straight runs (a U-shaped deck has 3)<input type="number" min="1" max="20" step="1" data-f="cn" value="3"></label>
<label>Section length you'll buy<select data-f="sec"><option value="6" selected>6 ft</option><option value="8">8 ft</option></select></label>
<label>Stair railings (count, one per side)<input type="number" min="0" max="10" step="1" data-f="st" value="2"></label>
<label>Stair rail length each (ft)<input type="number" min="0" max="30" step="1" data-f="sl" value="6"></label>
<label>Railing type<select data-f="t"><option value="35,60">Wood</option><option value="70,120">Composite or vinyl</option><option value="80,140" selected>Aluminum</option><option value="120,220">Cable</option><option value="150,300">Glass</option></select></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">The counts allow for each straight run ending on its own post, which also covers the posts on each side of a stair opening. Check the maximum post spacing in your railing maker's instructions; some systems allow 8 ft, many cable systems need closer. Prices are national ballparks, installed.</p>
</div>

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Ask your builder how every railing post is attached. Each post needs solid blocking between the joists and should be fastened with GRK or equivalent structural screws, not nails or regular deck screws. A 4x4 held on with a couple of nails will wobble within a year, no matter how nice the railing is. If it's blocked and properly screwed, it stays solid. Push on a post at a home show and you'll feel the difference.</p></div>

## The bottom line

Pick the railing for the view you want and the upkeep you'll actually do. Then make sure the posts are attached like somebody's safety depends on them, because it does. The calculator gives you the parts list to take to the supplier, and that's a great way to compare quotes apples to apples.

<script>
{
const box=document.getElementById('bsg-railcalc');
if(box){
const out=box.querySelector('.bsg-out'),v=k=>box.querySelector('[data-f="'+k+'"]').value,n=k=>parseFloat(v(k))||0;
const run=()=>{
const lf=n('lf'),cn=n('cn'),sec=n('sec'),st=n('st'),sl=n('sl'),[lo,hi]=v('t').split(',').map(Number);
const runs=Math.max(1,Math.round(cn));
const sections=lf>0?Math.ceil(lf/sec)+runs-1:0;
const posts=lf>0?sections+runs:0;
const stairPosts=st*2;
const stairFt=st*sl;
const fmt=x=>'$'+(Math.round(x/50)*50).toLocaleString('en-US');
const low=lf*lo+stairFt*lo*1.3,high=lf*hi+stairFt*hi*1.3;
out.innerHTML='<div><b>'+sections+' sections</b><span>'+sec+' ft level sections</span></div><div><b>'+(posts+stairPosts)+' posts</b><span>'+posts+' level, '+stairPosts+' at the stairs</span></div><div><b>'+st+' stair kits</b><span>'+stairFt+' ft of stair rail</span></div><div class="hot"><b>'+fmt(low)+' to '+fmt(high)+'</b><span>Ballpark installed</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
