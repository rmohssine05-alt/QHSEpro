import { db } from './firebase';
import { collection, getDocs, addDoc, setDoc, doc } from 'firebase/firestore';

const defaultTemplates = [
  {
    id: 'height',
    title: 'Travail en hauteur',
    description: 'Audit de sécurité pour les travaux sur échafaudages, nacelles et toitures.',
    sections: [
      {
        title: 'Équipements de Protection Individuelle',
        questions: [
          { id: 'h1', text: 'Harnais de sécurité en bon état ?', type: 'checkbox' },
          { id: 'h2', text: 'Longe de sécurité avec absorbeur ?', type: 'checkbox' },
          { id: 'h3', text: 'Casque avec jugulaire ?', type: 'checkbox' },
          { id: 'h4', text: 'Photo de l\'équipement', type: 'photo' }
        ]
      },
      {
        title: 'Environnement de travail',
        questions: [
          { id: 'h5', text: 'Zone de balisage installée ?', type: 'checkbox' },
          { id: 'h6', text: 'Points d\'ancrage vérifiés ?', type: 'checkbox' },
          { id: 'h7', text: 'Conditions météo favorables ?', type: 'dropdown', options: ['Oui', 'Non', 'Risque vent'] }
        ]
      }
    ]
  },
  {
    id: 'electrical',
    title: 'Travail sous tension',
    description: 'Vérification des habilitations et des procédures de consignation.',
    sections: [
      {
        title: 'Habilitations',
        questions: [
          { id: 'e1', text: 'Habilitation électrique à jour ?', type: 'checkbox' },
          { id: 'e2', text: 'Ordre de mission signé ?', type: 'checkbox' }
        ]
      },
      {
        title: 'Matériel',
        questions: [
          { id: 'e3', text: 'Outils isolés 1000V ?', type: 'checkbox' },
          { id: 'e4', text: 'VAT (Vérificateur d\'Absence de Tension) fonctionnel ?', type: 'checkbox' },
          { id: 'e5', text: 'Photo du poste de travail', type: 'photo' }
        ]
      }
    ]
  }
];

const defaultSites = [
  { name: 'Site Alpha - Paris', location: 'Paris, FR', description: 'Siège social et entrepôt principal.' },
  { name: 'Site Beta - Lyon', location: 'Lyon, FR', description: 'Usine de production.' }
];

export async function seedDatabase() {
  const templatesSnapshot = await getDocs(collection(db, 'templates'));
  if (templatesSnapshot.empty) {
    for (const template of defaultTemplates) {
      await setDoc(doc(db, 'templates', template.id), template);
    }
    console.log('Templates seeded');
  }

  const sitesSnapshot = await getDocs(collection(db, 'sites'));
  if (sitesSnapshot.empty) {
    for (const site of defaultSites) {
      await addDoc(collection(db, 'sites'), site);
    }
    console.log('Sites seeded');
  }
}
