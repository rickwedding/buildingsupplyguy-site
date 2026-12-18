---
title: "Composite vs. Wood Decking: What It Really Costs Over 20 Years"
description: "Wood is cheaper on the day it's built. Composite is cheaper to own. Here's how to figure out which one actually costs you less, with a calculator that runs the numbers for your deck."
date: 2026-12-18
category: "Decks"
image: "/feature-composite-vs-wood.jpg"
---

Every week somebody at the counter asks me the same thing: "Is composite really worth twice the money?" My honest answer is that it depends on two things nobody puts on the quote: how long you'll own the house, and whether you'll actually keep up with wood.

Wood is cheaper on the day the deck is finished. Composite is cheaper to own. The question is where those two lines cross for you.

## What you're really comparing

When you compare a wood deck to a composite deck, the frame underneath is usually the same pressure-treated lumber. The difference is the surface you walk on, the railing, and everything you'll do to them for the next 20 years.

**Wood decking** (pressure-treated pine or cedar) costs less up front. To keep it looking good, you clean it and put on a fresh coat of stain or sealer every one to three years, depending on your sun and weather. Skip that, and boards gray, check, splinter and eventually need replacing.

**Capped composite and PVC decking** cost more up front. After that, you wash it once or twice a year. No sanding, no staining. Most major brands carry 25-year or longer fade and stain warranties, and some go 50 years.

<figure class="bsg-fig"><img src="/illustrations/deck-upkeep-timeline.svg" alt="A 20-year timeline comparing upkeep: a wood deck needs cleaning and staining about every two years plus some board replacement, while a composite deck needs only a wash once or twice a year" width="900" height="400" loading="lazy"></figure>

## The hidden costs of wood

The stain itself isn't expensive. The time is. Doing it right means cleaning, letting it dry, sometimes sanding or brightening, and then two coats, on a weekend with the right weather. If you hire it out, deck staining usually runs a few dollars per square foot each time.

Then there are the things you don't plan for: a handful of cupped or split boards to replace, a railing cap that rots, popped nails to reset. None of it is a big check on its own. Over 20 years it adds up.

## The hidden costs of composite

Composite isn't perfect either, and I'd rather you hear it from me than find out later:

- **It gets hot.** Darker colors in full sun can be uncomfortable barefoot. Lighter colors and PVC run cooler.
- **It can scratch.** Dragging a heavy grill or metal furniture leaves marks. Modern capped boards hide them better than the old stuff did.
- **The frame still matters.** Composite boards will show every high and low spot in a frame that moves. Build it on straight, dry lumber.
- **Some boards need closer joists.** Many composites call for joists 12 inches apart on diagonal layouts or stairs, which adds framing cost.

## Run your own numbers

Change the numbers to match your quotes. If you'll do the staining yourself, put in what the stain and supplies cost you. If you'll hire it out, put in the contractor's price.

<div class="bsg-tool" id="bsg-lifecost">
<h4>Wood vs. composite: 20-year cost</h4>
<p class="bsg-sub">Installed price plus upkeep, year by year.</p>
<div class="bsg-grid">
<label>Deck size (sq ft)<input type="number" min="50" max="2000" step="10" data-f="sf" value="320"></label>
<label>Years you'll own the house<input type="number" min="1" max="40" step="1" data-f="yrs" value="20"></label>
<label>Wood deck installed ($ per sq ft)<input type="number" min="5" max="150" step="1" data-f="wp" value="32"></label>
<label>Composite deck installed ($ per sq ft)<input type="number" min="5" max="150" step="1" data-f="cp" value="55"></label>
<label>Clean and stain wood every<select data-f="int"><option value="1">1 year</option><option value="2" selected>2 years</option><option value="3">3 years</option></select></label>
<label>Each wood clean and stain ($ per sq ft)<input type="number" min="0" max="10" step="0.25" data-f="sc" value="3"></label>
<label>Wood board and repair allowance ($ per year)<input type="number" min="0" max="2000" step="25" data-f="rep" value="150"></label>
<label>Composite wash ($ per year)<input type="number" min="0" max="1000" step="10" data-f="cw" value="40"></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">The defaults are sample numbers for a contractor-built deck with stain hired out at about $3 per sq ft. Use your own quotes. This leaves out resale value, inflation, and a full redeck of wood if it's neglected.</p>
</div>

## So which one should you buy?

Here's how I'd think about it:

- **Moving in 5 years or less?** Wood usually wins on cost. Keep it stained so it shows well when you sell.
- **Staying 10 years or more, and hiring out the staining?** Composite usually catches up somewhere around year 10 to 15, then pulls ahead.
- **You enjoy the work and have the weekends?** A well-kept cedar or treated pine deck is a beautiful thing, and it costs the least.
- **Pool, hot tub, or a deck that gets a lot of shade and moisture?** Composite or PVC, because wood fights moisture every day in those spots.

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>There's a middle road a lot of homeowners never hear about: composite on top, where you walk and see it every day, with pressure-treated framing and a less expensive railing. Or the reverse: a wood deck with a composite or aluminum railing, which is the part that weathers worst and is the hardest to stain. Ask your builder to price both ways.</p></div>

## The bottom line

Don't compare the two decks on the day they're finished. Compare them on the day you sell the house. Plug your real quotes into the calculator, be honest about whether you'll keep up with the staining, and the right answer usually jumps right out.

<script>
{
const box=document.getElementById('bsg-lifecost');
if(box){
const out=box.querySelector('.bsg-out'),n=k=>parseFloat(box.querySelector('[data-f="'+k+'"]').value)||0;
const run=()=>{
const sf=n('sf'),yrs=Math.max(1,Math.round(n('yrs'))),intv=n('int')||2;
let w=sf*n('wp'),c=sf*n('cp'),cross=0;
for(let y=1;y<=yrs;y++){
if(y%intv===0)w+=sf*n('sc');
w+=n('rep');c+=n('cw');
if(!cross&&w>=c)cross=y;
}
const fmt=x=>'$'+Math.round(x).toLocaleString('en-US');
const winner=w<c?'Wood costs '+fmt(c-w)+' less':'Composite costs '+fmt(w-c)+' less';
out.innerHTML='<div><b>'+fmt(w)+'</b><span>Wood deck over '+yrs+' years</span></div><div><b>'+fmt(c)+'</b><span>Composite deck over '+yrs+' years</span></div><div class="hot"><b>'+winner+'</b><span>'+(cross?'Composite catches up in year '+cross:'Composite does not catch up in '+yrs+' years')+'</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
