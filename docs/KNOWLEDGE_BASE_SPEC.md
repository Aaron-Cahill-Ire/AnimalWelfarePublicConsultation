# Knowledge Base Specification

This document defines the structure and content for the knowledge base that powers the Animal Welfare Submission Assistant.

---

## File Location

```
src/data/knowledgeBase.js
```

---

## Type Definitions

```typescript
type KnowledgeBase = {
  meta: {
    consultationEmail: string;
    consultationUrl: string;
    responseFormUrl: string;
    deadline?: string;
  };
  globalChips: {
    exploration: Chip[];
    navigation: Chip[];
  };
  stages: {
    [stageId: string]: StageConfig;
  };
  topics: {
    [topicId: string]: Topic;
  };
};

type StageConfig = {
  id: string;
  welcomeMessage: string;
  defaultChips: Chip[];
};

type Topic = {
  id: string;
  title: string;
  emoji: string;
  summary: string;
  coreAsk: string;
  arguments: Argument[];
  counterarguments: Counterargument[];
  economicViability: EconomicViability;
  topicChips: Chip[];
};

type Argument = {
  id: string;
  label: string;
  summary: string;
  detail: string;
  evidence: string[];
  policyAsk: string;
};

type Counterargument = {
  id: string;
  label: string;
  argument: string;   // The opposing view
  response: string;   // How to address it
};

type EconomicViability = {
  summary: string;
  details: string[];
  keyTakeaway: string;
};

type Chip = {
  id: string;
  label: string;
  intent: string;   // Describes what selecting this chip means
  action?: string;  // Optional: specific action to trigger
};
```

---

## Meta Information

```javascript
meta: {
  consultationEmail: "animalwelfareconsultation@agriculture.gov.ie",
  consultationUrl: "https://www.gov.ie/en/consultation/animal-welfare-strategy-2026-2030/",
  responseFormUrl: "https://www.gov.ie/en/form/animal-welfare-consultation-response/",
  deadline: "2025-03-31"  // If known
}
```

---

## Global Chips

```javascript
globalChips: {
  exploration: [
    { id: "tell_more", label: "Tell me more", intent: "Expand on last point" },
    { id: "evidence", label: "What's the evidence?", intent: "Show supporting data" },
    { id: "opponents", label: "What do opponents say?", intent: "Show counterarguments" },
    { id: "economic", label: "Is this economically viable?", intent: "Discuss feasibility" }
  ],
  navigation: [
    { id: "include", label: "Include this in my submission", intent: "Add to selections" },
    { id: "skip", label: "Skip this", intent: "Move past without including" },
    { id: "next_topic", label: "Next topic", intent: "Move to next selected topic" },
    { id: "back_topics", label: "Back to topics", intent: "Return to topic selection" },
    { id: "generate", label: "I'm ready to generate my draft", intent: "Proceed to draft" }
  ]
}
```

---

## Topic 1: Cattle Export

```javascript
cattle: {
  id: "cattle",
  title: "Cattle Export",
  emoji: "🐄",
  summary: "Ireland exports live cattle across Europe and beyond, including young calves. Animals endure long, stressful journeys that cause suffering. The industry claims economic necessity, but live exports represent only 7% of beef exports by value.",
  coreAsk: "End live export of unweaned calves, implement stricter journey time limits, and ban export of pregnant cattle in late pregnancy.",
  
  arguments: [
    {
      id: "cattle_suffering",
      label: "Live export suffering",
      summary: "Animals experience significant distress during long-distance transport.",
      detail: "Cattle transported for live export endure journeys lasting 20+ hours, often in overcrowded conditions. They experience dehydration, exhaustion, injuries, and psychological stress. Young calves are particularly vulnerable, being separated from their mothers and transported before they're physically mature enough to cope with the journey.",
      evidence: [
        "EU Food Safety Authority reports document welfare compromises during long transport",
        "Mortality rates increase significantly on journeys over 8 hours",
        "Temperature extremes in transport vehicles cause additional suffering",
        "Calves as young as 14 days are legally exportable"
      ],
      policyAsk: "Reduce maximum journey times to 8 hours and ban export of calves under 6 months."
    },
    {
      id: "cattle_calf_age",
      label: "Calf export age limits",
      summary: "Calves are exported at just 14 days old, far too young to cope with transport.",
      detail: "Current EU rules allow calves to be exported at just 14 days of age. At this age, calves are still dependent on their mothers' milk, have undeveloped immune systems, and are physically unable to regulate their body temperature effectively. Many countries have already raised this limit - Ireland should lead, not lag.",
      evidence: [
        "14-day-old calves cannot thermoregulate effectively",
        "Immune systems are undeveloped until 4-6 weeks",
        "Scientific consensus recommends minimum 35 days before transport",
        "Countries like Germany have pushed for higher EU minimums"
      ],
      policyAsk: "Raise the minimum export age for calves to 35 days, with a roadmap to 8 weeks."
    },
    {
      id: "cattle_pregnant",
      label: "Pregnant cattle transport",
      summary: "Pregnant cattle are exported despite the obvious welfare risks.",
      detail: "Pregnant cattle, sometimes in advanced stages of pregnancy, are exported for slaughter or further fattening. This causes extreme stress and welfare risks to both the cow and unborn calf. Some animals give birth during transport or at destination slaughterhouses.",
      evidence: [
        "Cows in the last trimester face heightened stress impacts",
        "Birth during transport is documented in EU reports",
        "Multiple EU countries have banned late-pregnancy transport"
      ],
      policyAsk: "Ban export of cattle in the final third of pregnancy."
    },
    {
      id: "cattle_economics",
      label: "Economic arguments",
      summary: "Live exports are economically marginal - only 7% of beef export value.",
      detail: "The live export industry argues it's essential for Irish farming, but the numbers tell a different story. Live cattle exports represent only 7% of total beef export value. The alternative - processing in Ireland - would create jobs and add more value domestically. The industry is already in decline.",
      evidence: [
        "Live exports = 7% of beef export value",
        "Processing in Ireland creates 2-3x more jobs per animal",
        "Domestic processing adds value to Irish economy",
        "Export routes increasingly restricted by receiving countries"
      ],
      policyAsk: "Invest in domestic processing capacity and phase out live export dependency."
    }
  ],
  
  counterarguments: [
    {
      id: "cattle_counter_farmer",
      label: "Farmers need export income",
      argument: "Live exports provide essential income for Irish farmers, especially for male dairy calves that have no domestic market.",
      response: "While income is important, live export is only 7% of beef export value. Investment in domestic calf-to-beef programmes, higher-value processing, and market development would provide better returns. Some farmers are already transitioning successfully."
    },
    {
      id: "cattle_counter_jobs",
      label: "Export jobs would be lost",
      argument: "Banning live export would destroy jobs in transport, ports, and related industries.",
      response: "Domestic processing creates more jobs per animal than export. The transition should be managed with support for affected workers, but the net employment effect could be positive."
    }
  ],
  
  economicViability: {
    summary: "Transitioning from live export to domestic processing is economically viable and potentially beneficial.",
    details: [
      "Live export represents declining portion of industry",
      "Domestic processing creates higher-value products",
      "Investment in processing facilities would create jobs",
      "EU direction is toward reduced live transport"
    ],
    keyTakeaway: "The economics favour domestic processing - the transition is about political will, not economic necessity."
  },
  
  topicChips: [
    { id: "cattle_suffering", label: "Live export suffering", intent: "Explore transport welfare" },
    { id: "cattle_calf_age", label: "Calf export age limits", intent: "Explore age restrictions" },
    { id: "cattle_pregnant", label: "Pregnant cattle transport", intent: "Explore pregnancy issues" },
    { id: "cattle_economics", label: "Economic arguments", intent: "Explore the economics" }
  ]
}
```

---

## Topic 2: Pig Welfare

```javascript
pigs: {
  id: "pigs",
  title: "Pig Welfare",
  emoji: "🐷",
  summary: "Irish pig farming is predominantly intensive, with most pigs spending their lives indoors in confined conditions. Key issues include routine tail docking (99% rate), prolonged confinement of sows, and the use of CO2 stunning which causes distress.",
  coreAsk: "End routine tail docking, phase out farrowing crates, mandate enrichment materials, and transition to more humane stunning methods.",
  
  arguments: [
    {
      id: "pigs_tail_docking",
      label: "Tail docking",
      summary: "99% of Irish pigs have their tails cut off without pain relief, violating EU rules.",
      detail: "EU law prohibits routine tail docking - it should only be done as a last resort after environmental improvements have been tried. Yet 99% of Irish pigs are docked. This is because the barren, crowded conditions cause stress-induced tail biting. Rather than improving conditions, the industry mutilates the pigs.",
      evidence: [
        "EU Directive 2008/120/EC prohibits routine tail docking",
        "Ireland's 99% docking rate indicates systemic non-compliance",
        "Tail docking causes acute and chronic pain",
        "Countries like Sweden and Finland have near-zero docking rates with proper enrichment"
      ],
      policyAsk: "Enforce the existing EU ban on routine tail docking, with investment in enrichment and housing improvements."
    },
    {
      id: "pigs_farrowing",
      label: "Sow stalls & farrowing crates",
      summary: "Mother pigs are confined in crates so small they cannot turn around.",
      detail: "Sows spend weeks in farrowing crates where they cannot turn around, walk, or interact with their piglets naturally. This causes physical ailments (weakened bones, pressure sores) and severe psychological distress. Pigs are intelligent, social animals who suffer greatly in such confinement.",
      evidence: [
        "Farrowing crates typically measure 2m x 0.6m",
        "Sows spend 4-5 weeks per litter in crates",
        "Physical health impacts include muscle wastage and bone weakness",
        "Free-farrowing systems exist and are used in other countries"
      ],
      policyAsk: "Phase out farrowing crates by 2030, with support for farmers to transition to free-farrowing systems."
    },
    {
      id: "pigs_co2",
      label: "CO2 stunning",
      summary: "CO2 stunning causes pigs to experience severe distress before unconsciousness.",
      detail: "Most Irish pigs are stunned using high-concentration CO2 gas before slaughter. Research shows this causes significant aversion - pigs panic, hyperventilate, and attempt to escape. The gas is painful to breathe and consciousness can last 30+ seconds. Alternatives exist but are less 'efficient'.",
      evidence: [
        "CO2 causes respiratory distress before unconsciousness",
        "Time to unconsciousness: 30-60 seconds",
        "Pigs show strong aversion behaviour (panic, escape attempts)",
        "Low atmospheric pressure stunning (LAPS) is a viable alternative"
      ],
      policyAsk: "Mandate transition to low atmospheric pressure stunning or other humane alternatives by 2028."
    },
    {
      id: "pigs_conditions",
      label: "Living conditions",
      summary: "Most pigs live in barren, overcrowded indoor facilities with no enrichment.",
      detail: "The vast majority of Irish pigs never go outdoors, see natural light, or experience natural behaviours like rooting and foraging. They live on bare concrete or slatted floors with no bedding or enrichment materials. This causes chronic stress and abnormal behaviours.",
      evidence: [
        "Minimum EU space requirements are just 0.65m² per finishing pig",
        "Enrichment is legally required but poorly enforced",
        "Less than 1% of Irish pigs are free-range",
        "Natural pig behaviour is severely frustrated in intensive systems"
      ],
      policyAsk: "Increase minimum space requirements by 50%, mandate bedding/enrichment, and incentivise outdoor and free-range systems."
    }
  ],
  
  counterarguments: [
    {
      id: "pigs_counter_cost",
      label: "Higher welfare = higher costs",
      argument: "Improving welfare would make Irish pig farming uncompetitive, leading to job losses and imports from countries with worse standards.",
      response: "Consumer surveys show willingness to pay more for higher welfare. Premium markets exist. EU-wide standards are rising, levelling the playing field. And if we import cruelty, we're just outsourcing suffering."
    },
    {
      id: "pigs_counter_efficiency",
      label: "Intensive farming feeds more people",
      argument: "Intensive systems are more efficient and necessary to meet demand affordably.",
      response: "Efficiency arguments ignore the hidden costs: environmental damage, antibiotic resistance, and animal suffering. A modest reduction in production with better welfare may be the ethical and sustainable choice."
    }
  ],
  
  economicViability: {
    summary: "Transitioning to higher-welfare pig farming is challenging but achievable with support.",
    details: [
      "Initial investment needed for housing upgrades",
      "Premium markets can offset higher production costs",
      "EU direction is toward higher standards (see End the Cage Age)",
      "Consumer demand for higher welfare is growing"
    ],
    keyTakeaway: "The transition requires investment but positions Irish pork for higher-value markets. Doing nothing risks future non-compliance penalties."
  },
  
  topicChips: [
    { id: "pigs_tail_docking", label: "Tail docking (99% rate)", intent: "Explore docking issue" },
    { id: "pigs_farrowing", label: "Sow stalls & farrowing crates", intent: "Explore confinement" },
    { id: "pigs_co2", label: "CO2 stunning", intent: "Explore slaughter methods" },
    { id: "pigs_conditions", label: "Living conditions", intent: "Explore housing" }
  ]
}
```

---

## Topic 3: Poultry Welfare

```javascript
poultry: {
  id: "poultry",
  title: "Poultry Welfare",
  emoji: "🐔",
  summary: "Ireland slaughters over 100 million chickens and turkeys annually. Major concerns include battery cage systems for egg-laying hens, rapid-growth broiler breeds that suffer health problems, and misleading 'free-range' labelling.",
  coreAsk: "End caged hen systems, address broiler breed welfare, strengthen free-range standards, and improve turkey welfare.",
  
  arguments: [
    {
      id: "poultry_cages",
      label: "Battery cages",
      summary: "1.5 million hens live in 'enriched' cages with barely more than an A4 page of space.",
      detail: "While traditional battery cages were banned in the EU, 'enriched' colony cages are still legal and widely used. Each hen has about 750cm² of space - barely more than an A4 sheet of paper. They cannot spread their wings, dust bathe naturally, or perch properly. This is legal cruelty.",
      evidence: [
        "1.5 million Irish hens in caged systems",
        "750cm² per hen in enriched cages",
        "Hens cannot perform natural behaviours",
        "Multiple EU countries have pledged to end caged systems"
      ],
      policyAsk: "Commit to ending all caged hen systems by 2027, with support for farmers to transition."
    },
    {
      id: "poultry_broilers",
      label: "Broiler conditions",
      summary: "Fast-growing breeds suffer painful health problems; over 100 million slaughtered annually.",
      detail: "Broiler chickens have been bred to grow so fast that their bodies cannot cope. They reach slaughter weight in just 5-6 weeks, often suffering painful leg disorders, heart failure, and respiratory problems. They live in cramped sheds with 20+ birds per square metre.",
      evidence: [
        "Modern broilers reach slaughter weight in 35-42 days",
        "Up to 30% suffer painful leg disorders",
        "Heart failure rates elevated due to rapid growth",
        "Stocking densities of 33-42 kg/m² are standard"
      ],
      policyAsk: "Mandate slower-growing breeds, reduce stocking densities, and improve environmental enrichment."
    },
    {
      id: "poultry_freerange",
      label: "Free-range standards",
      summary: "Free-range labels can be misleading - standards vary widely and enforcement is weak.",
      detail: "Many consumers choose 'free-range' eggs and chicken believing the animals had good lives. In reality, free-range standards can still involve tens of thousands of birds in a single shed with limited outdoor access. Some birds never go outside despite the label.",
      evidence: [
        "Free-range flocks can contain 16,000+ hens per shed",
        "Outdoor access may be limited or unused",
        "Consumer understanding differs from reality",
        "Organic and pasture-raised offer higher welfare"
      ],
      policyAsk: "Strengthen free-range standards, cap flock sizes, and improve labelling transparency."
    },
    {
      id: "poultry_turkey",
      label: "Turkey welfare",
      summary: "Turkeys face similar intensive conditions to chickens, often overlooked.",
      detail: "Commercial turkeys are intensively farmed with issues parallel to broilers: rapid growth causing health problems, overcrowding, and limited enrichment. They receive less attention than chickens but experience similar suffering.",
      evidence: [
        "Turkeys bred for rapid growth suffer similar health issues",
        "Beak trimming is routine to prevent pecking injuries",
        "Intensive stocking causes stress and aggression",
        "Welfare standards lag behind even chicken standards"
      ],
      policyAsk: "Include turkeys explicitly in welfare improvements, with species-specific standards."
    }
  ],
  
  counterarguments: [
    {
      id: "poultry_counter_eggs",
      label: "Cage-free eggs cost more",
      argument: "Ending cages would increase egg prices, hitting low-income consumers hardest.",
      response: "The price difference is typically 30-50 cents per dozen - affordable for most. Food poverty is a real issue, but the solution is income support, not legalised cruelty. Many retailers have already committed to cage-free."
    },
    {
      id: "poultry_counter_disease",
      label: "Free-range increases disease risk",
      argument: "Outdoor access increases exposure to avian flu and other diseases.",
      response: "Biosecurity can be maintained with proper protocols. Many free-range farms manage this successfully. The solution is better biosecurity, not permanent confinement."
    }
  ],
  
  economicViability: {
    summary: "Cage-free transition is well underway globally, making Irish transition increasingly feasible.",
    details: [
      "Major retailers and food companies have cage-free pledges",
      "Consumer willingness to pay premium is established",
      "EU movement toward cage bans creates regulatory pressure",
      "Investment in barn and free-range systems is increasing"
    ],
    keyTakeaway: "The cage-free transition is happening regardless - Ireland should lead rather than be forced to catch up."
  },
  
  topicChips: [
    { id: "poultry_cages", label: "Battery cages (1.5m hens)", intent: "Explore caged systems" },
    { id: "poultry_broilers", label: "Broiler chicken conditions", intent: "Explore meat chicken welfare" },
    { id: "poultry_freerange", label: "Free-range labelling", intent: "Explore labelling issues" },
    { id: "poultry_turkey", label: "Turkey welfare", intent: "Explore turkey issues" }
  ]
}
```

---

## Topic 4: Sheep Welfare

```javascript
sheep: {
  id: "sheep",
  title: "Sheep Welfare",
  emoji: "🐑",
  summary: "While sheep welfare issues are fewer than other species due to more extensive farming, one significant concern is routine tail docking performed without anaesthesia.",
  coreAsk: "Mandate pain relief for tail docking and promote best-practice husbandry.",
  
  arguments: [
    {
      id: "sheep_docking",
      label: "Tail docking without anaesthesia",
      summary: "Lambs have their tails removed without pain relief, causing significant suffering.",
      detail: "Tail docking is performed on lambs to prevent flystrike and for hygiene. However, it's typically done without anaesthesia or pain relief. Research shows lambs experience significant acute pain during the procedure and ongoing discomfort during healing.",
      evidence: [
        "Tail docking causes acute pain responses in lambs",
        "Pain behaviours persist for hours to days",
        "Local anaesthesia is available and effective",
        "Some breeds require docking less than others"
      ],
      policyAsk: "Mandate the use of pain relief for all tail docking procedures."
    }
  ],
  
  counterarguments: [
    {
      id: "sheep_counter_practical",
      label: "Pain relief is impractical at scale",
      argument: "Applying anaesthesia to hundreds of lambs during docking is too time-consuming and costly.",
      response: "Long-acting pain relief options exist that are practical to administer. The cost per animal is modest. Many countries require it. The suffering caused by not providing relief is significant."
    }
  ],
  
  economicViability: {
    summary: "Mandating pain relief is economically feasible with modest cost increases.",
    details: [
      "Pain relief medications cost €0.50-2 per animal",
      "Application time is minimal with injectable options",
      "Already standard practice in some countries",
      "No competitive disadvantage if applied nationally"
    ],
    keyTakeaway: "This is a simple, affordable improvement with clear welfare benefits."
  },
  
  topicChips: [
    { id: "sheep_docking", label: "Tail docking pain relief", intent: "Explore docking issues" }
  ]
}
```

---

## Topic 5: Marine Welfare

```javascript
marine: {
  id: "marine",
  title: "Marine/Fish Welfare",
  emoji: "🐟",
  summary: "Farmed fish are often overlooked in welfare discussions despite being sentient and farmed in large numbers. Key issues include high stocking densities and lack of humane handling and slaughter standards.",
  coreAsk: "Establish fish welfare standards addressing stocking density, handling, and humane slaughter.",
  
  arguments: [
    {
      id: "marine_density",
      label: "Stocking density",
      summary: "Fish farms pack too many fish into too little space, causing stress and disease.",
      detail: "Salmon and other farmed fish are kept at high densities that compromise welfare. Crowding causes chronic stress, increases aggression and injury, and facilitates disease transmission. Fish welfare is often neglected because they're seen as 'less sentient' - but the science says otherwise.",
      evidence: [
        "Standard stocking densities can exceed 20kg/m³",
        "Higher densities correlate with disease outbreaks",
        "Fish show stress responses similar to other vertebrates",
        "RSPCA Assured standards recommend lower densities"
      ],
      policyAsk: "Establish science-based maximum stocking densities for all farmed fish species."
    },
    {
      id: "marine_handling",
      label: "Humane handling & transport",
      summary: "Fish are often handled roughly and transported without adequate welfare protections.",
      detail: "Fish are handled multiple times during their lives - grading, treatment, transport, slaughter. Each handling event can cause stress, injury, and mortality. Unlike land animals, fish lack specific transport welfare regulations.",
      evidence: [
        "Handling causes scale loss, fin damage, and stress",
        "Transport water quality often deteriorates",
        "No EU-specific transport regulations for fish",
        "Best practices exist but aren't mandated"
      ],
      policyAsk: "Establish mandatory welfare standards for fish handling and transport."
    }
  ],
  
  counterarguments: [
    {
      id: "marine_counter_sentience",
      label: "Fish don't feel pain like mammals",
      argument: "Fish have simpler nervous systems and may not experience suffering in the same way.",
      response: "Scientific consensus now recognises fish sentience. They show pain avoidance, stress responses, and learning that indicates suffering. The precautionary principle requires we protect them."
    }
  ],
  
  economicViability: {
    summary: "Improving fish welfare is compatible with industry viability.",
    details: [
      "Lower densities can reduce disease costs",
      "Better handling reduces mortality",
      "Premium markets value welfare credentials",
      "Standards alignment with UK/EU direction"
    ],
    keyTakeaway: "Fish welfare improvements can benefit both animals and industry through reduced disease and mortality."
  },
  
  topicChips: [
    { id: "marine_density", label: "Stocking density", intent: "Explore crowding issues" },
    { id: "marine_handling", label: "Handling & transport", intent: "Explore handling welfare" }
  ]
}
```

---

## Topic 6: General Issues

```javascript
general: {
  id: "general",
  title: "General Issues",
  emoji: "📋",
  summary: "Beyond specific species, there are systemic issues with how Ireland approaches animal welfare: weak enforcement of existing laws, failure to implement previous strategy commitments, and misalignment with public opinion.",
  coreAsk: "Strengthen enforcement, establish accountability mechanisms, align policy with EU direction, and respond to public opinion.",
  
  arguments: [
    {
      id: "general_accountability",
      label: "Government accountability",
      summary: "The 2021 Animal Welfare Strategy had little impact - we need accountability mechanisms.",
      detail: "Ireland's 2021 Animal Welfare Strategy contained good intentions but limited concrete outcomes. Without clear targets, timelines, and accountability mechanisms, the 2026-2030 strategy risks the same fate. We need measurable commitments and regular public reporting.",
      evidence: [
        "2021 strategy lacked specific targets",
        "No public reporting on strategy implementation",
        "Enforcement resources remain inadequate",
        "Gap between policy statements and practice"
      ],
      policyAsk: "Include measurable targets, annual public reporting, and independent oversight in the new strategy."
    },
    {
      id: "general_eu_compliance",
      label: "EU compliance gaps",
      summary: "Ireland fails to properly enforce existing EU animal welfare laws.",
      detail: "Multiple EU animal welfare laws are not properly enforced in Ireland. The tail docking ban is ignored (99% compliance failure). Transport regulations are weakly enforced. This creates unfair competition for compliant producers and perpetuates suffering.",
      evidence: [
        "99% tail docking rate despite EU ban on routine docking",
        "Live export inspections find consistent violations",
        "Enrichment requirements not enforced for pigs",
        "EU infringement proceedings possible"
      ],
      policyAsk: "Prioritise enforcement of existing EU welfare laws and close compliance gaps."
    },
    {
      id: "general_public_opinion",
      label: "Public opinion disconnect",
      summary: "81% of Irish people support better farm animal welfare - policy should reflect this.",
      detail: "Eurobarometer surveys consistently show strong public support for animal welfare. Yet policy continues to prioritise industry interests over public values. Democratic governments should respond to public opinion, not just industry lobbying.",
      evidence: [
        "81% of EU citizens want better farm animal welfare (Eurobarometer)",
        "Majority support for ending cage systems",
        "Public willingness to pay more for higher welfare",
        "Animal welfare consistently ranks high in consumer concerns"
      ],
      policyAsk: "Align the strategy with public values and include public consultation in ongoing implementation."
    }
  ],
  
  counterarguments: [
    {
      id: "general_counter_industry",
      label: "Industry knows best",
      argument: "Farmers and industry understand animal husbandry better than activists or the public.",
      response: "Industry expertise is valuable, but it's not the only perspective. Independent science, veterinary opinion, and democratic values all have a role. Good welfare is often also good husbandry - the goals can align."
    },
    {
      id: "general_counter_jobs",
      label: "Welfare regulations threaten rural jobs",
      argument: "Tighter regulations could make Irish farming uncompetitive and destroy rural employment.",
      response: "Responsible transitions with support can protect jobs while improving welfare. Racing to the bottom on standards isn't a sustainable strategy. Higher-value, higher-welfare products can be more profitable."
    }
  ],
  
  economicViability: {
    summary: "Better governance and enforcement costs little and protects legitimate producers.",
    details: [
      "Enforcement primarily requires political will",
      "Compliance levels the playing field for good producers",
      "Public trust supports industry long-term",
      "Avoiding EU infringement saves costs"
    ],
    keyTakeaway: "Good governance is about priorities, not primarily about money."
  },
  
  topicChips: [
    { id: "general_accountability", label: "Government accountability", intent: "Explore accountability" },
    { id: "general_eu_compliance", label: "EU compliance gaps", intent: "Explore enforcement" },
    { id: "general_public_opinion", label: "Public opinion (81% support)", intent: "Explore public views" }
  ]
}
```

---

## Complete Export Structure

```javascript
// src/data/knowledgeBase.js

export const knowledgeBase = {
  meta: { ... },
  globalChips: { ... },
  stages: {
    opening: { ... },
    topic_selection: { ... },
    topic_exploration: { ... },
    personal_details: { ... },
    draft_generation: { ... },
    draft_review: { ... }
  },
  topics: {
    cattle: { ... },
    pigs: { ... },
    poultry: { ... },
    sheep: { ... },
    marine: { ... },
    general: { ... }
  }
};

export default knowledgeBase;
```


