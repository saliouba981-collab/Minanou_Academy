const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbPath);

// Petits helpers pour utiliser await
function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) reject(err);
      else resolve(this);
    });
  });
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows);
    });
  });
}
function get(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

async function initDB() {
  // USERS
  await run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )`);
  console.log("Table users prête");

  // COURSES
  await run(`CREATE TABLE IF NOT EXISTS courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    level TEXT,
    category TEXT,
    icon TEXT,
    color TEXT,
    duration TEXT,
    type TEXT
  )`);
  console.log("Table courses prête");

  // CHAPTERS
  await run(`CREATE TABLE IF NOT EXISTS chapters (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    course_id INTEGER,
    title TEXT,
    content TEXT,
    video_url TEXT,
    position INTEGER,
    FOREIGN KEY(course_id) REFERENCES courses(id)
  )`);
  console.log("Table chapters prête");

  // COURS - 10 cours
  const count = await get(`SELECT COUNT(*) as c FROM courses`);
  if (count.c === 0) {
    const courses = [
      ["HTML - Les bases", "Apprends à structurer une page web avec HTML", "Débutant", "Web", "🌐", "#e34c26", "3h", "html"],
      ["CSS - Le style", "Mets en forme tes pages avec CSS", "Débutant", "Web", "🎨", "#264de4", "4h", "css"],
      ["JavaScript - Les bases", "Rends tes pages interactives", "Débutant", "Web", "⚡", "#f0db4f", "6h", "js"],
      ["Python - Les bases", "Le langage le plus simple pour commencer", "Débutant", "Programmation", "🐍", "#3776ab", "5h", "python"],
      ["PHP - Les bases", "Crée des sites dynamiques avec PHP", "Débutant", "Web", "🐘", "#777bb3", "5h", "php"],
      ["SQL / MySQL", "Gère les bases de données", "Débutant", "Base de données", "🗄️", "#00758f", "4h", "sql"],
      ["React - Les bases", "Crée des interfaces modernes", "Intermédiaire", "Web", "⚛️", "#61dafb", "8h", "react"],
      ["Node.js - Backend", "Crée ton propre serveur", "Intermédiaire", "Web", "🟢", "#68a063", "7h", "node"],
      ["Git & GitHub", "Gère ton code comme un pro", "Débutant", "Outils", "📦", "#f05033", "2h", "git"],
      ["Langage C", "Comprends comment marche un ordinateur", "Intermédiaire", "Programmation", "🔵", "#a8b9cc", "6h", "c"],
    ];
    for (const c of courses) {
      await run(`INSERT INTO courses (title, description, level, category, icon, color, duration, type) VALUES (?,?,?,?,?,?,?,?)`, c);
    }
    console.log("Cours ajoutés");
  }

  // CHAPITRES - 4 par cours
  const countCh = await get(`SELECT COUNT(*) as c FROM chapters`);
  if (countCh.c === 0) {
    const chapters = [
      // 1 HTML
      [1, "HTML 1 - Introduction", "HTML signifie HyperText Markup Language. C'est le langage qui permet de structurer une page web : titres, paragraphes, images, liens, boutons. Sans HTML, il n'y a pas de site web.", "", 1],
      [1, "HTML 2 - Les balises de base", "Les balises principales : <h1> pour le titre, <p> pour un paragraphe, <a> pour un lien, <img> pour une image, <ul> pour une liste. Chaque balise s'ouvre et se ferme.", "", 2],
      [1, "HTML 3 - Les liens et images", "Pour faire un lien : <a href='https://google.com'>Google</a>. Pour une image : <img src='photo.jpg' alt='Ma photo'>. L'attribut alt est important.", "", 3],
      [1, "HTML 4 - Les formulaires", "Un formulaire permet à l'utilisateur d'envoyer des infos : <form>, <input>, <button>. Exemple : formulaire d'inscription.", "", 4],
      // 2 CSS
      [2, "CSS 1 - Introduction", "CSS sert à mettre en forme : couleurs, tailles, marges, position. Sans CSS, un site est tout blanc et moche.", "", 1],
      [2, "CSS 2 - Les sélecteurs", "Pour cibler un élément : p { color: red; }. .ma-classe pour une classe, #mon-id pour un id.", "", 2],
      [2, "CSS 3 - Box Model", "Chaque élément a : contenu, padding, border, margin. C'est la base pour bien aligner.", "", 3],
      [2, "CSS 4 - Flexbox", "display: flex permet d'aligner facilement. justify-content pour horizontal, align-items pour vertical.", "", 4],
      // 3 JS
      [3, "JavaScript 1 - Introduction", "JavaScript rend les pages interactives : boutons qui réagissent, menus, calculs. Il tourne dans le navigateur.", "", 1],
      [3, "JavaScript 2 - Variables", "let nom = 'Saliou'; const age = 20; let estConnecte = true; Les variables stockent des infos.", "", 2],
      [3, "JavaScript 3 - Conditions", "if (age >= 18) { console.log('Majeur'); } else { console.log('Mineur'); }", "", 3],
      [3, "JavaScript 4 - Fonctions", "function direBonjour(nom) { return 'Bonjour ' + nom; } Une fonction, c'est un bloc réutilisable.", "", 4],
      // 4 Python
      [4, "Python 1 - Introduction", "Python est le langage le plus simple pour commencer. Il est utilisé pour le web, l'IA, l'automatisation.", "", 1],
      [4, "Python 2 - Variables", "nom = 'Saliou' | age = 20 | print(nom) - Pas besoin de déclarer le type.", "", 2],
      [4, "Python 3 - Conditions et boucles", "if age >= 18: print('Majeur') | for i in range(5): print(i)", "", 3],
      [4, "Python 4 - Fonctions", "def dire_bonjour(nom): return 'Bonjour ' + nom", "", 4],
      // 5 PHP
      [5, "PHP 1 - Introduction", "PHP permet de créer des sites dynamiques. Il tourne sur le serveur, comme Facebook au début.", "", 1],
      [5, "PHP 2 - Variables", "$nom = 'Saliou'; echo $nom; En PHP toutes les variables commencent par $.", "", 2],
      [5, "PHP 3 - Formulaires", "$_POST['email'] permet de récupérer ce que l'utilisateur a tapé dans un formulaire.", "", 3],
      [5, "PHP 4 - Connexion BDD", "PDO permet de connecter PHP à MySQL pour enregistrer les utilisateurs.", "", 4],
      // 6 SQL
      [6, "SQL 1 - Introduction", "SQL permet de parler aux bases de données : créer, lire, modifier, supprimer.", "", 1],
      [6, "SQL 2 - SELECT", "SELECT * FROM users; - Pour voir tous les utilisateurs.", "", 2],
      [6, "SQL 3 - INSERT / UPDATE / DELETE", "INSERT INTO users (name) VALUES ('Saliou'); | UPDATE users SET name='Ba' WHERE id=1; | DELETE FROM users WHERE id=1;", "", 3],
      [6, "SQL 4 - Les jointures", "SELECT * FROM users JOIN courses ON ... - Pour lier 2 tables.", "", 4],
      // 7 React
      [7, "React 1 - Introduction", "React permet de créer des interfaces modernes avec des composants réutilisables.", "", 1],
      [7, "React 2 - Composants", "function MonBouton() { return <button>Clique</button> }", "", 2],
      [7, "React 3 - useState", "const [count, setCount] = useState(0); Pour mémoriser une valeur.", "", 3],
      [7, "React 4 - Props", "Les props permettent de passer des données d'un composant à un autre.", "", 4],
      // 8 Node
      [8, "Node.js 1 - Introduction", "Node.js permet de faire du JavaScript côté serveur. C'est ce que ton backend utilise.", "", 1],
      [8, "Node.js 2 - Express", "app.get('/api/courses', ...) - Créer une API en 3 lignes.", "", 2],
      [8, "Node.js 3 - Les routes", "GET pour lire, POST pour créer, DELETE pour supprimer.", "", 3],
      [8, "Node.js 4 - Déployer sur Render", "Pousser sur GitHub, connecter Render, et c'est en ligne.", "", 4],
      // 9 Git
      [9, "Git 1 - Introduction", "Git sauvegarde chaque version de ton code. GitHub permet de le partager.", "", 1],
      [9, "Git 2 - Les commandes", "git add . | git commit -m 'mon message' | git push", "", 2],
      [9, "Git 3 - Les branches", "git checkout -b ma-fonctionnalite - Pour travailler sans casser le code.", "", 3],
      [9, "Git 4 - GitHub + Render", "Chaque push sur GitHub peut redéployer ton site automatiquement.", "", 4],
      // 10 C
      [10, "Langage C 1 - Introduction", "Le C est le langage qui a créé les autres. Il est rapide et proche de la machine.", "", 1],
      [10, "Langage C 2 - Hello World", "#include <stdio.h> int main() { printf('Bonjour'); return 0; }", "", 2],
      [10, "Langage C 3 - Variables", "int age = 20; char lettre = 'A'; float prix = 12.5;", "", 3],
      [10, "Langage C 4 - Boucles", "for (int i=0; i<5; i++) { printf('%d', i); }", "", 4],
    ];
    for (const ch of chapters) {
      await run(`INSERT INTO chapters (course_id, title, content, video_url, position) VALUES (?,?,?,?,?)`, ch);
    }
    console.log("Chapitres ajoutés");
  }
}

module.exports = { db, run, all, get, initDB };