// background.js for Manifest V2

// Utilisation de 'browser' (standard WebExtension) ou 'chrome'
const api = (typeof browser !== 'undefined') ? browser : chrome;

console.log("Background Script V2 Loaded");

api.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'SAVE_TRANSLATION') {
        const data = request.payload;

        console.log("Background: Received save request", data);

        // Utilisation explicite de 127.0.0.1 pour éviter les problèmes de résolution DNS IPv6 sur localhost
        fetch('http://127.0.0.1:5000/save', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(data)
        })
            .then(response => {
                console.log("Background: Fetch Response received", response.status);
                if (response.ok) {
                    // Le json() retourne une promesse
                    response.json().then(json => {
                        console.log("Background: JSON parsed", json);
                        sendResponse({ success: true, data: json });
                    }).catch(err => {
                        console.error("Background: JSON parse error", err);
                        sendResponse({ success: false, error: 'JSON Error: ' + err.message });
                    });
                } else {
                    console.error("Background: Server error", response.status);
                    sendResponse({ success: false, error: 'Server Error ' + response.status });
                }
            })
            .catch(error => {
                // Erreur réseau (ex: serveur éteint)
                console.error("Fetch error:", error);
                sendResponse({ success: false, error: 'Network Error: ' + error.message });
            });

        // Retourner true pour indiquer que la réponse est asynchrone
        return true;
    }
});
