---
title: "Is My Deck Safe? A 15-Minute Inspection Before You Repair or Replace"
description: "Most deck failures give warning signs years ahead. Grab a flashlight and a screwdriver and walk through this checklist. It tells you whether your deck needs a weekend, a pro, or a replacement."
date: 2026-12-17
category: "Decks"
image: "/feature-deck-inspection.jpg"
---

Here's something that surprises most homeowners: a deck can look fine from the top and be in real trouble underneath. Boards get replaced and railings get painted, but the parts that actually hold the deck up sit in the dark where nobody looks.

Once a year, usually in spring before the first cookout, take 15 minutes and look. All you need is a flashlight, a flat screwdriver and a pair of old shoes.

## Where decks actually fail

Deck failures almost never start in the middle of a board. They start at the connections, where water sits and metal meets wood.

<figure class="bsg-fig"><img src="/illustrations/deck-failure-points.svg" alt="Side view of a deck with six numbered trouble spots: the ledger board at the house, flashing over the ledger, joist hangers, post bases and footings, railing posts, and stair stringers" width="900" height="480" loading="lazy"></figure>

1. **The ledger.** The board attached to your house. This is the most important connection on the deck, and the most common cause of collapses when it's done wrong. You want to see bolts or structural screws, not just nails, and metal or vinyl flashing above it.
2. **The flashing.** If water runs behind the ledger, it rots both the ledger and your house's rim joist. Look for dark stains or soft wood on the house side.
3. **Joist hangers and fasteners.** The metal brackets holding each joist. Rust, missing nails or hangers pulling away are red flags.
4. **Posts and footings.** Posts should sit on concrete footings, not buried in dirt. Check for soft wood at the bottom and footings that have sunk or tipped.
5. **Railing posts.** Grab the top of each post and push hard. A guard has to hold a person falling against it. It should feel solid, not springy.
6. **Stairs.** Stringers rot where they touch the ground. Loose treads and missing handrails cause more falls than anything else on a deck.

## The screwdriver test

For any spot that looks dark or stained, push the tip of a flat screwdriver into the wood with firm hand pressure. On sound wood it goes in about an eighth of an inch. If it sinks in a quarter inch or more, or the wood feels spongy or comes out in short wet fibers, that's rot.

## Walk through the checklist

Check off anything you find. The tool sorts what you found into a straight answer.

<div class="bsg-tool bsg-check bsg-found" id="bsg-deckcheck">
<h4>Deck safety checklist</h4>
<p class="bsg-sub">Check every box that describes what you see.</p>
<h5>Underneath</h5>
<label><input type="checkbox" data-w="3"><span>The ledger is attached with nails only, or I can't find any bolts or structural screws</span></label>
<label><input type="checkbox" data-w="3"><span>The ledger or the house wall behind it is soft or rotten (screwdriver sinks in)</span></label>
<label><input type="checkbox" data-w="2"><span>No flashing above the ledger, or water stains running down the wall behind it</span></label>
<label><input type="checkbox" data-w="2"><span>Joist hangers are badly rusted, missing nails or pulling away</span></label>
<label><input type="checkbox" data-w="3"><span>A post is rotten at the bottom, cracked, or buried in the dirt with no footing</span></label>
<label><input type="checkbox" data-w="2"><span>A footing has sunk, tipped or cracked, or the deck sways when people walk on it</span></label>
<label><input type="checkbox" data-w="2"><span>Several joists are soft, cracked or sagging</span></label>
<h5>On top</h5>
<label><input type="checkbox" data-w="3"><span>A railing post moves when I push it hard, or a railing section is loose</span></label>
<label><input type="checkbox" data-w="1"><span>Gaps between balusters are wider than 4 inches</span></label>
<label><input type="checkbox" data-w="1"><span>A few deck boards are split, soft or have popped nails and screws</span></label>
<label><input type="checkbox" data-w="1"><span>The boards are gray, splintering or the finish is worn off</span></label>
<h5>Stairs</h5>
<label><input type="checkbox" data-w="2"><span>Stair stringers are soft or rotten where they touch the ground</span></label>
<label><input type="checkbox" data-w="1"><span>A tread is loose or cracked, or there's no graspable handrail on 4 or more steps</span></label>
<div class="bsg-result" aria-live="polite"></div>
<div class="bsg-btns"><button type="button" class="bsg-btn alt" data-reset>Clear checks</button></div>
</div>

## Repair or replace?

Here's the rule of thumb I give people. If the frame is sound, almost anything on top can be fixed: boards, railings, stairs, finish. If the frame is failing in more than a spot or two, you're usually better off replacing the deck than paying someone to rebuild it piece by piece from underneath.

Age matters too. A wood deck that's 20 to 25 years old with original framing and nails-only connections was built to an older standard. Even if it looks okay, it's worth having a pro look before you put new composite boards on top of it.

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Thinking about "just resurfacing" an old deck with composite? Before you buy boards, pull up one deck board near the house and look at the tops of the joists. If they're soft or full of old nail holes, the new boards won't hold. A new surface on a tired frame is money spent twice. Many builders will inspect the frame for a small fee, and some credit it back if you hire them.</p></div>

## When to stop using the deck

Don't wait for a contractor's schedule if you see any of these: the ledger pulling away from the house, a post that's rotted through or kicked off its footing, a railing that gives when you lean on it, or the deck moving side to side when people walk on it. Keep people off it, and call a deck builder or your local building department.

## The bottom line

Fifteen minutes once a year, with a flashlight and a screwdriver, will tell you more about your deck than looking at it from the kitchen window for ten years. Check the connections, trust the screwdriver, and fix the small things before they turn into big ones.

<script>
{
const box=document.getElementById('bsg-deckcheck');
if(box){
const out=box.querySelector('.bsg-result'),boxes=[...box.querySelectorAll('input[type=checkbox]')];
const run=()=>{
const hit=boxes.filter(b=>b.checked),w=hit.map(b=>+b.dataset.w),big=w.filter(x=>x===3).length,mid=w.filter(x=>x===2).length,small=w.filter(x=>x===1).length;
let cls,head,tips;
if(!hit.length){cls='repair';head='Nothing checked yet';tips=['Check any box that matches what you see. If nothing matches, your deck passed. Do it again next spring.'];}
else if(big>=2||(big>=1&&mid>=2)){cls='replace';head='Get a pro out soon, and think about replacing';tips=['You found more than one problem with the parts that hold the deck up.','Keep heavy loads and crowds off the deck until it is looked at.','Ask for a written inspection. Repairs on several structural parts often cost close to a new frame.'];}
else if(big>=1||mid>=1){cls='toss';head='Call a deck builder for a repair';tips=['You found a structural problem. It is usually fixable if the rest of the frame is sound.','Ask for the fix in writing: which parts, what fasteners and hardware, and a price.','If any railing post moves, fix that first. Falls from railings cause serious injuries.'];}
else{cls='repair';head='A weekend of maintenance';tips=['What you found is on the surface. The frame sounds healthy.','Replace bad boards, reset or replace popped fasteners with deck screws, and clean and seal wood.','Gaps over 4 inches can be fixed by adding balusters.'];}
out.className='bsg-result '+cls;
out.innerHTML='<strong class="bsg-verdict">'+head+'</strong><ul>'+tips.map(t=>'<li>'+t+'</li>').join('')+'</ul>';
};
box.addEventListener('change',run);
box.querySelector('[data-reset]').addEventListener('click',()=>{boxes.forEach(b=>b.checked=false);run();});
run();
}
}
</script>
