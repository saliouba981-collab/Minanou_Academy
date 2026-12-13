const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'codemaster',
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10
});

async function init() {
  try {
    await pool.query(`CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(100),
      email VARCHAR(100) UNIQUE,
      password VARCHAR(255)
    )`);
    console.log("Table users prête");

    await pool.query(`CREATE TABLE IF NOT EXISTS courses (
      id INT AUTO_INCREMENT PRIMARY KEY,
      title VARCHAR(255),
      description TEXT,
      category VARCHAR(100),
      level VARCHAR(50) DEFAULT 'Débutant',
      type VARCHAR(50) DEFAULT 'Vidéo'
    )`);
    console.log("Table courses prête");

    await pool.query(`CREATE TABLE IF NOT EXISTS chapters (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_id INT,
      title VARCHAR(255),
      content TEXT,
      position INT DEFAULT 0
    )`);
    console.log("Table chapters prête");

    const [rows] = await pool.query(`SELECT COUNT(*) as total FROM courses`);
    if (rows[0].total === 0) {
      await pool.query(`INSERT INTO courses (title, description, category, level, type) VALUES
        ('HTML - Les bases', 'Apprends à structurer une page web', 'HTML', 'Débutant', 'Vidéo'),
        ('CSS - Le style', 'Mets en forme tes pages web', 'CSS', 'Débutant', 'Vidéo'),
        ('JavaScript - Les bases', 'Rends tes pages interactives', 'JavaScript', 'Débutant', 'Vidéo'),
        ('Python - Les bases', 'Apprends le langage le plus populaire', 'Python', 'Débutant', 'Vidéo'),
        ('PHP - Les bases', 'Crée des sites dynamiques', 'PHP', 'Débutant', 'Vidéo'),
        ('SQL / MySQL', 'Apprends les bases de données', 'SQL', 'Débutant', 'Vidéo'),
        ('Node.js', 'Crée ton premier serveur', 'Node', 'Intermédiaire', 'Vidéo'),
        ('React', 'Crée des interfaces modernes', 'React', 'Intermédiaire', 'Vidéo'),
        ('Algorithmique', 'Apprends à réfléchir comme un développeur', 'Algo', 'Débutant', 'Vidéo'),
        ('Langage C', 'Comprends les bases de la programmation', 'Langage C', 'Débutant', 'Vidéo')
      `);
      console.log("Cours ajoutés");
    }
        // --- CHAPITRES ---
    const [chRows] = await pool.query(`SELECT COUNT(*) as total FROM chapters`);
    if (chRows[0].total === 0) {
      await pool.query(`INSERT INTO chapters (course_id, title, content, position) VALUES
        (1, 'HTML 1 - Introduction', 'HTML signifie HyperText Markup Language. Cest le langage qui structure une page web : titres, paragraphes, images, liens.', 1),
        (1, 'HTML 2 - Les balises de base', 'Les balises principales : h1 pour le titre, p pour un paragraphe, a pour un lien, img pour une image, ul pour une liste.', 2),
        (1, 'HTML 3 - Les liens et images', 'Pour un lien : <a href=https://google.com>Google</a>. Pour une image : <img src=photo.jpg alt=Ma photo>.', 3),
        (1, 'HTML 4 - Les formulaires', 'Un formulaire permet a lutilisateur denvoyer des infos : form, input, button. Exemple : formulaire dinscription.', 4),

        (2, 'CSS 1 - Introduction', 'CSS sert a mettre en forme : couleurs, tailles, marges, position. Sans CSS, un site est tout blanc.', 1),
        (2, 'CSS 2 - Les selecteurs', 'Pour cibler : p { color: red; }. .ma-classe pour une classe, #mon-id pour un id.', 2),
        (2, 'CSS 3 - Box Model', 'Chaque element a : contenu, padding, border, margin. Cest la base pour bien aligner.', 3),
        (2, 'CSS 4 - Flexbox', 'display: flex permet daligner facilement. justify-content pour horizontal, align-items pour vertical.', 4),

        (3, 'JavaScript 1 - Introduction', 'JavaScript rend les pages interactives : boutons qui reagissent, menus, calculs.', 1),
        (3, 'JavaScript 2 - Variables', 'let nom = Saliou; const age = 20; Les variables stockent des infos.', 2),
        (3, 'JavaScript 3 - Conditions', 'if (age >= 18) { Majeur } else { Mineur }', 3),
        (3, 'JavaScript 4 - Fonctions', 'function direBonjour(nom) { return Bonjour + nom; } Une fonction cest un bloc reutilisable.', 4),

        (4, 'Python 1 - Introduction', 'Python est le langage le plus simple pour commencer. Utilise pour le web, lIA, lautomatisation.', 1),
        (4, 'Python 2 - Variables', 'nom = Saliou | age = 20 | print(nom) - Pas besoin de declarer le type.', 2),
        (4, 'Python 3 - Conditions et boucles', 'if age >= 18: print(Majeur) | for i in range(5): print(i)', 3),
        (4, 'Python 4 - Fonctions', 'def dire_bonjour(nom): return Bonjour + nom', 4),

        (5, 'PHP 1 - Introduction', 'PHP permet de creer des sites dynamiques. Il tourne sur le serveur.', 1),
        (5, 'PHP 2 - Variables', '$nom = Saliou; echo $nom; En PHP toutes les variables commencent par $.', 2),
        (5, 'PHP 3 - Formulaires', '$_POST[email] permet de recuperer ce que lutilisateur a tape dans un formulaire.', 3),
        (5, 'PHP 4 - Connexion BDD', 'PDO permet de connecter PHP a MySQL pour enregistrer les utilisateurs.', 4),

        (6, 'SQL 1 - Introduction', 'SQL permet de parler aux bases de donnees : creer, lire, modifier, supprimer.', 1),
        (6, 'SQL 2 - SELECT', 'SELECT * FROM users; - Pour voir tous les utilisateurs.', 2),
        (6, 'SQL 3 - INSERT / UPDATE / DELETE', 'INSERT INTO users (name) VALUES (Saliou); | UPDATE users SET name=Ba WHERE id=1; | DELETE FROM users WHERE id=1;', 3),
        (6, 'SQL 4 - Les jointures', 'SELECT * FROM users JOIN courses ON ... - Pour lier 2 tables.', 4),

        (7, 'Node.js 1 - Introduction', 'Node.js permet de faire du JavaScript cote serveur. Cest ce que ton backend utilise.', 1),
        (7, 'Node.js 2 - Express', 'app.get(/api/courses, ...) - Creer une API en 3 lignes.', 2),
        (7, 'Node.js 3 - Les routes', 'GET pour lire, POST pour creer, DELETE pour supprimer.', 3),
        (7, 'Node.js 4 - Deployer sur Render', 'Pousser sur GitHub, connecter Render, et cest en ligne.', 4),

        (8, 'React 1 - Introduction', 'React permet de creer des interfaces modernes avec des composants reutilisables.', 1),
        (8, 'React 2 - Composants', 'function MonBouton() { return <button>Clique</button> }', 2),
        (8, 'React 3 - useState', 'const [count, setCount] = useState(0); Pour memoriser une valeur.', 3),
        (8, 'React 4 - Props', 'Les props permettent de passer des donnees dun composant a un autre.', 4),

        (9, 'Algorithmique 1 - Introduction', 'Lalgorithmique cest apprendre a reflechir comme un developpeur, etape par etape.', 1),
        (9, 'Algorithmique 2 - Les variables', 'Une variable cest une boite qui stocke une valeur.', 2),
        (9, 'Algorithmique 3 - Les boucles', 'Repeter une action : pour i de 1 a 5, afficher i.', 3),
        (9, 'Algorithmique 4 - Les conditions', 'Si ... alors ... sinon ...', 4),

        (10, 'Langage C 1 - Introduction', 'Le C est le langage qui a cree les autres. Il est rapide et proche de la machine.', 1),
        (10, 'Langage C 2 - Hello World', '#include <stdio.h> int main() { printf(Bonjour); return 0; }', 2),
        (10, 'Langage C 3 - Variables', 'int age = 20; char lettre = A; float prix = 12.5;', 3),
        (10, 'Langage C 4 - Boucles', 'for (int i=0; i<5; i++) { printf(%d, i); }', 4)
      `);
      console.log("Chapitres ajoutés");
    }
  } catch (err) {
    console.error("Erreur init DB:", err.message);
  }
}
init();

module.exports = pool;