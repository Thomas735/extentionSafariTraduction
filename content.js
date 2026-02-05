// Sélecteurs pour Google Traduction
// SI GOOGLE CHANGE SON SITE, C'EST ICI QU'IL FAUT MODIFIER LES SÉLECTEURS
const SELECTORS = {
    // Zone de texte source (souvent un textarea ou une div éditable)
    source: 'textarea[jsname="BJE2fc"], .er8xn',

    // Zone de texte traduit (souvent un span avec jsname="W297wb" ou une classe spécifique)
    // Note: Google découpe parfois le résultat en plusieurs spans.
    targetContainer: '.usGWQd, .J0lOec',
    targetText: 'span[jsname="W297wb"]',

    // Bouton de langue cible (celui qui est sélectionné)
    // Cherche le bouton qui a l'attribut aria-selected="true" dans la barre des langues d'arrivée
    targetLanguageBtn: 'button[aria-selected="true"][jsname="T3bwCf"]', // Sélecteur approximatif, peut nécessiter ajustement

    // L'endroit où l'on veut injecter notre bouton (ex: la barre d'outils en bas des zones de texte)
    injectionPoint: '.VfPpkd-dgl2Hf-ppHlrf-sM5MNb' // Classe complexe, cherchons plutôt un conteneur plus stable si possible
};

function getTranslationData() {
    // 1. Récupérer la source
    // Essaie le textarea d'abord, sinon cherche le texte affiché
    let sourceElement = document.querySelector('textarea');
    let sourceText = sourceElement ? sourceElement.value : "";
    if (!sourceText) {
        // Fallback si ce n'est pas un textarea (mode lecture seule ?)
        const sourceDisplay = document.querySelector(SELECTORS.source);
        if (sourceDisplay) sourceText = sourceDisplay.innerText;
    }

    // 2. Récupérer la cible
    // On récupère tous les spans de traduction et on les joint
    const targetSpans = document.querySelectorAll(SELECTORS.targetText);
    let targetText = Array.from(targetSpans).map(s => s.innerText).join(' ');

    if (!targetText) {
        // Fallback: prendre tout le texte du conteneur de résultat
        const container = document.querySelector(SELECTORS.targetContainer);
        if (container) targetText = container.innerText;
    }

    // 3. Récupérer la langue
    // On essaie de trouver le bouton actif dans la liste des langues cibles
    // Google a deux barres de langue: source (gauche) et cible (droite).
    // On regarde la partie droite (côté résultat).
    // Une astuce simple: regarder le texte du bouton de langue affiché au dessus de la boite de résultat
    let language = "anglais"; // Valeur par défaut

    // Sélecteur générique pour les onglets de langue cible. 
    // Souvent, la langue sélectionnée a une classe indiquant l'état actif ou aria-selected="true"
    // C'est la partie la plus fragile.
    // On va essayer d'inspecter les boutons de l'entête "Target language"
    const langButtons = document.querySelectorAll('button[aria-selected="true"]');
    if (langButtons.length >= 2) {
        // Le deuxième bouton actif est généralement la langue cible (le premier est la langue source)
        language = langButtons[1].innerText;
    } else if (langButtons.length === 1) {
        // Si un seul, c'est peut-être la source ou la cible, ambigu.
        // On regarde si on trouve un conteneur spécifique 'tlid-input-button-text' (ancien) ou similaire
        // Essayons de récupérer le code langue dans l'URL si possible? ex: &tl=en
        const urlParams = new URLSearchParams(window.location.search);
        const tl = urlParams.get('tl');
        if (tl) language = tl; // C'est un code (en, fr), pas le nom complet, mais ça peut suffire pour le fichier
    }

    return {
        source_text: sourceText,
        target_text: targetText,
        language: language
    };
}

function handleResponse(response, btn) {
    if (response && response.success) {
        console.log("Sauvegarde réussie via background !");
        if (btn) {
            btn.classList.add('success');
            btn.innerText = "Sauvegardé !";
            setTimeout(() => {
                btn.classList.remove('success');
                btn.innerText = "Sauvegarder";
            }, 2000);
        }
    } else {
        const errorMsg = (response && response.error) ? response.error : "Erreur inconnue (Réponse vide)";
        console.error("Erreur serveur:", errorMsg);
        if (btn) btn.classList.add('error');
        alert("Erreur : " + errorMsg);
    }
}

function sendData(data) {
    const btn = document.getElementById('save-translation-btn');
    if (!data.source_text || !data.target_text) {
        console.warn("Rien à sauvegarder");
        if (btn) {
            btn.innerText = "Vide ?";
            setTimeout(() => btn.innerText = "Sauvegarder", 2000);
        }
        return;
    }

    // Détection Safari / Chrome
    // Safari prend en charge 'browser' et les Promesses.
    // Chrome utilise 'chrome' et les callbacks (bien que MV3 commence à supporter les promesses).

    if (typeof browser !== 'undefined') {
        // Mode Safari / Firefox (Promise)
        browser.runtime.sendMessage({
            type: 'SAVE_TRANSLATION',
            payload: data
        })
            .then(response => {
                handleResponse(response, btn);
            })
            .catch(error => {
                console.error("Communication error:", error);
                alert("Erreur de communication : " + error.message);
                if (btn) btn.classList.add('error');
            });
    } else {
        // Mode Chrome (Callback)
        chrome.runtime.sendMessage({
            type: 'SAVE_TRANSLATION',
            payload: data
        }, (response) => {
            if (chrome.runtime.lastError) {
                console.error("Runtime Error:", chrome.runtime.lastError);
                return;
            }
            handleResponse(response, btn);
        });
    }
}

function createButton() {
    if (document.getElementById('save-translation-btn')) return;

    const btn = document.createElement('button');
    btn.id = 'save-translation-btn';
    btn.innerText = "Sauvegarder";
    btn.onclick = () => {
        const data = getTranslationData();
        console.log("Données récupérées:", data);
        sendData(data);
    };

    // Trouver un bon endroit pour l'insérer
    // On cherche la barre d'action en bas de la zone de traduction ou à côté des boutons de copie/audio
    // Souvent c'est un conteneur avec role="toolbar" ou similaire.
    // Essayons d'insérer après la zone de résultat pour être sûr.

    // Stratégie : ajouter en position absolue ou fixe si on ne trouve pas le conteneur parfait,
    // ou l'ajouter dans le DOM près du résultat.

    const targetContainer = document.querySelector('.lRu31'); // Conteneur global traduction

    if (targetContainer) {
        // On l'ajoute simplement en fixed en bas à droite pour être sûr qu'il soit visible
        // indépendamment de la structure complexe de Google
        btn.style.position = "fixed";
        btn.style.bottom = "20px";
        btn.style.right = "20px";
        document.body.appendChild(btn);
    } else {
        // Fallback: ajout au body
        btn.style.position = "fixed";
        btn.style.bottom = "20px";
        btn.style.right = "20px";
        document.body.appendChild(btn);
    }
}

// Observer pour gérer le chargement dynamique (SPA)
const observer = new MutationObserver((mutations) => {
    if (!document.getElementById('save-translation-btn')) {
        createButton();
    }
});

observer.observe(document.body, { childList: true, subtree: true });

// Lancer une fois au début
setTimeout(createButton, 1000);
