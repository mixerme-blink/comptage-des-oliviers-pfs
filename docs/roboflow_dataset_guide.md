# Guide dataset et annotation Roboflow - Membre A

## 1. Role du dataset

Le dataset est la base de l'apprentissage YOLOv8. Si les images sont mal choisies ou si les annotations sont incoherentes, le modele du membre B donnera des resultats faibles, meme avec un bon algorithme.

## 2. Collecte des images

Sources possibles :

- Google Earth ;
- Sentinel Hub ;
- images drone disponibles ;
- jeux de donnees agricoles publics.

Zones recommandees :

- Marrakech-Safi ;
- Fes-Meknes ;
- Beni Mellal-Khenifra ;
- Draa-Tafilalet ;
- Souss-Massa.

Bonnes pratiques :

- choisir des images nettes ;
- eviter les nuages et les ombres fortes ;
- varier les regions et les densites ;
- garder une resolution suffisante pour distinguer chaque olivier.

## 3. Creation du projet Roboflow

1. Creer un compte sur Roboflow.
2. Creer un nouveau projet.
3. Choisir `Object Detection`.
4. Nommer la classe : `olive_tree`.
5. Importer les images collectees.

## 4. Annotation

Pour chaque image :

1. entourer chaque olivier avec une bounding box ;
2. garder la boite serree autour de la couronne de l'arbre ;
3. ne pas annoter les objets ambigus ;
4. verifier que toutes les boites utilisent la classe `olive_tree`.

Pourquoi une bounding box ?

YOLOv8 apprend a detecter les objets sous forme de boites. Chaque annotation indique au modele ou se trouve l'olivier dans l'image.

## 5. Split du dataset

Repartition conseillee :

- 70 % train ;
- 20 % validation ;
- 10 % test.

Le train sert a l'apprentissage, la validation sert au suivi pendant l'entrainement, et le test sert a l'evaluation finale.

## 6. Augmentation des donnees

Augmentations utiles :

- rotation faible ;
- flip horizontal ;
- variation de luminosite ;
- zoom leger ;
- bruit faible.

Eviter les transformations excessives, car elles peuvent creer des images irrealisistes.

## 7. Export YOLOv8

Dans Roboflow :

1. aller dans `Versions` ;
2. generer une version du dataset ;
3. choisir le format `YOLOv8`;
4. telecharger le zip ou copier le code d'import pour Google Colab.

Structure attendue :

```text
dataset/
|-- train/
|   |-- images/
|   |-- labels/
|-- valid/
|   |-- images/
|   |-- labels/
|-- test/
|   |-- images/
|   |-- labels/
|-- data.yaml
```

## 8. Livraison au membre B

Livrer :

- le lien Roboflow du projet ;
- le fichier zip YOLOv8 ;
- le fichier `data.yaml` ;
- quelques exemples d'images annotees ;
- les statistiques : nombre d'images, nombre total d'oliviers, split train/valid/test.
