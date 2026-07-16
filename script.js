let fiches = [];
let selectedCategory = null;

const categoryMap = {
    ventilation: [1, 2],
    conciergerie: [3, 4],
    sinistres: [5, 6],
    speciaux: [7, 8, 9],
    technique: [1, 4]
};

function normaliserTexte(texte) {
    return (texte || '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');
}

function filtrerResultats(recherche = '') {
    let resultats = fiches;

    // Appliquer le filtre par catégorie si une catégorie est sélectionnée
    if (selectedCategory) {
        const idsAutorisés = categoryMap[selectedCategory];
        resultats = resultats.filter(fiche => idsAutorisés.includes(fiche.id));
    }

    // Appliquer le filtre de recherche
    if (recherche) {
        const rechercheNormalisée = normaliserTexte(recherche);
        resultats = resultats.filter(fiche => {
            const texte = `${fiche.nom} ${fiche.description}`;
            return normaliserTexte(texte).includes(rechercheNormalisée);
        });
    }

    return resultats;
}

function afficherResultats(resultats) {
    const container = document.getElementById('results');

    if (!container) {
        return;
    }

    container.innerHTML = '';

    if (!resultats.length) {
        container.innerHTML = `
            <div class="empty-state">
                <h3>Aucun résultat trouvé</h3>
                <p>Essayez un autre mot-clé comme « papier », « acétone » ou « soude ».</p>
            </div>
        `;
        return;
    }

    resultats.forEach(fiche => {
        const lien = fiche.url
            ? `<a class="fiche-link" href="${fiche.url}" target="_blank" rel="noopener noreferrer">Ouvrir la fiche</a>`
            : '';

        container.innerHTML += `
            <article class="fiche">
                <h3>${fiche.nom}</h3>
                ${lien}
            </article>
        `;
    });
}

document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('searchInput');
    const filterButtons = document.querySelectorAll('.filter-btn');

    // Ajouter les event listeners sur les boutons de filtre
    filterButtons.forEach(button => {
        button.addEventListener('click', function () {
            const category = this.dataset.category;

            // Si on clique sur le même bouton, le désactiver
            if (selectedCategory === category) {
                selectedCategory = null;
                this.classList.remove('active');
            } else {
                // Désactiver tous les autres boutons
                filterButtons.forEach(btn => btn.classList.remove('active'));
                
                // Activer le bouton cliqué
                selectedCategory = category;
                this.classList.add('active');
            }

            // Réappliquer les filtres
            const recherche = searchInput ? normaliserTexte(searchInput.value) : '';
            const resultats = filtrerResultats(recherche);
            afficherResultats(resultats);
        });
    });

    if (searchInput) {
        searchInput.addEventListener('input', function () {
            const recherche = normaliserTexte(this.value);
            const resultats = filtrerResultats(recherche);
            afficherResultats(resultats);
        });
    }

    fetch('fiches.json')
        .then(response => {
            if (!response.ok) {
                throw new Error(`Erreur HTTP : ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            fiches = data;
            afficherResultats(fiches);
        })
        .catch(error => {
            console.error('Erreur lors du chargement du JSON :', error);
            const container = document.getElementById('results');
            if (container) {
                container.innerHTML = `
                    <div class="empty-state">
                        <h3>Impossible de charger les fiches</h3>
                        <p>Vérifiez que le fichier de données est bien présent et accessible.</p>
                    </div>
                `;
            }
        });
});
