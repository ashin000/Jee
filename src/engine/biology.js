// Each fact pairs a unique term with a distinguishing clue and a short explanation.
// The same bank supports recall, paired reasoning and ordered matching questions.
function chapter(name, strand, aliases, hint, data) {
  const facts = data
    .trim()
    .split('\n')
    .map((line) => {
      const [term, clue, why] = line.trim().split('|')
      return { term, clue, why }
    })
  return { name, strand, hint, facts, aliases: [name.toLowerCase(), ...aliases.split('|')] }
}

export function bioQuestion(t, random, level, index) {
  const first = t.facts[index],
    others = random.shuffle(t.facts.filter((f) => f !== first))
  const [b, c, d] = others
  if (level === 0)
    return {
      text: 'Which term fits this description? ' + first.clue,
      answer: first.term,
      options: random.shuffle([first.term, b.term, c.term, d.term]),
      hint: t.hint,
      steps: [first.why, 'This identifies ' + first.term + '.'],
    }
  const hard = level >= 2
  const clues = hard ? [first, b, c] : [first, b]
  const orders = hard
    ? [
        [first, b, c],
        [b, first, c],
        [first, c, b],
        [c, b, first],
      ]
    : [
        [first, b],
        [b, first],
        [first, c],
        [d, b],
      ]
  const options = orders.map((order) => order.map((f) => f.term).join(' → '))
  return {
    text:
      `Which sequence matches the descriptions in order?\n` +
      clues.map((f, i) => `${i + 1}. ${f.clue}`).join('\n'),
    answer: options[0],
    options: random.shuffle(options),
    hint: t.hint,
    steps: clues.map((f) => f.term + ' — ' + f.why),
  }
}

export const biology = [
  chapter(
    'Cell Biology',
    'Botany',
    'cell|cells|cell structure|cell organelles|cell the unit of life|organelles|mitochondria|nucleus|cell membrane',
    'Separate organelles that make or modify molecules from those that release energy.',
    `
Ribosome|Reads messenger RNA to assemble a polypeptide.|Its two subunits bring together mRNA and transfer RNAs during translation.
Golgi apparatus|Modifies and sorts proteins received from the endoplasmic reticulum.|Its stacked sacs receive cargo on the cis face and dispatch it from the trans face.
Mitochondrion|Contains cristae carrying the respiratory electron transport chain.|Folds of the inner membrane increase the area for oxidative phosphorylation.
Chloroplast|Contains grana and a fluid matrix called the stroma.|Thylakoid stacks capture light while carbon fixation occurs in the stroma.
Lysosome|Contains acid hydrolases for intracellular digestion in animal cells.|Its acidic lumen supports enzymes that break down cellular material.
Nucleolus|Dense nuclear region where ribosomal subunits begin assembling.|It is a major site of ribosomal RNA synthesis and processing.
Smooth ER|Membrane network without attached ribosomes, involved in lipid synthesis.|Its membrane carries enzymes that produce lipids.
Rough ER|Membrane network studded with ribosomes making secretory proteins.|New proteins enter this network as they are translated.
Tonoplast|Membrane separating the plant cell vacuole from the cytosol.|It regulates movement of solutes into and out of the vacuole.
Plasma membrane|Selectively permeable boundary between cytoplasm and the extracellular space.|A lipid bilayer with embedded proteins controls exchange with the surroundings.
`,
  ),
  chapter(
    'Cell Division',
    'Botany',
    'mitosis|meiosis|cell cycle|cell cycle and cell division',
    'Track whether DNA is copied, homologues pair, or sister chromatids move apart.',
    `
G₁ phase|Interval after mitosis and before DNA replication in a cycling cell.|The cell grows and makes proteins before entering the synthesis phase.
S phase|DNA content doubles without changing the chromosome number.|Replication produces sister chromatids that remain joined at their centromeres.
G₂ phase|Interval between completion of DNA synthesis and entry into mitosis.|The cell prepares the proteins and machinery needed for division.
Zygotene|Stage of prophase I when homologous chromosomes begin synapsis.|The synaptonemal complex brings homologues together into bivalents.
Pachytene|Stage of prophase I when crossing over occurs between non-sister chromatids.|Paired homologues exchange corresponding chromosome segments.
Diplotene|Stage of prophase I when chiasmata become clearly visible.|The pairing complex disassembles and homologues remain linked at crossover sites.
Metaphase I|Bivalents line up at the cell equator.|The two homologues of each pair face opposite poles before the first meiotic separation.
Anaphase I|Homologous chromosomes separate while sister chromatids stay joined.|Centromeres remain undivided as one homologue moves to each pole.
Anaphase II|Sister chromatids separate in the second meiotic division.|Centromeres divide as the chromatids move to opposite poles.
Cytokinesis|Physical division of cytoplasm into daughter cells.|Animal cells often form a cleavage furrow while many plant cells form a cell plate.
`,
  ),
  chapter(
    'Plant Kingdom',
    'Botany',
    'plant diversity|bryophytes|pteridophytes|algae|gymnosperms|angiosperms|plant classification',
    'Use vascular tissues, seed coverings and dominant life stages to place the plant.',
    `
Bryophytes|Non-vascular land plants with a dominant gametophyte.|Their sporophyte remains attached to and dependent on the gametophyte.
Pteridophytes|Seedless vascular plants with a dominant sporophyte.|Ferns and their relatives have vascular tissue and disperse by spores.
Gymnosperms|Seed plants whose ovules are exposed on reproductive structures.|Their ovules are not enclosed by an ovary.
Angiosperms|Flowering plants whose seeds develop inside fruits.|Their ovules lie within an ovary that usually develops into a fruit.
Green algae|Algal group typically containing chlorophyll a and b and storing starch.|These pigments and reserves resemble those of land plants.
Brown algae|Algal group with fucoxanthin and reserves of laminarin and mannitol.|Fucoxanthin masks much of the green of chlorophyll and gives a brown appearance.
Red algae|Algal group rich in phycoerythrin that stores floridean starch.|The red accessory pigment helps absorb light in aquatic habitats.
Protonema|Filamentous green stage produced when a typical moss spore germinates.|It develops buds that give rise to leafy moss shoots.
Prothallus|Small, usually independent gametophyte of a typical homosporous fern.|This haploid structure bears the sex organs of the fern.
Heterospory|Production of two distinct spore sizes in the same plant life cycle.|Microspores and megaspores give rise to male and female gametophytes respectively.
`,
  ),
  chapter(
    'Plant Anatomy',
    'Botany',
    'plant tissues|anatomy of flowering plants|xylem|phloem|stomata|morphology of flowering plants',
    'Consider which tissues divide, conduct, store or support.',
    `
Apical meristem|Dividing tissue at shoot and root tips responsible for primary growth.|Its divisions add cells that elongate the plant axis.
Vascular cambium|Lateral meristem that produces secondary xylem and secondary phloem.|It adds wood towards the inside and secondary phloem towards the outside.
Collenchyma|Living support tissue with uneven wall thickening at the corners.|Its flexible walls allow growing organs to bend without breaking.
Sclerenchyma|Support tissue of fibres and sclereids with thick lignified walls.|The mature cells are usually dead and provide mechanical strength.
Aerenchyma|Parenchyma with large air spaces useful in aquatic plants.|Internal spaces aid gas movement and buoyancy.
Xylem|Complex tissue carrying water and minerals from roots towards the shoot.|Its conducting elements include tracheids and vessel elements.
Phloem|Complex tissue that translocates sugars from sources to sinks.|Sieve elements carry assimilates such as sucrose to growing or storage organs.
Guard cells|A pair of specialised epidermal cells controlling a stomatal pore.|Changes in their turgor alter the aperture for gas exchange.
Endodermis|Innermost layer of the root cortex with Casparian strips.|Suberin bands block free movement through cell walls into the stele.
Pericycle|Root tissue just inside the endodermis from which lateral roots originate.|Divisions in this layer initiate new root branches from within the parent root.
`,
  ),
  chapter(
    'Photosynthesis',
    'Botany',
    'photosynthesis in higher plants|light reactions|calvin cycle|c4 plants|chlorophyll|photorespiration',
    'Distinguish light capture, electron transfer and carbon fixation by their location and products.',
    `
Photosystem II|Light-absorbing complex with a P680 reaction centre.|It receives electrons from the splitting of water during oxygenic photosynthesis.
Photosystem I|Light-absorbing complex with a P700 reaction centre.|It passes high-energy electrons to ferredoxin during linear electron flow.
Stroma|Chloroplast compartment containing the enzymes of the Calvin cycle.|This fluid surrounds the thylakoids and is the site of carbon reduction.
Thylakoid lumen|Chloroplast space in which protons accumulate during light-driven electron transport.|A proton gradient across the thylakoid membrane supplies energy for ATP formation.
RuBisCO|Enzyme that can catalyse both carboxylation and oxygenation of RuBP.|The relative availability of CO₂ and O₂ influences its two reactions.
PEP carboxylase|Enzyme responsible for initial bicarbonate fixation in C₄ mesophyll cells.|It combines bicarbonate with phosphoenolpyruvate to form a four-carbon compound.
Oxaloacetate|First stable four-carbon product of initial carbon fixation in C₄ plants.|It forms from PEP and bicarbonate before conversion to other four-carbon acids.
3-phosphoglycerate|First stable three-carbon product of RuBP carboxylation.|The unstable six-carbon product splits into two molecules of this acid.
Cyclic electron flow|Pathway involving PSI that produces ATP without net NADPH or O₂ production.|Electrons return to the transport chain and help build the proton gradient.
Photorespiration|Pathway initiated when RuBisCO reacts with oxygen instead of carbon dioxide.|Processing the resulting phosphoglycolate consumes resources and releases carbon dioxide.
`,
  ),
  chapter(
    'Plant Growth',
    'Botany',
    'plant physiology hormones|plant hormones|plant growth and development|auxin|gibberellin|growth regulators',
    'Look for the signal or growth pattern associated with the plant response.',
    `
Auxin|Growth regulator associated with apical dominance in shoots.|A growing shoot tip influences the suppression of lateral bud growth.
Gibberellin|Growth regulator linked to bolting in rosette plants.|A rapid increase in internode length raises the flowering shoot.
Cytokinin|Growth regulator associated with cell division and delayed leaf senescence.|It promotes cytokinesis and helps maintain leaf metabolism.
Abscisic acid|Hormone that triggers stomatal closure in response to water stress.|It promotes a loss of guard-cell turgor and reduces water loss.
Ethylene|Gaseous growth regulator that promotes ripening of climacteric fruits.|A rise in this gas coordinates softening and other ripening changes.
Photoperiodism|Response to the relative lengths of light and dark periods.|In many species the duration of uninterrupted darkness influences flowering.
Vernalisation|Promotion of flowering by a period of low temperature.|The cold requirement can prevent flowering before winter has passed.
Differentiation|Process by which meristematic cells acquire specialised structures and functions.|Cells change their shape, wall composition and activity to perform specific roles.
Arithmetic growth|Growth pattern in which only one daughter cell continues to divide at each division.|This gives a constant absolute increment per unit time under steady conditions.
Geometric growth|Growth pattern in which both daughter cells continue to divide under ideal conditions.|Repeated doubling produces an exponential increase while resources remain plentiful.
`,
  ),
  chapter(
    'Flowering Plants',
    'Botany',
    'pollination|double fertilisation|double fertilization|sexual reproduction in flowering plants|flower|seed formation|plant reproduction',
    'Track the source of pollen and distinguish the two fusion events in the embryo sac.',
    `
Autogamy|Transfer of pollen from anther to stigma of the same flower.|The pollen and the receptive stigma belong to a single flower.
Geitonogamy|Movement of pollen between different flowers on the same plant.|A pollinating agent may be needed even though both flowers belong to one individual.
Xenogamy|Pollen transfer between flowers on different individuals of the same species.|This brings together genetic material from different plants.
Syngamy|Fusion of a male gamete and the egg to produce a zygote.|Two haploid gametes unite to restore the diploid chromosome number.
Triple fusion|Union of one male gamete with two polar nuclei in a typical angiosperm embryo sac.|The three haploid nuclei contribute to the primary endosperm nucleus.
Synergid|Cell beside the egg with a filiform apparatus that assists pollen tube guidance.|Two of these cells normally lie at the micropylar end of the embryo sac.
Endosperm|Nutritive tissue typically formed from a triploid nucleus after double fertilisation.|It supplies nutrients to the developing embryo.
Micropyle|Small opening in the integuments of an ovule.|The pollen tube enters many angiosperm ovules through this opening.
Pericarp|Fruit wall derived from the ovary wall.|After fertilisation the ovary wall differentiates into the protective fruit layers.
Apomixis|Seed formation without fertilisation.|An embryo develops without the normal fusion of male and female gametes.
`,
  ),
  chapter(
    'Ecology',
    'Botany',
    'ecosystem|ecosystems|food chain|ecological pyramids|organisms and populations|biodiversity|population ecology',
    'Distinguish energy flow from interactions between organisms. Track which species benefit or lose.',
    `
Mutualism|Both species benefit from the association.|The interaction increases the fitness of both partners, as in many pollination systems.
Commensalism|One species benefits while the other is essentially unaffected.|An epiphytic orchid gains support from a tree without taking nutrients from it.
Parasitism|One species lives on or in a host, obtaining resources at its expense.|A tapeworm consumes nutrients in a host and reduces host fitness.
Competition|Interaction in which use of a limited resource reduces its availability to both species.|Each participant fares worse than it would in the absence of the other.
Predation|One organism kills another to obtain food.|Energy moves from prey to predator across feeding levels.
GPP|Total rate at which producers fix energy as organic matter.|Gross primary productivity includes energy subsequently used in plant respiration.
NPP|Rate of plant biomass production remaining after respiratory losses.|Net primary productivity equals gross primary productivity minus plant respiration.
Carrying capacity|Maximum population size sustainably supported by a given environment.|In the logistic model, net population growth approaches zero at this limit.
Standing crop|Living material present at a trophic level at a particular time.|This quantity can be expressed as biomass or numbers per unit area.
Detritus|Dead organic matter including leaf litter and animal remains.|This material forms the starting point of a detritus food chain.
`,
  ),
  chapter(
    'Animal Kingdom',
    'Zoology',
    'animal classification|chordates|invertebrates|non chordates|vertebrates|animal diversity',
    'Use defining structural traits such as pores, jointed appendages or a notochord.',
    `
Porifera|Animals with a canal system lined in part by collar cells.|Choanocytes drive the water current through a sponge.
Cnidaria|Animals bearing specialised stinging cells called cnidocytes.|These cells contain capsules used in prey capture and defence.
Ctenophora|Marine animals with eight external rows of ciliary comb plates.|Fused cilia in the plates propel comb jellies through water.
Platyhelminthes|Dorsoventrally flattened acoelomates with flame cells.|The flatworm body lacks a true body cavity and has protonephridia.
Nematoda|Unsegmented roundworms with a pseudocoel and a complete digestive tract.|Their body cavity is only partly lined by mesoderm.
Annelida|Coelomate worms with metameric segmentation and nephridia.|Earthworms show repeated units along the body axis with excretory tubules.
Arthropoda|Invertebrates with jointed appendages and a chitinous exoskeleton.|The hard covering is divided into articulated segments.
Mollusca|Soft-bodied animals typically possessing a muscular foot, visceral mass and mantle.|The mantle encloses a cavity and often secretes a shell.
Echinodermata|Marine invertebrates with a water vascular system and tube feet.|Hydraulic pressure extends tube feet in sea stars.
Chordata|Animals with a notochord and dorsal hollow nerve cord at some stage.|Both are diagnostic embryonic features even if the notochord is later replaced.
`,
  ),
  chapter(
    'Human Circulation',
    'Zoology',
    'circulation|heart|body fluids and circulation|blood|cardiac cycle|double circulation|circulatory system',
    'Trace blood from the right heart to the lungs and then from the left heart to the body.',
    `
Right atrium|Receives systemic venous blood from the venae cavae.|This chamber passes blood through the tricuspid valve to the right ventricle.
Right ventricle|Pumps blood into the pulmonary trunk.|Its contraction supplies the pulmonary circuit.
Left atrium|Receives oxygenated blood from the pulmonary veins.|Blood enters it on returning from the lungs.
Left ventricle|Thick-walled chamber sending blood into the aorta.|Its myocardium produces the pressure required for systemic circulation.
Tricuspid valve|Prevents backflow from the right ventricle into the right atrium.|Three cusps close when right ventricular pressure rises.
Mitral valve|Two-cusped valve between the left atrium and left ventricle.|Its closure prevents blood returning to the left atrium during systole.
SA node|Normal pacemaker in the wall of the right atrium.|Its spontaneous electrical impulses normally initiate each heartbeat.
AV node|Briefly delays the cardiac impulse before ventricular conduction.|The delay permits atrial contraction to contribute to ventricular filling.
Platelets|Cell fragments that accumulate at a damaged blood vessel.|They form an initial plug and contribute to clotting.
Erythrocytes|Mature human blood cells lacking nuclei and carrying haemoglobin.|These biconcave cells transport most of the oxygen in blood.
`,
  ),
  chapter(
    'Breathing & Gas Exchange',
    'Zoology',
    'breathing|respiratory system|respiration|breathing and exchange of gases|lungs|gas exchange',
    'Separate the airway, the exchange surface, the breathing muscles and the volumes of air.',
    `
Alveoli|Tiny lung sacs whose thin walls form a gas exchange surface.|A large capillary network and short diffusion distance allow rapid exchange.
Trachea|Air passage reinforced by C-shaped cartilage rings before it branches into the bronchi.|The rings help keep the windpipe open.
Epiglottis|Cartilaginous flap helping cover the glottis during swallowing.|It directs swallowed material away from the airway.
Diaphragm|Dome-shaped muscle that flattens during inspiration.|Contraction increases the vertical dimension of the thorax.
Tidal volume|Air inhaled or exhaled during a normal quiet breath.|It measures one ordinary breath without additional effort.
Residual volume|Air remaining in the lungs after maximal forced expiration.|Even full expiration cannot empty the lungs completely.
Vital capacity|Maximum volume exhaled after maximal inspiration.|It includes the tidal volume and both inspiratory and expiratory reserves.
Total lung capacity|Volume in the lungs at the end of maximal inspiration.|It is the sum of vital capacity and residual volume.
Haemoglobin|Iron-containing respiratory pigment that binds oxygen reversibly in red blood cells.|Oxygen attaches to the iron in haem groups.
Bicarbonate|Ionic form in which most carbon dioxide is transported in blood.|Hydration of carbon dioxide followed by dissociation produces this ion.
`,
  ),
  chapter(
    'Excretion',
    'Zoology',
    'kidney|kidneys|nephron|urinary system|excretory products and their elimination|osmoregulation',
    'Follow filtrate from the renal corpuscle through the tubule and distinguish urine collection from filtration.',
    `
Glomerulus|Capillary tuft where blood plasma is filtered into a capsule.|Capillary pressure drives water and small solutes through the filtration barrier.
Bowman’s capsule|Cup-like structure directly receiving the glomerular filtrate.|Its layers surround the capillary tuft at the beginning of a nephron.
Proximal tubule|First convoluted segment where nearly all filtered glucose is normally reclaimed.|Its brush border increases the area for extensive reabsorption.
Descending limb|Water-permeable portion of the nephron loop leading into the medulla.|Water moves into the concentrated surrounding tissue as filtrate descends.
Ascending limb|Portion of the nephron loop that removes salt but is essentially impermeable to water.|Loss of solutes without water makes the filtrate more dilute.
Collecting duct|Passage receiving fluid from multiple nephrons and carrying it towards the renal pelvis.|Its water permeability responds to antidiuretic hormone.
Vasa recta|Hairpin-shaped capillaries alongside the loops of juxtamedullary nephrons.|Countercurrent exchange helps preserve the medullary gradient.
Ureter|Muscular tube carrying urine from a kidney to the bladder.|Waves of contraction propel urine towards storage.
Urinary bladder|Distensible muscular reservoir for urine.|Its wall stretches as urine arrives from the ureters.
Urethra|Passage that carries stored urine to the exterior.|It leads from the bladder out of the body.
`,
  ),
  chapter(
    'Neural & Hormonal Control',
    'Zoology',
    'endocrine system|hormones|nervous system|brain|neuron|neural control and coordination|chemical coordination and integration|endocrine',
    'Separate the roles of brain regions, nerve fibres and chemical messengers.',
    `
Cerebellum|Hindbrain region coordinating posture, balance and precision of movements.|It integrates sensory feedback with motor commands.
Medulla oblongata|Brainstem region containing vital respiratory and cardiovascular centres.|It regulates involuntary functions such as breathing rhythm.
Hypothalamus|Forebrain region linking temperature regulation and control of the pituitary.|It integrates homeostatic signals and releases regulatory hormones.
Dendrite|Typically short branched neuronal projection receiving synaptic input.|Its branches collect signals that influence the cell body.
Axon|Neuronal process carrying action potentials towards its terminals.|Impulses propagate along this process to the output region.
Myelin|Insulating sheath interrupted by nodes of Ranvier.|It enables rapid saltatory conduction along a nerve fibre.
Insulin|Pancreatic beta-cell hormone that lowers elevated blood glucose.|It promotes glucose uptake in muscle and storage as glycogen.
Glucagon|Pancreatic alpha-cell hormone that raises blood glucose.|It stimulates hepatic glucose release, including through glycogen breakdown.
Thyroxine|Iodine-containing thyroid hormone with four iodine atoms.|Also called T4, it helps regulate metabolic activity.
Adrenaline|Adrenal medulla hormone also called epinephrine.|It contributes to the rapid fight-or-flight response.
`,
  ),
  chapter(
    'Human Reproduction',
    'Zoology',
    'reproduction|reproductive system|gametogenesis|menstrual cycle|fertilisation|fertilization|embryology',
    'Identify whether each term names a support cell, developmental stage or event in the reproductive cycle.',
    `
Sertoli cells|Cells in the seminiferous tubules that nourish developing germ cells.|They provide structural and metabolic support during sperm formation.
Leydig cells|Interstitial testicular cells that produce androgens.|They lie between the seminiferous tubules and secrete testosterone.
Acrosome|Cap-like structure of a sperm cell derived from the Golgi apparatus.|It contains enzymes involved in penetration of the egg coverings.
Ovulation|Release of a secondary oocyte from a mature ovarian follicle.|A surge of luteinising hormone precedes follicular rupture.
Corpus luteum|Temporary endocrine structure formed from the ruptured ovarian follicle.|It secretes progesterone to support the uterine lining.
Endometrium|Inner uterine lining that undergoes cyclic changes.|Its functional layer supports implantation and is shed during menstruation.
Zygote|Single diploid cell formed by union of the parental gametes.|The two haploid chromosome sets restore the diploid number.
Morula|Solid embryonic ball typically described at the 8–16 blastomere stage in humans.|Successive cleavage divisions produce a compact cluster of cells.
Blastocyst|Early mammalian embryo with an inner cell mass, trophoblast and fluid cavity.|Differentiation into inner and outer cell groups precedes implantation.
Placenta|Temporary organ formed by foetal and maternal tissues for exchange during pregnancy.|Chorionic villi and uterine tissue enable transfer of nutrients and gases.
`,
  ),
  chapter(
    'Genetics',
    'Zoology',
    'genetic inheritance|heredity|mendel|mendelian genetics|principles of inheritance and variation|inheritance|molecular basis of inheritance|dna',
    'Separate alleles, observable traits, inheritance patterns and crosses used to infer genotypes.',
    `
Allele|Alternative form of a gene at the same locus.|Different versions of a gene can account for variation in a trait.
Genotype|Genetic constitution of an individual at one or more loci.|A symbol pair such as Aa records the alleles carried.
Phenotype|Observable characteristics arising from genetic and environmental influences.|Different combinations of alleles may produce the same visible trait.
Homozygote|Individual with identical alleles at the locus considered.|Both copies carry the same version, as in AA or aa.
Heterozygote|Individual with two different alleles at a locus.|A diploid Aa individual carries one copy of each version.
Test cross|Cross with a homozygous recessive individual to infer an unknown genotype.|Offspring phenotypes can reveal which alleles the other parent transmits.
Codominance|Both alleles are distinctly expressed in a heterozygous phenotype.|AB blood group shows both A and B antigens.
Incomplete dominance|Heterozygote has a phenotype intermediate between the homozygotes.|Pink flowers from red and white snapdragon parents illustrate this pattern.
Segregation|Separation of the two alleles of a gene during gamete formation.|Each gamete normally receives only one member of the allelic pair.
Linkage|Tendency of genes on the same chromosome to be inherited together.|Nearby loci are less likely to be separated by crossing over.
`,
  ),
  chapter(
    'Evolution',
    'Zoology',
    'natural selection|human evolution|genetic drift|hardy weinberg|speciation|evolutionary biology',
    'Distinguish random frequency changes from differential reproductive success and compare origin with function.',
    `
Natural selection|Heritable differences in traits lead to differences in reproductive success.|Variants favouring reproduction in a given environment tend to increase in frequency.
Genetic drift|Random change in allele frequencies through sampling across generations.|Chance fluctuations are particularly strong in small populations.
Founder effect|Frequency shift when a few individuals establish a new population.|The founding group may carry an unrepresentative subset of the original gene pool.
Bottleneck effect|Loss of genetic variation after a drastic reduction in population size.|The survivors may represent only a fraction of previous diversity.
Gene flow|Transfer of alleles between populations through migration and reproduction.|Incoming individuals can introduce alleles to the receiving population.
Homology|Similarity of structures due to shared ancestry despite possible differences in function.|The skeletal plan of a whale flipper and a human arm reflects common descent.
Analogy|Similarity in function of structures that evolved independently.|Bird and insect wings arose from different ancestral structures.
Adaptive radiation|Diversification of a common ancestral lineage into several ecological niches.|The varied beaks of Darwin’s finches illustrate divergence within a lineage.
Speciation|Evolutionary process in which new species arise.|The development of reproductive isolation can allow lineages to diverge.
Hardy–Weinberg equilibrium|Ideal state in which allele and genotype frequencies remain constant across generations.|Under the model, random mating and absence of evolutionary forces preserve frequencies.
`,
  ),
]
