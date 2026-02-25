# Quiz-Time

![Node.js](https://img.shields.io/badge/Node.js-%3E%3D18-339933?logo=node.js&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![WebSocket](https://img.shields.io/badge/WebSocket-ws-010101)

Application de quiz multijoueur en temps réel, réalisée dans le cadre du cours WebSocket à HETIC.

---

## L'idée

Le principe c'est simple : un animateur crée un quiz depuis son écran, les joueurs le rejoignent depuis leur téléphone avec un code à 6 caractères, et tout le monde répond aux questions en même temps. Ça ressemble à Kahoot, sauf qu'ici tout est fait from scratch avec des WebSockets bruts.

Le projet nous a permis de comprendre concrètement comment fonctionne la communication bidirectionnelle en temps réel — gérer l'état côté serveur, synchroniser plusieurs clients, et diffuser des événements à tous les participants d'une salle sans passer par du polling HTTP.

---

## Architecture

Le projet est découpé en trois applications indépendantes qui communiquent toutes via le même serveur WebSocket :

```
┌─────────────────────┐         ┌──────────────────────┐         ┌─────────────────────┐
│      host-app       │         │       server         │         │     player-app      │
│   (port 5173)       │◄───────►│    (port 3001)       │◄───────►│   (port 5174)       │
│                     │  WS     │                      │  WS     │                     │
│  Créer quiz         │         │  Gestion des salles  │         │  Rejoindre          │
│  Voir les questions │         │  État du jeu         │         │  Répondre           │
│  Afficher résultats │         │  Broadcast           │         │  Voir son score     │
└─────────────────────┘         └──────────────────────┘         └─────────────────────┘
```

L'hôte et les joueurs se connectent tous au même serveur. C'est le serveur qui fait autorité sur l'état de la partie : le timer tourne côté serveur, les scores sont calculés là-bas, et chaque événement est diffusé à tous les participants de la salle concernée.

---

## Technologies

- **Serveur** : Node.js + TypeScript, bibliothèque [`ws`](https://github.com/websockets/ws)
- **Frontends** : React 18 + TypeScript, bundlé avec Vite
- **Types partagés** : package local `@quiz-app/shared-types` pour partager les interfaces entre server, host-app et player-app

---

## Installation

Node.js 18 ou supérieur est requis.

```bash
# Cloner le projet
git clone <url-du-repo>
cd Quiz-Time

# Installer les dépendances de chaque package
cd packages/shared-types && npm install && cd ../..
cd server && npm install && cd ..
cd host-app && npm install && cd ..
cd player-app && npm install
```

---

## Démarrer le projet

Il faut trois terminaux ouverts en parallèle :

**Terminal 1 — le serveur**
```bash
cd server
npm run dev
# → WebSocket server running on ws://localhost:3001
```

**Terminal 2 — l'app hôte**
```bash
cd host-app
npm run dev
# → http://localhost:5173
```

**Terminal 3 — l'app joueur**
```bash
cd player-app
npm run dev
# → http://localhost:5174
```

Ouvrir `http://localhost:5173` pour créer un quiz, et `http://localhost:5174` (ou sur mobile en remplaçant `localhost` par l'IP de la machine) pour rejoindre en tant que joueur.

---

## Déroulement d'une partie

1. L'hôte crée un quiz en renseignant un titre et en ajoutant ses questions (4 choix par question, durée configurable entre 10 et 60 secondes)
2. Un code à 6 caractères est généré par le serveur et affiché à l'hôte
3. Les joueurs saisissent ce code + un pseudo pour rejoindre le lobby
4. L'hôte voit les joueurs arriver en temps réel et démarre quand tout le monde est là
5. Chaque question est envoyée simultanément à l'hôte et aux joueurs, avec un timer qui décompte
6. Les joueurs cliquent sur une réponse — le serveur leur attribue des points selon la rapidité (jusqu'à 1000 pts par question)
7. Quand le temps est écoulé (ou que tout le monde a répondu), le serveur affiche la distribution des réponses sur l'écran de l'hôte
8. Une fois toutes les questions passées, le classement final s'affiche pour tout le monde

---

## Structure du projet

```
Quiz-Time/
├── server/                     # Serveur WebSocket
│   └── src/
│       ├── index.ts            # Point d'entrée, gestion des connexions
│       ├── QuizRoom.ts         # Logique d'une salle (état, timer, scores)
│       └── utils.ts            # Fonctions utilitaires (send, broadcast, generateCode)
│
├── host-app/                   # Interface animateur
│   └── src/
│       ├── App.tsx             # Machine à états de l'hôte (create → lobby → question → results → leaderboard)
│       ├── hooks/
│       │   └── useWebSocket.ts # Hook de connexion WS
│       └── components/
│           ├── CreateQuiz.tsx  # Formulaire de création
│           ├── Lobby.tsx       # Salle d'attente + affichage du code
│           ├── QuestionView.tsx# Question en cours + timer + compteur de réponses
│           ├── Results.tsx     # Distribution des réponses après chaque question
│           └── Leaderboard.tsx # Classement final
│
├── player-app/                 # Interface joueur
│   └── src/
│       ├── App.tsx             # Machine à états du joueur (join → lobby → question → feedback → leaderboard)
│       ├── hooks/
│       │   └── useWebSocket.ts
│       └── components/
│           ├── JoinScreen.tsx  # Formulaire code + pseudo
│           ├── WaitingLobby.tsx# Attente du démarrage
│           ├── AnswerScreen.tsx# Boutons de réponse + timer visuel
│           ├── FeedbackScreen.tsx # Correct / Incorrect + points gagnés
│           └── ScoreScreen.tsx # Classement final côté joueur
│
└── packages/
    └── shared-types/           # Interfaces TypeScript partagées
        └── src/index.ts        # Types Player, Question, ClientMessage, ServerMessage...
```

---

## Protocole WebSocket

Tous les messages sont sérialisés en JSON.

### Client → Serveur

| Type | Payload | Description |
|------|---------|-------------|
| `host:create` | `{ title, questions[] }` | Créer une salle et enregistrer le quiz |
| `host:start` | — | Lancer la partie depuis le lobby |
| `host:next` | — | Passer à la question suivante (depuis l'écran résultats) |
| `host:end` | — | Terminer et fermer la salle |
| `join` | `{ quizCode, name }` | Rejoindre une salle existante |
| `answer` | `{ questionId, choiceIndex }` | Envoyer une réponse |

### Serveur → Client

| Type | Payload | Description |
|------|---------|-------------|
| `created` | `{ quizCode }` | Code de la salle créée |
| `joined` | `{ playerId, players[] }` | Confirmation de connexion |
| `player-joined` / `player-left` | `{ players[] }` | Mise à jour de la liste des joueurs |
| `question` | `{ question, questionIndex, totalQuestions }` | Nouvelle question à afficher |
| `tick` | `{ remaining }` | Décompte du timer (chaque seconde) |
| `answered` | `{ playerId, totalAnswered, totalPlayers }` | Un joueur a répondu |
| `results` | `{ data: { questionId, correctIndex, distribution[], playerResults } }` | Résultats de la question |
| `leaderboard` | `{ entries[] }` | Classement final |
| `ended` | — | La partie est terminée |
| `error` | `{ message }` | Erreur (code invalide, nom vide…) |

---

## Choix techniques

**`ws` plutôt que Socket.IO** — On a volontairement évité Socket.IO pour travailler directement avec l'API WebSocket native. Ça nous a forcé à implémenter nous-mêmes la logique de diffusion (`broadcast`), la gestion des déconnexions, et la sérialisation des messages. C'est plus verbeux, mais on comprend vraiment ce qui se passe.

**Monorepo léger** — Les trois packages se référencent directement par chemin relatif sans pnpm workspaces ni Turborepo. Pour un projet de cette taille c'est suffisant, et ça évite de rajouter une couche d'outillage inutile.

**Score basé sur la vitesse** — La formule `Math.round(1000 × remaining / timerSeconds)` donne jusqu'à 1000 points par question. Le calcul se fait côté serveur avec les timestamps d'envoi des réponses, ce qui évite toute triche côté client.

**Types partagés** — Un seul endroit pour définir `ClientMessage` et `ServerMessage` comme des unions discriminées TypeScript. Si on change un message, le compilateur signale immédiatement tous les endroits à mettre à jour dans les trois apps.
