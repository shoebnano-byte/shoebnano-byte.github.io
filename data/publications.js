// Complete CV dataset transcribed directly from Dr. Mohd Shoeb's 13-page CV PDF
// Total: 82 SCI-indexed publications (2013–2026), 13 conferences/seminars, peer-review journals

const PUBLICATIONS = [
  {
    date: "01/2026", year: 2026, featured: true, topic: "pfas", role: "equal",
    title: "Coordination-engineered MOFs for PFAS “forever chemicals” remediation: From molecular recognition to capture-to-destruction architectures",
    journal: "Coordination Chemistry Reviews",
    authors: "Fouzia Mashkoor, Mohd Shoeb#, Rushda Mashkoor, Abul Kalam, Changyoon Jeong",
    note: "Equal Contribution"
  },
  {
    date: "01/2026", year: 2026, featured: true, topic: "supercap", role: "first",
    title: "Synergistic effect of bio-inorganic interface engineering and redox-active components in chitosan-Ag2MoO4-AgBr/RGO nanocomposite for high-performance supercapacitor devices",
    journal: "International Journal of Biological Macromolecules",
    authors: "Mohd Shoeb, Fouzia Mashkoor, Sayed Mohammed Adnan, Nasir A Siddiqui, Changyoon Jeong"
  },
  {
    date: "12/2025", year: 2025, featured: true, topic: "supercap", role: "first",
    title: "Temperature-driven electrochemical supercapacitor performance of CNT interwoven MnᵧV(3-ᵧ)Se4 nanostructured for symmetric supercapacitor device and their charge storage mechanism",
    journal: "Journal of Alloys and Compounds",
    authors: "Mohd Shoeb, Fouzia Mashkoor, Changyoon Jeong"
  },
  {
    date: "11/2025", year: 2025, featured: false, topic: "remediation", role: "first",
    title: "Dual functional halloysite carbon Nanotube polypyrrole nanocomposite for efficient adsorptive desulfurization and supercapacitor applications",
    journal: "Journal of Industrial and Engineering Chemistry",
    authors: "Mohd Shoeb, Fouzia Mashkoor, Sayed Mohammed Adnan, Jahangeer Ahmed, Changyoon Jeong"
  },
  {
    date: "11/2025", year: 2025, featured: true, topic: "remediation", role: "equal",
    title: "Sustainable repurposing of CNT decorated oxygen-deficient perovskite LaNi0.5Co0.5O3-γ for antimony removal and reuse of the spent adsorbent in high-performance supercapacitor devices",
    journal: "Environmental Research",
    authors: "M Shoeb#, F Mashkoor, N Alhokbany, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "10/2025", year: 2025, featured: true, topic: "supercap", role: "equal",
    title: "Beyond Materials: The Interface as a Design Paradigm in Structural Supercapacitors",
    journal: "ACS Langmuir",
    authors: "Fouzia Mashkoor, Mohd Shoeb#, Byeong-Joo Kim, Dongwook Kim, Changyoon Jeong",
    note: "Equal Contribution"
  },
  {
    date: "10/2025", year: 2025, featured: true, topic: "remediation", role: "equal",
    title: "Molecular-level insight into CNT-decorated La2Mo4O15 nanocomposites for antimony adsorption from aqueous media: Machine learning simulation, interfacial behavior, and recyclability in supercapacitor electrolytic environments",
    journal: "Surfaces and Interfaces",
    authors: "Fouzia Mashkoor, Mohd Shoeb#, Sayed Mohammed Adnan, Javed Alam Khan, Mohammed Ashraf Gondal, Changyoon Jeong",
    note: "Equal Contribution"
  },
  {
    date: "10/2025", year: 2025, featured: true, topic: "supercap", role: "first",
    title: "Effect of graphene optimization on Ni(OH)2/V3S4 nanocomposites for enhanced charge transport and high-performance structural supercapacitors fabricated via vacuum-assisted resin transfer molding (VARTM) using woven carbon fiber",
    journal: "Chemical Engineering Journal",
    authors: "Mohd Shoeb, Fouzia Mashkoor, Shushuai Zhu, Hongjun Jeong, Changyoon Jeong"
  },
  {
    date: "10/2025", year: 2025, featured: false, topic: "supercap", role: "first",
    title: "Three-dimensionally networked RGO-MoO3-MoS2/polyindole nanocomposite on woven carbon fiber for supercapacitor device and their improved charge storage mechanism",
    journal: "Journal of Energy Storage",
    authors: "Mohd Shoeb, Fouzia Mashkoor, Javed Alam Khan, Mohammed Ashraf Gondal, Byeong-Joo Kim, Changyoon Jeong"
  },
  {
    date: "09/2025", year: 2025, featured: false, topic: "remediation", role: "equal",
    title: "Biomacromolecular engineering of redox-active chitosan–polypyrrole–clay hybrid materials for machine learning-assisted desulfurization and supercapacitor application",
    journal: "International Journal of Biological Macromolecules",
    authors: "F Mashkoor, M Shoeb#, S M Adnan, J Ahmed, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "08/2025", year: 2025, featured: false, topic: "other", role: "corresponding",
    title: "Ingestion and insecticidal effects of cetylpyridinium chloride functionalized carbon nanotubes on Spodoptera litura: oxidative stress, metabolic disruptions, and reproductive toxicity",
    journal: "RSC Environmental Science: Nano",
    authors: "M Jameel, F Mashkoor, M Amir, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "08/2025", year: 2025, featured: false, topic: "supercap", role: "equal",
    title: "Exploring the integration of CNT interwoven VY-MOF nanostructured for enhanced electrochemical performance supercapacitor device and their charge storage mechanism",
    journal: "Journal of Energy Storage",
    authors: "M.N. Khan, M. Shoeb#, F. Mashkoor, K.-J. Kim, M.-S. Kang, J. Yu, H.S. Bae, I.-s. Jang, C. Jeong",
    note: "Equal Contribution"
  },
  {
    date: "06/2025", year: 2025, featured: true, topic: "supercap", role: "equal",
    title: "Effect of MXene on Co3O4–LaVO4 nanocomposites for synergistic charge transport enhancement and high-performance VARTM assisted solid-state supercapacitor devices using woven carbon fiber",
    journal: "RSC Journal of Materials Chemistry A",
    authors: "F Mashkoor, M Shoeb#, S Zhu, H Jeong, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "06/2025", year: 2025, featured: true, topic: "pfas", role: "equal",
    title: "Selective Electrochemical Detection of Perfluorooctanoic Acid (PFOA) using CNT-anchored SnO2-WO3 Nanocomposites based Sensor for Real Time Analysis",
    journal: "Journal of Environmental Chemical Engineering",
    authors: "F. Mashkoor, M. Shoeb#, J. Yoon, C. Jeong",
    note: "Equal Contribution"
  },
  {
    date: "04/2025", year: 2025, featured: false, topic: "pfas", role: "equal",
    title: "Mechanistic insights into high-performance and selective Cd(II) detection using Ag2WO4 nanoparticle-based electrochemical sensors for real-world applications",
    journal: "Materials Chemistry and Physics",
    authors: "F. Mashkoor, M. Shoeb#, S. Zhu, J. Ahmed, C. Jeong",
    note: "Equal Contribution"
  },
  {
    date: "04/2025", year: 2025, featured: false, topic: "supercap", role: "equal",
    title: "Synergistic effect of heterointerface engineering coupled with oxygen vacancies enriched Ag2O-WO2.8-SnO2 anchored carbon nanotubes nanocomposite for high-performance supercapacitor devices and their charge storage mechanism",
    journal: "Surfaces and Interfaces",
    authors: "F Mashkoor, M Shoeb#, S Zhu, J Ahmed, SM Noh, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "03/2025", year: 2025, featured: false, topic: "supercap", role: "corresponding",
    title: "Morus alba-mediated defect-rich Fe-doped V2O5 nanoparticles on woven carbon fiber for high-performance supercapacitor with enhanced charge storage mechanism",
    journal: "Journal of Alloys and Compounds",
    authors: "SA Ahmad, F Mashkoor, MA Ansari, AA Alothman, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "02/2025", year: 2025, featured: false, topic: "remediation", role: "first",
    title: "Waste to energy strategy: Graphene-supported Au-Ag2O polyIndole nanocomposites for antimony adsorption and their sequential utilization in supercapacitors device",
    journal: "Separation and Purification Technology",
    authors: "M Shoeb, F Mashkoor, MN Khan, BJ Kim, C Jeong"
  },
  {
    date: "01/2025", year: 2025, featured: false, topic: "supercap", role: "corresponding",
    title: "Fusarium oxysporum mediated synthesis of nitrogen-doped carbon supported platinum nanoparticles for supercapacitor device and dielectric applications",
    journal: "Journal of Industrial and Engineering Chemistry",
    authors: "A. Raza, S.N. Islam, K. Sayeed, K. Pandey, F. Mashkoor, C. Jeong, M. Shoeb*, A. Ahmad",
    note: "Corresponding Author"
  },
  {
    date: "12/2024", year: 2024, featured: true, topic: "pfas", role: "equal",
    title: "CNT functionalized GdCoBi ternary metal oxide nanocomposite for electrochemical detection of perfluorooctanoic acid and energy storage applications",
    journal: "Journal of Hazardous Materials",
    authors: "F Mashkoor, M Shoeb#, MN Khan, G Choo, SS Baek, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "12/2024", year: 2024, featured: false, topic: "supercap", role: "corresponding",
    title: "Chemical reduction-induced defect-rich and synergistic effects of reduced graphene oxide based Cu-doped NiO nanocomposite (RGO@Cu-NiO NCs) decorated on woven carbon fiber for supercapacitor device and their charge storage mechanism",
    journal: "Journal of Energy Storage",
    authors: "F Mashkoor, M Shoeb*, JA Khan, MA Gondal, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "12/2024", year: 2024, featured: false, topic: "pfas", role: "equal",
    title: "Development of carbon nanotube decorated Gd2O3-MoS2 nanocomposite for the electrochemical detection and adsorption of cadmium metal ions from simulated wastewater",
    journal: "Microchemical Journal",
    authors: "F Mashkoor, M Shoeb#, SA Ahmad, J Ahmed, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "11/2024", year: 2024, featured: true, topic: "supercap", role: "first",
    title: "Investigating the Effect of Carbon Nanotubes Decorated SmVO4-MoS2 Nanocomposite for Energy Storage Enhancement via VARTM-Fabricated Solid-State Structural Supercapacitors Using Woven Carbon Fiber",
    journal: "Wiley Small",
    authors: "M. Shoeb, F. Mashkoor, H. Jeong, M.N. Khan, C. Jeong"
  },
  {
    date: "11/2024", year: 2024, featured: false, topic: "supercap", role: "corresponding",
    title: "Carbon Nanotubes Decorated Bimetallic Metal–Organic Framework Nanocomposite for High-Performance Symmetric Supercapacitor Device and Their Charge Storage Mechanism",
    journal: "Energy & Fuels",
    authors: "MN Khan, F Mashkoor, M Shoeb*, SS Baek, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "11/2024", year: 2024, featured: false, topic: "remediation", role: "coauthor",
    title: "Facile Synthesis of Polypyrrole-Decorated RGO-CuS Nanocomposite for Efficient Nickel Removal from Wastewater",
    journal: "Polymers",
    authors: "F Mashkoor, M Shoeb, MN Khan, C Jeong"
  },
  {
    date: "10/2024", year: 2024, featured: false, topic: "remediation", role: "first",
    title: "Polyindole-Functionalized RGO-NiFe2O4-SiO2 Nanocomposite: A Dual-Functional Nanomaterial for Efficient Antimony Adsorption and Subsequent Application in Supercapacitor",
    journal: "Polymers",
    authors: "M Shoeb, F Mashkoor, MN Khan, C Jeong"
  },
  {
    date: "10/2024", year: 2024, featured: false, topic: "remediation", role: "first",
    title: "A Facile Synthesis of RGO-Ag2MoO4 Nanocomposites for Efficient Lead Removal from Aqueous Solution",
    journal: "Molecules",
    authors: "M Shoeb, F Mashkoor, MN Khan, C Jeong"
  },
  {
    date: "10/2024", year: 2024, featured: false, topic: "other", role: "corresponding",
    title: "Stearic acid-coated plasmonic Ag nanoparticles as a dual catalyst for enhanced NiO chemo and photo catalysis",
    journal: "Journal of Physics and Chemistry of Solids",
    authors: "S Hasan, SA Ahmad, F Mashkoor, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "10/2024", year: 2024, featured: false, topic: "supercap", role: "corresponding",
    title: "In-depth analysis of VARTM-based solid-state supercapacitors utilizing CNT-dispersed cobalt-bismuth-samarium ternary hydroxide on woven carbon fiber for enhanced energy storage",
    journal: "Journal of Energy Chemistry",
    authors: "F Mashkoor, M Shoeb*, H Jeong, MN Khan, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "09/2024", year: 2024, featured: false, topic: "supercap", role: "first",
    title: "Effect of mass loading and fabrication of VARTM-based high-performance solid-state supercapacitor device with MXene-NiCo3S4 nanocomposite",
    journal: "Journal of Energy Storage",
    authors: "M Shoeb, F Mashkoor, JA Khan, MN Khan, MA Gondal, C Jeong"
  },
  {
    date: "08/2024", year: 2024, featured: false, topic: "pfas", role: "corresponding",
    title: "RGO-SiO2-Fe2O3 nanocomposites pave the way for efficient cadmium ion remediation and electrochemical detection",
    journal: "Journal of Environmental Chemical Engineering",
    authors: "F Mashkoor, M Shoeb*, A Raza, BJ Kim, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "04/2024", year: 2024, featured: true, topic: "remediation", role: "corresponding",
    title: "Waste-to-Wealth Strategy: Ti3AlC2-Max-Supported WS2/Halloysite Nanocomposite for the Removal of Nickel Metal Ions from Wastewater with Machine Learning Simulation and Subsequent Application in Supercapacitors",
    journal: "ACS Sustainable Chemistry & Engineering",
    authors: "F Mashkoor, SM Adnan, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "04/2024", year: 2024, featured: false, topic: "remediation", role: "corresponding",
    title: "CNT supported Sm/Co-LDH for antimony adsorption and subsequent application in supercapacitor to prevent secondary pollution",
    journal: "Journal of Alloys and Compounds",
    authors: "F Mashkoor, M Shoeb*, MN Khan, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "01/2024", year: 2024, featured: false, topic: "supercap", role: "corresponding",
    title: "Enhancing the electrochemical performance of hybrid supercapacitors with in-situ grown ultrasound-mediated heterostructure bi-metallic and dual-linker MOF nanoarchitecture by harnessing charge storage mechanisms",
    journal: "Journal of Alloys and Compounds",
    authors: "AH Anwer, MM Zubair, F Mashkoor, A Benamor, I Hasan, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "01/2024", year: 2024, featured: false, topic: "other", role: "first",
    title: "Investigating the size-dependent structural, optical, dielectric, and photocatalytic properties of benign-synthesized ZnO nanoparticles",
    journal: "Journal of Physics and Chemistry of Solids",
    authors: "M Shoeb, S Ahmad, F Mashkoor, MN Khan, I Hasan, BR Singh, C Jeong"
  },
  {
    date: "12/2023", year: 2023, featured: false, topic: "pfas", role: "corresponding",
    title: "W2O7 decorated polyindole nanocomposites: A dual-function platform for efficient removal and electrochemical sensing of cadmium metal ion",
    journal: "Journal of Environmental Chemical Engineering",
    authors: "F Mashkoor, M Shoeb*, AH Anwer, I Hasan, SS Baek, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "12/2023", year: 2023, featured: false, topic: "remediation", role: "corresponding",
    title: "A smart recycling solution: WS2-halloysite nanocomposite for heavy metals remediation from wastewater and postliminar application in electrochemical supercapacitor for energy storage",
    journal: "Applied Clay Science",
    authors: "F Mashkoor, R Mashkoor, M Shoeb*, AH Anwer, MZ Ansari, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "11/2023", year: 2023, featured: false, topic: "supercap", role: "first",
    title: "Unraveling the electrochemical properties and charge storage mechanisms of lactobacillus-mediated synthesized RGO-titanium silver nanocomposite as a promising binder-free electrode for asymmetric supercapacitor device",
    journal: "Journal of Alloys and Compounds",
    authors: "M Shoeb, F Mashkoor, MN Khan, AH Anwer, S Ahmad, H Yi, C Jeong"
  },
  {
    date: "11/2023", year: 2023, featured: false, topic: "supercap", role: "corresponding",
    title: "Fabrication of NiO–CuO decorated polyaniline (PANI/NiO–CuO) nanocomposite based symmetric supercapacitor device for high-energy density performance with wide potential window in aqueous electrolyte",
    journal: "Inorganic Chemistry Communications",
    authors: "SM Adnan, M Shoeb*, MZ Ansari, F Mashkoor, M Mobin, S Zaidi, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "10/2023", year: 2023, featured: false, topic: "remediation", role: "coauthor",
    title: "Alginate modified magnetic polypyrrole nanocomposite for the adsorptive removal of heavy metal",
    journal: "Polymers",
    authors: "F Mashkoor, M Shoeb, C Jeong"
  },
  {
    date: "10/2023", year: 2023, featured: false, topic: "other", role: "equal",
    title: "Facile one-pot environmentally benign synthesis of graphene decorated hematite nanocomposites for environmental remediation, antibacterial and anticancer activity",
    journal: "Inorganic Chemistry Communications",
    authors: "F Mashkoor, M Shoeb#, MA Rauf, S Kareem, SM Adnan, R Mashkoor, S Baek, C Jeong",
    note: "Equal Contribution"
  },
  {
    date: "09/2023", year: 2023, featured: false, topic: "remediation", role: "corresponding",
    title: "Synergistic effects of tungstate trioxide hemihydrate decorated reduced graphene oxide for the adsorption of heavy metals and dyes and postliminary application in supercapacitor device",
    journal: "Journal of Cleaner Production",
    authors: "F Mashkoor, M Shoeb*, R Mashkoor, AH Anwer, S Zhu, H Jeong, SS Baek, J Jung, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "09/2023", year: 2023, featured: false, topic: "supercap", role: "corresponding",
    title: "Synergistic effect of carbon nanotube and tri-metallic MOF nanoarchitecture for electrochemical high-performance asymmetric supercapacitor applications and their charge storage mechanism",
    journal: "Journal of Alloys and Compounds",
    authors: "AH Anwer, MZ Ansari, F Mashkoor, S Zhu, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "08/2023", year: 2023, featured: true, topic: "pfas", role: "corresponding",
    title: "Freestanding WS2-MWCNT Nanocomposite for Electrochemical Detection of Contaminants of Emerging Concern—Perfluorooctanoic Acid “A Forever Chemical” and Supercapacitor Applications",
    journal: "ACS Sustainable Chemistry & Engineering",
    authors: "F Mashkoor, R Mashkoor, M Shoeb*, AH Anwer, H Jeong, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "08/2023", year: 2023, featured: false, topic: "review", role: "coauthor",
    title: "State-of-the-art advances in nanocomposite and bio-nanocomposite polymeric materials: A comprehensive review",
    journal: "Advances in Colloid and Interface Science",
    authors: "AH Anwer, A Ahtesham, M Shoeb, F Mashkoor, MZ Ansari, S Zhu, C Jeong"
  },
  {
    date: "06/2023", year: 2023, featured: true, topic: "supercap", role: "first",
    title: "VARTM-assisted high-performance solid-state structural supercapacitor device based on the synergistic effect of Ni(OH)2-Co3S4 nanocomposite for widened potential window and charge storage mechanism",
    journal: "Chemical Engineering Journal",
    authors: "M Shoeb, F Mashkoor, H Jeong, AH Anwer, S Zhu, MZ Ansari, C Jeong"
  },
  {
    date: "04/2023", year: 2023, featured: false, topic: "remediation", role: "corresponding",
    title: "Synergistic effects of multifunctional nanostructured WO3-WS2 decorated on polypyrrole (WO3-WS2/PPy) for the removal of toxic heavy metals from wastewaters and high supercapacitor performance",
    journal: "Journal of Molecular Liquids",
    authors: "F Mashkoor, D Kim, MZ Ansari, AH Anwer, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "02/2023", year: 2023, featured: false, topic: "other", role: "coauthor",
    title: "Chitosan-polyaniline-TiO2 ternary nanocomposite coating as effective anti-corrosion material for low carbon steel in 3.5 wt% NaCl solution",
    journal: "Journal of Adhesion Science and Technology",
    authors: "M Mobin, F Ansar, M Shoeb"
  },
  {
    date: "02/2023", year: 2023, featured: false, topic: "other", role: "corresponding",
    title: "Ingestion and effects of green synthesized cadmium sulphide nanoparticle on Spodoptera litura as an insecticidal and their antimicrobial and anticancer activities",
    journal: "Pesticide Biochemistry and Physiology",
    authors: "M Jameel, MA Rauf, MT Khan, MK Farooqi, MA Alam, F Mashkoor, M Shoeb*, C Jeong",
    note: "Corresponding Author"
  },
  {
    date: "01/2023", year: 2023, featured: false, topic: "review", role: "corresponding",
    title: "A review on metal-organic frameworks for the removal of hazardous environmental contaminants",
    journal: "Separation and Purification Technology",
    authors: "C Jeong, MZ Ansari, AH Anwer, SH Kim, A Nasar, M Shoeb*, F Mashkoor",
    note: "Corresponding Author"
  },
  {
    date: "11/2022", year: 2022, featured: false, topic: "remediation", role: "coauthor",
    title: "Photocatalytic degradation of antibiotic drug and dye pollutants under visible-light irradiation by reduced graphene oxide decorated MoO3/TiO2 nanocomposite",
    journal: "Materials Science in Semiconductor Processing",
    authors: "A Ali, M Shoeb, B Li, MA Khan"
  },
  {
    date: "08/2022", year: 2022, featured: false, topic: "other", role: "coauthor",
    title: "Synthesis, characterisation and corrosion inhibition assessment of a novel ionic liquid-graphene oxide nanohybrid",
    journal: "Journal of Molecular Structure",
    authors: "M Mobin, Huda, M Shoeb, R Aslam, P Banerjee"
  },
  {
    date: "07/2022", year: 2022, featured: false, topic: "remediation", role: "coauthor",
    title: "Phoenix dactylifera mediated green synthesis of Mn doped ZnO nanoparticles and its adsorption performance for methyl orange dye removal: A comparative study",
    journal: "Materials Chemistry and Physics",
    authors: "A Raza, M Shoeb, F Mashkoor, S Rahaman, M Mobin, C Jeong, MY Ansari, A Ahmad"
  },
  {
    date: "06/2022", year: 2022, featured: false, topic: "other", role: "coauthor",
    title: "Novel ZrO2-glycine nanocomposite as eco-friendly high temperature corrosion inhibitor for mild steel in hydrochloric acid solution",
    journal: "Scientific Reports",
    authors: "R Aslam, M Mobin, M Shoeb, J Aslam"
  },
  {
    date: "05/2022", year: 2022, featured: false, topic: "other", role: "coauthor",
    title: "Investigation into the highly efficient Artemisia absinthium-silver nanoparticles composite as a novel environmentally benign corrosion inhibitor for mild steel in 1M HCl",
    journal: "Journal of Adhesion Science and Technology",
    authors: "M Mobin, I Ahmad, M Shoeb"
  },
  {
    date: "02/2022", year: 2022, featured: false, topic: "supercap", role: "first",
    title: "Facile synthesis of a Gr-Ag/PIn nanocomposite as a binder free electrode for high-performance supercapacitor application",
    journal: "Surfaces and Interfaces",
    authors: "M Shoeb, M Mobin, SM Adnan, II Ansari, MN Khan, S Zaidi, MY Ansari"
  },
  {
    date: "12/2021", year: 2021, featured: false, topic: "other", role: "coauthor",
    title: "Immobilization of GOx Enzyme on SiO2-Coated Ni–Co Ferrite Nanocomposites as Magnetic Support and Their Antimicrobial and Photocatalytic Activities",
    journal: "ACS Omega",
    authors: "Z Nasir, A Ali, MF Alam, M Shoeb, S Nusrat Jahan"
  },
  {
    date: "08/2021", year: 2021, featured: false, topic: "other", role: "coauthor",
    title: "Proline nitrate ionic liquid as high temperature acid corrosion inhibitor for mild steel: Experimental and molecular-level insights",
    journal: "Journal of Industrial and Engineering Chemistry",
    authors: "R Aslam, M Mobin, M Shoeb, M Murmu, P Banerjee"
  },
  {
    date: "07/2021", year: 2021, featured: false, topic: "supercap", role: "first",
    title: "Graphene nickel–copper nanocomposite (Gr@NiCu NCs) as a binder free electrode for high energy density supercapacitor and antimicrobial application",
    journal: "Journal of Materiomics",
    authors: "M Shoeb, M Mobin, MA Rauf, SM Adnan, MY Ansari"
  },
  {
    date: "06/2021", year: 2021, featured: false, topic: "pfas", role: "first",
    title: "Facile synthesis of polypyrrole coated graphene Gr/Ag–Ag2O/PPy nanocomposites for a rapid and selective response towards ammonia sensing at room temperature",
    journal: "Journal of Science: Advanced Materials and Devices",
    authors: "M Shoeb, M Mobin, S Ahmad, AH Naqvi"
  },
  {
    date: "02/2021", year: 2021, featured: false, topic: "remediation", role: "coauthor",
    title: "Enhanced photocatalytic degradation of antibiotic drug and dye pollutants by graphene-ordered mesoporous silica (SBA 15)/TiO2 nanocomposite under visible-light irradiation",
    journal: "Journal of Molecular Liquids",
    authors: "A Ali, M Shoeb, Y Li, B Li, MA Khan"
  },
  {
    date: "01/2021", year: 2021, featured: false, topic: "supercap", role: "coauthor",
    title: "Structural and electrochemical properties of GO/Mn3O4 nanocomposite",
    journal: "Journal of Materials Science: Materials in Electronics",
    authors: "A Chauhan, S Naseem, J Bahadur, BR Singh, M Shoeb, S Husain, W Khan"
  },
  {
    date: "12/2020", year: 2020, featured: false, topic: "other", role: "coauthor",
    title: "Synergistic effect of graphene polyindole nanocomposite for enhanced corrosion protection of aqueous coating in 3.5% NaCl solution for low carbon steel",
    journal: "Wiley Nano Select",
    authors: "M Mobin, F Ansar, M Shoeb, M Parveen, J Aslam"
  },
  {
    date: "10/2020", year: 2020, featured: false, topic: "other", role: "coauthor",
    title: "Synthesis, Characterization and Corrosion Inhibition Performance of Glycine-Functionalized Graphene/Fe3O4 Nanocomposite (Gr/Fe@Gly NC) for Mild Steel Corrosion in 1 M HCl",
    journal: "Arabian Journal for Science and Engineering",
    authors: "R Aslam, M Mobin, M Shoeb, M Parveen, S Zehra, J Aslam"
  },
  {
    date: "07/2020", year: 2020, featured: false, topic: "other", role: "coauthor",
    title: "Tailoring a robust nanozyme formulation based on surfactant stabilized lipase immobilized onto newly fabricated magnetic silica anchored graphene nanocomposite: Aggrandized stability and application",
    journal: "Materials Science and Engineering: C",
    authors: "S Asmat, Q Husain, M Shoeb, M Mobin"
  },
  {
    date: "03/2020", year: 2020, featured: false, topic: "remediation", role: "coauthor",
    title: "Effectiveness of reactive oxygen species generated from rGO/CdS QD heterostructure for photodegradation and disinfection of pollutants in waste water",
    journal: "Materials Science and Engineering: C",
    authors: "G Afreen, M Shoeb, S Upadhyayula"
  },
  {
    date: "01/2020", year: 2020, featured: false, topic: "other", role: "coauthor",
    title: "Aspartic di-dodecyl ester hydrochloride acid and its ZnO-NPs derivative, as ingenious green corrosion defiance for carbon steel through theoretical and experimental access",
    journal: "SN Applied Sciences",
    authors: "S Masroor, M Mobin, AK Singh, RAK Rao, M Shoeb, MJ Alam"
  },
  {
    date: "01/2020", year: 2020, featured: false, topic: "other", role: "coauthor",
    title: "Cysteine-silver-gold Nanocomposite as potential stable green corrosion inhibitor for mild steel under acidic condition",
    journal: "Scientific Reports",
    authors: "M Basik, M Mobin, M Shoeb"
  },
  {
    date: "01/2020", year: 2020, featured: false, topic: "other", role: "equal",
    title: "Enhanced insecticidal activity of thiamethoxam by zinc oxide nanoparticles: A novel nanotechnology approach for pest control",
    journal: "ACS Omega",
    authors: "M Jameel, M Shoeb#, MT Khan, R Ullah, M Mobin, MK Farooqi, SM Adnan",
    note: "Equal Contribution"
  },
  {
    date: "08/2019", year: 2019, featured: false, topic: "remediation", role: "coauthor",
    title: "Enhanced Photocatalytic Activity by Tuning of Structural and Optoelectrical Properties of Cr(III) Incorporated TiO2 Nanoparticles",
    journal: "Journal of Electronic Materials",
    authors: "S Naseem, W Khan, S Khan, I Uddin, W Raza, M Shoeb, M Mobin"
  },
  {
    date: "03/2019", year: 2019, featured: false, topic: "other", role: "coauthor",
    title: "A novel organic-inorganic hybrid complex based on Cissus quadrangularis plant extract and zirconium acetate as a green inhibitor for mild steel in 1 M HCl solution",
    journal: "Applied Surface Science",
    authors: "M Mobin, M Basik, M Shoeb"
  },
  {
    date: "10/2018", year: 2018, featured: false, topic: "other", role: "coauthor",
    title: "Synthesis and magnetic dispersibility of magnetite decorated reduced graphene oxide",
    journal: "Nano-Structures & Nano-Objects",
    authors: "W Khan, AK Singh, S Naseem, S Husain, M Shoeb, M Nadeem"
  },
  {
    date: "08/2018", year: 2018, featured: false, topic: "other", role: "first",
    title: "In Vitro and in Vivo Antimicrobial Evaluation of Graphene–Polyindole (Gr@PIn) Nanocomposite against Methicillin-Resistant Staphylococcus aureus Pathogen",
    journal: "ACS Omega",
    authors: "M Shoeb, M Mobin, MA Rauf, M Owais, AH Naqvi"
  },
  {
    date: "06/2018", year: 2018, featured: false, topic: "remediation", role: "coauthor",
    title: "Significant enhancement in photocatalytic performance of Ni doped BiFeO3 nanoparticles",
    journal: "Materials Research Express",
    authors: "M Nadeem, W Khan, S Khan, M Shoeb, S Husain, M Mobin"
  },
  {
    date: "03/2018", year: 2018, featured: false, topic: "other", role: "coauthor",
    title: "Honey mediated green synthesis of graphene based NiO2/Cu2O nanocomposite (Gr@NiO2/Cu2O NCs): Catalyst for the synthesis of functionalized Schiff-base derivatives",
    journal: "Journal of Alloys and Compounds",
    authors: "MZ Ansari, M Shoeb, PS Nayab, M Mobin, I Khan, WA Siddiqi"
  },
  {
    date: "07/2017", year: 2017, featured: false, topic: "other", role: "first",
    title: "Graphene-mesoporous anatase TiO2 nanocomposite: A highly efficient and recyclable heterogeneous catalyst for one-pot multicomponent synthesis of benzodiazepine derivatives",
    journal: "Wiley Applied Organometallic Chemistry",
    authors: "M Shoeb, M Mobin, A Ali, S Zaman, AH Naqvi"
  },
  {
    date: "03/2017", year: 2017, featured: false, topic: "other", role: "coauthor",
    title: "Scaffold of Selenium Nanovectors and Honey Phytochemicals for Inhibition of Pseudomonas aeruginosa Quorum Sensing and Biofilm Formation",
    journal: "Frontiers in Cellular and Infection Microbiology",
    authors: "Prateeksha, BR Singh, M Shoeb, S Sharma, AH Naqvi, VK Gupta"
  },
  {
    date: "01/2017", year: 2017, featured: false, topic: "remediation", role: "coauthor",
    title: "Co-precipitation synthesis and characterization of Co doped SnO2 NPs, HSA interaction via various spectroscopic techniques and their antimicrobial and photocatalytic activities",
    journal: "International Journal of Biological Macromolecules",
    authors: "Z Nasir, M Shakir, R Wahab, M Shoeb, P Alam, RH Khan, M Mobin"
  },
  {
    date: "12/2015", year: 2015, featured: false, topic: "remediation", role: "coauthor",
    title: "Synthesis of graphene/zirconium oxide nanocomposite photocatalyst for the removal of rhodamineB dye from aqueous environment",
    journal: "Journal of Alloys and Compounds",
    authors: "BR Singh, M Shoeb, W Khan, AH Naqvi"
  },
  {
    date: "08/2015", year: 2015, featured: false, topic: "remediation", role: "first",
    title: "Kinetic study on mutagenic chemical degradation through three pot synthesized graphene@ZnO nanocomposite",
    journal: "PLOS ONE",
    authors: "M Shoeb, BR Singh, M Mobin, G Afreen, W Khan, AH Naqvi"
  },
  {
    date: "07/2013", year: 2013, featured: false, topic: "other", role: "first",
    title: "ROS-dependent anticandidal activity of zinc oxide nanoparticles synthesized by using egg albumen as a biotemplate",
    journal: "Advances in Natural Sciences: Nanoscience and Nanotechnology",
    authors: "M Shoeb, BR Singh, JA Khan, W Khan, BN Singh, HB Singh, AH Naqvi"
  },
  {
    date: "05/2013", year: 2013, featured: false, topic: "remediation", role: "coauthor",
    title: "Synthesis and characterization of structural, optical, thermal and dielectric properties of polyaniline/CoFe2O4 nanocomposites with special reference to photocatalytic activity",
    journal: "Spectrochimica Acta Part A: Molecular and Biomolecular Spectroscopy",
    authors: "JA Khan, M Qasim, BR Singh, S Singh, M Shoeb, W Khan, D Das"
  }
];

const CONFERENCES = [
  { date: "11/2024", location: "Jeju, South Korea", title: "Effect of mass loading and fabrication of VARTM-based high-performance solid-state supercapacitor device with MXene-NiCo3S4 nanocomposite", venue: "Korean Society of Mechanical Engineers (KSME) Annual Meeting 2024" },
  { date: "02/2019", location: "Aligarh, India", title: "Improved Supercapacitor Potential and Antibacterial Activity of Bimetallic CuNi@Gr Nanocomposite", venue: "UGC-sponsored International Conference, Dept. of Applied Chemistry, AMU" },
  { date: "05/2018", location: "Bikaner, India", title: "Strong interfacial polarization in graphene/ZnO nanocomposite for high-performance miniscule permittivity materials", venue: "AIP Conference Proceedings, AIP Publishing, 2018, pp. 030043" },
  { date: "11/2017", location: "Bikaner, India", title: "Azadirachta indica (neem) leaves mediated synthesis of SnO2/NiO nanocomposite and assessment of its photocatalytic activity", venue: "AIP Conference Proceedings, AIP Publishing, 2018, pp. 030140" },
  { date: "03/2017", location: "Aligarh, India", title: "Graphene Based Ag2O Nanoparticle decorated PolyIndole Polymer nanocomposite (Gr@PIn/Ag2O) as Antibacterial Agents", venue: "UGC-sponsored International Conference, Dept. of Chemistry, AMU" },
  { date: "07/2016", location: "Florida, USA", title: "Influence of annealing temperature on optical, anticandidal, photocatalytic and dielectric properties of ZnO/TiO2 nanocomposites", venue: "6th International Conference on Nanotechnology, Nanomaterials & Thin Films for Energy Applications" },
  { date: "03/2016", location: "Aligarh, India", title: "A New Ultrafast Ecofriendly Strategy to Synthesize Graphene Oxide", venue: "UGC-sponsored International Conference, Dept. of Applied Physics, AMU" },
  { date: "03/2014", location: "Aligarh, India", title: "Synthesis and characterization of CdS quantum dot cluster decorated graphene sheets nanocomposite with special reference to ROS mediated photocatalytic and antimicrobial activity", venue: "UGC-sponsored International Conference, Dept. of Applied Physics, AMU" },
  { date: "03/2014", location: "Aligarh, India", title: "In-situ synthesis of Graphene-SnO2 Nanocomposite via an ultrafast and environment friendly Anton Paar Monowave Reactor and study of their photocatalytic activity", venue: "UGC-sponsored International Conference, Dept. of Applied Physics, AMU" },
  { date: "12/2013", location: "Punjab, India", title: "Variation in band gap of lanthanum chromate by transition metals doping LaCr0.9A0.1O3 (A: Fe/Co/Ni)", venue: "AIP Conference Proceedings, AIP, 2014, pp. 259–261" },
  { date: "03/2013", location: "Aligarh, India", title: "Development of novel TiO2-graphene nanocomposite as efficient photocatalyst for organic removal from water and wastewater", venue: "UGC-sponsored National Conference, Dept. of Applied Physics, AMU" },
  { date: "12/2012", location: "Aligarh, India", title: "Graphene and Cancer Therapy", venue: "Oral presentation, UPCST-sponsored seminar, Centre of Excellence in Materials Science (Nanomaterials)" },
  { date: "03/2012", location: "Aligarh, India", title: "Structural, Optical and Dielectric Properties of ZnO Nanoparticles Synthesized by Sol Gel Method using Egg Albumin as a Biotemplate", venue: "National Conference on Nanoscience and Nanotechnology, Centre of Excellence in Materials Science, AMU" }
];
