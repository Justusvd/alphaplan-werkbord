export const agenda = {
  "groups": [
    [
      "m",
      "MoreApp",
      "Van ingediende opname naar projectmap en actueel Exceloverzicht."
    ],
    [
      "a",
      "Afdelingsagents",
      "Hulp bij rapporten, EPA-W, onderhoud, condities en secretariaatswerk."
    ],
    [
      "q",
      "EPA-auditlijst",
      "Resterende onderdelen vaststellen en toetsen op een afgeronde audit."
    ],
    [
      "f",
      "FUNDscan",
      "Bureauonderzoek koppelen aan de metingen en waarnemingen op locatie."
    ],
    [
      "v",
      "Verduurzamingsversneller",
      "Quickscangegevens hergebruiken bij de vergelijking van scenario’s."
    ],
    [
      "o",
      "Offertes en begrotingen",
      "Aanbiedingen op dezelfde grondslag naast de begroting leggen."
    ]
  ],
  "branches": [
    [
      "map",
      "m",
      "Projectmappen",
      "Van de MoreApp-projectmap naar het juiste dossier."
    ],
    [
      "excel",
      "m",
      "Actueel Exceloverzicht",
      "Ingediende opnames en ontbrekende rapporten per woning."
    ],
    [
      "form",
      "m",
      "Formulieren maken",
      "Van een opdracht naar een getest conceptformulier."
    ],
    [
      "data",
      "m",
      "Databronnen en AI",
      "Project- en woninggegevens eenmalig controleren en hergebruiken."
    ],
    [
      "pilot",
      "m",
      "Proef bij Dunavie",
      "Een inzending tot in de map en het overzicht volgen."
    ],
    [
      "rap",
      "a",
      "Rapporten en korte verslagen",
      "Eén opname uitwerken tot rapport of werkbezoekverslag."
    ],
    [
      "epw",
      "a",
      "EPA-W-invoerassistent",
      "De bestaande assistent toetsen op bekende opnames."
    ],
    [
      "mjop",
      "a",
      "MJOP-assistent",
      "Effect van een correctie zichtbaar maken in planning en kosten."
    ],
    [
      "cond",
      "a",
      "Conditieassistenten",
      "Per bouwdeel de bron en beoordeling bij elkaar houden."
    ],
    [
      "sar",
      "a",
      "Secretariaat met Sarina",
      "Lijsten vergelijken en projectgegevens met hun bron terugvinden."
    ],
    [
      "audit",
      "q",
      "Auditlijst afronden",
      "Resterend werk vastleggen en een gerichte AI-proef doen."
    ],
    [
      "fund",
      "f",
      "FUNDscan fase 0",
      "Dossieronderzoek, meetpunten en foto’s per bevinding vastleggen."
    ],
    [
      "vers",
      "v",
      "Quickscan en scenario’s",
      "Gecontroleerde invoer uit één complex in twee scenario’s toetsen."
    ],
    [
      "off",
      "o",
      "Vergelijkingsstaat",
      "Scope, hoeveelheden en prijzen per post naast elkaar zetten."
    ]
  ],
  "actions": [
    [
      "G1.1",
      "map",
      "Breng één project en de huidige opslagroute in kaart",
      "Open",
      "Start",
      "Justus en projectleider",
      [],
      "Formulier, bezoeklijst, voorbeeld-pdf en huidige doelmap staan bij elkaar. De projectleider bevestigt het proefproject.",
      "GitHub bevat een inventarisatieopzet. Dunavie is voorgesteld als praktijkproef.",
      "GitHub #10",
      ""
    ],
    [
      "G1.2",
      "map",
      "Leg de mapindeling binnen MoreApp vast",
      "Open",
      "Vervolg",
      "MoreApp-beheerder",
      [
        "G1.1"
      ],
      "Van een basisapp, lopend project en archiefvoorbeeld is duidelijk waar het thuishoort en wie het beheert.",
      "Basisapps en projectapps zijn als afzonderlijke groepen benoemd.",
      "GitHub #11",
      ""
    ],
    [
      "G4.1",
      "map",
      "Spreek de bestandsnaam en doelmap af",
      "Open",
      "Start",
      "Projectleider en dossierbeheer",
      [
        "G1.1",
        "G3.1"
      ],
      "Eén echte pdf heeft een afgesproken naam met projectnummer, adres, opnamedatum en registratie-ID. Het pad klopt bij de woning.",
      "Er ligt een ontwerp met het projectnummer als sleutel voor SharePoint.",
      "GitHub #19",
      ""
    ],
    [
      "G4.2",
      "map",
      "Richt de opslagproef in voor één formulier",
      "Open",
      "Hierna",
      "MoreApp-beheerder en IT",
      [
        "G4.1"
      ],
      "Een origineel rapport en de afgesproken foto’s komen in de proefmap. Een onbekend projectnummer komt op de controlelijst.",
      "Er ligt een Power Automate-uitwerking. De huidige Microsoft 365-inrichting vraagt een praktijkcontrole.",
      "GitHub #20",
      ""
    ],
    [
      "G4.3",
      "map",
      "Controleer herverwerking en een vertraagde pdf",
      "Open",
      "Hierna",
      "Dossierbeheer",
      [
        "G4.2"
      ],
      "Een herhaling geeft geen dubbele bestanden. Een later beschikbare pdf belandt alsnog bij de juiste registratie.",
      "De bestaande opslagproef beschrijft controle en overdracht.",
      "GitHub #21",
      ""
    ],
    [
      "G5.1",
      "excel",
      "Kies de statussen die de projectleider nodig heeft",
      "Open",
      "Hierna",
      "Projectleider",
      [
        "G1.1"
      ],
      "Voor gepland, bezocht, ingediend en pdf beschikbaar is de bron bekend. De projectleider kiest de gewenste verversing.",
      "Een bezoeklijst en een registratie beschrijven elk een ander moment.",
      "GitHub #22",
      ""
    ],
    [
      "G5.2",
      "excel",
      "Werk het projectoverzicht bij vanuit MoreApp",
      "Open",
      "Hierna",
      "Justus en projectleider",
      [
        "G5.1",
        "G3.1"
      ],
      "Elke registratie-ID heeft één rij met adres, dossierlink en verversmoment. Een tweede registratie op hetzelfde adres krijgt een eigen rij.",
      "Er bestaan Excelrapporten en een werkpakket voor een centraal overzicht.",
      "GitHub #23",
      ""
    ],
    [
      "G5.3",
      "excel",
      "Stem de Excel-stand af met de bezoeklijst",
      "Open",
      "Vervolg",
      "Projectleider",
      [
        "G5.2"
      ],
      "De aantallen sluiten aan op de proefselectie. De gebruiker herkent bezocht zonder registratie, ontbrekende pdf en laatste verversing.",
      "De dashboardproef in GitHub voorziet in terugtellen naar de woninglijst.",
      "GitHub #24",
      ""
    ],
    [
      "G2.1",
      "form",
      "Kies een basissjabloon voor één inspectietype",
      "Open",
      "Hierna",
      "Inspecteur en MoreApp-beheerder",
      [
        "G1.1"
      ],
      "De inspecteur heeft een herkenbare basisversie aangewezen en gemarkeerd welke onderdelen per project wisselen.",
      "Er zijn bestaande basisapps en een technische sjabloonroute.",
      "GitHub #13",
      ""
    ],
    [
      "G2.2",
      "form",
      "Spreek vragen, fotovelden en controles af",
      "Open",
      "Hierna",
      "Inspecteur",
      [
        "G2.1"
      ],
      "Vaste vragen, voorwaardelijke velden en verplichte foto’s staan in één beoordeelde vragenopzet.",
      "GitHub bevat een werkpakket over invoer- en fotokwaliteit.",
      "GitHub #14",
      ""
    ],
    [
      "G7.2",
      "form",
      "Maak uit een opdracht een conceptformulier",
      "Open",
      "Vervolg",
      "Justus en MoreApp-beheerder",
      [
        "G2.1",
        "G2.2"
      ],
      "Het concept hergebruikt de basisvragen. De inspecteur kan ieder voorgesteld extra veld terugvinden in de opdracht.",
      "De projectopzet van de koppeling kent een aparte stap voor conceptformulieren.",
      "GitHub #29",
      ""
    ],
    [
      "G2.3",
      "form",
      "Doe een proefopname op telefoon en iPad",
      "Open",
      "Vervolg",
      "Inspecteur",
      [
        "G7.2"
      ],
      "Dezelfde voorbeeldopname levert op beide apparaten de juiste vragen, foto’s en rapportinhoud op.",
      "De mobiele sjabloonproef staat als werkpakket in GitHub.",
      "GitHub #15",
      ""
    ],
    [
      "G3.1",
      "data",
      "Wijs per project- en woningveld de bron aan",
      "Open",
      "Start",
      "Justus en gegevensbeheer",
      [
        "G1.1"
      ],
      "Voor projectnummer, complex, adres met toevoeging en registratie-ID zijn bron, sleutel en beheerder afgesproken.",
      "GitHub bevat een voorstel voor de gegevensstructuur en bronkeuze.",
      "GitHub #16",
      ""
    ],
    [
      "G3.2",
      "data",
      "Vul een concept vanuit de gekozen databron",
      "Open",
      "Hierna",
      "MoreApp-beheerder",
      [
        "G3.1",
        "G2.1"
      ],
      "Bij twee gelijkende adressen vult de juiste woning zich in. Een ontbrekend veld blijft herkenbaar open.",
      "Automatisch voorinvullen staat als proef in de takenboom.",
      "GitHub #17",
      ""
    ],
    [
      "DAT-01",
      "data",
      "Toets AI-voorstellen voor afwijkende veldnamen",
      "Open",
      "Vervolg",
      "Gegevensbeheer en inspecteur",
      [
        "G3.1"
      ],
      "Voor twee verschillende bronindelingen zijn alle veldkoppelingen bevestigd of als open vraag vastgelegd. Elke koppeling is herleidbaar.",
      "Deze proef sluit aan op de vraag om ongestructureerde opdrachtgegevens te hergebruiken.",
      "GitHub #29",
      ""
    ],
    [
      "TP-24",
      "pilot",
      "Bundelproef met 15 originele rapporten",
      "Gereed",
      "Basis",
      "Justus",
      [],
      "De proef leverde 15 leesbare originele pdf’s in drie ZIP-delen op. Dit werkpakket registreert uitsluitend die uitgevoerde proef.",
      "De technische issue legt de download en controle van de rapporten vast.",
      "Techniek #24",
      ""
    ],
    [
      "PIL-01",
      "pilot",
      "Doorloop de keten met de Dunavie-proefselectie",
      "Open",
      "Hierna",
      "Projectleider en inspecteur",
      [
        "G4.3",
        "G5.2"
      ],
      "Controleer een gewone inzending, een ontbrekende pdf, een dubbel signaal en twee registratie-ID’s op één adres. Noteer de uitkomst per geval.",
      "Dunavie is het voorgestelde proefproject. De bestaande bundelproef dekt alleen de bestandslevering.",
      "GitHub #32",
      ""
    ],
    [
      "PIL-02",
      "pilot",
      "Meet tijd en afwijkingen en besluit over vervolg",
      "Open",
      "Vervolg",
      "Projectleider en Justus",
      [
        "PIL-01",
        "G5.3"
      ],
      "Dezelfde dossiers zijn handmatig en via de proef verwerkt. Zoektijd, handelingen en resterende afwijkingen liggen naast elkaar.",
      "Het GitHub-werkpakket vraagt een nulmeting en aantoonbare opbrengst.",
      "GitHub #33",
      ""
    ],
    [
      "RAP-01",
      "rap",
      "Toets het conceptrapport op één afgerond onderzoek",
      "Open",
      "Hierna",
      "Projectleider en inspecteur",
      [],
      "Iedere bevinding verwijst naar de juiste plaats in de opname. Projectleider accordeert tekst en opmaak in het Word-sjabloon.",
      "Er ligt een agentvoorstel met een voorbeeldrapport in Alphaplan-opmaak.",
      "Agentvoorstel",
      ""
    ],
    [
      "RAP-02",
      "rap",
      "Maak een kort verslag uit werkbezoeknotities",
      "Open",
      "Vervolg",
      "Toezichthouder",
      [
        "RAP-01"
      ],
      "Een collega vindt per bespreekpunt de waarneming, foto en afgesproken vervolgactie terug.",
      "Het agentvoorstel beschrijft een werkbezoekrapport.",
      "Agentvoorstel",
      ""
    ],
    [
      "EPW-01",
      "epw",
      "Toets de bestaande invoerassistent op twee dossiers",
      "Open",
      "Hierna",
      "EPA-adviseur",
      [],
      "Per proefvraag liggen het verwachte antwoord, het gegeven antwoord en de eventuele correctie naast elkaar.",
      "Volgens Justus is de EPA-W-invoerassistent grotendeels gebouwd.",
      "Agentvoorstel",
      ""
    ],
    [
      "EPW-02",
      "epw",
      "Verbeter het meest terugkerende invoerprobleem",
      "Open",
      "Vervolg",
      "EPA-adviseur en Justus",
      [
        "EPW-01"
      ],
      "Dezelfde dossiers zijn opnieuw doorlopen. Het verbeterde antwoord verwijst naar de opnamebron en maakt ontbrekende invoer zichtbaar.",
      "De bestaande agent kan als uitgangspunt voor de herhaalproef dienen.",
      "Agentvoorstel",
      ""
    ],
    [
      "MJP-01",
      "mjop",
      "Reken één correctie in een bestaande MJOP door",
      "Open",
      "Hierna",
      "Onderhoudsadviseur",
      [],
      "Oud en nieuw tonen per gewijzigd element de hoeveelheid, handeling, jaar en kosten. De som verklaart het verschil in de jaartotalen.",
      "Er bestaat een MJOP-werkwijze met opname, revisies en export.",
      "Agentvoorstel",
      ""
    ],
    [
      "MJP-02",
      "mjop",
      "Toets startjaar en onderhoudscyclus op de opname",
      "Open",
      "Vervolg",
      "Onderhoudsadviseur",
      [
        "MJP-01"
      ],
      "De adviseur herleidt het startjaar tot conditie en urgentie en ziet welke posten daarna samen zijn gepland.",
      "De bestaande werkwijze bepaalt het startjaar op conditie en clustert daarna.",
      "Agentvoorstel",
      ""
    ],
    [
      "CON-01",
      "cond",
      "Verbind een conditievoorstel aan het bouwdeel",
      "Open",
      "Hierna",
      "Inspecteur",
      [],
      "De inspecteur vindt bij elk proefbouwdeel de opname, het gebrek en de omvang terug. Bij ontbrekend bewijs staat er een gerichte vraag.",
      "Eerdere MJOP-revisies laten zien dat onderbouwing per bouwdeel nodig is.",
      "Werkafspraak",
      ""
    ],
    [
      "CON-02",
      "cond",
      "Vergelijk bevestigde condities met de MJOP-export",
      "Open",
      "Vervolg",
      "Inspecteur en onderhoudsadviseur",
      [
        "CON-01",
        "MJP-01"
      ],
      "Een herhaalde export behoudt de bevestigde condities en toont welke bouwdelen nog een beoordeling vragen.",
      "Dit is een controle op de overdracht tussen opname en onderhoudsplanning.",
      "Werkafspraak",
      ""
    ],
    [
      "SEC-01",
      "sar",
      "Vergelijk met Sarina twee dagelijkse bestanden",
      "Open",
      "Hierna",
      "Sarina en Justus",
      [],
      "De verschillenlijst bevat alleen ontbrekende of afwijkende regels, met bronregel aan beide kanten. Sarina beoordeelt het resultaat.",
      "Sarina is genoemd als beoogde gebruiker voor vergelijken en opzoeken.",
      "Werkafspraak",
      ""
    ],
    [
      "SEC-02",
      "sar",
      "Test een zoekvraag naar projectnummer en bronstuk",
      "Open",
      "Vervolg",
      "Sarina en Justus",
      [
        "SEC-01"
      ],
      "Sarina vindt bij drie bekende vragen het juiste project en bronstuk. Bij een dubbele match vraagt de agent om verduidelijking.",
      "De proef kan starten met documenten die het secretariaat al gebruikt.",
      "Werkafspraak",
      ""
    ],
    [
      "AUD-01",
      "audit",
      "Leg vast wat nog ontbreekt in de EPA-auditlijst",
      "Open",
      "Hierna",
      "Justus en EPA-auditor",
      [],
      "De actuele werkversie en een afgeronde audit liggen naast elkaar. Elk open onderdeel heeft een eigenaar en een definitie van klaar.",
      "Justus schat de auditlijst op circa 75% gereed. Een apart auditsjabloon is beschikbaar.",
      "Auditsjabloon",
      ""
    ],
    [
      "AUD-02",
      "audit",
      "Rond de open onderdelen af en toets de werkmap",
      "Open",
      "Vervolg",
      "EPA-auditor",
      [
        "AUD-01"
      ],
      "De auditor kan een referentiedossier volledig doorlopen. Bestaande, goedgekeurde invoer en eventuele macro-uitkomsten blijven herleidbaar.",
      "Het bestaande register biedt velden voor onder meer gebrek, oorzaak en herstelmaatregel.",
      "Auditsjabloon",
      ""
    ],
    [
      "AUD-03",
      "audit",
      "Beproef AI op één terugkerende auditcontrole",
      "Open",
      "Vervolg",
      "EPA-auditor en Justus",
      [
        "AUD-02"
      ],
      "Eén controle signaleert een ontbrekende onderbouwing of een dubbele bevinding. De auditor kan het voorstel aan de bronpagina toetsen.",
      "De AI-proef volgt op de inhoudelijke afronding van de lijst.",
      "Auditsjabloon",
      ""
    ],
    [
      "FND-01",
      "fund",
      "Koppel het fase 0-dossier aan de invoer",
      "Open",
      "Hierna",
      "Funderingsadviseur",
      [],
      "Per relevant veld staan vindplaats, datum en ontbrekend bewijs vast. Het dossier maakt duidelijk welke informatie de opname moet aanvullen.",
      "Een vergelijking van de Gordelweg-quickscan met MoreApp en het werkboek is beschikbaar.",
      "Fase 0-vergelijking",
      ""
    ],
    [
      "FND-02",
      "fund",
      "Leg meetpunten en scheuren per locatie vast",
      "Open",
      "Vervolg",
      "Funderingsadviseur en MoreApp-beheerder",
      [
        "FND-01"
      ],
      "Een proefmeting bevat positie, maat en eenheid. Een scheur is terug te vinden bij de juiste foto en herstelstatus.",
      "De vergelijking wijst onder meer op ontbrekende herhaalbare meet- en scheurgegevens.",
      "Fase 0-vergelijking",
      ""
    ],
    [
      "FND-03",
      "fund",
      "Toets de aanvulling op een beoordeeld dossier",
      "Open",
      "Vervolg",
      "Funderingsadviseur",
      [
        "FND-02"
      ],
      "De adviseur kan elke gebruikte waarneming en open vraag terugvinden en bepaalt welk vervolgonderzoek passend is.",
      "Er is een bestaand FUNDscan-werkboek met MoreApp-invoer.",
      "FUNDscan-werkboek",
      ""
    ],
    [
      "VZ-01",
      "vers",
      "Wijs de benodigde quickscanvelden en hun bron aan",
      "Open",
      "Hierna",
      "Verduurzamingsadviseur",
      [],
      "Voor één proefcomplex liggen de bestaande invoerset, klantdoelen en ontbrekende gegevens vast.",
      "De Verduurzamingsversneller van Alphaplan en Giesbers werkt vanuit een quickscan.",
      "Giesbers",
      "https://giesbersrotterdam.nl/verduurzamingsversneller/"
    ],
    [
      "VZ-02",
      "vers",
      "Beproef hergebruik van gecontroleerde opnamevelden",
      "Open",
      "Vervolg",
      "Verduurzamingsadviseur en gegevensbeheer",
      [
        "VZ-01",
        "G3.1"
      ],
      "Per geselecteerd veld zijn eenheid, bron en overgenomen waarde zichtbaar. De adviseur controleert de proefinvoer.",
      "Automatische overdracht is een verbetervoorstel. De interne invoerwijze moet worden vastgesteld.",
      "Giesbers",
      "https://giesbersrotterdam.nl/verduurzamingsversneller/"
    ],
    [
      "VZ-03",
      "vers",
      "Vergelijk twee scenario’s met de bestaande uitkomst",
      "Open",
      "Vervolg",
      "Verduurzamingsadviseur",
      [
        "VZ-02"
      ],
      "Op gelijke uitgangspunten kan de adviseur maatregelen, kosten en aannames per scenario verklaren en een voorkeur toelichten.",
      "De bestaande aanpak vergelijkt scenario’s en werkt een voorkeursvariant uit.",
      "Giesbers",
      "https://giesbersrotterdam.nl/verduurzamingsversneller/"
    ],
    [
      "OFF-01",
      "off",
      "Kies één uitvraag met begroting en twee offertes",
      "Open",
      "Hierna",
      "Kostendeskundige",
      [],
      "De uitvraag, begroting, offertes en bijlagen hebben een herkenbare versie. Postcodes, eenheden en prijsbasis liggen vast.",
      "Het bestaande agentvoorstel bevat een offertevergelijker en een begrotingscontrole.",
      "Agentvoorstel",
      ""
    ],
    [
      "OFF-02",
      "off",
      "Zet aanbiedingen op dezelfde grondslag naast elkaar",
      "Open",
      "Vervolg",
      "Kostendeskundige",
      [
        "OFF-01"
      ],
      "Per post staan hoeveelheid, prijs, uitsluiting en vindplaats bij beide aanbieders. Voor een ontbrekende prijs staat er een vraag.",
      "In het agentvoorstel is afzonderlijk geprijsd steigerwerk een voorbeeld van een scopeverschil.",
      "Agentvoorstel",
      ""
    ],
    [
      "OFF-03",
      "off",
      "Verklaar afwijkingen ten opzichte van de begroting",
      "Open",
      "Vervolg",
      "Kostendeskundige en projectleider",
      [
        "OFF-02"
      ],
      "De vergelijkingsstaat splitst afwijkingen naar hoeveelheden, prijzen en scope. Het totaal sluit aan en de projectleider heeft vragen per inschrijver.",
      "Het agentvoorstel onderscheidt hoeveelheidswijzigingen, prijzen en toeslagen.",
      "Agentvoorstel",
      ""
    ]
  ],
  "start": [
    "G1.1",
    "G3.1",
    "G4.1"
  ],
  "statuses": [
    "Open",
    "In uitvoering",
    "Ter toetsing",
    "Gereed",
    "Geblokkeerd"
  ]
};
