// Déclaration des variables globales
let portefeuille = JSON.parse(localStorage.getItem('portefeuille')) || [];
let chiffreAffaire = JSON.parse(localStorage.getItem('chiffreAffaire')) || [];
let retraits = JSON.parse(localStorage.getItem('retraits')) || [];
let soldePortefeuille = parseFloat(localStorage.getItem('soldePortefeuille')) || 0;
let soldeCAEpargne = parseFloat(localStorage.getItem('soldeCAEpargne')) || 0;

// Éléments du DOM
const navLinks = document.querySelectorAll('.nav-link');
const contentSections = document.querySelectorAll('.content-section');
const bankerNameInput = document.getElementById('banker-name');
const datetimeSpan = document.getElementById('datetime');

const portefeuilleForm = document.getElementById('portefeuille-form');
const caForm = document.getElementById('chiffre-affaire-form');
const retraitForm = document.getElementById('retrait-form');
const bilanForm = document.getElementById('bilan-form');
const dashboardFilterForm = document.getElementById('dashboard-filter-form');

const portefeuilleTableBody = document.querySelector('#portefeuille-table tbody');
const caTableBody = document.querySelector('#chiffre-affaire-table tbody');
const retraitTableBody = document.querySelector('#retrait-table tbody');

const montantTotalSpan = document.getElementById('montant-total');
const montantEpargnerSpan = document.getElementById('montant-epargner');
const montantInvestirSpan = document.getElementById('montant-investir');
const montantReserveSpan = document.getElementById('montant-reserve');

const dashboardPortefeuilleSpan = document.getElementById('dashboard-portefeuille');
const dashboardCAEpargneSpan = document.getElementById('dashboard-ca-epargne');

const bilanDepotsPortefeuilleSpan = document.getElementById('bilan-depots-portefeuille');
const bilanRetraitsPortefeuilleSpan = document.getElementById('bilan-retraits-portefeuille');
const bilanDepotsCASpan = document.getElementById('bilan-depots-ca');
const bilanRetraitsCASpan = document.getElementById('bilan-retraits-ca');
const bilanSoldePortefeuilleSpan = document.getElementById('bilan-solde-portefeuille');
const bilanSoldeEpargneCASpan = document.getElementById('bilan-solde-epargne-ca');
const bilanConseilsText = document.getElementById('bilan-conseils-texte');

// Initialisation des données et de l'affichage
document.addEventListener('DOMContentLoaded', () => {
    updateDateTime();
    setInterval(updateDateTime, 1000);
    loadData();
    renderPortefeuilleTable();
    renderCATable();
    renderRetraitTable();
    updateDashboardSummary();
    updatePortefeuilleSummary();
    updateCASummary();
    renderCharts();
});

// Écouteurs d'événements
navLinks.forEach(link => {
    link.addEventListener('click', e => {
        e.preventDefault();
        const targetId = e.target.getAttribute('data-target');
        activateSection(targetId);
    });
});

bankerNameInput.addEventListener('change', () => {
    localStorage.setItem('bankerName', bankerNameInput.value);
});

portefeuilleForm.addEventListener('submit', handlePortefeuilleSubmit);
caForm.addEventListener('submit', handleCASubmit);
retraitForm.addEventListener('submit', handleRetraitSubmit);
bilanForm.addEventListener('submit', handleBilanSubmit);
dashboardFilterForm.addEventListener('submit', handleDashboardFilter);

document.getElementById('imprimer-dashboard-btn').addEventListener('click', () => {
    window.print();
});

document.getElementById('imprimer-bilan-btn').addEventListener('click', () => {
    window.print();
});

// Fonctions de gestion de la navigation
function activateSection(targetId) {
    contentSections.forEach(section => section.classList.remove('active'));
    navLinks.forEach(link => link.classList.remove('active'));

    document.getElementById(targetId).classList.add('active');
    document.querySelector(`[data-target="${targetId}"]`).classList.add('active');
    
    // Mettre à jour l'en-tête
    const headerTitle = document.querySelector('.header h1');
    const navTitle = document.querySelector(`[data-target="${targetId}"]`).textContent;
    headerTitle.textContent = navTitle;
    
    // Mettre à jour les données si nécessaire
    if (targetId === 'portefeuille') {
        renderPortefeuilleTable();
        updatePortefeuilleSummary();
    } else if (targetId === 'chiffre-affaire') {
        renderCATable();
        updateCASummary();
    } else if (targetId === 'retrait') {
        renderRetraitTable();
    } else if (targetId === 'diagramme') {
        renderCharts();
    }
}

// Fonctions de gestion des données et de l'affichage
function updateDateTime() {
    const now = new Date();
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    };
    datetimeSpan.textContent = now.toLocaleDateString('fr-FR', options);
}

function loadData() {
    const savedName = localStorage.getItem('bankerName');
    if (savedName) {
        bankerNameInput.value = savedName;
    }
}

function saveData() {
    localStorage.setItem('portefeuille', JSON.stringify(portefeuille));
    localStorage.setItem('chiffreAffaire', JSON.stringify(chiffreAffaire));
    localStorage.setItem('retraits', JSON.stringify(retraits));
    localStorage.setItem('soldePortefeuille', soldePortefeuille);
    localStorage.setItem('soldeCAEpargne', soldeCAEpargne);
}

// Fonctions de gestion du portefeuille
function handlePortefeuilleSubmit(e) {
    e.preventDefault();
    const montant = parseFloat(document.getElementById('montant').value);
    const mois = document.getElementById('mois').value;
    const annee = parseInt(document.getElementById('annee').value);
    const bankerName = bankerNameInput.value || 'Inconnu';

    const rapportNumero = `Rapport-${portefeuille.length + 1}`;

    const newTransaction = {
        rapportNumero,
        montant,
        mois,
        annee,
        bankerName
    };
    portefeuille.push(newTransaction);
    soldePortefeuille += montant;

    saveData();
    renderPortefeuilleTable();
    updatePortefeuilleSummary();
    portefeuilleForm.reset();
}

function renderPortefeuilleTable() {
    portefeuilleTableBody.innerHTML = '';
    portefeuille.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.rapportNumero}</td>
            <td>${item.montant.toLocaleString('fr-FR')} XAF</td>
            <td>${item.mois}</td>
            <td>${item.annee}</td>
            <td>${item.bankerName}</td>
            <td>
                <button class="btn btn-delete" onclick="deletePortefeuilleItem(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        portefeuilleTableBody.appendChild(row);
    });
}

function deletePortefeuilleItem(index) {
    const montant = portefeuille[index].montant;
    soldePortefeuille -= montant;
    portefeuille.splice(index, 1);
    saveData();
    renderPortefeuilleTable();
    updatePortefeuilleSummary();
    updateDashboardSummary();
}

function updatePortefeuilleSummary() {
    montantTotalSpan.textContent = `${soldePortefeuille.toLocaleString('fr-FR')} XAF`;
    updateDashboardSummary();
}

// Fonctions de gestion du chiffre d'affaire
function handleCASubmit(e) {
    e.preventDefault();
    const rapport = document.getElementById('ca-rapport').value;
    const ca = parseFloat(document.getElementById('chiffre-affaire-input').value);
    const date = document.getElementById('ca-date').value;
    const bankerName = bankerNameInput.value || 'Inconnu';

    const montantEpargne = ca * 0.4;
    const montantInvesti = ca * 0.4;
    const montantReserve = ca * 0.2;

    const newCA = {
        rapport,
        chiffreAffaire: ca,
        date,
        montantEpargne,
        montantInvesti,
        montantReserve,
        bankerName
    };
    chiffreAffaire.push(newCA);
    soldeCAEpargne += montantEpargne;

    saveData();
    renderCATable();
    updateCASummary();
    caForm.reset();
}

function renderCATable() {
    caTableBody.innerHTML = '';
    chiffreAffaire.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.rapport}</td>
            <td>${item.chiffreAffaire.toLocaleString('fr-FR')} XAF</td>
            <td>${item.date}</td>
            <td>${item.montantEpargne.toLocaleString('fr-FR')} XAF</td>
            <td>${item.montantInvesti.toLocaleString('fr-FR')} XAF</td>
            <td>${item.montantReserve.toLocaleString('fr-FR')} XAF</td>
            <td>${item.bankerName}</td>
            <td>
                <button class="btn btn-delete" onclick="deleteCAItem(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        caTableBody.appendChild(row);
    });
}

function deleteCAItem(index) {
    const montantEpargne = chiffreAffaire[index].montantEpargne;
    soldeCAEpargne -= montantEpargne;
    chiffreAffaire.splice(index, 1);
    saveData();
    renderCATable();
    updateCASummary();
    updateDashboardSummary();
}

function updateCASummary() {
    const totalEpargne = chiffreAffaire.reduce((sum, item) => sum + item.montantEpargne, 0);
    const totalInvesti = chiffreAffaire.reduce((sum, item) => sum + item.montantInvesti, 0);
    const totalReserve = chiffreAffaire.reduce((sum, item) => sum + item.montantReserve, 0);

    montantEpargnerSpan.textContent = `${totalEpargne.toLocaleString('fr-FR')} XAF`;
    montantInvestirSpan.textContent = `${totalInvesti.toLocaleString('fr-FR')} XAF`;
    montantReserveSpan.textContent = `${totalReserve.toLocaleString('fr-FR')} XAF`;
    updateDashboardSummary();
}

// Fonctions de gestion des retraits
function handleRetraitSubmit(e) {
    e.preventDefault();
    const date = document.getElementById('retrait-date').value;
    const retraitPortefeuille = parseFloat(document.getElementById('retrait-portefeuille').value) || 0;
    const retraitCA = parseFloat(document.getElementById('retrait-ca').value) || 0;
    const bankerName = bankerNameInput.value || 'Inconnu';

    if (retraitPortefeuille > soldePortefeuille || retraitCA > soldeCAEpargne) {
        alert("Fonds insuffisants pour effectuer le retrait.");
        return;
    }

    soldePortefeuille -= retraitPortefeuille;
    soldeCAEpargne -= retraitCA;

    const newRetrait = {
        date,
        retraitPortefeuille,
        retraitCA,
        bankerName
    };
    retraits.push(newRetrait);

    saveData();
    renderRetraitTable();
    updatePortefeuilleSummary();
    updateCASummary();
    retraitForm.reset();
}

function renderRetraitTable() {
    retraitTableBody.innerHTML = '';
    retraits.forEach((item, index) => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.date}</td>
            <td>${item.retraitPortefeuille.toLocaleString('fr-FR')} XAF</td>
            <td>${item.retraitCA.toLocaleString('fr-FR')} XAF</td>
            <td>${item.bankerName}</td>
            <td>
                <button class="btn btn-delete" onclick="deleteRetraitItem(${index})"><i class="fas fa-trash"></i></button>
            </td>
        `;
        retraitTableBody.appendChild(row);
    });
}

function deleteRetraitItem(index) {
    const retraitPortefeuille = retraits[index].retraitPortefeuille;
    const retraitCA = retraits[index].retraitCA;
    soldePortefeuille += retraitPortefeuille;
    soldeCAEpargne += retraitCA;
    retraits.splice(index, 1);
    saveData();
    renderRetraitTable();
    updatePortefeuilleSummary();
    updateCASummary();
    updateDashboardSummary();
}

// Fonctions de gestion du bilan
function handleBilanSubmit(e) {
    e.preventDefault();
    const mois = document.getElementById('bilan-mois').value;
    const annee = parseInt(document.getElementById('bilan-annee').value);

    const filteredPortefeuille = portefeuille.filter(item => {
        const itemDate = new Date(item.mois);
        return item.annee === annee && itemDate.getMonth() === new Date(mois).getMonth() && itemDate.getFullYear() === new Date(mois).getFullYear();
    });

    const filteredCA = chiffreAffaire.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate.getFullYear() === annee && itemDate.getMonth() === new Date(mois).getMonth();
    });

    const filteredRetraits = retraits.filter(item => {
        const itemDate = new Date(item.date);
        return itemDate.getFullYear() === annee && itemDate.getMonth() === new Date(mois).getMonth();
    });

    const totalDepotsPortefeuille = filteredPortefeuille.reduce((sum, item) => sum + item.montant, 0);
    const totalRetraitsPortefeuille = filteredRetraits.reduce((sum, item) => sum + item.retraitPortefeuille, 0);
    const totalDepotsCA = filteredCA.reduce((sum, item) => sum + item.montantEpargne, 0);
    const totalRetraitsCA = filteredRetraits.reduce((sum, item) => sum + item.retraitCA, 0);

    const soldeFinalPortefeuille = totalDepotsPortefeuille - totalRetraitsPortefeuille;
    const soldeFinalCAEpargne = totalDepotsCA - totalRetraitsCA;

    bilanDepotsPortefeuilleSpan.textContent = `${totalDepotsPortefeuille.toLocaleString('fr-FR')} XAF`;
    bilanRetraitsPortefeuilleSpan.textContent = `${totalRetraitsPortefeuille.toLocaleString('fr-FR')} XAF`;
    bilanDepotsCASpan.textContent = `${totalDepotsCA.toLocaleString('fr-FR')} XAF`;
    bilanRetraitsCASpan.textContent = `${totalRetraitsCA.toLocaleString('fr-FR')} XAF`;
    bilanSoldePortefeuilleSpan.textContent = `${soldeFinalPortefeuille.toLocaleString('fr-FR')} XAF`;
    bilanSoldeEpargneCASpan.textContent = `${soldeFinalCAEpargne.toLocaleString('fr-FR')} XAF`;

    generateConseils(soldeFinalPortefeuille, soldeFinalCAEpargne);
}

function generateConseils(soldePortefeuille, soldeCAEpargne) {
    let conseils = "";
    if (soldePortefeuille < 0) {
        conseils += "⚠️ Attention : Votre portefeuille est en négatif ce mois-ci. Revoyez vos dépenses. ";
    } else if (soldePortefeuille === 0) {
        conseils += "Votre portefeuille est stable. Veillez à le maintenir. ";
    } else {
        conseils += "📈 Excellent ! Votre portefeuille est en croissance. Continuez comme ça ! ";
    }

    if (soldeCAEpargne < 0) {
        conseils += "⚠️ Votre solde d'épargne est en négatif. Pensez à réinjecter de l'argent pour l'équilibre. ";
    } else if (soldeCAEpargne > 500000) {
        conseils += "💡 Vous avez une bonne épargne. Envisagez un investissement pour maximiser vos gains. ";
    } else {
        conseils += "Votre épargne du Chiffre d'Affaire est en bonne voie. ";
    }

    if (chiffreAffaire.length === 0) {
        conseils += "N'oubliez pas d'enregistrer votre chiffre d'affaire pour avoir une analyse complète. ";
    }

    if (conseils === "") {
        conseils = "Aucune donnée suffisante pour générer des conseils pour ce mois.";
    }

    bilanConseilsText.textContent = conseils;
}

// Fonctions du tableau de bord
function handleDashboardFilter(e) {
    e.preventDefault();
    const mois = document.getElementById('dashboard-mois').value;
    const annee = parseInt(document.getElementById('dashboard-annee').value);

    let filteredPortefeuille = portefeuille;
    let filteredCA = chiffreAffaire;
    let filteredRetraits = retraits;

    if (mois) {
        filteredPortefeuille = filteredPortefeuille.filter(item => item.mois === mois);
        filteredCA = filteredCA.filter(item => item.date.startsWith(mois));
        filteredRetraits = filteredRetraits.filter(item => item.date.startsWith(mois));
    }
    if (annee) {
        filteredPortefeuille = filteredPortefeuille.filter(item => item.annee === annee);
        filteredCA = filteredCA.filter(item => new Date(item.date).getFullYear() === annee);
        filteredRetraits = filteredRetraits.filter(item => new Date(item.date).getFullYear() === annee);
    }
    
    const soldePortefeuilleFiltre = filteredPortefeuille.reduce((sum, item) => sum + item.montant, 0) - filteredRetraits.reduce((sum, item) => sum + item.retraitPortefeuille, 0);
    const soldeCAEpargneFiltre = filteredCA.reduce((sum, item) => sum + item.montantEpargne, 0) - filteredRetraits.reduce((sum, item) => sum + item.retraitCA, 0);

    dashboardPortefeuilleSpan.textContent = `${soldePortefeuilleFiltre.toLocaleString('fr-FR')} XAF`;
    dashboardCAEpargneSpan.textContent = `${soldeCAEpargneFiltre.toLocaleString('fr-FR')} XAF`;
}


function updateDashboardSummary() {
    dashboardPortefeuilleSpan.textContent = `${soldePortefeuille.toLocaleString('fr-FR')} XAF`;
    dashboardCAEpargneSpan.textContent = `${soldeCAEpargne.toLocaleString('fr-FR')} XAF`;
}

// Fonctions de graphiques (Chart.js)
let expenseChart, caChart;

function renderCharts() {
    // Si les graphiques existent déjà, les détruire pour éviter les doublons
    if (expenseChart) {
        expenseChart.destroy();
    }
    if (caChart) {
        caChart.destroy();
    }

    // Graphique de répartition
    const totalPortefeuille = portefeuille.reduce((sum, item) => sum + item.montant, 0);
    const totalRetraitPortefeuille = retraits.reduce((sum, item) => sum + item.retraitPortefeuille, 0);
    const totalRetraitCA = retraits.reduce((sum, item) => sum + item.retraitCA, 0);
    
    const expenseData = {
        labels: ['Dépôts Portefeuille', 'Retraits Portefeuille', 'Retraits Chiffre d\'Affaire'],
        datasets: [{
            data: [totalPortefeuille, totalRetraitPortefeuille, totalRetraitCA],
            backgroundColor: ['#4ade80', '#f87171', '#fbbf24']
        }]
    };
    
    const expenseCtx = document.getElementById('expenseChart').getContext('2d');
    expenseChart = new Chart(expenseCtx, {
        type: 'pie',
        data: expenseData
    });
    
    // Graphique du Chiffre d'Affaire
    const caLabels = chiffreAffaire.map(item => item.rapport);
    const caData = chiffreAffaire.map(item => item.chiffreAffaire);
    
    const caChartData = {
        labels: caLabels,
        datasets: [{
            label: 'Chiffre d\'Affaire',
            data: caData,
            backgroundColor: '#1d4ed8'
        }]
    };
    
    const caCtx = document.getElementById('caChart').getContext('2d');
    caChart = new Chart(caCtx, {
        type: 'bar',
        data: caChartData,
        options: {
            scales: {
                y: {
                    beginAtZero: true
                }
            }
        }
    });
}




//CODE DE PROTECTION



// Définis le mot de passe requis
const motDePasseRequis = '00P1';

// Demande à l'utilisateur d'entrer le mot de passe
let motDePasseSaisi = prompt('Veuillez entrer le mot de passe pour accéder à l\'application.');

// Vérifie si le mot de passe saisi est correct
if (motDePasseSaisi === motDePasseRequis) {
  // Le mot de passe est correct, tu peux continuer
  alert('Accès accordé !');
  // Ici, tu peux mettre tout le code de ton application
  // Par exemple, afficher le contenu de la page
} else {
  // Le mot de passe est incorrect
  alert('Mot de passe incorrect. Accès refusé !');
  // Tu peux rediriger l'utilisateur ou cacher le contenu
  window.location.href = ''; // Exemple de redirection
}
