# Translate Saver

Outil personnel pour sauvegarder les traductions de Google Traduction vers des fichiers locaux.

## Prérequis

- Python 3 installé
- Un navigateur compatible Web Extension (Safari, Chrome, Firefox...)

## Installation

### 1. Partie Serveur (Backend)

1.  Ouvrez un terminal.
2.  Naviguez vers le dossier du projet :
    ```bash
    cd /Users/thomas/Desktop/Projets/extentionSafariTraduction
    ```
3.  Installez les dépendances Python :
    ```bash
    pip install flask flask-cors
    ```
4.  Lancez le serveur :
    ```bash
    python3 server.py
    ```
    Le serveur tournera sur `http://localhost:5000`. Laissez cette fenêtre de terminal ouverte pendant que vous utilisez l'extension.

### 2. Partie Extension (Frontend)

1.  Ouvrez Safari.
2.  Allez dans **Développement** > **Autoriser les extensions non signées** (Cochez cette option).
    *   *Si vous ne voyez pas le menu Développement, allez dans Safari > Réglages > Avancées et cochez "Afficher les fonctionnalités pour les développeurs web".*
3.  Allez dans **Développement** > **Afficher le constructeur d'extension**.
4.  Cliquez sur le `+` en bas à gauche > **Ajouter une extension** > **Ajouter une extension existante**.
5.  Sélectionnez le dossier contenant `manifest.json` (ce dossier `/Users/thomas/Desktop/Projets/extentionSafariTraduction`).
6.  Cliquez sur **Lancer** en haut à droite.

## Utilisation

1.  Assurez-vous que `server.py` est lancé (avec `python3 server.py`).
2.  Allez sur [translate.google.com](https://translate.google.com/).
3.  Faites une traduction.
4.  Cliquez sur le bouton **Sauvegarder** qui apparaît dans l'interface.
5.  Vérifiez le dossier `Vocabulaire` : un fichier correspondant la langue cible (ex: `Anglais.txt`) doit contenir votre traduction.
