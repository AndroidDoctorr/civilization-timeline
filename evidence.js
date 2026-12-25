// Coordinates are approximate. Date windows control visibility, not occupation duration.
const papers={
dmanisi:'https://pubmed.ncbi.nlm.nih.gov/21646521/',
axe:'https://www.nature.com/articles/nature10372',
fire:'https://doi.org/10.1073/pnas.1117620109',
norfolk:'https://www.nature.com/articles/nature09117',
irhoud:'https://www.nature.com/articles/nature22336',
arabia:'https://www.nature.com/articles/s41559-018-0518-2',
africa:'https://www.nature.com/articles/s41586-021-03244-5',
sahul:'https://www.sciencedirect.com/science/article/pii/S0305440315000588',
america:'https://doi.org/10.1126/sciadv.aat5473',
sands:'https://doi.org/10.1126/science.adh5007',
farm:'https://archeologie.culture.gouv.fr/harsova/en/process-neolithization-europe-near-east-origin',
steppe:'https://www.nature.com/articles/nature14317',
bantu:'https://www.nature.com/articles/s41586-023-06770-6',
taiwan:'https://pmc.ncbi.nlm.nih.gov/articles/PMC3951936/',
lapita:'https://www.nature.com/articles/nature19844',
atlantic:'https://legacy-aws.slavevoyages.org/assessment/estimates',
north:'https://www.loc.gov/classroom-materials/great-migration/'
}
const routes=[
[-1850000,-1700000,'Early dispersal into Eurasia','dmanisi','Tools and fossils in the Caucasus document early humans outside Africa. The line illustrates one possible connection, not a recovered trail.',[[36,5,36,18,35,32,44,41]]],
[-70000,-40000,'Dispersal across Eurasia','africa','Several dispersals contributed to ancestry outside Africa. The branches summarize broad directions. Timing, coastal paths and points of exit remain debated.',[[38,10,36,30,31,39,20,46,7,48],[40,11,49,17,66,24,78,18,92,23,105,17],[92,23,112,31,120,40]]],
[-63000,-43000,'Crossings to Sahul','sahul','Reaching the connected landmass of Australia and New Guinea required sea crossings. The dates of the earliest voyages and the island chains used remain disputed.',[[103,4,116,-3,122,-8,131,-13],[119,0,128,0,136,-3]]],
[-28000,-12000,'Beringia and the Americas','america','Possible pathways across exposed Beringia and down the Pacific margin. Interior travel was also possible at some times. The first arrivals remain debated.',[[147,62,172,66,191,65,208,62,229,52,236,42,245,29,260,18],[-100,18,-80,8,-78,-8,-71,-32]]],
[-7000,-4500,'Farming spreads into Europe','farm','People, seeds and livestock moved through river valleys and across the Mediterranean. Local communities also adopted farming through contact.',[[31,38,24,41,21,45,17,48,10,49],[27,38,18,39,13,38,7,43,-1,39]]],
[-3200,-2300,'Steppe ancestry in Europe','steppe','Ancient DNA links many Corded Ware communities with earlier steppe populations. The arrow summarizes an ancestry shift over generations.',[[41,48,32,49,24,51,13,52]]],
[-3000,1000,'Bantu language expansion','bantu','Many communities moved through central, eastern and southern Africa over millennia. Language, genetic ancestry and material culture did not always travel together.',[[10,6,13,1,18,-5,21,-12],[18,-5,28,-5,34,-11,31,-24]]],
[-2300,-1100,'Austronesian dispersals','taiwan','Language and population histories suggest movements from Taiwan through the Philippines into Island Southeast Asia. Local populations contributed to these histories.',[[121,24,122,16,121,8,115,2],[121,8,126,2,135,-2,149,-5]]],
[-1300,-700,'Lapita voyaging','lapita','Archaeology and ancient DNA document the settlement of Remote Oceania, including Vanuatu and Tonga. The points illustrate island groups, not individual voyages.',[[151,-5,161,-10,168,-16,178,-18,185,-21]]],
[1501,1866,'Forced Atlantic crossings','atlantic','European slave traders forcibly transported millions of African people across the Atlantic. These examples connect broad regions and do not encode traffic volume.',[[12,-8,-10,-11,-38,-13],[-2,5,-31,9,-60,15,-76,18]]],
[1916,1970,'The Great Migration','north','Millions of African Americans left the rural South for cities in the North, Midwest and West. These are examples of a much larger set of journeys.',[[-90,32,-89,38,-88,42],[-84,33,-79,37,-74,41],[-95,31,-109,33,-118,34]]]
]
const sites=[
[-1800000,-1700000,'Dmanisi',44.34,41.33,'dmanisi','Early occupation in the Caucasus dates to roughly 1.85–1.78 million years ago.'],
[-1760000,-1500000,'Kokiselei',35.8,4,'axe','Stone tools from western Turkana document early Acheulean technology.'],
[-1000000,-900000,'Wonderwerk Cave',23.55,-27.85,'fire','Burned bone and ash inside the cave suggest early use of fire.'],
[-800000,-750000,'Happisburgh',1.53,52.82,'norfolk','Stone tools show that early humans lived in northern Europe more than 780,000 years ago.'],
[-315000,-280000,'Jebel Irhoud',-8.87,31.85,'irhoud','Fossils and stone tools document early Homo sapiens in North Africa.'],
[-85000,-80000,'Al Wusta',39.5,27.5,'arabia','A finger bone places Homo sapiens in the interior of Arabia during a wetter climatic phase.'],
[-21000,-18500,'White Sands',-106.2,32.8,'sands','Footprints by a former lake have been dated to about 21,000–23,000 years ago.'],
[-9600,-8200,'Göbekli Tepe',38.92,37.22,'https://whc.unesco.org/en/list/1572/','Communities built monumental stone enclosures during the transition toward farming.'],
[-3400,-2800,'Uruk',45.64,31.32,'https://www.metmuseum.org/essays/uruk-the-first-city','Large-scale building and early writing accompanied urban growth in southern Mesopotamia.'],
[-2600,-2200,'Giza',31.13,29.98,'https://whc.unesco.org/en/list/86/','Royal pyramid complexes rose on the west bank of the Nile.'],
[-2500,-1500,'Mohenjo-daro',68.14,27.33,'https://whc.unesco.org/en/list/138/','Brick architecture, drains and a monumental bath survive from this Indus city.'],
[-2500,-2000,'Stonehenge',-1.83,51.18,'https://www.english-heritage.org.uk/visit/places/stonehenge/things-to-do/stone-circle/stones-of-stonehenge','The stone circle dates to about 2500 BCE.']
]
