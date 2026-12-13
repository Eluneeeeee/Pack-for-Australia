/* Educational feedback, independent of layout. Biosecurity and airline packing guidance; not customs duty advice.
   Sources checked 2026-10-21. Round completion assesses declaration choices, not border admission. */
(() => {
  const daff='https://www.agriculture.gov.au/biosecurity-trade/travelling/bringing-mailing-goods';
  const food='https://www.abf.gov.au/entering-and-leaving-australia/can-you-bring-it-in/categories/food';
  window.PackingLearning={
    passport:{severity:'ok',riskLabel:'OK IN THIS EXERCISE',
      action:'A travel document, not a risk item.',
      message:'No biosecurity declaration is needed for the ordinary passport shown here.',
      explanation:'This exercise assumes a clean personal passport. Keep it accessible for identity checks; those are separate from biosecurity.',source:daff
    },
    shirt:{severity:'ok',riskLabel:'OK IN THIS EXERCISE',
      action:'Keep clothing clean.',
      message:'The shirt in this exercise is clean and has not been used near animals or in rural areas.',
      explanation:'Clothing used in rural areas or near animals must be cleaned and declared. Soil, seeds or other contamination change the situation.',source:daff
    },
    camera:{severity:'info',riskLabel:'FLIGHT TIP — NOT A BIOSECURITY CHECK',
      action:'Spare lithium batteries: cabin only.',
      message:'Protect spare battery terminals. Do not put spares in checked baggage.',
      explanation:'Installed rechargeable batteries up to 100 Wh may travel in the camera; carry-on is recommended. If checked, switch it fully off and protect it. Larger batteries need airline checks. Biosecurity declarations do not cover battery rules.',
      source:'https://www.casa.gov.au/sites/default/files/2025-09/lithium-battery-passenger-checklist-poster.pdf',
      secondarySource:'https://www.casa.gov.au/sites/default/files/2025-09/lithium-battery-passenger-checklist-information-card.pdf'
    },
    apple:{severity:'stop',riskLabel:'! NOT PERMITTED — DO NOT PACK',
      action:'Remove the fresh apple.',declaredAction:'Still not permitted after declaration.',
      message:'Do not bring fresh fruit. Declaring it does not make it admissible.',
      explanation:'Fresh fruit can carry pests and diseases. Remove it before travel. If already carrying it on arrival, declare it or use a biosecurity disposal bin.',
      source:'https://www.abf.gov.au/entering-and-leaving-australia/can-you-bring-it-in'
    },
    crackers:{severity:'check',resolvedByDeclaration:true,riskLabel:'DECLARATION NEEDED',
      declaredAction:'You declared the crackers.',
      declaredMessage:'Correct declaration for this practice round. Actual entry still depends on food conditions.',
      action:'Check the ingredients and conditions.',
      message:'A sealed packet alone does not establish whether food meets the rules.',
      explanation:'For personal-use biscuits, the guidance requires fully cooked, shelf-stable products without meat. Check the ingredients and current guidance; if unsure, declare and ask an officer.',source:daff,secondarySource:food
    },
    peanuts:{severity:'stop',riskLabel:'! NOT PERMITTED — DO NOT PACK',
      action:'Remove the raw peanuts.',declaredAction:'Still not permitted after declaration.',
      message:'The ordinary raw peanuts shown here are not permitted in traveller baggage.',
      explanation:'Declaration does not override the restriction. This example is unprocessed raw peanuts, not an exempt processed product. If already carried, declare them to an officer.',source:'https://www.agriculture.gov.au/biosecurity-trade/pests-diseases-weeds/plant/identify/khapra-beetle/plant-products'
    }
  };
})();
