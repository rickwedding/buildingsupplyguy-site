---
title: "6 Plumbing Mistakes You NEED to Avoid"
description: "Whether you're a homeowner tackling DIY repairs or just trying to maintain your plumbing system, some mistakes can lead to costly damage, water waste, and major headaches. Here are six critical plumbing mistakes you absolutely need to avoid."
date: 2025-09-27
category: "Heating, Cooling, Plumbing and Electrical"
words: 604
image: "/feature-plumbing.jpg"
---

Whether you’re a homeowner tackling DIY repairs or just trying to maintain your plumbing system, some mistakes can lead to costly damage, water waste, and major headaches. Here are six critical plumbing mistakes you absolutely need to avoid.

## 1. Ignoring Small Leaks

That dripping faucet or tiny puddle under the sink might seem harmless, but small leaks add up quickly. A faucet dripping once per second can waste over 3,000 gallons of water annually. Beyond the water bill, persistent moisture creates the perfect environment for mold growth and can damage cabinets, flooring, and walls.


<div class="bsg-tool" id="bsg-leak">
<h4>What is that leak costing you?</h4>
<p class="bsg-sub">Count the drips for one minute, then enter what you find. Your water and sewer rate is on your water bill.</p>
<div class="bsg-grid">
<label>Dripping faucets<input type="number" min="0" max="20" step="1" data-f="faucets" value="1"></label>
<label>Drips per minute (each faucet)<input type="number" min="0" max="300" step="1" data-f="drips" value="30"></label>
<label>Toilets that run nonstop<input type="number" min="0" max="10" step="1" data-f="toilets" value="0"></label>
<label>Water + sewer cost per 1,000 gallons ($)<input type="number" min="0" step="0.5" data-f="rate" value="15"></label>
</div>
<div class="bsg-out" aria-live="polite"></div>
<p class="bsg-fine">The $15 rate is a sample: swap in the rate from your own bill. Uses EPA estimates: a faucet dripping once a second wastes about 3,000 gallons a year, and a running toilet can waste about 200 gallons a day.</p>
</div>

**What to do instead:** Address leaks immediately, even minor ones. Most small leaks are easy fixes that take just a few minutes and basic tools.

## 2. Using Chemical Drain Cleaners Regularly

Chemical drain cleaners seem like a quick fix for clogs, but they’re incredibly harsh on your pipes. These corrosive products can eat away at pipe interiors, especially older metal pipes, and create more serious problems down the line. They’re also dangerous to handle and harmful to the environment.

**What to do instead:** Use a plunger, drain snake, or enzyme-based drain cleaner for regular maintenance. For stubborn clogs, call a professional plumber who can clear the blockage safely.

## 3. Over-Tightening Connections

When installing fixtures or making repairs, many people assume tighter is always better. Over-tightening bolts, nuts, and connections can actually crack pipes, strip threads, and damage fixtures. This is especially common with plastic and PVC fittings, which are more fragile than metal.

**What to do instead:** Tighten connections until they’re snug and secure, then stop. Follow manufacturer specifications for torque when available, and remember that hand-tight is often sufficient for many plumbing connections.

## 4. Treating Your Toilet Like a Trash Can

Flushing anything other than toilet paper and human waste is asking for trouble. Items like cotton swabs, dental floss, “flushable” wipes, feminine hygiene products, and paper towels don’t break down properly and can create serious clogs in your pipes or septic system.

**What to do instead:** Keep a small trash can in your bathroom and use it. Despite their name, even “flushable” wipes should go in the trash, not down the toilet.

<figure class="bsg-fig"><img src="/illustrations/flush-or-trash.svg" alt="Only toilet paper and human waste should be flushed; wipes, cotton swabs, dental floss, paper towels, feminine products, cooking grease and hair go in the trash" width="900" height="380" loading="lazy"></figure>

## 5. Neglecting Your Water Heater

Water heaters are often out of sight and out of mind, but ignoring basic maintenance can shorten their lifespan significantly. Sediment buildup reduces efficiency and can cause premature failure, while a neglected pressure relief valve can become a safety hazard.

**What to do instead:** Flush your water heater annually to remove sediment buildup, test the pressure relief valve yearly, and schedule professional inspections every few years. These simple steps can extend your water heater’s life by years.

<figure class="bsg-fig"><img src="/illustrations/water-heater-care.svg" alt="Cutaway of a tank water heater showing the cold water shutoff, the anode rod, the temperature and pressure relief valve, and the drain valve with sediment at the bottom of the tank" width="900" height="560" loading="lazy"></figure>

## 6. Taking On Complex Repairs Without Proper Knowledge

Confidence is great, but overestimating your plumbing skills can lead to disasters. Major repairs involving main water lines, sewer lines, gas lines, or significant repiping require specialized knowledge and tools. A DIY mistake in these areas can cause thousands of dollars in damage or even create dangerous situations.

**What to do instead:** Know your limits. Simple tasks like replacing a faucet or fixing a running toilet are great DIY projects. However, for anything involving your home’s main systems, gas lines, or repairs you’re uncertain about, hire a licensed plumber. The cost of professional service is far less than fixing a DIY disaster.

<div class="bsg-tip"><div class="bsg-kicker">BUILDING SUPPLY GUY INSIDER TIP</div><p>Find your main water shutoff today, make sure it turns, and hang a tag on it so everyone in the house knows where it is. If it's an old valve that won't budge, have a plumber swap it for a quarter-turn ball valve next time they're out. It's a small job on a normal day and a big one during a burst pipe.</p></div>

## The Bottom Line

Avoiding these common plumbing mistakes will save you money, prevent water damage, and keep your plumbing system running smoothly for years to come. When in doubt, remember that prevention and proper maintenance are always cheaper than emergency repairs. Take care of your plumbing, and it will take care of you.

<script>
{
const box=document.getElementById('bsg-leak');
if(box){
const out=box.querySelector('.bsg-out'),f=k=>Math.max(0,parseFloat(box.querySelector('[data-f="'+k+'"]').value)||0);
const run=()=>{
const gal=f('faucets')*f('drips')*50+f('toilets')*200*365;
const cost=gal/1000*f('rate');
const fmt=n=>Math.round(n).toLocaleString('en-US');
const tubs=Math.round(gal/40);
out.innerHTML='<div><b>'+fmt(gal)+' gal</b><span>Wasted per year</span></div><div class="hot"><b>$'+fmt(cost)+'</b><span>Added to your bills per year</span></div><div><b>'+fmt(tubs)+'</b><span>Bathtubs full (about 40 gallons each)</span></div>';
};
box.addEventListener('input',run);run();
}
}
</script>
