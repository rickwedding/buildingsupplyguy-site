---
title: "New Fence: Where Do I Even Start?"
description: "A fence touches your neighbors, your town's rules and your property line before it ever touches the ground. Here's the order to take it in, how posts should be set, and a calculator for your materials."
date: 2026-12-15
category: "Fencing"
image: "/feature-new-fence.jpg"
---

A fence looks like the simplest project in the backyard. It's posts, rails and boards. But it's the one outdoor project that involves your neighbors, your town's rules and a legal line on a map before you dig a single hole. Get those wrong, and you can end up moving a brand-new fence.

Here's the order I'd take it in.

## Step 1: Know why you want it

The reason drives the style, the height and the price:

- **Privacy:** 6-foot solid boards, board-on-board or vinyl privacy panels.
- **Kids and pets:** 4 to 5 feet is usually enough. Make sure the bottom gap is small enough for your dog.
- **A pool:** Pool barriers have their own rules almost everywhere: usually at least 4 feet tall, with self-closing, self-latching gates. Check before you buy anything.
- **Looks and curb appeal:** A 3 to 4-foot picket or aluminum fence in the front yard (if your town allows it).

## Step 2: Check the rules and the line

1. **Find your property line.** Use your survey. If you can't find the pins, a surveyor's visit costs a lot less than a lawsuit. Many people set the fence a few inches inside their line on purpose.
2. **Call your building or zoning office.** Ask about permits, maximum heights (front yards are often limited to 3 or 4 feet), setbacks and corner-lot sight lines.
3. **Check your HOA rules,** if you have them. Many specify style, color and which side faces out.
4. **Call 811** at least a few days before digging. Gas, electric and fiber lines are often shallower than people think.
5. **Talk to your neighbors.** You don't need their permission on your own property, but a heads-up goes a long way, and sometimes they'll split the cost.

## Step 3: Pick the material

<table class="bsg-table">
<tr><th>Fence</th><th>Good to know</th><th>Installed, per ft*</th></tr>
<tr><td>Pressure-treated pine</td><td>Lowest price for privacy. Moves as it dries; stain it after it does.</td><td>$25–$45</td></tr>
<tr><td>Cedar</td><td>Straighter and naturally rot-resistant boards. Grays if you don't seal it.</td><td>$35–$60</td></tr>
<tr><td>Vinyl</td><td>No painting, ever. Wash it. Can crack from a hard hit in deep cold.</td><td>$35–$65</td></tr>
<tr><td>Aluminum</td><td>Looks like wrought iron, won't rust. Not a privacy fence.</td><td>$35–$70</td></tr>
<tr><td>Chain link</td><td>Least expensive per foot, very durable. Not much to look at.</td><td>$15–$30</td></tr>
</table>

<p class="bsg-fine">*National ballpark for a 4 to 6-foot fence installed by a contractor. Gates are extra.</p>

## Step 4: Make sure the posts are set right

The posts are the whole fence. Boards can be replaced in an afternoon. A leaning post means digging out concrete.

<figure class="bsg-fig"><img src="/illustrations/fence-post-setting.svg" alt="Cross-section of a fence post hole: hole about three times the post width, about one third of the post buried and below the local frost line where required, gravel in the bottom for drainage, and concrete sloped away from the post at the top" width="900" height="480" loading="lazy"></figure>

- **Depth:** A common rule is to bury about a third of the post, and at least 2 feet. For a 6-foot fence, that's usually 2½ to 3 feet. In cold climates, many towns want posts below the frost line so they don't heave.
- **Width:** The hole should be about three times the post width, so roughly 10 to 12 inches for a 4x4.
- **Drainage:** A few inches of gravel in the bottom lets water drain away from the end of the post.
- **The top:** Slope the concrete away from the post so water runs off instead of sitting against the wood.
- **Spacing:** Usually 6 to 8 feet apart. Vinyl and aluminum panels set the spacing for you.

## Step 5: Count your materials

This works for a wood privacy or picket fence built on site. Vinyl and aluminum come in panels, so use the post count and skip the rails and pickets.

<div class="bsg-tool" id="bsg-fencecalc">
<h4>Fence materials calculator</h4>
<p class="bsg-sub">Posts, rails, pickets and concrete for a wood fence.</p>
<div class="bsg-grid">
<label>Total fence length (ft)<input type="number" min="8" max="2000" step="1" data-f="len" value="150"></label>
<label>Fence height<select data-f="h"><option value="4">4 ft</option><option value="5">5 ft</option><option value="6" selected>6 ft</option></select></label>
<label>Post spacing<select data-f="sp"><option value="6">6 ft</option><option value="8" selected>8 ft</option></select></label>
<label>Corners and ends<input type="number" min="0" max="40" step="1" data-f="ce" value="4"></label>
<label>Gates<input type="number" min="0" max="10" step="1" data-f="g" value="1"></label>
<label>Style<select data-f="st"><option value="solid" selected>Privacy (boards touching)</option><option value="bob">Board-on-board</option><option value="picket">Picket (2.5 in gaps)</option></select></label>
<label>Picket width<select data-f="pw"><option value="5.5" selected>1x6 (5.5 in)</option><option value="3.5">1x4 (3.5 in)</option></select></label>
<label>Concrete per post<select data-f="cb"><option value="2" selected>2 bags (50 lb fast-setting)</option><option value="3">3 bags (deeper or wider holes)</option></select></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">Includes 10% extra pickets for culls and cuts. Assumes 3 rails on a 6 ft fence and 2 rails on shorter ones, 8 ft rails at 8 ft spacing. Gates add 2 posts each; gate hardware is extra. Your supplier can turn this into a full list.</p>
</div>

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Ask for gate posts one size bigger than the line posts, a 6x6 instead of a 4x4, set deeper. Gates sag because the post they hang on leans, not because of the gate. And for a wood gate, ask for a diagonal brace or an anti-sag kit running from the bottom hinge corner up to the latch side. It's a few dollars that saves you a lot of lifting and dragging later.</p></div>

## The bottom line

Know why you want the fence, settle the line and the rules first, and then pay attention to the posts. Do those three things right and almost any material will give you 15 to 25 good years.

<script>
{
const box=document.getElementById('bsg-fencecalc');
if(box){
const out=box.querySelector('.bsg-out'),v=k=>box.querySelector('[data-f="'+k+'"]').value,n=k=>parseFloat(v(k))||0;
const run=()=>{
const len=n('len'),h=n('h'),sp=n('sp'),ce=n('ce'),g=n('g'),st=v('st'),pw=n('pw'),cb=n('cb');
const bays=Math.ceil(len/sp)+Math.max(0,ce-2);
const posts=bays+1+g*2;
const rails=bays*(h>=6?3:2);
let per=st==='picket'?pw+2.5:st==='bob'?pw-1.5:pw;
const pickets=Math.ceil(len*12/per*(st==='bob'?1:1)*1.1);
const bags=posts*cb;
const fmt=x=>Math.round(x).toLocaleString('en-US');
out.innerHTML='<div class="hot"><b>'+fmt(posts)+' posts</b><span>4x4, '+(h+3)+' ft or longer</span></div><div><b>'+fmt(rails)+' rails</b><span>2x4, '+sp+' ft</span></div><div><b>'+fmt(pickets)+' pickets</b><span>'+h+' ft tall, with 10% extra</span></div><div><b>'+fmt(bags)+' bags</b><span>Concrete mix</span></div>';
};
box.addEventListener('input',run);box.addEventListener('change',run);run();
}
}
</script>
