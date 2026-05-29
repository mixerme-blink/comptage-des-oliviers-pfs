# Atlas Oliva - Comptage intelligent des oliviers

Ce dossier contient l'interface principale du système : une plateforme cartographique professionnelle pour visualiser les detections, preparer l'integration YOLOv8 et afficher les resultats regionaux.

## 1. Objectif

L'interface permet de :

- afficher les regions agricoles marocaines sur une carte interactive ;
- declencher une analyse par region ;
- visualiser le nombre d'oliviers detectes ;
- afficher une confiance moyenne ;
- preparer la connexion avec l'API YOLOv8 ;
- conserver un historique des dernieres analyses.

## 2. Structure

```text
olive-counting-member-a/
|-- index.html
|-- css/
|   |-- style.css
|-- js/
|   |-- app.js
|-- data/
|   |-- morocco-regions.geojson
|-- docs/
|   |-- roboflow_dataset_guide.md
```

## 3. Execution dans VS Code

1. Ouvrir le dossier `olive-counting-member-a` dans Visual Studio Code.
2. Installer l'extension `Live Server`.
3. Ouvrir `index.html`.
4. Clic droit puis `Open with Live Server`.
5. Cliquer sur une region pour tester la simulation.

## 4. Execution dans IntelliJ IDEA ou WebStorm

1. Ouvrir IntelliJ IDEA ou WebStorm.
2. Choisir `Open` puis selectionner le dossier `olive-counting-member-a`.
3. Ouvrir `index.html`.
4. Lancer le fichier dans le navigateur depuis l'IDE.

## 5. Execution avec Python

```bash
cd olive-counting-member-a
python -m http.server 5500
```

Ouvrir ensuite :

```text
http://localhost:5500
```

## 6. Passage du mode simulation au backend reel

Dans `js/app.js`, modifier :

```js
useMockApi: true
```

en :

```js
useMockApi: false
```

Puis verifier que l'API du membre B fonctionne sur :

```text
http://localhost:8000/detect-region
```

Le format attendu est :

```json
{
  "region": "Marrakech-Safi",
  "count": 1247,
  "confidence": 0.91
}
```
