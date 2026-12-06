import { NpcCharacter } from '../types';

export const NPCS: NpcCharacter[] = [
  {
    id: 'naru-captain',
    name: 'Naru',
    title: 'Riverboat Captain & Long-Distance Trader',
    socialClass: 'Merchant & River Guild',
    zoneId: 'river-docks',
    x: 565,
    y: 295,
    avatarStyle: {
      skin: '#B97A56',
      tunic: '#2B8A9C',
      shawl: '#F2C97D',
      accent: '#C84B31',
      hair: '#221C1A',
      accessory: 'turban',
    },
    greeting:
      'Whoa—hold your ropes, traveler! What kind of strange woven boots are those? Never mind, welcome to the Eastern Docks of Mohenjo-daro! My flat-bottomed riverboat just arrived from upstream.',
    classPerspective:
      'As a river-guild captain, Naru connects Mohenjo-daro to distant farms, quarries, and sister cities like Harappa and Dholavira.',
    choices: [
      {
        id: 'naru-why-river',
        playerPrompt: 'Wait—doesn’t the Indus River flood? Why build a whole city right beside it?',
        npcReply:
          'Ha! Smart question! Farmers out in the side valleys dig irrigation canals, because here the Indus rises and drops several meters every year. We built right beside the Indus for ONE giant reason: SPEED! A bullock cart on muddy plains crawls barely 20 kilometers a day—a round trip to Harappa takes 66 days! By riverboat with a good sail, we haul copper, timber, shells, and grain in a fraction of that time!',
        modernReaction: 'Whoa, so the Indus River was basically your Bronze Age superhighway!',
        archaeologistNote:
          'Michael Jansen (1993) argues that Mohenjo-daro’s location right beside the risky Indus was driven by a "transport revolution" from land to water transport, enabling rapid trade across 1 million sq. km.',
        sourceCitation: 'Jansen (1993), pp. 47–48 & Note 56',
        unlocksConcept: 'Indus River Transport Revolution',
      },
      {
        id: 'naru-floods',
        playerPrompt: 'How does a city of 40,000 people stay dry when the river overflows?',
        npcReply:
          'Look west at that towering wall! Our master builders didn’t just drop houses on the mud. Before raising a single street, thousands of workers built a giant puzzle of artificial mud-brick platforms wrapped inside thick retaining walls—bunds! The Lower City sits 9 to 10 meters above the plain, and the Citadel rises 10 to 12 meters high. Even the angriest monsoon flood laps harmlessly below us!',
        modernReaction: 'You literally lifted an entire metropolis three stories into the air to beat floods?!',
        archaeologistNote:
          'Over 600 manual drillings by the Aachen University (ARPM) & IsMEO mission proved Mohenjo-daro rests on four distinct types of artificial platforms and mud-brick retaining bunds.',
        sourceCitation: 'Jansen (1993), pp. 43–44, Figs. 12–13; Green (2017), p. 209',
        unlocksConcept: 'Artificial Flood-Defense Platforms',
      },
      {
        id: 'naru-suburb',
        playerPrompt: 'Are there workshops out here outside the main mounds, too?',
        npcReply:
          'You bet! People think Mohenjo-daro stops at the main mounds, but our eastern docks and supply quarters stretch a full mile out toward the river. Counting the main city and our riverside supply quarters together, Mohenjo-daro covers over 200 hectares! Here we unload raw stones, marine shells from the Arabian Sea, and bricks before hauling them up the ramp to First Street.',
        modernReaction: 'So this city is way bigger than just the ruins people see above ground!',
        archaeologistNote:
          'In 1987, emergency excavations a mile east of Mohenjo-daro revealed an entire extra-urban quarter buried under alluvial silt—showing the greater city likely exceeded 200 hectares.',
        sourceCitation: 'Jansen (1993), pp. 44–46, Fig. 15',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['boat', 'ship', 'trade', 'harappa', 'cart', 'travel', 'distance', 'km'],
        npcReply:
          'Mohenjo-daro to Harappa is 660 kilometers! On foot or by bullock cart, mud makes overland travel impossible half the year and takes 66 days round-trip. Flat-bottomed riverboats—like the one carved on my terracotta boat amulet—make our trade network fly!',
        archaeologistNote: 'Jansen calculates 20 km/day max for a bullock cart on alluvial plains (66 days round trip for 660 km).',
        sourceCitation: 'Jansen (1993), p. 47, Fig. 16 & Note 56',
      },
      {
        keywords: ['flood', 'platform', 'bund', 'wall', 'high', 'meter', 'water'],
        npcReply:
          'The ancient plain lies way down below! Our mud-brick bunds and fill platforms hoist the Lower City 9–10 meters high and the Citadel 10–12 meters high so floodwaters never wash away our baked-brick streets.',
        archaeologistNote: 'Today, over 7 meters of river silt buries the ancient Indus plain around Mohenjo-daro.',
        sourceCitation: 'Jansen (1993), pp. 43, 46',
      },
      {
        keywords: ['king', 'ruler', 'boss', 'leader'],
        npcReply:
          'A king? Haha, no single king owns this river! Different guild captains, neighborhood elders, and merchant houses coordinate our docks together. Head up to Block 6A at the Crossroads—Sira the scribe will explain how we keep order without a pharaoh!',
        archaeologistNote: 'Indus cities appear "polycentric" and heterarchical rather than ruled by a single despotic monarch.',
        sourceCitation: 'Green (2017), pp. 207–208; Jansen (1993), p. 48',
      },
    ],
    fallbackReply:
      'Haha, my translator-ear might’ve missed that, time traveler! Ask me about our riverboats, how we stop the Indus floods with 10-meter platforms, or how far our trade stretches!',
  },

  {
    id: 'sira-scribe',
    name: 'Sira',
    title: 'Public Scribe & Seal Clerk',
    socialClass: 'Civic Scribe & Clerk',
    zoneId: 'crossroads',
    x: 605,
    y: 268,
    avatarStyle: {
      skin: '#C78A62',
      tunic: '#F4E6CE',
      shawl: '#B93829',
      accent: '#2B8A9C',
      hair: '#1D1817',
      accessory: 'headband',
    },
    greeting:
      'Have a seat on our southeast street bench, traveler! Is that glowing slate in your hands some kind of fancy seal tablet? I’m Sira—I help visitors and merchants record agreements right here at Block 6A and Block 8A.',
    classPerspective:
      'Sira is a public administrative specialist serving ALL neighborhoods and traveling groups at the city’s busiest street corner.',
    choices: [
      {
        id: 'sira-buildings',
        playerPrompt: 'What ARE Block 6A and Block 8A? They look different from the houses nearby!',
        npcReply:
          'Good eye! Private houses hide behind winding lanes and wrap around an inner courtyard with a family hearth. Not here! Block 6A (my office) and Block 8A (the travelers’ hostel across the lane) sit right on First Street and Central Street with thick 1.35 to 1.5-meter walls, sturdy pillars, a street bench for waiting crowds, and lots of doors opening straight onto the road. We even opened Block 8A’s well straight to the lane so anyone passing by can drink!',
        modernReaction: 'So instead of keeping people out, these buildings were designed to welcome different groups IN!',
        archaeologistNote:
          'Adam Green (2017) used GIS and 3D modeling of Ernest Mackay’s plans to confirm Blocks 6A and 8A were "permeable" small public structures—maybe even one connected two-storey complex—at the crossroads of First and Central Streets.',
        sourceCitation: 'Green (2017), pp. 208, 213–216, Figs. 6–9',
        unlocksConcept: 'Small Public Structures & Permeability',
      },
      {
        id: 'sira-heterarchy',
        playerPrompt: 'Who runs this public office if there isn’t a royal king’s palace?',
        npcReply:
          'Nobody holds a tyrant’s whip over us! Mohenjo-daro runs on what your future scholars call "heterarchy" and "collective action." Different guilds, extended families, and neighborhood councils each have influence in different areas—none owns the whole city. Public crossroads hubs like Blocks 6A and 8A give different social groups a neutral meeting ground to settle trade, host travelers, and organize city projects together!',
        modernReaction: 'Wait—so teamwork between different groups built all these straight streets and shared hubs?!',
        archaeologistNote:
          'Green (2017) proposes that small, permeable public buildings at busy intersections served as vital interfaces between heterarchical groups, enabling collective action across social boundaries.',
        sourceCitation: 'Green (2017), pp. 205–208, 216–217',
        unlocksConcept: 'Heterarchy & Collective Action',
      },
      {
        id: 'sira-script',
        playerPrompt: 'Can you teach me to read the symbols on your elephant stamp seal and signboard?',
        npcReply:
          'With pleasure! We press carved steatite seals into wet clay to seal shipments and mark which community or guild vouches for them—just like the bold public signboard hanging above our complex. Wait... why is your Chrono-Tablet glitching? Oh! Your future historians STILL haven’t cracked our script?! Haha, we Indus scribes sure know how to keep a 4,000-year secret!',
        modernReaction: 'Aw man, my translator says "INDUS SCRIPT: UNDECIPHERED"! Modern archaeologists would be SO jealous of you!',
        archaeologistNote:
          'Over 400 Indus signs appear on seals, pottery, and the famous signboard at Dholavira, but because no bilingual Rosetta Stone has been found, the script remains undeciphered.',
        sourceCitation: 'Jansen (1993), p. 35 & Fig. 1; Green (2017), p. 208 & Fig. 8',
        unlocksConcept: 'Undeciphered Indus Script & Stamp Seals',
        artifactPhoto: {
          src: '/images/indus-elephant-seal.jpg',
          alt: 'Carved steatite square stamp seal with an elephant beneath Indus script symbols',
          caption: 'Steatite Elephant Stamp Seal with undeciphered Indus script (cf. Jansen 1993, Fig. 1).',
        },
      },
    ],
    keywordAnswers: [
      {
        keywords: ['script', 'write', 'writing', 'read', 'seal', 'sign', 'signboard', 'language', 'decipher'],
        npcReply:
          'Our stamp seals pair an animal emblem—like an elephant, bull, or unicorn—with crisp script signs. They help culturally diverse traders trust each other across regions! Even if your future scholars haven’t deciphered it yet, we use it every day.',
        archaeologistNote: 'Stamp seals served as cross-regional tools for interaction; Green notes a wooden signboard is known from Dholavira.',
        sourceCitation: 'Green (2017), p. 208 & Fig. 8; Jansen (1993), p. 35',
      },
      {
        keywords: ['hostel', 'office', 'bench', '6a', '8a', 'door', 'permeable', 'letter'],
        npcReply:
          'Block 6A has our external southeast bench and small monitor room by the lane, while Block 8A offers storage, a public lane well, and upper-storey rooms overhanging Central Street! Over the generations, we added even more street entrances to welcome bigger crowds.',
        archaeologistNote: 'Increasing entrances over Late III to Late I phases shows rising permeability and public use.',
        sourceCitation: 'Green (2017), pp. 213–216, Figs. 6–9',
      },
      {
        keywords: ['heterarchy', 'collective', 'government', 'king', 'politics', 'group'],
        npcReply:
          'In a heterarchy, groups aren’t stacked in one rigid pyramid under a king—instead, craft guilds, merchant houses, and neighborhoods rank differently depending on the task and cooperate through shared public spaces!',
        archaeologistNote: 'Crumley (1995) defines heterarchy as relations either unranked or able to be ranked in different ways.',
        sourceCitation: 'Green (2017), pp. 205–208',
      },
    ],
    fallbackReply:
      'Hmm, let me check my clay tablets! Try asking me about Block 6A’s bench, Block 8A’s hostel, our undeciphered Indus script, or how heterarchy works in Mohenjo-daro!',
  },

  {
    id: 'taran-artificer',
    name: 'Taran',
    title: 'Master Kiln Artificer & Glazer',
    socialClass: 'Master Craft Artificer',
    zoneId: 'block1-workshop',
    x: 428,
    y: 235,
    avatarStyle: {
      skin: '#A96B4A',
      tunic: '#7D422D',
      shawl: '#E49B54',
      accent: '#45B0C4',
      hair: '#292220',
      accessory: 'apron',
    },
    greeting:
      'Careful near Room 33, traveler—the charcoal embers are blazing hot! I’m Taran. My family lives in the adjoining quarters, stores raw talc and faience paste in Apartment 67, and fires our creations in those twin brick-paved kilns.',
    classPerspective:
      'Taran represents Mohenjo-daro’s highly skilled, independent craft specialists—dispersed throughout the city rather than trapped in a royal factory.',
    choices: [
      {
        id: 'taran-kilns',
        playerPrompt: 'How do those deep brick pits in Room 33 actually work?',
        npcReply:
          'Peek inside—don’t lean too close! Each kiln is over four feet deep and lined with clay that’s baked smooth as glass from our roaring wood and charcoal fires. See that 4-inch circular brick ledge running around the inside? That’s where I balance my heavy crucibles or glazing grates to fire shimmering turquoise faience beads and metal work at exact temperatures!',
        modernReaction: 'Whoa, the mud walls literally turned to glass?! That’s serious Bronze Age engineering!',
        archaeologistNote:
          'Ernest Mackay (1938, 49–50) documented these exact dimensions in Room 33 of Block 1’s southwest wing (3 ft 3 in wide, 4 ft 3 in deep, 4-inch inner ledges, vitrified mud lining).',
        sourceCitation: 'Green (2017), p. 212 & Fig. 4',
        unlocksConcept: 'Specialized Pyrotechnical Crafts',
      },
      {
        id: 'taran-palace-change',
        playerPrompt: 'Why is there a giant pile of neatly stacked bricks right outside your workshop?',
        npcReply:
          'Good question! Generations ago, Block 1 was a massive, fortress-thick compound with two huge courtyards and a northern wall over two meters wide—your archaeologists even nicknamed it a "palace"! Wait—later on, neighborhoods changed. Giant enclosed compounds like Block 1 and Block 11 fell out of favor, so builders carefully disassembled wings into brick stockpiles to build smaller family homes and bustling street-corner public buildings!',
        modernReaction: 'Wait—so instead of one mega-mansion growing bigger forever, the city actually shifted toward smaller houses and more public spaces?!',
        archaeologistNote:
          'Green’s GIS phase comparison reveals Block 1 expanded in Intermediate II, was disassembled into brick stockpiles in Intermediate I, and gave way to smaller houses and public structures (Blocks 6A & 8A) in Late phases.',
        sourceCitation: 'Green (2017), pp. 211–214, Figs. 3–5',
        unlocksConcept: 'Changing Urban Architecture Over Time',
      },
      {
        id: 'taran-standardization',
        playerPrompt: 'If craft workshops are spread all over the city, how do all your seals and beads look so consistent?',
        npcReply:
          'You don’t need a royal overseer to make quality art! Craft workshops are dispersed across Mohenjo-daro—shell carvers here, potters over there, steatite seal-carvers down the lane. We belong to "communities of practice"—apprentices learn shared techniques and styles passed across neighborhoods, so every Indus seal or glaze meets the same proud standard!',
        modernReaction: 'Like independent makers all following the same open craft traditions!',
        archaeologistNote:
          'Surface surveys (ARPM/IsMEO) showed craft industries were dispersed across Mohenjo-daro, carried out by multiple independent "communities of practice" yet yielding standardized styles.',
        sourceCitation: 'Green (2017), pp. 208–209',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['kiln', 'fire', 'heat', 'glaze', 'faience', 'crucible', 'room 33', 'glass', 'vitrified'],
        npcReply:
          'Room 33’s two kilns are brick-paved and 4 feet 3 inches deep! White charcoal ash still coats the bottom, and the 4-inch inner ledge holds my crucibles and glazing grates.',
        archaeologistNote: 'Mackay identified Room 33 as an artificer’s workshop with Apartment 67 as the inner storeroom.',
        sourceCitation: 'Green (2017), p. 212',
      },
      {
        keywords: ['brick', 'stockpile', 'palace', 'change', 'dismantle', 'block 1'],
        npcReply:
          'Block 1 used to be enormous, with a 2-meter-thick northern wall. When social priorities shifted, families dismantled parts of Block 1 and Block 11 into neat brick stockpiles to reuse across the neighborhood!',
        archaeologistNote: 'Block 1’s reduction mirrors a broader shift toward smaller houses and specialized public structures in DK-G South.',
        sourceCitation: 'Green (2017), pp. 212–214, Figs. 4–5',
      },
      {
        keywords: ['craft', 'seal', 'steatite', 'shell', 'pottery', 'workshop'],
        npcReply:
          'Craft workshops aren’t locked inside one royal castle—they’re spread through Mohenjo-daro’s neighborhoods! Separate workshops still coordinate closely as communities of practice.',
        archaeologistNote: 'Surface investigations revealed dispersed craft industries including shell, pottery, and steatite cutting.',
        sourceCitation: 'Green (2017), pp. 208–209',
      },
    ],
    fallbackReply:
      'Whew, the kiln heat is loud! Ask me about the twin kilns in Room 33, why old giant mansions were recycled into brick stockpiles, or how craftspeople organize across the city!',
  },

  {
    id: 'kavi-mason',
    name: 'Kavi',
    title: 'Brick-Mason & Drainage Maintenance Worker',
    socialClass: 'Working-Class Civic Builder',
    zoneId: 'hr-neighborhood',
    x: 615,
    y: 258,
    avatarStyle: {
      skin: '#9C6242',
      tunic: '#C86D4B',
      shawl: '#E8D5B3',
      accent: '#2F6F7E',
      hair: '#1B1715',
      accessory: 'scarf',
    },
    greeting:
      'Watch your step near the drain cover, friend—we just cleared the silt from the brick channel! I’m Kavi. I lay baked bricks for a living and live right here in this modest house with my family.',
    classPerspective:
      'Kavi shows working-class life in Mohenjo-daro: smaller home than his wealthy neighbor Meera, yet EQUAL access to clean wells and indoor-plumbed street drains!',
    choices: [
      {
        id: 'kavi-drains',
        playerPrompt: 'Wait—even smaller working-class houses have their own indoor bathrooms and sewers?!',
        npcReply:
          'Of course! Step right up and look: inside my modest home is a smooth, sloped baked-brick bathing platform. When my kids wash up after playing in the dust, wastewater flows out through a wall chute straight into this covered street drain and soak pit! Here in Mohenjo-daro, clean water and sanitation aren’t a luxury for rich elites—even the smallest house connects to the network!',
        modernReaction: 'No way! Most ancient civilizations wouldn’t have plumbing like this for THOUSANDS of years!',
        archaeologistNote:
          'Jansen (1993, p. 46) emphasizes: "Almost every house had a bathing place marked by a paved platform that was connected to a drain or soak pit in the street. This extraordinary infrastructure was obviously at everybody’s disposal, as even the smallest house was somehow connected to it."',
        sourceCitation: 'Jansen (1993), pp. 36, 46; Green (2017), pp. 209–210',
        unlocksConcept: 'Egalitarian Water & Sewer Infrastructure',
        triggersMiniGame: 'drainage',
      },
      {
        id: 'kavi-wells',
        playerPrompt: 'Where does all the fresh water for 40,000 people come from?',
        npcReply:
          'From over 700 deep brick-lined wells spread through our neighborhoods! Meera’s big house across the lane has its own private well, sure, while my family shares that round neighborhood well ten paces from our door. Either way, nobody has to trudge a mile down to the muddy river every morning just for drinking water!',
        modernReaction: 'Over 700 wells inside ONE ancient city?! That must’ve taken incredible planning!',
        archaeologistNote:
          'More than 700 wells supplied Mohenjo-daro’s Lower City, while only 6 very large wells served the Citadel.',
        sourceCitation: 'Jansen (1993), pp. 39, 46',
        unlocksConcept: '700+ Intraurban Brick Wells',
      },
      {
        id: 'kavi-bricks',
        playerPrompt: 'How do your brick walls last for centuries without crumbling?',
        npcReply:
          'Trade secret of Mohenjo-daro’s masons! We use standardized kiln-baked bricks for anything touching water—wells, baths, drains—and interlock every corner tightly. My grandfather’s generation started corners with three-quarter-length bricks; nowadays many masons use quarter-length corner bricks. And when an old floor gets damp, we pack it cleanly and build right on top—that’s why neighboring houses can sit at slightly different heights!',
        modernReaction: 'Whoa, archaeologists literally use your corner brick trick like a time stamp!',
        archaeologistNote:
          'Jansen (1993, p. 41, 43) found alternating 3/4-length corner bricks in lower strata vs. 1/4-length in upper strata, and up to 3-meter height differences between simultaneous houses in Area HR!',
        sourceCitation: 'Jansen (1993), pp. 41, 43',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['drain', 'sewer', 'plumbing', 'bathroom', 'bath', 'waste', 'clean', 'hygiene', 'toilet'],
        npcReply:
          'Every house—from Meera’s two-storey place to my modest home—has a paved bathing platform draining into covered baked-brick street channels and soak pits. Keeping our whole quarter’s drains flowing takes neighborhood teamwork!',
        archaeologistNote: 'Interconnected drains link entire quarters and demonstrate community-level decision-making.',
        sourceCitation: 'Jansen (1993), pp. 41, 46; Green (2017), p. 210',
      },
      {
        keywords: ['well', 'water', '700', 'drink'],
        npcReply:
          'Over 700 baked-brick wells dot Mohenjo-daro! That’s why everyone—working families and wealthy merchants alike—has clean groundwater steps away.',
        archaeologistNote: 'Jansen notes 700+ wells in the city, an extraordinary intraurban water supply.',
        sourceCitation: 'Jansen (1993), pp. 36, 46',
      },
      {
        keywords: ['brick', 'mason', 'build', 'wall', 'house', 'poor', 'rich', 'class'],
        npcReply:
          'Sure, some families live in bigger multi-storey courtyard homes and others in smaller houses like mine—so we aren’t all equally wealthy. Yet our shared streets, wells, and drains treat EVERY citizen’s health as important!',
        archaeologistNote: 'House sizes varied in Mohenjo-daro, yet water and drainage infrastructure served even the smallest dwellings.',
        sourceCitation: 'Jansen (1993), p. 46; Green (2017), p. 210',
      },
    ],
    fallbackReply:
      'Wiping brick dust off my hands—ask me about our covered street drains, our 700+ wells, or how working-class homes compare to wealthy houses in Area HR!',
  },

  {
    id: 'meera-elder',
    name: 'Meera',
    title: 'Wealthy Courtyard Matriarch & Guild Patron',
    socialClass: 'Wealthy Household Elder',
    zoneId: 'hr-neighborhood',
    x: 265,
    y: 258,
    avatarStyle: {
      skin: '#C98E68',
      tunic: '#8E2C2C',
      shawl: '#F5D689',
      accent: '#D9A74A',
      hair: '#1C1614',
      accessory: 'bangles',
    },
    greeting:
      'Welcome to Area HR, young traveler! Step into the shade by my doorway. My family’s two-storey courtyard house has stood here for generations—thick walls, private well, and staircases leading to cool rooftop breezes.',
    classPerspective:
      'Meera belongs to a prosperous urban household—showing that wealth existed in Mohenjo-daro, yet even rich families followed strict shared civic rules.',
    choices: [
      {
        id: 'meera-house',
        playerPrompt: 'Your house is huge! What’s it like inside a wealthy Mohenjo-daro home?',
        npcReply:
          'Why, thank you! Our outer walls are 1.5 meters thick—so solid they even help brace our neighbors’ walls! Inside, rooms surround a bright open courtyard where we cook at the hearth, weave, and host relatives. We have a private entrance for peace and privacy, our own paved bathroom, our own brick well, and brick staircases up to our second storey. No messy windows face the dusty main street—coolness and privacy matter deeply to us!',
        modernReaction: 'Wait—1.5-meter-thick walls, a private courtyard, indoor bathroom, AND a second floor?! That sounds awesome!',
        archaeologistNote:
          'Sir John Marshall was so impressed by this exact large house in Area HR (1.5 m walls, private well, bathroom, courtyard, staircases) that he opened his 1931 excavation report describing it!',
        sourceCitation: 'Green (2017), p. 210 (citing Marshall 2004 [1931], 17)',
        unlocksConcept: 'Courtyard Architecture & Urban Privacy',
      },
      {
        id: 'meera-rules',
        playerPrompt: 'Since your family is wealthy, could you just build your house out into the street if you wanted?',
        npcReply:
          'Heavens, no! Our neighborhood council would never allow it! Look how First Street and our east–west lanes stayed straight for centuries. Even wealthy families build according to accepted courtyard plans—scholars later counted five main house models! And notice something else: we display wealth through fine carnelian necklaces, shell bangles, and clean brick homes—NOT by building giant golden monuments to ourselves.',
        modernReaction: 'So even the wealthiest citizens respected the city grid and shared building rules!',
        archaeologistNote:
          'Anna Sarcina (1979) identified five recurring courtyard house models in Mohenjo-daro, and Rita Wright (2010) suggests these shared rules reflect strong civic norms and community decision-making.',
        sourceCitation: 'Green (2017), pp. 209–210; Jansen (1993), p. 46',
        unlocksConcept: 'Civic Planning & Neighborhood Norms',
      },
      {
        id: 'meera-neighbors',
        playerPrompt: 'I noticed Kavi’s modest home is right across the lane from your big house—are rich and poor separated?',
        npcReply:
          'Not walled off into separate districts! In the Lower City, large courtyard homes and smaller artisans’ houses sit side by side along the same lanes, linked by the exact same street drains. We trade with Kavi’s masons, buy glazed beads from Taran in Block 1, and send clerks to Sira’s bench at Block 6A. Our neighborhoods succeed because different families depend on each other!',
        modernReaction: 'Whoa—different social classes actually lived as neighbors on the same streets!',
        archaeologistNote:
          'Jansen (1993, p. 46) observes that in the Lower City, large and small house forms are NOT segregated into separate special zones—diverse households shared neighborhoods and drainage grids.',
        sourceCitation: 'Jansen (1993), p. 46; Green (2017), p. 210',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['house', 'home', 'courtyard', 'wall', 'stairs', 'second', 'floor', 'privacy', 'rich', 'wealthy'],
        npcReply:
          'Our Area HR home has 1.5-meter-thick baked-brick walls, an open central courtyard, hearth, craft area, private well, paved bathroom, and staircases to an upper storey—designed for shade, privacy, and stability!',
        archaeologistNote: 'Marshall’s famous Area HR house exemplified high-quality residential engineering at Mohenjo-daro.',
        sourceCitation: 'Green (2017), p. 210',
      },
      {
        keywords: ['rule', 'plan', 'street', 'grid', 'neighbor', 'poor', 'class', 'segregate'],
        npcReply:
          'Large and small homes share the same Lower City quarters! We follow traditional courtyard layouts and keep the north–south streets and shared drains clear for centuries.',
        archaeologistNote: 'Persistence of street layouts across centuries points to enduring civic coordination.',
        sourceCitation: 'Green (2017), pp. 209–210; Jansen (1993), p. 46',
      },
      {
        keywords: ['jewelry', 'bead', 'bangle', 'clothes', 'wear'],
        npcReply:
          'Instead of boastful statues or royal tombs, prosperous households treasure delicate carnelian beads, shell bangles, glazed faience, and fine stamped seals crafted by local artisans!',
        archaeologistNote: 'Mohenjo-daro lacked monumental royal art, focusing wealth into portable crafts and high everyday living standards.',
        sourceCitation: 'Jansen (1993), p. 48; Green (2017), p. 208',
      },
    ],
    fallbackReply:
      'Come enjoy the courtyard shade! Ask me what life is like inside a wealthy two-storey HR house, why rich and working families live on the same lanes, or how civic building rules work!',
  },

  {
    id: 'dara-elder',
    name: 'Dara',
    title: 'Citadel Water Steward & Civic Elder',
    socialClass: 'Citadel Civic Coordinator',
    zoneId: 'great-bath',
    x: 640,
    y: 290,
    avatarStyle: {
      skin: '#B47958',
      tunic: '#FAF5EB',
      shawl: '#2B8A9C',
      accent: '#C84B31',
      hair: '#D6CFC7',
      accessory: 'crown-band',
    },
    greeting:
      'Peace to you, traveler from a distant century! Welcome up to the Western Citadel, twelve meters above the river plains. I am Dara—one of the civic elders who helps coordinate the Great Bath and our public terraces.',
    classPerspective:
      'Dara speaks for Mohenjo-daro’s civic stewards ("city fathers")—influential leaders who coordinated public works without claiming to be god-kings.',
    choices: [
      {
        id: 'dara-great-bath',
        playerPrompt: 'This Great Bath is jaw-dropping! Why is it built all the way up here on the Citadel?',
        npcReply:
          'Because water is sacred to community life! The Great Bath holds 160 cubic meters of fresh water, fed by one of just six massive wells up here on the Citadel. Look at those watertight baked bricks and side chambers—nowhere else in the entire Indus civilization, not even Harappa or Dholavira, has a Great Bath quite like Mohenjo-daro’s! People come up from every quarter for shared purification and civic ceremonies.',
        modernReaction: 'Wait—160 cubic meters of fresh water on top of a 12-meter hill?! And NO other Indus city had one like it?!',
        archaeologistNote:
          'Jansen (1993, pp. 46, 48) notes the Great Bath’s 160 m³ tank, supplied by one of 6 giant Citadel wells, remains a unique architectural landmark found only at Mohenjo-daro.',
        sourceCitation: 'Jansen (1993), Fig. 3, pp. 46, 48; Green (2017), p. 210',
        unlocksConcept: 'The Unique Great Bath of Mohenjo-daro',
      },
      {
        id: 'dara-no-king',
        playerPrompt: 'Wait... if this is the Citadel, where is the King’s golden throne and giant statue?',
        npcReply:
          'Hahaha! Travelers from Mesopotamia or Egypt ALWAYS ask that! They expect deified pharaohs, giant stone statues of kings, and towering royal tombs packed with treasure. Look around Mohenjo-daro: NO royal palace, NO king’s tomb, NO giant statues of rulers or conquerors! Instead, our greatest "monuments" are clean water, 700 wells, flood-proof platforms, paved baths for every home, and shared halls for 40,000 citizens!',
        modernReaction: 'WHOA! So Mohenjo-daro invested in everyday people’s quality of life instead of giant ego-monuments for a king!',
        archaeologistNote:
          'Jansen (1993, p. 48) highlights that in a period when Egypt and Mesopotamia were ruled by deified kings, Mohenjo-daro built an extraordinary standard of living for large populations with neither monumental palaces, royal necropoles, nor colossal ruler statues.',
        sourceCitation: 'Jansen (1993), p. 48; Green (2017), pp. 205–208',
        unlocksConcept: 'No Deified Kings — Civic Priority Over Royal Monuments',
      },
      {
        id: 'dara-beliefs',
        playerPrompt: 'Did everyone in Mohenjo-daro share the exact same beliefs and traditions?',
        npcReply:
          'Not at all—and that’s part of our strength! Our city brings together many families and trading groups across Sindh and beyond. You’ll find small stone sculptures here in Mohenjo-daro, while terracotta figurines are much more common out west. Rather than forcing one single belief, we unite around shared practical standards—bricks, drains, weights, seals, and public gathering spaces!',
        modernReaction: 'Diverse beliefs, united by shared infrastructure and cooperation—that’s genuinely mind-blowing!',
        archaeologistNote:
          'Jansen (1993, p. 48) observes "strong indications that there was not one belief for all of Mohenjo-daro," noting regional differences in stone sculptures vs. terracotta figurines alongside shared urban technologies.',
        sourceCitation: 'Jansen (1993), p. 48; Green (2017), p. 208',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['bath', 'pool', 'water', '160', 'well', 'citadel', 'unique'],
        npcReply:
          'The Great Bath holds 160 cubic meters of fresh water drawn from one of the Citadel’s six giant wells! Elevated 10–12 meters above the floodplain, it is completely unique to Mohenjo-daro.',
        archaeologistNote: 'The Great Bath sits on the western Citadel ("Stupa Mound", Area SD) on a huge mud-brick substructure.',
        sourceCitation: 'Jansen (1993), pp. 43, 46, 48',
      },
      {
        keywords: ['king', 'pharaoh', 'egypt', 'mesopotamia', 'palace', 'tomb', 'statue', 'war', 'army', 'ruler'],
        npcReply:
          'Unlike Egypt or Mesopotamia’s deified kings, Mohenjo-daro has no royal tombs, no colossal king statues, and no single tyrant’s palace. Civic elders, guilds, and neighborhoods coordinate our city together!',
        archaeologistNote: 'Archaeological evidence contradicts the idea of "oriental despotic" rulers in the Harappan culture.',
        sourceCitation: 'Jansen (1993), p. 48 & Note 63; Green (2017), pp. 205–208',
      },
      {
        keywords: ['religion', 'god', 'belief', 'temple', 'priest'],
        npcReply:
          'Archaeologists still debate our spiritual traditions! There’s no single temple forcing one belief on everyone—different families held varied traditions while gathering peacefully at shared public places like the Great Bath.',
        archaeologistNote: 'Because the script is undeciphered and no monumental temples or god statues exist, Indus religion remains an active mystery.',
        sourceCitation: 'Jansen (1993), pp. 35, 48',
      },
    ],
    fallbackReply:
      'Listen to the water ripple in the Great Bath! Ask me why Mohenjo-daro has no king’s palace or royal tombs, how the 160-cubic-meter Great Bath works, or what our citizens believed!',
  },

  {
    id: 'zaya-envoy',
    name: 'Zaya',
    title: 'Weighmaster & Inter-City Envoy from Harappa',
    socialClass: 'Inter-City Envoy',
    zoneId: 'pillared-hall',
    x: 560,
    y: 245,
    avatarStyle: {
      skin: '#BA7E5A',
      tunic: '#3D5A80',
      shawl: '#E09F3E',
      accent: '#C84B31',
      hair: '#221C1A',
      accessory: 'necklace',
    },
    greeting:
      'Greetings from Harappa, 660 kilometers upstream! I’m Zaya. I brought a shipment of timber and banded stone down the Indus—and right now I’m checking our trade scales here on the Citadel’s Weighing Terrace!',
    classPerspective:
      'Zaya brings an inter-city perspective, showing how Mohenjo-daro cooperated and competed with Harappa, Dholavira, Ganweriwala, and Rakhigarhi.',
    choices: [
      {
        id: 'zaya-five-cities',
        playerPrompt: 'Wait—Mohenjo-daro isn’t the ONLY giant Indus city?!',
        npcReply:
          'Not even close! Our Indus civilization spans over ONE MILLION square kilometers with more than 1,000 settlements and FIVE great cities: Mohenjo-daro here in Sindh, Harappa up in Punjab, Ganweriwala in Cholistan, Rakhigarhi to the east, and Dholavira down in Gujarat! Each city stays politically independent and has its own local style—Harappa has walled neighborhoods with gateways, Dholavira has giant stone reservoirs—yet we all share seals, weights, and urban engineering!',
        modernReaction: 'Five independent megacities cooperating across a million square kilometers?! That’s epic!',
        archaeologistNote:
          'Green (2017, p. 207, Fig. 1) maps the five major Indus cities—Mohenjo-daro, Harappa, Ganweriwala, Dholavira, and Rakhigarhi—describing them as "polycentric" and politically diverse.',
        sourceCitation: 'Green (2017), p. 207 & Fig. 1; Jansen (1993), p. 36',
        unlocksConcept: 'Five Polycentric Indus Cities',
      },
      {
        id: 'zaya-weights',
        playerPrompt: 'How do merchants from five independent cities trust each other’s measurements?',
        npcReply:
          'With these beauty cubes of polished chert stone! From Harappa to Dholavira to Mohenjo-daro, every guild uses the EXACT same precision weight ratios: 1, 2, 4, 8, 16, 32, and 64! Want to test your skills on my balance scale right now and weigh a real Indus trade shipment?',
        modernReaction: 'Let’s do it! Hand me those chert cubes!',
        archaeologistNote:
          'A single standardized system of stone weights has been recovered across Indus sites, showing remarkable cross-regional coordination even without a centralized empire.',
        sourceCitation: 'Green (2017), p. 208',
        unlocksConcept: 'Standardized Chert Stone Weights',
        triggersMiniGame: 'weights',
        artifactPhoto: {
          src: '/images/indus-chert-weights.jpg',
          alt: 'Graduated set of standardized cubical banded chert stone weights from Mohenjo-daro',
          caption: 'Standardized cubical chert stone weights doubling in binary ratios (1, 2, 4, 8, 16, 32, 64).',
        },
      },
      {
        id: 'zaya-pillared-hall',
        playerPrompt: 'What happens inside this huge Pillared Assembly Hall behind you?',
        npcReply:
          'See those rows of thick brick piers resting on their own dedicated mud-brick platform? When delegates from different neighborhoods, craft guilds, and visiting river merchants meet in Mohenjo-daro, this shady Pillared Hall gives dozens of groups room to debate trade, flood repairs, and grain storage on the ventilated loading platform next door!',
        modernReaction: 'Like a Bronze Age town hall and trade summit center!',
        archaeologistNote:
          'Area L’s Pillared Hall and the Granary’s ventilated loading platform stood on dedicated foundation platforms on the Citadel and served major public, non-residential functions.',
        sourceCitation: 'Jansen (1993), pp. 43–44, Fig. 12; Green (2017), p. 210',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['weight', 'scale', 'chert', 'cube', 'measure', 'math', 'balance'],
        npcReply:
          'Our cubical chert weights double neatly: 1, 2, 4, 8, 16, 32, 64! That means a merchant from Dholavira and a trader in Mohenjo-daro always agree on a fair deal. Click "Test your skills on my balance scale" anytime!',
        archaeologistNote: 'Miller (2013), cited in Green (2017), shows strong adherence to a single weight system across Indus sites.',
        sourceCitation: 'Green (2017), p. 208',
      },
      {
        keywords: ['harappa', 'dholavira', 'rakhigarhi', 'ganweriwala', 'city', 'cities', 'five', 'india', 'pakistan'],
        npcReply:
          'Our civilization includes five great cities across today’s Pakistan and India: Mohenjo-daro, Harappa, Ganweriwala, Dholavira, and Rakhigarhi—plus over a thousand smaller towns!',
        archaeologistNote: 'Indus sites were politically diverse ("polycentric"), sharing technologies while maintaining regional differences.',
        sourceCitation: 'Green (2017), pp. 207–208, Fig. 1',
      },
      {
        keywords: ['pillar', 'hall', 'granary', 'platform', 'meeting', 'assembly'],
        npcReply:
          'Area L’s Pillared Hall and the ventilated loading platform beside it sit on dedicated foundation platforms high on the Citadel—built for public gatherings and large-scale logistics.',
        archaeologistNote: 'Jansen distinguishes single-building foundation platforms like Area L’s assembly hall from city-wide platforms.',
        sourceCitation: 'Jansen (1993), p. 43',
      },
    ],
    fallbackReply:
      'Wait while I balance this scale! Ask me about the five Indus cities, our precision chert stone weights, or the Pillared Assembly Hall here on the Citadel!',
  },

  {
    id: 'rohan-farmer',
    name: 'Rohan',
    title: 'Indus Agronomist & Village Farmer',
    socialClass: 'Rural Farming Community',
    zoneId: 'indus-farmlands',
    x: 410,
    y: 280,
    avatarStyle: {
      skin: '#AD724E',
      tunic: '#4E7A45',
      shawl: '#E8C57B',
      accent: '#B94E32',
      hair: '#1E1815',
      accessory: 'scarf',
    },
    greeting:
      'Welcome down to the Southern Farmlands, traveler! Mind the muddy furrows—we’re threshing golden wheat for Mohenjo-daro’s kitchens while tending green millet and cotton plots beside the Indus.',
    classPerspective:
      'Rohan speaks for the rural farming communities whose strategic crop choices fed 40,000 urban citizens—and determined how well different regions weathered climate change!',
    choices: [
      {
        id: 'rohan-three-seasons',
        playerPrompt: 'Whoa—what kinds of crops do Indus farmers actually grow out here?',
        npcReply:
          'We don’t just grow one thing—we farm across THREE seasons! In cool winter (Rabi), we harvest high-yield wheat, barley, peas, lentils, chickpeas, and flax. When summer monsoons arrive (Kharif), farmers grow rice, six kinds of drought-hardy millets, mung and black beans, sesame, dates, and cotton for those fine robes you saw in the city! And in the dry summer gap (Zaid), we even grow melons, gourds, almonds, and walnuts!',
        modernReaction: 'Wheat, rice, millets, chickpeas, melons, AND cotton?! Your ancient menu is stacked!',
        archaeologistNote:
          'Jennifer Bates & Jungwoo Choi (2023, Table 2, p. 1491) compile archaeobotanical seed records across Indus sites showing rich three-season cropping: Rabi (winter), Kharif (summer monsoon), and Zaid (summer dry).',
        sourceCitation: 'Bates & Choi (2023), Antiquity 97(396), Table 2, p. 1491',
        unlocksConcept: 'Three-Season Indus Agriculture (Rabi, Kharif & Zaid)',
        artifactPhoto: {
          src: '/images/indus-crops-baskets.jpg',
          alt: 'Harvest baskets of ancient Indus wheat, barley, millets, rice, chickpeas, cotton bolls, dates, and melon',
          caption: 'Three-Season Indus Crops — Winter Rabi grains/pulses, Summer Monsoon Kharif millets/rice/cotton, and Dry-Summer Zaid melons.',
        },
      },
      {
        id: 'rohan-monocrop-choice',
        playerPrompt: 'Why do big cities like Mohenjo-daro and Harappa grow so much wheat and barley compared to small villages?',
        npcReply:
          'Ah, that’s the hardest choice every Indus farmer faces! Giant "cereal cities" like Mohenjo-daro and Harappa have 40,000 hungry mouths to feed—so they demand huge, high-yield winter monocrops of wheat and barley! It produces mountains of grain fast, BUT it puts all your "eggs in one basket." Meanwhile, my cousins in dry Gujarat (at Rojdi and Khirsara) and north-east villages (like Masudpur VII) mix crops using polyculture, intercropping, and maslin—sowing two cereals together so if one fails, the family still eats!',
        modernReaction: 'Whoa—so high-yield monocropping feeds huge cities, while diverse polyculture protects villages when weather gets crazy!',
        archaeologistNote:
          'Bates & Choi (2023) contrast urban "supply-driven" wheat/barley monocultures (80% of 250,000 seeds at Harappa; also dominant at Mohenjo-daro) with flexible village multicropping, intercropping, and maslin in Gujarat and the North-East.',
        sourceCitation: 'Bates & Choi (2023), pp. 1492–1496, Fig. 2',
        unlocksConcept: 'Monocropping vs. Resilient Polyculture',
      },
      {
        id: 'rohan-climate',
        playerPrompt: 'What happens if the monsoon rains suddenly weaken or a long drought hits?',
        npcReply:
          'We call weather like that "unpredictable unpredictability"! If a severe dry spell strikes—like the great aridification your historians call the 4.2kya event—cities locked into wheat-and-barley supply chains get hit hardest and people eventually scatter into smaller villages. Flexible farmers who switch from thirsty barley to hardy summer millets, sorghum, and rice (just like farmers at Khirsara and Kanmer did!) survive the storm. Want to test your own farming strategy against drought and city demand?',
        modernReaction: 'Yes! Let me try balancing city harvests and drought resilience!',
        archaeologistNote:
          'During the Late Harappan phase (c. 1900–1700 BCE) and 4.2kya aridification event, rigid urban cereal supply chains struggled (Mohenjo-daro and Rakhigarhi were eventually abandoned), while flexible farming villages adapted by shifting to diverse kharif millets and multi-season cropping.',
        sourceCitation: 'Bates & Choi (2023), pp. 1490, 1494–1497',
        unlocksConcept: 'Farmer Agency & Climate Resilience (4.2kya Event)',
        triggersMiniGame: 'farming',
      },
    ],
    keywordAnswers: [
      {
        keywords: ['crop', 'food', 'eat', 'wheat', 'barley', 'rice', 'millet', 'cotton', 'melon', 'rabi', 'kharif', 'zaid'],
        npcReply:
          'Indus farmers work three seasons! Rabi (winter): wheat, barley, peas, lentils, chickpeas, flax. Kharif (summer monsoon): rice, foxtail/pearl/sorghum/sawa millets, mung beans, sesame, cotton, dates. Zaid (dry summer): melons, gourds, almonds, and walnuts!',
        archaeologistNote: 'See Bates & Choi (2023), Table 2 (p. 1491) for the complete archaeobotanical crop list.',
        sourceCitation: 'Bates & Choi (2023), p. 1491',
      },
      {
        keywords: ['drought', 'climate', 'rain', 'monsoon', 'collapse', '4.2', 'abandon', 'end', 'decline'],
        npcReply:
          'Climate stress didn’t hit every Indus region the same way! During the Late Harappan dry period (the 4.2kya event), cities dependent on single-crop wheat/barley supply chains struggled, whereas villages in Gujarat and the North-East stayed resilient by mixing drought-hardy millets, pulses, and multi-season crops.',
        archaeologistNote: 'Bates & Choi argue human farming choices and regional diversity shaped resilience rather than a uniform "collapse."',
        sourceCitation: 'Bates & Choi (2023), pp. 1489–1490, 1495–1497',
      },
      {
        keywords: ['monocrop', 'polyculture', 'maslin', 'intercrop', 'yield', 'gujarat', 'rojdi', 'khirsara', 'village'],
        npcReply:
          'Monocropping gives huge short-term yields to feed big cities—putting your "eggs in one basket." Polyculture, sequential cropping, and maslin (sowing two or more cereals together, as at Rojdi) trade peak yield for long-term safety and flexibility!',
        archaeologistNote: 'At Khirsara in Gujarat, farmers shifted from 90% barley in the Early Harappan to 49% in the Harappan to mostly kharif pearl millet, rice, and sorghum in the Late Harappan.',
        sourceCitation: 'Bates & Choi (2023), pp. 1492, 1494–1495',
      },
    ],
    fallbackReply:
      'Brushing chaff off my sleeves—ask me about our three-season crops (Rabi, Kharif, Zaid), why cities grew wheat monocrops while villages used polyculture and maslin, or how farmers survived drought!',
  },
];
