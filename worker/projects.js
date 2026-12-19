// Content for the welcome email and the "email me my estimate" email.
// Keys must match the project <select> in src/components/SignupForm.astro.
// Each project has: a name, its guide and calculator, a 5-step game plan for people
// still planning, and a care checklist for people whose project is already built.

export const PROJECTS = {
  deck: {
    name: 'deck',
    title: 'New Deck: Where Do I Even Start?',
    guide: '/new-deck-where-do-i-even-start',
    tool: '/new-deck-where-do-i-even-start#bsg-deckcost',
    toolName: 'New deck budget estimator',
    plan: [
      ['Decide what the deck is for', 'Size it around the furniture and the people: a table for six needs about 12 x 12 ft.'],
      ['Check the rules', 'Call your building department about permits, setbacks and frost depth for footings, and call 811 before anyone digs.'],
      ['Pick the surface', 'Wood costs less up front; composite costs less to own. Run both through the 20-year cost calculator.'],
      ['Ballpark it', 'Use the budget estimator so the first quote doesn\'t shock you.'],
      ['Get three written quotes', 'Same questions to every builder. Ask about the ledger, the footings, KDAT framing and joist tape.'],
    ],
    extra: ['Composite vs. wood: 20-year cost calculator', '/composite-vs-wood-decking-real-cost#bsg-lifecost'],
    care: [
      ['Spring', 'Do the 15-minute safety check: ledger, posts, railing posts, stairs. Then wash the deck.'],
      ['Summer', 'Move planters and rugs now and then so the boards under them dry out.'],
      ['Fall', 'Clear leaves out of the board gaps. Wood decks: clean and seal on a dry week if the water no longer beads.'],
      ['Winter', 'Shovel with a plastic shovel, along the boards. Use calcium chloride, not rock salt, on composite.'],
    ],
    careLink: ['Deck safety checklist', '/is-my-deck-safe-inspection-checklist#bsg-deckcheck'],
  },
  railing: {
    name: 'railing',
    title: 'Deck Railing: How to Choose',
    guide: '/deck-railing-wood-composite-aluminum-cable-glass',
    tool: '/deck-railing-wood-composite-aluminum-cable-glass#bsg-railcalc',
    toolName: 'Railing parts and budget calculator',
    plan: [
      ['Measure the open edges', 'Skip the side against the house. Count the straight runs and the stair railings.'],
      ['Know the code basics', 'A guard is required over 30 in off the ground, at least 36 in tall, with no gap a 4 in ball fits through.'],
      ['Pick the type', 'Wood, composite, aluminum, cable or glass. Pick for the view you want and the upkeep you\'ll do.'],
      ['Count your parts', 'The calculator gives you sections, posts and stair kits to compare quotes apples to apples.'],
      ['Ask how the posts attach', 'Through-bolts or a tested post kit, plus blocking. Push on a post: it shouldn\'t move.'],
    ],
    care: [
      ['Spring', 'Push hard on every railing post. Anything that moves gets fixed before the first party.'],
      ['Summer', 'Wash vinyl, composite and aluminum with soap and water. Wipe glass panels.'],
      ['Fall', 'Check cable tension; retighten cables that have gone slack.'],
      ['Winter', 'Knock heavy snow off top rails and glass panels.'],
    ],
    careLink: ['Deck safety checklist', '/is-my-deck-safe-inspection-checklist#bsg-deckcheck'],
  },
  fence: {
    name: 'fence',
    title: 'New Fence: Where Do I Even Start?',
    guide: '/new-fence-where-do-i-even-start',
    tool: '/new-fence-where-do-i-even-start#bsg-fencecalc',
    toolName: 'Fence materials calculator',
    plan: [
      ['Know why you want it', 'Privacy, pets, a pool or looks. The reason sets the height, style and price.'],
      ['Settle the line and the rules', 'Find your survey, call zoning about height limits and permits, check HOA rules, call 811.'],
      ['Pick the material', 'Treated pine, cedar, vinyl, aluminum or chain link.'],
      ['Count your materials', 'The calculator gives you posts, rails, pickets and bags of concrete.'],
      ['Ask about the posts', 'About a third of the post buried, gravel at the bottom, concrete sloped away. Gate posts one size up.'],
    ],
    care: [
      ['Spring', 'Walk the line. Look for leaning posts and loose boards, and check that gates still latch.'],
      ['Summer', 'Keep sprinklers, mulch and soil off the bottom of wood boards.'],
      ['Fall', 'Wood fences: clean and stain or seal once the wood has dried out after the first year.'],
      ['Winter', 'Don\'t pile shoveled snow against the fence; the weight leans posts over.'],
    ],
  },
  concrete: {
    name: 'concrete patio',
    title: 'Concrete Patio: Plain, Stamped or Exposed Aggregate?',
    guide: '/concrete-patio-plain-stamped-or-exposed-aggregate',
    tool: '/concrete-patio-plain-stamped-or-exposed-aggregate#bsg-concrete',
    toolName: 'Concrete patio calculator',
    plan: [
      ['Pick the finish', 'Broom finish, exposed aggregate or stamped and colored.'],
      ['Size it and figure the concrete', 'The calculator gives you cubic yards, bags and gravel.'],
      ['Check what\'s underneath', '4 in of compacted gravel, rebar or mesh held up on chairs, 4 in thick.'],
      ['Ask about joints and slope', 'Control joints every 8 to 10 ft, and 1/8 to 1/4 in per foot of slope away from the house.'],
      ['Plan the curing', 'Keep it damp or use a curing compound the first week. No rock salt the first winter.'],
    ],
    care: [
      ['Spring', 'Pressure wash on a low setting. Fill any cracks with a concrete crack sealant.'],
      ['Summer', 'Wipe up grill grease and rust drips from furniture quickly.'],
      ['Fall', 'Stamped or colored concrete: clean and reseal every 2 to 3 years.'],
      ['Winter', 'Use sand for traction, or a deicer labeled safe for concrete. Never rock salt on a new slab.'],
    ],
  },
  pavers: {
    name: 'paver patio',
    title: 'Paver Patio: Why What\'s Underneath Matters',
    guide: '/paver-patio-whats-underneath-matters',
    tool: '/paver-patio-whats-underneath-matters#bsg-pavercalc',
    toolName: 'Paver patio materials calculator',
    plan: [
      ['Pick the paver you love', 'Then hire for the base, not the paver.'],
      ['Count your materials', 'The calculator gives you pavers, base, sand, edging and joint sand.'],
      ['Ask about the base', '4 to 6 in of crushed stone, compacted in 2 to 3 in layers. Not just sand.'],
      ['Plan what sits on it', 'Fire pit, kitchen or hot tub spots need extra base, and gas or electric run before the pavers go down.'],
      ['Ask about edging and warranty', 'A spiked edge restraint, polymeric sand, and a written warranty on settling.'],
    ],
    care: [
      ['Spring', 'Sweep, rinse, and pull any weeds. Top up joint sand where it has washed out.'],
      ['Summer', 'If a spot settles, pull those pavers, add base, compact and relay. That\'s the beauty of pavers.'],
      ['Fall', 'Blow leaves off before they stain. Optional: clean and seal every few years.'],
      ['Winter', 'Plastic shovel or a snow blower with the skid shoes set up. Go easy on salt.'],
    ],
  },
  kitchen: {
    name: 'outdoor kitchen',
    title: 'Outdoor Kitchen: Where Do I Even Start?',
    guide: '/outdoor-kitchen-where-do-i-even-start',
    tool: '/outdoor-kitchen-where-do-i-even-start#bsg-okbudget',
    toolName: 'Outdoor kitchen budget builder',
    plan: [
      ['Start with how you cook', 'Weeknight griller, weekend entertainer or serious outdoor cook.'],
      ['Plan the four zones', 'Hot, cold, wet and dry, with 12 to 18 in of counter on each side of the grill.'],
      ['Plan the utilities first', 'Gas by a licensed fitter, GFCI outlets by an electrician, and water and a drain if you want a sink.'],
      ['Pick outdoor materials', 'Masonry or steel frame, granite top, 304 stainless doors.'],
      ['Build your budget', 'The budget builder adds it up piece by piece.'],
    ],
    care: [
      ['Spring', 'Check the grill burners and igniter, and clean out the grease tray. Look for spiders in the gas tubes.'],
      ['Summer', 'Wipe stainless with the grain; seal granite once a year.'],
      ['Fall', 'Deep clean the grill and cover it. Turn off and drain the water line if you have a sink.'],
      ['Winter', 'Unplug and prop open an outdoor fridge that isn\'t rated for freezing.'],
    ],
  },
  pergola: {
    name: 'pergola',
    title: 'Pergola, Pavilion or Louvered Roof',
    guide: '/pergola-pavilion-or-louvered-roof',
    tool: '/pergola-pavilion-or-louvered-roof#bsg-pergola',
    toolName: 'Shade structure planner',
    plan: [
      ['Decide what you need', 'Dappled shade (pergola), adjustable (louvered) or dry (pavilion).'],
      ['Size it for the furniture', 'Then add about 2 ft on each side for walking room.'],
      ['Freestanding or attached?', 'Attached needs a proper ledger and flashing. Roofed structures usually need a permit.'],
      ['Plan the footings', 'Posts on real footings, not on the patio. A pergola acts like a sail in a storm.'],
      ['Run the wire first', 'Lights, a fan or a heater: run the wire before the posts go up.'],
    ],
    care: [
      ['Spring', 'Check post bases and brackets for rust or rot, and tighten loose hardware.'],
      ['Summer', 'Keep climbing plants trimmed off the beams so the wood can dry.'],
      ['Fall', 'Wood: clean and seal. Louvered: clear leaves out of the gutters and louvers.'],
      ['Winter', 'Louvered roofs: open them in heavy snow if the maker says to. Brush snow off a pavilion roof if it piles up.'],
    ],
  },
  landscaping: {
    name: 'landscaping',
    title: 'Landscaping Around a New Deck or Patio',
    guide: '/landscaping-around-deck-or-patio',
    tool: '/landscaping-around-deck-or-patio#bsg-mulchcalc',
    toolName: 'Mulch, stone and topsoil calculator',
    plan: [
      ['Fix the grade first', 'At least 6 in of fall in the first 10 ft away from the house. Extend the downspouts.'],
      ['Plan generous beds', '4 to 6 ft deep beside a deck or patio, tall plants in back, low in front.'],
      ['Pick plants for your zone and sun', 'Look up your USDA hardiness zone by ZIP code, and read the mature size on the tag.'],
      ['Order the right amount', 'The calculator gives you cubic yards, bags or tons.'],
      ['Add lighting', 'Low-voltage path and step lights. Run the wire while the beds are open.'],
    ],
    care: [
      ['Spring', 'Edge the beds and top up mulch to 2 to 3 in, pulled back from stems and trunks.'],
      ['Summer', 'Water deeply and less often. Watch where the water goes after a big storm.'],
      ['Fall', 'Plant trees and shrubs, cut back perennials, and clean the gutters.'],
      ['Winter', 'Keep salty snow off your beds and away from the plants.'],
    ],
  },
  other: {
    name: 'backyard project',
    title: 'Outdoor living guides',
    guide: '/guides',
    tool: '/guides',
    toolName: 'all my calculators',
    plan: [
      ['Start with how you\'ll use the space', 'Eating, lounging, grilling, kids, privacy. That decides the project.'],
      ['Check the rules', 'Permits, HOA rules, your property line, and 811 before anyone digs.'],
      ['Ballpark the cost', 'Every guide on my site has a calculator. Run the numbers before you call anyone.'],
      ['Plan in phases', 'Most backyards get built over a few years. Run conduit and gas lines now for what comes later.'],
      ['Get three written quotes', 'Same questions to every contractor, so you can compare them.'],
    ],
    care: [
      ['Spring', 'Walk the yard: decks, fences, patios, railings and stairs. Fix the small stuff first.'],
      ['Summer', 'Wash what\'s washable. Watch where water goes after a big storm.'],
      ['Fall', 'Clear leaves off decks and patios, and seal wood on a dry week.'],
      ['Winter', 'Plastic shovels, and go easy on salt on concrete, pavers and composite.'],
    ],
  },
};

export const TIMELINES = {
  now: 'this season',
  soon: 'in the next 6 to 12 months',
  dreaming: 'someday',
  done: 'already built',
};

// Asked of every contractor, whatever the project.
export const QUESTIONS = [
  'Who pulls the permit? (It should be you, the contractor.)',
  'Can I see your license, where required, and your certificate of insurance?',
  'What exactly is underneath: footings, base, framing or reinforcement? Put it in writing.',
  'What\'s your workmanship warranty, and who do I call if something goes wrong?',
  'What\'s the payment schedule? (A deposit is normal. Most of it up front is not.)',
];
