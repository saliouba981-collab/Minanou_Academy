const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  ssl: { rejectUnauthorized: false }
});

async function initDb() {
  // Table chapters
  await pool.query(`
    CREATE TABLE IF NOT EXISTS chapters (
      id INT AUTO_INCREMENT PRIMARY KEY,
      course_id INT NOT NULL,
      title VARCHAR(255) NOT NULL,
      content TEXT NOT NULL,
      order_index INT DEFAULT 0
    )
  `);

  // On efface les anciens chapitres trop courts et on remet tout
  await pool.query(`DELETE FROM chapters`);

  const chapters = [
    // ========== HTML - id 1 ==========
    [1, 'HTML 1 - Structure d\'une page', `<h3>Qu'est-ce que HTML ?</h3><p>HTML = HyperText Markup Language. C'est le squelette de toutes les pages web.</p><p>Une page commence toujours par :</p><pre>&lt;!DOCTYPE html&gt;\n&lt;html&gt;\n  &lt;head&gt;\n    &lt;title&gt;Ma page&lt;/title&gt;\n  &lt;/head&gt;\n  &lt;body&gt;\n    &lt;h1&gt;Bonjour&lt;/h1&gt;\n  &lt;/body&gt;\n&lt;/html&gt;</pre><p><b>&lt;head&gt;</b> : infos invisibles (titre, CSS). <b>&lt;body&gt;</b> : ce que l'utilisateur voit.</p>`, 1],
    [1, 'HTML 2 - Titres et paragraphes', `<h3>Titres et paragraphes</h3><p>On a 6 niveaux de titres, de h1 (le plus grand) à h6.</p><pre>&lt;h1&gt;Titre principal&lt;/h1&gt;\n&lt;h2&gt;Sous-titre&lt;/h2&gt;\n&lt;p&gt;Ceci est un paragraphe. On écrit le texte ici.&lt;/p&gt;</pre><p><b>Règle :</b> un seul h1 par page, c'est le titre principal.</p>`, 2],
    [1, 'HTML 3 - Liens et images', `<h3>Liens et images</h3><p>Un lien : &lt;a href="https://google.com"&gt;Aller sur Google&lt;/a&gt;</p><p>Une image : &lt;img src="photo.jpg" alt="Description"&gt;</p><pre>&lt;a href="cours.html"&gt;Voir le cours&lt;/a&gt;\n&lt;img src="logo.png" alt="Logo du site"&gt;</pre><p><b>href</b> = destination du lien. <b>src</b> = source de l'image. <b>alt</b> = texte si l'image ne charge pas.</p>`, 3],
    [1, 'HTML 4 - Listes et formulaires', `<h3>Listes et formulaires</h3><p>Liste à puces : &lt;ul&gt; + &lt;li&gt;. Liste numérotée : &lt;ol&gt; + &lt;li&gt;.</p><pre>&lt;ul&gt;\n  &lt;li&gt;Pain&lt;/li&gt;\n  &lt;li&gt;Lait&lt;/li&gt;\n&lt;/ul&gt;\n\n&lt;form&gt;\n  &lt;input type="text" placeholder="Ton nom"&gt;\n  &lt;button&gt;Envoyer&lt;/button&gt;\n&lt;/form&gt;</pre>`, 4],

    // ========== CSS - id 2 ==========
    [2, 'CSS 1 - Introduction', `<h3>Qu'est-ce que CSS ?</h3><p>CSS = Cascading Style Sheets. C'est le maquillage de la page : couleurs, tailles, positions.</p><pre>h1 {\n  color: red;\n  font-size: 32px;\n}</pre><p>On sélectionne la balise (h1), puis on donne des propriétés : color, font-size, background...</p>`, 1],
    [2, 'CSS 2 - Couleurs et textes', `<h3>Couleurs et textes</h3><pre>p {\n  color: #333;\n  font-size: 16px;\n  font-weight: bold;\n  text-align: center;\n}</pre><p>Les couleurs peuvent être en nom (red), en hex (#ff0000) ou en rgb (255,0,0).</p>`, 2],
    [2, 'CSS 3 - Boîtes et marges', `<h3>Le modèle de boîte</h3><p>Chaque élément est une boîte : contenu + padding + border + margin.</p><pre>.carte {\n  padding: 20px;\n  margin: 10px;\n  border: 1px solid #ddd;\n  border-radius: 10px;\n}</pre><p><b>padding</b> = espace à l'intérieur. <b>margin</b> = espace à l'extérieur.</p>`, 3],
    [2, 'CSS 4 - Flexbox', `<h3>Flexbox pour aligner</h3><p>Flexbox permet d'aligner facilement des éléments en ligne ou en colonne.</p><pre>.conteneur {\n  display: flex;\n  justify-content: space-between;\n  align-items: center;\n  gap: 10px;\n}</pre><p>C'est la méthode moderne pour faire des menus, des cartes, des layouts.</p>`, 4],

    // ========== JavaScript - id 3 ==========
    [3, 'JavaScript 1 - Introduction', `<h3>Qu'est-ce que JavaScript ?</h3><p>JavaScript rend les pages interactives : boutons qui réagissent, menus, calculs, quiz.</p><pre>let nom = "Saliou";\nconsole.log("Bonjour " + nom);\n// Affiche : Bonjour Saliou</pre><p>HTML = squelette, CSS = style, JS = cerveau.</p>`, 1],
    [3, 'JavaScript 2 - Variables', `<h3>Variables</h3><p>Une variable, c'est une boîte qui garde une valeur.</p><pre>let age = 20;\nlet prenom = "Awa";\nconst PI = 3.14;\n\nage = age + 1; // 21</pre><p><b>let</b> = peut changer. <b>const</b> = ne change jamais.</p>`, 2],
    [3, 'JavaScript 3 - Conditions et boucles', `<h3>Conditions et boucles</h3><p>Condition : on choisit selon la situation.</p><pre>let note = 16;\nif (note >= 10) {\n  console.log("Réussi !");\n} else {\n  console.log("Raté");\n}\n\nfor (let i = 1; i <= 3; i++) {\n  console.log("Tour " + i);\n}</pre>`, 3],
    [3, 'JavaScript 4 - Fonctions', `<h3>Fonctions</h3><p>Une fonction, c'est un bloc de code réutilisable.</p><pre>function direBonjour(nom) {\n  return "Bonjour " + nom;\n}\n\nconsole.log(direBonjour("Moussa"));\n// Bonjour Moussa</pre><p>On l'écrit une fois, on l'appelle partout.</p>`, 4],

    // ========== Python - id 4 ==========
    [4, 'Python 1 - Introduction', `<h3>Qu'est-ce que Python ?</h3><p>Python est un langage simple et puissant, utilisé pour le web, l'IA, les données.</p><pre>print("Bonjour le monde")</pre><p>Pas de point-virgule, pas d'accolades, juste l'indentation (les espaces).</p>`, 1],
    [4, 'Python 2 - Variables', `<h3>Variables en Python</h3><pre>nom = "Saliou"\nage = 20\nprint(nom, age)</pre><p>Pas besoin de déclarer le type. Python comprend tout seul : texte, nombre, etc.</p>`, 2],
    [4, 'Python 3 - Conditions et boucles', `<h3>Conditions et boucles</h3><pre>note = 16\nif note >= 10:\n    print("Réussi !")\nelse:\n    print("Raté")\n\nfor i in range(3):\n    print("Tour", i)</pre><p>Attention : en Python, l'indentation est OBLIGATOIRE.</p>`, 3],
    [4, 'Python 4 - Fonctions', `<h3>Fonctions en Python</h3><pre>def dire_bonjour(nom):\n    return "Bonjour " + nom\n\nprint(dire_bonjour("Awa"))</pre><p><b>def</b> = définir une fonction. On la réutilise après.</p>`, 4],
  ];

  for (const [course_id, title, content, order_index] of chapters) {
    await pool.query(`INSERT INTO chapters (course_id, title, content, order_index) VALUES (?, ?, ?, ?)`, [course_id, title, content, order_index]);
  }
  console.log('Chapitres complets insérés :', chapters.length);
}

module.exports = { pool, initDb };