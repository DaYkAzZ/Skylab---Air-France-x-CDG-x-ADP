---
title: Audit — exigences d'anglais Air France vs contenu SkyLab
date: 2026-12-18
tags: [audit, pedagogie, contenu, air-france]
---

# Audit : la plateforme forme-t-elle à l'anglais exigé par Air France ?

Comparaison entre ce qu'Air France demande en anglais pour six métiers (agent·e d'escale, sûreté, piste, PNC, pilote, recrutement) et ce que couvrent les 19 missions / 134 questions de la v0.5.

**Méthode :** pages officielles Air France lues le 2026-12-18 (PNC, pilote de ligne, cadets 2026, conseils recrutement, Business Partner Recrutement), offres d'emploi et fiches de certification pour les métiers que le site corporate ne détaille pas, puis relecture des questions de `src/data/tracks/`. Le catalogue de l'École des Escales Air France (PDF) n'a pas pu être ouvert (le serveur ne répondait pas), et la page « Exploitation sol » a été bloquée par une vérification anti-robot : **à consulter à la main**.

> [!IMPORTANT]
> Constat principal : **tous les tests d'anglais qu'Air France accepte désormais évaluent l'oral** (LILATE, Linguaskill avec Speaking, épreuve d'anglais PSY0 des cadets, FCL.055 pour les pilotes). Le TOEIC n'est plus accepté pour les PNC et l'escale. Or **SkyLab n'a aucun exercice où l'étudiant parle ou écrit** : tout est en réception (écouter, lire, choisir). La plateforme prépare à *comprendre* le métier, pas encore à *réussir la sélection*.

## Exigences officielles, métier par métier

| Métier | Niveau exigé | Certifications acceptées | Source |
| --- | --- | --- | --- |
| **PNC** (CDI et alternance) | **B2 dans chacune des 3 compétences** Speaking / Reading / Listening, certificat de moins de 24 mois | **LILATE ou Linguaskill** (General ou Business) uniquement | [Air France, PNC](https://corporate.airfrance.com/fr/personnel-navigant-commercial) (officiel) |
| **Agent·e d'escale commercial** | B1 (apprenti, Roissy) à B2 (CDD / CDI), 3 compétences, moins de 24 mois | LILATE, Linguaskill ; certaines offres acceptent aussi VTest | Offres Air France relayées par [air-jobs.fr](https://www.air-jobs.fr/offres-emploi/agent-descale-commercial-fh-vivier-cdd-a-roissy-cdg-6ae0c028d104d) et [Glassdoor](https://www.glassdoor.fr/job-listing/apprenti-agent-d-escale-commercial-%C3%A0-l-a%C3%A9roport-de-roissy-fh-air-france-klm-JV_KO0,60_KE61,75.htm?jl=1009988329282) (l'offre d'origine n'est plus en ligne) |
| **Pilote, filière professionnelle** | **FCL.055 niveau ≥ 5** (pas 4) **et TOEIC LR ≥ 850** | FCL.055 / 055D + TOEIC | [Air France, pilote de ligne](https://corporate.airfrance.com/fr/pilote-de-ligne) (officiel) |
| **Pilote, cadets 2026** | Épreuve « anglais renforcé » listening, reading **et speaking** intégrée à la pré-sélection PSY0 en ligne (le TOEIC n'est plus exigé) | Test interne Air France | [Air France, pilote de ligne](https://corporate.airfrance.com/fr/pilote-de-ligne), [campagne 2026](https://corporate.airfrance.com/fr/actualites/devenez-pilote-la-campagne-de-recrutement-du-programme-cadets-air-france-est-ouverte) (officiel) |
| **Agent·e de piste** | Anglais « apprécié », pas obligatoire | Attestation LILATE ou Linguaskill demandée sur l'offre d'alternance | [La bonne alternance](https://labonnealternance.apprentissage.beta.gouv.fr/emploi/offres_emploi_partenaires/69caf7b845843f61b0431579/agent-agente-de-piste) |
| **Agent·e de sûreté** (employé par un prestataire de sûreté, pas par Air France) | « Bonnes bases » ; certaines formations CQP incluent des mises en situation au filtrage **en anglais** ; postes « bilingues » à Roissy en B2 | CQP agent de sûreté aéroportuaire + carte professionnelle | [Onisep](https://www.onisep.fr/ressources/univers-metier/metiers/agent-agente-de-surete-aeroportuaire), [fiche CQP](https://www.intercariforef.org/outils/recherche-certifinfo/certifications/113575), [offre bilingue Roissy](https://candidat.francetravail.fr/offres/recherche/detail/5179234) |
| **Recrutement** (passer la sélection) | Le certificat d'anglais conditionne la recevabilité ; puis entretien RH et entretien manager | Voir le métier visé | [Conseils des recruteurs Air France](https://corporate.airfrance.com/fr/les-conseils-de-nos-experts-en-recrutement-by-Airfrance) (officiel) |
| **Recruteur·se** (Business Partner Recrutement) | Aucune exigence d'anglais affichée | — | [Air France, Business Partner Recrutement](https://corporate.airfrance.com/fr/business-partner-recrutement) (officiel) |

Ce que testent les certifications (d'après [TourMaG](https://www.tourmag.com/TOEIC-Linguaskill-LILATE-quelle-certification-d-anglais-choisir-pour-devenir-PNC_a127414.html), source non officielle écrite par un organisme de préparation) : le **LILATE** se passe en visio avec un examinateur, avec réaction orale spontanée et **mises en situation** (annonces, conflit, urgence médicale) ; le **Linguaskill** est adaptatif et sur ordinateur, l'oral est enregistré sans interlocuteur.

## Couverture de SkyLab, métier par métier

Légende : ✅ couvert · 🟡 partiel · ❌ absent.

### Agent·e d'escale (`passenger`, 4 missions A2 → B2) — bonne couverture du métier

✅ accueil et documents, siège, enregistrement des bagages, excédent et frais, PMR, mineur non accompagné, objets interdits en soute, embarquement par groupes, dernier appel, retard, bagage cabine trop grand, annulation et réacheminement, correspondance manquée, bagage perdu (PIR).
🟡 annonces au micro : seulement comprises, jamais produites.
❌ contrôle des documents de voyage (visa, ESTA, validité du passeport, refus d'embarquement), surbooking et appel aux volontaires, épeler un nom ou une référence de réservation avec l'alphabet OACI (présent seulement dans le parcours pilote), transfert et comptoir correspondances, échanges au téléphone ou à la radio avec les autres services.

### Agent·e de sûreté (`security`, 3 missions A2 → B2) — bonne couverture du poste d'inspection filtrage

✅ consignes au portique, bacs, ordinateur, liquides 100 ml, lait bébé, alarme, objet confisqué, « avez-vous fait votre bagage vous-même ? », palpation expliquée avec respect, tension dans la file, coupe-file, bagage abandonné.
❌ scanner corporel (« raise your arms »), test de traces d'explosifs, palpation par une personne du même sexe ou en salle isolée à la demande, médicaments et dispositifs médicaux (pompe à insuline, pacemaker), sacs scellés duty-free (STEB), refus de se soumettre au contrôle et ses conséquences, passation à la police.

### Agent·e de piste (`ramp`, 3 missions A2 → B2) — couvre plus que ce qui est exigé

✅ vocabulaire du tarmac et des engins, cales, cônes, FOD, bagages prioritaires, radio avec les opérations, avitaillement, communication casque pendant le repoussage, orage, charges lourdes, dommage sur l'avion.
❌ document de chargement (LIR / loadsheet), marchandises dangereuses et animaux en soute (NOTOC, AVI), conteneurs ULD et leurs immatriculations (lecture avec l'alphabet OACI), dégivrage, gestes de guidage, remorquage.

### PNC (`cabin`, 4 missions A2 → B2) — bonne couverture du métier, préparation à la sélection insuffisante

✅ accueil à bord, bagages en coffre, ceintures, issue de secours, repas et allergies, divertissement en panne, duty free, ordres entre membres d'équipage, démonstration de sécurité, turbulences, recherche d'un médecin, malaise, passager ivre, rapport au commandant, atterrissage d'urgence, ordres d'évacuation.
🟡 annonces : comprises ou remises dans l'ordre, jamais **dites** ; or c'est précisément ce que le LILATE fait jouer.
❌ **expression orale** (exigée en B2), feu ou fumée en cabine, dépressurisation côté cabine, cigarette aux toilettes, passagers à besoins particuliers à bord (bébé, PMR, mineur accompagné), formalités d'arrivée (douane, immigration), clientèle premium et réclamations, briefing équipage.
Niveau : le parcours s'arrête au B2, c'est le minimum exigé **dans chaque compétence** ; il faudrait des missions qui visent un B2 solide, voire C1.

### Pilote (`flightdeck`, 3 missions B1 → « OACI 4 ») — décalage de niveau

✅ alphabet et nombres, immatriculations, fréquences, niveaux de vol, transpondeur, vent, autorisations de roulage, de décollage, collationnements, « wilco », mayday / pan-pan, codes d'urgence, anglais courant en situation anormale, remise des gaz.
❌ **niveau visé trop bas** : Air France exige le **niveau 5** OACI (filière professionnelle) ; le niveau 4 est le minimum réglementaire, pas le niveau de recrutement.
❌ **compréhension écrite type TOEIC ≥ 850** (textes longs, documentation technique) et l'épreuve « anglais renforcé » des cadets (listening, reading, speaking, plus une culture aéronautique générale).
❌ METAR, TAF, ATIS, NOTAM ; épreuve FCL.055 elle-même (décrire une image, raconter un incident, interagir en dehors de la phraséologie) ; aucune prise de parole.

### Recrutement (`career`, 2 missions B1 → B2) — trop mince pour l'enjeu

✅ se présenter, expérience, motivation, horaires décalés, langues parlées, méthode STAR, point faible, question hypothétique, projet à cinq ans, questions à poser, conclusion.
❌ **préparation aux certifications** LILATE et Linguaskill (format, types de tâches, chronométrage) : c'est la porte d'entrée de l'escale et du PNC.
❌ entretien propre à chaque métier (mise en situation PNC, questions sûreté), « Why Air France? » (connaissance de la compagnie), lettre de motivation et CV en anglais.
❌ si l'objectif est le **métier de recruteur·se** : rien n'est prévu (conduire un entretien en anglais, évaluer un candidat). Air France n'affiche d'ailleurs pas d'exigence d'anglais pour ce poste : à clarifier avec les partenaires avant d'investir dessus.

## Synthèse

| Métier | Situations du métier | Niveau visé vs exigé | Prépare au test d'entrée ? |
| --- | --- | --- | --- |
| Escale | Bon | A2 → B2 / B1 à B2 exigé : OK | ❌ pas d'oral |
| Sûreté | Bon | A2 → B2 / « bonnes bases » : OK | Sans objet (CQP) |
| Piste | Bon | A2 → B2 / « apprécié » : OK | Sans objet |
| PNC | Bon | B2 max / B2 minimum dans 3 compétences : juste | ❌ pas d'oral, pas de format LILATE |
| Pilote | Moyen | OACI 4 / OACI 5 + TOEIC 850 : **insuffisant** | ❌ |
| Recrutement | Faible | B1 → B2 | ❌ pas de préparation aux certifications |

## Recommandations, par priorité

1. **Ajouter la production orale** (reconnaissance vocale du navigateur) : répondre à un passager, faire une annonce, collationner une autorisation. C'est le point n° 4 de la [Roadmap](roadmap.md) ; l'audit montre qu'il doit passer en tête, car il conditionne la sélection PNC, escale et pilote.
2. **Parcours « Certification »** dans le recrutement : formats LILATE (mise en situation avec examinateur) et Linguaskill (tâches orales enregistrées, lecture, écoute), avec un test blanc par compétence.
3. **Relever le parcours pilote** au niveau OACI 5 : METAR / TAF / ATIS, épreuve type FCL.055, compréhension écrite technique pour le TOEIC 850, et une mission « préparation PSY0 cadets ».
4. **Combler les situations manquantes** listées ci-dessus, en priorité : documents de voyage et surbooking (escale), scanner corporel et dispositifs médicaux (sûreté), feu en cabine et annonces à produire (PNC), loadsheet et marchandises dangereuses (piste).
5. **Viser plus haut que le minimum** : une mission B2+ / C1 par parcours PNC et escale, puisque le B2 est exigé dans chacune des trois compétences.
6. **À vérifier par l'équipe** : catalogue de l'École des Escales Air France et page « Exploitation sol et opérations aériennes » (non lus ici), et confirmation des niveaux par les recruteurs partenaires.

Related: [Parcours apprenant](parcours-apprenant.md), [Contenu pédagogique](contenu-pedagogique.md), [Roadmap](roadmap.md), [État du projet](etat-projet.md)
