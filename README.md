# CV Studio

Générateur de CV en React + Vite + TypeScript. Aucune donnée n'est envoyée sur un serveur : tout est stocké dans le navigateur (`localStorage`).

## Démarrer

```bash
npm install
npm run dev
```

Ouvre ensuite http://localhost:5173

## Commandes

| Commande | Action |
| --- | --- |
| `npm run dev` | Serveur de développement |
| `npm run build` | Vérification TypeScript + build de production dans `dist/` |
| `npm run preview` | Prévisualiser le build de production |
| `npm run typecheck` | Vérifier les types uniquement |

## Fonctionnalités

- Formulaire en 5 étapes avec navigation libre
- Aperçu du CV en direct
- 3 modèles : Classique, Moderne, Créatif + couleur d'accent personnalisable
- Export PDF via l'impression du navigateur (mise en page A4)
- Sauvegarde automatique dans le navigateur
- Interface disponible en français et en anglais
- **Import d'un CV existant** : PDF, Word (.docx) ou copier-coller
- **Diagnostic** : score, points forts, points faibles et conseils prioritaires
- **Pré-remplissage** du formulaire à partir du CV importé
- **Assistant CV** : chat contextuel avec deux modes
  - *Mode local* : assistant intégré par règles, sans téléchargement
  - *IA locale (WebLLM)* : vrai modèle dans le navigateur, après un premier téléchargement ; nécessite WebGPU
- Les trois modèles proposés : Llama 3.2 1B (~800 Mo, défaut), Qwen 2.5 0.5B (~400 Mo), Phi 3.5 mini (~2 Go)

## Confidentialité et connexion

- Le site, l'analyse et le chat fonctionnent **sans internet** après l'installation.
- Seule l'activation de l'IA locale nécessite internet **une première fois** pour télécharger le modèle. Celui-ci est ensuite conservé dans le cache du navigateur.
- Le texte du CV n'est jamais envoyé à un serveur : PDF et Word sont lus dans le navigateur (`pdfjs-dist`, `mammoth`), et le modèle WebLLM tourne localement.
- Si WebGPU est indisponible, le chat bascule automatiquement sur l'assistant intégré.

## Dépendances

- Installation : `npm install` (connexion internet nécessaire une seule fois)
- Lecture PDF : `pdfjs-dist`
- Lecture Word : `mammoth`
- IA locale : `@mlc-ai/web-llm` (chargé à la demande)
- PDF : fonction native du navigateur (`window.print()`), aucune librairie supplémentaire
